/* pleko lab · 15 ideas from the competitor study. Small helpers only, no library. */
(function () {
  // C: weave draft. Rows are tools, columns are steps. 1 = the tool acts, 2 = a person decides.
  var tools = ['Web form', 'Sheet', 'Quote template', 'You', 'Email'];
  var steps = [
    { say: 'Step 1. A customer fills in the form on your website.', on: [1, 0, 0, 0, 0] },
    { say: 'Step 2. Their details are saved to your sheet, with nothing to retype.', on: [0, 1, 0, 0, 0] },
    { say: 'Step 3. A quote is drafted from your template and your price list.', on: [0, 1, 1, 0, 0] },
    { say: 'Step 4. You read it and approve it. Nothing goes out before this.', on: [0, 0, 0, 2, 0] },
    { say: 'Step 5. The quote is emailed and the sheet is marked as sent.', on: [0, 1, 0, 0, 1] },
    { say: 'Step 6. After five days with no reply, a reminder goes out.', on: [0, 1, 0, 0, 1] }
  ];
  var draft = document.getElementById('draft');
  var say = document.getElementById('draft-say');
  if (draft) {
    var rest = say.textContent;
    draft.style.gridTemplateColumns = 'auto repeat(' + steps.length + ',minmax(0,3.5rem))';
    var pick = function (c) {
      draft.classList.toggle('has-pick', c >= 0);
      [].forEach.call(draft.querySelectorAll('[data-c]'), function (el) {
        el.classList.toggle('pick', +el.dataset.c === c);
      });
      say.textContent = c >= 0 ? steps[c].say : rest;
    };
    tools.forEach(function (t, r) {
      var lab = document.createElement('div');
      lab.className = 'draft__tool';
      lab.textContent = t;
      draft.appendChild(lab);
      steps.forEach(function (s, c) {
        var cell = document.createElement('div');
        cell.className = 'draft__c' + (s.on[r] === 1 ? ' on' : s.on[r] === 2 ? ' you' : '');
        cell.dataset.c = c;
        cell.addEventListener('mouseenter', function () { pick(c); });
        draft.appendChild(cell);
      });
    });
    draft.appendChild(document.createElement('div'));
    steps.forEach(function (s, c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'draft__n';
      b.dataset.c = c;
      b.textContent = c + 1;
      b.setAttribute('aria-label', s.say);
      b.addEventListener('click', function () { pick(c); });
      b.addEventListener('focus', function () { pick(c); });
      b.addEventListener('mouseenter', function () { pick(c); });
      draft.appendChild(b);
    });
    draft.addEventListener('mouseleave', function () { pick(-1); });
  }

  // D: threads from each marked word to its row.
  var ba = document.getElementById('ba');
  if (ba) {
    var svg = ba.querySelector('svg');
    var NS = 'http://www.w3.org/2000/svg';
    var draw = function () {
      var box = ba.getBoundingClientRect();
      var stacked = getComputedStyle(ba).gridTemplateColumns.split(' ').length < 2;
      svg.innerHTML = '';
      [].forEach.call(ba.querySelectorAll('mark'), function (m, i, all) {
        var a = m.getBoundingClientRect();
        var b = ba.querySelector('dl [data-k="' + m.dataset.k + '"]').getBoundingClientRect();
        var x1, y1, x2, y2, d;
        if (stacked) {
          x1 = a.left + a.width / 2 - box.left; y1 = a.bottom - box.top + 2;
          x2 = b.left - box.left; y2 = b.top + b.height / 2 - box.top;
          var gx = 5 + i * 4, top = ba.querySelector('.ba__msg').getBoundingClientRect().bottom - box.top + 12;
          d = 'M' + x1 + ' ' + y1 + 'C' + x1 + ' ' + (top + 10) + ' ' + gx + ' ' + (top - 30) + ' ' + gx + ' ' + (top + 30) +
            'L' + gx + ' ' + (y2 - 10) + 'Q' + gx + ' ' + y2 + ' ' + x2 + ' ' + y2;
        } else {
          x1 = a.right - box.left + 2; y1 = a.top + a.height / 2 - box.top;
          x2 = b.left - box.left; y2 = b.top + b.height / 2 - box.top;
          var mx = (x1 + x2) / 2 + 20;
          d = 'M' + x1 + ' ' + y1 + 'C' + mx + ' ' + y1 + ' ' + mx + ' ' + y2 + ' ' + x2 + ' ' + y2;
        }
        var p = document.createElementNS(NS, 'path');
        p.setAttribute('d', d);
        svg.appendChild(p);
        if (i === all.length - 1) {
          var c = document.createElementNS(NS, 'circle');
          c.setAttribute('cx', x2); c.setAttribute('cy', y2); c.setAttribute('r', 4);
          svg.appendChild(c);
        }
      });
    };
    draw();
    window.addEventListener('resize', draw);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(draw);
  }

  // F: sketch to real.
  var cmp = document.getElementById('cmp');
  if (cmp) cmp.querySelector('input').addEventListener('input', function (e) {
    cmp.style.setProperty('--p', e.target.value + '%');
  });

  // H and L: tap to open.
  [].forEach.call(document.querySelectorAll('.peel'), function (b) {
    b.addEventListener('click', function () { b.classList.toggle('is-open'); });
  });
  [].forEach.call(document.querySelectorAll('.flip'), function (b) {
    b.addEventListener('click', function () { b.setAttribute('aria-pressed', b.classList.toggle('is-on')); });
  });

  // J: one week, before and after. Numbers are quarter-hours; 'y' = the block that stays human (two quarters).
  var week = document.getElementById('week');
  if (week) {
    var days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
    var data = [[3, 2], [2], [3, 1, 'y'], [2, 2], [4]];
    var total = 0;
    data.forEach(function (d) { d.forEach(function (b) { total += b === 'y' ? 2 : b; }); });
    var fmt = function (q) { var m = q * 15, hh = Math.floor(m / 60), mm = m % 60; return (hh ? hh + ' h ' : '') + (mm ? mm + ' min' : ''); };
    var row = function (label, after) {
      var h = '<div class="wk__row"><span class="wk__k">' + label + '</span>';
      data.forEach(function (d) {
        h += '<div class="wk__d">';
        d.forEach(function (b) {
          var you = b === 'y';
          h += '<i class="' + (you ? 'you' : after ? 'gone' : '') + '" style="height:' + (you ? 1.5 : b * 0.75) + 'rem"></i>';
        });
        h += '</div>';
      });
      return h + '<span class="wk__sum">' + fmt(after ? 2 : total) + '</span></div>';
    };
    week.innerHTML = row('Before', false) + row('After', true) +
      '<div class="wk__row"><span></span>' + days.map(function (d) { return '<span class="wk__day">' + d + '</span>'; }).join('') + '<span></span></div>' +
      '<p class="wk__leg"><span><i></i>copied by hand</span><span><i class="gone"></i>now runs by itself</span><span><i class="you"></i>still yours: the weekly check</span></p>';
  }

  // O: paper pile. Times a week x minutes x 4.33 weeks in a month.
  var r = document.getElementById('pile-r');
  if (r) {
    var stack = document.getElementById('pile-s');
    var txt = document.getElementById('pile-t');
    var out = document.getElementById('pile-o');
    var upd = function () {
      var n = +r.value, h = '';
      var min = +document.querySelector('input[name="pm"]:checked').value;
      for (var i = 0; i < n; i++) {
        h += '<i style="bottom:' + (i * 2.8) + 'px;left:' + ((i * 7) % 11 - 5 + 8) + 'px;transform:rotate(' + ((i * 13) % 9 - 4) + 'deg)"></i>';
      }
      stack.innerHTML = h;
      out.textContent = n;
      var hours = Math.round(n * min * 4.33 / 6) / 10;
      txt.innerHTML = n === 0 ? 'Nothing to copy. Lucky you.' : 'That is about <b>' + hours + ' hours a month</b> of typing something that already exists.';
    };
    r.addEventListener('input', upd);
    [].forEach.call(document.querySelectorAll('input[name="pm"]'), function (el) { el.addEventListener('change', upd); });
    upd();
  }
})();
