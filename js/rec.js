/* Recording mode (?rec=1): screen recorders often redraw the mouse themselves and lose the site's custom cursors,
   so here the page hides the system cursor and draws the ink arrow / bone hand itself, as part of the picture.
   The cursor lives in the top layer (a manual popover), so it stays above open pop-ups too. */
(() => {
  'use strict';
  if (new URLSearchParams(location.search).get('rec') !== '1') return;

  const ARROW = { src: 'assets/cursors/wand.svg?v=48', x: 3, y: 2 };
  const HAND = { src: 'assets/cursors/wand-glow.svg?v=48', x: 14, y: 3 };
  // the same things that get the hand in style.css
  const HOVER = 'a, button, select, label[for], label[tabindex], .icon, .drop, .card, .spell-list li, body.readonly .icon';

  const style = document.createElement('style');
  style.textContent = `
    html.rec, html.rec * { cursor: none !important; }
    #recCursor { position: fixed; inset: auto; left: 0; top: 0; margin: 0; padding: 0; border: 0; background: none; overflow: visible;
      width: 44px; height: 44px; pointer-events: none; will-change: transform; }
    #recCursor img { display: block; width: 44px; height: 44px; }
    #recCursor[data-off] { visibility: hidden; }`;
  document.head.append(style);
  document.documentElement.classList.add('rec');

  const cur = document.createElement('div');
  cur.id = 'recCursor';
  cur.setAttribute('aria-hidden', 'true');
  cur.dataset.off = '';
  const img = new Image();
  cur.append(img);
  // preload both so switching is instant
  [ARROW, HAND].forEach((c) => { new Image().src = c.src; });

  let kind = null, x = -100, y = -100;
  const place = () => { cur.style.transform = `translate(${x - kind.x}px, ${y - kind.y}px)`; };
  const use = (k) => { if (k !== kind) { kind = k; img.src = k.src; } place(); };
  use(ARROW);

  const top = () => { // stay on top of whatever opened last
    if (!cur.isConnected) document.body.append(cur);
    if (cur.popover !== undefined) {
      cur.popover = 'manual';
      try { if (cur.matches(':popover-open')) cur.hidePopover(); cur.showPopover(); } catch { /* not supported: stays a fixed layer */ }
    } else cur.style.zIndex = 2147483647;
  };
  const start = () => {
    top();
    new MutationObserver(() => requestAnimationFrame(top)).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
  };
  if (document.body) start(); else addEventListener('DOMContentLoaded', start);

  addEventListener('pointermove', (e) => {
    x = e.clientX; y = e.clientY;
    delete cur.dataset.off;
    use(e.target.closest?.(HOVER) ? HAND : ARROW);
  }, { passive: true });
  document.documentElement.addEventListener('pointerleave', () => { cur.dataset.off = ''; });
  addEventListener('blur', () => { cur.dataset.off = ''; });
})();
