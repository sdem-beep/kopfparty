'use strict';

/* A reusable profile is a snapshot. Slots keep their own copies so that
   changing a figure for one game never rewrites another saved profile. */
window.KopfProfiles = (() => {
  const STORE = 'kopfparty.profiles.v1';
  const batchSize = 12;
  const idPattern = /^profile-[a-z0-9-]+$/;
  let memory = [];
  let memoryOnly = false;
  let active = null;
  const characters = () => window.KopfCharacters;
  const cleanName = name => typeof name === 'string' ? name.normalize('NFC').trim().replace(/\s+/gu, ' ') : '';
  const validName = name => name.length > 0 && name.length <= 18 && !/[\u0000-\u001f\u007f]/u.test(name);
  const sameName = name => cleanName(name).normalize('NFKC').toLowerCase().replace(/i\u0307/g, 'i');
  const translate = (de, tr, en) => T(de, tr, en);
  const safe = value => esc(String(value));

  function readRecords() {
    if (memoryOnly) return memory;
    try {
      const raw = JSON.parse(localStorage.getItem(STORE) || '[]');
      if (!Array.isArray(raw)) return [];
      const seen = new Set();
      memory = raw.filter(record => {
        if (!record || typeof record.id !== 'string' || !idPattern.test(record.id) || seen.has(record.id) ||
            !validName(cleanName(record.name)) || !record.avatar ||
            !['human', 'animal', 'monster'].includes(record.avatar.kind)) return false;
        seen.add(record.id);
        return true;
      }).map(record => ({id: record.id, name: cleanName(record.name), avatar: record.avatar}));
    } catch { /* The current session can still use its last readable snapshot. */ }
    return memory;
  }

  function store(records) {
    memory = records;
    try {
      localStorage.setItem(STORE, JSON.stringify(records));
      memoryOnly = false;
      return true;
    } catch {
      memoryOnly = true;
      return false;
    }
  }

  function nextId(records) {
    let id;
    do {
      const random = globalThis.crypto?.randomUUID?.() ||
        Date.now().toString(36) + '-' + Math.random().toString(36).slice(2);
      id = 'profile-' + random;
    } while (records.some(record => record.id === id));
    return id;
  }

  const button = (action, text, cls = 'kp-prof-button') =>
    `<button type="button" class="${cls}" data-profile-action="${action}">${safe(text)}</button>`;
  const onlySession = () => translate(
    'Die Änderung gilt für diese Sitzung. Dein Browser konnte sie nicht dauerhaft speichern.',
    'Değişiklik bu oturum için geçerli. Tarayıcın kalıcı olarak kaydedemedi.',
    'The change applies to this session. Your browser could not save it permanently.');
  const unavailable = () => translate('Dieses Profil ist nicht mehr vorhanden.', 'Bu profil artık mevcut değil.', 'This profile is no longer available.');
  const fieldLabel = () => translate('Profilname', 'Profil adı', 'Profile name');
  const messageBox = '<div class="kp-prof-feedback" data-profile-message role="status" aria-live="polite"></div>';
  const localNote = () => translate('Profile werden in diesem Browser gespeichert.', 'Profiller bu tarayıcıda saklanır.', 'Profiles are saved in this browser.');

  function show(session, heading, content, footer) {
    dialog(safe(heading), content, footer);
    const closeButton = session.modal.querySelector('.modal-head .close');
    if (closeButton) {
      closeButton.removeAttribute('data-a');
      closeButton.dataset.profileAction = 'close';
    }
    const body = session.modal.querySelector('.modal-body');
    if (body) body.scrollTop = 0;
  }

  function focus(session, selector) {
    const el = session.modal.querySelector(selector);
    if (el) el.focus({preventScroll:true});
  }

  function feedback(session, message, duplicateId = '') {
    const el = session.modal.querySelector('[data-profile-message]');
    if (!el) return;
    el.textContent = message;
    session.duplicateId = duplicateId;
    if (duplicateId) el.insertAdjacentHTML('beforeend', button('duplicate',
      translate('Vorhandenes Profil bearbeiten', 'Mevcut profili düzenle', 'Edit existing profile'), 'kp-prof-link'));
  }

  function nameInput(name) {
    return `<label class="kp-prof-name" for="kp-profile-name">${fieldLabel()}
      <input id="kp-profile-name" name="profileName" type="text" maxlength="18" autocomplete="off"
        placeholder="${safe(translate('Name eingeben','Ad yaz','Enter a name'))}" value="${safe(name)}"></label>`;
  }

  function listRows(session, records) {
    const match = sameName(session.search);
    const rows = records.filter(record => sameName(record.name).includes(match))
      .sort((a,b) => a.name.localeCompare(b.name, document.documentElement.lang));
    if (!rows.length) return `<p class="kp-prof-note">${records.length
      ? translate('Kein Profil gefunden.', 'Profil bulunamadı.', 'No matching profiles.')
      : translate('Dein erstes Profil kannst du oben speichern.', 'İlk profilini yukarıdan kaydedebilirsin.', 'Save your first profile above.')}</p>`;
    const useLabel = translate('Übernehmen', 'Kullan', 'Use profile');
    const editLabel = translate('Bearbeiten', 'Düzenle', 'Edit');
    const markup = rows.slice(0, session.limit).map(record => `<li class="kp-prof-row">
      <button type="button" class="kp-prof-pick" data-profile-action="use" data-profile-id="${safe(record.id)}"
        aria-label="${safe(useLabel + ' · ' + record.name)}">
        ${characters().renderProfile(record.avatar)}<span><strong>${safe(record.name)}</strong><small>${safe(useLabel)}</small></span></button>
      <button type="button" class="kp-prof-manage" data-profile-action="manage" data-profile-id="${safe(record.id)}"
        aria-label="${safe(editLabel + ' · ' + record.name)}" title="${safe(editLabel)}">${ic('pencil')}</button></li>`).join('');
    return '<ul class="kp-prof-list">' + markup + '</ul>' + (rows.length > session.limit
      ? button('more', translate('Mehr anzeigen', 'Daha fazla göster', 'Show more')) : '');
  }

  function slotLabel(session) {
    const prefix = session.options.teamMode ? translate('Team ', 'Takım ', 'Team ')
      : translate('Spieler ', 'Oyuncu ', 'Player ');
    return prefix + (session.slot + 1);
  }

  function list(session, message = '') {
    session.view = 'list';
    const records = readRecords();
    const search = records.length > batchSize ? `<label class="kp-prof-search">
      ${translate('Profile suchen', 'Profil ara', 'Search profiles')}<input id="kp-profile-search"
        type="search" value="${safe(session.search)}" autocomplete="off"></label>` : '';
    if (!search) session.search = '';
    const content = `<section class="kp-prof-current">
      <div class="kp-prof-current-avatar">${characters().render(session.slot)}</div><div class="kp-prof-fields">
      <strong>${safe(translate('Aktuelle Figur', 'Şu anki karakter', 'Current character') + ' · ' + slotLabel(session))}</strong>
      ${nameInput(session.createName)}</div>
      ${button('new', translate('Als neues Profil speichern & übernehmen', 'Yeni profil olarak kaydet ve kullan', 'Save & use as a new profile'), 'kp-prof-button kp-prof-primary')}
      </section>${messageBox}
      <section class="kp-prof-saved"><h3>${translate('Gespeicherte Profile', 'Kayıtlı profiller', 'Saved profiles')}</h3>
      ${search}<div data-profile-list>${listRows(session, records)}</div></section>`;
    show(session, translate('Spielerprofile', 'Oyuncu profilleri', 'Player profiles'), content,
      `<div class="kp-prof-footer"><small>${localNote()}</small>${button('close', translate('Zurück zur Runde', 'Gruba dön', 'Back to group'))}</div>`);
    if (message) feedback(session, message);
  }

  function manage(session, record, useSlot = false) {
    session.previous = record;
    session.editName = record.name;
    session.avatarSource = useSlot ? 'slot' : 'saved';
    edit(session);
    focus(session, '#kp-profile-name');
  }

  function edit(session) {
    session.view = 'edit';
    const previous = session.previous;
    const choices = [
      ['saved', translate('Gespeicherte Figur','Kayıtlı karakter','Saved character'), characters().renderProfile(previous.avatar)],
      ['slot', translate('Aktuelle Figur','Şu anki karakter','Current character') + ' · ' + slotLabel(session), characters().render(session.slot)]
    ];
    const options = choices.map(([id,text,avatar]) => `<button type="button" data-profile-avatar="${id}"
      class="kp-prof-avatar-choice" aria-pressed="${session.avatarSource === id}">${avatar}<span>${safe(text)}</span></button>`).join('');
    const content = `<div class="kp-prof-form">${nameInput(session.editName)}
      <fieldset><legend>${translate('Figur für dieses Profil','Bu profilin karakteri','Character for this profile')}</legend>
      <div class="kp-prof-choices">${options}</div></fieldset>${messageBox}
      ${button('delete', translate('Profil löschen', 'Profili sil', 'Delete profile'), 'kp-prof-link kp-prof-danger')}</div>`;
    show(session, translate('Profil bearbeiten','Profili düzenle','Edit profile'), content,
      `<div class="kp-prof-footer">${button('back', translate('Zurück','Geri','Back'))}
      ${button('update', translate('Aktualisieren & übernehmen','Güncelle ve kullan','Update & use'), 'kp-prof-button kp-prof-primary')}</div>`);
  }

  function confirmDelete(session) {
    session.view = 'confirm';
    const message = translate('Dieses gespeicherte Profil wird auf diesem Gerät gelöscht. Bereits zugewiesene Spielfiguren bleiben auf ihren Plätzen.',
      'Kayıtlı profil bu cihazdan silinecek. Seçilmiş oyun karakterleri yerlerinde kalacak.',
      'This saved profile will be deleted from this device. Existing player slots keep their assigned characters.');
    const content = `<div class="kp-prof-deleting">${characters().renderProfile(session.previous.avatar)}
      <strong>${safe(session.previous.name)}</strong></div><p class="kp-prof-note">${message}</p>${messageBox}`;
    show(session, translate('Profil löschen?', 'Profil silinsin mi?', 'Delete profile?'), content,
      `<div class="kp-prof-footer">${button('cancel-delete',translate('Behalten','Kalsın','Keep profile'))}
      ${button('confirm-delete',translate('Profil löschen','Profili sil','Delete profile'),'kp-prof-button kp-prof-delete')}</div>`);
    focus(session, '[data-profile-action="cancel-delete"]');
  }

  function finish(session, appliedName, message, alreadyClosed = false) {
    if (active !== session) return;
    active = null;
    const modal = session.modal;
    for (const [type, handler] of Object.entries(session.events)) modal.removeEventListener(type, handler);
    modal.classList.remove('kp-profile-dialog');
    if (!alreadyClosed && modal.open) modal.close();
    setTimeout(() => {
      try {
        if (appliedName !== undefined) session.options.onApply?.(appliedName);
      } finally {
        session.options.onClose?.();
        const trigger = session.opener;
        if (trigger?.isConnected) trigger.focus({preventScroll:true});
        else if (trigger?.dataset?.a) {
          const restored = Array.from(session.modal.querySelectorAll('button[data-a]')).find(el =>
            el.dataset.a === trigger.dataset.a && el.dataset.i === trigger.dataset.i);
          restored?.focus({preventScroll:true});
        }
        if (message && typeof toast === 'function') toast(message);
      }
    }, 0);
  }

  function applyRecord(session, record, persisted = !memoryOnly) {
    const avatarPersisted = characters().set(session.slot, record.avatar);
    const message = persisted && avatarPersisted
      ? translate('Profil übernommen', 'Profil seçildi', 'Profile selected') + ' · ' + record.name
      : onlySession();
    finish(session, record.name, message);
  }

  function resolve(session, id) {
    const record = readRecords().find(item => item.id === id);
    if (!record) list(session, unavailable());
    return record;
  }

  async function mutate(session, action) {
    if (session.busy) return;
    session.busy = true;
    try {
      const run = () => { if (active === session) action(readRecords()); };
      let entered = false;
      try {
        if (navigator.locks?.request) {
          await navigator.locks.request(STORE, () => { entered = true; run(); });
        } else { entered = true; run(); }
      } catch (error) {
        // Some privacy modes expose Web Locks but decline the lock request.
        if (entered) throw error;
        run();
      }
    } catch {
      if (active === session) feedback(session, translate('Änderung fehlgeschlagen. Bitte versuche es erneut.',
        'Değişiklik kaydedilemedi. Lütfen tekrar dene.', 'Could not save this change. Please try again.'));
    } finally { session.busy = false; }
  }

  function saveName(session, updating) {
    const input = session.modal.querySelector('#kp-profile-name');
    const name = cleanName(input.value);
    if (!validName(name)) {
      feedback(session, translate('Gib einen Namen mit 1 bis 18 Zeichen ein.',
        '1 ile 18 karakter arasında bir ad yaz.', 'Enter a name between 1 and 18 characters.'));
      input.focus();
      return;
    }
    const previous = updating ? session.previous : null;
    return mutate(session, records => {
      const current = previous && records.find(item => item.id === previous.id);
      if (previous && !current) return list(session, unavailable());
      if (current && JSON.stringify(current) !== JSON.stringify(previous)) {
        manage(session, current);
        return feedback(session, translate('Das Profil wurde inzwischen geändert. Prüfe den aktuellen Stand.',
          'Profil değişti. Güncel bilgileri kontrol et.', 'This profile changed. Review its current details.'));
      }
      const duplicate = records.find(item => item.id !== previous?.id && sameName(item.name) === sameName(name));
      if (duplicate) {
        return feedback(session, translate('Dieser Profilname ist bereits vergeben.', 'Bu profil adı zaten kullanılıyor.',
          'A profile with this name already exists.'), previous ? '' : duplicate.id);
      }
      const avatar = previous && session.avatarSource === 'saved' ? previous.avatar : characters().get(session.slot);
      const record = {id: previous?.id || nextId(records), name, avatar};
      const revised = previous ? records.map(item => item.id === record.id ? record : item) : [...records, record];
      applyRecord(session, record, store(revised));
    });
  }

  function removeProfile(session) {
    const previous = session.previous;
    return mutate(session, records => {
      const record = records.find(item => item.id === previous.id);
      if (!record) return list(session, unavailable());
      if (JSON.stringify(record) !== JSON.stringify(previous)) {
        manage(session, record);
        return feedback(session, translate('Dieses Profil wurde geändert. Prüfe es vor dem Löschen.',
          'Bu profil değişti. Silmeden önce kontrol et.', 'This profile changed. Review it before deleting.'));
      }
      const persisted = store(records.filter(item => item.id !== record.id));
      list(session, persisted ? translate('Profil gelöscht.', 'Profil silindi.', 'Profile deleted.') : onlySession());
      focus(session, '[data-profile-action="new"]');
    });
  }

  function click(session, event) {
    const target = event.target.closest('button');
    if (!target || !session.modal.contains(target)) return;
    if (session.busy && target.dataset.profileAction !== 'close') return;
    if (target.dataset.profileAvatar) {
      session.avatarSource = target.dataset.profileAvatar;
      session.modal.querySelectorAll('[data-profile-avatar]').forEach(control => {
        control.setAttribute('aria-pressed', String(control === target));
      });
      return;
    }
    const action = target.dataset.profileAction;
    if (!action) return;
    event.preventDefault();
    if (action === 'close') return finish(session);
    if (action === 'new') return saveName(session, false);
    if (action === 'update') return saveName(session, true);
    if (action === 'delete') return confirmDelete(session);
    if (action === 'confirm-delete') return removeProfile(session);
    if (action === 'cancel-delete') { edit(session); return focus(session, '[data-profile-action="delete"]'); }
    if (action === 'back') {
      const id = session.previous.id;
      list(session);
      return focus(session, '[data-profile-action="manage"][data-profile-id="' + id + '"]');
    }
    if (action === 'more') {
      const oldLimit = session.limit;
      session.limit += batchSize;
      session.modal.querySelector('[data-profile-list]').innerHTML = listRows(session, readRecords());
      session.modal.querySelectorAll('[data-profile-action="use"]')[oldLimit]?.focus();
      return;
    }
    const record = resolve(session, action === 'duplicate' ? session.duplicateId : target.dataset.profileId);
    if (!record) return;
    if (action === 'use') applyRecord(session, record);
    else if (action === 'manage' || action === 'duplicate') manage(session, record, action === 'duplicate');
  }

  function open(slot, options = {}) {
    if (active || !Number.isInteger(slot) || slot < 0 || slot > 11 || !characters()) return false;
    const modal = document.getElementById('modal');
    if (!modal) return false;
    const session = {slot, options, modal, opener:document.activeElement?.closest?.('button'), view:'list', createName:cleanName(options.name),
      search:'', limit:batchSize, duplicateId:'', busy:false};
    active = session;
    session.events = {
      click: event => click(session, event),
      input: event => {
        if (event.target.id === 'kp-profile-name') {
          if (session.view === 'list') session.createName = event.target.value;
          else session.editName = event.target.value;
          feedback(session,'');
        } else if (event.target.id === 'kp-profile-search') {
          session.search = event.target.value;
          session.limit = batchSize;
          modal.querySelector('[data-profile-list]').innerHTML = listRows(session, readRecords());
        }
      },
      keydown: event => {
        if (event.key === 'Enter' && !event.isComposing && event.target.id === 'kp-profile-name') {
          event.preventDefault();
          saveName(session, session.view === 'edit');
        }
      },
      cancel: event => { event.preventDefault(); finish(session); },
      close: () => finish(session, undefined, '', true)
    };
    modal.classList.add('kp-profile-dialog');
    list(session);
    for (const [type, handler] of Object.entries(session.events)) modal.addEventListener(type, handler);
    // Keep the keyboard closed on phones until the user chooses the name field.
    const heading = modal.querySelector('.modal-head h2');
    if (heading) { heading.tabIndex = -1; heading.focus({preventScroll:true}); }
    return true;
  }

  return {open};
})();
