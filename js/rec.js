/* Recording mode: screen recorders often redraw the mouse themselves and lose the site's custom cursors,
   so here the page hides the system cursor and draws the ink arrow / bone hand itself, as part of the picture.
   Toggle by typing rec, or Alt+R (remembered in this browser), or force it with ?rec=1 / ?rec=0.
   The cursor lives in the top layer (a manual popover), so it stays above open pop-ups too. */
(() => {
  'use strict';
  const KEY = 'wish-rec';
  const ARROW = { src: 'assets/cursors/wand.svg?v=48', x: 3, y: 2 };
  const HAND = { src: 'assets/cursors/wand-glow.svg?v=48', x: 14, y: 3 };
  // the same things that get the hand in style.css
  const HOVER = 'a, button, select, label[for], label[tabindex], .icon, .drop, .card, .spell-list li';

  const q = new URLSearchParams(location.search).get('rec');
  const remember = (v) => { try { v ? localStorage.setItem(KEY, '1') : localStorage.removeItem(KEY); } catch { /* private mode */ } };
  if (q === '1' || q === '0') remember(q === '1');
  let on = false;
  try { on = localStorage.getItem(KEY) === '1'; } catch { /* private mode */ }

  const style = document.createElement('style');
  style.textContent = `
    html.rec, html.rec * { cursor: none !important; }
    #recCursor { position: fixed; inset: auto; left: 0; top: 0; margin: 0; padding: 0; border: 0; background: none; overflow: visible;
      width: 44px; height: 44px; pointer-events: none; will-change: transform; z-index: 2147483647; }
    #recCursor img { display: block; width: 44px; height: 44px; }
    #recCursor[data-off] { visibility: hidden; }
    #recToast { position: fixed; inset: auto auto 18px 50%; transform: translateX(-50%); margin: 0; border: 0; padding: 8px 14px;
      border-radius: 999px; background: rgba(12, 8, 18, .88); color: #efeaf2; font: 14px/1.2 system-ui, sans-serif;
      pointer-events: none; transition: opacity .3s; }`;
  document.head.append(style);

  const cur = document.createElement('div');
  cur.id = 'recCursor';
  cur.setAttribute('aria-hidden', 'true');
  cur.dataset.off = '';
  const img = new Image();
  img.alt = '';
  cur.append(img);
  [ARROW, HAND].forEach((c) => { new Image().src = c.src; }); // preload so switching is instant

  let kind = null, x = -100, y = -100, seen = false;
  const place = () => { cur.style.transform = `translate(${x - kind.x}px, ${y - kind.y}px)`; };
  const use = (k) => { if (k !== kind) { kind = k; img.src = k.src; } place(); };
  use(ARROW);

  const raise = (el) => { // put el on top of whatever opened last
    if (!el.isConnected) document.body.append(el);
    if (typeof el.showPopover !== 'function') return;
    el.popover = 'manual';
    try { if (el.matches(':popover-open')) el.hidePopover(); el.showPopover(); } catch { /* stays a fixed layer */ }
  };
  const top = () => { if (on) raise(cur); };

  const toast = (msg) => {
    const t = document.getElementById('recToast') || Object.assign(document.createElement('div'), { id: 'recToast' });
    t.textContent = msg;
    t.style.opacity = '1';
    raise(t);
    clearTimeout(toast.t);
    toast.t = setTimeout(() => { t.style.opacity = '0'; setTimeout(() => t.remove(), 350); }, 1800);
  };

  const set = (v) => {
    on = v;
    document.documentElement.classList.toggle('rec', on);
    if (on) { if (seen) delete cur.dataset.off; top(); } else cur.remove();
  };

  const start = () => {
    set(on);
    new MutationObserver(() => requestAnimationFrame(top)).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  };
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);

  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY; seen = true;
    if (!on) return;
    delete cur.dataset.off;
    use(e.target.closest?.(HOVER) ? HAND : ARROW);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { cur.dataset.off = ''; });
  addEventListener('blur', () => { cur.dataset.off = ''; });

  const flip = () => {
    set(!on);
    remember(on);
    toast(on ? 'recording cursor on ☾  (type rec again to turn off)' : 'recording cursor off');
  };
  // Alt+R, or typing r-e-c anywhere outside a text box (Alt+R is often taken by other apps, e.g. the NVIDIA overlay)
  let typed = '';
  addEventListener('keydown', (e) => {
    if (e.altKey && !e.ctrlKey && !e.metaKey && e.code === 'KeyR') { e.preventDefault(); flip(); return; }
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    const ch = { KeyR: 'r', KeyE: 'e', KeyC: 'c' }[e.code];
    typed = ch ? (typed + ch).slice(-3) : '';
    if (typed === 'rec') { typed = ''; flip(); }
  }, true);
})();
