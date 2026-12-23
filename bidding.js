'use strict';

window.KopfBidding = (() => {
  const duration = 30000;
  let match = null;
  let timer = null;
  let deadline = 0;

  const title = () => T('Wer bietet mehr?', 'Kim daha fazla sayar?', 'Who bids higher?');
  const nextSeat = index => (index + 1) % match.names.length;
  const topic = () => match.topics[match.order[match.round % match.order.length]];
  const choice = (action, text, style = 'btn', disabled = false, label = '') =>
    `<button class="${style}" data-bid="${action}" ${label ? `aria-label="${esc(label)}"` : ''} ${disabled ? 'disabled' : ''}>${text}</button>`;
  const person = index => `<span class="bid-person">${av(index)}<strong>${esc(match.names[index])}</strong></span>`;
  const left = () => timer === null ? match.left : Math.max(0, Math.min(duration, deadline - performance.now()));
  function stopTimer() {
    clearInterval(timer);
    timer = null;
  }
  function stop() {
    stopTimer();
    match = null;
  }
  function help() {
    dialog(title(), `<p>${T('Ihr bietet reihum, wie viele verschiedene Begriffe zum angezeigten Thema ihr in 30 Sekunden nennen könnt. Jedes Gebot muss höher sein als das letzte.', 'Ekrandaki konuyla ilgili 30 saniyede kaç farklı kelime sayabileceğinizi sırayla söyleyin. Her teklif öncekinden yüksek olmalı.', 'Take turns bidding how many different things you can name on the topic in 30 seconds. Each bid must beat the last one.')}</p>
      <p>${T('Wer „Beweis es!“ ruft, fordert die Person mit dem letzten Gebot heraus. Zählt jede passende Antwort einmal. Erreicht sie ihr Gebot, bekommt sie einen Punkt. Sonst punktet die Person, die sie herausgefordert hat.', '“Kanıtla!” diyen kişi son teklifi verene meydan okur. Uygun her cevabı bir kez sayın. Hedefe ulaşan bir puan kazanır. Hedefe ulaşamazsa puanı meydan okuyan alır.', 'Call “Prove it!” to challenge the last bidder. Count each valid answer once. If the bidder reaches the target, they score one point. Otherwise the challenger scores.')}</p>`, button('close', T('Verstanden','Anladım','Got it'), 'btn full'));
  }
  function newRound() {
    Object.assign(match, {phase:'auction', active:match.round % match.names.length, bidder:null, challenger:null,
      bid:0, draft:1, answers:0, left:duration});
    render();
  }
  function start(names, topics, {rounds = 1} = {}) {
    stop();
    if (!Array.isArray(topics) || !topics.length || names.length < 2) return;
    const order = Array.from(topics.keys());
    for (let i = order.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [order[i], order[j]] = [order[j], order[i]];
    }
    match = {names:names.slice(), topics:topics.slice(), order, rounds, round:0, scores:names.map(() => 0)};
    newRound();
  }
  function stepper(key, value, label, min, max) {
    return `<div class="bid-stepper" role="group" aria-label="${label}">
      ${choice(key+'Down', '−', 'bid-adjust', value <= min,T('Weniger','Azalt','Decrease'))}
      <strong id="bid-value" aria-live="polite">${value}</strong>
      ${choice(key+'Up', '+', 'bid-adjust', value >= max,T('Mehr','Artır','Increase'))}</div>`;
  }
  function auction() {
    return `<p class="bid-caption">${T('Am Zug','Sıradaki','Up next')}</p>${person(match.active)}
      <p>${match.bid ? T('Letztes Gebot','Son teklif','Last bid')+' · '+esc(match.names[match.bidder])+' · <b>'+match.bid+'</b>' : T('Wie viele passende Begriffe schaffst du in 30 Sekunden?', '30 saniyede konuyla ilgili kaç kelime sayabilirsin?', 'How many different things can you name in 30 seconds?')}</p>
      ${match.bid < 99 ? stepper('bid',match.draft,T('Dein Gebot','Teklifin','Your bid'),match.bid+1,99)+choice('offer',T(match.draft+' bieten',match.draft+' teklif et','Bid '+match.draft, 'Apuesta: '+match.draft, 'Enchère : '+match.draft)) : ''}
      ${match.bid ? choice('challenge',T('Beweis es!','Kanıtla!','Prove it!'),'btn secondary') : ''}`;
  }
  function proof() {
    const s = match, running = s.phase === 'clock', review = s.phase === 'review', ready = s.phase === 'ready';
    return `<p class="bid-caption">${T('Das Gebot','Teklif','The bid')} · ${s.bid}</p>${person(s.bidder)}
      <h2>${ready ? T('Bereit für den Beweis?', 'Kanıtlamaya hazır mısın?', 'Ready to prove it?') : review ? T('Wie viele haben gezählt?', 'Kaç cevap geçerli?', 'How many counted?') : s.phase === 'paused' ? T('Timer pausiert','Süre duraklatıldı','Timer paused') : T('Begriffe nennen!','Kelimeleri say!','Start naming!')}</h2>
      ${ready ? `<p>${T('Gebt das Handy an jemanden, der mitzählt. Tippt für jeden neuen passenden Begriff auf +.', 'Telefonu sayacak kişiye verin. Konuya uyan her yeni kelimede + düğmesine dokunun.', 'Hand the phone to someone who can keep count. Tap + for each new answer that fits the topic.')}</p>${choice('clock',T('30 Sekunden starten','30 saniyeyi başlat','Start 30 seconds'))}` :
        (review ? `<p>${T('Korrigiert bei Bedarf gemeinsam die Anzahl. Jede Antwort zählt nur einmal.', 'Gerekirse sayıyı birlikte düzeltin. Her cevap yalnızca bir kez sayılır.', 'Adjust the count together if needed. Each answer counts once.')}</p>` : `<div class="bid-clock" role="timer"><span id="bid-time">${Math.ceil(left()/1000)}</span> s</div>`) +
        stepper('answer',s.answers,T('Gültige Antworten','Geçerli cevaplar','Valid answers'),0,999) +
        (review ? choice('award',T('Punkt vergeben','Puanı ver','Award point')) :
          running ? choice('finish',T('Antworten beenden','Cevapları bitir','Finish answers'),'btn secondary') :
          choice('clock',T('Zeit fortsetzen','Süreye devam et','Resume timer')))}`;
  }
  function standings() {
    return `<ol class="bid-ranking">${match.names.map((name,i)=>i).sort((a,b)=>match.scores[b]-match.scores[a]).map(i=>
      `<li>${person(i)}<b>${match.scores[i]}</b></li>`).join('')}</ol>`;
  }
  function result() {
    const winner = match.answers >= match.bid ? match.bidder : match.challenger;
    return `<p class="bid-caption">${match.answers} / ${match.bid} · ${match.answers >= match.bid ? T('Gebot geschafft','Hedefe ulaşıldı','Bid met') : T('Gebot verfehlt','Hedef tutmadı','Bid missed')}</p>
      ${person(winner)}<h2>+1 ${T('Punkt','puan','point')}</h2>${standings()}
      ${choice('next', match.round + 1 < match.rounds ? T('Nächstes Thema','Sonraki konu','Next topic') : T('Endstand','Sonuçlar','Final scores'))}`;
  }
  function render() {
    const final = match.phase === 'final';
    const winners = match.names.filter((_,i)=>match.scores[i] === Math.max(...match.scores));
    let body;
    if (final) body = `<p class="bid-caption">${winners.length>1 ? T('Gleichstand','Berabere','Tie') : T('Gewonnen','Kazanan','Winner')}</p>
      <h2>${winners.map(esc).join(' · ')}</h2>${standings()}${choice('again',T('Revanche','Rövanş','Play again'))}${choice('home',T('Zur Spielauswahl','Oyun seçimine dön','Choose another game'),'btn secondary')}`;
    else if (match.phase === 'auction') body = auction();
    else if (match.phase === 'result') body = result();
    else body = proof();
    show(`<main class="bid-stage"><header><b>🔔 ${title()}</b>${choice('exit',T('Menü','Menü','Menu'),'bid-menu')}</header>
      <section class="bid-card"><p class="bid-round">${final ? T('Endstand','Sonuçlar','Final scores') :
        T('Runde','Tur','Round','Ronda','Manche')+' '+(match.round+1)+' / '+match.rounds}</p>
        <h1>${final ? title() : esc(topic())}</h1>${body}</section></main>`, final ? 'bidding-final' : 'bidding');
  }
  function pauseClock() {
    if (match?.phase !== 'clock') return;
    match.left = left(); stopTimer();
    match.phase = match.left > 0 ? 'paused' : 'review'; render();
  }
  function endClock() {
    stopTimer(); match.left = 0; match.phase = 'review'; tone([640,400]); render();
  }
  function runClock() {
    deadline = performance.now() + match.left;
    match.phase = 'clock';
    timer = setInterval(()=>{
      if (!left()) return endClock();
      const el = $('#bid-time'); if(el) el.textContent = Math.ceil(left()/1000);
    },125);
    render();
  }
  function adjust(key, delta) {
    const field = key === 'bid' ? 'draft' : 'answers';
    const min = key === 'bid' ? match.bid+1 : 0, max = key === 'bid' ? 99 : 999;
    match[field] = Math.max(min, Math.min(max, match[field]+delta));
    $('#bid-value').textContent = match[field];
    for (const [direction,limit] of [['Down',min],['Up',max]]) {
      const el = document.querySelector('[data-bid="'+key+direction+'"]'); if (el) el.disabled = match[field] === limit;
    }
    const offer = document.querySelector('[data-bid="offer"]');
    if(offer) offer.textContent = T(match.draft+' bieten',match.draft+' teklif et','Bid '+match.draft, 'Apuesta: '+match.draft, 'Enchère : '+match.draft);
    window.KopfSession?.checkpoint();
  }
  document.addEventListener('click', e=>{
    const b = e.target.closest('[data-bid]'); if(!b || b.disabled || !match)return;
    const a = b.dataset.bid, p = match.phase;
    if (a === 'home') {close();stop();window.KopfSession?.clear();home();return;}
    if (a === 'exit') {
      if (p === 'final') { stop(); home(); return; }
      pauseClock();
      dialog(title(),`<p>${T('Die Partie unterbrechen und später weiterspielen?', 'Oyuna ara verip daha sonra devam etmek ister misiniz?', 'Leave this game and continue later?')}</p>`,
        button('close',T('Weiterspielen','Oyunda kal','Keep playing'),'btn secondary')+choice('leave',T('Speichern & zur Auswahl','Kaydet ve çık','Save and leave'))); return;
    }
    if (a === 'leave') {window.KopfSession?.checkpoint(); close(); stop(); home(); return;}
    if (a === 'again' && p === 'final') {start(match.names,match.topics,{rounds:match.rounds}); return;}
    if (p === 'auction') {
      if (a === 'bidUp' || a === 'bidDown') return adjust('bid',a==='bidUp'?1:-1);
      if (a === 'offer' && match.draft > match.bid && match.draft <= 99) {
        match.bid = match.draft; match.bidder = match.active; match.active = nextSeat(match.active);
        match.draft = Math.min(99,match.bid+1); render();
      } else if (a === 'challenge' && match.bid) {match.challenger = match.active; match.phase = 'ready'; render();}
    } else if (a === 'clock' && ['ready','paused'].includes(p)) runClock();
    else if (['answerUp','answerDown'].includes(a) && ['clock','review','paused'].includes(p)) {
      if (p==='clock' && left()<=0) return endClock();
      adjust('answer',a==='answerUp'?1:-1);
    } else if (a === 'finish' && p === 'clock') endClock();
    else if (a === 'award' && p === 'review') {
      match.scores[match.answers>=match.bid?match.bidder:match.challenger]++;
      match.phase='result'; render();
    } else if (a === 'next' && p === 'result') {
      if (match.round+1 < match.rounds) {match.round++;newRound();} else {match.phase='final';render();}
    }
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseClock();});
  window.addEventListener('pagehide',pauseClock);
  function snapshot() {
    if (!match || match.phase==='final') return null;
    return {...match, phase:match.phase==='clock'?'paused':match.phase,left:left()};
  }
  function restore(s) {
    const within=(v,min,max)=>Number.isInteger(v)&&v>=min&&v<=max;
    if (!s || !Array.isArray(s.names)||!within(s.names.length,2,12)||!s.names.every(n=>typeof n==='string')||
      !Array.isArray(s.scores)||s.scores.length!==s.names.length||!s.scores.every(n=>within(n,0,5))||
      !Array.isArray(s.topics)||!s.topics.length||!s.topics.every(t=>typeof t==='string'&&t.trim())||
      !Array.isArray(s.order)||s.order.length!==s.topics.length||!s.order.every(i=>within(i,0,s.topics.length-1))||
      !within(s.rounds,1,5)||!within(s.round,0,s.rounds-1)||!within(s.active,0,s.names.length-1)||
      !['auction','ready','paused','review','result'].includes(s.phase)||!within(s.bid,0,99)||!within(s.draft,1,99)||!within(s.answers,0,999)||
      !Number.isFinite(s.left)||s.left<0||s.left>duration) return false;
    const seat = i=>within(i,0,s.names.length-1);
    if ((s.bid>0&&!seat(s.bidder))||(s.phase!=='auction'&&(!s.bid||!seat(s.challenger)||s.bidder===s.challenger))) return false;
    stop();match={...s}; if (match.phase==='paused'&&!match.left) match.phase='review';render();return true;
  }
  return {start, stop, help, snapshot, restore};
})();
