/* Homepage hero: tasks tick off one by one while an orange dot runs down the list,
   then it rests and starts again (loops). Pause button; still frame for reduced motion. */
(function () {
  var lp = document.getElementById('lp'); if (!lp) return;
  var en = document.documentElement.lang === 'en', DONE = en ? 'Done ✓' : 'Hecho ✓', TODO = en ? 'To do' : 'Pendiente';
  var rows = lp.querySelectorAll('.lp-row'), dot = document.getElementById('lp-dot'), ring = document.getElementById('lp-ring'),
      pct = document.getElementById('lp-pct'), hrs = document.getElementById('lp-h'), min = document.getElementById('lp-min'),
      list = lp.querySelector('.lp-list'), thread = lp.querySelector('.lp-thread'), btn = document.getElementById('lp-pause');
  var timers = [], paused = false, visible = false, started = false, m = 41;
  function set(k, p) { ring.style.setProperty('--p', p * 100); ring.classList.toggle('zero', p === 0); pct.textContent = Math.round(p * 100) + '%'; }
  function finish() { [].forEach.call(rows, function (r) { r.classList.add('ok'); r.querySelector('.lp-st').textContent = DONE; }); set(0, 1); hrs.textContent = '7'; lp.classList.add('fin'); }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { finish(); return; }
  function reset() {
    [].forEach.call(rows, function (r) { r.classList.remove('ok', 'on'); r.querySelector('.lp-st').textContent = TODO; });
    set(0, 0); hrs.textContent = '0'; lp.classList.remove('fin'); dot.style.transition = 'none'; dot.style.top = '0px'; dot.offsetTop; dot.style.transition = '';
  }
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function cycle() {
    timers = []; reset(); var t = 700, h = 0;
    m = m >= 59 ? 0 : m + 1; min.textContent = (m < 10 ? '0' : '') + m;
    [].forEach.call(rows, function (r, k) {
      at(t, function () { dot.style.opacity = 1; dot.style.top = (r.offsetTop + r.offsetHeight / 2 - thread.offsetTop - 5) + 'px'; });
      t += 1000;
      at(t, function () { r.classList.add('on'); });
      t += 900;
      at(t, function () { r.classList.remove('on'); r.classList.add('ok'); r.querySelector('.lp-st').textContent = DONE; h += +r.dataset.h; hrs.textContent = h; set(k, (k + 1) / rows.length); });
      t += 600;
    });
    at(t + 300, function () { dot.style.opacity = 0; lp.classList.add('fin'); });
    at(t + 5500, cycle);   // rest on the finished week, then start again
  }
  function stop() { timers.forEach(clearTimeout); timers = []; }
  function go() { if (paused || !visible) return; if (!timers.length) { started ? cycle() : (started = true, cycle()); } }
  btn.addEventListener('click', function () {
    paused = !paused; btn.setAttribute('aria-pressed', paused); lp.classList.toggle('paused', paused);
    btn.setAttribute('aria-label', paused ? (en ? 'Play animation' : 'Reanudar animación') : (en ? 'Pause animation' : 'Pausar animación'));
    if (paused) { stop(); finish(); } else go();
  });
  new IntersectionObserver(function (es) { visible = es[0].isIntersecting; if (visible) go(); else stop(); }, { threshold: .3 }).observe(lp);
})();
