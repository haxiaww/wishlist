(() => {
  'use strict';

  /* ---------- little helpers ---------- */
  // black glints that flicker around an icon on hover
  // a long, straight four-ray sparkle (a plain + : no diagonals, never rotated)
  const GLINT = '<svg viewBox="-10 -10 20 20"><path d="M0-10L.55-.55L7.5 0L.55.55L0 10L-.55.55L-7.5 0L-.55-.55Z"/></svg>';
  // hover: a few soft + sparkles and some round glitter specks twinkling around the icon
  const HAUNT = '<span class="haunt" aria-hidden="true">' +
    Array.from({ length: 6 }, (_, i) => {
      const a = i * 2.4 + 0.5, r = 52 + ((i * 37) % 26);
      const x = Math.round(Math.cos(a) * r), y = Math.round(Math.sin(a) * r * 0.9) - 6;
      const sz = 34 + ((i * 7) % 28), d = (2.6 + ((i * 3) % 7) * 0.25).toFixed(2), w = (-((i * 0.83) % 3)).toFixed(2);
      return `<i class="gl" style="left:${x}px;top:${y}px;--s:${sz}px;--d:${d}s;--w:${w}s">${GLINT}</i>`;
    }).join('') +
    Array.from({ length: 14 }, (_, i) => {
      const a = i * 1.9 + 0.2, r = 40 + ((i * 29) % 40);
      const x = Math.round(Math.cos(a) * r), y = Math.round(Math.sin(a) * r * 0.9) - 6;
      const d = (1.8 + ((i * 7) % 9) * 0.2).toFixed(2), w = (-((i * 0.47) % 3)).toFixed(2);
      return `<i class="dot${i % 3 ? '' : ' lit'}" style="left:${x}px;top:${y}px;--s:${2 + (i % 3)}px;--d:${d}s;--w:${w}s"></i>`;
    }).join('') + '</span>';

  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (ch) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));
  const hash = (str) => {
    let h = 2166136261;
    for (const ch of String(str)) { h ^= ch.charCodeAt(0); h = Math.imul(h, 16777619); }
    return h >>> 0;
  };
  const mobile = matchMedia('(max-width: 700px)');
  const ICON_W = 112, ICON_H = 160;

  function safeLink(u) {
    u = String(u || '').trim();
    if (!u) return '';
    if (!/^[a-z][a-z0-9+.-]*:/i.test(u)) u = 'https://' + u;
    return /^https?:\/\//i.test(u) ? u : '';
  }
  const safeImg = (u) => (/^data:image\//i.test(String(u || '')) || /^\/api\/img\?k=[a-f0-9]{64}$/.test(String(u || '')) ? u : safeLink(u));
  // photos kept inside the saved wishlist (local mode) are long data: URLs; turn each into an in-memory blob: URL once,
  // so pages stay light and the browser decodes every photo only one time
  const blobSrc = new Map();
  const photoSrc = (u) => {
    const src = safeImg(u);
    if (!src || !src.startsWith('data:')) return src;
    let b = blobSrc.get(src);
    if (!b) {
      try {
        const [head, data] = src.split(',');
        const bin = atob(data), bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        b = URL.createObjectURL(new Blob([bytes], { type: head.slice(5).split(';')[0] }));
      } catch { b = src; }
      blobSrc.set(src, b);
    }
    return b;
  };
  const priceNum = (p) => {
    const m = String(p || '').replace(/,/g, '').match(/\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : null;
  };

  /* ---------- state ---------- */
  const DEFAULT = () => ({
    version: 2,
    lists: [
      { id: 'clothes', name: 'clothes', icon: 'st:real14', img: null, x: 0.04, y: 0.04, tilt: -4 },
      { id: 'accessories', name: 'accessories', icon: 'st:real11', img: null, x: 0.17, y: 0.3, tilt: 3 },
      { id: 'perfume', name: 'perfume', icon: 'st:real15', img: null, x: 0.05, y: 0.6, tilt: -2 },
      { id: 'cocktails', name: 'cocktails', icon: 'st:real05', img: null, x: 0.2, y: 0.9, tilt: 4 },
    ],
    wishes: [],
    seal: { x: 0.36, y: 0.06 },
  });

  let state;
  const getList = (id) => state.lists.find((l) => l.id === id);
  const getWish = (id) => state.wishes.find((w) => w.id === id);

  /* ---------- where the wishlist lives ----------
     online  (on Vercel): one shared wishlist for everyone, read-only until unlocked with the passcode
     local   (no server, e.g. a plain localhost preview): saved in this browser only, always editable */
  let mode = 'local';
  let onlineEmpty = false; // true until the shared wishlist has been saved once
  let passcode = '';
  const canEdit = () => mode === 'local' || !!passcode;

  function applyAccess() {
    document.body.classList.toggle('readonly', !canEdit());
    document.body.classList.toggle('online', mode === 'online');
    const k = $('#keyBtn');
    if (k) { k.hidden = false; // shown in the local preview too, so it can be seen and tried
      k.title = passcode ? 'editing unlocked (click to lock)' : 'unlock editing'; k.classList.toggle('on', !!passcode); }
  }

  // a click handler that ignores further clicks until it has finished (double-clicks, impatient re-clicks)
  const once = (fn) => {
    let running = false;
    return async (...args) => {
      if (running) return;
      running = true;
      try { return await fn(...args); } finally { running = false; }
    };
  };

  const api = (path, opts = {}) => fetch(path, {
    ...opts, headers: { ...(opts.headers || {}), ...(passcode ? { 'x-passcode': passcode } : {}) },
  });

  // photos are uploaded once (content-addressed) and the wishlist stores their /api/img link
  async function uploadImages() {
    for (const o of [...state.lists, ...state.wishes]) {
      if (!o.img || !o.img.startsWith('data:')) continue;
      const r = await api('/api/img', { method: 'POST', body: o.img });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(j.error || 'image upload failed');
      o.img = j.url;
    }
  }

  // Saves go out one at a time. Changes made while one is on its way are sent together in a single save after it
  // (it always sends the latest wishlist), so quick clicks never pile up requests. A busy server gets two retries.
  let saveTimer = null, saving = Promise.resolve(), pushQueued = false;
  const retryable = (status) => status === 429 || status >= 500;
  async function pushOnce() {
    await uploadImages();
    const r = await api('/api/wishes', { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ state }) });
    if (r.status === 401) { lock(); throw Object.assign(new Error('the passcode no longer works'), { final: true }); }
    if (!r.ok) throw Object.assign(new Error((await r.json().catch(() => ({}))).error || r.statusText), { final: !retryable(r.status) });
  }
  function pushOnline() {
    if (pushQueued) return saving; // a save is already waiting to go: it will carry this change too
    pushQueued = true;
    saving = saving.then(async () => {
      pushQueued = false;
      for (let tries = 1; ; tries++) {
        try {
          await pushOnce();
          onlineEmpty = false;
          renderAll();
          return;
        } catch (err) {
          if (err.final || tries >= 3) { toast('could not save ☹ ' + err.message); return; }
          await new Promise((r) => setTimeout(r, 1500 * tries));
        }
      }
    });
    return saving;
  }

  function save() {
    if (mode === 'local') return Store.set('state', state).catch((err) => toast('could not save ☹ ' + err.message));
    if (!passcode) return Promise.resolve();
    clearTimeout(saveTimer);
    return new Promise((res) => { saveTimer = setTimeout(() => pushOnline().then(res), 400); });
  }

  async function tryUnlock(code) {
    const prev = passcode;
    passcode = code;
    const r = await api('/api/wishes', { method: 'POST' }).catch(() => null);
    if (r && r.ok) { localStorage.setItem('wg:pass', code); applyAccess(); renderAll(); return true; }
    passcode = prev;
    const j = r ? await r.json().catch(() => ({})) : {};
    throw new Error(j.error || 'could not reach the server');
  }
  async function recheckPass(code, tries = 3) {
    const r = await api('/api/wishes', { method: 'POST' }).catch(() => null);
    if (passcode !== code) return; // locked or changed meanwhile
    if (r && r.ok) { bringLocalOnline(); return; }
    if (r && r.status === 401) { lock(); toast('the passcode was changed ☾ unlock again with the new one'); return; }
    if (tries > 1) setTimeout(() => recheckPass(code, tries - 1), 4000); // server hiccup: keep it, try again
  }
  function lock() {
    passcode = '';
    localStorage.removeItem('wg:pass');
    applyAccess();
    renderAll();
  }

  /* ---------- toast + ask ---------- */
  let toastT;
  function toast(msg) {
    const t = $('#toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastT);
    toastT = setTimeout(() => t.classList.remove('show'), 2600);
  }

  function ask(msg, yes = 'yes', no = 'no') {
    const d = $('#askDialog');
    $('#askText').textContent = msg;
    $('#askYes').textContent = yes;
    $('#askNo').textContent = no;
    d.returnValue = '';
    d.showModal();
    return new Promise((res) => d.addEventListener('close', () => res(d.returnValue === 'yes'), { once: true }));
  }

  /* ---------- images ---------- */
  function readImage(file, max) {
    return new Promise((res, rej) => {
      if (!file || !file.type.startsWith('image/')) return rej(new Error('that is not an image'));
      if (file.type === 'image/gif' || file.type === 'image/svg+xml') {
        // keep sparkly gifs animated
        const r = new FileReader();
        r.onload = () => res(r.result);
        r.onerror = () => rej(r.error);
        r.readAsDataURL(file);
        return;
      }
      const url = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const cv = document.createElement('canvas');
        cv.width = Math.max(1, Math.round(img.naturalWidth * k));
        cv.height = Math.max(1, Math.round(img.naturalHeight * k));
        cv.getContext('2d').drawImage(img, 0, 0, cv.width, cv.height);
        URL.revokeObjectURL(url);
        let out = cv.toDataURL('image/webp', 0.86); // keeps transparency
        if (!out.startsWith('data:image/webp')) out = cv.toDataURL('image/png');
        res(out);
      };
      img.onerror = () => { URL.revokeObjectURL(url); rej(new Error('could not read that image')); };
      img.src = url;
    });
  }

  /* ---------- desktop icons ---------- */
  function setPos(el, p) {
    el.style.setProperty('--x', p.x);
    el.style.setProperty('--y', p.y);
  }

  function draggable(el, pos, onOpen) {
    let start = null, moved = false;
    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 || mobile.matches || !canEdit()) return; // visitors can open icons, not move them
      start = { x: e.clientX, y: e.clientY, l: el.offsetLeft, t: el.offsetTop };
      moved = false;
      el.setPointerCapture(e.pointerId);
    });
    el.addEventListener('pointermove', (e) => {
      if (!start) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      if (!moved && Math.hypot(dx, dy) < 5) return;
      moved = true;
      el.classList.add('dragging');
      const d = $('#desktop');
      pos.x = clamp((start.l + dx) / Math.max(1, d.clientWidth - ICON_W), 0, 1);
      pos.y = clamp((start.t + dy) / Math.max(1, d.clientHeight - ICON_H), 0, 1);
      setPos(el, pos);
    });
    const end = () => {
      if (!start) return;
      start = null;
      el.classList.remove('dragging');
      if (moved) save();
    };
    el.addEventListener('pointerup', end);
    el.addEventListener('pointercancel', end);
    el.addEventListener('click', (e) => {
      if (moved) { moved = false; e.preventDefault(); return; }
      onOpen();
    });
  }

  function renderDesktop() {
    const d = $('#desktop');
    d.textContent = '';
    for (const l of state.lists) {
      const el = document.createElement('button');
      el.type = 'button';
      el.className = 'icon';
      el.dataset.id = l.id;
      el.style.setProperty('--tilt', (l.tilt || 0) + 'deg');
      setPos(el, l);
      el.innerHTML =
        `<span class="art">${l.img ? `<img src="${esc(photoSrc(l.img))}" alt="" draggable="false">` : CutPaper.svg(l.icon, hash(l.id))}</span>` +
        `<span class="label">${esc(l.name)}</span><span class="count"></span>` + HAUNT;
      draggable(el, l, () => openWindow(l.id));
      d.append(el);
    }
    const s = document.createElement('button');
    s.type = 'button';
    s.className = 'icon new';
    s.style.setProperty('--tilt', '-6deg');
    setPos(s, state.seal);
    s.innerHTML = `<span class="art">${CutPaper.seal()}</span><span class="label">+ new wishlist</span>` + HAUNT;
    draggable(s, state.seal, () => openListDialog());
    d.append(s);
    updateCounts();
  }

  function updateCounts() {
    for (const el of $$('.icon[data-id]')) {
      const n = state.wishes.filter((w) => w.listId === el.dataset.id && !w.granted).length;
      $('.count', el).textContent = n ? `${n} wish${n === 1 ? '' : 'es'}` : 'empty';
    }
  }

  /* ---------- windows ---------- */
  const openWins = new Map();
  let z = 10;

  function addCorners(el) {
    for (const k of ['tl', 'tr', 'bl', 'br']) {
      const c = document.createElement('span');
      c.className = 'corner ' + k;
      const vine = document.body.dataset.vine || new URLSearchParams(location.search).get('vine');
      c.innerHTML = CutPaper.CORNERS[vine] || CutPaper.CORNER;
      el.prepend(c);
    }
  }

  function focusWin(w) {
    w.style.zIndex = ++z;
  }

  function closeWin(w) {
    openWins.delete(w.dataset.id);
    w.remove();
  }

  function openWindow(listId, tab) {
    const existing = openWins.get(listId);
    if (existing) {
      if (tab) existing.dataset.tab = tab;
      renderWindow(existing);
      focusWin(existing);
      return existing;
    }
    const l = getList(listId);
    if (!l) return null;

    const w = document.createElement('section');
    w.className = 'win';
    w.dataset.id = listId;
    w.dataset.tab = tab || 'wanted';
    w.dataset.sort = 'new';
    w.setAttribute('aria-label', l.name + ' wishlist');
    w.innerHTML = `
      <header class="titlebar">
        <div class="lights">
          <button type="button" class="light close" title="close" aria-label="close">✕</button>
          <button type="button" class="light zoom" title="bigger / smaller" aria-label="resize">◇</button>
          <button type="button" class="light edit-list" title="edit this wishlist" aria-label="edit this wishlist">✎</button>
        </div>
        <h2 class="win-title"></h2>
      </header>
      <div class="toolbar">
        <div class="tabs" role="tablist">
          <button type="button" role="tab" data-tab="wanted">coveting <b></b></button>
          <button type="button" role="tab" data-tab="granted">came true ✧ <b></b></button>
        </div>
        <label class="sort">sort
          <select>
            <option value="new">newest</option>
            <option value="want">most wanted</option>
            <option value="low">cheapest</option>
            <option value="high">priciest</option>
          </select>
        </label>
        <button type="button" class="btn add-here">✧ conjure a wish</button>
      </div>
      <div class="grid"></div>`;
    addCorners(w);

    const host = $('#windows');
    const ww = Math.min(880, innerWidth - 40);
    const n = openWins.size;
    w.style.left = clamp(innerWidth * 0.34, 150, Math.max(20, innerWidth - ww - 24)) + (n % 5) * 28 + 'px';
    w.style.top = 20 + (n % 5) * 28 + 'px';

    w.addEventListener('pointerdown', () => focusWin(w));
    $('.close', w).addEventListener('click', () => closeWin(w));
    $('.zoom', w).addEventListener('click', () => w.classList.toggle('max'));
    $('.titlebar', w).addEventListener('dblclick', (e) => { if (!e.target.closest('button')) w.classList.toggle('max'); });
    $('.edit-list', w).addEventListener('click', () => openListDialog(getList(w.dataset.id)));
    $('.add-here', w).addEventListener('click', () => openWishDialog(w.dataset.id));
    for (const b of $$('.tabs button', w)) {
      b.addEventListener('click', () => { w.dataset.tab = b.dataset.tab; renderWindow(w); });
    }
    $('select', w).addEventListener('change', (e) => { w.dataset.sort = e.target.value; renderWindow(w); });
    spellSelect($('select', w));
    $('.grid', w).addEventListener('click', onCardClick);
    $('.grid', w).addEventListener('keydown', (e) => {
      if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('card')) { e.preventDefault(); openWishView(e.target.dataset.id); }
    });
    dragWin(w);

    host.append(w);
    openWins.set(listId, w);
    renderWindow(w);
    focusWin(w);
    return w;
  }

  function dragWin(w) {
    const bar = $('.titlebar', w);
    let s = null;
    bar.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button') || mobile.matches || w.classList.contains('max')) return;
      s = { x: e.clientX, y: e.clientY, l: w.offsetLeft, t: w.offsetTop };
      bar.setPointerCapture(e.pointerId);
    });
    bar.addEventListener('pointermove', (e) => {
      if (!s) return;
      const host = $('#windows');
      w.style.left = clamp(s.l + e.clientX - s.x, 80 - w.offsetWidth, host.clientWidth - 80) + 'px';
      w.style.top = clamp(s.t + e.clientY - s.y, 0, host.clientHeight - 50) + 'px';
    });
    const end = () => { s = null; };
    bar.addEventListener('pointerup', end);
    bar.addEventListener('pointercancel', end);
  }

  const EMPTY = {
    wanted: 'nothing here yet… the cauldron is cold.',
    granted: 'no wishes have come true here… yet ✧',
  };

  function renderWindow(w) {
    const l = getList(w.dataset.id);
    if (!l) { closeWin(w); return; }
    $('.win-title', w).textContent = l.name;
    w.setAttribute('aria-label', l.name + ' wishlist');

    const all = state.wishes.filter((x) => x.listId === l.id);
    const wanted = all.filter((x) => !x.granted);
    const granted = all.filter((x) => x.granted);
    const tab = w.dataset.tab;
    for (const b of $$('.tabs button', w)) {
      b.setAttribute('aria-selected', String(b.dataset.tab === tab));
      $('b', b).textContent = b.dataset.tab === 'wanted' ? wanted.length : granted.length;
    }

    const items = (tab === 'granted' ? granted : wanted).slice();
    const sort = w.dataset.sort;
    if (sort === 'new') items.sort((a, b) => b.created - a.created);
    if (sort === 'want') items.sort((a, b) => b.want - a.want || b.created - a.created);
    if (sort === 'low' || sort === 'high') {
      const dir = sort === 'low' ? 1 : -1;
      items.sort((a, b) => {
        const pa = priceNum(a.price), pb = priceNum(b.price);
        if (pa === null) return pb === null ? 0 : 1; // no price goes last
        if (pb === null) return -1;
        return (pa - pb) * dir;
      });
    }

    $('.grid', w).innerHTML = items.length
      ? items.map(cardHTML).join('')
      : `<p class="empty">${EMPTY[tab]}</p>`;
  }


  // your ornate frames (assets/bg); hole = the opening, as fractions of the frame image
  const FRAMES = [
    { src: 'frame-silver', w: 670, h: 875, hole: [0.1791, 0.1463, 0.8224, 0.8571], shape: 'oval' },
    { src: 'frame-baroque', w: 639, h: 744, hole: [0.2081, 0.1667, 0.8122, 0.8226], shape: 'oval' },
    { src: 'frame-dark', w: 675, h: 776, hole: [0.0978, 0.0928, 0.9037, 0.9188], shape: 'oval' },
    { src: 'frame-rect', w: 335, h: 536, hole: [0.2687, 0.278, 0.7194, 0.7612], shape: 'rect' },
  ];

  function cardHTML(x) {
    const tilt = (((hash(x.id) % 7) - 3) * 0.6).toFixed(1);
    return `<article class="card${x.granted ? ' granted' : ''}" data-id="${esc(x.id)}" style="--tilt:${tilt}deg"
      tabindex="0" role="button" aria-label="open ${esc(x.title)}">
      ${portraitHTML(x)}
      <div class="plaque">
        <h3>${esc(x.title)}</h3>
        <div class="meta"><span class="price">${esc(x.price || '')}</span>${wantHTML(x)}</div>
      </div>
    </article>`;
  }

  const wantHTML = (x) => `<span class="want" title="want: ${x.want}/5">${'☾'.repeat(x.want)}<i>${'☾'.repeat(5 - x.want)}</i></span>`;

  // where a photo sits in its frame: --px/--py is the point it is centred on (percent), --z how far it is zoomed
  const num = (v, d) => (Number.isFinite(+v) ? +v : d);
  const cleanCrop = (c) => c && typeof c === 'object' ? { x: clamp(num(c.x, 50), 0, 100), y: clamp(num(c.y, 50), 0, 100), z: clamp(num(c.z, 1), 1, 4) } : null;
  const cropStyle = (c) => c ? `--px:${c.x.toFixed(1)}%;--py:${c.y.toFixed(1)}%;--z:${c.z.toFixed(2)}` : '';
  // the baroque frame with the photo behind its glass
  function portraitHTML(x) {
    const fr = FRAMES.find((f) => f.src === 'frame-baroque'); // one frame for every wish
    const [hl, ht, hr, hb] = fr.hole;
    const img = photoSrc(x.img);
    return `<div class="hang" style="--ar:${fr.w}/${fr.h};--hl:${hl};--ht:${ht};--hr:${hr};--hb:${hb}">
        <div class="pic ${fr.shape}">${img ? `<img src="${esc(img)}" alt="" decoding="async" style="${cropStyle(x.crop)}">` : '<span class="nopic">☾</span>'}<span class="glass" aria-hidden="true"><i>${GLINT}</i><i>${GLINT}</i></span></div>
        <img class="frame-img" src="assets/bg/${fr.src}.webp" alt="" draggable="false">
      </div>`;
  }

  function onCardClick(e) {
    const card = e.target.closest('.card');
    if (card) openWishView(card.dataset.id);
  }

  // tilting a framed wish under a lamp: the pointer gently turns the frame, and the light on the glass
  // and the carved frame slides the other way, slowly (the easing lives in CSS)
  let tilted = null;
  document.addEventListener('pointermove', (e) => {
    // an opened tarot card tilts as a whole once it has turned over; otherwise a framed photo
    const hang = e.target.closest?.('body[data-view="tarot"] #wishView.dealt .frame') || e.target.closest?.('.card .hang, .view-art .hang');
    if (tilted && tilted !== hang) { tilted.style.setProperty('--mx', 0); tilted.style.setProperty('--my', 0); }
    tilted = hang;
    if (!hang) return;
    const r = hang.getBoundingClientRect();
    const clamp = (v) => Math.max(-1, Math.min(1, v)).toFixed(3);
    hang.style.setProperty('--mx', clamp(((e.clientX - r.left) / r.width) * 2 - 1));
    hang.style.setProperty('--my', clamp(((e.clientY - r.top) / r.height) * 2 - 1));
  }, { passive: true });

  /* ---------- a wish, opened ---------- */
  const vd = $('#wishView');
  vd.insertAdjacentHTML('beforeend', '<div class="view-back" aria-hidden="true"></div>');
  $('.frame', vd).insertAdjacentHTML('beforeend', `<div class="view-garland" aria-hidden="true">
      <svg viewBox="0 0 400 110" preserveAspectRatio="none"><path d="M-8 20 C 60 78, 130 92, 200 64 S 330 30, 408 74" fill="none" stroke="#5a4426" stroke-width="2" stroke-linecap="round"/>
        <path d="M-8 20 C 60 78, 130 92, 200 64 S 330 30, 408 74" fill="none" stroke="rgba(230,205,150,.35)" stroke-width=".6" transform="translate(0,-.8)"/></svg>
      ${[[4, 20, 58, 0], [27, 72, 44, 1], [50, 60, 70, 2], [72, 46, 46, 0], [95, 66, 54, 1]].map(([x, y, w, k], i) =>
        `<i style="left:${x}%;top:${y}%;width:${w}px;--wob:${(3.2 + i * 0.7).toFixed(1)}s;--del:${(i * 0.12).toFixed(2)}s;--tw:${(2.6 + ((i * 7) % 5) * 0.45).toFixed(2)}s">${starImg(k)}</i>`).join('')}
    </div>`);
  let viewing = null;
  function openWishView(id) {
    const x = getWish(id);
    if (!x) return;
    viewing = x;
    const link = safeLink(x.link);
    $('.view-art', vd).innerHTML = portraitHTML(x);
    $('.view-list', vd).textContent = getList(x.listId)?.name || '';
    // "black swan" title: the last word large, the rest small and slanted
    const words = (x.title || 'a nameless wish').trim().split(/\s+/);
    const last = words.pop();
    $('#viewTitle .t1').textContent = words.join(' ');
    $('#viewTitle .t2').textContent = last;
    const listName = getList(x.listId)?.name || 'wishes';
    const n = Math.max(1, state.wishes.filter((w) => w.listId === x.listId).indexOf(x) + 1);
    $('.view-num', vd).textContent = roman(n);
    $('.view-bar-title', vd).textContent = `${listName}.wish`;
    const folio = vd.querySelectorAll('.view-folio span');
    folio[0].textContent = `— ${n * 2} —`;
    folio[1].textContent = `— ${n * 2 + 1} —`;
    $('.view-stars', vd).innerHTML = starsHTML(hash(x.id));
    $('.view-print', vd).textContent = PRINT.repeat(6);
    $('.view-meta .price', vd).textContent = x.price || '';
    $('.view-meta .want', vd)?.remove();
    $('.view-meta', vd).insertAdjacentHTML('beforeend', wantHTML(x));
    const note = $('.view-note', vd);
    note.textContent = x.note || '';
    note.hidden = !x.note;
    const visit = $('.view-visit', vd);
    visit.hidden = !link;
    if (link) visit.href = link; else visit.removeAttribute('href');
    $('[data-act="grant"]', vd).textContent = x.granted ? '↺ back on the wishlist' : '✧ it came true';
    $('.view-tools', vd).hidden = !canEdit();
    vd.classList.toggle('granted', !!x.granted);
    if (!vd.open) { summon(); vd.showModal(); starfall(); }
  }
  // once the card has turned over it is free to tilt under the lamp
  vd.addEventListener('animationend', (e) => { if (e.animationName === 'deal-front') vd.classList.add('dealt'); });

  /* the card arrives in a three-card spread: two more backs are laid beside it and slip away */
  function summon() {
    let el = $('.view-summon', vd);
    if (!el) { el = document.createElement('div'); el.className = 'view-summon'; el.setAttribute('aria-hidden', 'true'); vd.append(el); }
    const bg = getComputedStyle($('.view-back', vd)).backgroundImage.replace(/"/g, "'");
    const tw = GLINT; // thin black four-point stars, like the glints on the frame glass
    el.innerHTML = `<i class="s-card l" style="background-image:${bg}"></i><i class="s-card r" style="background-image:${bg}"></i>` +
      [[-34, 8, 0], [118, 18, .1], [-20, 70, .22], [126, 62, .05], [50, -8, .16], [8, 96, .3], [92, 100, .12]]
        .map(([x, y, d]) => `<i class="s-tw" style="left:${x}%;top:${y}%;animation-delay:${d}s">${tw}</i>`).join('');
  }
  vd.addEventListener('close', () => vd.classList.remove('dealt'));
  vd.addEventListener('click', (e) => {
    if (e.target === vd) return vd.close(); // click outside the card
    const b = e.target.closest('button[data-act]');
    if (b && viewing && canEdit()) wishAct(viewing, b.dataset.act);
  });

  const roman = (n) => [[10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']].reduce((o, [v, r]) => { while (n >= v) { o += r; n -= v; } return o; }, '');
  // faint print behind the page, like text bleeding through an old book
  const PRINT = 'and on the night the moon came down to the water she asked it for one thing only, a small thing, ' +
    'a thing to keep in a drawer lined with velvet; the moon said that wanting is a kind of light and that light ' +
    'is never wasted, only carried somewhere else, so she wrote the wish in plum ink and closed the book on it ' +
    'and waited the way one waits for snow. ';
  const STAR5 = 'M12 2.5l2.5 6.6 7 .4-5.5 4.4 1.9 6.8L12 16.9l-5.9 3.8 1.9-6.8-5.5-4.4 7-.4z';
  // stars scattered like ink: outlined, filled, asterisks and four-ray glints; the same for a wish every time
  function starsHTML(seed) {
    let r = seed || 7;
    const rnd = () => ((r = (r * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff);
    return Array.from({ length: 34 }, (_, i) => {
      const k = i % 5, s = 7 + rnd() * (k === 0 ? 16 : 9), x = rnd() * 100, y = rnd() * 100, rot = (rnd() * 60 - 30).toFixed(0);
      const d = (2.5 + rnd() * 4).toFixed(2), w = (-rnd() * 6).toFixed(2);
      const shape = k === 0 || k === 3 ? `<path d="${STAR5}" fill="none" stroke="currentColor" stroke-width="1.3"/>`
        : k === 1 ? `<path d="${STAR5}" fill="currentColor"/>`
        : k === 2 ? '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/>'
        : '<path d="M12 1.5l1.2 9.3 9.3 1.2-9.3 1.2-1.2 9.3-1.2-9.3-9.3-1.2 9.3-1.2z" fill="currentColor"/>';
      return `<svg viewBox="0 0 24 24" style="left:${x.toFixed(1)}%;top:${y.toFixed(1)}%;width:${s.toFixed(0)}px;--r:${rot}deg;--d:${d}s;--w:${w}s">${shape}</svg>`;
    }).join('');
  }

  // brass eight-point stars drifting down while the card settles (as in a tarot spread)
  // gold stars cut from the references, falling slowly and turning
  function starImg(i) {
    const names = ['star-plain', 'star-spiral', 'star-big'];
    return `<img class="glowstar" src="assets/tarot/${names[i % names.length]}-glow.webp" alt="" draggable="false">`; // glow baked in
  }
  // CSS animations whose keyframes use var() (each particle's own path) are recomputed on the main thread every
  // frame and can't run on the compositor. bake() re-runs them through the Web Animations API with the variables
  // filled in for that element, so they become plain transform/opacity animations the GPU plays by itself.
  // The keyframes in style.css stay the single source of truth for how things move.
  const kfCache = new Map();
  function keyframesRule(name) {
    if (kfCache.has(name)) return kfCache.get(name);
    let found = null;
    for (const sheet of document.styleSheets) {
      let rules; try { rules = sheet.cssRules; } catch { continue; }
      for (const r of rules) if (r.type === CSSRule.KEYFRAMES_RULE && r.name === name) found = r;
    }
    kfCache.set(name, found);
    return found;
  }
  const secs = (t) => (t.endsWith('ms') ? parseFloat(t) : parseFloat(t) * 1000);
  function bake(el) {
    if (!el.animate) return;
    const cs = getComputedStyle(el);
    const names = cs.animationName.split(',').map((s) => s.trim());
    const pick = (list, i) => { const a = list.split(/,(?![^(]*\))/).map((s) => s.trim()); return a[i % a.length]; };
    const fill = (text) => text.replace(/var\((--[\w-]+)\s*(?:,\s*([^()]*))?\)/g, (_, v, d) => cs.getPropertyValue(v).trim() || (d || '0').trim());
    let baked = false;
    const left = names.map((name, i) => {
      const rule = name !== 'none' && keyframesRule(name);
      if (!rule || ![...rule.cssRules].some((k) => k.cssText.includes('var('))) return name;
      const frames = [];
      for (const k of rule.cssRules) {
        const props = {};
        for (const p of k.style) props[p.replace(/-([a-z])/g, (_, c) => c.toUpperCase())] = fill(k.style.getPropertyValue(p));
        for (const key of k.keyText.split(',')) {
          const t = key.trim();
          frames.push({ offset: t === 'from' ? 0 : t === 'to' ? 1 : parseFloat(t) / 100, ...props });
        }
      }
      frames.sort((a, b) => a.offset - b.offset);
      const iter = pick(cs.animationIterationCount, i);
      el.animate(frames, {
        duration: secs(pick(cs.animationDuration, i)), delay: secs(pick(cs.animationDelay, i)),
        iterations: iter === 'infinite' ? Infinity : +iter, direction: pick(cs.animationDirection, i),
        easing: pick(cs.animationTimingFunction, i), fill: pick(cs.animationFillMode, i),
      });
      baked = true;
      return 'none';
    });
    if (baked) el.style.animationName = left.join(', ');
  }

  let fallTimer = 0;
  function starfall() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let fall = $('.view-fall', vd);
    if (!fall) { fall = document.createElement('div'); fall.className = 'view-fall'; fall.setAttribute('aria-hidden', 'true'); vd.append(fall); }
    // spread across the whole width: one star per band, jittered, so no stretch of sky is left empty
    const n = Math.max(12, Math.min(26, Math.round(innerWidth / 80)));
    fall.innerHTML = Array.from({ length: n }, (_, i) => {
      const x = (i + 0.15 + Math.random() * 0.7) / n * 100, s = 34 + Math.random() * (i % 3 ? 36 : 66);
      const fy = 60 + Math.random() * 50, sx = (Math.random() - 0.5) * 160, rot = (Math.random() - 0.5) * 120;
      const d = 5.5 + Math.random() * 3.5, w = Math.random() * 2.6, wob = 2 + Math.random() * 1.8;
      return `<i style="left:${x.toFixed(1)}%;width:${s.toFixed(0)}px;--fy:${fy.toFixed(0)}vh;--sx:${sx.toFixed(0)}px;--rot:${rot.toFixed(0)}deg;--d:${d.toFixed(2)}s;--w:${w.toFixed(2)}s;--wob:${wob.toFixed(2)}s">${starImg(i)}</i>`;
    }).join('');
    fall.querySelectorAll('i').forEach(bake);
    clearTimeout(fallTimer);
    fallTimer = setTimeout(() => { fall.innerHTML = ''; }, 9000);
  }

  const wishAct = once(async (wish, act) => {
    if (act === 'edit') { vd.close(); openWishDialog(wish.listId, wish); }
    if (act === 'grant') {
      wish.granted = !wish.granted;
      wish.grantedAt = wish.granted ? Date.now() : null;
      save();
      renderAll();
      if (vd.open) openWishView(wish.id);
      toast(wish.granted ? '✧ a wish came true ✧' : 'back on the wishlist ☾');
    }
    if (act === 'banish') {
      vd.close();
      if (!(await ask(`banish “${wish.title}”?`, 'banish', 'keep it'))) return;
      state.wishes = state.wishes.filter((x) => x !== wish);
      renderAll();
      save();
    }
  });

  function renderAll() {
    openWins.forEach(renderWindow);
    updateCounts();
  }

  /* ---------- wish dialog ---------- */
  const wd = $('#wishDialog');
  const wf = $('#wishForm');
  let editingWish = null;
  let pendingImg = null;
  let crop = { x: 50, y: 50, z: 1 };
  let want = 3;

  const moonsRow = $('#moons');
  for (let v = 1; v <= 5; v++) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = '☾';
    b.dataset.v = v;
    b.setAttribute('aria-label', `want ${v} of 5`);
    b.addEventListener('click', () => setWant(v));
    moonsRow.append(b);
  }
  function setWant(v) {
    want = v;
    for (const b of $$('button', moonsRow)) {
      const on = +b.dataset.v <= v;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(+b.dataset.v === v));
    }
  }

  function showPreview(src) {
    const img = $('#dropPreview');
    const ok = !!safeImg(src);
    img.hidden = !ok;
    $('#dropHint').hidden = ok;
    $('#dropClear').hidden = !ok;
    if (ok) img.src = safeImg(src);
    else img.removeAttribute('src');
    $('#drop').classList.toggle('has-img', ok);
    $('#drop').title = ok ? 'double-click the photo to move or resize it' : '';
    endTf();
    paintCrop();
  }
  // at most one repaint per frame: a mouse can send several hundred moves a second
  let cropRaf = 0, cropGeom = null;
  function paintCrop(g) {
    cropGeom = g || null;
    if (!cropRaf) cropRaf = requestAnimationFrame(paintCropNow);
  }
  function paintCropNow() {
    cropRaf = 0;
    $('#dropPreview').setAttribute('style', cropStyle(crop));
    if (!$('#dropTf').hidden) placeTf(cropGeom);
  }
  const newCrop = () => { crop = { x: 50, y: 50, z: 1 }; };

  async function takeWishFile(file) {
    try {
      pendingImg = await readImage(file, 1400);
      wf.imgUrl.value = '';
      newCrop();
      showPreview(pendingImg);
    } catch (err) {
      toast(err.message);
    }
  }

  function openWishDialog(listId, wish) {
    if (!canEdit()) return;
    if (!state.lists.length) { toast('make a wishlist first ☾'); openListDialog(); return; }
    editingWish = wish || null;
    pendingImg = wish?.img || null;
    crop = wish?.crop ? { ...wish.crop } : { x: 50, y: 50, z: 1 };
    wf.reset();
    wf.listId.innerHTML = state.lists.map((l) => `<option value="${esc(l.id)}">${esc(l.name)}</option>`).join('');
    wf.listId.value = wish?.listId || (getList(listId) ? listId : state.lists[0].id);
    if (!wf.listId._sync) spellSelect(wf.listId);
    wf.listId._sync();
    wf.title.value = wish?.title || '';
    wf.link.value = wish?.link || '';
    wf.price.value = wish?.price || '';
    wf.note.value = wish?.note || '';
    wf.imgUrl.value = wish?.img && !wish.img.startsWith('data:') ? wish.img : '';
    setWant(wish?.want || 3);
    showPreview(pendingImg);
    $('#wishDialogTitle').textContent = wish ? 'rewrite this wish' : 'conjure a wish';
    $('#wishSubmit').textContent = wish ? '✧ save' : '✧ conjure';
    wd.showModal();
    wf.title.focus();
  }

  const drop = $('#drop');
  drop.addEventListener('click', (e) => {
    if (e.target.closest('#dropClear') || drop.classList.contains('has-img')) return; // with a photo in, a click is for positioning
    $('#wishFile').click();
  });
  /* transform, like Canva: double-click the photo, then drag it to move and drag a corner to resize.
     The photo fills the oval (object-fit: cover), shifted by crop.x/y and zoomed by crop.z; in pixels of the oval
     that puts its left edge at x * (ovalWidth - photoWidth), which is what the box below follows. */
  const tf = $('#dropTf'), ghost = $('#dropGhost'), box = $('.tf-box', tf), prev = $('#dropPreview');
  function geom() {
    const hw = prev.offsetWidth, hh = prev.offsetHeight, iw = prev.naturalWidth, ih = prev.naturalHeight;
    if (!hw || !iw) return null;
    const c = Math.max(hw / iw, hh / ih), W = iw * c * crop.z, H = ih * c * crop.z;
    return { hw, hh, W, H, L: crop.x / 100 * (hw - W), T: crop.y / 100 * (hh - H), ox: prev.offsetLeft, oy: prev.offsetTop };
  }
  function placeTf(g0) {
    // while dragging, the oval's size is known from the drag's start: reuse it rather than re-measure the page
    const g0w = g0 && { ...g0, ...sized(g0) };
    const g = g0w || geom();
    if (!g) return;
    for (const el of [ghost, box]) Object.assign(el.style, { left: `${g.ox + g.L}px`, top: `${g.oy + g.T}px`, width: `${g.W}px`, height: `${g.H}px` });
  }
  function sized(g) {
    const W = g.W / g.z * crop.z, H = g.H / g.z * crop.z;
    return { W, H, L: crop.x / 100 * (g.hw - W), T: crop.y / 100 * (g.hh - H) };
  }
  // the offset that puts the photo's left (top) edge at L inside an oval of width hw, for a photo of width W
  const toPct = (L, hw, W) => (W - hw > 0.5 ? clamp(L / (hw - W), 0, 1) * 100 : 50);
  function startTf() {
    if (!drop.classList.contains('has-img') || !prev.naturalWidth) return;
    ghost.src = prev.currentSrc || prev.src;
    tf.hidden = false;
    drop.classList.add('transforming');
    placeTf();
  }
  function endTf() { tf.hidden = true; drop.classList.remove('transforming'); }
  drop.addEventListener('dblclick', (e) => { if (!e.target.closest('#dropClear')) { e.preventDefault(); startTf(); } });
  let act = null;
  box.addEventListener('pointerdown', (e) => {
    e.preventDefault(); e.stopPropagation();
    box.setPointerCapture(e.pointerId);
    const g = geom(), r = drop.getBoundingClientRect();
    const cx = r.left + g.ox + g.L + g.W / 2, cy = r.top + g.oy + g.T + g.H / 2;
    act = { h: e.target.dataset.h, x: e.clientX, y: e.clientY, g, z: crop.z, cx, cy, d: Math.hypot(e.clientX - cx, e.clientY - cy) || 1 };
  });
  box.addEventListener('pointermove', (e) => {
    if (!act) return;
    const { g } = act;
    if (!act.h) { // move: the photo follows the pointer
      crop.x = toPct(clamp(g.L + e.clientX - act.x, g.hw - g.W, 0), g.hw, g.W);
      crop.y = toPct(clamp(g.T + e.clientY - act.y, g.hh - g.H, 0), g.hh, g.H);
    } else { // a corner: resize about the photo's centre, never smaller than the oval
      crop.z = clamp(act.z * Math.hypot(e.clientX - act.cx, e.clientY - act.cy) / act.d, 1, 4);
      const W = g.W / act.z * crop.z, H = g.H / act.z * crop.z;
      crop.x = toPct(clamp(g.L + g.W / 2 - W / 2, g.hw - W, 0), g.hw, W);
      crop.y = toPct(clamp(g.T + g.H / 2 - H / 2, g.hh - H, 0), g.hh, H);
    }
    paintCrop({ ...g, z: act.z });
  });
  const endAct = () => { act = null; };
  box.addEventListener('pointerup', endAct);
  box.addEventListener('pointercancel', endAct);
  // finish: click anywhere else, or Enter / Escape
  document.addEventListener('pointerdown', (e) => { if (!tf.hidden && !e.target.closest('.tf-box')) endTf(); }, true);
  drop.addEventListener('wheel', (e) => {
    if (tf.hidden) return;
    e.preventDefault();
    const g = geom(), z0 = crop.z;
    crop.z = clamp(crop.z * (e.deltaY < 0 ? 1.08 : 1 / 1.08), 1, 4);
    const W = g.W / z0 * crop.z, H = g.H / z0 * crop.z;
    crop.x = toPct(clamp(g.L + g.W / 2 - W / 2, g.hw - W, 0), g.hw, W);
    crop.y = toPct(clamp(g.T + g.H / 2 - H / 2, g.hh - H, 0), g.hh, H);
    paintCrop();
  }, { passive: false });
  drop.addEventListener('keydown', (e) => {
    if (tf.hidden) return;
    if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); endTf(); return; }
    const step = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[e.key];
    if (step) { e.preventDefault(); crop.x = clamp(crop.x - step[0], 0, 100); crop.y = clamp(crop.y - step[1], 0, 100); paintCrop(); }
  });
  wd.addEventListener('close', endTf);
  drop.addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && !drop.classList.contains('has-img')) { e.preventDefault(); $('#wishFile').click(); } });
  drop.addEventListener('dragover', (e) => { e.preventDefault(); drop.classList.add('over'); });
  drop.addEventListener('dragleave', () => drop.classList.remove('over'));
  drop.addEventListener('drop', (e) => {
    e.preventDefault();
    drop.classList.remove('over');
    const file = e.dataTransfer.files[0];
    if (file) takeWishFile(file);
  });
  $('#wishFile').addEventListener('change', (e) => { if (e.target.files[0]) takeWishFile(e.target.files[0]); e.target.value = ''; });
  $('#dropClear').addEventListener('click', () => { pendingImg = null; wf.imgUrl.value = ''; newCrop(); showPreview(null); });
  wf.imgUrl.addEventListener('input', () => {
    pendingImg = wf.imgUrl.value.trim() || null;
    newCrop();
    showPreview(pendingImg);
  });
  document.addEventListener('paste', (e) => {
    if (!wd.open) return;
    const item = [...(e.clipboardData?.items || [])].find((i) => i.type.startsWith('image/'));
    if (item) { e.preventDefault(); takeWishFile(item.getAsFile()); }
  });

  wf.addEventListener('submit', (e) => { e.preventDefault(); submitWish(); });
  const submitWish = once(async () => {
    const title = wf.title.value.trim();
    if (!title) { toast('give your wish a name ☾'); wf.title.focus(); return; }
    const data = {
      title,
      link: wf.link.value.trim(),
      price: wf.price.value.trim(),
      note: wf.note.value.trim(),
      listId: wf.listId.value,
      want,
      img: pendingImg ? safeImg(pendingImg) || null : null,
      crop: pendingImg && (crop.z !== 1 || crop.x !== 50 || crop.y !== 50) ? { ...crop } : null,
    };
    if (editingWish) Object.assign(editingWish, data);
    else state.wishes.push({ id: uid(), created: Date.now(), granted: false, ...data });
    save(); // in the background: the dialog closes at once, so there's nothing to click twice
    wd.close();
    renderAll();
    openWindow(data.listId, editingWish?.granted ? 'granted' : 'wanted');
    if (!editingWish) toast('✧ wish conjured ✧');
  });

  /* ---------- wishlist dialog ---------- */
  const ld = $('#listDialog');
  const lf = $('#listForm');
  let editingList = null;
  let listChoice = { icon: CutPaper.keys[0], img: null };

  const iconGrid = $('#iconGrid');
  CutPaper.keys.forEach((k, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.icon = k;
    b.title = CutPaper.label(k);
    b.setAttribute('aria-label', CutPaper.label(k));
    b.innerHTML = CutPaper.svg(k, i);
    b.addEventListener('click', () => { listChoice = { icon: k, img: null }; paintChoice(); });
    iconGrid.append(b);
  });

  function paintChoice() {
    for (const b of $$('button', iconGrid)) b.setAttribute('aria-pressed', String(!listChoice.img && b.dataset.icon === listChoice.icon));
  }

  function openListDialog(list) {
    if (!canEdit()) return;
    editingList = list || null;
    lf.reset();
    lf.name.value = list?.name || '';
    const unused = CutPaper.keys.find((k) => !state.lists.some((l) => l.icon === k)) || CutPaper.keys[0];
    listChoice = list ? { icon: list.icon, img: list.img } : { icon: unused, img: null };
    paintChoice();
    $('#listDialogTitle').textContent = list ? 'edit this wishlist' : 'a new wishlist';
    $('#listSubmit').textContent = list ? '✧ save' : '✧ create';
    $('#banishList').hidden = !list;
    ld.showModal();
    lf.name.focus();
  }

  lf.addEventListener('submit', (e) => { e.preventDefault(); submitList(); });
  const submitList = once(async () => {
    const name = lf.name.value.trim();
    if (!name) { toast('name your wishlist ☾'); lf.name.focus(); return; }
    let id;
    if (editingList) {
      Object.assign(editingList, { name, icon: listChoice.icon, img: listChoice.img });
      id = editingList.id;
    } else {
      id = uid();
      state.lists.push({
        id, name, icon: listChoice.icon, img: listChoice.img,
        x: 0.4 + Math.random() * 0.45, y: 0.15 + Math.random() * 0.7,
        tilt: Math.round(Math.random() * 8 - 4),
      });
    }
    save();
    ld.close();
    renderDesktop();
    renderAll();
    if (!editingList) { toast('✧ a new wishlist appears ✧'); openWindow(id); }
  });

  $('#banishList').addEventListener('click', once(async () => {
    const l = editingList;
    if (!l) return;
    const n = state.wishes.filter((w) => w.listId === l.id).length;
    ld.close();
    const msg = n ? `banish “${l.name}” and all ${n} of its wishes? this can’t be undone.` : `banish “${l.name}”?`;
    if (!(await ask(msg, 'banish', 'keep it'))) return;
    state.lists = state.lists.filter((x) => x !== l);
    state.wishes = state.wishes.filter((w) => w.listId !== l.id);
    save();
    const w = openWins.get(l.id);
    if (w) closeWin(w);
    renderDesktop();
    renderAll();
  }));

  /* ---------- dialogs: decorate + close buttons ---------- */
  for (const d of $$('dialog')) addCorners(d);
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-close]');
    if (b) b.closest('dialog').close();
  });
  // keyboard for <label> buttons
  for (const lab of $$('label[tabindex]')) {
    lab.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); lab.click(); }
    });
  }

  // the moon wears the same black cross sparkles and glitter as a hovered icon, always twinkling
  $('.moon-glints').innerHTML =
    [[8, 12, 40], [92, 26, 30], [-4, 58, 46], [78, 88, 26], [104, 64, 34], [34, -4, 22]].map(([x, y, s], i) =>
      `<i class="gl" style="left:${x}%;top:${y}%;--s:${s}px;--d:${(2.8 + i * 0.35).toFixed(2)}s;--w:${(-i * 0.7).toFixed(2)}s">${GLINT}</i>`).join('') +
    Array.from({ length: 12 }, (_, i) => {
      const x = (i * 37) % 120 - 10, y = (i * 53) % 115 - 5;
      return `<i class="dot${i % 3 ? '' : ' lit'}" style="left:${x}%;top:${y}%;--s:${2 + (i % 3)}px;--d:${(1.9 + (i % 5) * 0.3).toFixed(2)}s;--w:${(-i * 0.41).toFixed(2)}s"></i>`;
    }).join('');


  /* ---------- spell-select: a themed dropdown over a hidden native <select> ----------
     (native option lists can't be styled: they show the system's blue highlight) */
  function spellSelect(sel) {
    const wrap = document.createElement('span');
    wrap.className = 'spell-select';
    sel.before(wrap);
    wrap.append(sel);
    sel.classList.add('native');
    sel.tabIndex = -1;
    sel.setAttribute('aria-hidden', 'true');
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'spell-btn';
    btn.setAttribute('aria-haspopup', 'listbox');
    const list = document.createElement('ul');
    list.className = 'spell-list';
    list.setAttribute('role', 'listbox');
    list.hidden = true;
    wrap.append(btn, list);
    const sync = () => { btn.textContent = sel.selectedOptions[0]?.textContent || ''; };
    const close = () => { list.hidden = true; wrap.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); };
    const pick = (v) => { sel.value = v; sync(); sel.dispatchEvent(new Event('change', { bubbles: true })); };
    btn.addEventListener('click', () => {
      if (!list.hidden) return close();
      list.innerHTML = [...sel.options].map((o) =>
        `<li role="option" data-v="${esc(o.value)}" aria-selected="${o.selected}">${esc(o.textContent)}</li>`).join('');
      list.hidden = false; wrap.classList.add('open'); btn.setAttribute('aria-expanded', 'true');
    });
    list.addEventListener('click', (e) => { const li = e.target.closest('li'); if (li) { pick(li.dataset.v); close(); btn.focus(); } });
    btn.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      const n = sel.options.length, i = (sel.selectedIndex + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
      pick(sel.options[i].value);
      if (!list.hidden) { close(); btn.click(); }
    });
    wrap.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !list.hidden) { e.stopPropagation(); e.preventDefault(); close(); btn.focus(); } });
    sel._sync = sync;
    sync();
  }
  // any click outside an open dropdown closes it
  document.addEventListener('pointerdown', (e) => {
    document.querySelectorAll('.spell-select.open').forEach((w) => { if (!w.contains(e.target)) w.querySelector('.spell-btn').click(); });
  });

  /* each time an icon is hovered, its sparkles and glitter scatter to new spots around it */
  document.addEventListener('pointerover', (e) => {
    const icon = e.target.closest('.icon');
    if (!icon || icon.contains(e.relatedTarget)) return;
    icon.querySelectorAll('.haunt i').forEach((el) => {
      const big = el.classList.contains('gl');
      const a = Math.random() * Math.PI * 2, r = (big ? 48 : 36) + Math.random() * (big ? 34 : 44);
      el.style.left = Math.round(Math.cos(a) * r) + 'px';
      el.style.top = Math.round(Math.sin(a) * r * 0.9 - 6) + 'px';
      el.style.setProperty('--w', (-Math.random() * 3).toFixed(2) + 's');
    });
  });

  /* ---------- look: frame, moon, shadow, butterflies ----------
     defaults below; ?frame=…&moon=…&shade=…&flutter=… in the URL overrides them (used for previews) */
  const LOOK = {
    frame: ['lace', 'none', 'vines', 'engraved', 'chalk', 'roselace', 'spirals', 'ribbon'],
    moon: ['stitched', 'lace', 'engraved', 'classic'],
    shade: ['fairy', 'dahlia', 'grave', 'none', 'castle', 'raven', 'raven-ink', 'cat', 'catbranch', 'bat', 'flowers', 'gears', 'moonwindow',
      'clockhands', 'butterfly-pale', 'star-north', 'star-compass', 'star-damask'],
    flutter: ['none', 'lace', 'plum', 'blue'],
    hem: ['none', 'hang', 'trim', 'petticoat', 'both'], // lace on the velvet pop-ups
    view: ['tarot', 'spread', 'mirror', 'y2k', 'velvet'], // an opened wish
    card: ['oval', 'moons', 'gothic', 'engraved'], // the tarot card's face
    vine: ['classic', 'thorny', 'briar', 'crown', 'thornmoon', 'thornstar', 'rose', 'moon', 'bramble', 'ivy', 'nightshade', 'moth', 'bells', 'trailing'], // the corner vines on pop-ups and windows
  };
  const params = new URLSearchParams(location.search);
  Object.entries(LOOK).forEach(([key, opts]) => {
    let v = params.get(key);
    if (!opts.includes(v)) v = opts[0];
    document.body.dataset[key] = v;
  });
  if (document.body.dataset.moon !== 'classic') $('.moon-img').src = `assets/decor/moon-${document.body.dataset.moon}.webp`;
  const shade = document.body.dataset.shade;
  if (!['grave', 'none'].includes(shade)) $('.shade-img').src = `assets/decor/${shade === 'dahlia' ? 'dahlia' : 'corner-' + shade}.webp`;
  // the fairy blows a stream of glitter from her hand across the wallpaper
  if (shade === 'fairy') {
    $('.blow').innerHTML = Array.from({ length: 30 }, (_, i) => {
      const dx = -(180 + ((i * 67) % 320)), dy = -60 + ((i * 41) % 90), s = 2 + (i % 4);
      const d = (6 + ((i * 7) % 10) * 0.45).toFixed(2), w = (-((i * 0.71) % 9)).toFixed(2), sway = 10 + ((i * 13) % 22);
      return `<i class="${i % 3 ? 'ink' : 'lit'}" style="--dx:${dx}px;--dy:${dy}px;--sw:${sway}px;--s:${s}px;--d:${d}s;--w:${w}s"></i>`;
    }).join('') +
      // a few black hearts, like the one in her hand, carried along in the stream
      Array.from({ length: 3 }, (_, i) => {
        const dx = -(220 + i * 110), dy = -40 + ((i * 37) % 60), s = 9 + (i % 2) * 2; // no bigger than the heart she holds
        const d = (9 + i * 1.7).toFixed(2), w = (-(i * 3.1)).toFixed(2), sway = 12 + i * 6;
        return `<i class="heart" style="--dx:${dx}px;--dy:${dy}px;--sw:${sway}px;--s:${s}px;--d:${d}s;--w:${w}s;--r:${(i % 2 ? 1 : -1) * (10 + i * 5)}deg"><svg viewBox="0 0 24 15"><path d="M12 14.6C5.2 11.4.4 8.4.4 4.6.4 2.1 2.6.4 5.3.4c2.9 0 5.2 1.6 6.7 3.6C13.5 2 15.8.4 18.7.4c2.7 0 4.9 1.7 4.9 4.2 0 3.8-4.8 6.8-11.6 10z"/></svg></i>`;
      }).join('');
    $('.blow').querySelectorAll('i').forEach(bake);
    // stop the glitter while a pop-up covers the desktop, and start it again after (the CSS animations behind are
    // stopped in style.css); stopped rather than paused, so its layers go away while a photo is being edited
    const glitter = $('.blow').getAnimations({ subtree: true });
    let covered = false;
    new MutationObserver(() => {
      const now = !!document.querySelector('dialog[open]');
      if (now === covered) return;
      covered = now;
      glitter.forEach((a) => (covered ? a.cancel() : a.play()));
    }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  }
  if (document.body.dataset.flutter !== 'none') {
    document.querySelectorAll('.flutter img').forEach((im) => { im.src = `assets/decor/bfly-${document.body.dataset.flutter}.webp`; });
  }

  /* ---------- keyboard ---------- */
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || $('dialog[open]')) return;
    const top = [...openWins.values()].sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
    if (top) closeWin(top);
  });

  /* ---------- boot ---------- */
  const OLD_DEFAULTS = { dress: 'st:real14', earring: 'st:real11', perfume: 'st:real15', cocktail: 'st:real05' };

  function normalise(s) {
    const d = DEFAULT();
    const out = {
      version: 2,
      lists: (s.lists || []).filter((l) => l && l.id).map((l) => ({
        id: String(l.id), name: String(l.name || 'wishlist'),
        // version 1 used drawn icons for the four starter lists: swap them for the photo stickers
        icon: (s.version || 1) < 2 && OLD_DEFAULTS[l.icon] ? OLD_DEFAULTS[l.icon] : CutPaper.valid(l.icon) ? l.icon : CutPaper.keys[0],
        img: l.img ? safeImg(l.img) || null : null,
        x: clamp(+l.x || 0, 0, 1), y: clamp(+l.y || 0, 0, 1), tilt: +l.tilt || 0,
      })),
      wishes: (s.wishes || []).filter((w) => w && w.id).map((w) => ({
        id: String(w.id), listId: String(w.listId), title: String(w.title || 'a wish'),
        link: String(w.link || ''), price: String(w.price || ''), note: String(w.note || ''),
        want: clamp(Math.round(+w.want || 3), 1, 5), img: w.img ? safeImg(w.img) || null : null, crop: cleanCrop(w.crop),
        granted: !!w.granted, grantedAt: w.grantedAt || null, created: +w.created || Date.now(),
      })),
      seal: s.seal && typeof s.seal.x === 'number' ? { x: clamp(s.seal.x, 0, 1), y: clamp(s.seal.y, 0, 1) } : d.seal,
    };
    return out;
  }

  async function boot() {
    // online if the server function (Vercel api/) answers; otherwise this is a plain local preview
    let remote;
    try {
      const r = await fetch('/api/wishes', { cache: 'no-store' });
      if (r.ok && (r.headers.get('content-type') || '').includes('json')) remote = await r.json();
    } catch { /* no server: local mode */ }
    if (remote) {
      mode = 'online';
      onlineEmpty = !remote.state;
      state = remote.state ? normalise(remote.state) : DEFAULT();
      // the passcode is asked for once per browser: trust the saved one right away and check it in the background,
      // forgetting it only if the server says it is wrong (a slow start or a network blip must not lock you out)
      const kept = localStorage.getItem('wg:pass');
      if (kept) { passcode = kept; setTimeout(() => recheckPass(kept)); }
    } else {
      const saved = await Store.get('state').catch(() => null);
      state = saved ? normalise(saved) : DEFAULT();
      navigator.storage?.persist?.().catch(() => {});
    }
    applyAccess();
    renderDesktop();
    warmPhotos();
  }
  // fetch and decode every photo right away, so they are already here when a window opens
  const warmed = [];
  function warmPhotos() {
    const go = () => [...state.wishes, ...state.lists].forEach((w) => {
      const src = photoSrc(w.img);
      if (!src) return;
      const im = new Image(); im.decoding = 'async'; im.src = src; im.decode?.().catch(() => {}); warmed.push(im);
    });
    go(); // right away: in local mode they are already in memory, online they start downloading now
    // and the frames: the photo frame every wish card hangs in, plus the tarot card's face and back for the
    // current look (read from the styles, so it follows whichever card is chosen), so they never appear late
    const urls = new Set([`assets/bg/${FRAMES.find((f) => f.src === 'frame-baroque').src}.webp`]);
    for (const el of [$('.frame', vd), $('.view-back', vd)]) {
      if (!el) continue;
      for (const m of getComputedStyle(el).backgroundImage.matchAll(/url\("?([^")]+)"?\)/g)) urls.add(m[1]);
    }
    urls.forEach((src) => { const im = new Image(); im.decoding = 'async'; im.src = src; im.decode?.().catch(() => {}); warmed.push(im); });
  }

  // the first time the shared wishlist is unlocked, carry over the layout (lists, icons,
  // positions, wishes) this browser saved before, so nothing resets to the starter icons
  async function bringLocalOnline() {
    if (!onlineEmpty) return;
    const local = await Store.get('state').catch(() => null);
    if (!local || !local.lists?.length) return;
    const n = local.wishes?.length || 0;
    if (!(await ask(`bring your wishlists from this browser online? (${local.lists.length} wishlist${local.lists.length === 1 ? '' : 's'}, ${n} wish${n === 1 ? '' : 'es'})`, 'yes, bring them', 'no'))) return;
    state = normalise(local);
    openWins.forEach((w) => closeWin(w));
    renderDesktop();
    await save();
    onlineEmpty = false;
    toast('✧ your wishlists are online ✧');
  }

  /* ---------- the little key: unlock / lock editing ---------- */
  const pd = $('#passDialog');
  $('#keyBtn').addEventListener('click', once(async () => {
    if (passcode) {
      if (await ask('lock editing on this device? (visitors only ever see the read-only wishlist)', 'lock', 'keep unlocked')) { lock(); toast('locked ☾'); }
      return;
    }
    $('#passForm').reset();
    $('#passErr').textContent = '';
    pd.showModal();
  }));
  $('#passForm').addEventListener('submit', (e) => { e.preventDefault(); submitPass(); });
  const submitPass = once(async () => {
    const code = $('#passForm').code.value;
    if (!code) return;
    if (mode === 'local') { pd.close(); toast('this is the local preview: the passcode works on the live site ☾'); return; }
    $('#passErr').textContent = '…';
    try {
      await tryUnlock(code);
      pd.close();
      toast('✧ unlocked: you can edit now ✧');
      bringLocalOnline();
    } catch (err) {
      $('#passErr').textContent = err.message;
    }
  });

  boot();
})();
