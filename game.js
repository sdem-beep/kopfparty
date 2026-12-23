'use strict';
const $=s=>document.querySelector(s),app=$('#app'),modal=$('#modal');
const paths={
 users:'<circle cx="9" cy="8" r="3.6"/><path d="M2 20v-1a7 6 0 0 1 14 0v1M16 5a3.5 3.5 0 0 1 0 6.7M18 14a6 6 0 0 1 4 6"/>',
 phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M11 18.5h2"/>',
 share:'<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>',
 help:'<circle cx="12" cy="12" r="9.5"/><path d="M9.3 9a2.8 2.8 0 1 1 4.2 2.4c-1.2.7-1.5 1.2-1.5 2.1M12 17h.01"/>',
 sound:'<path d="M11 4 6 8H2v8h4l5 4zM15 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
 mute:'<path d="M11 4 6 8H2v8h4l5 4zM16 9l6 6m0-6-6 6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="m4.5 12.5 5 5 10-11"/>',x:'<path d="m5.5 5.5 13 13m0-13-13 13"/>',
 clock:'<circle cx="12" cy="13.5" r="8.3"/><path d="M12 9v5l3 1.5M9 2h6M12 2v3M18 7l1.5-1.5"/>',
 repeat:'<path d="M4 10a8.2 8.2 0 0 1 14-4l2 2m0-5v5h-5m5 6A8.2 8.2 0 0 1 6 18l-2-2m0 5v-5h5"/>',
 down:'<path d="m6 9 6 6 6-6"/>',settings:'<path d="M3 7h5m5 0h8M3 17h9m5 0h4"/><circle cx="10.5" cy="7" r="2.5"/><circle cx="14.5" cy="17" r="2.5"/>',
 play:'<path fill="currentColor" stroke="none" d="M5 4.1c0-1.9 1.9-2.9 3.5-2l12.1 7.8c1.6 1 1.6 3.2 0 4.2L8.5 21.9C6.9 23 5 21.9 5 20z"/>',
 pause:'<path stroke-width="4.5" d="M8 5v14M16 5v14"/>',
 skip:'<path d="m4 6 6 6-6 6m8-12 6 6-6 6"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>',
 full:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
 trophy:'<path d="M6 3h12v5c0 5-2 8-6 8s-6-3-6-8zM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 4v5m-4 0h8"/>'
};
const ic=(k,cl='')=>`<svg class="${cl}" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round">${paths[k]}</svg>`;
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(act,txt,cls='btn',icon='')=>`<button class="${cls}" data-a="${act}">${icon?ic(icon):''}${txt}</button>`;
const round=(act,icon,label,cl='')=>`<button class="round ${cl}" data-a="${act}" title="${label}" aria-label="${label}">${ic(icon)}</button>`;
const colors=['#ffd94a','#ff91c4','#51deb4','#84dafa','#c7a6ff','#ff9e74'];
const av=i=>window.KopfCharacters ? window.KopfCharacters.render(i) : '<span class="avatar" style="--av:'+colors[i%6]+'">'+(i+1)+'</span>';
function read(key,def){try{return JSON.parse(localStorage.getItem('kopfparty.'+key))??def}catch{return def}}
function save(key,v){try{localStorage.setItem('kopfparty.'+key,JSON.stringify(v))}catch{}}
 
