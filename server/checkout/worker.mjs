// Cloudflare Workers + D1. All authentication, payment checks and catalogue decryption run here.
const DEFAULT_APP = 'https://sdem-beep.github.io/kopfparty/';
const STRIPE_API = 'https://api.stripe.com/v1';
const STRIPE_VERSION = '2025-03-31.basil';
const PRICE = 299;
const CURRENCY = 'eur';
const OFFER = 'kopfparty-pro-once';
const SESSION = /^cs_(?:test_|live_)?[A-Za-z0-9]{8,240}$/;
const OWNER = /^[a-f0-9]{64}$/;
const ATTEMPT = /^[a-f0-9-]{36}$/;
const DAY = 86400;
const utf8 = new TextEncoder();
const hex = data => Array.from(new Uint8Array(data), b => b.toString(16).padStart(2, '0')).join('');
const unhex = value => Uint8Array.from(value.match(/../g), pair => parseInt(pair, 16));
const seconds = () => Math.floor(Date.now() / 1000);
const digest = async text => hex(await crypto.subtle.digest('SHA-256', utf8.encode(text)));
class HttpError extends Error {
  constructor(status, code) { super(code); this.status = status; this.code = code; }
}
function reply(body, status = 200) {
  return Response.json(body, {status, headers: {'cache-control':'private, no-store', 'referrer-policy':'no-referrer', 'x-content-type-options':'nosniff'}});
}
function appURL(env) {
  const url = new URL(env.APP_URL || DEFAULT_APP);
  if (url.protocol !== 'https:' || url.username || url.password || url.search || url.hash || !url.pathname.endsWith('/')) throw new HttpError(503, 'unavailable');
  return url;
}
function configured(env) {
  const mode=env.STRIPE_MODE || 'live';
  const match=/^(?:sk|rk)_(live|test)_[A-Za-z0-9]+$/.exec(env.STRIPE_SECRET_KEY || '');
  return !!env.DB && !!match && match[1]===mode && /^prod_[A-Za-z0-9]+$/.test(env.STRIPE_PRODUCT_ID || '') && /^[0-9a-f]{64}$/i.test(env.CATALOG_KEY_HEX || '');
}
async function ownerOf(request) {
  const match = /^Bearer ([0-9a-f]{64})$/.exec(request.headers.get('authorization') || '');
  if (!match) throw new HttpError(401, 'buyer_credential_required');
  return digest(match[1]);
}
async function limitedText(request, max) {
  if (Number(request.headers.get('content-length')) > max) throw new HttpError(413, 'body_too_large');
  const reader = request.body?.getReader(); if (!reader) return '';
  const decoder = new TextDecoder('utf-8', {fatal:true}); let text = '', size = 0;
  try {
    for (;;) {
      const {done, value} = await reader.read(); if (done) break;
      size += value.byteLength;
      if (size > max) { await reader.cancel(); throw new HttpError(413, 'body_too_large'); }
      text += decoder.decode(value, {stream:true});
    }
    return text + decoder.decode();
  } finally { reader.releaseLock(); }
}
async function allowCreation(env, request, now) {
  const bucket = Math.floor(now / 60);
  const peer = await digest(bucket + ':' + (request.headers.get('cf-connecting-ip') || 'edge'));
  const result = await env.DB.prepare(`INSERT INTO checkout_limits(bucket,peer,requests) VALUES (?,?,1)
    ON CONFLICT(bucket,peer) DO UPDATE SET requests=requests+1 WHERE requests<12 RETURNING requests`).bind(bucket,peer).first();
  if (!result) throw new HttpError(429, 'retry_later');
  await env.DB.prepare('DELETE FROM checkout_limits WHERE bucket < ?').bind(bucket-2).run();
}
function stripeClient(env, send) {
  return async (path, params, idempotencyKey) => {
    const headers = {'Authorization':'Bearer '+env.STRIPE_SECRET_KEY,'Stripe-Version':STRIPE_VERSION};
    const options = {headers,redirect:'error',signal:AbortSignal.timeout(10000)};
    if (params) { options.method='POST'; headers['Content-Type']='application/x-www-form-urlencoded'; options.body=new URLSearchParams(params); }
    if (idempotencyKey) headers['Idempotency-Key']=idempotencyKey;
    const response = await send(STRIPE_API+path, options);
    if (!response.ok) throw new HttpError(response.status===429 || response.status===409 ? 503 : 502, 'payment_service_unavailable');
    return response.json();
  };
}
const merchantHealth=new WeakMap();
async function merchantReady(env,stripe,now) {
  const cached=merchantHealth.get(env);
  if(cached && cached.until>now && cached.product===env.STRIPE_PRODUCT_ID && cached.key===env.STRIPE_SECRET_KEY) return cached.result;
  const result=Promise.all([stripe('/account'),stripe('/products/'+env.STRIPE_PRODUCT_ID)])
    .then(([account,product])=>account?.object==='account' && account.charges_enabled===true && product?.id===env.STRIPE_PRODUCT_ID && product.object==='product' && product.active===true && product.livemode===env.STRIPE_SECRET_KEY.includes('_live_'))
    .catch(()=>false);
  merchantHealth.set(env,{result,until:now+60,product:env.STRIPE_PRODUCT_ID,key:env.STRIPE_SECRET_KEY});
  return result;
}
const orderFor = (db,h) => db.prepare('SELECT * FROM checkout_orders WHERE owner_hash=?').bind(h).first();
function returnUrl(env,lang,result) {
  const url=appURL(env); url.searchParams.set('lang',lang); url.searchParams.set('checkout',result); return url.href;
}
function matchesOrder(s,row,env) {
  return !!s && SESSION.test(s.id) && s.livemode===env.STRIPE_SECRET_KEY.includes('_live_') && s.mode==='payment' && s.client_reference_id===row.owner_hash && s.metadata?.offer===OFFER && s.metadata?.attempt===row.attempt && (!row.session_id || row.session_id===s.id);
}
function checkoutState(s,row,env) {
  if (!matchesOrder(s,row,env)) throw new HttpError(502,'payment_verification_failed');
  const lines=s.line_items, line=lines?.data?.[0], price=line?.price;
  if (lines?.has_more!==false || lines.data.length!==1 || line.quantity!==1 || price?.product!==row.product_id || price.type!=='one_time' || price.currency!==CURRENCY || price.unit_amount!==PRICE || s.currency!==CURRENCY || s.amount_total!==PRICE || s.amount_subtotal!==PRICE) throw new HttpError(502,'payment_verification_failed');
  if(s.status==='expired')return 'expired';
  if(s.status==='open')return 'open';
  if(s.status!=='complete')throw new HttpError(502,'payment_verification_failed');
  const pi=s.payment_intent;
  if(s.payment_status!=='paid')return pi?.status==='canceled' || pi?.status==='requires_payment_method' ? 'failed' : 'pending';
  const charge=pi?.latest_charge;
  if (pi?.status!=='succeeded' || pi.currency!==CURRENCY || pi.amount_received!==PRICE || !charge || charge.paid!==true || charge.captured!==true || charge.amount_captured!==PRICE || charge.currency!==CURRENCY) throw new HttpError(502,'payment_verification_failed');
  if (charge.refunded===true || charge.amount_refunded>0 || charge.disputed===true) return 'revoked';
  return 'paid';
}
function checkoutURL(session) {
  const u=new URL(session.url);
  if(u.origin!=='https://checkout.stripe.com' || u.username || u.password) throw new HttpError(502,'payment_service_unavailable');
  return u.href;
}
async function reconcile(row,stripe,env,now,sessionId=row.session_id) {
  if(!SESSION.test(sessionId || ''))throw new HttpError(502,'payment_verification_failed');
  const s=await stripe('/checkout/sessions/'+sessionId+'?expand[]=line_items&expand[]=payment_intent.latest_charge');
  const status=checkoutState(s,row,env);
  const result=await env.DB.prepare(`UPDATE checkout_orders SET session_id=?,verified_status=?,verified_at=?
    WHERE owner_hash=? AND attempt=? AND (session_id IS NULL OR session_id=?)`).bind(s.id,status,now,row.owner_hash,row.attempt,s.id).run();
  if (!result.meta.changes) throw new HttpError(409,'retry');
  return status==='open' ? {status,url:checkoutURL(s)} : {status};
}
function createParams(env,row) {
  return {mode:'payment','line_items[0][price_data][product]':row.product_id,'line_items[0][price_data][currency]':CURRENCY,'line_items[0][price_data][unit_amount]':String(PRICE),'line_items[0][price_data][tax_behavior]':'inclusive','line_items[0][quantity]':'1',
    'payment_method_types[0]':'card','adaptive_pricing[enabled]':'false',client_reference_id:row.owner_hash,'metadata[attempt]':row.attempt,'metadata[offer]':OFFER,
    success_url:returnUrl(env,row.locale,'return'),cancel_url:returnUrl(env,row.locale,'cancel'),locale:row.locale};
}
async function checkout(request,env,stripe,h,now) {
  if (!(request.headers.get('content-type')||'').toLowerCase().startsWith('application/json')) throw new HttpError(415,'json_required');
  let body;try { body=JSON.parse(await limitedText(request,1024)); } catch(error) { if(error instanceof HttpError) throw error; throw new HttpError(400,'invalid_request'); }
  if (!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).some(k=>k!=='lang') || (body.lang!==undefined&&!['de','tr','en','es','fr'].includes(body.lang))) throw new HttpError(400,'invalid_request');
  await allowCreation(env,request,now);
  const locale=body.lang||'de';
  await env.DB.prepare(`INSERT INTO checkout_orders(owner_hash,attempt,started_at,locale,product_id) VALUES(?,?,?,?,?) ON CONFLICT(owner_hash) DO NOTHING`).bind(h,crypto.randomUUID(),now,locale,env.STRIPE_PRODUCT_ID).run();
  let row=await orderFor(env.DB,h);
  if(row.session_id) {
    const verified=await reconcile(row,stripe,env,now);
    if (!['expired','failed','revoked'].includes(verified.status))return reply(verified);
    if (verified.status==='revoked') return reply(verified);
    await renewAttempt(env.DB,row,now,locale,env.STRIPE_PRODUCT_ID);row=await orderFor(env.DB,h);
  } else if(now-row.started_at>=DAY) {
    // An unbound URL has never been returned to the buyer. Rotate before replaying a retired Stripe idempotency key.
    await renewAttempt(env.DB,row,now,locale,env.STRIPE_PRODUCT_ID);row=await orderFor(env.DB,h);
  }
  if (row.session_id) return reply(await reconcile(row,stripe,env,now));
  if(!await merchantReady(env,stripe,now))throw new HttpError(503,'merchant_unavailable');
  const session=await stripe('/checkout/sessions',createParams(env,row),'kopfparty-'+row.attempt);
  if(!matchesOrder(session,row,env))throw new HttpError(502,'payment_verification_failed');
  const saved=await env.DB.prepare('UPDATE checkout_orders SET session_id=? WHERE owner_hash=? AND attempt=? AND (session_id IS NULL OR session_id=?)').bind(session.id,h,row.attempt,session.id).run();
  if(!saved.meta.changes)throw new HttpError(409,'retry');
  if(session.status!=='open')return reply(await reconcile({...row,session_id:session.id},stripe,env,now));
  return reply({status:'open',url:checkoutURL(session)});
}
async function renewAttempt(db,row,now,locale,product) {
  await db.prepare(`UPDATE checkout_orders SET attempt=?,started_at=?,session_id=NULL,verified_status=NULL,verified_at=NULL,locale=?,product_id=? WHERE owner_hash=? AND attempt=?`).bind(crypto.randomUUID(),now,locale,product,row.owner_hash,row.attempt).run();
}
async function webhook(request,env,stripe,now) {
  if (!env.STRIPE_WEBHOOK_SECRET)throw new HttpError(503,'webhook_unavailable');
  const raw=await limitedText(request,262144);
  const fields=(request.headers.get('stripe-signature')||'').split(',').map(p=>p.trim().split('='));
  const times=fields.filter(([k])=>k==='t');const ts=times[0]?.[1];const sigs=fields.filter(([k,v])=>k==='v1'&&OWNER.test(v)).slice(0,8);
  if(times.length!==1 || !/^\d{10}$/.test(ts||'') || Math.abs(now-Number(ts))>300 || !sigs.length)throw new HttpError(400,'invalid_event');
  const key=await crypto.subtle.importKey('raw',utf8.encode(env.STRIPE_WEBHOOK_SECRET),{name:'HMAC',hash:'SHA-256'},false,['verify']);
  const message=utf8.encode(ts+'.'+raw);const valid=await Promise.all(sigs.map(([,v])=>crypto.subtle.verify('HMAC',key,unhex(v),message)));
  if(!valid.includes(true))throw new HttpError(400,'invalid_event');
  let event;try {event=JSON.parse(raw);} catch {throw new HttpError(400,'invalid_event');}
  if(event?.livemode!==env.STRIPE_SECRET_KEY.includes('_live_'))throw new HttpError(400,'mode_mismatch');
  if(!['checkout.session.completed','checkout.session.async_payment_succeeded','checkout.session.async_payment_failed','checkout.session.expired'].includes(event.type))return reply({received:true});
  const session=event.data?.object;
  if(session?.metadata?.offer!==OFFER)return reply({received:true});
  if(!OWNER.test(session.client_reference_id||'')||!ATTEMPT.test(session.metadata.attempt||'')||!SESSION.test(session.id||''))throw new HttpError(400,'invalid_event');
  const row=await orderFor(env.DB,session.client_reference_id);
  // Older expired attempts and other app installations sharing the Stripe account are harmless.
  if(row && row.attempt===session.metadata.attempt)await reconcile(row,stripe,env,now,session.id);
  return reply({received:true});
}
async function catalogue(lang,env,send) {
  const app=appURL(env);
  const options={redirect:'error',signal:AbortSignal.timeout(10000),cache:'no-store'};
  const meta=await send(new URL('assets/pro-access.json',app).href,options);
  if(!meta.ok)throw new HttpError(503,'catalog_unavailable');
  const manifest=await meta.json();const entry=manifest.catalogs?.[lang];
  if(!entry)throw new HttpError(404,'unknown_language');
  if(entry.path!==`assets/pro-${lang}.bin` || typeof entry.iv!=='string')throw new HttpError(503,'catalog_unavailable');
  const res=await send(new URL(entry.path,app).href,options);if(!res.ok)throw new HttpError(503,'catalog_unavailable');
  const key=await crypto.subtle.importKey('raw',unhex(env.CATALOG_KEY_HEX),'AES-GCM',false,['decrypt']);
  const iv=Uint8Array.from(atob(entry.iv),c=>c.charCodeAt(0));
  const data=await crypto.subtle.decrypt({name:'AES-GCM',iv},key,await res.arrayBuffer());
  const pack=JSON.parse(new TextDecoder().decode(data));if(!pack?.topics||!pack?.traps)throw new HttpError(503,'catalog_unavailable');
  return reply({topics:pack.topics,traps:pack.traps});
}
export function createWorker({send=fetch,clock=seconds}={}) {
  return {async fetch(request,env) {
    let cors=null,response;
    try {
      const origin=request.headers.get('Origin');const app=appURL(env);
      if(origin && origin!==app.origin) throw new HttpError(403,'origin_denied');
      cors=origin;
      const path=new URL(request.url).pathname,method=request.method;
      if(method==='OPTIONS')response=new Response(null,{status:204,headers:{'Access-Control-Allow-Methods':'GET, POST, OPTIONS','Access-Control-Allow-Headers':'Authorization, Content-Type','Access-Control-Max-Age':'600'}});
      else if (method === 'GET' && /^\/v1\/preview\/catalog\/(de|tr|en|es|fr)$/.test(path)) {
        const supplied = /^Bearer ([0-9a-f]{64})$/.exec(request.headers.get('authorization') || '');
        const expires = Date.parse(env.PREVIEW_UNTIL || '');
        if (!Number.isFinite(expires) || clock() * 1000 >= expires ||
            !OWNER.test(env.PREVIEW_INVITE_DIGEST || '') || !supplied ||
            await digest(supplied[1]) !== env.PREVIEW_INVITE_DIGEST) {
          throw new HttpError(403, 'preview_unavailable');
        }
        response = await catalogue(path.slice(-2), env, send);
      }
      else if(path==='/v1/status' && method==='GET') {
        let available=configured(env);
        if(available){try{await env.DB.prepare('SELECT owner_hash FROM checkout_orders LIMIT 1').first();await env.DB.prepare('SELECT bucket FROM checkout_limits LIMIT 1').first();available=await merchantReady(env,stripeClient(env,send),clock());}catch{available=false;}}
        response=reply({available});
      } else {
        if(!configured(env))throw new HttpError(503,'unavailable');
        const stripe=stripeClient(env,send),now=clock();
        if(path==='/v1/webhook' && method==='POST')response=await webhook(request,env,stripe,now);
        else if(path==='/v1/checkout'&&method==='POST')response=await checkout(request,env,stripe,await ownerOf(request),now);
        else if((path==='/v1/access'&&method==='POST') || (/^\/v1\/catalog\/[a-z]{2}$/.test(path)&&method==='GET')) {
          const row=await orderFor(env.DB,await ownerOf(request));
          const status=row?.session_id?(await reconcile(row,stripe,env,now)).status:'none';
          if(path==='/v1/access')response=reply({status});
          else if(status==='paid')response=await catalogue(path.slice(-2),env,send);
          else response=reply({status},403);
        }else throw new HttpError(404,'not_found');
      }
    } catch(error) {
      response=reply({error:error instanceof HttpError?error.code:'unavailable'},error instanceof HttpError?error.status:503);
    }
    response.headers.set('Vary','Origin');if(cors)response.headers.set('Access-Control-Allow-Origin',cors);
    return response;
  }};
}
export default createWorker();
