'use strict';

window.KopfCheckout=(()=>{
  const origin='https://kopfparty-pro-kauf.slimbaton1.chatgpt.site';
  const proofKey='kopfparty.purchase.device.v1';
  const version=15;
  let syncing=null,availability=null,timer=0,ongoing=false,applyPack,clearPack,changed;
  let current='none',attempts=0,hasPack=false;
  function readProof(create=false){
    try{
      const existing=localStorage.getItem(proofKey);
      if(/^[a-f0-9]{64}$/.test(existing||''))return existing;
      if(!create)return null;
      const bytes=window.crypto.getRandomValues(new Uint8Array(32));
      const proof=Array.from(bytes,v=>v.toString(16).padStart(2,'0')).join('');
      localStorage.setItem(proofKey,proof);
      if(localStorage.getItem(proofKey)!==proof)throw Error('storage');
      return proof;
    }catch{if(create)throw Error('storage');return null;}
  }
  function openPurchaseDB(){
    return new Promise((ok,no)=>{
      const req=window.indexedDB.open('kopfparty.purchases',1);
      req.onupgradeneeded=()=>req.result.createObjectStore('offline');
      req.onerror=()=>no(req.error);req.onsuccess=()=>ok(req.result);
    });
  }
  async function purchaseProof(){
    if(navigator.locks?.request)return navigator.locks.request(proofKey,()=>readProof(true));
    if(!window.indexedDB)throw Error('storage');
    const db=await openPurchaseDB().catch(()=>{throw Error('storage');});
    try{
      // This write transaction serializes first-time proof creation across tabs.
      return await new Promise((resolve,reject)=>{
        const tx=db.transaction('offline','readwrite');
        const req=tx.objectStore('offline').get('purchase-proof-lock');
        let proof;
        req.onsuccess=()=>{try{proof=readProof(true);}catch{tx.abort();}};
        tx.oncomplete=()=>resolve(proof);
        tx.onerror=tx.onabort=()=>reject(Error('storage'));
      });
    }finally{db.close();}
  }
  async function cached(action,value){
    if(!window.indexedDB) return null;
    const db=await openPurchaseDB();
    try {
      return await new Promise((ok,no)=>{
        const tx=db.transaction('offline',action==='get'?'readonly':'readwrite');
        const s=tx.objectStore('offline');
        const req=action==='get'?s.get('pack'):action==='delete'?s.delete('pack'):s.put(value,'pack');
        tx.oncomplete=()=>ok(req.result);tx.onerror=()=>no(tx.error);tx.onabort=()=>no(tx.error);
      });
    }finally{db.close();}
  }
  async function request(path,method='GET',proof,body){
    const headers={Accept:'application/json'};
    if(proof)headers.Authorization='Bearer '+proof;
    if(body)headers['Content-Type']='application/json';
    const response=await fetch(origin+path,{method,headers,cache:'no-store',credentials:'omit',
      referrerPolicy:'no-referrer',body:body?JSON.stringify(body):undefined,signal:globalThis.AbortSignal?.timeout?.(20000)});
    if(!response.ok)throw Error(response.status===429?'retry':'network');
    return response.json();
  }
  function valid(packs){
    return packs && Object.keys(window.KopfFreeWords).every(l=>packs[l]?.topics&&packs[l]?.traps);
  }
  async function available(){
    if(!availability)availability=request('/v1/status').then(r=>r.available===true).catch(()=>false);
    const status=await availability;
    if(!status)availability=null;
    return status;
  }
  function notify(){if(changed)changed(current);}
  function later(){
    clearTimeout(timer);
    if(attempts<10 && (current==='pending'||current==='checking')){
      attempts++;timer=setTimeout(()=>check(true).catch(()=>{}),Math.min(30000,2000*attempts));
    }
  }
  async function check(allowRetry=false){
    if(syncing)return syncing;
    const proof=readProof();
    if(!proof)return 'none';
    syncing=(async()=>{
      try{
        const result=await request('/v1/access','POST',proof);
        current=result.status;
        if(current==='paid'){
          if(!hasPack){
            const sets=await Promise.all(Object.keys(window.KopfFreeWords).map(async language=>
              [language,await request('/v1/catalog/'+language,'GET',proof)]));
            const pack=Object.fromEntries(sets);
            if(!valid(pack))throw Error('network');
            await cached('set',{version,proof,pack}).catch(()=>{});
            applyPack(pack);hasPack=true;
          }
          clearTimeout(timer);attempts=0;
        }else if(current==='revoked'){
          await cached('delete').catch(()=>{});hasPack=false;clearPack();clearTimeout(timer);
        }
        notify();
        return current;
      }catch(error){
        if(!hasPack)current='checking';notify();throw error;
      }finally{syncing=null;if(allowRetry)later();}
    })();
    return syncing;
  }
  async function buy(language){
    if(ongoing)return;
    ongoing=true;
    try{
      const proof=await purchaseProof();
      const result=await request('/v1/checkout','POST',proof,{lang:language});
      if(result.status==='open'){
        const url=new URL(result.url);
        if(url.protocol!=='https:'||url.hostname!=='checkout.stripe.com')throw Error('network');
        location.assign(url.href);
      }else if(result.status==='paid'||result.status==='pending'){attempts=0;await check(true);}
      else throw Error(result.status==='revoked'?'revoked':'network');
    }finally{ongoing=false;}
  }
  async function initialize(apply,clear,listener){
    applyPack=apply;clearPack=clear;changed=listener;
    const url=new URL(location.href),state=url.searchParams.get('checkout');
    if(state==='return'||state==='cancel'){
      url.searchParams.delete('checkout');try{history.replaceState(null,'',url);}catch{}
    }
    const proof=readProof();
    if(!proof){if(state==='return'){current='different-browser';notify();}return;}
    const stored=await cached('get').catch(()=>null);
    if(stored?.version===version&&stored.proof===proof&&valid(stored.pack)){
      applyPack(stored.pack);hasPack=true;current='paid';
    }
    if(state==='return'){current='checking';notify();}
    await check(true).catch(()=>{});
    window.addEventListener('online',()=>{attempts=0;check(true).catch(()=>{});});
  }
  function backup(){
    const proof=readProof();
    if(!proof||(!hasPack&&current!=='paid'))throw Error('missing');
    const blob=new Blob([JSON.stringify({format:'kopfparty-purchase-v1',receipt:proof})],{type:'application/json'});
    const url=URL.createObjectURL(blob);
    const link=document.createElement('a');link.href=url;link.download='Kopfparty-Kaufbeleg.json';
    document.body.append(link);link.click();link.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
  }
  async function restoreFile(file){
    if(!file||file.size>2048)throw Error('invalid');
    let record;
    try{record=JSON.parse(await file.text());}catch{throw Error('invalid');}
    if(record?.format!=='kopfparty-purchase-v1'||!(/^[a-f0-9]{64}$/.test(record.receipt)))throw Error('invalid');
    if((await request('/v1/access','POST',record.receipt)).status!=='paid')throw Error('invalid');
    try{localStorage.setItem(proofKey,record.receipt);}catch{throw Error('storage');}
    if(syncing)await syncing.catch(()=>{});
    hasPack=false;await check();
  }
  return {available,buy,initialize,backup,restoreFile,check:()=>{attempts=0;return check(true);},state:()=>current,hasPaid:()=>hasPack||current==='paid',hasProof:()=>Boolean(readProof())};
})();