const requestedLang=new URLSearchParams(location.search).get('lang');
let lang=KopfLocale.codes.includes(requestedLang)?requestedLang:read('language','de');
if(!KopfLocale.codes.includes(lang))lang='de';
const T=(...versions)=>KopfLocale.text(lang,...versions);
const num=n=>n.toLocaleString(lang);
const count=n=>`${num(n)} ${T(n===1?'Begriff':'Begriffe','kelime',n===1?'word':'words')}`;
const points=n=>`${n} ${T(n===1?'Punkt':'Punkte','puan',n===1?'point':'points')}`;
const playerName=i=>T('Spieler ','Oyuncu ',"Player ")+(i+1);
const playerCount=()=>cfg.players+T(' Spieler',' oyuncu'," players");
const roundCount=()=>cfg.rounds+T(cfg.rounds===1?' Runde':' Runden',' tur',cfg.rounds===1?' round':' rounds');
const labelRound=n=>T('Runde '+n,n+'. tur','Round '+n, 'Ronda '+n, 'Manche '+n);
const keyOf=s=>s.normalize('NFC').trim().toLocaleLowerCase(lang);
const unique=arr=>[...new Map(arr.map(x=>[keyOf(x),x])).values()];
const selected=new Set(['mix']);
let gameType = 'classic';
let playerCountChosen = false;
function classicTitle() { return T('Wer bin ich?', 'Ben Kimim?', 'Who am I?'); }
function impostorTitle() { return T('Impostor', 'Ajan', 'Impostor'); }
function savedOwnWords() {
 const words = read(lang==='de'?'words':'words.'+lang, []);
 return Array.isArray(words) ? words.filter(word => typeof word === 'string') : [];
}
const cfg={players:2,seconds:60,rounds:1,names:Array(12).fill(''),mode:'tips',tilt:read('tilt',true),sound:read('sound',true)};
let mix,own,tiles,modes,activeDecks;
function languageData(){
 document.documentElement.lang=lang;
 document.title=T('Wer bin ich?','Ben Kimim?',"Who am I?")+' · Kopfparty';
 document.querySelector('meta[name=description]').content=T('Das Stirnratespiel für 2–12 Personen. Wählt eure Kategorien und ratet gemeinsam an einem Handy.','Tek telefonla 2–12 kişilik kelime tahmin oyunu. Kategorilerini seç, telefonu alnına tut ve tahmin et!',"A guessing game for 2–12 people sharing one phone. Pick your categories and start guessing.");
 const rawOwn = {id:'own', title:T('Eigene Begriffe','Kendi kelimelerim','Custom words'), color:'#c6abff', words:savedOwnWords()};
 const builtins = [...(lang==='de'?decks:lang==='tr'?trDecks:enDecks).map(d=>({...d,title:KopfLocale.title(d.id,lang,d.title),words:KopfEdition.words(d.id,lang)})), ...(window.KopfWorlds?.getDecks(lang) || []).map(d=>({...d,mixDefault:false}))];
 const trapGroups = new Map();
 for (const card of window.KopfPartyModes?.getCards(lang) || []) {
  const id = card.id || 'trap_all';
  if (!trapGroups.has(id)) trapGroups.set(id,{id,title:T('Wörterfallen · ','Yasak Kelimeler · ','Word traps · ')+(card.title || T('Mix','Karışık','Mix')),color:'#ffb48e',icon:'🤫',words:[],section:'wordtrap',mixDefault:false});
  trapGroups.get(id).words.push(card.word);
 }
 builtins.push(...trapGroups.values());
 const edited = KopfEditor.prepare(lang, builtins, rawOwn);
 activeDecks = edited.decks;
 own = edited.own;
 mix = {id:'mix', title:T('Bunter Mix','Karışık','Party mix'), color:'#ffca43', words:unique(edited.mixDecks.flatMap(deck => deck.words))};
 tiles = [mix, ...activeDecks, own];
 for (const id of selected) {
  if (!tiles.some(deck => deck.id === id)) selected.delete(id);
 }
 if (!rawOwn.words.length) selected.delete('own');
 if (!selected.size) selected.add('mix');
 modes=T({
  tips:['Erklären','Die anderen geben Hinweise, ohne den Begriff oder Teile davon zu nennen.'],
  yes:['Ja oder Nein','Wer rät, stellt Fragen. Die anderen antworten nur mit Ja oder Nein.'],
  mime:['Pantomime','Die anderen spielen den Begriff ohne Worte oder Geräusche vor.']
 },{
  tips:['Anlat','Diğer oyuncular kelimeyi veya bir parçasını söylemeden ipucu verir.'],
  yes:['Evet / Hayır','Tahmin eden kişi sorular sorar. Diğerleri yalnızca evet veya hayır diyebilir.'],
  mime:['Sessiz sinema','Diğer oyuncular konuşmadan ve ses çıkarmadan hareketlerle anlatır.']
 },{
  tips:['Give clues','Describe the word without saying it or any part of it.'],
  yes:['Yes or no','The guesser asks questions. Everyone else can only answer yes or no.'],
  mime:['Charades','Act out the word without speaking or making sounds.']
 });
}
function switchLanguage(next){
 if(!KopfLocale.codes.includes(next)||page!=='home')return;
 lang=next;save('language',lang);languageData();toast('');
 try{const u=new URL(location.href);u.searchParams.set('lang',lang);history.replaceState(null,'',u)}catch{}
 home(false);
}
languageData();
let page='home',toastTimer,game=null,audio=null;
function toast(msg){clearTimeout(toastTimer);$('#notice').textContent=msg;toastTimer=setTimeout(()=>$('#notice').textContent='',2500)}
function show(html,which,play=false,scroll=true){page=which;document.body.classList.toggle('playing',play);app.innerHTML=html;if(scroll)window.scrollTo(0,0);queueMicrotask(()=>window.KopfSession?.checkpoint())}
function dialog(title,body,foot=''){modal.innerHTML=`<div class="modal-head"><h2 id="modal-title">${title}</h2>${round('close','x',T('Schließen','Kapat',"Close"),'close')}</div><div class="modal-body">${body}</div>${foot?`<div class="modal-foot">${foot}</div>`:''}`;if(!modal.open)modal.showModal();modal.scrollTop=0}
function close(){if(modal.open)modal.close()}
function timeLabel(){return cfg.seconds?cfg.seconds+T(' Sek.',' sn.'," sec"):T('Ohne Zeitlimit','Süresiz',"No timer")}
function soundBtn(){return round('sound',cfg.sound?'sound':'mute',cfg.sound?T('Ton ausschalten','Sesi kapat',"Mute sounds"):T('Ton einschalten','Sesi aç',"Turn on sounds"))}
function tile(deck, index) {
 const emptyOwn = deck.id === 'own' && !savedOwnWords().length;
 const subtitle = emptyOwn ? T('Selbst erstellen','Liste oluştur','Create a list') : count(deck.words.length);
 const picture = deck.icon
  ? `<span class="deck-symbol" aria-hidden="true">${esc(deck.icon)}</span>`
  : `<img src="assets/${esc(deck.id)}.webp?v=3" alt="" ${index > 7 ? 'loading="lazy"' : ''}>`;
 const editLabel = deck.id === 'mix' ? T('Mix anpassen','Karışımı düzenle','Edit party mix')
  : T(deck.title+' bearbeiten',deck.title+' kategorisini düzenle','Edit '+deck.title, 'Editar '+deck.title, 'Modifier '+deck.title);
 const action = deck.id === 'own' ? 'own' : 'editDeck';
 return `<div class="deck-card">
  <button class="tile" data-a="pick" data-id="${esc(deck.id)}" style="--c:${deck.color}" aria-pressed="${selected.has(deck.id)}">
   <span class="tick ${emptyOwn ? 'plus' : ''}">${ic(emptyOwn ? 'plus' : 'check')}</span>
   ${picture}<strong>${esc(deck.title)}</strong><small>${subtitle}</small>
  </button>
  <button class="card-edit" data-a="${action}" data-id="${esc(deck.id)}" title="${esc(editLabel)}" aria-label="${esc(editLabel)}">${ic('pencil')}</button>
 </div>`;
}
paths.pencil = '<path d="m15 4 5 5M4 20l5-1 12-12a2.1 2.1 0 0 0-5-4L4 15z"/>';
function gameSwitch() {
 const choices = [
  ['classic','logo',classicTitle()],
  ['impostor','mime',impostorTitle()]
 ];
 const buttons = choices.map(([id, icon, name]) =>
  `<button data-a="gameType" data-type="${id}" aria-pressed="${gameType === id}"><img src="assets/${icon}.webp?v=3" alt="">${name}</button>`
 ).join('');
 return `<nav class="game-switch" aria-label="${T('Spiel wählen','Oyun seç','Choose a game')}">${buttons}</nav>`;
}
function chooseGame(type) {
 if (page !== 'home' || !['classic','impostor'].includes(type) || gameType === type) return;
 gameType = type;
 if (!playerCountChosen) cfg.players = type === 'impostor' ? 3 : 2;
 home(false);
 document.querySelector('[data-type="'+type+'"]')?.focus({preventScroll:true});
}
function editTopic(id) {
 const trigger = document.activeElement;
 const triggerAction = trigger?.dataset.a;
 const triggerId = trigger?.dataset.id;
 if (modal.open) close();
 KopfEditor.open(id, () => {
  languageData();
  home(false);
  const target = Array.from(app.querySelectorAll('button[data-a]')).find(el =>
   el.dataset.a === triggerAction && el.dataset.id === triggerId
  );
  (target || app.querySelector('[data-a=manage]'))?.focus({preventScroll:true});
 });
}
function langSwitch(){
 const name=KopfLocale.names[lang];
 return `<label class="languages kp-language-picker"><span aria-hidden="true">🌐</span><strong aria-hidden="true">${name}</strong><span aria-hidden="true">▾</span><select data-kp-language aria-label="${esc(T('Sprache wählen','Dil seç','Choose language'))}" title="${esc(name)}">${KopfLocale.codes.map(code=>`<option value="${code}" lang="${code}" ${code===lang?'selected':''}>${KopfLocale.names[code]}</option>`).join('')}</select></label>`;
}
document.addEventListener('change',event=>{
 if(event.target.matches('[data-kp-language]'))switchLanguage(event.target.value);
});
function home(scroll=true){
 const imp = gameType === 'impostor';
 const titleLine = imp ? [T('Wer','Ajan','Spot the'),T('blufft?','kim?','spy!')] : [T('Wer bin','Ben','Who'),T('ich?','Kimim?','am I?')];
 document.title = (imp ? impostorTitle() : classicTitle()) + ' · Kopfparty';
 const how=T('So geht’s','Nasıl oynanır?',"How to play"),setupLabel=T('Spiel einstellen','Oyun ayarları',"Game settings");
 show(`<header class="top"><div class="brand"><img src="assets/logo.webp" alt="">Kopfparty</div><nav class="tools" aria-label="${T('Spielmenü','Oyun menüsü',"Game menu")}">${langSwitch()}${soundBtn()}${round('share','share',T('Spiel teilen','Oyunu paylaş',"Share game"))}<button class="help" data-a="help" aria-label="${how}">${ic('help')}<span>${how}</span></button></nav></header>
 <main class="wrap home"><div class="hero ${imp ? 'imp-hero' : ''}"><img class="mascot left" src="assets/pink.webp?v=3" alt=""><div class="hero-copy"><h1><span class="wordmark"><span>${titleLine[0]}</span> <b>${titleLine[1]}</b></span></h1><div class="hero-info"><span>${ic('users')}2–12 ${T('Spieler','oyuncu',"players")}</span><i></i><span>${ic('phone')}1 ${T('Handy','telefon',"phone")}</span></div></div><img class="mascot right" src="assets/${imp ? 'mime' : 'mint'}.webp?v=3" alt=""><div class="party-bits" aria-hidden="true"><img src="assets/spark.webp" alt=""><img src="assets/ribbon.webp" alt=""><img src="assets/question.webp" alt=""><img src="assets/spark.webp" alt=""></div></div>
 <div class="game-switch-wrap">${gameSwitch()}</div>
 <div class="shelf category-toolbar"><h2>${T('Kategorien wählen','Kategori seç','Pick categories')}</h2><div class="topic-actions">${button('manage',T('Wörter verwalten','Kelimeleri düzenle','Manage words'),'ghost','settings')}${button('createTopic',T('Neues Thema','Yeni konu','New topic'),'ghost','plus')}</div></div>
 <section class="grid" aria-label="${T('Kategorien zum Kombinieren','Birden fazla kategori seçebilirsin',"Mix and match categories")}">${tiles.map(tile).join('')}</section>
 <p class="shelf-note">${T('Du kannst mehrere Kategorien kombinieren.','Birden fazla kategori seçebilirsin.',"You can combine several categories.")}</p></main>
 <footer class="dock"><div class="wrap dock-in"><button class="config" data-a="setup" aria-label="${setupLabel}">${dockSettings()}</button>${button('setup',imp ? T('Impostor starten','Ajan oyna','Play Impostor') : T('Spiel starten','Oyuna başla','Start game'),'btn','play')}</div></footer>`,'home',false,scroll);
}
function dockSettings() {
 const players = `<span>${ic('users')}${playerCount()} ${ic('down','mini')}</span>`;
 const details = gameType === 'impostor'
  ? `<span>${ic('help')}${impostorTitle()}</span>`
  : `<span>${ic('clock')}${timeLabel()} ${ic('down','mini')}</span><span class="rounds">${ic('repeat')}${roundCount()} ${ic('down','mini')}</span>`;
 return players + details + ic('settings','cog');
}
function pick(id){
 if(id==='own'&&!savedOwnWords().length)return editOwn();
 if(id==='mix'){selected.clear();selected.add('mix')}
 else if(selected.has(id)){selected.delete(id);if(!selected.size)selected.add('mix')}
 else{selected.delete('mix');selected.add(id)}
 document.querySelectorAll('.tile').forEach(el=>el.setAttribute('aria-pressed',selected.has(el.dataset.id)));
 if(selected.size>1)toast(selected.size+T(' Kategorien kombiniert',' kategori seçildi'," categories selected"));
}
function editOwn(){dialog(own.title,`<p>${T('Spielt mit euren Insidern, Spitznamen oder Lieblingsfiguren. Schreib jeden Begriff in eine eigene Zeile.','Aranızdaki şakaları, lakapları veya sevdiğiniz karakterleri ekleyin. Her satıra bir kelime ya da ifade yazın.',"Play with inside jokes, nicknames or favourite characters. Enter one word or phrase per line.")}</p><textarea id="custom" aria-label="${T('Eigene Begriffe, einer pro Zeile','Her satıra bir kelime',"Custom words, one per line")}" placeholder="${T('Omas Käsekuchen&#10;Der Familienchat&#10;Urlaub in Istanbul','Anneannemin böreği&#10;Aile grubu&#10;İstanbul tatili',"Grandma’s cheesecake&#10;The family group chat&#10;Summer in Istanbul")}" maxlength="16000">${esc(savedOwnWords().join('\n'))}</textarea><div class="between"><span id="ownCount"></span>${button('clearDraft',T('Feld leeren','Alanı temizle',"Clear field"),'textbtn')}</div><p id="ownError" class="error" role="alert"></p><p class="sub">${T('Die Liste bleibt in diesem Browser. Für jede Sprache gibt es eine eigene Liste.','Listeniz bu tarayıcıda saklanır. Her dil için ayrı bir liste oluşturabilirsiniz.',"This browser saves a separate list for each language.")}</p>`,button('saveOwn','','btn full','check'));ownCount()}
function customWords(){return unique($('#custom').value.split(/\r?\n/).map(x=>x.trim().replace(/\s+/g,' ')).filter(Boolean))}
function ownCount(){
 const list=customWords(),long=list.some(w=>w.length>65);
 $('#ownCount').textContent=count(list.length);
 $('#ownError').textContent=long?T('Bitte kürze jeden Begriff auf höchstens 65 Zeichen.','Her satır en fazla 65 karakter olabilir.',"Keep each entry to 65 characters or fewer."):'';
 const b=$('[data-a=saveOwn]');b.disabled=long||(!list.length&&!savedOwnWords().length);
 b.innerHTML=ic('check')+(list.length?T('Speichern & auswählen','Kaydet ve seç',"Save and select"):T('Gespeicherte Liste löschen','Kayıtlı listeyi sil',"Delete saved list"));
}
function applyOwn(){let list=customWords();save(lang==='de'?'words':'words.'+lang,list);languageData();if(list.length){selected.delete('mix');selected.add('own')}else{selected.delete('own');if(!selected.size)selected.add('mix')}close();home(false);toast(list.length?count(list.length)+T(' gespeichert',' kaydedildi'," saved"):T('Liste gelöscht','Liste silindi',"List deleted"))}
function impRuleText() {
 return cfg.players === 2
  ? T('Wortduell zu zweit. Eine Person kennt das Wort und gibt bis zu drei Hinweise. Die andere kennt das Thema und hat einen Rateversuch.',
      'İki kişilik kelime düellosu. Kelimeyi bilen oyuncu en fazla üç ipucu verir. Diğer oyuncu konuyu bilir ve bir tahminde bulunur.',
      'Two-player word duel. One person knows the word and gives up to three clues. The other knows the category and gets one guess.')
  : T('Alle bis auf eine Person kennen das geheime Wort. Gebt reihum einen Hinweis, diskutiert und stimmt geheim ab, wer blufft.',
      'Bir kişi dışında herkes gizli kelimeyi bilir. Sırayla birer ipucu verin, konuşun ve ajanın kim olduğuna gizlice oy verin.',
      'Everyone except one player knows the secret word. Take turns giving clues, discuss and vote in secret to find the Impostor.');
}
function impHelp() {
 const steps = [
  [T('Rollen ansehen','Rollerinize bakın','Check your roles'), T('Gebt das Handy verdeckt weiter. Wer es hat, deckt seine Karte kurz auf und verdeckt sie wieder.', 'Telefonu kart kapalıyken elden ele verin. Sırası gelen kendi kartını açıp okur ve tekrar kapatır.', 'Pass the phone with the card hidden. Each player opens their card, reads it and covers it again.')],
  [T('Zu dritt bis zwölft','3–12 kişiyle','With 3–12 players'), T('Alle kennen das Thema. Eine Person muss bluffen, die anderen kennen das Wort. Gebt je einen Hinweis, ohne das Wort zu sagen.', 'Herkes konuyu bilir. Ajan blöf yapar, diğerleri kelimeyi bilir. Kelimeyi söylemeden sırayla ipucu verin.', 'Everyone knows the category. The Impostor has to bluff, while the other players know the word. Each person gives a clue without saying the word.')],
  [T('Geheim abstimmen','Gizli oy verin','Vote in secret'), T('Die Gruppe gewinnt, wenn sie den Impostor enttarnt. Bei Gleichstand gibt es eine Stichwahl. Steht es wieder unentschieden, gewinnt der Impostor.', 'Grup ajanı bulursa kazanır. Beraberlikte en çok oyu alanlar için tekrar oy verilir. Yine eşitlik olursa ajan kazanır.', 'The group wins by identifying the Impostor. A tie leads to a runoff. If the runoff also ties, the Impostor wins.')],
  [T('Zu zweit','İki kişiyle','With 2 players'), T('Eine Person gibt bis zu drei Hinweise zum geheimen Wort. Die andere kennt das Thema und hat einen Rateversuch.', 'Bir oyuncu gizli kelime için en fazla üç ipucu verir. Diğeri konuyu bilir ve bir kez tahmin eder.', 'One player gives up to three clues about the secret word. The other knows the category and gets one guess.')]
 ];
 const body = steps.map(([title, detail], i) => `<div class="step">${av(i)}<div><strong>${title}</strong><p>${detail}</p></div></div>`).join('');
 dialog(impostorTitle(), '<div class="steps">'+body+'</div>', button('close',T('Alles klar','Anladım','Got it'),'btn full','check'));
}
function help(){
 if (gameType === 'impostor') return impHelp();
 const steps=T([
 ['Wählt eure Kategorien','Kombiniert eure Lieblingsthemen. Mit dem Stift auf einer Karte ergänzt ihr Wörter. Im bunten Mix könnt ihr einzelne Wörter oder ganze Themen ausschließen.'],
 ['Gebt das Handy weiter','Ihr spielt zu zweit bis zwölft am selben Handy. Wer an der Reihe ist, startet den Countdown und hält das Display nach außen an die Stirn. Quer ist die Schrift besonders groß.'],
 ['Ratet gemeinsam','Erklärt den Begriff, spielt ihn vor oder beantwortet Ja-Nein-Fragen. Die ratende Person darf das Wort nicht sehen.'],
 ['Kippen oder tippen','Bei einem Treffer das Display kurz zum Boden kippen. Zum Überspringen zur Decke kippen. Danach wieder aufrecht halten. Alternativ tippt jemand auf „Richtig“ oder „Weiter“.'],
 ['Zählt die Treffer','Jeder Treffer gibt einen Punkt. Nach jedem Zug könnt ihr die Wertung korrigieren. In jeder Runde raten alle einmal. Die meisten Punkte gewinnen.']
 ],[
 ['Kategorileri seçin','Sevdiğiniz konuları birleştirin. Karttaki kaleme dokunarak kelime ekleyin. Karışık listeden tek tek kelimeleri veya tüm konuları çıkarabilirsiniz.'],
 ['Telefonu sırayla kullanın','Tek telefonla 2–12 kişi oynayabilirsiniz. Sırası gelen oyuncu geri sayımı başlatır ve telefonu ekranı diğerlerine bakacak şekilde alnına tutar. Yatay tutarsanız yazılar daha büyük görünür.'],
 ['İpucu verin','Kelimeyi anlatın, hareketlerle gösterin veya sorulara evet ya da hayır diye cevap verin. Tahmin eden kişi kelimeyi görmemeli.'],
 ['Telefonu eğin veya ekrana dokunun','Doğru cevapta ekranı yere, pas geçmek için tavana çevirin. Sonra telefonu tekrar dik tutun. Başka bir oyuncu da “Doğru” veya “Pas” düğmesine dokunabilir.'],
 ['Puanları sayın','Her doğru cevap bir puan. Her oyuncunun sırası bittiğinde yanlış işaretlenen kelimeleri düzeltebilirsiniz. Her turda herkes bir kez oynar. En çok puanı toplayan kazanır.']
 ],[
 ['Pick your categories','Combine your favourite topics. Tap a card’s pencil to add words. In Party mix you can leave out individual words or whole categories.'],
 ['Pass the phone','Play with 2–12 people on one phone. Start the countdown and hold the screen against your forehead facing the others. Turn the phone sideways for bigger words.'],
 ['Give clues','Describe the word, act it out or answer yes-or-no questions. Keep the screen hidden from the guesser.'],
 ['Tilt or tap','Tilt the screen towards the floor for a correct answer or towards the ceiling to pass. Bring it upright between words. Another player can also tap Correct or Pass.'],
 ['Keep score','Each correct answer earns one point. You can fix mistakes after each turn. Everyone gets one turn per round. The highest score wins.']
 ]);
 dialog(T('So geht’s','Nasıl oynanır?',"How to play"),`<div class="steps">${steps.map(([t,s],i)=>`<div class="step">${av(i)}<div><strong>${t}</strong><p>${s}</p></div></div>`).join('')}</div><p class="sub">${T('Am Computer geht es auch mit der Tastatur. Rechts zählt als Treffer, links überspringt und die Leertaste pausiert.','Bilgisayarda sağ ok doğru cevap, sol ok pas anlamına gelir. Boşluk tuşuyla oyunu duraklatabilirsiniz.',"On a computer, press the right arrow for a correct answer, the left arrow to pass and the space bar to pause.")}</p>`,button('close',T('Alles klar','Anladım',"Got it"),'btn full','check'))
}
const link=()=>location.origin+location.pathname.replace(/index\.html$/,'')+'?lang='+lang;
function share(){dialog(T('Spiel teilen','Oyunu paylaş',"Share game"),`<p>${T('Dieser Link öffnet das Spiel auf Deutsch. Jede Gruppe spielt an einem Handy. Namen, eigene Begriffe und Punkte bleiben bei euch.','Bu bağlantı oyunu Türkçe açar. Her grup tek telefonda oynar. İsimleriniz, kendi kelimeleriniz ve puanlarınız paylaşılmaz.',"This link opens the game in English. Each group plays on one phone. Your names, custom words and scores stay on your device.")}</p>${location.hostname==='sdem-beep.github.io'?`<img src="assets/spielcode-${lang}.svg" alt="${T('QR-Code zum Spiel','Oyun için QR kodu',"QR code for the game")}" style="display:block;width:180px;max-width:100%;margin:12px auto 0;border-radius:12px">`:''}<input class="linkbox" id="link" aria-label="${T('Spiellink','Oyun bağlantısı',"Game link")}" readonly value="${esc(link())}"><div class="stack">${button('copy',T('Link kopieren','Bağlantıyı kopyala',"Copy link"),'btn full '+(navigator.share?'secondary':''),'copy')}${navigator.share?button('nativeShare',T('Link teilen','Bağlantıyı paylaş',"Share link"),'btn full','share'):''}</div><p id="copyStatus" class="sub" role="status" style="margin-top:14px"></p>`)}
async function copy(){let ok=false;try{await navigator.clipboard.writeText(link());ok=true}catch{let i=$('#link');i.focus();i.select();try{ok=document.execCommand('copy')}catch{}}if($('#copyStatus'))$('#copyStatus').textContent=ok?T('Link kopiert. Du kannst ihn jetzt verschicken.','Bağlantı kopyalandı. Şimdi paylaşabilirsin.',"Link copied. You can send it now."):T('Markiere den Link und kopiere ihn über das Menü deines Geräts.','Bağlantıyı seçip cihazının menüsünden kopyala.',"Select the link and copy it using your device menu.")}

