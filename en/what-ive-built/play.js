/* Portfolio: makes marked tile chains "play" (tiles light up in order and the
   mini screens fill in) when they scroll into view, with a replay button.
   Chains are marked by data-play on their hc-data block in the gated content. */
(function () {
  var box = document.getElementById('portfolio-body');
  if (!box || !('IntersectionObserver' in window)) return;
  if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var PARTS = '.hc-art,.hc-nd,.hc-tr:not(.hc-hd),.hc-bub,.hc-it,.hc-fld,.hc-btn,.hc-doc p,.hc-chart i,.hc-ring,.hc-code i.f,.hc-wave';
  var io = new IntersectionObserver(function (es) {
    es.forEach(function (x) { if (x.isIntersecting) { io.unobserve(x.target); run(x.target); } });
  }, { threshold: 0.3 });
  function run(wrap) {
    var cols = wrap.querySelectorAll('.hc-col'), t = 300;
    clearTimeout(wrap._end);
    (wrap._timers || []).forEach(clearTimeout);
    wrap._timers = [];
    wrap.classList.remove('hc-done');
    [].forEach.call(cols, function (c) { c.classList.remove('hc-on', 'hc-now', 'hc-lit'); });
    [].forEach.call(cols, function (c, k) {
      var parts = c.querySelectorAll(PARTS);
      [].forEach.call(parts, function (p, j) { p.classList.add('hc-anim'); p.style.transitionDelay = (200 + j * 200) + 'ms'; });
      wrap._timers.push(setTimeout(function () {
        if (k > 0) { cols[k - 1].classList.remove('hc-now'); cols[k - 1].classList.add('hc-lit'); }
        c.classList.add('hc-on', 'hc-now');
      }, t));
      t += 500 + parts.length * 200;
    });
    wrap._end = setTimeout(function () {
      cols[cols.length - 1].classList.remove('hc-now');
      wrap.classList.add('hc-done');
    }, t);
  }
  function setup() {
    [].forEach.call(box.querySelectorAll('.hc-play:not(.hc-ready)'), function (w) {
      w.classList.add('hc-ready');
      var es = (w.querySelector('.hc-cap') || {}).textContent === 'Cómo se conecta';
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'hc-replay';
      b.textContent = es ? '▶ Ver otra vez' : '▶ Play again';
      b.addEventListener('click', function () { run(w); });
      w.appendChild(b);
      io.observe(w);
    });
  }
  setup();
  new MutationObserver(setup).observe(box, { childList: true, subtree: true });
})();
