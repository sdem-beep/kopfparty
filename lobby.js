'use strict';

(() => {
  const extraGames=()=>({casting:window.KopfCasting,bidding:window.KopfBidding,koffer:window.KopfKoffer});
  const validTypes=['classic','impostor','casting','bidding','koffer','wordtrap','draw','blitz'];
  const individualOnly=type=>type==='impostor'||type==='casting';
  const saved=read('setup.v2',{}) || {};
  const between=(v,a,b,f)=>Number.isInteger(v)&&v>=a&&v<=b?v:f;
  cfg.players=between(saved.players,2,12,2);
  cfg.seconds=[0,30,45,60,90,120].includes(saved.seconds)?saved.seconds:60;
  cfg.rounds=between(saved.rounds,1,5,1);
  cfg.mode=['tips','yes','mime'].includes(saved.mode)?saved.mode:'tips';
  cfg.teamMode=saved.teamMode===true;
  cfg.names=Array.from({length:12},(_,i)=>typeof saved.names?.[i]==='string'?saved.names[i].slice(0,18):'');
  cfg.nameSets={people:Array.isArray(saved.nameSets?.people)?saved.nameSets.people.slice(0,12):cfg.names.slice(),
    teams:Array.isArray(saved.nameSets?.teams)?saved.nameSets.teams.slice(0,12):Array(12).fill('')};
  gameType=validTypes.includes(saved.gameType)?saved.gameType:'classic';
  const openCultures=location.hash==='#kulturen';
  if(openCultures&&['casting','wordtrap'].includes(gameType))gameType='classic';
  if(individualOnly(gameType)) cfg.teamMode=false;
  playerCountChosen=Boolean(saved.players);
  let tab=openCultures?'countries':'popular', search='', region='all', limit=30, pendingPack=null;
  const typeNames=()=>({
    classic:classicTitle(),impostor:impostorTitle(),wordtrap:T('Wörterfallen','Yasak Kelimeler','Word traps'),
    casting:T('Monster-Casting','Canavar Seçmeleri','Monster Casting'),bidding:T('Wer bietet mehr?','Kim daha fazla sayar?','Who bids higher?'),
    koffer:T('Koffer-Chaos','Bavul Karmaşası','Suitcase Chaos'),draw:T('Zeichnen & Raten','Çiz ve Tahmin Et','Draw & guess'),blitz:T('Blitzkette','Hızlı Zincir','Quick chain')
  });
  const typeDescriptions=()=>({
    classic:T('Handy an die Stirn. Gemeinsam raten.','Telefon alnında. Birlikte tahmin et.','Phone to forehead. Guess together.'),
    impostor:T('Geheimes Wort. Eine Person blufft.','Gizli kelime. Biri blöf yapıyor.','A secret word. Someone is bluffing.'),
    wordtrap:T('Erklären. Drei Wörter sind verboten.','Anlat. Üç kelime yasak.','Give clues. Three words are forbidden.'),
    draw:T('Ein Begriff. Eine Zeichnung. Eure Ideen.','Bir kelime. Bir çizim. Sizin fikirleriniz.','One word. One drawing. Your ideas.'),
    casting:T('Eine Mission. Welches Monster kriegt den Job?','Bir görev. Hangi canavar işi kapacak?','One mission. Which monster gets the job?'),
    bidding:T('Höher bieten oder „Beweis es!“ rufen.','Teklifi artır ya da “Kanıtla!” de.','Raise the bid or call “Prove it!”.'),
    koffer:T('Reihe merken und den Koffer weiterpacken.','Sırayı hatırla ve bavula bir şey ekle.','Remember the order and pack one more thing.'),
    blitz:T('Ein Thema. Fünf Sekunden. Du bist dran.','Bir konu. Beş saniye. Sıra sende.','One topic. Five seconds. Your turn.')
  });
  const typeIcons={classic:'🤔',impostor:'🎭',casting:'🎙️',bidding:'🔔',koffer:'🧳',wordtrap:'🤫',draw:'🎨',blitz:'⚡'};
  const regionLabels=()=>({
    all:T('Alle Regionen','Tüm bölgeler','All regions'),europe:T('Europa','Avrupa','Europe'),
    mena:T('Nordafrika & Naher Osten','Kuzey Afrika ve Orta Doğu','North Africa & Middle East'),
    asia:T('Asien','Asya','Asia'),africa:T('Afrika','Afrika','Africa'),
    americas:T('Amerika','Amerika','Americas'),oceania:T('Ozeanien','Okyanusya','Oceania')
  });
  const norm=s=>String(s).toLocaleLowerCase(lang).normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i');
  const presetKey=()=> 'mixes.v2.'+lang;
  const groups=()=>cfg.teamMode?T('Teams','Takımlar','Teams'):T('Personen','Kişiler','Players');
  const label=i=>cfg.teamMode?T('Team ','Takım ','Team ')+(i+1):playerName(i);

  function persist(){
    cfg.nameSets[cfg.teamMode?'teams':'people']=cfg.names.slice();
    save('setup.v2',{players:cfg.players,seconds:cfg.seconds,rounds:cfg.rounds,mode:cfg.mode,names:cfg.names,
      nameSets:cfg.nameSets,teamMode:cfg.teamMode,gameType});
    save('selection.v2.'+lang,[...selected]);
  }
  function allSelectable(){
    return gameType==='wordtrap'
      ? tiles.filter(d=>d.section==='wordtrap')
      : tiles.filter(d=>d.section!=='wordtrap');
  }
  function ensureSelection(){
    const available=allSelectable();
    for(const id of selected) if(!available.some(d=>d.id===id)) selected.delete(id);
    if(!selected.size) {
      if(gameType==='wordtrap') available.forEach(d=>selected.add(d.id));
      else selected.add('mix');
    }
  }
  languageData();
  const savedSelection=read('selection.v2.'+lang,[]);
  if(Array.isArray(savedSelection)&&savedSelection.length){
    selected.clear();savedSelection.filter(id=>typeof id==='string').forEach(id=>selected.add(id));
  }
  ensureSelection();

  gameSwitch=function(){
    const descriptions=typeDescriptions();
    return `<div class="kp-mode-grid" role="group" aria-label="${T('Spiel wählen','Oyun seç','Choose a game')}">${validTypes.map(id=>`
      <button class="kp-mode" data-a="gameType" data-type="${id}" aria-pressed="${gameType===id}">
        <span class="kp-mode-icon" aria-hidden="true">${typeIcons[id]}</span>
        <span><strong>${typeNames()[id]}</strong><small>${descriptions[id]}</small></span>
        <span class="kp-mode-tick" aria-hidden="true">${ic('check')}</span>
      </button>`).join('')}</div>`;
  };
  chooseGame=function(type){
    if(page!=='home'||!validTypes.includes(type))return;
    const picker=$('#kp-games');
    if(picker)picker.open=false;
    if(type===gameType){$('#kp-game-toggle')?.focus({preventScroll:true});return;}
    const topics=$('#kp-choose-topics');
    if(topics)topics.open=false;
    gameType=type;
    if(individualOnly(type)&&cfg.teamMode) setGrouping(false,false);
    if(!playerCountChosen) cfg.players=type==='impostor'?3:2;
    tab='popular';search='';region='all';limit=30;
    ensureSelection();persist();home(false);
    $('#kp-game-toggle')?.focus({preventScroll:true});
  };

  function isCustom(d){return d.id==='own'||d.id.startsWith('custom-');}
  const cultural = deck=>deck.section==='cultures';
  const worldTopic = deck=>cultural(deck)||deck.section==='countries';
  const cultureTitle=()=>T('Kultur-Specials','Kültür temaları','Culture specials');
  const countryTitle=()=>T('Länderpakete','Ülke paketleri','Country packs');
  function topicList(){
    let list=allSelectable();
    const q=norm(search.trim());
    if(gameType!=='wordtrap'){
      if(tab==='countries'){
        list=list.filter(worldTopic).filter(d=>region==='all'||d.region===region);
        list.sort((a,b)=>Number(cultural(b))-Number(cultural(a))||a.title.localeCompare(b.title,lang));
      }else if(tab==='fans') list=list.filter(d=>d.section==='popculture'||['fairy','film','games','retro'].includes(d.id));
      else if(tab==='own') list=list.filter(isCustom);
      else if(!q) list=list.filter(d=>!d.section&&!isCustom(d)||d.id==='own');
    }
    if(q)list=list.filter(d=>norm(d.title+' '+(Array.isArray(d.searchNames)?d.searchNames.join(' '):(d.searchNames||''))).includes(q));
    return list;
  }
  // These positions match the original three-by-three illustration sheet.
  const cultureArt={culture_albanian:'0% 0%',culture_arab:'50% 0%',culture_japanese_daily:'100% 0%',
    culture_korean_daily:'0% 50%',culture_west_african_music:'50% 50%',culture_maori:'100% 50%',
    culture_caribbean_music:'0% 100%',culture_kurdish:'50% 100%'};
  function cultureCard(deck){
    const checked=selected.has(deck.id);
    const art=cultureArt[deck.id];
    const image=deck.id==='turkey'?'<img src="assets/turkish-tea.webp" alt="">':art?'':esc(deck.icon);
    const editLabel=T(deck.title+' bearbeiten',deck.title+' temasını düzenle','Edit '+deck.title, 'Editar '+deck.title, 'Modifier '+deck.title);
    return `<div class="kp-culture-item">
      <button type="button" class="kp-culture-pick" data-a="pick" data-id="${esc(deck.id)}" aria-pressed="${checked}">
        <span class="kp-culture-art" aria-hidden="true" ${art?`style="--art-position:${art}"`:''}>${image}</span>
        <span class="kp-culture-wording"><strong>${esc(deck.title)}</strong><small>${count(deck.words.length)}</small></span>
        <span class="kp-culture-tick" aria-hidden="true">${ic('check')}</span>
      </button>
      <button class="kp-culture-edit" data-a="editDeck" data-id="${esc(deck.id)}" aria-label="${esc(editLabel)}" title="${esc(editLabel)}">${ic('pencil')}</button></div>`;
  }
  function cultureShelf(decks,featured=false){
    if(!decks.length)return '';
    const ordered=decks.slice().sort((a,b)=>a.title.localeCompare(b.title,lang));
    return `<section class="kp-culture-shelf" aria-label="${cultureTitle()}"><div class="kp-culture-head">
      <h3>${cultureTitle()}</h3>
      ${featured?`<button data-a="topicTab" data-tab="countries" class="kp-culture-link">${T('Alle Länder & Kulturen','Tüm ülkeler ve kültürler','All countries & cultures')} ›</button>`:''}</div>
      <div class="kp-culture-grid">${ordered.map(cultureCard).join('')}</div>
      ${featured?`<button data-a="cultureMix" class="kp-culture-mix">${ic('plus')}${T('Kultur-Mix wählen','Kültür karmasını seç','Choose the culture mix')}</button>`:''}</section>`;
  }
  function topicBody(){
    const list=topicList();
    const shown=list.slice(0,limit);
    const atHome=gameType!=='wordtrap'&&tab==='popular'&&!search.trim();
    const cultures=atHome?allSelectable().filter(cultural):shown.filter(cultural);
    const regular=shown.filter(d=>!cultural(d));
    const total=gameType==='wordtrap'?T('Geprüfte Karten mit drei verbotenen Wörtern.','Üç yasak kelimeli hazır kartlar.','Prepared cards with three forbidden words.'):
      tab==='countries'?T('Wählt Kulturthemen und Länder einzeln oder kombiniert sie.','Kültür temalarını ve ülkeleri tek tek seçin veya birleştirin.','Choose individual cultures and countries, or combine them.'):
      tab==='own'?T('Eure Insider, Lieblingsfiguren und selbst erstellten Themen.','Şakalarınız, sevdiğiniz karakterler ve kendi konularınız.','Your inside jokes, favourite characters and personal topics.'):
      T('Mehrere Themen antippen und kombinieren.','Birden fazla konuya dokunup birleştirin.','Tap several topics to combine them.');
    return `<p class="kp-topic-note">${total}</p>${atHome?'':cultureShelf(cultures)}
      ${tab==='countries'&&regular.length?`<h3 class="kp-catalog-heading">${countryTitle()}</h3>`:''}
      ${regular.length?`<div class="grid kp-topic-grid">${regular.map(tile).join('')}</div>`:''}
      ${atHome?cultureShelf(cultures,true):''}
      ${!list.length?`<div class="kp-empty">${T('Kein passendes Thema gefunden.','Uygun konu bulunamadı.','No matching topics found.')}
        ${tab==='own'?button('createTopic',T('Eigenes Thema erstellen','Konu oluştur','Create a topic'),'btn secondary','plus'):''}</div>`:''}
      ${list.length>limit?`<div class="kp-more">${button('topicMore',T('Weitere '+(list.length-limit)+' anzeigen',(list.length-limit)+' konu daha göster','Show '+(list.length-limit)+' more', 'Mostrar '+(list.length-limit)+' más', 'Afficher '+(list.length-limit)+' de plus'),'ghost','plus')}</div>`:''}`;
  }
  function selectionBar(){
    const ids=[...selected];
    const chosen=allSelectable().filter(d=>selected.has(d.id));
    const text=chosen.map(d=>d.title).join(', ');
    return `<div class="kp-selection"><div><strong>${gameType==='wordtrap'?T('Eure Wörterfallen','Yasak kelimeleriniz','Your word traps'):T('Eure Mischung','Seçiminiz','Your mix')}</strong>
      <span title="${esc(text)}">${esc(text.length>100?text.slice(0,97)+'…':text)} · ${count(pool().length)}</span></div>
      <button data-a="resetMix" class="kp-small-btn">${T('Zurücksetzen','Sıfırla','Reset')}</button></div>`;
  }
  function presetsBar(){
    const presets=read(presetKey(),[]);
    if(!Array.isArray(presets)||!presets.length)return '';
    return `<div class="kp-saved"><span>${T('Gespeichert','Kayıtlı','Saved')}</span>${presets.slice(0,10).map(p=>`
      <button class="kp-chip" data-a="loadMix" data-id="${esc(p.id)}">${esc(p.title)}</button>`).join('')}</div>`;
  }
  function refreshTopics(){
    const el=$('#kp-topics');if(el)el.innerHTML=topicBody();
    const selection=$('#kp-selection');if(selection)selection.innerHTML=selectionBar();
    const presets=$('#kp-presets');if(presets)presets.innerHTML=presetsBar();
    syncDock();
  }
  function topicSummary(){
    const choices=allSelectable().filter(deck=>selected.has(deck.id));
    if(!choices.length)return T('Keine Auswahl','Seçim yok','None selected','Sin selección','Aucune sélection');
    if(gameType==='wordtrap'&&choices.length===allSelectable().length)return T('Alle Pakete','Tüm paketler','All packs','Todos los paquetes','Tous les packs');
    const names=choices.slice(0,2).map(deck=>deck.title);
    return names.join(', ')+(choices.length>2?' +'+(choices.length-2):'');
  }
  function topicChooser(isOpen){
    const regionOptions=regionLabels();
    return `<details id="kp-choose-topics" name="kp-home-choice" class="kp-topic-chooser" ${isOpen?'open':''}>
      <summary id="kp-topic-toggle" class="kp-round-row">
        <span class="kp-row-emblem kp-topic-emblem" aria-hidden="true"><img src="assets/mix.webp" alt=""></span>
        <span class="kp-row-caption"><small>${T('Themen','Konular','Topics')}</small><strong id="kp-topic-value">${esc(topicSummary())}</strong></span>
        ${ic('down','kp-row-chevron')}
      </summary>
      <div class="kp-topic-panel">
        <div class="kp-section-head"><h2>${T('Themen wählen','Konu seç','Choose topics')}</h2>
          <button class="ghost" data-a="libraryTools">${ic('settings')}${T('Meine Pakete','Paketlerim','My packs')}</button></div>
          ${gameType==='wordtrap'?`<p class="kp-topic-note">${T('Wörterfallen nutzt eigene vorbereitete Karten. Einzelne Wörter kannst du im Editor ausblenden.','Yasak Kelimeler hazır kartlar kullanır. Düzenleyicide kelimeleri gizleyebilirsin.','Word traps uses prepared cards. You can hide individual words in the editor.')}</p>`:
            `<div class="kp-topic-tabs" role="group" aria-label="${T('Themenbereiche','Konu alanları','Topic groups')}">${[
              ['popular',T('Beliebt','Popüler','Popular')],['countries',T('Länder & Kulturen','Ülkeler ve Kültürler','Countries & cultures')],
              ['fans',T('Anime, Film & Gaming','Anime, Film ve Oyun','Anime, film & gaming')],['own',T('Eigene','Kendi konularım','Custom')]
              ].map(([id,t])=>`<button data-a="topicTab" data-tab="${id}" aria-pressed="${tab===id}">${t}</button>`).join('')}</div>`}
          <div class="kp-find"><label class="kp-search"><span aria-hidden="true">⌕</span><input id="kp-topic-search" type="search" value="${esc(search)}" autocomplete="off" placeholder="${T('Thema oder Land suchen …','Konu veya ülke ara …','Search topics or countries …')}" aria-label="${T('Themen durchsuchen','Konuları ara','Search topics')}"></label>
          ${tab==='countries'?`<select id="kp-region" aria-label="${T('Region','Bölge','Region')}">${Object.entries(regionOptions).map(([id,t])=>`<option value="${id}" ${region===id?'selected':''}>${t}</option>`).join('')}</select>`:''}</div>
          <div id="kp-selection">${selectionBar()}</div><div id="kp-presets">${presetsBar()}</div>
          <div id="kp-topics">${topicBody()}</div>
          <div class="kp-topic-actions">${button('saveMix',T('Mischung speichern','Seçimi kaydet','Save mix'),'ghost','check')}
            ${button('manage',T('Wörter & Ausschlüsse','Kelimeler ve filtreler','Words & exclusions'),'ghost','pencil')}
            ${gameType==='wordtrap'?'':button('createTopic',T('Eigenes Thema','Kendi konum','Custom topic'),'ghost','plus')}</div>
      </div>
    </details>`;
  }
  function gameMenu(){
    const menu=T('Spielmenü','Oyun menüsü','Game menu');
    return `<details class="kp-header-menu"><summary id="kp-menu-toggle" aria-label="${esc(menu)}" title="${esc(menu)}"><span aria-hidden="true">•••</span></summary>
      <div class="kp-menu-panel">
        ${button('help',T('Spielregeln','Oyun kuralları','Rules'),'kp-menu-action','help')}
        ${button('share',T('Teilen','Paylaş','Share'),'kp-menu-action','share')}
        <button class="kp-menu-action" role="switch" aria-checked="${cfg.sound}" data-a="sound">${ic('sound')}${T('Spieltöne','Oyun sesleri','Game sounds')}<span class="kp-menu-switch" aria-hidden="true"></span></button>
        ${button('edition',KopfEdition.isPro()?KopfEdition.title():KopfEdition.isPreviewSession()?KopfEdition.previewTitle():T('Free · Pro ansehen','Free · Pro’yu gör','Free · View Pro'),'kp-menu-action','trophy')}
        ${button('appInfo',T('App & Speicherung','Uygulama ve kayıt','App & storage'),'kp-menu-action','phone')}
        <small id="kp-offline-state"></small>
      </div></details>`;
  }
  const gameArt={classic:'mint',impostor:'mime',bidding:'pink',wordtrap:'pink',draw:'pink',koffer:'pink',blitz:'spark'};
  function gameCard(isOpen){
    const title=typeNames()[gameType];
    const change=T('Spiel wechseln','Oyun değiştir','Change game','Cambiar juego','Changer de jeu');
    const art=gameType==='casting'
      ? '<span class="kp-hero-monster"></span>'
      : `<img src="assets/${gameArt[gameType]}.webp" alt="">`;
    return `<details id="kp-games" name="kp-home-choice" class="kp-game-choice" ${isOpen?'open':''}>
      <summary id="kp-game-toggle" class="kp-current-game" data-game="${gameType}" aria-label="${esc(change+' · '+title)}">
        <span class="kp-game-copy"><span class="kp-game-label">${T('Euer Spiel','Oyununuz','Your game','Vuestro juego','Votre jeu')}</span>
          <strong class="kp-game-title">${title}</strong><span class="kp-game-description">${typeDescriptions()[gameType]}</span>
          <span class="kp-change-game">${change} ${ic('down')}</span></span>
        <span class="kp-game-art" aria-hidden="true">${art}</span>
      </summary>
      ${gameSwitch()}
    </details>`;
  }
  home=function(scroll=true){
    window.KopfPartyModes?.stop();
    Object.values(extraGames()).forEach(module=>module?.stop());
    document.title='Kopfparty · '+typeNames()[gameType];
    ensureSelection();
    const gamesOpen=$('#kp-games')?.open===true;
    const topicsOpen=$('#kp-choose-topics')?.open??openCultures;
    show(`<header class="top kp-top kp-simple-header"><a class="brand" href="${esc(location.pathname)}" aria-label="Kopfparty"><img src="assets/logo.webp" alt="">Kopfparty</a>
      <nav class="tools" aria-label="${T('Spielmenü','Oyun menüsü','Game menu')}">${langSwitch()}${gameMenu()}</nav></header>
      <main class="wrap home kp-home kp-simple-home">
        <h1 class="sr">Kopfparty</h1>
        <div id="kp-resume"></div>
        ${KopfEdition.previewInfo()}
        ${gameCard(gamesOpen)}
        <section class="kp-round-options" aria-label="${T('Eure Runde','Grubunuz','Your group')}">
          ${gameType==='casting'?'':topicChooser(topicsOpen)}
          <button type="button" class="kp-round-row kp-group-row config" data-a="setup">${dockSettings()}</button>
        </section>
        <div class="kp-launch-action">${button('new',T('Spiel starten','Oyuna başla','Start game'),'btn full','play')}</div>
      </main>`,'home',false,scroll);
    if(KopfEdition.previewLoading()){
      const launch=$('.kp-launch-action [data-a="new"]');
      if(launch){launch.disabled=true;launch.setAttribute('aria-busy','true');}
    }
    window.KopfSession?.renderResume();
    window.KopfApp?.refreshStatus();
  };
  dockSettings=function(){
    return `<span class="kp-row-emblem kp-group-emblem" aria-hidden="true">${ic('users')}</span>
      <span class="kp-row-caption"><small>${T('Eure Gruppe','Grubunuz','Your group','Vuestro grupo','Votre groupe')}</small><strong>${cfg.players} ${groups()}</strong></span>
      ${ic('down','kp-row-chevron')}`;
  };
  syncDock=function(){
    if(page!=='home')return;
    const group=$('.kp-group-row');if(group)group.innerHTML=dockSettings();
    const topic=$('#kp-topic-value');if(topic)topic.textContent=topicSummary();
  };
  modal.addEventListener('close',syncDock);
  pick=function(id){
    if(!allSelectable().some(d=>d.id===id))return;
    if(id==='own'&&!savedOwnWords().length)return editOwn();
    if(id==='mix'){selected.clear();selected.add('mix');}
    else if(selected.has(id)){selected.delete(id);if(!selected.size&&gameType!=='wordtrap')selected.add('mix');}
    else{selected.delete('mix');selected.add(id);}
    persist();
    document.querySelectorAll('[data-a=pick][data-id]').forEach(el=>el.setAttribute('aria-pressed',String(selected.has(el.dataset.id))));
    const el=$('#kp-selection');if(el)el.innerHTML=selectionBar();
    syncDock();
  };
  function chosenWordDecks(){
    return (selected.has('mix')?KopfEditor.mixDecks():[...activeDecks,own].filter(d=>selected.has(d.id)))
      .filter(d=>d.section!=='wordtrap'&&d.words.length);
  }
  pool=function(){
    if(gameType==='wordtrap'){
      const bank=window.KopfPartyModes?.getCards(lang)||[];
      const visible=new Map(activeDecks.filter(d=>d.section==='wordtrap'&&selected.has(d.id)).map(d=>[d.id,new Set(d.words.map(keyOf))]));
      return bank.filter(c=>visible.get(c.id||'trap_all')?.has(keyOf(c.word)));
    }
    const source=chosenWordDecks();
    const map=new Map();
    for(const d of source)for(const word of d.words)if(!map.has(keyOf(word)))map.set(keyOf(word),{word,id:d.id,title:d.title});
    return [...map.values()];
  };
  names=function(){
    return Array.from({length:cfg.players},(_,i)=>`<div class="kp-player-row">
      <button type="button" class="kp-character-button" data-a="character" data-i="${i}" aria-label="${T('Charakter für ','Karakter seç: ','Choose character for ')+esc(label(i))}">${av(i)}<span>${T('Ändern','Değiştir','Edit')}</span></button>
      <label class="kp-name-label"><span>${esc(label(i))}</span><input data-name="${i}" maxlength="18" autocomplete="off" placeholder="${esc(label(i))}" value="${esc(cfg.names[i]||'')}"></label>
      <button type="button" class="kp-profiles-open" data-a="profiles" data-i="${i}" aria-label="${esc(T('Profile für ','Profilleri aç: ','Profiles for ')+label(i))}">${T('Profile','Profiller','Profiles')}</button></div>`).join('');
  };
  function groupCount(){
    return `<div class="kp-count-control"><button data-a="countDown" aria-label="${T('Weniger','Azalt','Fewer')}" ${cfg.players<=2?'disabled':''}>−</button><strong>${cfg.players}<small>${groups()}</small></strong><button data-a="countUp" aria-label="${T('Mehr','Artır','More')}" ${cfg.players>=12?'disabled':''}>+</button></div>`;
  }
  function turnTiming(){
    if(gameType==='casting')return T('20 Sekunden pro Auftritt','Her sunum 20 saniye','20 seconds per pitch');
    if(gameType==='bidding')return T('30 Sekunden für den Beweis','Kanıtlamak için 30 saniye','30 seconds to prove it');
    if(gameType==='koffer')return T('Ohne Zeitlimit','Süre sınırı yok','No time limit');
    if(gameType==='blitz')return T('5 Sekunden je Antwort','Her cevap için 5 saniye','5 seconds per answer');
    return timeLabel();
  }
  setup=function(){
    toast('');persist();ensureSelection();
    const cards=pool();
    if(gameType!=='casting'&&!cards.length)return dialog(T('Noch keine Begriffe','Henüz kelime yok','No words selected'),`<p>${T('Wähle ein Thema oder aktiviere ausgeblendete Wörter.','Bir konu seç veya gizli kelimeleri etkinleştir.','Choose a topic or enable hidden words.')}</p>`,button('browseTopics',T('Themen wählen','Konu seç','Choose topics','Elegir temas','Choisir les thèmes'),'btn full'));
    const rosterOpen=modal.open && modal.querySelector('.kp-roster-options')?.hasAttribute('open');
    const settingsOpen=modal.open && modal.querySelector('.kp-advanced')?.hasAttribute('open');
    const grouping=individualOnly(gameType)?'':`<div class="kp-grouping" role="group" aria-label="${T('Einzeln oder Teams','Kişiler veya takımlar','Players or teams')}"><button data-a="groupPeople" aria-pressed="${!cfg.teamMode}">${T('Personen','Kişiler','Players')}</button><button data-a="groupTeams" aria-pressed="${cfg.teamMode}">${T('Teams','Takımlar','Teams')}</button></div>`;
    const advanced=gameType==='impostor'?'':`
      <details class="kp-advanced kp-setup-option" ${settingsOpen?'open':''}><summary>${ic('settings')}${T('Spielregeln & Einstellungen','Kurallar ve ayarlar','Rules & settings','Reglas y ajustes','Règles et réglages')}</summary>
      ${grouping}
      ${['classic','draw','wordtrap'].includes(gameType)?`<div id="secondsLabel" class="field">${T('Zeit pro Zug','Sıra başına süre','Time per turn')}</div>${options('seconds',[30,45,60,90,120,0],[30,45,60,90,120,T('Ohne','Süresiz','Off')])}`:''}
      <div id="roundsLabel" class="field">${T('Runden','Turlar','Rounds')}</div>${options('rounds',[1,2,3,4,5])}
      ${gameType==='classic'?`<div id="modeLabel" class="field">${T('Hinweise geben','İpucu verme','Give clues')}</div>${options('mode',Object.keys(modes),Object.values(modes).map(m=>m[0]))}<p id="modeHint" class="sub">${modes[cfg.mode][1]}</p>
      ${switcher('tilt',T('Handy kippen','Telefonu eğ','Tilt phone'),tiltGuide())}`:''}
      ${switcher('sound',T('Spieltöne','Oyun sesleri','Game sounds'),T('Countdown und Rückmeldungen.','Geri sayım ve bildirimler.','Countdown and feedback sounds.'))}</details>`;
    const gameSummary=gameType==='impostor'?impRuleText():turnTiming()+' · '+roundCount();
    dialog(T('Eure Runde','Grubunuz','Your group'),`<div class="kp-setup-sheet">
      <p class="kp-setup-game"><span aria-hidden="true">${typeIcons[gameType]}</span> ${typeNames()[gameType]}</p>
      ${groupCount()}
      <p class="kp-setup-timing ${gameType==='impostor'?'':'kp-defaults'}" ${gameType==='impostor'?'id="impModeHint"':''}>${gameSummary}</p>
      <details class="kp-roster-options kp-setup-option" ${rosterOpen?'open':''}><summary>${ic('users')}${T('Namen, Figuren & Profile','İsimler, karakterler ve profiller','Names, characters & profiles','Nombres, personajes y perfiles','Noms, personnages et profils')}</summary>
        <div class="names kp-roster">${names()}</div>
        ${cfg.teamMode?`<p class="sub">${T('Ein Feld pro Team. Innerhalb des Teams wechselt ihr euch ab.','Her takım için bir alan. Takım içinde sırayla oynayın.','One entry per team. Take turns within your team.')}</p>`:''}</details>
      ${advanced}</div>`,button('new',gameType==='impostor'?T('Rollen verteilen','Rolleri dağıt','Deal roles'):T('Spiel starten','Oyuna başla','Start game'),'btn full','play'));
  };
  updateOption=function(b){
    const k=b.dataset.key;
    if(!['players','seconds','rounds','mode'].includes(k))return;
    cfg[k]=k==='mode'?b.dataset.v:Number(b.dataset.v);
    b.parentElement.querySelectorAll('button').forEach(e=>e.setAttribute('aria-pressed',String(e===b)));
    if(k==='players'){$('.names').innerHTML=names();playerCountChosen=true;}
    if(k==='mode'&&$('#modeHint'))$('#modeHint').textContent=modes[cfg.mode][1];
    if($('.kp-defaults'))$('.kp-defaults').textContent=(turnTiming())+' · '+roundCount();
    persist();syncDock();
  };
  switchLanguage=function(next){
    if(page!=='home'||!KopfLocale.codes.includes(next)||next===lang)return;
    persist();lang=next;save('language',lang);languageData();selected.clear();
    const stored=read('selection.v2.'+lang,[]);
    if(Array.isArray(stored))stored.filter(id=>typeof id==='string').forEach(id=>selected.add(id));
    ensureSelection();persist();toast('');
    const url=new URL(location.href);url.searchParams.set('lang',lang);history.replaceState(null,'',url);
    search='';home(false);
  };
  const oldHelp=help;
  help=function(){
    if(extraGames()[gameType])return extraGames()[gameType].help();
    if(['wordtrap','draw','blitz'].includes(gameType))return window.KopfPartyModes.help(gameType);
    oldHelp();
  };
  function setGrouping(teams,render=true){
    cfg.nameSets[cfg.teamMode?'teams':'people']=cfg.names.slice();
    cfg.teamMode=teams;
    cfg.names=Array.from({length:12},(_,i)=>String(cfg.nameSets[teams?'teams':'people']?.[i]||'').slice(0,18));
    persist();if(render){setup();modal.querySelector(teams?'[data-a=groupTeams]':'[data-a=groupPeople]')?.focus({preventScroll:true});}
  }
  function start(){
    if(KopfEdition.previewLoading())return toast(KopfEdition.previewMessage());
    if(gameType!=='casting'&&!pool().length)return setup();
    persist();window.KopfSession?.clear();window.KopfPartyModes?.stop();
    if(gameType==='impostor')startImpostor(cfg.names.slice(0,cfg.players),pool());
    else if(gameType==='classic')startGame();
    else{
      close();stopClock();sleep();unlockAudio();game=null;
      const roster=cfg.names.slice(0,cfg.players).map((n,i)=>n.trim()||label(i));
      const settings={...cfg,language:lang};
      if(gameType==='casting')window.KopfCasting.start(roster,settings);
      else if(gameType==='bidding')window.KopfBidding.start(roster,[...new Set(chosenWordDecks().map(d=>d.title))],settings);
      else if(gameType==='koffer')window.KopfKoffer.start(roster,pool(),settings);
      else window.KopfPartyModes.start(gameType,roster,pool(),settings);
    }
  }
  function saveMixDialog(){
    const presets=read(presetKey(),[]);
    dialog(T('Mischung speichern','Seçimi kaydet','Save mix'),`<p>${T('Themen, Spielart und Regeln für den nächsten Abend merken.','Konuları, oyun türünü ve kuralları bir sonraki oyun için kaydet.','Save topics, game and rules for your next game night.')}</p>
      <input id="kp-mix-name" class="linkbox" maxlength="40" placeholder="${T('Zum Beispiel: Unser Anime-Abend','Örneğin: Anime gecemiz','For example: Our anime night')}" aria-label="${T('Name der Mischung','Seçim adı','Mix name')}">
      ${Array.isArray(presets)&&presets.length?`<div class="kp-preset-list">${presets.map(p=>`<div><span>${esc(p.title)}</span><button data-a="deleteMix" data-id="${esc(p.id)}" class="textbtn" aria-label="${T('Löschen: ','Sil: ','Delete: ')+esc(p.title)}">${ic('x')}</button></div>`).join('')}</div>`:''}`,button('confirmMix',T('Speichern','Kaydet','Save'),'btn full','check'));
    $('#kp-mix-name').focus();
  }
  function saveMix(){
    const title=$('#kp-mix-name').value.trim().slice(0,40);
    if(!title){$('#kp-mix-name').focus();return;}
    const stored=read(presetKey(),[]),presets=Array.isArray(stored)?stored:[];
    const same=presets.find(p=>p.title===title);
    const record={id:same?.id||Date.now().toString(36),title,selected:[...selected],gameType,
      seconds:cfg.seconds,rounds:cfg.rounds,mode:cfg.mode,teamMode:cfg.teamMode};
    save(presetKey(),[...presets.filter(p=>p.id!==record.id),record].slice(-10));close();home(false);
    toast(T('Mischung gespeichert.','Seçim kaydedildi.','Mix saved.'));
  }
  function loadMix(id){
    const p=(read(presetKey(),[])||[]).find(x=>x.id===id);if(!p)return;
    gameType=validTypes.includes(p.gameType)?p.gameType:'classic';
    cfg.seconds=[0,30,45,60,90,120].includes(p.seconds)?p.seconds:60;cfg.rounds=between(p.rounds,1,5,1);
    cfg.mode=['tips','yes','mime'].includes(p.mode)?p.mode:'tips';
    setGrouping(!individualOnly(gameType)&&p.teamMode===true,false);
    selected.clear();(Array.isArray(p.selected)?p.selected:[]).forEach(id=>selected.add(id));
    ensureSelection();persist();home(false);
    toast(T('Mischung geladen.','Seçim yüklendi.','Mix loaded.'));
  }
  function toolsDialog(){
    dialog(T('Meine Themenpakete','Konu paketlerim','My topic packs'),`<p>${T('Eigene Kategorien und ergänzte Wörter mitnehmen oder an Freunde weitergeben.','Kendi kategorilerini ve eklediğin kelimeleri taşı veya arkadaşlarınla paylaş.','Back up or share your custom topics and added words.')}</p>
      <div class="stack kp-tools">${button('manage',T('Wörter bearbeiten & ausblenden','Kelimeleri düzenle ve gizle','Edit & hide words'),'btn secondary','pencil')}
      ${button('createTopic',T('Neues Thema erstellen','Yeni konu oluştur','Create a topic'),'btn secondary','plus')}
      ${button('exportPack',T('Paket als Datei speichern','Paketi dosya olarak kaydet','Save pack as a file'),'btn secondary')}
      ${button('sharePack',T('Paket als Link teilen','Paketi bağlantıyla paylaş','Share pack as a link'),'btn secondary','share')}
      <label class="btn secondary kp-file-label">${T('Paket importieren','Paket içe aktar','Import a pack')}<input id="kp-import" type="file" accept=".json,application/json" class="sr"></label></div>
      <p class="sub">${T('Namen, Charaktere und Punktestände werden nicht mitgesendet.','İsimler, karakterler ve puanlar paylaşılmaz.','Player names, characters and scores are not included.')}</p>`);
  }
  function currentPack(){
    return {...KopfEditor.exportPack(),selection:[...selected]};
  }
  function downloadPack(){
    const blob=new Blob([JSON.stringify(currentPack(),null,2)],{type:'application/json'});
    const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='Kopfparty-Themenpaket-'+lang+'.json';
    document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
    toast(T('Paketdatei erstellt.','Paket dosyası oluşturuldu.','Pack file created.'));
  }
  async function sharePack(){
    const bytes=new TextEncoder().encode(JSON.stringify(currentPack()));
    let binary='';for(const b of bytes)binary+=String.fromCharCode(b);
    const encoded=btoa(binary).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'');
    if(encoded.length>10000){
      downloadPack();return toast(T('Für dieses große Paket wurde eine Datei erstellt. Teile sie über dein Handy.','Bu büyük paket için dosya oluşturuldu. Telefonundan paylaşabilirsin.','This large pack was saved as a file. Share it from your device.'));
    }
    const url=link()+'#pack='+encoded;
    dialog(T('Euer Paket teilen','Paketinizi paylaşın','Share your pack'),`<p>${T('Wer diesen Link öffnet, kann eure Wörter nach einer Vorschau übernehmen.','Bu bağlantıyı açan kişi kelimeleri önizlemeden sonra ekleyebilir.','Anyone with this link can preview and import your words.')}</p><input class="linkbox" id="kp-pack-link" readonly value="${esc(url)}" aria-label="${T('Paketlink','Paket bağlantısı','Pack link')}"><p class="sub">${T('Der Link enthält die geteilten Wörter. Gib ihn nur an die gewünschten Personen weiter.','Bağlantı paylaştığın kelimeleri içerir. Yalnızca istediğin kişilere gönder.','The link contains the shared words. Send it to the people you want to share with.')}</p>`,
      `<div class="stack">${button('copyPack',T('Link kopieren','Bağlantıyı kopyala','Copy link'),'btn full','copy')}${navigator.share?button('nativePack',T('Teilen …','Paylaş …','Share …'),'btn secondary full','share'):''}</div>`);
  }
  function previewPack(raw){
    const pack=KopfEditor.validatePack(raw);pendingPack=pack;
    const words=Object.values(pack.additions).reduce((n,a)=>n+a.length,0)+pack.own.length;
    dialog(T('Themenpaket übernehmen','Konu paketini ekle','Import topic pack'),`<p><strong>${pack.groups.length} ${T('eigene Themen','özel konu','custom topics')} · ${count(words)} · ${pack.language.toUpperCase()}</strong></p>
      <ul class="kp-import-list">${pack.groups.slice(0,20).map(g=>`<li>${esc(g.icon)} ${esc(g.title)}</li>`).join('')}</ul>
      <p>${T('Vorhandene Wörter bleiben erhalten. Doppelte Wörter werden zusammengeführt.','Mevcut kelimelerin korunur. Aynı kelimeler birleştirilir.','Existing words are kept. Duplicate entries are merged.')}</p>
      <label class="kp-check"><input id="kp-import-filters" type="checkbox">${T('Auch Themenauswahl und Wortfilter übernehmen','Konu seçimini ve kelime filtrelerini de aktar','Also import topic selection and word filters')}</label>
      ${pack.language!==lang?`<p class="sub">${T('Die Oberfläche wechselt für den Import auf','İçe aktarma için dil değişecek:','The app will switch to')} ${KopfLocale.names[pack.language]}.</p>`:''}`,button('confirmPack',T('Wörter hinzufügen','Kelimeleri ekle','Add words'),'btn full','plus'));
  }
  function confirmPack(){
    if(!pendingPack)return;
    const apply=$('#kp-import-filters').checked;
    lang=pendingPack.language;save('language',lang);languageData();
    const result=KopfEditor.importPack(pendingPack,apply);pendingPack=null;
    languageData();if(apply&&result.selection.length){selected.clear();result.selection.forEach(id=>selected.add(id));}
    ensureSelection();persist();close();home(false);
    const updatedURL=new URL(location.href);updatedURL.searchParams.set('lang',lang);if(updatedURL.hash.startsWith('#pack='))updatedURL.hash='';history.replaceState(null,'',updatedURL);
    toast(result.persisted?T('Paket übernommen.','Paket eklendi.','Pack imported.'):T('Für diese Sitzung übernommen; Browser konnte nicht dauerhaft speichern.','Bu oturum için eklendi; kalıcı kayıt yapılamadı.','Imported for this session; persistent storage was unavailable.'));
  }
  async function copyPack(){
    const input=$('#kp-pack-link');if(!input)return;
    try{await navigator.clipboard.writeText(input.value);toast(T('Paketlink kopiert.','Paket bağlantısı kopyalandı.','Pack link copied.'));}
    catch{input.select();document.execCommand('copy');}
  }
  function showPackError(){
    toast(T('Diese Datei ist kein gültiges Kopfparty-Paket oder ist zu groß.','Bu dosya geçerli bir Kopfparty paketi değil veya çok büyük.','This file is not a valid Kopfparty pack or is too large.'));
  }
  document.addEventListener('input',e=>{
    if(e.target.matches('[data-name]')){cfg.names[+e.target.dataset.name]=e.target.value.slice(0,18);persist();}
    if(e.target.id==='kp-topic-search'){search=e.target.value;limit=30;refreshTopics();}
  });
  document.addEventListener('change',async e=>{
    if(e.target.id==='kp-region'){region=e.target.value;limit=30;refreshTopics();}
    if(e.target.id==='kp-import'){
      const file=e.target.files?.[0];if(!file)return;
      if(file.size>700000)return showPackError();
      try{previewPack(JSON.parse(await file.text()));}catch{showPackError();}
    }
  });
  document.addEventListener('click',async e=>{
    const b=e.target.closest('button[data-a]');if(!b||b.disabled)return;
    const action=b.dataset.a;
    if(action==='profiles'){
      const i=Number(b.dataset.i);
      persist();
      return window.KopfProfiles.open(i,{name:cfg.names[i]||'',teamMode:cfg.teamMode,
        onApply(name){cfg.names[i]=name;persist();},
        onClose(){setup();document.querySelector('[data-a="profiles"][data-i="'+i+'"]')?.focus({preventScroll:true});}});
    }
    if(action==='character'){
      persist();return window.KopfCharacters.open(Number(b.dataset.i),()=>setup());
    }
    if(action==='countUp'||action==='countDown'){
      cfg.players=Math.min(12,Math.max(2,cfg.players+(action==='countUp'?1:-1)));playerCountChosen=true;persist();setup();
      const next=modal.querySelector('[data-a='+action+']');
      (next?.disabled?modal.querySelector(action==='countUp'?'[data-a=countDown]':'[data-a=countUp]'):next)?.focus({preventScroll:true});return;
    }
    if(action==='groupPeople')return setGrouping(false);
    if(action==='groupTeams')return setGrouping(true);
    if(action==='browseTopics'){
      close();
      const topics=$('#kp-choose-topics');
      if(topics){topics.open=true;topics.scrollIntoView({block:'start'});$('#kp-topic-toggle').focus({preventScroll:true});}
      return;
    }
    if(action==='topicTab'){
      tab=b.dataset.tab;search='';region='all';limit=30;$('#kp-choose-topics').open=true;home(false);
      const activeTab=$(`[data-a="topicTab"][data-tab="${tab}"]`);
      activeTab?.scrollIntoView({block:'nearest'});activeTab?.focus({preventScroll:true});return;
    }
    if(action==='cultureMix'){
      selected.clear();
      allSelectable().filter(cultural).forEach(deck=>selected.add(deck.id));
      ensureSelection();persist();refreshTopics();
      document.querySelector('[data-a="cultureMix"]')?.focus({preventScroll:true});return;
    }
    if(action==='topicMore'){limit+=30;refreshTopics();return;}
    if(action==='resetMix'){selected.clear();ensureSelection();persist();refreshTopics();return;}
    if(action==='saveMix')return saveMixDialog();
    if(action==='confirmMix')return saveMix();
    if(action==='loadMix')return loadMix(b.dataset.id);
    if(action==='deleteMix'){save(presetKey(),(read(presetKey(),[])||[]).filter(p=>p.id!==b.dataset.id));saveMixDialog();return;}
    if(action==='libraryTools')return toolsDialog();
    if(action==='exportPack')return downloadPack();
    if(action==='sharePack')return sharePack();
    if(action==='copyPack')return copyPack();
    if(action==='confirmPack')return confirmPack();
    if(action==='nativePack'){
      try{await navigator.share({title:'Kopfparty',url:$('#kp-pack-link').value});}catch(err){if(err.name!=='AbortError')copyPack();}
    }
  });
  document.addEventListener('click',event=>{
    const menu=$('.kp-header-menu');
    if(menu?.open&&(!menu.contains(event.target)||event.target.closest('button:not([data-a="sound"])')))menu.open=false;
  });
  document.addEventListener('keydown',event=>{
    const menu=$('.kp-header-menu');
    if(event.key==='Escape'&&menu?.open){menu.open=false;$('#kp-menu-toggle')?.focus();}
  });
  window.KopfLobby={persist,start,refreshTopics,previewPack,ensureSelection,typeNames,extraGames,validTypes,individualOnly};
  if(openCultures)requestAnimationFrame(()=>document.querySelector('#kp-choose-topics')?.scrollIntoView?.({block:'start'}));
  if(location.hash.startsWith('#pack=')){
    setTimeout(()=>{
      try{
        const encoded=location.hash.slice(6);if(encoded.length>12000)throw new Error('size');
        const binary=atob(encoded.replaceAll('-','+').replaceAll('_','/'));
        const bytes=Uint8Array.from(binary,c=>c.charCodeAt(0));
        previewPack(JSON.parse(new TextDecoder().decode(bytes)));
      }catch{showPackError();}
    },200);
  }
})();
