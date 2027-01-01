'use strict';
let tickId,clockEnd=0,remaining=0,flashUntil=0,previousSecond=-1,lock=null,activeCard=null,turn=[],wakeEpoch=0;
let shownCard=null;
let tiltPermission=null, seenSensor=false, armed=false, neutralAngle=null;
const tiltAvailable=()=>cfg.tilt && Boolean(window.DeviceOrientationEvent) && tiltPermission!==false;
const uprightRange=25, returnRange=15, gestureAngle=38;
function verdictLabel(ok){
 return ok ? T('Richtig','Doğru','Correct','Correcto','Juste') : T('Falsch','Yanlış','Wrong','Incorrecto','Faux');
}
function verdictButton(ok){
 const direction=ok
  ? T('Vor · zum Boden','Öne · yere doğru','Forward · floor','Delante · suelo','Avant · sol')
  : T('Zurück · zur Decke','Geri · tavana doğru','Back · ceiling','Atrás · techo','Arrière · plafond');
 return button(ok?'hit':'pass',`<span>${verdictLabel(ok)}<small class="tilt-direction" hidden>${direction}</small></span>`,ok?'btn green':'btn red',ok?'check':'x');
}
const now=()=>performance.now();
const person=()=>game.index%game.names.length;
const roundNo=()=>Math.floor(game.index/game.names.length)+1;
const lastTurn=()=>game.index+1>=game.names.length*cfg.rounds;
const nameAt=i=>esc(game.names[i]);
const tally=arr=>arr.reduce((s,a)=>s+(a.ok?1:0),0);
const shuffled=arr=>{const a=arr.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
function startGame(replay=false){
 close();stopClock();unlockAudio();
 const cards=pool(),bag=replay&&game?game.bag:shuffled(cards);
 game={cards,bag,index:0,names:cfg.names.slice(0,cfg.players).map((n,i)=>n.trim()||(cfg.teamMode?T('Team ','Takım ','Team ')+(i+1):playerName(i))),scores:Array(cfg.players).fill(0),history:[]};
 ready();
}
function draw(){
 const seen=new Set(turn.map(t=>keyOf(t.word)));
 if(seen.size>=game.cards.length)return null;
 if(!game.bag.length)game.bag=shuffled(game.cards);
 let idx=game.bag.findIndex(c=>!seen.has(keyOf(c.word)));
 if(idx<0){const extra=shuffled(game.cards.filter(c=>!seen.has(keyOf(c.word))));game.bag.push(...extra);idx=game.bag.length-extra.length}
 return game.bag.splice(idx,1)[0];
}
function ready(){
 turn=[];activeCard=null;shownCard=null;remaining=cfg.seconds*1000;
 const name=nameAt(person());
 show(`<main class="stage"><section class="panel ready"><div class="panel-top"><span class="eyebrow">${T('Runde '+roundNo()+' von '+cfg.rounds,'Tur '+roundNo()+' / '+cfg.rounds,'Round '+roundNo()+' of '+cfg.rounds, 'Ronda '+roundNo()+' de '+cfg.rounds, 'Manche '+roundNo()+' sur '+cfg.rounds)} · ${timeLabel()}</span>${round('quit','x',T('Spiel verlassen','Oyundan çık',"Leave game"),'close')}</div><div class="kp-characters-in-play">${KopfCharacters.render(person(),'kp-avatar-large')}</div><h1>${name}${T(', du bist dran!',', sıra sende!',", it’s your turn!")}</h1><p>${T('Halte das Handy mit dem Display zur Gruppe an die Stirn.','Telefonu ekranı gruba bakacak şekilde alnına tut.','Hold the phone at your forehead with the screen facing the group.','Apoya el móvil en la frente con la pantalla hacia el grupo.','Pose le téléphone sur ton front, écran tourné vers le groupe.')}</p><div class="callout"><strong>${modes[cfg.mode][0]}</strong><p>${modes[cfg.mode][1]}</p></div><p class="hint">${tiltAvailable()?tiltGuide():T('Die Gruppe tippt auf „Richtig“ oder „Falsch“.','Grup “Doğru” veya “Yanlış” düğmesine dokunur.','The group taps “Correct” or “Wrong”.','El grupo toca «Correcto» o «Incorrecto».','Le groupe appuie sur « Juste » ou « Faux ».')}</p>${button('begin',T('Ich bin bereit','Hazırım',"I’m ready"),'btn full','play')}${game.index?button('stand',T('Zwischenstand','Puan durumu',"Scoreboard"),'textbtn','trophy'):button('backSetup',T('Einstellungen ändern','Ayarları değiştir',"Change settings"),'textbtn','settings')}</section></main>`,'ready');
}
async function wake(){const id=++wakeEpoch;try{const next=await navigator.wakeLock.request('screen');if(id!==wakeEpoch){await next.release();return}lock=next}catch{}}
function sleep(){wakeEpoch++;if(lock)lock.release().catch(()=>{});lock=null}
async function begin(){
 const startPage=page;
 if(startPage!=='ready' && startPage!=='pause')return;
 const control=$(`[data-a="${startPage==='ready'?'begin':'resume'}"]`);
 if(!control||control.disabled)return;
 control.disabled=true;
 unlockAudio();
 try{
  // iOS requires the permission request directly inside the player's tap.
  if(tiltAvailable() && typeof DeviceOrientationEvent.requestPermission==='function' && tiltPermission===null){
   try{tiltPermission=(await DeviceOrientationEvent.requestPermission())==='granted';}catch{tiltPermission=false;}
  }
  if(page===startPage && control.isConnected && !document.hidden && !modal.open)countdown();
 }finally{control.disabled=false;}
}
function stopClock(){
 clearInterval(tickId);
 window.removeEventListener('deviceorientation',orientation);
 seenSensor=false;
 armed=false;
 neutralAngle=null;
}
function countdown(){
 stopClock();wake();flashUntil=0;
 show(`<main class="countdown"><p>${T('Handy an die Stirn!','Telefonu alnına tut!',"Phone to your forehead!")}</p><b id="count" aria-live="polite">3</b><p>${T('Display aufrecht zur Gruppe halten','Ekranı dik tut ve gruba çevir','Hold the screen upright facing the group','Mantén la pantalla vertical, mirando hacia el grupo','Tiens l’écran à la verticale, face au groupe')}</p></main>`,'countdown',true);
 if(tiltAvailable())window.addEventListener('deviceorientation',orientation);
 const end=now()+3000;let previous=0;
 const step=()=>{const value=Math.ceil((end-now())/1000);if(value<=0){clearInterval(tickId);arena();return}if(value!==previous){previous=value;$('#count').textContent=value;tone([420])}};
 tickId=setInterval(step,50);step();
}
// The elevation of the outward-facing screen normal has the same sign in
// portrait and both landscape positions. A downward-facing screen is negative.
function orientation(event){
 if(!['countdown','play'].includes(page) || !Number.isFinite(event.beta) || !Number.isFinite(event.gamma))return;
 const wasArmed=armed,hadSensor=seenSensor;
 seenSensor=true;
 const rad=Math.PI/180;
 const vertical=Math.cos(event.beta*rad)*Math.cos(event.gamma*rad);
 const angle=Math.asin(Math.max(-1,Math.min(1,vertical)))/rad;
 if((neutralAngle===null || page==='countdown') && Math.abs(angle)<=uprightRange)neutralAngle=angle;
 if(neutralAngle!==null){
  const offset=angle-neutralAngle;
  if(Math.abs(offset)<=returnRange)armed=true;
  else if(page==='countdown')armed=false;
  else if(armed && Math.abs(offset)>=gestureAngle){
   // Consume even a gesture made while the previous answer is flashing.
   // Holding that position must never score the next card.
   armed=false;
   if(!flashUntil)answer(offset<0);
  }
 }
 if(page==='play' && (wasArmed!==armed || !hadSensor))guide();
}
function guide(){
 const hint=$('#guide');
 if(!hint)return;
 for(const direction of document.querySelectorAll('.tilt-direction')){
  if(direction.hidden===seenSensor)direction.hidden=!seenSensor;
 }
 const message=!seenSensor
  ? T('Die Gruppe tippt auf eine Antwort.','Grup bir cevaba dokunur.','The group taps an answer.','El grupo toca una respuesta.','Le groupe appuie sur une réponse.')
  : armed?'':T('Handy wieder aufrecht halten','Telefonu tekrar dik tut','Bring the phone upright','Vuelve a poner el móvil vertical','Redresse le téléphone');
 if(hint.textContent!==message)hint.textContent=message;
}
function arena(){
 if(!activeCard)activeCard=draw();if(!activeCard)return finishTurn(T('Alle Begriffe gespielt','Tüm kelimeler oynandı!',"All words played!"));
 show(`<main class="arena"><div class="gamebar"><div>${round('pause','pause',T('Pause','Duraklat',"Pause"))}${KopfCharacters.render(person(),'kp-avatar-small')}<span class="player">${nameAt(person())}</span></div><div class="clock" id="clock">${cfg.seconds||'∞'}</div><div><span id="score" aria-label="${T('Punkte','Puan',"Points")}">✓ ${tally(turn)}</span>${document.fullscreenEnabled?round('fullscreen','full',T('Vollbild umschalten','Tam ekranı aç veya kapat',"Toggle fullscreen")):''}${cfg.seconds?'':button('endTurn',T('Fertig','Bitir',"Done"),'ghost')}</div></div><div class="timebar" ${cfg.seconds?'':'hidden'}><i id="bar"></i></div><div class="word-area"><div id="tag" class="tag"></div><div class="wordbox"><div class="word" id="word" aria-live="polite"></div></div><div class="guide" id="guide"></div></div><div class="controls">${verdictButton(false)}${verdictButton(true)}</div><div id="flash" class="flash" hidden></div></main>`,'play',true);
 guide();displayCard();tone([740,990]);previousSecond=-1;clockEnd=now()+remaining;tickId=setInterval(tick,45);tick();
}
function displayCard(){
 if(!activeCard)return;
 shownCard=activeCard;
 $('#tag').textContent=activeCard.title+(activeCard.id==='mime'&&cfg.mode==='tips'?T(' · Ohne Worte vorspielen',' · Konuşmadan anlat'," · Act it out silently"):'');
 $('#word').textContent=activeCard.word;fit();
}
function fit(){
 let el=$('#word'),box=$('.wordbox');if(!el||!box)return;
 let low=12,high=Math.max(14,Math.min(box.clientHeight*.92,box.clientWidth*.42,230));
 el.style.overflowWrap='normal';
 for(let i=0;i<10;i++){let size=(low+high)/2;el.style.fontSize=size+'px';if(el.scrollWidth<=box.clientWidth+1&&el.scrollHeight<=box.clientHeight-5)low=size;else high=size}
 if(low<25&&el.textContent.length>15){el.style.overflowWrap='anywhere';low=12;high=Math.min(48,box.clientHeight*.6);for(let i=0;i<9;i++){let size=(low+high)/2;el.style.fontSize=size+'px';if(el.scrollHeight<=box.clientHeight-5&&el.scrollWidth<=box.clientWidth+1)low=size;else high=size}}
 el.style.fontSize=Math.floor(low)+'px';
}
function tick(){
 if(page!=='play')return;
 const t=now();
 if(cfg.seconds){
  remaining=Math.max(0,clockEnd-t);const sec=Math.ceil(remaining/1000);
  if(!sec)return finishTurn(T('Zeit um!','Süre doldu!',"Time’s up!"));
  if(sec!==previousSecond){previousSecond=sec;$('#clock').textContent=sec+T(' s',' sn'," s");$('#clock').classList.toggle('urgent',sec<=5);if(sec<=5)tone([470],65)}
  $('#bar').style.transform='scaleX('+(remaining/(cfg.seconds*1000))+')';
 }
 if(flashUntil&&t>=flashUntil){flashUntil=0;if(!activeCard)return finishTurn(T('Alle Begriffe gespielt','Tüm kelimeler oynandı!',"All words played!"));guide();displayCard();$('#flash').hidden=true}
}
function answer(ok){
 if(page!=='play'||flashUntil||!activeCard)return;
 if(cfg.seconds&&now()>=clockEnd)return finishTurn(T('Zeit um!','Süre doldu!',"Time’s up!"));
 armed=false;
 turn.push({...activeCard,ok});activeCard=draw();flashUntil=now()+480;
 window.KopfSession?.checkpoint();
 $('#score').textContent='✓ '+tally(turn);
 const f=$('#flash');f.className='flash'+(ok?'':' pass');f.innerHTML=ic(ok?'check':'x')+verdictLabel(ok);f.hidden=false;
 tone(ok?[660,990]:[330,230]);if(typeof navigator.vibrate==='function')navigator.vibrate(ok?45:[25,45,25]);
}
function pause(){
 if(!['play','countdown'].includes(page))return;
 if(page==='play'&&cfg.seconds)remaining=Math.max(0,clockEnd-now());
 if(page==='play'&&!activeCard)return finishTurn(T('Alle Begriffe gespielt','Tüm kelimeler oynandı!',"All words played!"));
 if(cfg.seconds&&!remaining)return finishTurn(T('Zeit um!','Süre doldu!',"Time’s up!"));
 stopClock();sleep();show(`<main class="paused"><section class="panel"><h1>${T('Pause','Oyun duraklatıldı',"Pause")}</h1><p>${nameAt(person())} · ${points(tally(turn))}${cfg.seconds?T(' · Noch '+Math.ceil(remaining/1000)+' Sek.',' · '+Math.ceil(remaining/1000)+' sn kaldı',' · '+Math.ceil(remaining/1000)+' s left', ' · Quedan '+Math.ceil(remaining/1000)+' s', ' · '+Math.ceil(remaining/1000)+' s restantes'):''}</p><div class="stack" style="margin-top:16px">${button('resume',T('Weiterspielen','Devam et',"Resume"),'btn','play')}${button('endTurn',T('Zug beenden','Sıramı bitir',"End turn"),'btn secondary')}${button('quit',T('Spiel verlassen','Oyundan çık',"Leave game"),'textbtn')}</div></section></main>`,'pause',true);
}
function finishTurn(reason){
 if(!['play','pause'].includes(page))return;
 stopClock();sleep();flashUntil=0;
 // An unfinished card is shown in the review so a last-second correct answer can be credited.
 if(activeCard&&shownCard===activeCard)turn.push({...activeCard,ok:false,unfinished:true});
 else if(activeCard)game.bag.unshift(activeCard);
 activeCard=null;tone([660,520,390],140);
 show(`<main class="stage"><section class="panel"><div class="eyebrow">${labelRound(roundNo())} · ${nameAt(person())}</div><h1>${reason}</h1><div id="turnScore" class="score-big"></div><p id="turnInfo"></p>${button('next',lastTurn()?T('Zur Siegerehrung','Sonuçları gör',"See final scores"):T('Nächste Person','Sıradaki oyuncu',"Next player"),'btn full',lastTurn()?'trophy':'users')}<div id="review"></div></section></main>`,'review');review();
}
function review(){
 const score=tally(turn);$('#turnScore').textContent=points(score);$('#turnInfo').textContent=turn.length?T(`${score} von ${turn.length} erraten`,`${turn.length} kelimeden ${score} tanesini bildin`,`${score} of ${turn.length} correct`, `${score} de ${turn.length} aciertos`, `${score} sur ${turn.length} trouvés`):T('In diesem Zug wurde kein Begriff gewertet.','Bu sırada hiçbir kelime puanlanmadı.',"No words were scored this turn.");
 $('#review').innerHTML=turn.length?`<h2 class="scorehead">${T('Eure Begriffe','Kelimeleriniz',"Your words")}</h2><p class="sub">${T('Falsch getippt? Tippt auf einen Begriff, um die Wertung zu ändern.','Yanlış mı işaretlediniz? Puanı düzeltmek için kelimeye dokunun.',"Made a mistake? Tap a word to change its score.")}</p><div class="list">${turn.map((a,i)=>`<button class="answer" data-a="correct" data-i="${i}" aria-pressed="${a.ok}"><b>${esc(a.word)}${a.unfinished?T(' <small>(offen)</small>',' <small>(yanıtsız)</small>'," <small>(unfinished)</small>"):''}</b><span class="mark">${ic(a.ok?'check':'x')}</span></button>`).join('')}</div>`:'';
}
function next(){
 if(page!=='review')return;
 game.scores[person()]+=tally(turn);game.history.push({name:game.names[person()],round:roundNo(),answers:turn.slice()});
 if(lastTurn())return finalScores();game.index++;ready();
}
function ranking(){
 const sorted=game.scores.map((n,i)=>({n,i})).sort((a,b)=>b.n-a.n);
 return '<div class="list">'+sorted.map(({n,i})=>`<div class="rank ${n===sorted[0].n?'win':''}"><span>${sorted.findIndex(s=>s.n===n)+1}.</span>${av(i)}<b>${nameAt(i)}</b><span class="pts">${points(n)}</span></div>`).join('')+'</div>';
}
function finalScores(){
 let top=Math.max(...game.scores),winners=game.names.filter((_,i)=>game.scores[i]===top);
 let title=winners.length===1?esc(winners[0])+T(' gewinnt!',' kazandı!'," wins!"):T('Gleichstand!','Berabere!',"It’s a tie!");
 show(`<main class="stage"><section class="panel"><img src="assets/stars.webp?v=3" alt=""><div class="eyebrow">${T('Endstand nach '+roundCount(),cfg.rounds+' tur sonunda puan durumu','Final scores after '+roundCount(), 'Resultado final tras '+roundCount(), 'Classement après '+roundCount())}</div><h1>${title}</h1>${ranking()}${button('again',T('Revanche','Tekrar oyna',"Play again"),'btn full','repeat')}${button('home',T('Andere Kategorien wählen','Başka kategori seç',"Pick other categories"),'textbtn')}<details><summary>${T('Alle gespielten Begriffe','Oynanan tüm kelimeler',"All words played")}</summary>${game.history.map(h=>`<h3 style="font-size:1.2rem">${esc(h.name)} · ${labelRound(h.round)}</h3><div class="list">${h.answers.map(a=>`<div>${a.ok?'✓':'×'} ${esc(a.word)}</div>`).join('')||T('Keine Begriffe','Kelime yok',"No words")}</div>`).join('')}</details></section><div class="celebrate" aria-hidden="true">${Array.from({length:44},(_,i)=>`<i style="left:${Math.random()*100}%;--av:${colors[i%6]};--delay:${Math.random()*1.3}s"></i>`).join('')}</div></main>`,'final');
 tone([523,659,784,1047],145);
}
function quit(){dialog(T('Spiel verlassen?','Oyundan çıkılsın mı?',"Leave this game?"),`<p>${T('Wenn ihr zur Auswahl zurückkehrt, geht der Punktestand dieser Partie verloren.','Kategori seçimine dönerseniz bu oyundaki puanlarınız silinir.',"Returning to the categories will clear the scores for this game.")}</p>`,`<div class="stack">${button('close',T('Im Spiel bleiben','Oyunda kal',"Keep playing"),'btn')}${button('home',T('Spiel verlassen','Oyundan çık',"Leave game"),'textbtn')}</div>`)}
document.addEventListener('input',e=>{const t=e.target;if(t.matches('[data-name]'))cfg.names[+t.dataset.name]=t.value;if(t.id==='custom')ownCount()});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-a]');if(!b||b.disabled)return;
 switch(b.dataset.a){
 case 'language':switchLanguage(b.dataset.lang);break;
 case 'close':close();break;
 case 'help':help();break;
 case 'share':share();break;
 case 'copy':await copy();break;
 case 'nativeShare':try{await navigator.share({title:document.title,text:T('Spielen wir eine Runde Wer bin ich?','Bir el Ben Kimim oynayalım mı?',"Want to play a round of Who am I?"),url:link()})}catch(err){if(err.name!=='AbortError')$('#copyStatus').textContent=T('Kopiere den Link, um ihn zu teilen.','Paylaşmak için bağlantıyı kopyala.',"Copy the link to share it.")}break;
 case 'sound':case 'tilt':toggle(b.dataset.a);break;
 case 'gameType':chooseGame(b.dataset.type);break;
 case 'manage':editTopic(gameType==='wordtrap'?(selected.values().next().value||'mix'):'mix');break;
 case 'manageSelection':editTopic(selected.values().next().value || 'mix');break;
 case 'createTopic':editTopic('create');break;
 case 'editDeck':editTopic(b.dataset.id);break;
 case 'pick':pick(b.dataset.id);break;
 case 'own':editOwn();break;
 case 'clearDraft':$('#custom').value='';ownCount();$('#custom').focus();break;
 case 'saveOwn':applyOwn();break;
 case 'setup':setup();break;
 case 'option':updateOption(b);break;
 case 'new':
  window.KopfLobby.start();
  break;
 case 'backSetup':home();setup();break;
 case 'begin':await begin();break;
 case 'hit':answer(true);break;
 case 'pass':answer(false);break;
 case 'pause':pause();break;
 case 'resume':await begin();break;
 case 'fullscreen':try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast(T('Vollbild ist hier nicht verfügbar.','Bu cihazda tam ekran kullanılamıyor.',"Fullscreen is unavailable here."))}break;
 case 'endTurn':finishTurn(T('Zug beendet','Sıra bitti!',"Turn over!"));break;
 case 'correct':{let a=turn[+b.dataset.i];a.ok=!a.ok;a.unfinished=false;review();$('[data-i="'+b.dataset.i+'"]')?.focus({preventScroll:true});break}
 case 'next':next();break;
 case 'stand':dialog(T('Zwischenstand','Puan durumu',"Scoreboard"),ranking(),button('close',T('Weiter','Devam',"Continue"),'btn full'));break;
 case 'again':startGame(true);break;
 case 'quit':quit();break;
 case 'home':stopClock();sleep();close();window.KopfSession?.clear();game=null;home();break;
 }
});
document.addEventListener('keydown',e=>{
 if(modal.open||e.repeat)return;
 if(page==='play'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();answer(['ArrowRight','ArrowDown'].includes(e.key))}
 else if(['play','countdown'].includes(page)&&[' ','Escape'].includes(e.key)){e.preventDefault();pause()}
 else if(page==='pause'&&e.key===' '&&e.target===document.body){e.preventDefault();begin()}
});
modal.addEventListener('click',e=>{if(e.target!==modal)return;let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',pause);
window.addEventListener('resize',()=>requestAnimationFrame(fit));
document.fonts.ready.then(fit);
home();
