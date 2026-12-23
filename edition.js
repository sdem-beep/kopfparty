'use strict';

window.KopfEdition = (() => {
  const storageKey = 'kopfparty.pro.code.v1';
  const languages = ['de','tr','en'];
  let full = null;
  let busy = false;
  const catalog = language => (full || window.KopfFreeWords)[language];
  const isPro = () => Boolean(full);
  const words = (id,language) => catalog(language).topics[id].slice();
  const traps = language => catalog(language).traps;
  const from64 = value => Uint8Array.from(atob(value), c => c.charCodeAt(0));
  const fromHex = value => Uint8Array.from(value.match(/../g), v => parseInt(v,16));
  const toHex = bytes => Array.from(new Uint8Array(bytes), x => x.toString(16).padStart(2,'0')).join('');

  async function resource(url,kind){
    const response = await fetch(url);
    if(!response.ok) throw new Error('unavailable');
    return kind === 'json' ? response.json() : response.arrayBuffer();
  }

  async function load(code){
    const hex = String(code || '').trim().toUpperCase().replace(/^KP[-\s]*/,'').replace(/[-\s]/g,'');
    if(!/^[A-F0-9]{32}$/.test(hex)) throw new Error('invalid');
    const api = window.crypto?.subtle;
    if(!api) throw new Error('unavailable');
    const raw = fromHex(hex);
    const id = toHex(await api.digest('SHA-256',raw));
    const manifest = await resource('assets/pro-access.json','json');
    const wrapped = manifest.passes[id];
    if(!wrapped) throw new Error('invalid');
    const asKey = material => api.importKey('raw',material,'AES-GCM',false,['decrypt']);
    const decrypt = (key,iv,data) => api.decrypt({name:'AES-GCM',iv:from64(iv)},key,data);
    const packKey = await asKey(await decrypt(await asKey(raw),wrapped.iv,from64(wrapped.data)));
    const sets = await Promise.all(languages.map(async language => {
      const file = manifest.catalogs[language];
      const data = await decrypt(packKey,file.iv,await resource(file.path,'bytes'));
      const pack = JSON.parse(new TextDecoder().decode(data));
      if(!pack.topics || !pack.traps) throw new Error('unavailable');
      return [language,pack];
    }));
    full = Object.fromEntries(sets);
    return hex;
  }

  const title = () => isPro() ? 'Kopfparty Pro' : 'Kopfparty Free';
  function refresh(){
    languageData();
    if(page === 'home' && !modal.open) home(false);
  }
  function showEdition(){
    const free = T('Alle 8 Spiele und 30 Begriffe je offiziellem Paket. Eigene Begriffe und Themen kannst du zusätzlich anlegen.',
      '8 oyunun tamamı ve her resmî pakette 30 kelime. Kendi kelimelerini ve konularını da ekleyebilirsin.',
      'All 8 games and 30 words per official pack. You can also add your own words and topics.');
    const pro = T('Alle Wortpakete in allen Spielsprachen vollständig freischalten. Einmalig, ohne Abo oder weitere In-App-Käufe.',
      'Tüm kelime paketlerinin tamamını bütün oyun dillerinde aç. Tek seferlik; abonelik veya ek uygulama içi satın alma yok.',
      'Unlock the full word packs in every game language. One unlock, with no subscription or additional in-app purchases.');
    const active = T('Auf diesem Gerät aktiv','Bu cihazda etkin','Active on this device');
    const label = T('Persönlicher Pro-Code','Kişisel Pro kodu','Personal Pro code');
    const entry = isPro() ? '' : `<form id="kp-code-form"><label for="kp-license-code">${label}</label>
      <input id="kp-license-code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="KP-…" maxlength="60" required>
      <button class="btn full" type="submit">${T('Pro-Code einlösen','Pro kodunu kullan','Redeem Pro code')}</button>
      <p class="kp-plan-status" role="status" aria-live="polite"></p></form>`;
    dialog(T('Deine Spielversion','Oyun sürümün','Your game edition'),`<div class="kp-plans">
      <section><h3>Kopfparty Free</h3>${isPro()?'':`<small>${active}</small>`}<p>${free}</p></section>
      <section class="kp-pro-plan"><h3>Kopfparty Pro</h3>${isPro()?`<small>${active}</small>`:''}<p>${pro}</p>${entry}</section></div>`);
    const form = modal.querySelector('#kp-code-form');
    if(form) form.addEventListener('submit',async event => {
      event.preventDefault();
      if(busy) return;
      busy=true;
      const input=form.querySelector('input'),submit=form.querySelector('button'),status=form.querySelector('[role=status]');
      submit.disabled=true;
      status.textContent=T('Wortpakete werden geöffnet …','Kelime paketleri açılıyor…','Opening word packs…');
      try{
        const hex=await load(input.value);
        let saved=true;
        try{localStorage.setItem(storageKey,hex);}catch{saved=false;}
        if(form.isConnected) close();
        refresh();
        toast(saved?T('Kopfparty Pro ist freigeschaltet.','Kopfparty Pro etkinleştirildi.','Kopfparty Pro is unlocked.'):
          T('Pro ist für diese Sitzung aktiv. Hebe deinen Code fürs nächste Mal auf.','Pro bu oturum için etkin. Kodunu bir sonraki oyun için sakla.','Pro is active for this session. Keep your code for next time.'));
      }catch(error){
        status.textContent=error.message==='invalid'?T('Der Code wurde nicht erkannt. Prüfe ihn und versuche es erneut.','Kod tanınmadı. Kontrol edip tekrar dene.','Code not recognised. Check it and try again.'):
          T('Pakete konnten nicht geladen werden. Stelle eine Verbindung her und versuche es erneut.','Paketler yüklenemedi. İnternete bağlanıp tekrar dene.','Could not load the packs. Connect to the internet and try again.');
      }finally{busy=false;submit.disabled=false;}
    });
  }
  async function restore(){
    let code;
    try{code=localStorage.getItem(storageKey);}catch{}
    if(!code) return;
    try{await load(code);refresh();}
    catch{toast(T('Pro-Pakete konnten nicht geladen werden. Dein Code bleibt gespeichert.','Pro paketleri yüklenemedi. Kodun kayıtlı kalır.','Pro packs could not load. Your code is still saved.'));}
  }
  document.addEventListener('click',event=>{
    if(event.target.closest('[data-a="edition"]')) showEdition();
  });
  return {isPro,words,traps,title,restore};
})();
