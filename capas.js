/* Paper layers: add .in when the stack scrolls into view (once). No JS or reduced motion = final state. */
(function(){
  var els=document.querySelectorAll('.capas');
  if(!els.length||window.matchMedia('(prefers-reduced-motion: reduce)').matches||!('IntersectionObserver' in window))return;
  var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}})},{threshold:.35});
  els.forEach(function(el){el.classList.add('js');io.observe(el)});
})();
