/* page wiring: builds the cards, plays only what is on screen, respects reduced motion */
(function () {
  'use strict';
  const K = window.PK, W = K.W, H = K.H;
  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  let playing = !reduce, t0 = performance.now(), paused = 0, pauseAt = 0, holdP = null;
  const items = [], host = document.getElementById('sk-grid');
  function render(it, p) {
    const c = it.ctx; c.setTransform(it.s, 0, 0, it.s, 0, 0); c.clearRect(0, 0, it.w, it.h);
    c.globalAlpha = it.sk.fade ? Math.min(1, K.seg(p, 0, .03), 1 - K.seg(p, .965, 1)) : 1;
    c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([]); c.lineDashOffset = 0;
    c.save(); it.sk.draw(c, p); c.restore();
  }
  function size(it) { const w = it.cv.clientWidth || it.w, d = Math.min(2, window.devicePixelRatio || 1); it.cv.width = Math.round(w * d); it.cv.height = Math.round(w * d * it.h / it.w); it.s = it.cv.width / it.w; }
  K.S.sort((a, b) => a.n - b.n).forEach(sk => {
    const fig = document.createElement('figure'); fig.className = 'sk' + (sk.wide ? ' sk--wide' : ''); fig.id = 's' + (sk.tag || sk.n);
    const cv = document.createElement('canvas'); if (sk.w) cv.style.aspectRatio = sk.w + ' / ' + sk.h; cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', sk.name + '. ' + sk.says);
    const cap = document.createElement('figcaption'), b = document.createElement('b'), i = document.createElement('i'), sp = document.createElement('span');
    i.textContent = sk.tag || sk.n; b.appendChild(i); b.appendChild(document.createTextNode(' ' + sk.name)); sp.textContent = sk.says;
    cap.appendChild(b); cap.appendChild(sp); fig.appendChild(cv); fig.appendChild(cap); host.appendChild(fig);
    items.push({ sk, cv, ctx: cv.getContext('2d'), vis: false, s: 1, w: sk.w || W, h: sk.h || H });
  });
  const still = () => items.forEach(it => render(it, it.sk.still));
  function frame(now, all) { const t = (now - t0 - paused) / 1000; items.forEach(it => { if (it.vis || all) render(it, (t % it.sk.dur) / it.sk.dur); }); }
  function redraw() { if (holdP != null) items.forEach(it => render(it, holdP)); else if (pauseAt) frame(pauseAt, true); else still(); }
  function loop(now) { if (!playing) return; frame(now); requestAnimationFrame(loop); }
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(es => es.forEach(e => { const it = items.find(x => x.cv === e.target); if (it) it.vis = e.isIntersecting; }), { rootMargin: '80px' });
    items.forEach(it => io.observe(it.cv));
  } else items.forEach(it => { it.vis = true; });
  const btn = document.getElementById('sk-toggle');
  const label = () => { if (btn) btn.textContent = playing ? 'Pause all' : 'Play all'; };
  if (btn) btn.addEventListener('click', () => {
    const now = performance.now();
    if (playing) { playing = false; pauseAt = now; } else { holdP = null; if (pauseAt) paused += now - pauseAt; else t0 = now; pauseAt = 0; playing = true; requestAnimationFrame(loop); }
    label();
  });
  window.addEventListener('resize', () => { items.forEach(size); if (!playing) redraw(); });
  items.forEach(size); label(); still();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!playing) redraw(); });
  if (playing) requestAnimationFrame(loop);
  window.__sk = p => { playing = false; pauseAt = 0; holdP = p == null ? null : p; label(); redraw(); };
})();
