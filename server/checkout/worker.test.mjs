import {test} from 'node:test';
import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import fs from 'node:fs/promises';
import {createHmac} from 'node:crypto';
import {createWorker} from './worker.mjs';

const APP='https://sdem-beep.github.io/kopfparty/', API='https://checkout.local';
const owner='a'.repeat(64), other='b'.repeat(64), now=1800000000;
const schema=await fs.readFile(new URL('schema.sql',import.meta.url),'utf8');
async function fixture(){
  const db=new DatabaseSync(':memory:');db.exec(schema);
  function prep(sql,args=[]){const q=db.prepare(sql);return {bind:(...args)=>prep(sql,args),first:async()=>q.get(...args)??null,run:async()=>({meta:q.run(...args)})};}
  const env={STRIPE_SECRET_KEY:'sk_test_mockOnly',STRIPE_MODE:'test',STRIPE_WEBHOOK_SECRET:'whsec_mockOnly',STRIPE_PRODUCT_ID:'prod_mockOnly',CATALOG_KEY_HEX:'13'.repeat(32),DB:{prepare:prep}};
  const pack={topics:{countries:['Apia']},traps:{animals:[['cat','paw','fur','pet']]}};
  const iv=crypto.getRandomValues(new Uint8Array(12));const key=await crypto.subtle.importKey('raw',Buffer.from(env.CATALOG_KEY_HEX,'hex'),'AES-GCM',false,['encrypt']);
  const ciphertext=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(pack)));
  const manifest={catalogs:{en:{path:'assets/pro-en.bin',iv:Buffer.from(iv).toString('base64')}}};
  const sessions=new Map(),idempotent=new Map(),creations=[],fetches=[];const account={object:'account',charges_enabled:true},product={id:env.STRIPE_PRODUCT_ID,object:'product',active:true,livemode:false};
  function send(path,opts){fetches.push(path);if(path===APP+'assets/pro-access.json')return Response.json(manifest);if(path===APP+'assets/pro-en.bin')return new Response(ciphertext);
    assert(path.startsWith('https://api.stripe.com/v1/'));assert.equal(opts.headers.Authorization,'Bearer '+env.STRIPE_SECRET_KEY);
    if(path.endsWith('/v1/account'))return Response.json(account);
    if(path.includes('/v1/products/'))return Response.json(product);
    if(opts.method==='POST'){
      assert.equal(path,'https://api.stripe.com/v1/checkout/sessions');const p=Object.fromEntries(opts.body);const k=opts.headers['Idempotency-Key'];
      if(idempotent.has(k))return Response.json(idempotent.get(k));
      assert.equal(p['line_items[0][price_data][unit_amount]'],'299');assert.equal(p['line_items[0][price_data][product]'],env.STRIPE_PRODUCT_ID);assert.equal(p['line_items[0][price_data][currency]'],'eur');assert.equal(p['line_items[0][quantity]'],'1');assert.equal(p['adaptive_pricing[enabled]'],'false');assert.equal(p.mode,'payment');
      assert(!p.success_url.includes(owner));assert(!p.cancel_url.includes(owner));assert(p.success_url.startsWith(APP+'?lang='));
      const id='cs_test_order0000'+(creations.length+1),s={id,livemode:false,mode:'payment',metadata:{offer:p['metadata[offer]'],attempt:p['metadata[attempt]']},client_reference_id:p.client_reference_id,status:'open',payment_status:'unpaid',payment_intent:null,currency:'eur',amount_total:299,amount_subtotal:299,line_items:{has_more:false,data:[{quantity:1,price:{type:'one_time',product:env.STRIPE_PRODUCT_ID,currency:'eur',unit_amount:299}}]},url:'https://checkout.stripe.com/c/pay/'+id};
      idempotent.set(k,structuredClone(s));sessions.set(id,s);creations.push(s);return Response.json(s);
    }
    const id=new URL(path).pathname.split('/').pop();return sessions.has(id)?Response.json(sessions.get(id)):Response.json({error:'not found'},{status:404});
  }
  const worker=createWorker({send,clock:()=>now});
  async function req(path,{method='POST',token=owner,body,origin=new URL(APP).origin,headers={}}={}){
    const h=new Headers(headers);if(token)h.set('Authorization','Bearer '+token);if(origin)h.set('Origin',origin);
    if(body!==undefined&&!h.has('Content-Type'))h.set('Content-Type','application/json');
    const r=await worker.fetch(new Request(API+path,{method,headers:h,body:body===undefined?undefined:typeof body==='string'?body:JSON.stringify(body)}),env);
    return {code:r.status,headers:r.headers,data:r.status===204?null:await r.json()};
  }
  const checkout=(opts={})=>req('/v1/checkout',{body:{lang:'de'},...opts});const access=(token=owner)=>req('/v1/access',{token});const catalog=()=>req('/v1/catalog/en',{method:'GET'});
  function paid(s){Object.assign(s,{status:'complete',payment_status:'paid',payment_intent:{status:'succeeded',amount_received:299,currency:'eur',latest_charge:{currency:'eur',amount_captured:299,paid:true,captured:true,refunded:false,amount_refunded:0,disputed:false}}});}
  const event=(s,type='checkout.session.completed')=>JSON.stringify({id:'evt_fixture',livemode:false,type,data:{object:{id:s.id,client_reference_id:s.client_reference_id,metadata:s.metadata}}});
  const webhook=(raw,time=now,signature)=>req('/v1/webhook',{origin:null,token:null,body:raw,headers:{'stripe-signature':'t='+time+',v1='+(signature??createHmac('sha256',env.STRIPE_WEBHOOK_SECRET).update(time+'.'+raw).digest('hex'))}});
  return {env,db,req,checkout,access,catalog,webhook,event,paid,creations,sessions,fetches,pack,manifest,account,product};
}

