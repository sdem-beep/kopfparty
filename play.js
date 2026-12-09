'use strict';
let tickId,clockEnd=0,remaining=0,flashUntil=0,previousSecond=-1,lock=null,tiltPermission=null,seenSensor=false,armed=false,lastZ=null,activeCard=null,turn=[],wakeEpoch=0;
let shownCard=null;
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
 game={cards,bag,index:0,names:cfg.names.slice(0,cfg.players).map((n,i)=>n.trim()||'Spieler '+(i+1)),scores:Array(cfg.players).fill(0),history:[]};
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
 const name=nameAt(person()),tilt=cfg.tilt&&'DeviceOrientationEvent'in window&&tiltPermission!==false;
 show(`<main class="stage"><section class="panel ready"><div class="panel-top"><span class="eyebrow">Runde ${roundNo()} von ${cfg.rounds} · ${timeLabel()}</span>${round('quit','x','Spiel verlassen','close')}</div><img src="assets/mint.webp" alt=""><h1>${name}, du bist dran!</h1><p>Starte den Countdown und halte das Handy quer an die Stirn. Die anderen schauen aufs Display.</p><div class="callout"><strong>${modes[cfg.mode][0]}</strong><p>${modes[cfg.mode][1]}</p></div><p class="hint">${tilt?'Display zum Boden für „Richtig“, zur Decke für „Weiter“. Danach wieder aufrecht halten. Alternativ kann jemand tippen.':'Die anderen tippen auf „Richtig“ oder „Weiter“.'}</p>${button('begin','Ich bin bereit','btn full','play')}${game.index?button('stand','Zwischenstand','textbtn','trophy'):button('backSetup','Einstellungen ändern','textbtn','settings')}</section></main>`,'ready');
}
async function wake(){const id=++wakeEpoch;try{const next=await navigator.wakeLock.request('screen');if(id!==wakeEpoch){await next.release();return}lock=next}catch{}}
function sleep(){wakeEpoch++;if(lock)lock.release().catch(()=>{});lock=null}
async function begin(){
 if(page!=='ready')return;unlockAudio();page='permission';
 const b=$('[data-a=begin]');b.disabled=true;b.textContent='Gleich geht’s los …';
 if(cfg.tilt&&window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission==='function'&&tiltPermission===null){
  try{tiltPermission=(await DeviceOrientationEvent.requestPermission())==='granted'}catch{tiltPermission=false}
 }
 if(page!=='permission'||modal.open){if(page==='permission')ready();return}
 countdown();
}
function stopClock(){clearInterval(tickId);window.removeEventListener('deviceorientation',orientation);armed=false;lastZ=null}
function countdown(){
 stopClock();wake();seenSensor=false;flashUntil=0;
 if(cfg.tilt&&tiltPermission!==false)window.addEventListener('deviceorientation',orientation);
 show('<main class="countdown"><p>Handy an die Stirn!</p><b id="count" aria-live="polite">3</b><p>Display zu den anderen drehen</p></main>','countdown',true);
 const end=now()+3000;let previous=0;
 const step=()=>{const value=Math.ceil((end-now())/1000);if(value<=0){clearInterval(tickId);arena();return}if(value!==previous){previous=value;$('#count').textContent=value;tone([420])}};
 tickId=setInterval(step,50);step();
}
// The vertical component of the screen normal is independent of portrait/landscape rotation.
// Require a return to the upright position before accepting another tilt.
function orientation(e){
 if(!Number.isFinite(e.beta)||!Number.isFinite(e.gamma))return;
 seenSensor=true;const rad=Math.PI/180;lastZ=Math.cos(e.beta*rad)*Math.cos(e.gamma*rad);
 if(Math.abs(lastZ)<.37)armed=true;
 if(page!=='play')return;
 if(armed&&Math.abs(lastZ)>.71&&now()>=flashUntil){armed=false;answer(lastZ<0)}
 guide();
}
function guide(){let g=$('#guide');if(!g)return;const msg=seenSensor?(armed?'Kippen aktiv · Boden = richtig · Decke = weiter':'Handy wieder aufrecht halten · Tippen geht immer'):'Tippt auf „Weiter“ oder „Richtig“';if(g.textContent!==msg)g.textContent=msg}
function arena(){
 if(!activeCard)activeCard=draw();if(!activeCard)return finishTurn('Alle Begriffe gespielt');
 show(`<main class="arena"><div class="gamebar"><div>${round('pause','pause','Pause')}<span class="player">${nameAt(person())}</span></div><div class="clock" id="clock">${cfg.seconds||'∞'}</div><div><span id="score" aria-label="Punkte">✓ ${tally(turn)}</span>${document.fullscreenEnabled?round('fullscreen','full','Vollbild umschalten'):''}${cfg.seconds?'':button('endTurn','Fertig','ghost')}</div></div><div class="timebar" ${cfg.seconds?'':'hidden'}><i id="bar"></i></div><div class="word-area"><div id="tag" class="tag"></div><div class="wordbox"><div class="word" id="word" aria-live="polite"></div></div><div class="guide" id="guide"></div></div><div class="controls">${button('pass','Weiter','btn red','skip')}${button('hit','Richtig','btn green','check')}</div><div id="flash" class="flash" hidden></div></main>`,'play',true);
 displayCard();guide();tone([740,990]);previousSecond=-1;clockEnd=now()+remaining;tickId=setInterval(tick,45);tick();
}
function displayCard(){
 if(!activeCard)return;
 shownCard=activeCard;
 $('#tag').textContent=activeCard.title+(activeCard.id==='mime'&&cfg.mode==='tips'?' · Ohne Worte vorspielen':'');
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
  if(!sec)return finishTurn('Zeit um!');
  if(sec!==previousSecond){previousSecond=sec;$('#clock').textContent=sec+' s';$('#clock').classList.toggle('urgent',sec<=5);if(sec<=5)tone([470],65)}
  $('#bar').style.transform='scaleX('+(remaining/(cfg.seconds*1000))+')';
 }
 if(flashUntil&&t>=flashUntil){flashUntil=0;if(!activeCard)return finishTurn('Alle Begriffe gespielt');displayCard();$('#flash').hidden=true;guide()}
}
function answer(ok){
 if(page!=='play'||flashUntil||!activeCard)return;
 if(cfg.seconds&&now()>=clockEnd)return finishTurn('Zeit um!');
 turn.push({...activeCard,ok});activeCard=draw();flashUntil=now()+480;
 $('#score').textContent='✓ '+tally(turn);
 const f=$('#flash');f.className='flash'+(ok?'':' pass');f.innerHTML=ic(ok?'check':'skip')+(ok?'Richtig!':'Weiter!');f.hidden=false;
 tone(ok?[660,990]:[330,230]);if(typeof navigator.vibrate==='function')navigator.vibrate(ok?45:[25,45,25]);
}
function pause(){
 if(!['play','countdown'].includes(page))return;
 if(page==='play'&&cfg.seconds)remaining=Math.max(0,clockEnd-now());
 if(page==='play'&&!activeCard)return finishTurn('Alle Begriffe gespielt');
 if(cfg.seconds&&!remaining)return finishTurn('Zeit um!');
 stopClock();sleep();show(`<main class="paused"><section class="panel"><h1>Pause</h1><p>${nameAt(person())} · ${points(tally(turn))}${cfg.seconds?' · Noch '+Math.ceil(remaining/1000)+' Sek.':''}</p><div class="stack" style="margin-top:16px">${button('resume','Weiterspielen','btn','play')}${button('endTurn','Zug beenden','btn secondary')}${button('quit','Spiel verlassen','textbtn')}</div></section></main>`,'pause',true);
}
function finishTurn(reason){
 if(!['play','pause'].includes(page))return;
 stopClock();sleep();flashUntil=0;
 // An unfinished card is shown in the review so a last-second correct answer can be credited.
 if(activeCard&&shownCard===activeCard)turn.push({...activeCard,ok:false,unfinished:true});
 else if(activeCard)game.bag.unshift(activeCard);
 activeCard=null;tone([660,520,390],140);
 show(`<main class="stage"><section class="panel"><div class="eyebrow">Runde ${roundNo()} · ${nameAt(person())}</div><h1>${reason}</h1><div id="turnScore" class="score-big"></div><p id="turnInfo"></p>${button('next',lastTurn()?'Zur Siegerehrung':'Nächste Person','btn full',lastTurn()?'trophy':'users')}<div id="review"></div></section></main>`,'review');review();
}
function review(){
 const score=tally(turn);$('#turnScore').textContent=points(score);$('#turnInfo').textContent=turn.length?`${score} von ${turn.length} erraten`:'In diesem Zug wurde kein Begriff gewertet.';
 $('#review').innerHTML=turn.length?`<h2 class="scorehead">Eure Begriffe</h2><p class="sub">Falsch getippt? Tippt auf einen Begriff, um die Wertung zu ändern.</p><div class="list">${turn.map((a,i)=>`<button class="answer" data-a="correct" data-i="${i}" aria-pressed="${a.ok}"><b>${esc(a.word)}${a.unfinished?' <small>(offen)</small>':''}</b><span class="mark">${ic(a.ok?'check':'x')}</span></button>`).join('')}</div>`:'';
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
 let title=winners.length===1?esc(winners[0])+' gewinnt!':'Gleichstand!';
 show(`<main class="stage"><section class="panel"><img src="assets/stars.webp" alt=""><div class="eyebrow">Endstand nach ${cfg.rounds} ${cfg.rounds===1?'Runde':'Runden'}</div><h1>${title}</h1>${ranking()}${button('again','Revanche','btn full','repeat')}${button('home','Andere Kategorien wählen','textbtn')}<details><summary>Alle gespielten Begriffe</summary>${game.history.map(h=>`<h3 style="font-size:1.2rem">${esc(h.name)} · Runde ${h.round}</h3><div class="list">${h.answers.map(a=>`<div>${a.ok?'✓':'×'} ${esc(a.word)}</div>`).join('')||'Keine Begriffe'}</div>`).join('')}</details></section><div class="celebrate" aria-hidden="true">${Array.from({length:44},(_,i)=>`<i style="left:${Math.random()*100}%;--av:${colors[i%6]};--delay:${Math.random()*1.3}s"></i>`).join('')}</div></main>`,'final');
 tone([523,659,784,1047],145);
}
function quit(){dialog('Spiel verlassen?',`<p>Wenn ihr zur Auswahl zurückkehrt, geht der Punktestand dieser Partie verloren.</p>`,`<div class="stack">${button('close','Im Spiel bleiben','btn')}${button('home','Spiel verlassen','textbtn')}</div>`)}
document.addEventListener('input',e=>{const t=e.target;if(t.matches('[data-name]'))cfg.names[+t.dataset.name]=t.value;if(t.id==='custom')ownCount()});
document.addEventListener('click',async e=>{
 const b=e.target.closest('button[data-a]');if(!b||b.disabled)return;
 switch(b.dataset.a){
 case 'close':close();break;
 case 'help':help();break;
 case 'share':share();break;
 case 'copy':await copy();break;
 case 'nativeShare':try{await navigator.share({title:'Kopfparty · Wer bin ich?',text:'Spielen wir eine Runde Wer bin ich?',url:link()})}catch(err){if(err.name!=='AbortError')$('#copyStatus').textContent='Kopiere den Link, um ihn zu teilen.'}break;
 case 'sound':case 'tilt':toggle(b.dataset.a);break;
 case 'pick':pick(b.dataset.id);break;
 case 'own':editOwn();break;
 case 'clearDraft':$('#custom').value='';ownCount();$('#custom').focus();break;
 case 'saveOwn':applyOwn();break;
 case 'setup':setup();break;
 case 'option':updateOption(b);break;
 case 'new':startGame();break;
 case 'backSetup':home();setup();break;
 case 'begin':await begin();break;
 case 'hit':answer(true);break;
 case 'pass':answer(false);break;
 case 'pause':pause();break;
 case 'resume':unlockAudio();countdown();break;
 case 'fullscreen':try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{toast('Vollbild ist hier nicht verfügbar.')}break;
 case 'endTurn':finishTurn('Zug beendet');break;
 case 'correct':{let a=turn[+b.dataset.i];a.ok=!a.ok;a.unfinished=false;review();$('[data-i="'+b.dataset.i+'"]')?.focus({preventScroll:true});break}
 case 'next':next();break;
 case 'stand':dialog('Zwischenstand',ranking(),button('close','Weiter','btn full'));break;
 case 'again':startGame(true);break;
 case 'quit':quit();break;
 case 'home':stopClock();sleep();close();game=null;home();break;
 }
});
document.addEventListener('keydown',e=>{
 if(modal.open||e.repeat)return;
 if(page==='play'&&['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key)){e.preventDefault();answer(['ArrowRight','ArrowDown'].includes(e.key))}
 else if(['play','countdown'].includes(page)&&[' ','Escape'].includes(e.key)){e.preventDefault();pause()}
 else if(page==='pause'&&e.key===' '&&e.target===document.body){e.preventDefault();countdown()}
});
modal.addEventListener('click',e=>{if(e.target!==modal)return;let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)close()});
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('pagehide',pause);
window.addEventListener('resize',()=>requestAnimationFrame(fit));
document.fonts.ready.then(fit);
home();
