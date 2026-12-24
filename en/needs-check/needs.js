/* pleko needs check: one question per screen, each answer decides what comes next.
   Questions live in questions.js. Answers are sent once, at the end, to n8n,
   which stores them in Notion and sends back the summary shown on the last screen.
   ?p=1 switches to the short version for pioneer partners.
   ?lite=1 is the 2-minute version (it can carry on into the full one). */
(function () {
  'use strict';
  var ENDPOINT = 'https://n8n-t5ly.srv2030958.hstgr.cloud/webhook/needs-check';
  var D = window.PLEKO_NEEDS, root = document.getElementById('nc');
  if (!D || !root) return;
  var MODE = /[?&]p=1(&|$)/.test(location.search) ? 'pioneer' : /[?&]lite=1(&|$)/.test(location.search) ? 'lite' : 'lead';
  var KEY = 'pleko-needs-' + MODE, NOTE_MAX = 300, TEXT_MAX = 300;
  var QUIET = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var fresh = { id: uid(), t0: Date.now(), at: 0, name: '', email: '', scale: {}, rank: null, a: {}, notes: {}, consent: false };
  var S = load() || fresh;
  if (S.more) MODE = 'lead'; /* carried on from the 2-minute version */
  var sent = null, busy = false;

  function uid() { return 'n' + Date.now().toString(36) + Math.random().toString(36).slice(2, 10); }
  function load() { try { var s = JSON.parse(sessionStorage.getItem(KEY)); return s && s.id ? s : null; } catch (e) { return null; } }
  function save() { try { sessionStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }
  function track(name, data) { try { if (window.umami) window.umami.track(name, data || {}); } catch (e) {} }

  /* ---------- which questions, in which order ---------- */
  var QMAP = {};
  D.areas.forEach(function (ar) { ar.questions.forEach(function (q) { q.area = ar.id; QMAP[q.id] = q; }); });
  function area(id) { for (var i = 0; i < D.areas.length; i++) if (D.areas[i].id === id) return D.areas[i]; }
  var W = { problem: 3, hand: 2, smoother: 1 };
  function open() { return D.areas.filter(function (ar) { return W[S.scale[ar.id]] > 0; }).map(function (ar) { return ar.id; }); }
  function ranked() {
    var o = open(), r = (S.rank || []).filter(function (id) { return o.indexOf(id) > -1; });
    var rest = o.filter(function (id) { return r.indexOf(id) < 0; });
    rest.sort(function (x, y) { return W[S.scale[y]] - W[S.scale[x]]; });
    return r.concat(rest);
  }
  function shown(q) { if (!q.showIf) return true; var v = S.a[q.showIf.q]; return q.showIf.is.indexOf(v) > -1; }
  function followUps() {
    var out = [], order = ranked(), full = order.filter(function (id) { return W[S.scale[id]] >= 2; }).slice(0, 3);
    order.forEach(function (id) {
      var qs = area(id).questions, isFull = full.indexOf(id) > -1;
      if (MODE === 'pioneer') { if (isFull) qs = qs.filter(function (q) { return q.key; }); else return; }
      else if (!isFull) qs = qs.filter(function (q) { return q.key; });
      qs.forEach(function (q) { out.push(q); });
    });
    return out;
  }
  function steps() {
    var st = [{ kind: 'intro' }, { kind: 'q', q: D.about.byhand }, { kind: 'name' }, { kind: 'email' }];
    if (S.more) st = [];
    if (MODE !== 'lite') st.push({ kind: 'q', q: D.about.what });
    if (MODE === 'lead') st.push({ kind: 'q', q: D.about.team });
    if (MODE !== 'lite') st.push({ kind: 'q', q: D.about.tools });
    if (!S.more) D.areas.forEach(function (ar) { st.push({ kind: 'scale', area: ar }); });
    var o = open(), seen = {};
    if (o.length > 1 && !S.more) st.push({ kind: 'rank' });
    if (MODE === 'lite') { st.push({ kind: 'consent' }); return st; }
    function add(q) { if (!seen[q.id] && shown(q)) { seen[q.id] = 1; st.push({ kind: 'q', q: q }); } }
    if (o.length) followUps().forEach(add); else D.notSure.forEach(add);
    if (MODE === 'pioneer') D.pioneer.forEach(function (p) { add(p.ref ? QMAP[p.ref] : p); });
    D.close.forEach(function (q) { if (!(q.leadOnly && MODE !== 'lead')) add(q); });
    st.push({ kind: 'consent' });
    return st;
  }

  /* ---------- drawing ---------- */
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; }
  function btn(label, cls, fn) { var b = el('button', cls, label); b.type = 'button'; b.addEventListener('click', fn); return b; }
  function go(n) { S.at = Math.max(0, n); save(); draw(); }
  function next() { go(S.at + 1); }

  function draw() {
    var st = steps();
    if (S.at >= st.length) S.at = st.length - 1;
    var step = st[S.at];
    root.innerHTML = '';
    var bar = el('div', 'nc-bar'); bar.setAttribute('role', 'progressbar'); bar.setAttribute('aria-label', 'Progress');
    var pct = Math.round((S.at / (st.length - 1)) * 100);
    bar.setAttribute('aria-valuemin', '0'); bar.setAttribute('aria-valuemax', '100'); bar.setAttribute('aria-valuenow', String(pct));
    var fill = el('span'); fill.style.width = pct + '%'; bar.appendChild(fill);
    if (step.kind !== 'intro') root.appendChild(bar);
    var card = el('div', 'nc-card' + (QUIET ? '' : ' nc-in'));
    root.appendChild(card);
    ({ intro: intro, name: nameStep, email: emailStep, q: question, scale: scaleStep, rank: rankStep, consent: consent })[step.kind](card, step);
    if (step.kind !== 'intro') {
      var nav = el('div', 'nc-nav');
      nav.appendChild(btn('Back', 'nc-link', function () { go(S.at - 1); }));
      if (step.kind === 'q' || step.kind === 'scale' || step.kind === 'rank') nav.appendChild(btn('Skip', 'nc-link', next));
      root.appendChild(nav);
    }
    /* Two parts, so wide screens can put the question on the left and the answers on the right. */
    if (!card.classList.contains('nc-sum')) {
      var head = el('div', 'nc-head'), body = el('div', 'nc-body'), kids = [].slice.call(card.childNodes), inHead = true;
      kids.forEach(function (k) {
        if (inHead && !(k.matches && k.matches('.section-label, h1, h2, .lead, .nc-hint'))) inHead = false;
        (inHead ? head : body).appendChild(k);
      });
      card.appendChild(head); card.appendChild(body); card.classList.add('nc-split');
      root.className = 'nc-k-' + step.kind;
    } else root.className = 'nc-k-sum';
    var h = card.querySelector('h1, h2'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); }
    window.scrollTo(0, 0);
  }

  function intro(card) {
    var P = MODE === 'pioneer', h = el('h1', 'nc-h1');
    h.innerHTML = (P ? 'Before we build anything, ' : 'Before I suggest anything, ') + '<em class="voice">I want to understand how you work.</em>';
    card.appendChild(el('p', 'section-label', P ? 'Welcome' : MODE === 'lite' ? '2-minute check' : 'Needs check'));
    card.appendChild(h);
    if (P) {
      card.appendChild(el('p', 'lead', 'Here is what we are going to do together. First we make the way you work simpler. Then I build one tool around you and set up your AI so it already knows your business. I teach you to use it, and I stay close until it runs smoothly.'));
      card.appendChild(el('p', 'lead', 'I know it sounds abstract, but trust me on this.'));
    } else {
      card.appendChild(el('p', 'lead', 'I help freelancers and small businesses work as if they had a whole team. We make the way you work simpler first. Then I build the few tools that save you the most time, and I set up AI so it already knows your business.'));
      card.appendChild(el('p', 'lead', 'I build them with you, not for you, and I stay close until they run smoothly.'));
    }
    card.appendChild(el('p', 'nc-need-h', P ? 'To prepare our first session, I need to know three things:' : 'I do not sell packages. To see what is worth building for you, I need to know three things:'));
    var ol = el('ol', 'nc-need');
    (MODE === 'lite' ? ['What you still do by hand', 'Where your time and energy go today', 'What you would fix first'] : ['Where your time and energy go today', 'Which tools you already use', 'What you would most like to have solved']).forEach(function (t) { ol.appendChild(el('li', null, t)); });
    card.appendChild(ol);
    card.appendChild(el('p', 'nc-p', P ? 'It takes about five minutes. I will reply within 24 hours.' : 'It takes about ' + (MODE === 'lite' ? 'two' : 'five') + ' minutes. At the end you get a short summary, and the next step is a free 20-minute call.'));
    card.appendChild(btn(S.at === 0 && (S.name || Object.keys(S.scale).length) ? 'Carry on' : 'Start', 'btn btn--primary', function () {
      if (!S.started) { S.started = 1; track('needs-start', { mode: MODE }); }
      next();
    }));
    var ul = el('ul', 'nc-promise nc-promise--small');
    ['Only your first name and email are required. Skip anything else.',
     'No passwords, no client names, nothing private. I ask how you work, never what is in it.',
     'Your answers go to Alex and nobody else.'].forEach(function (t) { ul.appendChild(el('li', null, t)); });
    card.appendChild(ul);
    var p = el('p', 'nc-small'); p.innerHTML = 'How your data is handled: <a href="/en/privacy/" target="_blank" rel="noopener">privacy policy</a>.';
    card.appendChild(p);
  }

  function field(card, title, type, value, auto, check, store, errText) {
    card.appendChild(el('h2', 'nc-q', title));
    var form = el('form', 'nc-form'); form.noValidate = true;
    var input = el('input', 'nc-input'); input.type = type; input.value = value; input.autocomplete = auto; input.maxLength = 120;
    input.setAttribute('aria-label', title);
    var err = el('p', 'nc-err'); err.setAttribute('role', 'alert');
    form.appendChild(input); form.appendChild(err);
    var b = el('button', 'btn btn--primary', 'Next'); b.type = 'submit'; form.appendChild(b);
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!check(v)) { err.textContent = errText; input.focus(); return; }
      store(v); next();
    });
    card.appendChild(form);
    setTimeout(function () { input.focus(); }, 0);
  }
  function nameStep(card) {
    field(card, 'And what is your first name?', 'text', S.name, 'given-name', function (v) { return v.length > 0; }, function (v) { S.name = v.slice(0, 60); }, 'Please add your first name.');
  }
  function emailStep(card) {
    field(card, 'And your email, ' + S.name + '?', 'email', S.email, 'email', function (v) { return /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v); }, function (v) { S.email = v.slice(0, 254); }, 'That email does not look right.');
    card.appendChild(el('p', 'nc-small', 'So Alex can reply and send you a copy of your answers. No newsletter unless you ask for it.'));
  }

  function scaleStep(card, step) {
    var ar = step.area, n = D.areas.indexOf(ar) + 1;
    card.appendChild(el('p', 'section-label', n + ' of ' + D.areas.length + ' · How is this going for you?'));
    card.appendChild(el('h2', 'nc-q', ar.title));
    card.appendChild(el('p', 'nc-hint', ar.hint));
    var box = el('div', 'nc-opts nc-opts--scale');
    D.scale.forEach(function (sc) {
      var b = btn(sc.label, 'nc-opt' + (S.scale[ar.id] === sc.id ? ' is-on' : ''), function () {
        S.scale[ar.id] = sc.id; track('needs-area', { area: ar.id, scale: sc.id }); next();
      });
      b.setAttribute('aria-pressed', S.scale[ar.id] === sc.id ? 'true' : 'false');
      box.appendChild(b);
    });
    card.appendChild(box);
  }

  function rankStep(card) {
    var order = (S.rank || []).filter(function (id) { return open().indexOf(id) > -1; });
    card.appendChild(el('p', 'section-label', 'Your order'));
    card.appendChild(el('h2', 'nc-q', 'Which is most important to you? Tap them in order.'));
    card.appendChild(el('p', 'nc-hint', 'Tap the most important first, then the next, until all are numbered. Tap again to undo.'));
    var box = el('div', 'nc-opts');
    function paint() {
      box.innerHTML = '';
      open().forEach(function (id) {
        var pos = order.indexOf(id), b = btn('', 'nc-opt nc-opt--rank' + (pos > -1 ? ' is-on' : ''), function () {
          if (pos > -1) order.splice(pos, 1); else order.push(id);
          S.rank = order.slice(); save(); paint();
        });
        b.appendChild(el('span', 'nc-num', pos > -1 ? String(pos + 1) : ''));
        b.appendChild(el('span', null, area(id).short));
        b.setAttribute('aria-label', area(id).short + (pos > -1 ? ', number ' + (pos + 1) : ', not ranked yet'));
        box.appendChild(b);
      });
    }
    paint();
    card.appendChild(box);
    card.appendChild(btn('Next', 'btn btn--primary', function () { S.rank = order.slice(); next(); }));
  }

  function question(card, step) {
    var q = step.q, ar = q.area ? area(q.area) : null, cur = S.a[q.id], noteOpen = !!S.notes[q.id];
    if (ar) card.appendChild(el('p', 'section-label', ar.short));
    card.appendChild(el('h2', 'nc-q', q.q));
    var hint = q.note || (ar && ar.note) || (q.type === 'many' ? 'Choose all that apply.' : '');
    if (hint) card.appendChild(el('p', 'nc-hint', hint));
    var nextBtn = btn('Next', 'btn btn--primary', function () { commit(); next(); });
    var ta = null, noteTa = null;
    function commit() {
      if (ta) { var v = ta.value.trim().slice(0, TEXT_MAX); if (v) S.a[q.id] = v; else if (S.a[q.id] !== 'pnts') delete S.a[q.id]; }
      if (noteTa) { var n = noteTa.value.trim().slice(0, NOTE_MAX); if (n) S.notes[q.id] = n; else delete S.notes[q.id]; }
      save();
    }
    if (q.type === 'text') {
      ta = el('textarea', 'nc-input nc-area'); ta.maxLength = TEXT_MAX; ta.rows = 3; ta.value = (cur && cur !== 'pnts') ? cur : '';
      ta.setAttribute('aria-label', q.q);
      card.appendChild(ta);
      card.appendChild(el('p', 'nc-small', 'No client names or private details, please.'));
      if (q.suggest) {
        var more = el('button', 'nc-link', '+ Or pick from a list'); more.type = 'button';
        var chips = el('div', 'nc-chips'); chips.hidden = true;
        q.suggest.forEach(function (t) {
          var c = el('button', 'nc-pick', t); c.type = 'button';
          var has = function () { return ta.value.indexOf(t) > -1; };
          if (has()) c.classList.add('is-on');
          c.addEventListener('click', function () {
            if (has()) ta.value = ta.value.replace(t, '').replace(/(^[\s.]+)|(\s*\.\s*(?=\.))/g, '').replace(/\s{2,}/g, ' ').trim();
            else ta.value = ((ta.value.trim() ? ta.value.trim().replace(/\.?$/, '. ') : '') + t).slice(0, TEXT_MAX);
            c.classList.toggle('is-on', has());
            ta.dispatchEvent(new Event('input', { bubbles: true }));
          });
          chips.appendChild(c);
        });
        more.addEventListener('click', function () { chips.hidden = !chips.hidden; more.textContent = chips.hidden ? '+ Or pick from a list' : 'Hide the list'; });
        card.appendChild(more); card.appendChild(chips);
      }
    } else {
      var box = el('div', 'nc-opts');
      q.options.forEach(function (o) {
        var on = q.type === 'many' ? (Array.isArray(cur) && cur.indexOf(o[0]) > -1) : cur === o[0];
        var b = btn(o[1], 'nc-opt' + (on ? ' is-on' : ''), function () {
          if (q.type === 'many') {
            var arr = Array.isArray(S.a[q.id]) ? S.a[q.id].slice() : [], i = arr.indexOf(o[0]);
            if (i > -1) arr.splice(i, 1); else arr.push(o[0]);
            if (arr.length) S.a[q.id] = arr; else delete S.a[q.id];
            b.classList.toggle('is-on'); b.setAttribute('aria-pressed', b.classList.contains('is-on') ? 'true' : 'false'); save();
          } else {
            S.a[q.id] = o[0]; commit();
            if (noteOpen) { Array.prototype.forEach.call(box.children, function (c) { c.classList.remove('is-on'); c.setAttribute('aria-pressed', 'false'); }); b.classList.add('is-on'); b.setAttribute('aria-pressed', 'true'); }
            else next();
          }
        });
        b.setAttribute('aria-pressed', on ? 'true' : 'false');
        box.appendChild(b);
      });
      card.appendChild(box);
    }
    /* optional note on every question */
    var noteWrap = el('div', 'nc-note');
    function openNote() {
      noteOpen = true; noteWrap.innerHTML = '';
      noteTa = el('textarea', 'nc-input nc-area'); noteTa.maxLength = NOTE_MAX; noteTa.rows = 2; noteTa.value = S.notes[q.id] || '';
      noteTa.setAttribute('aria-label', 'Your note');
      noteWrap.appendChild(noteTa);
      noteWrap.appendChild(el('p', 'nc-small', 'No client names or private details, please.'));
      if (!nextBtn.parentNode) actions.insertBefore(nextBtn, actions.firstChild);
    }
    var actions = el('div', 'nc-actions');
    if (q.type !== 'one' || noteOpen) actions.appendChild(nextBtn);
    if (q.sensitive) actions.appendChild(btn('Prefer not to say', 'btn nc-ghost', function () { S.a[q.id] = 'pnts'; delete S.notes[q.id]; ta = null; noteTa = null; save(); next(); }));
    if (q.type !== 'text') {
      if (noteOpen) openNote(); else noteWrap.appendChild(btn('+ Add a note', 'nc-link', function () { openNote(); noteTa.focus(); }));
      card.appendChild(noteWrap);
    }
    card.appendChild(actions);
  }

  /* Only when they ticked the guide box: the same Brevo form as the guide page. Brevo then asks them to confirm by email. */
  var BREVO = 'https://f258b9a9.sibforms.com/serve/MUIFAGCl9IkteJfeWLw6WETxfW93x6PtaZgRnHRqnxj_ue0nr0ibhDpsfNodwLHZJedwRQdiHDqyE1jvfFmRM-BOj7V8vS4b3kQjHz8Pgbjb7FWjGgJVJHo4ro5s39n1YlEUAmpOrQg6A8Qtda28ftZp-jF_OR2yCPtpsl0QSX1eazibLRxzApT7NWj7vWm9eXS_aTp_uWVO17f0hg==';
  function signup() {
    try {
      var fd = new FormData();
      fd.append('EMAIL', S.email); fd.append('FIRSTNAME', S.name); fd.append('SEGMENTO', S.a.team && S.a.team !== 'solo' ? '2' : '1');
      fd.append('consent', 'yes'); fd.append('email_address_check', ''); fd.append('locale', 'en');
      fetch(BREVO, { method: 'POST', body: fd, headers: { 'Accept': 'application/json' } }).then(function () { track('signup-guia', { lang: 'en', from: 'needs-check' }); }).catch(function () {});
    } catch (e) {}
  }
  function consent(card) {
    if (sent) return summary(card);
    card.appendChild(el('p', 'section-label', 'Last step'));
    card.appendChild(el('h2', 'nc-q', 'Ready to send, ' + S.name + '?'));
    card.appendChild(el('p', 'nc-hint', 'You can still go back and change anything.'));
    var lab = el('label', 'nc-check'), cb = el('input'); cb.type = 'checkbox'; cb.checked = !!S.consent;
    var sp = el('span'); sp.innerHTML = 'I agree that pleko keeps these answers to prepare our conversation, as described in the <a href="/en/privacy/" target="_blank" rel="noopener">privacy policy</a>.';
    lab.appendChild(cb); lab.appendChild(sp); card.appendChild(lab);
    var gl = el('label', 'nc-check nc-check--guide'), gb = el('input'); gb.type = 'checkbox'; gb.checked = !!S.guide;
    var gs = el('span'); gs.innerHTML = '<strong>Also send me the free guide</strong> "The 7 loose threads holding your business back", and new articles about once a month. One click to unsubscribe.';
    gb.addEventListener('change', function () { S.guide = gb.checked; save(); });
    gl.appendChild(gb); gl.appendChild(gs); card.appendChild(gl);
    /* honeypot: people never see or fill this, bots do */
    var hp = el('input', 'nc-hp'); hp.type = 'text'; hp.name = 'website'; hp.tabIndex = -1; hp.autocomplete = 'off'; hp.setAttribute('aria-hidden', 'true');
    card.appendChild(hp);
    var err = el('p', 'nc-err'); err.setAttribute('role', 'alert');
    var b = btn('Send my answers', 'btn btn--primary', function () {
      if (busy) return;
      if (!cb.checked) { err.textContent = 'Please tick the box so I may keep your answers.'; return; }
      S.consent = true; save(); busy = true; b.disabled = true; b.textContent = 'Sending…'; err.textContent = '';
      var utm = {}; ['utm_source', 'utm_medium', 'utm_campaign'].forEach(function (k) { try { var v = sessionStorage.getItem(k); if (v) utm[k] = v; } catch (e) {} });
      var body = { v: D.version, id: S.id, mode: MODE, lang: 'en', name: S.name, email: S.email, scale: S.scale, rank: ranked(), answers: S.a, notes: S.notes, consent: true, guide: !!gb.checked, website: hp.value, secs: Math.round((Date.now() - S.t0) / 1000), utm: utm };
      fetch(ENDPOINT, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
        .then(function (r) { if (r.status === 429) throw new Error('many'); if (!r.ok) throw new Error('no'); return r.json(); })
        .then(function (d) {
          if (!d || !d.ok) throw new Error('no');
          sent = d; sent.guide = !!gb.checked; busy = false; track('needs-finish', { mode: MODE });
          if (gb.checked) signup();
          try { sessionStorage.removeItem(KEY); } catch (e) {}
          draw();
        })
        .catch(function (e) {
          busy = false; b.disabled = false; b.textContent = 'Try again';
          err.textContent = e.message === 'many' ? 'Too many answers arrived at once. Your answers are safe on this screen: please try again in an hour.' : 'That did not go through. Your answers are still here: please try again, or write to hello@pleko.es.';
        });
    });
    card.appendChild(err); card.appendChild(b);
  }

  function summary(card) {
    var s = sent.summary || {}, order = ranked();
    root.querySelector('.nc-bar span').style.width = '100%';
    card.classList.add('nc-sum');
    var d = new Date(), months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    card.appendChild(el('p', 'section-label', 'Your needs check · ' + d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear()));
    var h = el('h1', 'nc-h1'); h.tabIndex = -1;
    h.appendChild(document.createTextNode('Thank you, ' + (S.name || 'and welcome') + '. '));
    var em = el('em', 'voice', 'Here is what I heard.'); h.appendChild(em); card.appendChild(h);

    /* Their own list, in their own order. Built here from what they chose. */
    if (order.length) {
      card.appendChild(el('h2', 'nc-h3', 'Your list, in your order'));
      var ol = el('ol', 'nc-rank-out');
      order.forEach(function (id, i) {
        var li = el('li', W[S.scale[id]] >= 2 ? 'is-hand' : ''), n = el('span', 'nc-s-num', String(i + 1));
        var t = el('span', 'nc-s-area', area(id).short), c = el('span', 'nc-chip', (D.scale.filter(function (o) { return o.id === S.scale[id]; })[0] || {}).label || '');
        li.appendChild(n); li.appendChild(t); li.appendChild(c); ol.appendChild(li);
      });
      card.appendChild(ol);
      var ok = D.areas.filter(function (a) { return S.scale[a.id] === 'sorted'; }).map(function (a) { return a.short; });
      if (ok.length) card.appendChild(el('p', 'nc-small', 'No problem here: ' + ok.join(', ') + '.'));
    }
    /* One next step, nothing generic. The longer notes stay in Alex's brief. */
    var nx = el('section', 'nc-box nc-box--first');
    nx.appendChild(el('h2', 'nc-h3', 'What happens next'));
    nx.appendChild(el('p', 'nc-p', MODE === 'pioneer' ? 'Alex will reply within 24 hours and will bring these answers to your first session.' : 'The next step is a free 20-minute call with Alex, to go through your answers together and agree where to start.'));
    nx.appendChild(el('p', 'nc-small', 'A copy of this page is on its way to ' + (S.email || 'your email') + '.'));
    card.appendChild(nx);
    if (s.delight) card.appendChild(el('p', 'nc-p nc-delight', s.delight));
    card.appendChild(el('p', 'nc-sign', s.sign || ''));
    var acts = el('div', 'nc-acts'), pdf = el('button', 'btn btn--primary', 'Save as PDF');
    pdf.type = 'button'; pdf.addEventListener('click', function () { track('needs-pdf', { mode: MODE }); window.print(); });
    if (MODE !== 'pioneer') {
      var call = el('a', 'btn btn--primary', 'Book a free 20-minute call'); call.href = '/en/#book'; call.target = '_blank'; call.rel = 'noopener';
      call.addEventListener('click', function () { track('click-diagnostico', { location: 'needs-summary' }); });
      acts.appendChild(call); pdf.className = 'btn nc-btn2';
    }
    acts.appendChild(pdf);
    if (MODE === 'lite') {
      /* Optional step two: same answers, only the questions they have not seen. */
      acts.appendChild(btn('Tell me a bit more (3 minutes)', 'btn nc-btn2', function () {
        S.id = uid(); S.t0 = Date.now(); S.more = 1; S.at = 0; S.consent = false; S.guide = false;
        MODE = 'lead'; sent = null; track('needs-more'); save(); draw();
      }));
    }
    acts.appendChild(el('p', 'nc-small', 'Opens your print window. Choose "Save as PDF" there to keep a copy.'));
    card.appendChild(acts);
    if (MODE !== 'pioneer') {
      var g = el('p', 'nc-small nc-guide'); g.innerHTML = sent.guide ? 'The guide is on its way: please confirm your address in the email you receive.' : 'While you wait: the free guide <a href="/en/7-loose-threads-guide/" target="_blank" rel="noopener">The 7 loose threads holding your business back</a>.';
      card.appendChild(g);
    }
    card.appendChild(el('p', 'nc-printfoot', 'pleko.es · Automation and AI, made to measure'));
    setTimeout(function () { var n = root.querySelector('.nc-nav'); if (n) n.remove(); }, 0);
  }

  draw();
})();