function options(k,values,labels){return `<div class="options" role="group" aria-labelledby="${k}Label">${values.map((v,i)=>`<button class="opt" data-a="option" data-key="${k}" data-v="${v}" aria-pressed="${cfg[k]===v}">${labels?labels[i]:v}</button>`).join('')}</div>`}
function switcher(k,title,sub){return `<button class="switchrow" data-a="${k}" role="switch" aria-checked="${cfg[k]}"><span>${title}<small>${sub}</small></span><i class="switch"></i></button>`}
function names(){return Array.from({length:cfg.players},(_,i)=>`<label class="name">${av(i)}<input data-name="${i}" maxlength="18" autocomplete="off" aria-label="${T('Name für '+playerName(i),playerName(i)+' adı','Name for '+playerName(i), 'Nombre de '+playerName(i), 'Nom de '+playerName(i))}" placeholder="${playerName(i)}" value="${esc(cfg.names[i])}"></label>`).join('')}
function pool(){const source=selected.has('mix')?KopfEditor.mixDecks():[...activeDecks,own].filter(d=>selected.has(d.id));const map=new Map();for(const d of source)for(const word of d.words)if(!map.has(keyOf(word)))map.set(keyOf(word),{word,id:d.id,title:d.title});return [...map.values()]}
function setup(){toast('');let cards=pool(),cats=tiles.filter(d=>selected.has(d.id)).map(d=>d.title).join(', ');
 const groupSettings = `<div id="playersLabel" class="field">${T('Wie viele spielen mit?','Kaç kişi oynuyor?',"How many players?")}</div>${options('players',[2,3,4,5,6])}<div class="names">${names()}</div><p class="sub">${T('Ihr könnt die Namen frei lassen.','İsimleri boş bırakabilirsiniz.',"Names are optional.")}</p>`;
 const heading = gameType === 'impostor' ? impostorTitle() : T('Spiel einstellen','Oyun ayarları','Game settings');
 const summary = `<p class="sub selection-summary">${esc(cats)} · ${count(cards.length)}</p>`;
 const start = button('new', gameType === 'impostor' ? T('Rollen verteilen','Rolleri dağıt','Deal roles') : T('Los geht’s','Başlayalım','Let’s play'), 'btn full','play');
 if (!cards.length) {
  const hint = T('Hier sind alle Wörter ausgeblendet oder die Auswahl ist leer. Aktiviere ein Wort oder wähle ein weiteres Thema.',
   'Bu seçimde etkin kelime yok. Bir kelimeyi etkinleştir veya başka bir konu seç.',
   'This selection has no active words. Show a word or choose another topic.');
  return dialog(heading, summary + `<p class="callout">${hint}</p>`, button('manageSelection',T('Auswahl bearbeiten','Seçimi düzenle','Edit selection'),'btn full','pencil'));
 }
 if (gameType === 'impostor') {
  return dialog(heading, summary + groupSettings + `<p class="callout" id="impModeHint">${impRuleText()}</p>`, start);
 }
 dialog(heading, summary + groupSettings + `<div id="secondsLabel" class="field">${T('Zeit pro Person in Sekunden','Kişi başına süre (saniye)',"Seconds per player")}</div>${options('seconds',[30,45,60,90,120,0],[30,45,60,90,120,T('Ohne','Süresiz',"Off")])}
 <div id="roundsLabel" class="field">${T('Runden','Tur sayısı',"Rounds")}</div>${options('rounds',[1,2,3,4,5])}<p class="sub" style="margin-top:9px">${T('Pro Runde ist jede Person einmal dran.','Her turda herkes bir kez oynar.',"Everyone gets one turn per round.")}</p>
 <div id="modeLabel" class="field">${T('Wie gebt ihr Hinweise?','Nasıl ipucu vereceksiniz?',"How will you give clues?")}</div>${options('mode',Object.keys(modes),Object.values(modes).map(m=>m[0]))}<p id="modeHint" class="sub" style="margin-top:9px">${modes[cfg.mode][1]}</p>
 ${switcher('tilt',T('Mit Kippen spielen','Telefonu eğerek oyna',"Tilt to play"),T('Wenn dein Handy danach fragt, erlaube den Bewegungssensor. Die Tasten funktionieren immer.','Telefonun izin isterse hareket sensörüne erişim ver. Ekrandaki düğmeleri de kullanabilirsin.',"Allow motion access if your phone asks. You can always use the buttons."))}
 ${switcher('sound',T('Spieltöne','Oyun sesleri',"Game sounds"),T('Signale für Countdown, Treffer und Zeitende.','Geri sayım, doğru cevap, pas ve süre sonu için sesli uyarılar.',"Sounds for the countdown, answers and the end of each turn."))}
 ${cards.length<15?`<p class="callout">${T('Sobald alle Begriffe gespielt wurden, mischen wir neu.','Tüm kelimeler oynanınca liste yeniden karıştırılır.',"Once every word has appeared, the deck reshuffles.")}</p>`:''}`,start);
}
function updateOption(b){let k=b.dataset.key;cfg[k]=k==='mode'?b.dataset.v:Number(b.dataset.v);b.parentElement.querySelectorAll('button').forEach(e=>e.setAttribute('aria-pressed',e===b));if(k==='players'){
 playerCountChosen = true;
 $('.names').innerHTML = names();
 if ($('#impModeHint')) $('#impModeHint').textContent = impRuleText();
 }if(k==='mode')$('#modeHint').textContent=modes[cfg.mode][1];syncDock()}
function syncDock() {
 if (page === 'home') $('.config').innerHTML = dockSettings();
}
function toggle(k){cfg[k]=!cfg[k];save(k,cfg[k]);document.querySelectorAll(`[data-a="${k}"]`).forEach(b=>{if(b.getAttribute('role')==='switch')b.setAttribute('aria-checked',cfg[k]);else if(k==='sound')b.outerHTML=soundBtn()});if(k==='sound'&&cfg.sound){unlockAudio();tone([570,760])}}
function unlockAudio(){if(!cfg.sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}}
function tone(notes,ms=95){if(!cfg.sound||!audio)return;try{notes.forEach((f,i)=>{const a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*ms/1000;a.frequency.value=f;a.type='sine';g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.13,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+ms/1000+.035);a.connect(g).connect(audio.destination);a.start(t);a.stop(t+ms/1000+.05)})}catch{}}
