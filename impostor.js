'use strict';

// Keep cards and individual ballots in memory on the device being passed around.
const KopfpartyImpostor = (() => {
  let match = null;
  let roundState = null;

  function start(names, cards) {
    if (!Array.isArray(names) || names.length < 2 || names.length > 12) {
      toast(T('Wählt 2 bis 12 Personen.', '2 ile 12 arasında oyuncu seçin.', 'Choose 2 to 12 players.'));
      return false;
    }
    const available = Array.isArray(cards) ? cards.filter(card => typeof card?.word === 'string' && card.word.trim()) : [];
    if (!available.length) {
      toast(T('Wählt mindestens einen spielbaren Begriff.', 'En az bir oynanabilir kelime seçin.', 'Choose at least one playable word.'));
      return false;
    }

    const labels = names.map((value, i) => String(value ?? '').trim() || playerName(i));
    const repeated = new Set(labels.map(keyOf).filter((value, i, all) => all.indexOf(value) !== i));
    match = {
      names: labels.map((value, i) => repeated.has(keyOf(value)) ? value + ' (' + (i + 1) + ')' : value),
      cards: available.slice(),
      bag: [],
      number: 0,
      lastWord: null
    };
    close();
    stopClock();
    sleep();
    nextRound();
    return true;
  }

  function nextRound() {
    if (!match.bag.length) {
      match.bag = shuffled(match.cards);
      // Avoid drawing the previous round's word at the boundary of two bags.
      if (match.bag.length > 1 && keyOf(match.bag.at(-1).word) === match.lastWord) {
        const other = match.bag.findIndex(card => keyOf(card.word) !== match.lastWord);
        if (other >= 0) {
          const end = match.bag.length - 1;
          [match.bag[other], match.bag[end]] = [match.bag[end], match.bag[other]];
        }
      }
    }
    const card = match.bag.pop();
    match.lastWord = keyOf(card.word);
    match.number += 1;
    const allPlayers = match.names.map((_, i) => i);
    roundState = {
      card,
      spy: shuffled(allPlayers)[0],
      firstSpeaker: shuffled(allPlayers)[0],
      index: 0,
      phase: 'roleCover',
      candidates: allPlayers,
      votes: Array(match.names.length).fill(0),
      choice: null,
      runoff: false
    };
    passScreen();
  }

  function action(key, label, options = {}) {
    const {secondary = false, disabled = false, icon = ''} = options;
    return `<button type="button" class="btn full${secondary ? ' secondary' : ''}" data-imp="${key}" ${disabled ? 'disabled' : ''}>${icon ? ic(icon) : ''}${esc(label)}</button>`;
  }

  function playerAt(index) {
    return esc(match.names[index]);
  }

  function nameLine() {
    const index = roundState.index;
    return `<span class="imp-owner">${av(index)} ${playerAt(index)}</span>`;
  }

  function shell(content) {
    const leaveLabel = T('Runde verlassen', 'Turdan çık', 'Leave round');
    const caption = match.names.length === 2 ? T('Impostor-Duell', 'Köstebek Düellosu', 'Impostor Duo') : T('Impostor', 'Köstebek', 'Impostor');
    show(`<main class="stage imp-stage"><section class="panel imp-panel">
      <header class="panel-top"><span class="eyebrow">${caption} · ${labelRound(match.number)}</span>
        <button type="button" data-imp="askLeave" class="round close" aria-label="${leaveLabel}">${ic('x')}</button>
      </header>${content}</section></main>`, 'impostor');
    const heading = app.querySelector('h1');
    if (heading) {
      heading.tabIndex = -1;
      heading.focus({preventScroll: true});
    }
  }

  function art() {
    return '<div class="imp-cover-art" aria-hidden="true"><span>🎭</span></div>';
  }

  function passScreen() {
    const isVote = roundState.phase === 'voteCover';
    const number = roundState.index + 1 + ' / ' + match.names.length;
    const task = isVote ? T('Geheime Stimme', 'Gizli oy', 'Secret vote') : T('Geheime Rolle', 'Gizli rol', 'Secret role');
    const hint = T('Gib dieser Person das Handy. Alle anderen schauen weg.', 'Telefonu bu kişiye verin. Diğer herkes başka tarafa baksın.', 'Pass the phone to this person. Everyone else looks away.');
    const label = isVote ? T('Ich bin bereit zum Wählen', 'Oyumu kullanmaya hazırım', 'I’m ready to vote') : T('Meine Karte ansehen', 'Kartıma bak', 'View my card');
    shell(`${art()}<div class="imp-step">${task} · ${number}</div><h1>${nameLine()}</h1><p>${hint}</p>
        ${action(isVote ? 'openBallot' : 'revealRole', label, {icon: isVote ? 'check' : 'play'})}`);
  }

  function revealRole() {
    roundState.phase = 'roleOpen';
    const isSpy = roundState.index === roundState.spy;
    const duo = match.names.length === 2;
    const role = isSpy ? T('Du bist der Impostor!', 'Köstebek sensin!', 'You’re the impostor!') : T('Dein geheimes Wort', 'Gizli kelimen', 'Your secret word');
    const category = roundState.card.title ? `<span class="imp-category">${esc(roundState.card.title)}</span>` : '';
    const body = isSpy
      ? T('Du kennst nur die Kategorie. Hör gut zu und gib einen Hinweis, der zu den anderen passt.', 'Sadece kategoriyi biliyorsun. İyi dinle ve diğer ipuçlarına uyacak bir ipucu ver.', 'You only know the category. Listen closely and give a clue that fits the others.')
      : T('Merke dir das Wort. Gib später einen Hinweis, der dich als Mitwisser erkennen lässt.', 'Kelimeyi aklında tut. Sıra sana geldiğinde kelimeyi bildiğini belli eden bir ipucu ver.', 'Remember the word. Later, give a clue that shows the other players you know it.');
    const duoBody = isSpy
      ? T('Hör dir bis zu drei Hinweise an und rate dann das Wort.', 'En fazla üç ipucunu dinle, sonra kelimeyi tahmin et.', 'Listen to up to three clues, then guess the word.')
      : T('Gib der anderen Person später bis zu drei Hinweise auf dieses Wort.', 'Birazdan diğer oyuncuya bu kelime için en fazla üç ipucu ver.', 'Later, give the other player up to three clues to this word.');
    shell(`<h1 class="imp-private-heading">${role}</h1>
      <div class="imp-secret-card">${category}<strong>${isSpy ? '🎭' : esc(roundState.card.word)}</strong></div>
      <p>${duo ? duoBody : body}</p>${action('hideRole', T('Karte verdecken', 'Kartı kapat', 'Hide my card'), {icon: 'check'})}`);
  }

  function hideRole() {
    if (roundState.index + 1 < match.names.length) {
      roundState.index += 1;
      roundState.phase = 'roleCover';
      passScreen();
      return;
    }
    roundState.phase = 'discussion';
    discussion();
  }

  function discussion() {
    const duo = match.names.length === 2;
    const first = playerAt(duo ? 1 - roundState.spy : roundState.firstSpeaker);
    if (duo) {
      const spy = playerAt(roundState.spy);
      shell(`${art()}<h1>${T('Drei Hinweise, ein Versuch', 'Üç ipucu, tek tahmin', 'Three clues, one guess')}</h1>
        <p>${T(`${first} gibt bis zu drei Hinweise. ${spy} hört zu und nennt genau einen Tipp. Erst dann deckt ihr das Wort auf.`, `${first} en fazla üç ipucu verir. ${spy} dinler ve bir tahminde bulunur. Ardından kelimeyi açın.`, `${first} gives up to three clues. ${spy} listens and makes one guess out loud. Then reveal the word.`, `${first} da hasta tres pistas. ${spy} escucha y da una respuesta en voz alta. Después, revelad la palabra.`, `${first} donne jusqu’à trois indices. ${spy} écoute et propose une seule réponse à voix haute. Révélez ensuite le mot.`)}</p>
        ${action('seeDuelWord', T('Tipp abgegeben · Wort zeigen', 'Tahmin yapıldı · Kelimeyi göster', 'Guess made · Show word'))}`);
      return;
    }
    shell(`${art()}<h1>${T('Gebt eure Hinweise', 'İpuçlarınızı verin', 'Give your clues')}</h1>
      <p>${T(`${first} beginnt. Reihum gibt jede Person einen kurzen Hinweis. Das geheime Wort bleibt tabu.`, `İlk ipucunu ${first} verir. Herkes sırayla kısa bir ipucu versin. Gizli kelimeyi söylemeyin.`, `${first} starts. Go around the group and give one short clue each. Keep the secret word out of your clues.`, `${first} empieza. Por turnos, dad una pista breve sin usar la palabra secreta.`, `${first} commence. À tour de rôle, donnez un indice court sans prononcer le mot secret.`)}</p>
      <p>${T('Besprecht, wer geblufft haben könnte. Anschließend stimmt ihr einzeln am Handy ab.', 'Kimin blöf yaptığını tartışın. Sonra herkes sırayla telefondan gizli oyunu kullansın.', 'Discuss who might be bluffing. Then pass the phone and vote in private.')}</p>
      ${action('beginVoting', T('Geheim abstimmen', 'Gizli oylamaya başla', 'Start secret vote'), {icon:'users'})}`);
  }

  function beginVoting() {
    roundState.votes.fill(0);
    roundState.index = 0;
    roundState.choice = null;
    roundState.phase = 'voteCover';
    passScreen();
  }

  function openBallot() {
    roundState.phase = 'ballot';
    const options = roundState.candidates.filter(i => i !== roundState.index).map(i => {
      const chosen = i === roundState.choice;
      return `<button type="button" class="opt imp-option" data-imp="chooseVote" data-player="${i}" aria-pressed="${chosen}">${av(i)}<span>${playerAt(i)}</span></button>`;
    });
    shell(`<div class="imp-step">${nameLine()}</div><h1>${T('Wer ist der Impostor?', 'Sence köstebek kim?', 'Who is the impostor?')}</h1>
      <div class="imp-ballot">${options.join('')}</div>
      ${action('confirmVote', T('Stimme geheim abgeben', 'Gizli oyumu ver', 'Cast secret vote'), {disabled: roundState.choice === null, icon: 'check'})}`);
  }

  function chooseVote(buttonEl) {
    const player = Number(buttonEl.dataset.player);
    if (player === roundState.index || !roundState.candidates.includes(player)) return;
    roundState.choice = player;
    for (const option of app.querySelectorAll('[data-imp="chooseVote"]')) {
      option.setAttribute('aria-pressed', String(option === buttonEl));
    }
    app.querySelector('[data-imp="confirmVote"]').disabled = false;
  }

  function confirmVote() {
    if (roundState.choice === null) return;
    roundState.votes[roundState.choice] += 1;
    roundState.choice = null;
    roundState.index += 1;
    if (roundState.index < match.names.length) {
      roundState.phase = 'voteCover';
      passScreen();
      return;
    }
    const highest = Math.max(...roundState.votes);
    const leaders = roundState.candidates.filter(i => roundState.votes[i] === highest);
    if (leaders.length > 1 && !roundState.runoff) {
      roundState.runoff = true;
      roundState.candidates = leaders;
      roundState.phase = 'runoff';
      shell(`${art()}<h1>${T('Stichwahl!', 'İkinci oylama!', 'Runoff vote!')}</h1>
        <p>${T('Gleich viele Stimmen für', 'Aynı sayıda oy alanlar', 'Tied for the most votes')} <b>${leaders.map(playerAt).join(' · ')}</b></p>
        <p>${T('Beratet euch kurz. Dann stimmen alle noch einmal zwischen diesen Personen ab. Bei erneutem Gleichstand entkommt der Impostor.', 'Kısaca tartışın ve bu oyuncular arasında tekrar oy verin. Yine eşitlik olursa köstebek kazanır.', 'Discuss, then everyone votes again among these players. If it’s another tie, the impostor escapes.')}</p>
        ${action('beginVoting', T('Stichwahl starten', 'Tekrar oy ver', 'Start runoff'), {icon:'users'})}`);
      return;
    }

    roundState.leaders = leaders;
    roundState.phase = 'unmask';
    shell(`${art()}<h1>${T('Alle Stimmen sind drin', 'Oylama bitti', 'The votes are in')}</h1>
       <p>${T('Legt das Handy für alle sichtbar hin und deckt die Rolle auf.', 'Telefonu herkesin görebileceği bir yere koyup rolü açın.', 'Put the phone where everyone can see it and reveal the role.')}</p>
       ${action('seeResult', T('Impostor enttarnen', 'Köstebeği göster', 'Unmask the impostor'), {icon:'play'})}`);
  }

  function showDuelWord() {
    roundState.phase = 'duelWord';
    shell(`<div class="imp-step">${T('Auflösung', 'Cevap', 'The answer')}</div><h1>${esc(roundState.card.word)}</h1>
      <p>${T('Hat der Tipp das Wort getroffen?', 'Tahmin doğru muydu?', 'Did the guess match the word?')}</p>
      <div class="stack">${action('duelHit', T('Ja, erraten!', 'Evet, bildik!', 'Yes, got it!'), {icon:'check'})}${action('duelMiss', T('Daneben', 'Bilemedik', 'Missed it'), {secondary:true})}</div>`);
  }

  function finish(duoSuccess) {
    roundState.phase = 'result';
    const spy = playerAt(roundState.spy);
    const duo = match.names.length === 2;
    let title, detail;
    if (duo) {
      title = duoSuccess ? T('Gemeinsam erraten!', 'Birlikte bildiniz!', 'You got it together!') : T('Diesmal entwischt!', 'Bu kez olmadı!', 'It got away!');
      detail = T(`${spy} hat geraten.`, `Tahmini yapan oyuncu ${spy}.`, `${spy} was the guesser.`, `${spy} tenía que adivinar.`, `C’était à ${spy} de deviner.`);
    } else {
      const winners = roundState.leaders;
      const caught = winners.length === 1 && winners[0] === roundState.spy;
      title = caught ? T('Impostor enttarnt!', 'Köstebek yakalandı!', 'Impostor caught!') : T('Der Impostor entkommt!', 'Köstebek kaçtı!', 'The impostor escapes!');
      if (winners.length > 1) {
        detail = T('Auch die Stichwahl endet unentschieden.', 'İkinci oylama da berabere bitti.', 'The runoff also ended in a tie.');
      } else {
        const accused = playerAt(winners[0]);
        detail = T(`Die Gruppe hat ${accused} gewählt.`, `En çok oyu alan oyuncu ${accused}.`, `The group voted for ${accused}.`, `El grupo votó por ${accused}.`, `Le groupe a voté pour ${accused}.`);
      }
      detail += ' ' + T(`${spy} war der Impostor.`, `Köstebek ${spy} idi.`, `${spy} was the impostor.`, `${spy} tenía el rol de impostor.`, `${spy} jouait le rôle de l’imposteur.`);
    }
    shell(`<h1>${title}</h1><p>${detail}</p>
      <div class="imp-secret-card"><span class="imp-category">${T('Geheimes Wort', 'Gizli kelime', 'Secret word')}</span><strong>${esc(roundState.card.word)}</strong></div>
      ${action('replay', T('Noch eine Runde', 'Bir tur daha', 'Play another round'), {icon:'repeat'})}
      <button type="button" class="textbtn" data-imp="leave">${T('Zur Spielauswahl', 'Oyunu seç', 'Back to game selection')}</button>`);
  }

  function coverPrivateScreen() {
    if (page !== 'impostor' || !roundState) return;
    if (roundState.phase === 'roleOpen') roundState.phase = 'roleCover';
    else if (roundState.phase === 'ballot') {
      roundState.choice = null;
      roundState.phase = 'voteCover';
    } else return;
    passScreen();
  }

  function askLeave() {
    coverPrivateScreen();
    dialog(T('Runde verlassen?', 'Turdan çıkılsın mı?', 'Leave this round?'),
      `<p>${T('Damit endet die aktuelle Impostor-Runde.', 'Bu köstebek turu sona erecek.', 'This will end the current impostor round.')}</p>`,
      `<div class="stack">${button('close', T('Weiterspielen', 'Devam et', 'Keep playing'), 'btn')}${action('leave', T('Verlassen', 'Oyundan çık', 'Leave round'), {secondary:true})}</div>`);
  }

  document.addEventListener('click', event => {
    const control = event.target.closest('button[data-imp]');
    if (!control || control.disabled || page !== 'impostor' || !roundState) return;
    const key = control.dataset.imp;
    const phase = roundState.phase;
    if (key === 'askLeave') return askLeave();
    if (key === 'leave' && (modal.open || phase === 'result')) {
      close();
      window.KopfSession?.clear();
      match = null;
      roundState = null;
      home();
      return;
    }
    if (modal.open) return;
    switch (key) {
      case 'revealRole': if (phase === 'roleCover') revealRole(); break;
      case 'hideRole': if (phase === 'roleOpen') hideRole(); break;
      case 'beginVoting': if (phase === 'discussion' || phase === 'runoff') beginVoting(); break;
      case 'openBallot': if (phase === 'voteCover') openBallot(); break;
      case 'chooseVote': if (phase === 'ballot') chooseVote(control); break;
      case 'confirmVote': if (phase === 'ballot') confirmVote(); break;
      case 'seeResult': if (phase === 'unmask') finish(); break;
      case 'seeDuelWord': if (phase === 'discussion') showDuelWord(); break;
      case 'duelHit': case 'duelMiss': if (phase === 'duelWord') finish(key === 'duelHit'); break;
      case 'replay': if (phase === 'result') nextRound(); break;
    }
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) coverPrivateScreen(); });
  window.addEventListener('pagehide', coverPrivateScreen);
  function snapshot() {
    if(!match||!roundState||roundState.phase==='result')return null;
    return JSON.parse(JSON.stringify({version:1,match,roundState}));
  }
  function restore(saved) {
    try {
      if(!saved||saved.version!==1||!Array.isArray(saved.match?.names)||saved.match.names.length<2||saved.match.names.length>12||!saved.roundState)return false;
      const r=saved.roundState,n=saved.match.names.length;
      if(!Number.isInteger(r.spy)||r.spy<0||r.spy>=n||!Number.isInteger(r.index)||r.index<0||r.index>n||!r.card||typeof r.card.word!=='string'||!Array.isArray(r.votes)||r.votes.length!==n)return false;
      if(!['roleCover','roleOpen','voteCover','ballot','discussion','runoff','unmask','duelWord'].includes(r.phase))return false;
      match=JSON.parse(JSON.stringify(saved.match));roundState=JSON.parse(JSON.stringify(r));close();stopClock();sleep();
      if(['roleCover','roleOpen'].includes(r.phase)){roundState.phase='roleCover';passScreen();}
      else if(['voteCover','ballot'].includes(r.phase)){roundState.phase='voteCover';roundState.choice=null;passScreen();}
      else if(r.phase==='unmask')shell(`${art()}<h1>${T('Alle Stimmen sind drin','Oylama bitti','The votes are in')}</h1>${action('seeResult',T('Impostor enttarnen','Köstebeği göster','Unmask the impostor'),{icon:'play'})}`);
      else if(r.phase==='runoff')shell(`${art()}<h1>${T('Stichwahl','İkinci oylama','Runoff vote')}</h1><p>${roundState.candidates.map(playerAt).join(' · ')}</p>${action('beginVoting',T('Stichwahl starten','Tekrar oy ver','Start runoff'),{icon:'users'})}`);
      else {roundState.phase='discussion';discussion();}
      return true;
    } catch {match=null;roundState=null;return false;}
  }
  return {start,snapshot,restore};
})();

function startImpostor(names, cards) {
  return KopfpartyImpostor.start(names, cards);
}
