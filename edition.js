'use strict';

window.KopfEdition = (() => {
  const storageKey = 'kopfparty.pro.code.v1';
  const languages = Object.keys(window.KopfFreeWords);
  let licensedPack = null;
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
    full = licensedPack = Object.fromEntries(sets);
    return hex;
  }

  const title = () => isPro() ? 'Kopfparty Pro' : 'Kopfparty Free';
  function refresh(){
    languageData();
    if(page === 'home') home(false);
  }
  const purchase=()=>window.KopfCheckout;
  const price=()=>new Intl.NumberFormat(lang,{style:'currency',currency:'EUR'}).format(2.99);
  function purchaseMessage(state){
    switch(state){
      case 'paid': return T('Kauf bestätigt. Pro ist freigeschaltet.','Ödeme onaylandı. Pro etkin.','Payment confirmed. Pro is unlocked.','Pago confirmado. Pro está activo.','Paiement confirmé. Pro est activé.');
      case 'checking': return T('Kaufbestätigung wird abgerufen …','Satın alma kontrol ediliyor…','Checking your purchase…','Comprobando la compra…','Vérification de votre achat…');
      case 'pending': return T('Die Zahlung wird verarbeitet. Pro öffnet sich nach der Bestätigung.','Ödeme işleniyor. Onaydan sonra Pro açılacak.','Your payment is processing. Pro opens once it is confirmed.','Tu pago se está procesando. Pro se activará al confirmarse.','Votre paiement est en cours. Pro sera activé après confirmation.');
      case 'failed': case 'expired':return T('Dieser Kauf wurde nicht abgeschlossen. Du kannst einen neuen Kauf starten.','Satın alma tamamlanmadı. Tekrar deneyebilirsin.','This purchase was not completed. You can try again.','La compra no se ha completado. Puedes volver a intentarlo.','L’achat n’a pas abouti. Vous pouvez réessayer.');
      case 'revoked':return T('Für diesen Kauf ist keine aktive Freischaltung vorhanden.','Bu satın alma için etkin bir erişim yok.','This purchase has no active entitlement.','Esta compra no tiene acceso activo.','Cet achat ne donne plus accès à Pro.');
      case 'different-browser':return T('Öffne das Spiel im Browser, in dem du bezahlt hast.','Oyunu ödeme yaptığın tarayıcıda aç.','Open the game in the browser you used to pay.','Abre el juego en el navegador que usaste para pagar.','Ouvrez le jeu dans le navigateur utilisé pour le paiement.');
      default:return '';
    }
  }
  function showEdition(){
    const free=T('Alle 8 Spiele und 30 Begriffe je offiziellem Paket. Eigene Begriffe und Themen kannst du zusätzlich anlegen.',
      '8 oyunun tamamı ve her resmî pakette 30 kelime. Kendi kelimelerini ve konularını da ekleyebilirsin.',
      'All 8 games and 30 words per official pack. You can also add your own words and topics.',
      'Los 8 juegos y 30 palabras por paquete oficial. También puedes añadir tus propias palabras y temas.',
      'Les 8 jeux et 30 mots par pack officiel. Vous pouvez aussi ajouter vos propres mots et thèmes.');
    const pro=T('Alle Wortpakete in allen Spielsprachen. Einmal zahlen, ohne Abo oder weitere In-App-Käufe.',
      'Her oyun dilinde tüm kelime paketleri. Tek ödeme, abonelik veya ek satın alma yok.',
      'All word packs in every game language. Pay once, with no subscription or additional purchases.',
      'Todos los paquetes de palabras en todos los idiomas. Un único pago, sin suscripción ni compras adicionales.',
      'Tous les packs de mots dans toutes les langues du jeu. Un seul paiement, sans abonnement ni achat supplémentaire.');
    const active=T('Auf diesem Gerät aktiv','Bu cihazda etkin','Active on this device','Activo en este dispositivo','Activé sur cet appareil');
    const label=T('Vorhandenen Pro-Code einlösen','Mevcut Pro kodunu kullan','Redeem an existing Pro code','Canjear un código Pro existente','Utiliser un code Pro existant');
    const restoreLabel=T('Kaufbeleg wiederherstellen','Satın alma kaydını geri yükle','Restore purchase file','Restaurar mi compra desde un archivo','Rétablir mon achat depuis un fichier');
    const entry=isPro()?(purchase().hasPaid()?`<button type="button" class="ghost" data-kp-backup>${T('Kaufbeleg für Gerätewechsel sichern','Cihaz değişikliği için satın alma kaydını sakla','Back up purchase for another device','Guardar el justificante para cambiar de dispositivo','Sauvegarder le justificatif pour changer d’appareil')}</button>`:''):`<div data-checkout-area><button type="button" class="btn full" data-kp-buy hidden>${T('Pro kaufen','Pro satın al','Buy Pro','Comprar Pro','Acheter Pro')} · ${price()}</button>
      <p data-kp-availability aria-live="polite"></p>
      <button type="button" class="ghost" data-kp-verify ${purchase()?.hasProof()?'':'hidden'}>${T('Kauf prüfen','Satın almayı kontrol et','Check purchase','Verificar la compra','Vérifier l’achat')}</button>
      <p data-kp-purchase-message role="status">${purchaseMessage(purchase()?.state())}</p></div>
      <button type="button" class="ghost" data-kp-restore-file>${restoreLabel}</button><input type="file" data-kp-file accept=".json,application/json" hidden>
      <details class="kp-legacy-pass"><summary>${label}</summary><form id="kp-code-form">
      <label for="kp-license-code">${T('Pro-Code','Pro kodu','Pro code','Código Pro','Code Pro')}</label><input id="kp-license-code" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="KP-…" maxlength="60" required>
      <button class="btn full" type="submit">${T('Pro-Code einlösen','Pro kodunu kullan','Redeem Pro code','Canjear código Pro','Activer le code Pro')}</button>
      <p class="kp-plan-status" role="status" aria-live="polite"></p></form></details>`;
    dialog(T('Deine Spielversion','Oyun sürümün','Your game edition','Tu versión del juego','Votre version du jeu'),`<div class="kp-plans" data-kp-edition-dialog>
      <section><h3>Kopfparty Free</h3>${isPro()?'':`<small>${active}</small>`}<p>${free}</p></section>
      <section class="kp-pro-plan"><h3>Kopfparty Pro · ${price()}</h3>${isPro()?`<small>${active}</small>`:''}<p>${pro}</p>${entry}</section></div>`);
    modal.querySelector('[data-kp-backup]')?.addEventListener('click',()=>purchase().backup());
    const file=modal.querySelector('[data-kp-file]');
    if(file){
      modal.querySelector('[data-kp-restore-file]').addEventListener('click',()=>file.click());
      file.addEventListener('change',async()=>{if(!file.files[0])return;try{await purchase().restoreFile(file.files[0]);}catch(error){
        toast(error.message==='invalid'?T('Kein gültiger Kaufbeleg.','Geçerli bir satın alma kaydı değil.','This purchase file is not valid.','El archivo de compra no es válido.','Ce fichier d’achat est invalide.'):
          T('Wiederherstellung fehlgeschlagen. Prüfe deine Verbindung.','Geri yüklenemedi. Bağlantını kontrol et.','Could not restore. Check your connection.','No se pudo restaurar. Comprueba tu conexión.','Restauration impossible. Vérifiez votre connexion.'));
      }finally{file.value='';}});
    }
    const area=modal.querySelector('[data-checkout-area]');
    if(area){
      const buy=area.querySelector('[data-kp-buy]'),availability=area.querySelector('[data-kp-availability]'),status=area.querySelector('[data-kp-purchase-message]');
      const showError=error=>{status.textContent=error?.message==='storage'?T('Erlaube die lokale Speicherung, damit dein Kauf diesem Browser zugeordnet werden kann.','Satın almanın tanınması için yerel depolamaya izin ver.','Allow local storage so this browser can remember your purchase.','Permite el almacenamiento local para recordar tu compra.','Autorisez le stockage local pour conserver votre achat.'):T('Verbindung fehlgeschlagen. Versuche es erneut.','Bağlantı kurulamadı. Tekrar dene.','Connection failed. Please try again.','No se pudo conectar. Inténtalo de nuevo.','Connexion impossible. Réessayez.');};
      purchase().available().then(ready=>{
        if(!area.isConnected)return;
        buy.hidden=!ready || ['pending','revoked'].includes(purchase().state());
        availability.textContent=ready?'':T('Der Direktkauf ist derzeit nicht verfügbar.','Doğrudan satın alma şu anda kullanılamıyor.','Direct purchase is currently unavailable.','La compra directa no está disponible en este momento.','L’achat direct est momentanément indisponible.');
      });
      buy.addEventListener('click',async()=>{buy.disabled=true;try{await purchase().buy(lang);}catch(error){showError(error);}finally{buy.disabled=false;}});
      area.querySelector('[data-kp-verify]').addEventListener('click',()=>purchase().check().catch(showError));
    }
    const form = modal.querySelector('#kp-code-form');
    if(form) form.addEventListener('submit',async event => {
      event.preventDefault();
      if(busy) return;
      busy=true;
      const input=form.querySelector('input'),submit=form.querySelector('button'),status=form.querySelector('[role=status]');
      submit.disabled=true;
      status.textContent=T('Wortpakete werden geöffnet …','Kelime paketleri açılıyor…','Opening word packs…','Abriendo los paquetes…','Ouverture des packs…');
      try{
        const hex=await load(input.value);
        let saved=true;
        try{localStorage.setItem(storageKey,hex);}catch{saved=false;}
        if(form.isConnected) close();
        refresh();
        toast(saved?T('Kopfparty Pro ist freigeschaltet.','Kopfparty Pro etkinleştirildi.','Kopfparty Pro is unlocked.','Kopfparty Pro está activo.','Kopfparty Pro est activé.'):
          T('Pro ist für diese Sitzung aktiv. Hebe deinen Code fürs nächste Mal auf.','Pro bu oturum için etkin. Kodunu bir sonraki oyun için sakla.','Pro is active for this session. Keep your code for next time.','Pro está activo durante esta sesión. Guarda tu código.','Pro est activé pour cette session. Conservez votre code.'));
      }catch(error){
        status.textContent=error.message==='invalid'?T('Der Code wurde nicht erkannt. Prüfe ihn und versuche es erneut.','Kod tanınmadı. Kontrol edip tekrar dene.','Code not recognised. Check it and try again.','Código no reconocido. Revísalo y vuelve a intentarlo.','Code non reconnu. Vérifiez-le et réessayez.'):
          T('Pakete konnten nicht geladen werden. Stelle eine Verbindung her und versuche es erneut.','Paketler yüklenemedi. İnternete bağlanıp tekrar dene.','Could not load the packs. Connect to the internet and try again.','No se han podido cargar los paquetes. Comprueba tu conexión.','Impossible de charger les packs. Vérifiez votre connexion.');
      }finally{busy=false;submit.disabled=false;}
    });
  }
  async function restore(){
    purchase()?.initialize(pack=>{full=pack;refresh();},()=>{full=licensedPack;refresh();},state=>{
      const output=modal.querySelector('[data-kp-purchase-message]');
      if((state==='paid'&&output)||(state==='revoked'&&modal.open&&!output&&modal.querySelector('[data-kp-edition-dialog]')))showEdition();
      else if(output){output.textContent=purchaseMessage(state);const buy=modal.querySelector('[data-kp-buy]');if(buy&&['pending','revoked'].includes(state))buy.hidden=true;}
      if(state==='different-browser'||(state==='checking'&&!modal.open))toast(purchaseMessage(state));
    }).catch(()=>{});
    let code;
    try{code=localStorage.getItem(storageKey);}catch{}
    if(!code) return;
    try{await load(code);refresh();}
    catch{toast(T('Pro-Pakete konnten nicht geladen werden. Dein Code bleibt gespeichert.','Pro paketleri yüklenemedi. Kodun kayıtlı kalır.','Pro packs could not load. Your code is still saved.','No se han podido cargar los paquetes Pro. Tu código sigue guardado.','Impossible de charger les packs Pro. Votre code reste enregistré.'));}
  }
  document.addEventListener('click',event=>{
    if(event.target.closest('[data-a="edition"]')) showEdition();
  });
  return {isPro,words,traps,title,restore};
})();
