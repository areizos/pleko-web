/* Site graphics: each .gx shows its [data-s] steps one by one (data-s = delay in ms after the previous step),
   optional data-cls="el-selector|class" side effects, rests, then loops. Only runs while visible. */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].forEach.call(document.querySelectorAll('.gx'), function (g) {
    var steps = g.querySelectorAll('[data-s]'), timers = [], rest = +(g.dataset.rest || 4500);
    function apply(el, on) {
      el.classList.toggle('show', on);
      var c = el.dataset.cls; if (!c) return;
      c.split(';').forEach(function (pair) { var p = pair.split('|'); [].forEach.call(g.querySelectorAll(p[0]), function (x) { x.classList.toggle(p[1], on); }); });
    }
    if (reduce || !('IntersectionObserver' in window)) { [].forEach.call(steps, function (s) { apply(s, true); }); return; }
    function cycle() {
      timers = []; [].forEach.call(steps, function (s) { apply(s, false); });
      var t = 400;
      [].forEach.call(steps, function (s) { t += s.dataset.s === "" ? 900 : +s.dataset.s; timers.push(setTimeout(function () { apply(s, true); }, t)); });
      timers.push(setTimeout(cycle, t + rest));
    }
    new IntersectionObserver(function (es) {
      if (es[0].isIntersecting) { if (!timers.length) cycle(); }
      else { timers.forEach(clearTimeout); timers = []; }
    }, { threshold: .3 }).observe(g);
  });
})();
