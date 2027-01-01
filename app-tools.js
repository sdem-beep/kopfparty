'use strict';

window.KopfSession = (() => {
  const KEY='session.v2';
  let restoring=false;
  function clear(){
    if(window.KopfEdition?.isPreviewSession())return;
    try{localStorage.removeItem('kopfparty.'+KEY);localStorage.removeItem('kopfparty.party.session.v1');}catch{}
  }
  function checkpoint(){
    if(window.KopfEdition?.isPreviewSession()||restoring||typeof page==='undefined'||page==='home')return;
    if(['final','party-final','casting-final','koffer-final','bidding-final'].includes(page)){clear();return;}
    let payload=null;
    if(window.KopfLobby.extraGames()[page]){
      const state=window.KopfLobby.extraGames()[page].snapshot();
      if(state)payload={kind:page,state};
    }else if(page.startsWith('party-')){
      const state=window.KopfPartyModes?.snapshot();
      if(state)payload={kind:'party',state};
    }else if(page==='impostor'){
      const state=typeof KopfpartyImpostor!=='undefined'?KopfpartyImpostor.snapshot?.():null;
      if(state)payload={kind:'impostor',state};else clear();
    }else if(game&&['ready','permission','countdown','play','pause','review'].includes(page)){
      let left=remaining;
      if(page==='play'&&cfg.seconds)left=Math.max(0,clockEnd-now());
      payload={kind:'classic',state:{game,turn,activeCard,remaining:left,phase:page}};
    }
    if(!payload)return;
    const record={version:2,language:lang,gameType,selected:[...selected],cfg:{...cfg},
      savedAt:Date.now(),...payload};
    try{localStorage.setItem('kopfparty.'+KEY,JSON.stringify(record));}catch{}
  }
  function get(){
    if(window.KopfEdition?.isPreviewSession())return null;
    const saved=read(KEY,null);
    return saved&&saved.version===2&&KopfLocale.codes.includes(saved.language)&&['classic','impostor','party',...Object.keys(window.KopfLobby.extraGames())].includes(saved.kind)?saved:null;
  }
  function renderResume(){
    const el=$('#kp-resume');if(!el)return;
    const saved=get();if(!saved){el.innerHTML='';return;}
    const names=window.KopfLobby?.typeNames()||{};
    const date=new Date(saved.savedAt);
    const dateText=Number.isFinite(date.getTime())?date.toLocaleDateString(lang,{day:'numeric',month:'short'}):'';
    el.innerHTML=`<div class="kp-resume-card"><div><strong>${T('Eure Runde wartet','Oyununuz sizi bekliyor','Your game is waiting')}</strong><small>${esc(names[saved.gameType]||'Kopfparty')} · ${esc(dateText)}</small></div>
      <div class="kp-resume-actions">${button('resumeSaved',T('Fortsetzen','Devam et','Continue'),'btn','play')}<button class="textbtn" data-a="discardSaved" aria-label="${T('Spielstand entfernen','Kaydı kaldır','Remove saved game')}">${ic('x')}</button></div></div>`;
  }
  function resume(){
    const saved=get();if(!saved)return;
    restoring=true;
    try{
      stopClock();sleep();close();window.KopfPartyModes?.stop();
      lang=saved.language;save('language',lang);
      if(!window.KopfLobby.validTypes.includes(saved.gameType))throw new Error('Invalid game');
      gameType=saved.gameType;
      const config=saved.cfg||{};
      cfg.players=Math.min(12,Math.max(2,Number(config.players)||2));
      cfg.seconds=[0,30,45,60,90,120].includes(config.seconds)?config.seconds:60;
      cfg.rounds=Math.min(5,Math.max(1,Number(config.rounds)||1));
      cfg.mode=['tips','yes','mime'].includes(config.mode)?config.mode:'tips';
      cfg.names=Array.from({length:12},(_,i)=>String(config.names?.[i]||'').slice(0,18));
      cfg.teamMode=config.teamMode===true&&!window.KopfLobby.individualOnly(gameType);
      languageData();selected.clear();(Array.isArray(saved.selected)?saved.selected:[]).forEach(id=>selected.add(id));
      window.KopfLobby.ensureSelection();window.KopfLobby.persist();
      const module=window.KopfLobby.extraGames()[saved.kind];
      if(module){
        game=null;if(gameType!==saved.kind||!module.restore(saved.state))throw new Error('Invalid game state');
      }else if(saved.kind==='party'){
        game=null;if(!window.KopfPartyModes.restore(saved.state))throw new Error('Invalid party game');
      }else if(saved.kind==='impostor'){
        game=null;if(!KopfpartyImpostor.restore(saved.state))throw new Error('Invalid impostor game');
      }else{
        const s=saved.state,g=s?.game;
        if(!g||!Array.isArray(g.names)||g.names.length<2||g.names.length>12||!Array.isArray(g.cards)||!g.cards.length||
          !Array.isArray(g.bag)||!Array.isArray(g.scores)||g.scores.length!==g.names.length||
          !Number.isInteger(g.index)||g.index<0||g.index>=g.names.length*cfg.rounds)throw new Error('Invalid classic game');
        game=g;turn=Array.isArray(s.turn)?s.turn:[];activeCard=s.activeCard||null;shownCard=activeCard;
        remaining=Number.isFinite(s.remaining)?Math.max(0,s.remaining):cfg.seconds*1000;
        flashUntil=0;previousSecond=-1;
        if(s.phase==='ready'||s.phase==='permission'||(s.phase==='countdown'&&!activeCard&&!turn.length)){ready();}
        else if(s.phase==='review'){
          activeCard=null;shownCard=null;page='pause';
          finishTurn(T('Gespeicherte Wertung','Kayıtlı sonuç','Saved turn review'));
        }else{
          page='play';clockEnd=now()+remaining;pause();
        }
      }
    }catch{
      clear();game=null;home(false);
      toast(T('Dieser Spielstand ließ sich nicht wiederherstellen. Eure Wortlisten bleiben erhalten.','Bu oyun kaydı açılamadı. Kelime listelerin korunuyor.','This game could not be restored. Your word lists are still saved.'));
    }finally{restoring=false;checkpoint();}
  }
  document.addEventListener('click',e=>{
    const action=e.target.closest('[data-a]')?.dataset.a;
    if(action==='resumeSaved')resume();
    if(action==='discardSaved'){
      dialog(T('Spielstand entfernen?','Oyun kaydı silinsin mi?','Remove saved game?'),`<p>${T('Nur diese unterbrochene Partie wird entfernt. Figuren und Wortlisten bleiben gespeichert.','Yalnızca yarım kalan oyun silinir. Karakterler ve kelime listeleri korunur.','Only the unfinished game is removed. Characters and word lists stay saved.')}</p>`,
        `<div class="stack">${button('close',T('Behalten','Koru','Keep'),'btn')}${button('confirmDiscard',T('Spielstand entfernen','Oyunu sil','Remove game'),'btn secondary')}</div>`);
    }
    if(action==='confirmDiscard'){clear();close();renderResume();}
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)checkpoint();});
  window.addEventListener('pagehide',checkpoint);
  return {checkpoint,clear,get,resume,renderResume};
})();

