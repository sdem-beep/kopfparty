'use strict';

window.KopfKoffer = (() => {
  let match = null;
  let checkingOrder = false;
  let showingChoices = false;

  const title = () => T('Koffer-Chaos', 'Bavul Karmaşası', 'Suitcase Chaos');
  const labelRound = n => T('Runde ' + n, n + '. tur', 'Round ' + n, 'Ronda '+n, 'Manche '+n);
  const pts = n => T(n + (n === 1 ? ' Punkt' : ' Punkte'), n + ' puan', n + (n === 1 ? ' point' : ' points'), n+(n===1?' punto':' puntos'), n+(n===1?' point':' points'));
  const wordKey = word => word.normalize('NFC').trim().toLocaleLowerCase(lang);
  const sample = (ids, count) => shuffled(ids).slice(0, count);
  const copy = value => JSON.parse(JSON.stringify(value));
  const optionsButton = (key, label, style = '') =>
    `<button type="button" class="btn full ${style}" data-koffer="${key}">${esc(label)}</button>`;

  function start(names, cards, settings = {}) {
    if (!Array.isArray(names) || names.length < 2 || names.length > 12 || !Array.isArray(cards)) return false;
    const words = new Map();
    for (const card of cards) {
      const word = typeof card?.word === 'string' ? card.word.normalize('NFC').trim() : '';
      if (word && !words.has(wordKey(word))) words.set(wordKey(word), word);
    }
    if (!words.size) return false;
    const rounds = Number(settings.rounds);
    match = {
      version: 1, names: names.map((value, i) => String(value ?? '').trim() || playerName(i)),
      teamMode: Boolean(settings.teamMode), rounds: Number.isInteger(rounds) && rounds >= 1 && rounds <= 5 ? rounds : 1,
      words: [...words.values()], seeds: [], history: [], turn: 0, phase: 'seed', verdict: null, choices: []
    };
    close();
    newSuitcase();
    return true;
  }

  function roundIndex() { return Math.floor(match.turn / match.names.length); }
  function owner(turn) {
    // Let another person start each round, so the longest list changes hands.
    return (turn % match.names.length + Math.floor(turn / match.names.length)) % match.names.length;
  }
  function order(round = roundIndex()) {
    const start = round * match.names.length;
    return [match.seeds[round], ...match.history.slice(start, start + match.names.length)
      .map(entry => entry.word).filter(word => word !== null)];
  }
  function available(packed) {
    const used = new Set(packed);
    return match.words.map((_, i) => i).filter(i => !used.has(i));
  }
  function newSuitcase() {
    const unused = available(match.seeds);
    const candidates = unused.length ? unused : available([]);
    match.seeds.push(sample(candidates, 1)[0]);
    match.verdict = null;
    match.choices = [];
    go('seed');
  }

  function help() {
    dialog(title(), `<div class="steps kpcase-rules">
      <p>${T('Merkt euch das erste Wort. Gebt das Handy weiter. Wer dran ist, sagt alle gepackten Wörter in der richtigen Reihenfolge.', 'İlk kelimeyi aklınızda tutun. Telefonu elden ele verin. Sırası gelen kişi bavuldaki bütün kelimeleri sırayla söyler.', 'Remember the first word and pass the phone. On your turn, say every packed word in order.')}</p>
      <p>${T('Die Gruppe wertet die Antwort. Eine vollständige, richtige Reihenfolge gibt einen Punkt. Danach packt ihr einen weiteren Begriff aus euren gewählten Themen ein.', 'Cevabı grup değerlendirir. Tüm kelimeleri doğru sırayla söylemek bir puan kazandırır. Ardından seçtiğiniz konulardan bir kelime daha bavula girer.', 'The group checks the answer. Recall the whole list in order for one point, then add a word from your chosen topics.')}</p>
      <p>${T('In jeder Runde sind alle einmal dran. Dann beginnt ein neuer Koffer. Die meisten Punkte gewinnen.', 'Her turda herkes bir kez oynar. Sonraki turda yeni bir bavul açılır. En çok puanı alan kazanır.', 'Everyone takes one turn per round. Each round starts a fresh suitcase. The highest score wins.')}</p>
      </div>`, button('close', T('Verstanden','Anladım','Got it'), 'btn full'));
  }

  function go(phase) {
    checkingOrder = false;
    showingChoices = false;
    match.phase = phase;
    render();
  }
  function sequence(round) {
    return `<ol class="kpcase-list">${order(round).map(id => `<li>${esc(match.words[id])}</li>`).join('')}</ol>`;
  }
  function badge(index) {
    return `<div class="kpcase-person">${av(index)}<strong>${esc(match.names[index])}</strong></div>`;
  }
  function hero(mark, heading, body) {
    return `<div class="kpcase-icon" aria-hidden="true">${mark}</div><h1>${heading}</h1><p>${body}</p>`;
  }
  function actionArea(content) { return '<div class="kpcase-actions">' + content + '</div>'; }
  function seedView() {
    return hero('🧳', T('Das erste Wort','İlk kelime','The first word'),
      T('Schaut alle aufs Handy und merkt euch, was schon im Koffer liegt.', 'Hepiniz ekrana bakın ve bavulun içindeki ilk kelimeyi aklınızda tutun.', 'Everyone look at the phone and remember the first thing in the suitcase.')) +
      `<div class="kpcase-word">${esc(match.words[match.seeds[roundIndex()]])}</div>` +
      actionArea(optionsButton('close-case', T('Koffer schließen','Bavulu kapat','Close the suitcase')));
  }
  function handView() {
    return hero('🧳', T('Handy weitergeben','Telefonu verin','Pass the phone'),
      match.teamMode ? T('Jetzt ist dieses Team dran.', 'Şimdi sıra bu takımda.', 'This team goes next.') : T('Jetzt ist diese Person dran.', 'Şimdi sıra bu oyuncuda.', 'This player goes next.')) +
      badge(owner(match.turn)) + actionArea(optionsButton('ready', T('Ich bin bereit','Hazırım','I’m ready')));
  }
  function recallView() {
    return badge(owner(match.turn)) + hero('💭', T('Was ist im Koffer?', 'Bavulda ne var?', 'What’s in the suitcase?'),
      T('Sag alle Wörter laut in der Reihenfolge, in der ihr sie eingepackt habt. Wenn du hängen bleibst, darfst du passen.', 'Bavula koyduğunuz kelimeleri sırayla yüksek sesle söyle. Takılırsan pas diyebilirsin.', 'Say every word aloud in the order it was packed. You can pass if you get stuck.')) +
      actionArea(optionsButton('answered', T('Antwort gegeben', 'Cevabımı verdim', 'I’ve answered')) +
        optionsButton('pass', T('Ich passe', 'Pas', 'Pass'), 'secondary'));
  }
  function judgeView() {
    return badge(owner(match.turn)) + `<h1>${T('Reihenfolge richtig?', 'Sıra doğru mu?', 'Was the order right?')}</h1>
      <p>${T('Die Gruppe entscheidet. Bei Unsicherheit könnt ihr die Liste aufdecken.', 'Grup karar verir. Emin değilseniz listeye bakabilirsiniz.', 'Let the group decide. You can reveal the list to check.')}</p>
      <button class="kpcase-check" type="button" data-koffer="check" aria-expanded="${checkingOrder}" aria-controls="kpcase-order">${checkingOrder ? T('Liste verdecken', 'Listeyi gizle', 'Hide list') : T('Reihenfolge prüfen', 'Sırayı kontrol et', 'Check the order')}</button>
      <div id="kpcase-order">${checkingOrder ? sequence(roundIndex()) : ''}</div>` +
      actionArea(optionsButton('correct', T('Richtig · +1 Punkt','Doğru · +1 puan','Correct · +1 point')) +
        optionsButton('incorrect', T('Fehler · 0 Punkte','Hatalı · 0 puan','Incorrect · 0 points'), 'secondary'));
  }
  function chooseView() {
    const labels = showingChoices ? match.choices.map(id =>
      `<button type="button" class="kpcase-option" data-koffer="pack" data-word="${id}">${esc(match.words[id])}</button>`).join('') :
      optionsButton('show-choices', T('Wörter aufdecken', 'Kelimeleri göster', 'Show words'));
    return badge(owner(match.turn)) + hero('🧳', T('Was packst du ein?', 'Bavula ne koyacaksın?', 'What will you pack?'),
      T('Wähle ein Wort und füge es am Ende der Reihe hinzu.', 'Bir kelime seçip listenin sonuna ekle.', 'Choose a word to add to the end of the list.')) + actionArea(labels);
  }
  function packedView() {
    const last = match.history[match.turn];
    const word = last.word === null ? '' : match.words[last.word];
    const heading = word ? T('Neu im Koffer', 'Bavula eklendi', 'Just packed') : T('Der Koffer ist voll', 'Bavul dolu', 'The suitcase is full');
    return badge(owner(match.turn)) + `<div class="kpcase-result">${last.ok ? '+' + pts(1) : pts(0)}</div>
      <h1>${heading}</h1>` +
      (word ? `<div class="kpcase-word">${esc(word)}</div><p>${T('Sag das neue Wort laut, damit alle es sich merken können.', 'Herkesin hatırlayabilmesi için yeni kelimeyi yüksek sesle söyle.', 'Say the new word aloud so everyone can remember it.')}</p>` :
       `<p>${T('Alle Wörter eurer Auswahl sind bereits eingepackt. Die Reihenfolge gilt weiter.', 'Seçtiğiniz bütün kelimeler bavulda. Aynı sırayla devam edin.', 'You’ve packed every word in your selection. Keep the same order.')}</p>`) +
      actionArea(optionsButton('next', match.turn + 1 === match.names.length * match.rounds ? T('Zur Auswertung','Sonuçları gör','See final scores') : T('Weiter','Devam','Continue')));
  }
  function finalView() {
    const scores = match.names.map((name, i) => ({name, i, score: 0}));
    match.history.forEach((entry, i) => {if (entry.ok) scores[owner(i)].score++;});
    scores.sort((a,b) => b.score - a.score);
    const winners = scores.filter(row => row.score === scores[0].score);
    const lead = winners.length === 1 ?
      T(esc(winners[0].name) + ' gewinnt!', esc(winners[0].name) + ' kazandı!', esc(winners[0].name) + ' wins!', '¡Gana '+esc(winners[0].name)+'!', esc(winners[0].name)+' gagne !') :
      T('Gleichstand!', 'Berabere!', 'It’s a tie!');
    return `<div class="kpcase-icon" aria-hidden="true">🏆</div><h1>${lead}</h1><div class="kpcase-ranking">${scores.map(row =>
      `<div>${av(row.i)}<strong>${esc(row.name)}</strong><span>${pts(row.score)}</span></div>`).join('')}</div>
      <details class="kpcase-recap"><summary>${T('Eure Koffer','Bavullarınız','Your suitcases')}</summary>
      ${match.seeds.map((_,i) => `<h2>${labelRound(i+1)}</h2>${sequence(i)}`).join('')}</details>` +
      actionArea(optionsButton('again', T('Revanche','Yeniden oyna','Play again')) + optionsButton('home', T('Zur Spielauswahl','Oyun seçimine dön','Choose another game'), 'secondary'));
  }
  const views = {seed:seedView, hand:handView, recall:recallView, judge:judgeView, choose:chooseView, packed:packedView, final:finalView};
  function render() {
    const end = match.phase === 'final';
    const progress = end ? title() : title() + ' · ' + labelRound(roundIndex() + 1) + ' / ' + match.rounds;
    const quitLabel = T('Partie verlassen','Oyundan çık','Leave game');
    show(`<main class="stage kpcase" data-koffer-phase="${match.phase}"><section class="panel kpcase-panel">
      <header class="panel-top"><span class="eyebrow">${progress}</span>${end ? '' : `<button type="button" class="round close" data-koffer="quit" aria-label="${quitLabel}">${ic('x')}</button>`}</header>
      ${views[match.phase]()}</section></main>`, end ? 'koffer-final' : 'koffer');
  }

  function grade(correct) {
    match.verdict = correct;
    match.choices = sample(available(order()), 3);
    if (match.choices.length) go('choose');
    else pack(null);
  }
  function pack(id) {
    match.history.push({ok:match.verdict, word:id});
    match.verdict = null;
    match.choices = [];
    go('packed');
  }
  function next() {
    match.turn++;
    if (match.turn === match.rounds * match.names.length) {
      window.KopfSession?.clear();
      go('final');
    } else if (match.turn % match.names.length === 0) newSuitcase();
    else go('hand');
  }
  function leave() {
    stop();
    close();
    window.KopfSession?.clear();
    home();
  }
  function quit() {
    dialog(T('Koffer-Chaos verlassen?', 'Bavul Karmaşası kapatılsın mı?', 'Leave Suitcase Chaos?'),
      `<p>${T('Beim Verlassen endet diese Partie.', 'Çıkarsanız bu oyun sona erer.', 'Leaving ends this game.')}</p>`,
      actionArea(optionsButton('keep', T('Weiterspielen','Oyuna devam','Keep playing')) +
        optionsButton('leave', T('Partie beenden','Oyunu bitir','End game'), 'secondary')));
  }

  document.addEventListener('click', event => {
    const b = event.target.closest('button[data-koffer]');
    if (!b || !match || event.detail > 1 || !['koffer','koffer-final'].includes(page)) return;
    const action = b.dataset.koffer, phase = match.phase;
    if (modal.open) {
      if (!modal.contains(b)) return;
      if (action === 'keep') close();
      if (action === 'leave') leave();
      return;
    }
    if (action === 'quit' && phase !== 'final') return quit();
    if (action === 'close-case' && phase === 'seed') return go('hand');
    if (action === 'ready' && phase === 'hand') return go('recall');
    if (action === 'answered' && phase === 'recall') return go('judge');
    if (action === 'pass' && phase === 'recall') return grade(false);
    if (phase === 'judge') {
      if (action === 'check') {checkingOrder = !checkingOrder; render();return;}
      if (action === 'correct' || action === 'incorrect') return grade(action === 'correct');
    }
    if (phase === 'choose') {
      if (action === 'show-choices') {showingChoices = true;render();return;}
      const id = Number(b.dataset.word);
      if (action === 'pack' && showingChoices && match.choices.includes(id)) return pack(id);
    }
    if (action === 'next' && phase === 'packed') return next();
    if (phase === 'final' && action === 'home') return leave();
    if (phase === 'final' && action === 'again') return start(match.names, match.words.map(word => ({word})), match);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden && match && page === 'koffer' && (checkingOrder || showingChoices)) {
      checkingOrder = false;showingChoices = false;render();
    }
  });

  function stop() { match = null;checkingOrder = false;showingChoices = false; }
  function snapshot() { return match && match.phase !== 'final' ? copy(match) : null; }
  function restore(saved) {
    if (!saved || saved.version !== 1 || !Array.isArray(saved.names) || saved.names.length < 2 || saved.names.length > 12 ||
      !saved.names.every(n => typeof n === 'string') || !Number.isInteger(saved.rounds) || saved.rounds < 1 || saved.rounds > 5 ||
      !Array.isArray(saved.words) || !saved.words.length || !saved.words.every(w => typeof w === 'string' && w.trim()) ||
      !Number.isInteger(saved.turn) || saved.turn < 0 || saved.turn >= saved.names.length * saved.rounds ||
      !Object.hasOwn(views,saved.phase) || saved.phase === 'final') return false;
    const valid = id => Number.isInteger(id) && id >= 0 && id < saved.words.length;
    const round = Math.floor(saved.turn / saved.names.length);
    if (!Array.isArray(saved.seeds) || saved.seeds.length !== round + 1 || !saved.seeds.every(valid) ||
        !Array.isArray(saved.history) || saved.history.length !== saved.turn + (saved.phase === 'packed' ? 1 : 0) ||
        !saved.history.every(h => h && typeof h.ok === 'boolean' && (h.word === null || valid(h.word))) ||
        !Array.isArray(saved.choices) || saved.choices.length > 3 || !saved.choices.every(valid) ||
        new Set(saved.choices).size !== saved.choices.length) return false;
    if (saved.phase === 'choose' ? (typeof saved.verdict !== 'boolean' || !saved.choices.length) :
      (saved.verdict !== null || saved.choices.length !== 0)) return false;
    const lastRoundUsed = new Set();
    for (let r=0; r<=round; r++) {
      lastRoundUsed.clear();lastRoundUsed.add(saved.seeds[r]);
      const start = r*saved.names.length;
      for (const item of saved.history.slice(start,start+saved.names.length)) {
        if (item.word === null) {if (lastRoundUsed.size !== saved.words.length) return false;}
        else if (lastRoundUsed.has(item.word)) return false;
        else lastRoundUsed.add(item.word);
      }
    }
    if (saved.choices.some(id => lastRoundUsed.has(id))) return false;
    match = copy(saved);checkingOrder = false;showingChoices = false;render();return true;
  }
  return {start, stop, help, snapshot, restore};
})();
