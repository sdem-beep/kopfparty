'use strict';

/* The word editor keeps the supplied decks intact. Disabled word keys apply to
   every copy of a word in the current language, including newly added decks. */
const KopfEditor = (() => {
  const symbols = [
    ['🎉', 'Party', 'Parti', 'Party'], ['🏠', 'Familie', 'Aile', 'Family'],
    ['✈️', 'Reisen', 'Seyahat', 'Travel'], ['🎬', 'Film', 'Sinema', 'Movies'],
    ['⚽', 'Sport', 'Spor', 'Sports'], ['🎵', 'Musik', 'Müzik', 'Music'],
    ['🐾', 'Tiere', 'Hayvanlar', 'Animals'], ['🍕', 'Essen', 'Yemek', 'Food'],
    ['🎮', 'Games', 'Oyunlar', 'Games'], ['🌟', 'Stars', 'Yıldızlar', 'Stars'],
    ['📚', 'Bücher', 'Kitaplar', 'Books'], ['💜', 'Freundschaft', 'Arkadaşlık', 'Friendship'],
    ['🌍', 'Welt', 'Dünya', 'World'], ['🎨', 'Kunst', 'Sanat', 'Art'],
    ['🧸', 'Kindheit', 'Çocukluk', 'Childhood'], ['💼', 'Berufe', 'Meslekler', 'Jobs']
  ];
  const accents = ['#ffc787', '#9dd7ff', '#e3b0ff', '#8ce5c5', '#ffb2d8', '#ffe28c'];
  const builtInSymbols = {
    stars: '🌟', animals: '🐾', film: '🎬', food: '🍕', jobs: '💼', world: '🌍',
    music: '🎵', games: '🎮', football: '⚽', fairy: '🏰', mime: '🎭', kids: '🧸',
    retro: '📼', turkey: '🧿', own: '✏️'
  };
  const html = value => String(value).replace(/[&<>"']/g, ch =>
    ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[ch]));
  const clean = text => typeof text === 'string' ? text.normalize('NFC').trim().replace(/\s+/gu, ' ') : '';
  const cleanWords = value => Array.isArray(value) ? value.map(clean).filter(Boolean) : [];
  const validCustomId = value => typeof value === 'string' && /^custom-[a-z0-9-]+$/.test(value);
  const batchSize = 36;
  const drafts = new Map();
  const memory = new Map();
  const unsaved = new Set();
  let context, state, editor, view, afterClose, opener, openerAction, openerId;

  const tr = (...versions) => KopfLocale.text(context.language,...versions);
  const key = text => clean(text).toLocaleLowerCase(context.language);
  const searchKey = text => key(text).normalize('NFD').replace(/\p{M}/gu, '');
  const stateKey = () => 'kopfparty.editor.v1.' + context.language;
  const ownKey = () => 'kopfparty.words' + (context.language === 'de' ? '' : '.' + context.language);
  const mixTitle = () => tr('Bunter Mix', 'Karışık', 'Party mix');
  const formatCount = value => value.toLocaleString(context.language);

  function readStored(storageKey, fallback) {
    if (unsaved.has(storageKey)) return memory.get(storageKey);
    try {
      const item = localStorage.getItem(storageKey);
      return item === null ? fallback : JSON.parse(item);
    } catch { /* The in-memory copy also supports private browsing restrictions. */ }
    return memory.get(storageKey) ?? fallback;
  }

  function writeStored(storageKey, data) {
    memory.set(storageKey, data);
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      unsaved.delete(storageKey);
      return true;
    } catch {
      unsaved.add(storageKey);
      return false;
    }
  }

  function readState() {
    const raw = readStored(stateKey(), {}) || {};
    const groups = Array.isArray(raw.groups) ? raw.groups : [];
    const additions = Object.create(null);
    for (const [id, words] of Object.entries(raw.additions || {})) {
      if (validCustomId(id) || context.builtins.some(deck => deck.id === id)) additions[id] = cleanWords(words);
    }
    return {
      groups: groups.filter(group => group && validCustomId(group.id) && clean(group.title)).map(group => ({
        id: group.id, title: clean(group.title).slice(0, 40),
        icon: symbols.some(s => s[0] === group.icon) ? group.icon : '🎉'
      })),
      additions, hidden: cleanWords(raw.hidden).map(key), excluded: cleanWords(raw.excluded), included: cleanWords(raw.included),
      includeOwn: raw.includeOwn === true
    };
  }

  function distinct(words) {
    const result = new Map();
    for (const word of words) {
      const normalized = key(word);
      if (normalized && !result.has(normalized)) result.set(normalized, word);
    }
    return [...result.values()];
  }

  function fullDecks() {
    const defaults = context.builtins.map(deck => ({
      ...deck, words: distinct([...deck.words, ...(deck.section==='wordtrap' ? [] : state.additions[deck.id] || [])])
    }));
    const custom = state.groups.map((group, index) => ({
      ...group, color: accents[index % accents.length], words: distinct(state.additions[group.id] || [])
    }));
    const personal = {
      ...context.rawOwn, words: distinct(cleanWords(readStored(ownKey(), context.rawOwn.words)))
    };
    return [...defaults, ...custom, personal];
  }

  const included = id => {
    if (context.builtins.find(d=>d.id===id)?.section==='wordtrap') return false;
    if (id === 'own') return state.includeOwn;
    if (state.excluded.includes(id)) return false;
    if (state.included.includes(id)) return true;
    return context.builtins.find(d=>d.id===id)?.mixDefault !== false;
  };
  function prepared() {
    const hidden = new Set(state.hidden);
    const all = fullDecks().map(deck => ({...deck, words: deck.words.filter(word => !hidden.has(key(word)))}));
    return {decks: all.filter(deck => deck.id !== 'own'), own: all.find(deck => deck.id === 'own'),
      mixDecks: all.filter(deck => included(deck.id))};
  }

  function prepare(language, builtins, rawOwn) {
    context = {language, builtins, rawOwn};
    state = readState();
    return prepared();
  }

  function currentDeck() { return view.all.find(deck => deck.id === view.scope); }
  function activateScope(id) {
    view.scope = id === 'mix' || view.all.some(deck => deck.id === id) ? id : 'mix';
    view.mode = 'words';
    view.search = '';
    view.hiddenOnly = false;
    view.limit = batchSize;
    view.filtersOpen = false;
    view.addOpen = false;
  }

  function refreshWords() {
    view.all = fullDecks();
    view.hidden = new Set(state.hidden);
    const words = view.scope === 'mix'
      ? distinct(view.all.filter(deck => included(deck.id)).flatMap(deck => deck.words))
      : (currentDeck()?.words ?? []);
    view.words = words.slice().sort((a, b) => a.localeCompare(b, context.language, {sensitivity: 'base'}));
  }

  const find = selector => editor.querySelector(selector);
  const draftKey = suffix => context.language + '/' + suffix;
  const addDraftKey = () => draftKey('add/' + view.scope);
  const groupDraftKey = () => draftKey('group/' + (view.editId || 'new'));

  function status(message, problem = false) {
    const output = find('.kp-ed-status');
    output.textContent = message;
    output.classList.toggle('kp-ed-error', problem);
  }

  function open(id = 'mix', callback) {
    if (!context || editor?.open) return;
    state = readState();
    opener = document.activeElement;
    const trigger = opener?.closest('[data-a]');
    openerAction = trigger?.dataset.a;
    openerId = trigger?.dataset.id;
    afterClose = callback;
    view = {all: fullDecks(), changed: false};
    activateScope(id);
    editor = document.createElement('dialog');
    editor.className = 'kp-editor';
    editor.setAttribute('aria-labelledby', 'kp-ed-heading');
    document.body.append(editor);
    editor.addEventListener('click', onClick);
    editor.addEventListener('change', onChange);
    editor.addEventListener('input', onInput);
    editor.addEventListener('close', finish, {once: true});
    if (id === 'create') enterGroup();
    else renderWords();
    editor.showModal();
    find(id === 'create' ? '#kp-ed-name' : '#kp-ed-heading').focus();
  }

  function finish() {
    const changed = view.changed;
    const callback = afterClose;
    const trigger = opener;
    const action = openerAction;
    const id = openerId;
    editor.remove();
    editor = view = afterClose = opener = openerAction = openerId = null;
    if (changed && typeof callback === 'function') callback();
    if (trigger?.isConnected) trigger.focus({preventScroll: true});
    else {
      const restored = Array.from(document.querySelectorAll('[data-a]')).find(el => el.dataset.a === action && el.dataset.id === id);
      restored?.focus({preventScroll: true});
    }
  }

  function header(title) {
    return `<header class="kp-ed-head"><h2 tabindex="-1" id="kp-ed-heading">${title}</h2>
      <button type="button" class="kp-ed-close" data-ed="close" aria-label="${tr('Schließen','Kapat','Close')}">×</button></header>`;
  }

  const output = '<p class="kp-ed-status" role="status" aria-live="polite"></p>';
  const control = (act, label, cls = 'kp-ed-btn') =>
    `<button type="button" class="${cls}" data-ed="${act}">${label}</button>`;

  function mixOptions() {
    return `<details id="kp-ed-categories" class="kp-ed-box" ${view.filtersOpen ? 'open' : ''}>
      <summary>${tr('Kategorien im Mix', 'Karışıktaki kategoriler', 'Categories in the mix')}
      <span class="kp-ed-count">${view.all.filter(d => included(d.id)).length}/${view.all.length}</span></summary>
      <div class="kp-ed-check-grid">${view.all.filter(deck=>deck.section!=='wordtrap').map(deck => `<label class="kp-ed-check">
        <input type="checkbox" data-mix-id="${html(deck.id)}" ${included(deck.id) ? 'checked' : ''}>
        <span aria-hidden="true">${deck.icon || builtInSymbols[deck.id]}</span><span>${html(deck.title)}</span></label>`).join('')}</div>
      </details>`;
  }

  function addPanel() {
    if(currentDeck()?.section==='wordtrap')return '<p class="kp-ed-note">'+tr('Diese Karten haben jeweils drei vorbereitete verbotene Wörter. Hier kannst du Karten ausblenden oder wieder aktivieren.','Bu kartların her birinde üç hazır yasak kelime bulunur. Burada kartları gizleyebilir veya yeniden etkinleştirebilirsin.','Each card has three prepared forbidden words. Here you can hide or re-enable cards.')+'</p>';
    return `<details id="kp-ed-add-panel" class="kp-ed-box" ${view.addOpen ? 'open' : ''}>
      <summary>${tr('＋ Wörter hinzufügen','＋ Kelime ekle','＋ Add words')}</summary>
      <div class="kp-ed-box-content"><label for="kp-ed-add">${tr('Ein Begriff pro Zeile','Her satıra bir kelime','One word or phrase per line')}</label>
      <textarea id="kp-ed-add" rows="3" maxlength="16000">${html(drafts.get(addDraftKey()) || '')}</textarea>
      ${control('add', tr('Hinzufügen','Ekle','Add words'), 'kp-ed-btn kp-ed-primary')}</div></details>`;
  }

  function renderWords() {
    refreshWords();
    const custom = validCustomId(view.scope);
    const selectedTitle = currentDeck()?.title ?? mixTitle();
    editor.innerHTML = header(tr('Wörter & Kategorien', 'Kelimeler ve kategoriler', 'Words & categories')) +
      `<div class="kp-ed-body">
      <div class="kp-ed-toolbar"><label for="kp-ed-scope">${tr('Kategorie auswählen','Kategori seç','Choose a category')}
      <select id="kp-ed-scope"><option value="mix">🎉 ${mixTitle()}</option>
      ${view.all.map(deck => `<option value="${html(deck.id)}" ${view.scope === deck.id ? 'selected' : ''}>
      ${deck.icon || builtInSymbols[deck.id]} ${html(deck.title)}</option>`).join('')}</select></label>
      ${control('create', tr('＋ Neue Kategorie','＋ Yeni kategori','＋ New category'))}</div>
      ${custom ? control('edit', tr('Name & Symbol ändern','Adı ve simgeyi değiştir','Edit name & symbol'),'kp-ed-link') : ''}
      ${view.scope === 'mix' ? mixOptions() : addPanel()}${output}
      <section class="kp-ed-word-section" aria-label="${html(selectedTitle)}">
      <label class="kp-ed-label" for="kp-ed-search">${tr('Wörter suchen','Kelime ara','Find words')}</label>
      <input id="kp-ed-search" type="search" autocomplete="off" placeholder="${tr('Suchbegriff eingeben','Aramak için yaz','Type to search')}" value="${html(view.search)}">
      <div class="kp-ed-filter"><label><input id="kp-ed-hidden" type="checkbox" ${view.hiddenOnly ? 'checked' : ''}>
      ${tr('Nur ausgeblendete','Sadece gizlenenler','Hidden only')}</label>
      <span id="kp-ed-total"></span></div>
      <p class="kp-ed-note">${tr('Häkchen entfernen, um ein Wort in allen Kategorien und im Mix auszublenden.',
        'Bir kelimeyi tüm kategorilerde ve karışık oyunda gizlemek için işaretini kaldır.',
        'Uncheck a word to hide it in every category and in the mix.')}</p>
      <div id="kp-ed-list"></div></section></div>
      <footer class="kp-ed-foot"><small>${tr('Für diese Sprache auf diesem Gerät gespeichert.','Bu dil için bu cihazda saklanır.','Saved on this device for this language.')}</small>
      ${control('close', tr('Fertig','Bitti','Done'), 'kp-ed-btn kp-ed-primary')}</footer>`;
    renderList();
  }

  function renderList() {
    const needle = searchKey(view.search);
    const matches = view.words.filter(word => (!view.hiddenOnly || view.hidden.has(key(word)))
      && (!needle || searchKey(word).includes(needle)));
    view.shown = matches.slice(0, view.limit);
    const active = view.words.reduce((sum, word) => sum + Number(!view.hidden.has(key(word))), 0);
    find('#kp-ed-total').textContent = tr(formatCount(active) + ' aktiv', formatCount(active) + ' etkin', formatCount(active) + ' active', formatCount(active)+' activas', formatCount(active)+' mots actifs');
    const list = find('#kp-ed-list');
    if (!matches.length) {
      list.innerHTML = `<p class="kp-ed-empty">${needle ? tr('Kein passendes Wort gefunden.','Aramana uygun kelime yok.','No matching words.')
        : view.hiddenOnly ? tr('Hier sind keine Wörter ausgeblendet.','Burada gizli kelime yok.','There are no hidden words here.')
        : view.scope === 'mix' ? tr('Wähle oben mindestens eine Kategorie mit Wörtern aus.','Yukarıdan içinde kelime olan bir kategori seç.','Choose at least one category with words above.')
        : tr('Füge oben die ersten Wörter hinzu.','İlk kelimeleri yukarıdan ekle.','Add the first words above.')}</p>`;
      return;
    }
    list.innerHTML = `<div class="kp-ed-wordlist">${view.shown.map((word, index) => {
      const hidden = view.hidden.has(key(word));
      return `<label class="kp-ed-word ${hidden ? 'kp-ed-off' : ''}">
        <input type="checkbox" data-word-index="${index}" ${hidden ? '' : 'checked'}><span>${html(word)}</span></label>`;
    }).join('')}</div>` + (matches.length > view.limit
      ? control('more', tr('Mehr anzeigen','Daha fazla göster','Show more') + ' (' + formatCount(matches.length - view.limit) + ')', 'kp-ed-btn kp-ed-more') : '');
  }

  function enterGroup(editId = '') {
    view.mode = 'group';
    view.editId = editId;
    const existing = state.groups.find(group => group.id === editId);
    const draft = drafts.get(groupDraftKey()) ?? {name: existing?.title || '', icon: existing?.icon || '🎉', words: ''};
    view.group = {...draft};
    editor.innerHTML = header(editId
      ? tr('Kategorie bearbeiten','Kategoriyi düzenle','Edit category')
      : tr('Neue Kategorie','Yeni kategori','New category')) +
      `<div class="kp-ed-body kp-ed-form">
        <label for="kp-ed-name">${tr('Name der Kategorie','Kategori adı','Category name')}</label>
        <input id="kp-ed-name" type="text" maxlength="40" value="${html(draft.name)}"
        placeholder="${tr('z. B. Familienurlaub','Örn. Aile tatili','e.g. Family holiday')}">
        <fieldset><legend>${tr('Symbol auswählen','Simge seç','Choose a symbol')}</legend>
        <div class="kp-ed-symbols">${symbols.map(([icon, de, turkish, en]) =>
          `<button type="button" data-icon="${icon}" aria-label="${tr(de,turkish,en)}" title="${tr(de,turkish,en)}" aria-pressed="${draft.icon === icon}">${icon}</button>`).join('')}</div>
        </fieldset>
        ${editId ? '' : `<label for="kp-ed-starter">${tr('Erste Wörter · eins pro Zeile','İlk kelimeler · her satıra bir tane','First words · one per line')}</label>
        <textarea id="kp-ed-starter" rows="4" maxlength="16000" placeholder="${tr('Reisepass&#10;Luftmatratze','Pasaport&#10;Deniz yatağı','Passport&#10;Pool float')}">${html(draft.words)}</textarea>`}
        ${output}</div>
      <footer class="kp-ed-foot">${control('back', tr('Zurück','Geri','Back'))}
      ${control('save-group', editId ? tr('Speichern','Kaydet','Save') : tr('Kategorie erstellen','Kategori oluştur','Create category'),'kp-ed-btn kp-ed-primary')}</footer>`;
    if (editor.open) find('#kp-ed-name').focus();
  }

  function parseWords(input) {
    const words = distinct(input.split(/\r?\n/).map(clean).filter(Boolean));
    if (words.some(word => [...word].length > 65)) {
      status(tr('Bitte kürze jeden Begriff auf höchstens 65 Zeichen.',
        'Her kelime veya ifade en fazla 65 karakter olabilir.',
        'Keep each word or phrase to 65 characters or fewer.'), true);
      return null;
    }
    return words;
  }

  function persistState() {
    view.changed = true;
    return writeStored(stateKey(), state);
  }

  function saved(message, persisted) {
    status(persisted ? message : tr('Änderung für diese Sitzung übernommen. Dein Browser konnte sie nicht dauerhaft speichern.',
      'Değişiklik bu oturum için uygulandı. Tarayıcın kalıcı olarak kaydedemedi.',
      'Applied for this session. Your browser could not save this change permanently.'), !persisted);
  }

  function saveGroup() {
    const name = clean(view.group.name);
    if (!name) {
      status(tr('Gib der Kategorie einen Namen.','Kategoriye bir ad ver.','Give the category a name.'), true);
      find('#kp-ed-name').focus();
      return;
    }
    state = readState();
    const duplicate = key(name) === key(mixTitle()) || fullDecks().some(deck => deck.id !== view.editId && key(deck.title) === key(name));
    if (duplicate) {
      status(tr('Eine Kategorie mit diesem Namen gibt es schon.','Bu isimde bir kategori zaten var.','There is already a category with this name.'), true);
      find('#kp-ed-name').focus();
      return;
    }
    const words = parseWords(view.group.words);
    if (!words) return;
    const id = view.editId || 'custom-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 10));
    const group = {id, title: name, icon: view.group.icon};
    if (view.editId) state.groups = state.groups.map(old => old.id === id ? group : old);
    else {
      state.groups.push(group);
      state.additions[id] = words;
    }
    const persisted = persistState();
    drafts.delete(groupDraftKey());
    view.all = fullDecks();
    activateScope(id);
    view.addOpen = !words.length && !state.additions[id]?.length;
    renderWords();
    saved(tr('Kategorie gespeichert.','Kategori kaydedildi.','Category saved.'), persisted);
    find('#kp-ed-scope').focus();
  }

  function appendWords() {
    if(currentDeck()?.section==='wordtrap')return;
    const input = find('#kp-ed-add');
    const words = parseWords(input.value);
    if (!words) return;
    if (!words.length) {
      status(tr('Schreib zuerst ein Wort ins Feld.','Önce bir kelime yaz.','Enter a word first.'), true);
      input.focus();
      return;
    }
    state = readState();
    const deck = fullDecks().find(item => item.id === view.scope);
    const oldKeys = new Set(deck.words.map(key));
    const fresh = words.filter(word => !oldKeys.has(key(word)));
    if (!fresh.length) {
      status(tr('Diese Wörter sind bereits in der Kategorie.','Bu kelimeler bu kategoride zaten var.','These words are already in this category.'));
      return;
    }
    let persisted;
    if (view.scope === 'own') {
      context.rawOwn = {...context.rawOwn, words: [...deck.words, ...fresh]};
      persisted = writeStored(ownKey(), context.rawOwn.words);
      view.changed = true;
    } else {
      state.additions[view.scope] = [...(state.additions[view.scope] || []), ...fresh];
      persisted = persistState();
    }
    drafts.delete(addDraftKey());
    input.value = '';
    refreshWords();
    renderList();
    saved(tr(fresh.length + (fresh.length === 1 ? ' Wort hinzugefügt.' : ' Wörter hinzugefügt.'),
      fresh.length + ' kelime eklendi.', fresh.length + (fresh.length === 1 ? ' word added.' : ' words added.'), fresh.length+(fresh.length===1?' palabra añadida.':' palabras añadidas.'), fresh.length+(fresh.length===1?' mot ajouté.':' mots ajoutés.')), persisted);
  }

  function toggleWord(input) {
    const word = view.shown[Number(input.dataset.wordIndex)];
    if (!word) return;
    state = readState();
    const hidden = new Set(state.hidden);
    if (input.checked) hidden.delete(key(word));
    else hidden.add(key(word));
    state.hidden = [...hidden];
    view.hidden = hidden;
    const persisted = persistState();
    const previousIndex = Number(input.dataset.wordIndex);
    renderList();
    const remaining = find('#kp-ed-list').querySelectorAll('input');
    (remaining[Math.min(previousIndex, remaining.length - 1)] || find('#kp-ed-hidden')).focus({preventScroll: true});
    if (!persisted) saved('', false);
  }

  function onChange(event) {
    const input = event.target;
    if (input.id === 'kp-ed-scope') {
      activateScope(input.value);
      renderWords();
      find('#kp-ed-scope').focus({preventScroll: true});
    } else if (input.id === 'kp-ed-hidden') {
      view.hiddenOnly = input.checked;
      view.limit = batchSize;
      renderList();
    } else if (input.hasAttribute('data-mix-id')) {
      state = readState();
      const id = input.dataset.mixId;
      if (id === 'own') state.includeOwn = input.checked;
      else {
        const excluded = new Set(state.excluded);
        if (input.checked) excluded.delete(id);
        else excluded.add(id);
        state.excluded = [...excluded];
        const selected = new Set(state.included);
        if (input.checked) selected.add(id); else selected.delete(id);
        state.included = [...selected];
      }
      const persisted = persistState();
      refreshWords();
      find('.kp-ed-count').textContent = view.all.filter(deck => included(deck.id)).length + '/' + view.all.length;
      renderList();
      if (!persisted) saved('', false);
    } else if (input.hasAttribute('data-word-index')) toggleWord(input);
  }

  function onInput(event) {
    const input = event.target;
    if (input.id === 'kp-ed-search') {
      view.search = input.value;
      view.limit = batchSize;
      renderList();
    } else if (input.id === 'kp-ed-add') drafts.set(addDraftKey(), input.value);
    else if (input.id === 'kp-ed-name' || input.id === 'kp-ed-starter') {
      view.group[input.id === 'kp-ed-name' ? 'name' : 'words'] = input.value;
      drafts.set(groupDraftKey(), {...view.group});
    }
  }

  function onClick(event) {
    const target = event.target.closest('button');
    if (!target) return;
    if (target.hasAttribute('data-icon')) {
      view.group.icon = target.dataset.icon;
      drafts.set(groupDraftKey(), {...view.group});
      editor.querySelectorAll('[data-icon]').forEach(icon => icon.setAttribute('aria-pressed', String(icon === target)));
      return;
    }
    switch (target.dataset.ed) {
      case 'close': editor.close(); break;
      case 'create': enterGroup(); break;
      case 'edit': enterGroup(view.scope); break;
      case 'back': view.mode = 'words'; renderWords(); find('#kp-ed-scope').focus(); break;
      case 'save-group': saveGroup(); break;
      case 'add': appendWords(); break;
      case 'more': {
        const previousLimit = view.limit;
        view.limit += batchSize;
        renderList();
        find('[data-word-index="' + previousLimit + '"]')?.focus({preventScroll: true});
        break;
      }
    }
  }


  function exportPack() {
    state = readState();
    return {format:'kopfparty-pack', version:1, language:context.language,
      groups:state.groups.map(g=>({...g})), additions:JSON.parse(JSON.stringify(state.additions)),
      own:cleanWords(readStored(ownKey(),[])), hidden:[...state.hidden],
      excluded:[...state.excluded], included:[...state.included], includeOwn:state.includeOwn};
  }

  function validatePack(raw) {
    if (!raw || typeof raw!=='object' || raw.format!=='kopfparty-pack' || raw.version!==1 ||
      !KopfLocale.codes.includes(raw.language) || !Array.isArray(raw.groups) ||
      raw.groups.length>100 || !raw.additions || typeof raw.additions!=='object' || Array.isArray(raw.additions)) {
      throw new Error('Invalid Kopfparty pack');
    }
    const boundedWords = value => {
      if (!Array.isArray(value) || value.length>10000 || value.some(w=>typeof w!=='string' || [...w].length>65))
        throw new Error('Invalid word list');
      return cleanWords(value);
    };
    const groups = raw.groups.map(g=>{
      if (!g || !validCustomId(g.id) || !clean(g.title) || clean(g.title).length>40) throw new Error('Invalid topic');
      return {id:g.id,title:clean(g.title),icon:symbols.some(s=>s[0]===g.icon)?g.icon:'🎉'};
    });
    if (new Set(groups.map(g=>g.id)).size!==groups.length) throw new Error('Duplicate topic');
    const additions = Object.create(null);
    let total = 0;
    for (const [id,words] of Object.entries(raw.additions)) {
      if (!/^[a-z0-9_-]{1,120}$/i.test(id) || ['__proto__','constructor','prototype'].includes(id)) throw new Error('Invalid topic id');
      additions[id]=boundedWords(words); total+=additions[id].length;
    }
    const own=boundedWords(raw.own || []); total+=own.length;
    if (total>10000) throw new Error('Pack too large');
    return {format:'kopfparty-pack',version:1,language:raw.language,groups,additions,own,
      hidden:boundedWords(raw.hidden||[]),excluded:boundedWords(raw.excluded||[]),
      included:boundedWords(raw.included||[]),includeOwn:raw.includeOwn===true,
      selection:Array.isArray(raw.selection)?raw.selection.filter(id=>typeof id==='string' && /^[a-z0-9_-]{1,120}$/i.test(id)).slice(0,200):[]};
  }

  function importPack(raw, applyFilters=false) {
    const incoming=validatePack(raw);
    if (incoming.language!==context.language) throw new Error('Language mismatch');
    state=readState();
    const mapping=new Map();
    for(const g of incoming.groups){
      const sameName=state.groups.find(old=>key(old.title)===key(g.title));
      let id=sameName?.id || g.id;
      if(!sameName && state.groups.some(old=>old.id===id)) id='custom-import-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
      mapping.set(g.id,id);
      if(!state.groups.some(old=>old.id===id)) state.groups.push({...g,id});
    }
    let added=0;
    for(const [source,words] of Object.entries(incoming.additions)){
      const id=mapping.get(source)||source;
      if(context.builtins.find(d=>d.id===id)?.section==='wordtrap')continue;
      if(!context.builtins.some(d=>d.id===id) && !state.groups.some(g=>g.id===id)) continue;
      const before=state.additions[id]||[];
      const after=distinct([...before,...words]);
      added+=after.length-before.length; state.additions[id]=after;
    }
    const oldOwn=cleanWords(readStored(ownKey(),[]));
    const own=distinct([...oldOwn,...incoming.own]); added+=own.length-oldOwn.length;
    if(applyFilters){
      const known=id=>context.builtins.some(d=>d.id===id)||state.groups.some(g=>g.id===id);
      const mapped=ids=>ids.map(id=>mapping.get(id)||id).filter(known);
      state.hidden=distinct([...state.hidden,...incoming.hidden.map(key)]);
      state.excluded=distinct([...state.excluded,...mapped(incoming.excluded)]);
      state.included=distinct([...state.included,...mapped(incoming.included)]).filter(id=>!state.excluded.includes(id));
      state.includeOwn=state.includeOwn||incoming.includeOwn;
    }
    const savedState=writeStored(stateKey(),state), savedOwn=writeStored(ownKey(),own);
    return {added,persisted:savedState&&savedOwn,selection:incoming.selection.map(id=>mapping.get(id)||id)};
  }

  return {prepare, mixDecks: () => prepared().mixDecks, open, exportPack, validatePack, importPack};
})();