window.KopfApp = (() => {
  let deferredInstall=null,registration=null;
  const isInstalled=()=>matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
  const offlineReady=()=>Boolean(navigator.serviceWorker?.controller);
  function refreshStatus(){
    const node=$('#kp-offline-state');if(!node)return;
    node.textContent=offlineReady()?T('Offline bereit · Auf diesem Gerät gespeichert','Çevrimdışı hazır · Bu cihazda kayıtlı','Ready offline · Saved on this device'):
      T('Ohne Konto · Spielt am selben Handy','Hesap gerekmez · Aynı telefonda oynayın','No account · Play on the same phone');
  }
  function info(){
    dialog(T('Kopfparty als App','Kopfparty uygulaması','Kopfparty as an app'),`<div class="kp-info-list">
      <p><strong>${isInstalled()?T('Auf deinem Startbildschirm','Ana ekranında','On your home screen'):T('Zum Startbildschirm hinzufügen','Ana ekrana ekle','Add to your home screen')}</strong>
      ${deferredInstall?T('Installiere die Web-App direkt auf deinem Gerät.','Web uygulamasını cihazına yükle.','Install the web app on your device.'):
      T('Android: Browsermenü → „App installieren“ oder „Zum Startbildschirm“. iPhone: In Safari „Teilen“ → „Zum Home-Bildschirm“.','Android: Tarayıcı menüsü → “Uygulamayı yükle” veya “Ana ekrana ekle”. iPhone: Safari’de “Paylaş” → “Ana Ekrana Ekle”.','Android: browser menu → Install app or Add to home screen. iPhone: in Safari, Share → Add to Home Screen.')}</p>
      <p><strong>${offlineReady()?T('Offline bereit','Çevrimdışı hazır','Ready offline'):T('Offline-Vorbereitung','Çevrimdışı hazırlık','Preparing offline play')}</strong>
      ${offlineReady()?T('Die Spielinhalte sind auf diesem Gerät zwischengespeichert und ohne Internet verfügbar.','Oyun içerikleri bu cihazda saklanıyor ve internet olmadan kullanılabilir.','Game content is cached on this device and available without the internet.'):
        T('Öffne das Spiel einmal vollständig mit Internet. Danach bestätigt die Startseite „Offline bereit“.','Oyunu bir kez internetle tamamen aç. Hazır olduğunda ana sayfada “Çevrimdışı hazır” yazar.','Open the game fully while online. The home screen will confirm when it is ready offline.')}</p>
      <p><strong>${T('Deine Spieldaten','Oyun verilerin','Your game data','Tus datos de juego','Vos données de jeu')}</strong>
      ${T('Figuren, Namen, Themenmischungen und der letzte Spielstand werden lokal gespeichert. Beim Löschen der Browserdaten gehen diese Angaben verloren. Sichere eigene Wortpakete über „Meine Pakete“.','Karakterler, isimler, konu seçimleri ve son oyun yerel olarak kaydedilir. Tarayıcı verileri silinirse bunlar da silinir. Kendi kelime paketlerini “Paketlerim” bölümünden yedekle.','Characters, names, topic mixes and your last game are stored locally. Clearing browser data removes them. Back up your custom words through My packs.')}</p>
      <p><strong>Kopfparty Pro</strong> ${T('Stripe verarbeitet die Zahlung. Der Kaufdienst speichert den Zahlungsstatus und ordnet ihn deinem Browser zu. Sichere deinen Kaufbeleg unter „Pro“, bevor du Geräte wechselst oder Browserdaten löschst.','Ödemeyi Stripe işler. Satın alma hizmeti ödeme durumunu kaydeder ve tarayıcınla eşleştirir. Cihaz değiştirmeden veya tarayıcı verilerini silmeden önce Pro bölümünden satın alma kaydını yedekle.','Stripe processes the payment. The purchase service records your payment status and links it to your browser. Back up your purchase file under Pro before switching devices or clearing browser data.','Stripe procesa el pago. El servicio de compras guarda el estado del pago y lo vincula a tu navegador. Guarda el justificante en Pro antes de cambiar de dispositivo o borrar los datos del navegador.','Stripe traite le paiement. Le service d’achat enregistre le statut du paiement et le relie à votre navigateur. Sauvegardez le justificatif dans Pro avant de changer d’appareil ou d’effacer les données du navigateur.')}</p>
      <p class="kp-private-note">${T('Ortsnamen ausgewählt, übersetzt und bearbeitet nach','Yer adları seçilirken, çevrilirken ve uyarlanırken kullanılan kaynak:','Place names selected, translated and adapted from')} <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>.</p>
      <p class="kp-private-note">${T('Diese installierbare Web-App ist die aktuelle Spielversion. Eine kostenpflichtige Veröffentlichung in den App-Stores ist noch nicht erfolgt.','Bu yüklenebilir web uygulaması güncel oyun sürümüdür. Ücretli mağaza yayını henüz yapılmadı.','This installable web app is the current game. A paid app-store release has not happened yet.')}</p>
      </div>`,`${deferredInstall?button('installApp',T('App installieren','Uygulamayı yükle','Install app'),'btn full','plus'):''}${registration?.waiting?button('updateApp',T('Neue Version laden','Yeni sürümü yükle','Load new version'),'btn secondary full'):''}`);
  }
  window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferredInstall=e;});
  window.addEventListener('appinstalled',()=>{deferredInstall=null;refreshStatus();});
  document.addEventListener('click',async e=>{
    const action=e.target.closest('[data-a]')?.dataset.a;
    if(action==='appInfo')info();
    if(action==='installApp'&&deferredInstall){
      const prompt=deferredInstall;deferredInstall=null;await prompt.prompt();await prompt.userChoice;close();refreshStatus();
    }
    if(action==='updateApp'&&registration?.waiting){
      KopfSession.checkpoint();registration.waiting.postMessage({type:'ACTIVATE_UPDATE'});
    }
  });
  if('serviceWorker'in navigator&&location.protocol!=='file:'){
    let alreadyControlled=Boolean(navigator.serviceWorker.controller);
    navigator.serviceWorker.addEventListener('controllerchange',()=>{
      refreshStatus();if(alreadyControlled)location.reload();alreadyControlled=true;
    });
    navigator.serviceWorker.register('./sw.js').then(reg=>{
      registration=reg;
      if(reg.waiting)toast(T('Eine neue Version ist unter „App & Speicherung“ bereit.','Yeni sürüm “Uygulama ve kayıt” bölümünde hazır.','A new version is ready under App & storage.'));
      reg.addEventListener('updatefound',()=>reg.installing?.addEventListener('statechange',()=>refreshStatus()));
      navigator.serviceWorker.ready.then(refreshStatus);
    }).catch(()=>{});
  }
  KopfSession.renderResume();refreshStatus();
  window.KopfEdition?.restore();
  return {refreshStatus,info};
})();
