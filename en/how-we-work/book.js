/* "How we work" book. The page holds no content: after the email + code check,
   n8n returns the screens as HTML. This file turns them into a book:
   contents strip, Back / Next, arrow keys, swipe. It also tells n8n the
   furthest screen this reader reached (one small note per new screen). */
(function () {
  var BASE = 'https://n8n-t5ly.srv2030958.hstgr.cloud/webhook/';
  var form = document.getElementById('gate-form'), msg = document.getElementById('gate-msg'),
      btn = document.getElementById('gate-btn'), denied = document.getElementById('gate-denied'),
      body = document.getElementById('portfolio-body'), book = document.getElementById('book'),
      strip = document.getElementById('bk-strip'), back = document.getElementById('bk-back'),
      next = document.getElementById('bk-next'), count = document.getElementById('bk-count');
  var data = null, who = null, screens = [], at = 0, far = -1, lang = 'en', loaded = false;
  var ART = ['/gfx.js?v=2', '/capas.js?v=3', '/cubo.js?v=1', '/unisono.js?v=10'];

  // ?lang=es shows the sign-in in Spanish and opens the Spanish book (same page, same code).
  var ES = {
    label: 'Página privada', title: 'Cómo vamos a trabajar', btn: 'Abrir', code: 'Código de 6 cifras ',
    lead: 'Esta página se comparte por invitación. Escribe tu email y el código de 6 cifras que te envié.',
    hint: 'Se ve mejor en un ordenador o una tableta. En el móvil también funciona, pero las imágenes son más grandes en una pantalla mayor.',
    checking: 'Comprobando…', opening: 'Abriendo…', missing: 'Escribe tu email y el código de 6 cifras.', denied: 'Acceso denegado',
    deniedText: 'Ese email y ese código no coinciden. Esta página es privada y se comparte solo por invitación. Si deberías tener acceso, pídeme un código nuevo.'
  };
  var want = /[?&]lang=es(&|$)/.test(location.search) ? 'es' : 'en';
  function t(key, en) { return want === 'es' ? ES[key] : en; }
  if (want === 'es') (function () {
    var gate = document.getElementById('gate'), set = function (sel, text) { gate.querySelector(sel).textContent = text; };
    document.documentElement.lang = 'es'; document.title = 'Cómo vamos a trabajar | pleko';
    set('.section-label', ES.label); set('h1', ES.title); set('.lead', ES.lead); set('.bk-gate-hint', ES.hint); set('.gate-denied h2', ES.denied);
    btn.textContent = ES.btn; document.getElementById('gate-code').parentNode.firstChild.textContent = ES.code;
  })();

  function loadArt() {
    // picture scripts look for their markup when they load, so they come after the screens
    ART.forEach(function (src) {
      var old = document.querySelector('script[data-bk="' + src + '"]'); if (old) old.remove();
      var s = document.createElement('script'); s.src = src; s.async = false; s.setAttribute('data-bk', src);
      document.body.appendChild(s);
    });
  }
  function ping(n) {
    if (!who || n <= far) return;
    far = n;
    try {
      fetch(BASE + 'book-access', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: who.email, code: who.code, screen: n + 1 }) }).catch(function () {});
    } catch (e) {}
    if (window.umami && umami.track) umami.track('book-screen', { screen: n + 1 });
  }
  function go(n, quiet) {
    n = Math.max(0, Math.min(screens.length - 1, n));
    at = n;
    screens.forEach(function (s, i) { s.hidden = i !== n; s.classList.toggle('is-in', i === n); });
    [].forEach.call(strip.children, function (li, i) {
      li.classList.toggle('is-on', i === n); li.classList.toggle('is-seen', i < n);
      var b = li.firstChild; if (i === n) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    back.disabled = n === 0; next.hidden = n === screens.length - 1;
    count.textContent = (n + 1) + ' / ' + screens.length;
    window.dispatchEvent(new Event('resize'));           // pictures measure themselves once they are visible
    if (!quiet) { window.scrollTo(0, 0); var h = screens[n].querySelector('h1,h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }
    fit(); setTimeout(fit, 600); setTimeout(fit, 1800);                          // again once the picture scripts have drawn
    ping(n);
    if (who) remember();
  }
  // The three answer buttons on the last screen: saved per person, changeable.
  function say(payload, box) {
    payload.email = who.email; payload.code = who.code; payload.lang = lang;
    var err = box.querySelector('.bk-ans-err'); err.hidden = true;
    return fetch(BASE + 'book-access', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) })
      .then(function (r) { if (!r.ok) throw 0; return true; })
      .catch(function () { err.hidden = false; fit(); return false; });
  }
  body.addEventListener('click', function (e) {
    var box = e.target.closest && e.target.closest('[data-bk-answer]'); if (!box || !who) return;
    var b = e.target.closest('[data-a]'), send = e.target.closest('[data-send]');
    if (b) {
      var a = b.getAttribute('data-a');
      [].forEach.call(box.querySelectorAll('[data-a]'), function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      [].forEach.call(box.querySelectorAll('.bk-ans-out'), function (o) { o.hidden = o.getAttribute('data-for') !== a; });
      box.setAttribute('data-picked', a); fit();
      say({ answer: a }, box);
      if (window.umami && umami.track) umami.track('book-answer', { answer: a });
    } else if (send) {
      var out = send.closest('.bk-ans-out'), t = out.querySelector('textarea'), note = t.value.trim(); if (!note) { t.focus(); return; }
      send.disabled = true;
      say({ answer: 'think', note: note }, box).then(function (ok) { send.disabled = false; out.querySelector('.bk-ans-sent').hidden = !ok; });
    }
  });
  // No scrolling on laptops and tablets: if a screen is taller than the window, shrink its picture until it fits.
  function fit() {
    var s = screens[at], art = s && s.querySelector('.bk-art'); if (!art) return;
    art.style.zoom = ''; book.classList.remove('is-tight');
    if (window.innerWidth < 900) return;
    shrink(art);
    // picture at its smallest and still too tall (Spanish runs longer): one step smaller text and gaps, then try again
    if (document.documentElement.scrollHeight > window.innerHeight) { book.classList.add('is-tight'); art.style.zoom = ''; shrink(art); }
  }
  function shrink(art) {
    for (var z = 1, i = 0; i < 8; i++) {
      var over = document.documentElement.scrollHeight - window.innerHeight;
      if (over <= 0 || z <= 0.55) break;
      var h = art.getBoundingClientRect().height; if (!h) break;
      z = Math.max(0.55, z * (h - over - 4) / h); art.style.zoom = z;
    }
  }
  var fitT; window.addEventListener('resize', function (e) { if (e.isTrusted) { clearTimeout(fitT); fitT = setTimeout(fit, 150); } });
  function build(l) {
    lang = (l === 'es' && data.es) ? 'es' : 'en';
    body.innerHTML = data[lang];
    document.documentElement.lang = lang;
    [].forEach.call(body.querySelectorAll('.bk-pioneer'), function (el) { el.hidden = !data.pioneer; });
    screens = [].slice.call(body.querySelectorAll('.bk-s'));
    var prog = document.getElementById('bk-prog'), name = data.pioneer && screens[0] ? screens[0].getAttribute('data-programme') : '';
    prog.textContent = name || ''; prog.hidden = !name;   // programme name beside the page count, on every screen
    strip.innerHTML = '';
    screens.forEach(function (s, i) {
      var li = document.createElement('li'), b = document.createElement('button');
      b.type = 'button'; b.innerHTML = '<span><i></i><b></b></span>';
      b.querySelector('b').textContent = s.getAttribute('data-name') || (i + 1);
      b.setAttribute('aria-label', (i + 1) + '. ' + (s.getAttribute('data-name') || ''));
      b.addEventListener('click', function () { go(i); });
      li.appendChild(b); strip.appendChild(li);
    });
    ['en', 'es'].forEach(function (k) {
      var a = document.getElementById('lang-' + k); if (k === lang) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current');
    });
    strip.setAttribute('aria-label', lang === 'es' ? 'Contenido' : 'Contents');
    back.textContent = lang === 'es' ? 'Atrás' : 'Back';
    next.firstChild.textContent = lang === 'es' ? 'Siguiente ' : 'Next ';
    go(Math.min(at, screens.length - 1), true);
    loadArt();
    if (who) remember();
  }

  back.addEventListener('click', function () { go(at - 1); });
  next.addEventListener('click', function () { go(at + 1); });
  document.addEventListener('keydown', function (e) {
    if (!loaded || e.altKey || e.ctrlKey || e.metaKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return;
    if (e.key === 'ArrowRight') go(at + 1); else if (e.key === 'ArrowLeft') go(at - 1);
  });
  var x0 = null, y0 = 0;
  book.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  book.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0; x0 = null;
    if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) go(at + (dx < 0 ? 1 : -1));
  }, { passive: true });

  // A refresh, a pull-down or a phone putting the tab to sleep must not log the reader out:
  // the email, code and current screen are kept for this browser tab only (gone when the tab closes).
  var KEY = 'bk-session';
  function remember() { try { sessionStorage.setItem(KEY, JSON.stringify({ email: who.email, code: who.code, at: at, lang: lang })); } catch (e) {} }
  function forget() { try { sessionStorage.removeItem(KEY); } catch (e) {} }
  function open(email, code, resume) {
    btn.disabled = true; msg.textContent = resume ? t('opening', 'Opening…') : t('checking', 'Checking…'); denied.hidden = true;
    fetch(BASE + 'book-access', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: email, code: code }) })
      .then(function (r) { if (!r.ok) throw new Error('no'); return r.json(); })
      .then(function (d) {
        if (!d || !d.ok || !d.en) throw new Error('no');
        data = d; who = { email: email, code: code }; loaded = true;
        document.getElementById('gate').hidden = true; book.hidden = false; document.body.classList.add('bk-open');
        var lr = document.getElementById('lang-row'); lr.hidden = !d.es; document.querySelector('.site-header__inner').appendChild(lr);   // up in the header, so it takes no height from the screens
        build(resume && resume.lang || want); window.scrollTo(0, 0);
        if (resume && resume.at > 0) go(resume.at);
        remember();
      })
      .catch(function () {
        msg.textContent = ''; btn.disabled = false; forget();
        if (resume) return;                                 // a failed silent return just shows the form again
        document.getElementById('gate-denied-text').textContent = t('deniedText', 'That email and code do not match. This page is private and shared by invitation only. If you should have access, ask me for a new code.');
        denied.hidden = false;
      });
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var email = document.getElementById('gate-email').value.trim();
    var code = document.getElementById('gate-code').value.replace(/\s/g, '');
    if (!email || !/^\d{6}$/.test(code)) { msg.textContent = t('missing', 'Please enter your email and the 6-digit code.'); return; }
    open(email, code, null);
  });
  try { var kept = JSON.parse(sessionStorage.getItem(KEY) || 'null'); if (kept && kept.email && /^\d{6}$/.test(kept.code)) open(kept.email, kept.code, kept); } catch (e) {}
  document.getElementById('lang-en').addEventListener('click', function (e) { e.preventDefault(); build('en'); });
  document.getElementById('lang-es').addEventListener('click', function (e) { e.preventDefault(); build('es'); });
})();
