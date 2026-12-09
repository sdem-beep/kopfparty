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
const av=i=>`<span class="avatar" style="--av:${colors[i%6]}">${i+1}</span>`;
const num=n=>n.toLocaleString('de-DE'),count=n=>`${num(n)} ${n===1?'Begriff':'Begriffe'}`,points=n=>`${n} ${n===1?'Punkt':'Punkte'}`;
function read(key,def){try{return JSON.parse(localStorage.getItem('kopfparty.'+key))??def}catch{return def}}
function save(key,v){try{localStorage.setItem('kopfparty.'+key,JSON.stringify(v))}catch{}}
const keyOf=s=>s.normalize('NFC').trim().toLocaleLowerCase('de');
const unique=arr=>[...new Map(arr.map(x=>[keyOf(x),x])).values()];
const mix={id:'mix',title:'Bunter Mix',color:'#ffda49',words:unique(decks.flatMap(d=>d.words))};
const own={id:'own',title:'Eigene Begriffe',color:'#c6abff',words:read('words',[])};
const tiles=[mix,...decks,own],selected=new Set(['mix']);
const cfg={players:2,seconds:60,rounds:1,names:Array(6).fill(''),mode:'tips',tilt:read('tilt',true),sound:read('sound',true)};
const modes={tips:['Erklären','Die anderen geben Hinweise, ohne den Begriff oder Teile davon zu nennen.'],yes:['Ja oder Nein','Wer rät, stellt Fragen. Die anderen antworten nur mit Ja oder Nein.'],mime:['Pantomime','Die anderen spielen den Begriff ohne Worte oder Geräusche vor.']};
let page='home',toastTimer,game=null,audio=null;
function toast(msg){clearTimeout(toastTimer);$('#notice').textContent=msg;toastTimer=setTimeout(()=>$('#notice').textContent='',2500)}
function show(html,which,play=false,scroll=true){page=which;document.body.classList.toggle('playing',play);app.innerHTML=html;if(scroll)window.scrollTo(0,0)}
function dialog(title,body,foot=''){modal.innerHTML=`<div class="modal-head"><h2 id="modal-title">${title}</h2>${round('close','x','Schließen','close')}</div><div class="modal-body">${body}</div>${foot?`<div class="modal-foot">${foot}</div>`:''}`;if(!modal.open)modal.showModal();modal.scrollTop=0}
function close(){if(modal.open)modal.close()}
function timeLabel(){return cfg.seconds?cfg.seconds+' Sek.':'Ohne Zeitlimit'}
function soundBtn(){return round('sound',cfg.sound?'sound':'mute',cfg.sound?'Ton ausschalten':'Ton einschalten')}
function tile(d,i){const empty=d===own&&!own.words.length;return `<button class="tile" data-a="pick" data-id="${d.id}" style="--c:${d.color}" aria-pressed="${selected.has(d.id)}"><span class="tick ${empty?'plus':''}">${ic(empty?'plus':'check')}</span><img src="assets/${d.id}.webp" alt="" ${i>7?'loading="lazy"':''}><strong>${d.title}</strong><small>${empty?'Selbst erstellen':count(d.words.length)}</small></button>`}
function home(scroll=true){
 show(`<header class="top"><div class="brand"><img src="assets/icon.svg" alt="">Kopfparty</div><nav class="tools" aria-label="Spielmenü">${soundBtn()}${round('share','share','Spiel teilen')}<button class="help" data-a="help" aria-label="So geht’s">${ic('help')}<span>So geht’s</span></button></nav></header>
 <main class="wrap home"><div class="hero"><img class="mascot left" src="assets/pink.webp" alt=""><div class="hero-copy"><h1><span class="wordmark">Wer bin <b>ich?</b></span></h1><div class="hero-info"><span>${ic('users')}2–6 Spieler</span><i></i><span>${ic('phone')}1 Handy</span></div></div><img class="mascot right" src="assets/mint.webp" alt=""></div>
 <div class="shelf"><h2>Kategorien wählen</h2>${button('own','Eigene Begriffe','ghost','plus')}</div>
 <section class="grid" aria-label="Kategorien zum Kombinieren">${tiles.map(tile).join('')}</section>
 <p class="shelf-note">Du kannst mehrere Kategorien kombinieren.</p></main>
 <footer class="dock"><div class="wrap dock-in"><button class="config" data-a="setup" aria-label="Spiel einstellen"><span>${ic('users')}${cfg.players} Spieler ${ic('down','mini')}</span><span>${ic('clock')}${timeLabel()} ${ic('down','mini')}</span><span class="rounds">${ic('repeat')}${cfg.rounds} ${cfg.rounds===1?'Runde':'Runden'} ${ic('down','mini')}</span>${ic('settings','cog')}</button>${button('setup','Spiel starten','btn','play')}</div></footer>`,'home',false,scroll);
}
function pick(id){
 if(id==='own'&&!own.words.length)return editOwn();
 if(id==='mix'){selected.clear();selected.add('mix')}
 else if(selected.has(id)){selected.delete(id);if(!selected.size)selected.add('mix')}
 else{selected.delete('mix');selected.add(id)}
 document.querySelectorAll('.tile').forEach(el=>el.setAttribute('aria-pressed',selected.has(el.dataset.id)));
 if(selected.size>1)toast(selected.size+' Kategorien kombiniert');
}
function editOwn(){dialog('Eigene Begriffe',`<p>Spielt mit euren Insidern, Spitznamen oder Lieblingsfiguren. Schreib jeden Begriff in eine eigene Zeile.</p><textarea id="custom" aria-label="Eigene Begriffe, einer pro Zeile" placeholder="Omas Käsekuchen&#10;Der Familienchat&#10;Urlaub in Istanbul" maxlength="16000">${esc(own.words.join('\n'))}</textarea><div class="between"><span id="ownCount"></span>${button('clearDraft','Feld leeren','textbtn')}</div><p id="ownError" class="error" role="alert"></p><p class="sub">Die Liste bleibt in diesem Browser. Ihr könnt eure Begriffe allein spielen oder mit anderen Kategorien mischen.</p>`,button('saveOwn','Speichern & auswählen','btn full','check'));ownCount()}
function customWords(){return unique($('#custom').value.split(/\r?\n/).map(x=>x.trim().replace(/\s+/g,' ')).filter(Boolean))}
function ownCount(){let list=customWords();$('#ownCount').textContent=count(list.length);$('#ownError').textContent=list.some(w=>w.length>65)?'Bitte kürze jeden Begriff auf höchstens 65 Zeichen.':'';let b=$('[data-a=saveOwn]');b.disabled=list.some(w=>w.length>65)||(!list.length&&!own.words.length);b.innerHTML=ic('check')+(list.length?'Speichern & auswählen':'Gespeicherte Liste löschen')}
function applyOwn(){let list=customWords();own.words=list;save('words',list);if(list.length){selected.delete('mix');selected.add('own')}else{selected.delete('own');if(!selected.size)selected.add('mix')}close();home(false);toast(list.length?count(list.length)+' gespeichert':'Liste gelöscht')}
function help(){const steps=[['Wählt eure Kategorien','Kombiniert so viele Themen, wie ihr möchtet. „Bunter Mix“ mischt alle vorgegebenen Begriffe. Für eigene Insider tippt auf „Eigene Begriffe“.'],['Gebt das Handy weiter','Ihr spielt zu zweit bis sechst am selben Handy. Wer an der Reihe ist, startet den Countdown und hält das Display nach außen an die Stirn. Quer ist die Schrift besonders groß.'],['Ratet gemeinsam','Erklärt den Begriff, spielt ihn vor oder beantwortet Ja-Nein-Fragen. Die ratende Person darf das Wort nicht sehen.'],['Kippen oder tippen','Bei einem Treffer das Display kurz zum Boden kippen. Zum Überspringen zur Decke kippen. Danach wieder aufrecht halten. Alternativ tippt jemand auf „Richtig“ oder „Weiter“.'],['Zählt die Treffer','Jeder Treffer gibt einen Punkt. Nach jedem Zug könnt ihr die Wertung korrigieren. In jeder Runde raten alle einmal. Die meisten Punkte gewinnen.']];dialog('So geht’s',`<div class="steps">${steps.map(([t,s],i)=>`<div class="step">${av(i)}<div><strong>${t}</strong><p>${s}</p></div></div>`).join('')}</div><p class="sub">Am Computer geht es auch mit der Tastatur. Rechts zählt als Treffer, links überspringt und die Leertaste pausiert.</p>`,button('close','Alles klar','btn full','check'))}
const link=()=>location.origin+location.pathname.replace(/index\.html$/,'');
function share(){dialog('Spiel teilen',`<p>Mit diesem Link kann jede Gruppe eine eigene Partie an einem Handy starten. Eure Namen, Begriffe und Punkte bleiben bei euch.</p>${link()==="https://sdem-beep.github.io/kopfparty/"?'<img src="assets/spielcode.svg" alt="QR-Code zum Spiel" style="display:block;width:180px;max-width:100%;margin:12px auto 0;border-radius:12px">':""}<input class="linkbox" id="link" aria-label="Spiellink" readonly value="${esc(link())}"><div class="stack">${button('copy','Link kopieren','btn full '+(navigator.share?'secondary':''),'copy')}${navigator.share?button('nativeShare','Link teilen','btn full','share'):''}</div><p id="copyStatus" class="sub" role="status" style="margin-top:14px"></p>`) }
async function copy(){let ok=false;try{await navigator.clipboard.writeText(link());ok=true}catch{let i=$('#link');i.focus();i.select();try{ok=document.execCommand('copy')}catch{}}if($('#copyStatus'))$('#copyStatus').textContent=ok?'Link kopiert. Du kannst ihn jetzt verschicken.':'Markiere den Link und kopiere ihn über das Menü deines Geräts.'}
function options(k,values,labels){return `<div class="options" role="group" aria-labelledby="${k}Label">${values.map((v,i)=>`<button class="opt" data-a="option" data-key="${k}" data-v="${v}" aria-pressed="${cfg[k]===v}">${labels?labels[i]:v}</button>`).join('')}</div>`}
function switcher(k,title,sub){return `<button class="switchrow" data-a="${k}" role="switch" aria-checked="${cfg[k]}"><span>${title}<small>${sub}</small></span><i class="switch"></i></button>`}
function names(){return Array.from({length:cfg.players},(_,i)=>`<label class="name">${av(i)}<input data-name="${i}" maxlength="18" autocomplete="off" aria-label="Name für Spieler ${i+1}" placeholder="Spieler ${i+1}" value="${esc(cfg.names[i])}"></label>`).join('')}
function pool(){const source=selected.has('mix')?decks:[...decks,own].filter(d=>selected.has(d.id));const map=new Map();for(const d of source)for(const word of d.words)if(!map.has(keyOf(word)))map.set(keyOf(word),{word,id:d.id,title:d.title});return [...map.values()]}
function setup(){toast('');let cards=pool(),cats=tiles.filter(d=>selected.has(d.id)).map(d=>d.title).join(', ');
 dialog('Spiel einstellen',`<p class="sub">${cats} · ${count(cards.length)}</p>
 <div id="playersLabel" class="field">Wie viele spielen mit?</div>${options('players',[2,3,4,5,6])}<div class="names">${names()}</div><p class="sub">Ihr könnt die Namen frei lassen.</p>
 <div id="secondsLabel" class="field">Zeit pro Person in Sekunden</div>${options('seconds',[30,45,60,90,120,0],[30,45,60,90,120,'Ohne'])}
 <div id="roundsLabel" class="field">Runden</div>${options('rounds',[1,2,3,4,5])}<p class="sub" style="margin-top:9px">Pro Runde ist jede Person einmal dran.</p>
 <div id="modeLabel" class="field">Wie gebt ihr Hinweise?</div>${options('mode',Object.keys(modes),Object.values(modes).map(m=>m[0]))}<p id="modeHint" class="sub" style="margin-top:9px">${modes[cfg.mode][1]}</p>
 ${switcher('tilt','Mit Kippen spielen','Wenn dein Handy danach fragt, erlaube den Bewegungssensor. Die Tasten funktionieren immer.')}
 ${switcher('sound','Spieltöne','Signale für Countdown, Treffer und Zeitende.')}
 ${cards.length<15?'<p class="callout">Bei wenigen Begriffen mischen wir neu, sobald alle einmal dran waren.</p>':''}`,button('new','Los geht’s','btn full','play'));
}
function updateOption(b){let k=b.dataset.key;cfg[k]=k==='mode'?b.dataset.v:Number(b.dataset.v);b.parentElement.querySelectorAll('button').forEach(e=>e.setAttribute('aria-pressed',e===b));if(k==='players')$('.names').innerHTML=names();if(k==='mode')$('#modeHint').textContent=modes[cfg.mode][1];syncDock()}
function syncDock(){if(page!=='home')return;let s=$('.config').querySelectorAll('span');s[0].childNodes[1].nodeValue=cfg.players+' Spieler ';s[1].childNodes[1].nodeValue=timeLabel()+' ';s[2].childNodes[1].nodeValue=cfg.rounds+(cfg.rounds===1?' Runde ':' Runden ')}
function toggle(k){cfg[k]=!cfg[k];save(k,cfg[k]);document.querySelectorAll(`[data-a="${k}"]`).forEach(b=>{if(b.getAttribute('role')==='switch')b.setAttribute('aria-checked',cfg[k]);else if(k==='sound')b.outerHTML=soundBtn()});if(k==='sound'&&cfg.sound){unlockAudio();tone([570,760])}}
function unlockAudio(){if(!cfg.sound)return;try{audio??=new (window.AudioContext||window.webkitAudioContext)();if(audio.state==='suspended')audio.resume().catch(()=>{})}catch{}}
function tone(notes,ms=95){if(!cfg.sound||!audio)return;try{notes.forEach((f,i)=>{const a=audio.createOscillator(),g=audio.createGain(),t=audio.currentTime+i*ms/1000;a.frequency.value=f;a.type='sine';g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(.13,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+ms/1000+.035);a.connect(g).connect(audio.destination);a.start(t);a.stop(t+ms/1000+.05)})}catch{}}
