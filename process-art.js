/* Homepage "How I work" graphic: the orange dot carries the mess across, then the clear list ticks off.
   Loops calmly while visible; still (all ticked) for reduced motion. */
(function () {
  var pf = document.getElementById('pf'); if (!pf) return;
  var rows = pf.querySelectorAll('.pf-row'), timers = [], visible = false;
  function all() { [].forEach.call(rows, function (r) { r.classList.add('ok'); }); }
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { all(); return; }
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function cycle() {
    timers = []; pf.classList.remove('run'); [].forEach.call(rows, function (r) { r.classList.remove('ok', 'on'); });
    pf.offsetWidth; at(400, function () { pf.classList.add('run'); });
    var t = 1900;
    [].forEach.call(rows, function (r) {
      at(t, function () { r.classList.add('on'); }); t += 800;
      at(t, function () { r.classList.remove('on'); r.classList.add('ok'); }); t += 350;
    });
    at(t + 4500, cycle);
  }
  new IntersectionObserver(function (es) {
    visible = es[0].isIntersecting;
    if (visible && !timers.length) cycle();
    if (!visible) { timers.forEach(clearTimeout); timers = []; }
  }, { threshold: .3 }).observe(pf);
})();
