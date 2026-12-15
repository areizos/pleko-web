/* Fold-up cube: starts when it is on screen, folds once, then the node loops. Buttons: pause and replay. */
(function () {
  [].forEach.call(document.querySelectorAll('.cubo'), function (c) {
    if (c.__cubo) return; c.__cubo = 1;
    var t, reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    function play() {
      clearTimeout(t); c.classList.remove('in', 'live', 'paused');
      void c.offsetWidth;                                   // restart the transitions
      c.classList.add('in');
      t = setTimeout(function () { c.classList.add('live'); }, reduce ? 0 : 5200);
    }
    var seen = false;
    function check() {
      if (seen || !c.offsetParent) return;
      var r = c.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) { seen = true; play(); }
    }
    window.addEventListener('scroll', check, { passive: true }); window.addEventListener('resize', check); check();
    var p = c.querySelector('[data-cubo-pause]'), r = c.querySelector('[data-cubo-replay]');
    if (p) p.addEventListener('click', function () { var on = c.classList.toggle('paused'); p.textContent = on ? p.getAttribute('data-play') : p.getAttribute('data-pause'); });
    if (r) r.addEventListener('click', function () { if (p) p.textContent = p.getAttribute('data-pause'); play(); });
  });
})();
