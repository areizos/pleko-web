/* Portfolio "How it connects" tiles.
   The private portfolio content (served by n8n after the code check) holds
   <script type="application/json" class="hc-data"> blocks with the steps of each
   project. This file turns each block into numbered tiles with a small phone
   screen under each one. It holds no project data itself. */
(function () {
  var IC = {"key": "<circle cx=\"8\" cy=\"15\" r=\"4\"/><path d=\"M11 12l8-8M16 7l3 3M14 9l2 2\"/>", "cog": "<circle cx=\"12\" cy=\"12\" r=\"3\"/><path d=\"M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1\"/>", "db": "<ellipse cx=\"12\" cy=\"5\" rx=\"8\" ry=\"3\"/><path d=\"M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3\"/>", "screen": "<rect x=\"3\" y=\"4\" width=\"18\" height=\"12\" rx=\"2\"/><path d=\"M8 20h8M12 16v4\"/>", "rss": "<path d=\"M5 11a8 8 0 018 8M5 5a14 14 0 0114 14\"/><circle cx=\"6\" cy=\"18\" r=\"1.3\"/>", "send": "<path d=\"M21 3L3 11l7 3 3 7zM10 14l11-11\"/>", "inbox": "<path d=\"M3 13l3-8h12l3 8v6H3zM3 13h5l1 2h6l1-2h5\"/>", "cal": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"16\" rx=\"2\"/><path d=\"M3 10h18M8 3v4M16 3v4\"/>", "mail": "<rect x=\"3\" y=\"5\" width=\"18\" height=\"14\" rx=\"2\"/><path d=\"M3 7l9 6 9-6\"/>", "phone": "<rect x=\"7\" y=\"2\" width=\"10\" height=\"20\" rx=\"2\"/><path d=\"M11 18h2\"/>", "spark": "<path d=\"M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z\"/><path d=\"M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z\"/>", "mic": "<rect x=\"9\" y=\"3\" width=\"6\" height=\"11\" rx=\"3\"/><path d=\"M5 11a7 7 0 0014 0M12 18v3\"/>", "sheet": "<rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"2\"/><path d=\"M4 9h16M4 15h16M10 3v18\"/>", "user": "<circle cx=\"12\" cy=\"8\" r=\"4\"/><path d=\"M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6\"/>", "chat": "<path d=\"M4 5h16v11H9l-5 4z\"/>", "doc": "<path d=\"M6 2h9l5 5v15H6z\"/><path d=\"M14 2v6h6M9 13h8M9 17h6\"/>", "form": "<rect x=\"4\" y=\"3\" width=\"16\" height=\"18\" rx=\"2\"/><path d=\"M8 8h8M8 12h8M8 16h4\"/>", "bell": "<path d=\"M6 16V11a6 6 0 0112 0v5l2 2H4z\"/><path d=\"M10 21h4\"/>", "check": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M8 12l3 3 5-6\"/>", "code": "<path d=\"M8 7l-5 5 5 5M16 7l5 5-5 5M14 4l-4 16\"/>", "globe": "<circle cx=\"12\" cy=\"12\" r=\"9\"/><path d=\"M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18\"/>", "chart": "<path d=\"M4 20V4M4 20h16\"/><path d=\"M8 16v-4M12 16V8M16 16v-6\"/>", "link": "<path d=\"M10 14a4 4 0 006 0l3-3a4 4 0 00-6-6l-1 1M14 10a4 4 0 00-6 0l-3 3a4 4 0 006 6l1-1\"/>", "shield": "<path d=\"M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z\"/><path d=\"M9 12l2 2 4-4\"/>", "euro": "<path d=\"M18 6a7 7 0 100 12M4 10h10M4 14h10\"/>", "box": "<path d=\"M3 7l9-4 9 4v10l-9 4-9-4z\"/><path d=\"M3 7l9 4 9-4M12 11v10\"/>", "eye": "<path d=\"M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z\"/><circle cx=\"12\" cy=\"12\" r=\"3\"/>"};
  function e(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function ic(n) { return '<svg class="hc-i" viewBox="0 0 24 24" aria-hidden="true">' + (IC[n] || '') + '</svg>'; }
  function top(t, x) { return '<div class="hc-tb">' + e(t) + '<em>' + e(x || '') + '</em></div>'; }
  var TAG = { '': '', o: ' hc-o', g: ' hc-g' };
  function its(items) {
    return items.map(function (i) { return '<div class="hc-it"><i class="' + (i[0] ? 'd' : '') + '"></i>' + e(i[1]) + '<em class="' + (i[3] ? 'o' : '') + '">' + e(i[2]) + '</em></div>'; }).join('');
  }
  var S = {
    feed: function (a) { return top(a[1], a[2]) + a[3].map(function (i) { return '<div class="hc-art">' + (i[2] ? '<div class="hc-th"></div>' : '') + '<b>' + e(i[0]) + '</b><span>' + e(i[1]) + '</span></div>'; }).join(''); },
    flow: function (a) { return top('Workflow', '● active') + '<div class="hc-cv"><div class="hc-lk"></div>' + a[1].map(function (s) { return '<div class="hc-nd"><i></i>' + e(s) + '</div>'; }).join('') + '</div>'; },
    table: function (a) {
      return top(a[1], a[2]) + '<div class="hc-tbl"><div class="hc-tr hc-hd"><div>' + e(a[3][0]) + '</div><div>' + e(a[3][1]) + '</div></div>' +
        a[4].map(function (r) { return '<div class="hc-tr"><div>' + e(r[0]) + '</div><div><span class="hc-tag' + (TAG[r[2] || ''] || '') + '">' + e(r[1]) + '</span></div></div>'; }).join('') + '</div>';
    },
    // Bubble text may hold <b>, <br> and <i> from the portfolio content itself.
    chat: function (a) {
      return top(a[1], a[2]) + '<div class="hc-cs">' + a[3].map(function (b) { return '<div class="hc-bub' + (b[0] === 'me' ? ' hc-me' : b[0] === 'sm' ? ' hc-sm' : '') + '">' + b[1] + '</div>'; }).join('') + '</div>' + (a[4] ? '<div class="hc-inp"></div>' : '');
    },
    code: function () { return top('Sign in') + '<div class="hc-lbl" style="margin-top:10px">Email</div><div class="hc-fld">you@example.com</div><div class="hc-lbl" style="margin-top:6px">Enter the 6-digit code we sent</div><div class="hc-code"><i class="f">4</i><i class="f">8</i><i class="f">1</i><i class="f">9</i><i></i><i></i></div><div class="hc-btn">Sign in</div><div class="hc-lbl" style="text-align:center">Code expires in 10 min</div>'; },
    dash: function (a) { return top(a[1], a[2]) + (a[4] ? '<div class="hc-ring" style="--p:' + Number(a[4]) + '%"><span>' + Number(a[4]) + '%</span></div>' : '') + its(a[3]); },
    month: function (a) {
      var g = '';
      for (var d = 1; d <= 31; d++) g += '<i class="' + (a[4].indexOf(d) > -1 ? 'bb' : a[3].indexOf(d) > -1 ? 'b' : '') + '">' + d + '</i>';
      return top(a[1], a[2]) + '<div class="hc-mg">' + g + '</div>' + its(a[5]);
    },
    form: function (a) { return top(a[1]) + a[2].map(function (f) { return '<div class="hc-lbl" style="margin-top:4px">' + e(f[0]) + '</div><div class="hc-fld">' + e(f[1]) + '</div>'; }).join('') + '<div class="hc-btn" style="margin-top:6px">' + e(a[3]) + '</div>'; },
    doc: function (a) { return top(a[1], a[2]) + '<div class="hc-doc"><b>' + e(a[3]) + '</b>' + a[4].map(function (l) { return '<p>' + e(l) + '</p>'; }).join('') + '</div>'; },
    voice: function () {
      var h = [6, 12, 20, 9, 26, 14, 30, 18, 10, 22, 16, 8, 24, 12, 6, 18, 10, 5].map(function (x) { return '<i style="height:' + x + 'px"></i>'; }).join('');
      return top('Voice note', '0:14') + '<div class="hc-rec"><div class="hc-wave">' + h + '</div><div class="hc-dot"></div><div class="hc-lbl" style="text-align:center">Recording… press again to stop</div></div><div class="hc-bub hc-sm">"Remember to send the proposal to the bakery on Friday"</div>';
    },
    chart: function (a) { return top(a[1], a[2]) + '<div class="hc-chart">' + a[3].map(function (b) { return '<i style="height:' + Number(b) + '%"></i>'; }).join('') + '</div>' + a[4].map(function (r) { return '<div class="hc-it">' + e(r[0]) + '<em>' + e(r[1]) + '</em></div>'; }).join(''); },
    site: function () { return top('example.com') + '<div class="hc-site"><div class="hc-hero"><b>I automate and simplify your repetitive work.</b><span></span><span style="width:60%"></span><div class="hc-btn" style="width:70%">Book a call</div></div><div class="hc-mini"><i></i><i></i><i></i></div></div>'; },
    editor: function () { return top('Code editor', 'AI pair') + '<div class="hc-ed"><p class="c">&lt;!-- services --&gt;</p><p>&lt;section class="cards"&gt;</p><p>&nbsp;&nbsp;&lt;h2&gt;Services&lt;/h2&gt;</p><p class="a">+ &lt;p&gt;New card&lt;/p&gt;</p><p>&lt;/section&gt;</p></div><div class="hc-bub hc-sm">Add the new service card in ES and EN.</div><div class="hc-bub hc-me">Done, both languages ✓</div>'; }
  };
  function chain(nodes, label) {
    var n = nodes.length, o = '<div class="hc-wrap"><p class="hc-cap">' + e(label || 'How it connects') + '</p><ol class="hc-ch">';
    nodes.forEach(function (x, k) {
      var i = k + 1, scr = (S[x[4] && x[4][0]] || function () { return ''; })(x[4] || []);
      o += '<li class="hc-col' + (i === n ? ' hc-last' : '') + '"><div class="hc-tile"><span class="hc-num">' + i + '</span><div class="hc-ic">' + ic(x[0]) + '</div><div class="hc-n">' + e(x[1]) + '</div><div class="hc-r">' + e(x[2]) + '</div>' +
        (x[3] ? '<p class="hc-d">' + e(x[3]) + '</p>' : '') + (i % 4 === 0 && i < n ? '<span class="hc-more" aria-hidden="true">→ ' + (i + 1) + '</span>' : '') +
        '</div><div class="hc-ph" aria-hidden="true"><div class="hc-sc">' + scr + '</div></div></li>';
    });
    return o + '</ol></div>';
  }
  function render(root) {
    var blocks = root.querySelectorAll('script.hc-data');
    for (var j = 0; j < blocks.length; j++) {
      var b = blocks[j], nodes;
      try { nodes = JSON.parse(b.textContent); } catch (err) { continue; }
      var d = document.createElement('div');
      d.innerHTML = chain(nodes, b.getAttribute('data-label'));
      if (b.hasAttribute('data-play')) d.firstChild.classList.add('hc-play');
      b.replaceWith(d.firstChild);
    }
  }
  var box = document.getElementById('portfolio-body');
  if (!box) return;
  render(box);
  new MutationObserver(function () { render(box); }).observe(box, { childList: true });
})();
