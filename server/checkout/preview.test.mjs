import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createWorker} from './worker.mjs';

test('preview invite is scoped to the catalogue and expires at the configured instant', async () => {
  const invite='a'.repeat(64), origin='https://sdem-beep.github.io';
  const toHex=bytes=>Buffer.from(bytes).toString('hex');
  const digest=toHex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(invite)));
  const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},true,['encrypt']);
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const pack={topics:{animals:['cat']},traps:{}};
  const encrypted=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,new TextEncoder().encode(JSON.stringify(pack)));
  const expiry='2027-01-07T23:00:00Z';
  let time=Date.parse(expiry)/1000-1;
  const env={PREVIEW_INVITE_DIGEST:digest,PREVIEW_UNTIL:expiry,CATALOG_KEY_HEX:toHex(await crypto.subtle.exportKey('raw',key))};
  const languages=['de','tr','en','es','fr'];
  const catalogs=Object.fromEntries(languages.map(lang=>[lang,{path:'assets/pro-'+lang+'.bin',iv:Buffer.from(iv).toString('base64')}]));
  let outbound=0;
  const worker=createWorker({clock:()=>time,send:async(url)=>{
    outbound++;
    assert.ok(url.startsWith(origin+'/kopfparty/assets/'));
    return url.endsWith('.json') ? Response.json({catalogs}) : new Response(encrypted);
  }});
  const get=(path,token=invite,method='GET',userOrigin=origin)=>worker.fetch(new Request('https://example.test'+path,{method,headers:{Origin:userOrigin,Authorization:'Bearer '+token}}),env);
  assert.equal((await get('/v1/preview/catalog/de','')).status,403);
  assert.equal((await get('/v1/preview/catalog/en','b'.repeat(64))).status,403);
  assert.equal((await get('/v1/preview/catalog/de',invite,'GET','https://other.example')).status,403);
  assert.equal((await get('/v1/checkout',invite,'POST')).status,503);
  assert.equal((await get('/v1/catalog/de',invite)).status,503);
  assert.deepEqual(await(await get('/v1/status')).json(),{available:false});
  assert.equal(outbound,0);
  for(const lang of languages){
    const res=await get('/v1/preview/catalog/'+lang);
    assert.equal(res.status,200);
    assert.equal(res.headers.get('access-control-allow-origin'),origin);
    assert.match(res.headers.get('cache-control'),/no-store/);
    assert.deepEqual(await res.json(),pack);
  }
  time++;
  assert.equal((await get('/v1/preview/catalog/de')).status,403);
  time--;
  delete env.PREVIEW_UNTIL;
  assert.equal((await get('/v1/preview/catalog/de')).status,403);
  env.PREVIEW_UNTIL=expiry;
  delete env.PREVIEW_INVITE_DIGEST;
  assert.equal((await get('/v1/preview/catalog/de')).status,403);
  assert.equal(outbound,languages.length*2);
});
