/* Homepage hero v4 (test): events arrive (email, WhatsApp, booking, payment…), become rows in the week,
   some wait for "your OK" and get approved. Calm loop; pause button; still frame for reduced motion. */
(function () {
  var lp = document.getElementById('lp'); if (!lp || !lp.classList.contains('lv')) return;
  var en = document.documentElement.lang === 'en';
  var IC = {
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7.5l8.5 6 8.5-6"/>',
    chat: '<path d="M4 5h16v11H10l-4.5 3.5V16H4z"/>',
    cal: '<rect x="3.5" y="5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
    pay: '<rect x="3" y="6" width="18" height="12" rx="2"/><path d="M3 10h18M7 15h4"/>',
    mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0013 0M12 17.5V21"/>',
    form: '<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M9 11h6M9 15h6"/>',
    cam: '<path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3.2"/>',
    sign: '<path d="M6 3.5h9l3.5 3.5v13.5H6z"/><path d="M9 16c1.5-3 2.5-3 3 0 .5-1.5 1.5-1.5 3 0"/>',
    user: '<circle cx="12" cy="8.5" r="3.5"/><path d="M5 20a7 7 0 0114 0"/>',
    post: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 15l4.5-4 4 3.5 3-2.5 4.5 4"/>',
    bell: '<path d="M6 16v-5a6 6 0 0112 0v5l1.5 2h-15z"/><path d="M10 20.5h4"/>'
  };
  /* [icon, day 0-4, hours, needs OK, chip, title, detail, title after OK] */
  var EV = en ? [
    ['mail', 0, 1, 0, 'New email', 'Invoice logged', 'From email to your sheet'],
    ['chat', 0, .5, 1, 'New WhatsApp', 'Reply drafted', 'You check it first', 'Reply sent'],
    ['cam', 0, .5, 0, 'Receipt photo', 'Receipt read and filed', 'Photo to your records'],
    ['cal', 1, .5, 0, 'Booking request', 'Booking confirmed', 'Thu 16:00 · calendar'],
    ['mail', 1, 1, 0, 'New email', 'Quote prepared', 'Ready for you to review'],
    ['sign', 1, .5, 1, 'Deal agreed', 'Contract ready', 'You approve it first', 'Contract sent to sign'],
    ['pay', 2, .5, 0, 'Payment received', 'Payment matched', 'Marked as paid'],
    ['pay', 2, .5, 0, 'Invoice overdue', 'Payment reminder sent', 'Polite, in your words'],
    ['bell', 3, .5, 0, 'Appointment tomorrow', 'Reminder sent', 'To your client'],
    ['mic', 3, 1, 0, 'Voice note', 'Tasks from voice note', '3 tasks in your list'],
    ['sign', 3, .5, 0, 'Signature received', 'Contract signed', 'Filed in the client folder'],
    ['form', 4, .5, 0, 'Web form', 'Contact saved', 'Follow-up scheduled'],
    ['user', 4, 1, 0, 'New client', 'Client onboarding under way', 'Automatic · welcome pack sent'],
    ['post', 4, 1, 1, 'Content day', 'Social post drafted', 'Waits for your OK', 'Social post scheduled']
  ] : [
    ['mail', 0, 1, 0, 'Email nuevo', 'Factura registrada', 'Del email a tu hoja'],
    ['chat', 0, .5, 1, 'WhatsApp nuevo', 'Respuesta redactada', 'La revisas tú primero', 'Respuesta enviada'],
    ['cam', 0, .5, 0, 'Foto de un tique', 'Tique leído y archivado', 'De la foto a tus registros'],
    ['cal', 1, .5, 0, 'Solicitud de reserva', 'Reserva confirmada', 'Jue 16:00 · calendario'],
    ['mail', 1, 1, 0, 'Email nuevo', 'Presupuesto preparado', 'Listo para que lo revises'],
    ['sign', 1, .5, 1, 'Acuerdo cerrado', 'Contrato listo', 'Nada sale sin ti', 'Contrato enviado a firmar'],
    ['pay', 2, .5, 0, 'Pago recibido', 'Pago conciliado', 'Marcada como pagada'],
    ['pay', 2, .5, 0, 'Factura vencida', 'Recordatorio de pago enviado', 'Amable, con tus palabras'],
    ['bell', 3, .5, 0, 'Cita mañana', 'Recordatorio enviado', 'A tu cliente'],
    ['mic', 3, 1, 0, 'Nota de voz', 'Tareas de tu nota de voz', '3 tareas en tu lista'],
    ['sign', 3, .5, 0, 'Firma recibida', 'Contrato firmado', 'Archivado en su carpeta'],
    ['form', 4, .5, 0, 'Formulario web', 'Contacto guardado', 'Seguimiento programado'],
    ['user', 4, 1, 0, 'Cliente nuevo', 'Alta de cliente en marcha', 'Automática · bienvenida enviada'],
    ['post', 4, 1, 1, 'Día de contenido', 'Publicación redactada', 'Espera tu OK', 'Publicación programada']
  ];
  var T = en ? { work: 'Working…', ask: 'Needs your OK', yes: 'Approved ✓', done: 'Done ✓', pause: 'Pause animation', play: 'Play animation' }
             : { work: 'En marcha…', ask: 'Falta tu OK', yes: 'Aprobado ✓', done: 'Hecho ✓', pause: 'Pausar animación', play: 'Reanudar animación' };
  var TOTAL = EV.reduce(function (s, e) { return s + e[2]; }, 0);
  var $ = function (id) { return document.getElementById(id); };
  var ring = $('lp-ring'), pct = $('lp-pct'), hrs = $('lp-h'), min = $('lp-min'), btn = $('lp-pause'),
      feed = $('lv-feed'), chip = $('lv-chip'), week = $('lv-week'), okBox = $('lv-ok'), okN = $('lv-n'), okBtn = $('lv-btn');
  var days = [].slice.call(week.querySelectorAll('.lv-day'));
  var timers = [], paused = false, visible = false, m = 41, done = 0, saved = 0;
  function svg(k) { return '<svg viewBox="0 0 24 24" aria-hidden="true">' + IC[k] + '</svg>'; }
  /* What a row is about: money, people or the rest. Coloured only when the laptop has the class lv--kinds. */
  function KIND(k) { return /^(mail|cam|pay)$/.test(k) ? 'money' : /^(chat|bell|form|user)$/.test(k) ? 'people' : 'work'; }
  function num(h) { var s = String(h); return en ? s : s.replace('.', ','); }
  function meter() {
    var p = done / EV.length; ring.style.setProperty('--p', p * 100); ring.classList.toggle('zero', done === 0);
    roll(pct, Math.round(p * 100) + '%'); roll(hrs, num(saved));
  }
  /* Rolling digits (19 Dec 2026) (NumberFlow idea, no library). Each digit is a column 0-9
     that slides to its new value at the 0.4 s "appear" speed; other characters stay still. */
  function roll(el, s) {
    s = String(s); el.setAttribute('aria-label', s);
    var cols = el.querySelectorAll('.rd');
    if (el.dataset.len !== String(s.length) || el.dataset.shape !== s.replace(/\d/g, '0')) {
      el.dataset.len = s.length; el.dataset.shape = s.replace(/\d/g, '0'); el.innerHTML = '';
      s.split('').forEach(function (ch) {
        var c = document.createElement('span');
        if (/\d/.test(ch)) { c.className = 'rd'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<span>0<br>1<br>2<br>3<br>4<br>5<br>6<br>7<br>8<br>9</span>'; }
        else { c.className = 'rc'; c.textContent = ch; }
        el.appendChild(c);
      });
      cols = el.querySelectorAll('.rd'); el.offsetWidth;
    }
    var k = 0;
    s.split('').forEach(function (ch) { if (/\d/.test(ch)) cols[k++].firstChild.style.transform = 'translateY(' + (-ch * 10) + '%)'; });
  }
  var per = [0, 0, 0, 0, 0], got = [0, 0, 0, 0, 0]; EV.forEach(function (e) { per[e[1]]++; });
  function bar(d, animate) {
    var f = days[d].querySelector('b'); f.style.width = (got[d] / per[d] * 100) + '%';
    if (animate) { f.classList.remove('f'); f.offsetWidth; f.classList.add('f'); }
  }
  function fillDay(d, animate) { got[d]++; bar(d, animate); days.forEach(function (x, k) { x.classList.toggle('now', k === d); }); }
  function clearDays() { days.forEach(function (x, k) { x.classList.remove('now'); got[k] = 0; bar(k, false); }); }
  function row(e, state) {
    var r = document.createElement('div'); r.className = 'lv-row ' + state;
    r.innerHTML = '<span class="lv-ic lv-ic--' + KIND(e[0]) + '">' + svg(e[0]) + '</span><div><b></b><small></small></div><span class="lv-st"></span>';
    r.querySelector('b').textContent = state === 'ok' && e[7] ? e[7] : e[5]; r.querySelector('small').textContent = e[6];
    r.querySelector('.lv-st').textContent = state === 'ok' ? (e[3] ? T.yes : T.done) : T.work;
    return r;
  }
  function push(r) {
    feed.insertBefore(r, feed.firstChild);
    [].forEach.call(feed.children, function (c, k) { c.classList.toggle('old', k > 0 && c.classList.contains('ok')); });
    while (feed.children.length > 4) feed.removeChild(feed.lastChild);
  }
  function credit(e, animate) { done++; saved += e[2]; fillDay(e[1], animate); meter(); }
  function still(n) {            /* a calm, finished picture with the first n events done */
    feed.innerHTML = ''; done = 0; saved = 0;
    clearDays();
    for (var k = 0; k < n; k++) { credit(EV[k], false); if (k >= n - 3) push(row(EV[k], 'ok')); }
    if (!n) meter();
    chip.className = 'lv-chip'; okBox.classList.remove('hot'); okN.textContent = '0';
    lp.classList.toggle('fin', n === EV.length);
  }
  function at(ms, fn) { timers.push(setTimeout(fn, ms)); }
  function play(k) {
    timers = [];
    if (k >= EV.length) { lp.classList.add('fin'); at(6000, function () { timers = []; softReset(); play(0); }); return; }
    var e = EV[k], r, st, t = 600;
    at(t, function () {
      m = m >= 59 ? 0 : m + 1; min.textContent = (m < 10 ? '0' : '') + m;
      chip.className = 'lv-chip'; chip.innerHTML = svg(e[0]) + '<span></span>'; chip.lastChild.textContent = e[4];
      chip.offsetWidth; chip.classList.add('in');
    });
    t += 1500;
    at(t, function () { chip.classList.add('go'); r = row(e, 'new on'); st = r.querySelector('.lv-st'); push(r); });
    t += 1700;
    if (e[3]) {
      at(t, function () { r.classList.remove('on', 'new'); r.classList.add('ask'); st.textContent = T.ask; okBox.classList.add('hot'); okN.textContent = '1'; });
      t += 1900;
      at(t, function () { st.classList.add('press'); okBtn.classList.add('press'); });
      t += 500;
      at(t, function () {
        st.classList.remove('press'); okBtn.classList.remove('press'); r.classList.remove('ask'); r.classList.add('ok');
        st.textContent = T.yes; r.querySelector('b').textContent = e[7]; okBox.classList.remove('hot'); okN.textContent = '0'; credit(e, true);
      });
    } else {
      at(t, function () { r.classList.remove('on', 'new'); r.classList.add('ok'); st.textContent = T.done; credit(e, true); });
    }
    at(t + 1300, function () { play(k + 1); });
  }
  function softReset() {         /* a new week: counters back to zero, the last rows stay on screen */
    lp.classList.remove('fin'); done = 0; saved = 0; meter();
    clearDays();
  }
  function stop() { timers.forEach(clearTimeout); timers = []; }
  var next = 3;                  /* first visit starts mid-week so the screen is never empty */
  if (matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) { still(EV.length); return; }
  still(3);
  function go() { if (paused || !visible || timers.length) return; if (next === 0) still(0); play(next); next = 0; }
  btn.addEventListener('click', function () {
    paused = !paused; btn.setAttribute('aria-pressed', paused); lp.classList.toggle('paused', paused);
    btn.setAttribute('aria-label', paused ? T.play : T.pause);
    if (paused) { stop(); still(EV.length); } else go();
  });
  new IntersectionObserver(function (es) {
    visible = es[0].isIntersecting;
    if (visible) go(); else if (timers.length) { stop(); still(EV.length); }
  }, { threshold: .3 }).observe(lp);
})();