test('readiness, missing/invalid config, allowed origin + JSON-only request with no client-supplied price',async()=>{
 const f=await fixture();assert.deepEqual((await f.req('/v1/status',{method:'GET',token:null})).data,{available:true});f.env.STRIPE_MODE='live';assert.deepEqual((await f.req('/v1/status',{method:'GET',token:null})).data,{available:false});f.env.STRIPE_MODE='test';
 const pre=await f.req('/v1/access',{method:'OPTIONS',token:null});assert.equal(pre.code,204);assert.equal(pre.headers.get('access-control-allow-origin'),new URL(APP).origin);
 assert.equal((await f.checkout({origin:'https://unrelated.example'})).code,403);assert.equal((await f.checkout({token:null})).code,401);assert.equal((await f.checkout({body:{price:1,lang:'de'}})).code,400);assert.equal((await f.checkout({body:{return_url:'https://unrelated.example'}})).code,400);assert.equal(f.creations.length,0);
 f.db.exec('DROP TABLE checkout_orders');assert.deepEqual((await f.req('/v1/status',{method:'GET'})).data,{available:false});
});
test('simultaneous purchase clicks, redirects, repeat visits and concurrent fulfillments are idempotent',async()=>{
 const f=await fixture();const rr=await Promise.all([f.checkout(),f.checkout(),f.checkout({body:{lang:'fr'}})]);assert(rr.every(r=>r.code===200&&r.data.status==='open'&&r.data.url===rr[0].data.url));assert.equal(f.creations.length,1);
 assert.equal((await f.access()).data.status,'open');assert.equal((await f.catalog()).code,403);assert(!f.fetches.some(u=>u.includes('pro-access')));assert.equal((await f.access(other)).data.status,'none');
 const s=f.creations[0];assert.notEqual(s.client_reference_id,owner);f.paid(s);const results=await Promise.all([f.access(),f.webhook(f.event(s)),f.webhook(f.event(s)),f.checkout()]);assert(results.every(r=>r.code===200));assert.equal(results[0].data.status,'paid');assert.equal(results[3].data.status,'paid');assert(!results[3].data.url);assert.equal(f.creations.length,1);
 const content=await f.catalog();assert.deepEqual(content.data,f.pack);assert.match(content.headers.get('cache-control'),/no-store/);assert(!JSON.stringify(content.data).includes(f.env.CATALOG_KEY_HEX));assert.equal((await f.req('/v1/catalog/en',{method:'GET',token:other})).code,403);
});
test('pending never grants or creates a new charge; expiration permits a fresh explicit attempt; old event ignored',async()=>{
 const f=await fixture();await f.checkout();const old=f.creations[0];old.status='complete';old.payment_intent={status:'processing'};assert.equal((await f.access()).data.status,'pending');assert.equal((await f.checkout()).data.status,'pending');assert.equal((await f.catalog()).code,403);
 old.status='expired';assert.equal((await f.access()).data.status,'expired');assert.equal((await f.checkout()).data.status,'open');assert.equal(f.creations.length,2);assert.equal((await f.webhook(f.event(old,'checkout.session.expired'))).code,200);assert.equal((await f.access()).data.status,'open');
 const current=f.creations[1];current.status='complete';current.payment_intent={status:'requires_payment_method'};assert.equal((await f.access()).data.status,'failed');
});
test('a signed but unpaid event cannot grant access; signatures, timestamp, order/product/amount and refunds are checked',async()=>{
 const f=await fixture();await f.checkout();const s=f.creations[0];const raw=f.event(s);assert.equal((await f.webhook(raw,now-301)).code,400);assert.equal((await f.webhook(raw,now,'0'.repeat(64))).code,400);assert.equal((await f.webhook(raw)).code,200);assert.equal((await f.catalog()).code,403);
 f.paid(s);s.amount_total=1;assert.equal((await f.catalog()).code,502);s.amount_total=299;s.line_items.data[0].price.product='prod_wrong';assert.equal((await f.catalog()).code,502);s.line_items.data[0].price.product=f.env.STRIPE_PRODUCT_ID;
 s.payment_intent.latest_charge.amount_refunded=1;assert.equal((await f.access()).data.status,'revoked');assert.equal((await f.catalog()).code,403);assert.equal((await f.checkout()).data.status,'revoked');s.payment_intent.latest_charge.amount_refunded=0;s.payment_intent.latest_charge.disputed=true;assert.equal((await f.access()).data.status,'revoked');assert.equal(f.creations.length,1);
});
test('new language can be published in manifest and the server never follows arbitrary asset paths',async()=>{
 const f=await fixture();await f.checkout();f.paid(f.creations[0]);assert.equal((await f.req('/v1/catalog/it',{method:'GET'})).code,404);f.manifest.catalogs.it={path:'https://unrelated.example/key',iv:'bad'};assert.equal((await f.req('/v1/catalog/it',{method:'GET'})).code,503);assert(!f.fetches.some(s=>s.startsWith('https://unrelated.example')));
});
test('lost response or database write can be reconciled by replay and by webhook before the buyer returns',async()=>{
 const f=await fixture();await f.checkout();const s=f.creations[0];f.db.prepare('UPDATE checkout_orders SET session_id=NULL').run();
 assert.equal((await f.access()).data.status,'none');assert.equal((await f.checkout()).data.url,s.url);assert.equal(f.creations.length,1);
 f.db.prepare('UPDATE checkout_orders SET session_id=NULL').run();f.paid(s);assert.equal((await f.webhook(f.event(s))).code,200);assert.equal((await f.access()).data.status,'paid');assert.equal(f.db.prepare('SELECT verified_status FROM checkout_orders').get().verified_status,'paid');
});
test('partial refund, malformed event, expired signature and rate limit never expose buyer data or secrets',async()=>{
 const f=await fixture();for(let i=0;i<12;i++)assert.equal((await f.checkout()).code,200);assert.equal((await f.checkout()).code,429);assert.equal(f.creations.length,1);
 const s=f.creations[0];f.paid(s);s.metadata.offer='unexpected';const bad=await f.catalog();assert.equal(bad.code,502);assert.deepEqual(bad.data,{error:'payment_verification_failed'});
 assert.equal((await f.webhook('{')).code,400);assert.equal((await f.webhook('x'.repeat(262145))).code,413);
});
test('status stays unavailable without every merchant binding, completed onboarding, or live/test alignment',async()=>{
 for(const field of ['STRIPE_SECRET_KEY','STRIPE_PRODUCT_ID','CATALOG_KEY_HEX','DB']){const f=await fixture();delete f.env[field];const r=await f.req('/v1/status',{method:'GET',token:null});assert.deepEqual(r.data,{available:false});assert.equal(f.fetches.length,0);assert.equal((await f.checkout()).code,503);}
 const f=await fixture();delete f.env.STRIPE_MODE;assert.deepEqual((await f.req('/v1/status',{method:'GET'})).data,{available:false});assert.equal(f.fetches.length,0);
 const onboarding=await fixture();onboarding.account.charges_enabled=false;assert.deepEqual((await onboarding.req('/v1/status',{method:'GET'})).data,{available:false});assert.equal((await onboarding.checkout()).code,503);assert.equal(onboarding.creations.length,0);
 const wrong=await fixture();wrong.product.livemode=true;assert.deepEqual((await wrong.req('/v1/status',{method:'GET'})).data,{available:false});
 const archived=await fixture();archived.product.active=false;assert.deepEqual((await archived.req('/v1/status',{method:'GET'})).data,{available:false});
});
