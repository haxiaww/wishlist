/* Ash motes and thin silver glints drift up from the cursor like candle smoke;
   a click sends out a faint ghostly ring. */
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const c = document.getElementById('trail');
  const ctx = c.getContext('2d');
  const colors = ['#e6dcf2', '#b89fd6', '#8f7aa8']; // pale lilac, plum mist, dusk
  const parts = [];
  let W = 0, H = 0, last = null, running = false;

  function resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    W = innerWidth; H = innerHeight;
    c.width = W * dpr; c.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  resize();
  addEventListener('resize', resize);

  function add(p) {
    if (parts.length > 50) parts.shift();
    parts.push(p);
    if (!running) { running = true; requestAnimationFrame(tick); }
  }

  const pick = () => colors[(Math.random() * 3) | 0];
  function mote(x, y, kind) {
    add({
      kind, x: x + (Math.random() * 10 - 5), y: y + (Math.random() * 10 - 5),
      vx: (Math.random() - 0.5) * 0.3, vy: -(0.25 + Math.random() * 0.45),
      r: kind === 'glint' ? 4 + Math.random() * 4 : 1 + Math.random() * 1.8,
      phase: Math.random() * 6.28, life: 1, fade: 0.010 + Math.random() * 0.008, col: pick(),
    });
  }

  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || e.buttons) return; // none while dragging (a photo, an icon, a window): keeps drags smooth
    if (last && Math.hypot(e.clientX - last.x, e.clientY - last.y) < 22) return;
    last = { x: e.clientX, y: e.clientY };
    mote(e.clientX, e.clientY, Math.random() < 0.25 ? 'glint' : 'ash');
  }, { passive: true });

  addEventListener('pointerdown', (e) => {
    if (e.pointerType !== 'mouse') return;
    add({ kind: 'ring', x: e.clientX, y: e.clientY, r: 4, life: 1, fade: 0.03, col: '#d9cbe8' });
    for (let i = 0; i < 4; i++) mote(e.clientX, e.clientY, i ? 'ash' : 'glint');
  });

  // a few motes rise when you first hover something
  let hovered = null;
  addEventListener('pointerover', (e) => {
    if (e.pointerType !== 'mouse') return;
    const t = e.target.closest('.icon, .card, .btn');
    if (!t || t === hovered) return;
    hovered = t;
    for (let i = 0; i < 3; i++) mote(e.clientX, e.clientY, 'ash');
  });
  addEventListener('pointerout', (e) => {
    if (hovered && !hovered.contains(e.relatedTarget)) hovered = null;
  });

  function draw(p) {
    ctx.save();
    ctx.translate(p.x, p.y);
    const a = Math.max(0, p.life);
    if (p.kind === 'ring') {
      ctx.globalAlpha = a * 0.7;
      ctx.strokeStyle = p.col; ctx.lineWidth = 1;
      ctx.shadowColor = '#b89fd6'; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.stroke();
    } else if (p.kind === 'glint') {
      // thin four-point glint that flickers
      ctx.globalAlpha = a * (0.55 + 0.45 * Math.sin(p.phase));
      ctx.fillStyle = p.col; ctx.shadowColor = p.col; ctx.shadowBlur = 6;
      const r = p.r, w = r * 0.12;
      ctx.beginPath();
      ctx.moveTo(0, -r); ctx.lineTo(w, -w); ctx.lineTo(r, 0); ctx.lineTo(w, w);
      ctx.lineTo(0, r); ctx.lineTo(-w, w); ctx.lineTo(-r, 0); ctx.lineTo(-w, -w);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.globalAlpha = a * 0.8;
      ctx.fillStyle = p.col; ctx.shadowColor = p.col; ctx.shadowBlur = 4;
      ctx.beginPath(); ctx.arc(0, 0, p.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if (p.kind === 'ring') p.r += 1.6;
      else {
        p.phase += 0.15;
        p.x += p.vx + Math.sin(p.phase * 0.4) * 0.25; // lazy smoke-like sway
        p.y += p.vy; p.vy *= 0.995;
      }
      p.life -= p.fade;
      if (p.life <= 0) { parts.splice(i, 1); continue; }
      draw(p);
    }
    if (parts.length) requestAnimationFrame(tick);
    else { running = false; ctx.clearRect(0, 0, W, H); }
  }
})();
