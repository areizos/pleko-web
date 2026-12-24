/* pleko lab · 30 rough moving sketches (24 Dec 2026). Canvas only, no library.
   Each sketch: draw(c, p) with p = 0..1 through its loop (6, 12 or 24 s). */
(function () {
  'use strict';
  var T = '#006565', M = '#8ff6d0', O = '#cc5500', G = '#bdc9c8', D = '#6e7979', P = '#fcf9f8', MID = '#4fa69a';
  var W = 480, H = 300, TAU = Math.PI * 2, PI = Math.PI;

  function cl(x, a, b) { a = a == null ? 0 : a; b = b == null ? 1 : b; return x < a ? a : x > b ? b : x; }
  function seg(p, a, b) { return cl((p - a) / (b - a)); }
  function ez(x) { return x * x * (3 - 2 * x); }
  function sg(p, a, b) { return ez(seg(p, a, b)); }
  function lerp(a, b, k) { return a + (b - a) * k; }
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function ln(c, pts, col, w, close) { c.beginPath(); for (var i = 0; i < pts.length; i++) { if (i) c.lineTo(pts[i][0], pts[i][1]); else c.moveTo(pts[i][0], pts[i][1]); } if (close) c.closePath(); c.strokeStyle = col || T; c.lineWidth = w || 1.6; c.stroke(); }
  function poly(c, pts, fill, stroke, w) { c.beginPath(); for (var i = 0; i < pts.length; i++) { if (i) c.lineTo(pts[i][0], pts[i][1]); else c.moveTo(pts[i][0], pts[i][1]); } c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w || 1.6; c.stroke(); } }
  function ci(c, x, y, r, fill, stroke, w) { if (r <= 0) return; c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w || 1.6; c.stroke(); } }
  function rr(c, x, y, w, h, r, fill, stroke, lw) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1.6; c.stroke(); } }
  function al(c, a, fn) { var o = c.globalAlpha; c.globalAlpha = o * cl(a); fn(); c.globalAlpha = o; }
  function bz(a, b, d, e, t) { var u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * d[0] + t * t * t * e[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * d[1] + t * t * t * e[1]]; }
  function samp(a, b, d, e, n) { var o = []; for (var i = 0; i <= n; i++) o.push(bz(a, b, d, e, i / n)); return o; }
  function mk(pts) { var L = [0]; for (var i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts: pts, L: L, len: L[L.length - 1] }; }
  function at(path, u) { var d = cl(u) * path.len, L = path.L, i = 1; while (i < L.length - 1 && L[i] < d) i++; var a = path.pts[i - 1], b = path.pts[i], k = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; }
  function upto(path, u) { var d = cl(u) * path.len, o = [path.pts[0]], L = path.L; for (var i = 1; i < L.length; i++) { if (L[i] <= d) o.push(path.pts[i]); else { var e = at(path, u); o.push([e[0], e[1]]); break; } } return o; }
  function dark(c) { c.fillStyle = T; c.fillRect(0, 0, W, H); }

  var S = [];
  function add(n, g, name, says, dur, still, draw, noFade) { S.push({ n: n, g: g, name: name, says: says, dur: dur, still: still, draw: draw, fade: !noFade }); }

  /* ---------- 1 Marble run ---------- */
  (function () {
    var ramps = [[[60, 50], [400, 78]], [[420, 112], [80, 140]], [[60, 174], [400, 202]], [[420, 236], [150, 262]]];
    var path = mk([[60, 41], [404, 69], [416, 103], [76, 131], [64, 165], [404, 193], [416, 227], [158, 253]]);
    var trips = [path.L[1] / path.len, path.L[3] / path.len, path.L[5] / path.len, 1];
    var lev = [[426, 92], [54, 154], [426, 216], [128, 262]];
    add(1, 0, 'Marble run', 'One trigger, the whole chain runs.', 12, 0.8, function (c, p) {
      var u = seg(p, 0.06, 0.88), i;
      for (i = 0; i < 4; i++) { ln(c, ramps[i], T, 2.2); var e = ramps[i][1]; ln(c, [[e[0], e[1] - 10], e], T, 2.2); }
      for (i = 0; i < 4; i++) {
        var k = sg(u, trips[i] - 0.01, trips[i] + 0.03), x = lev[i][0], y = lev[i][1], side = i % 2 ? -1 : 1;
        if (i < 3) {
          var a = lerp(-0.6, 0.6, k) * side; ci(c, x, y, 2.5, T);
          ln(c, [[x - Math.cos(a) * 14, y - Math.sin(a) * 14], [x + Math.cos(a) * 14, y + Math.sin(a) * 14]], T, 2);
          var jx = x + side * 26, jy = y - 2; if (jx > 462) jx = 458; if (jx < 18) jx = 22;
          ci(c, jx, jy, 9, k > 0.5 ? M : P, T, 1.4);
          if (k > 0.5) ln(c, [[jx - 4, jy], [jx - 1, jy + 3], [jx + 4, jy - 3]], T, 1.6);
        } else {
          ln(c, [[x - 4, y - 18], [x, y + 4], [x + 44, y + 4], [x + 48, y - 18]], T, 2.2);
          if (k > 0.5) { ci(c, 60, 262, 9, M, T, 1.4); ln(c, [[56, 262], [59, 265], [64, 259]], T, 1.6); } else ci(c, 60, 262, 9, P, T, 1.4);
        }
      }
      var m = at(path, u); ci(c, m[0], m[1] - 1, 7, O);
    });
  })();

  /* ---------- 2 Dominoes with a pause ---------- */
  add(2, 0, 'Dominoes with a pause', 'It runs by itself, and waits for a human OK where it matters.', 12, 0.5, function (c, p) {
    var base = 215, h = 56, w = 8, i;
    ln(c, [[14, base], [466, base]], G, 1.6);
    for (i = 0; i < 14; i++) {
      var x = 28 + i * 26 + (i >= 7 ? 62 : 0);
      var st = i < 7 ? 0.06 + i * 0.035 : 0.63 + (i - 7) * 0.035;
      var k = seg(p, st, st + 0.07), tgt = (i === 6 || i === 13) ? PI / 2 : 1.19;
      c.save(); c.translate(x + w, base); c.rotate(k * k * tgt);
      rr(c, -w, -h, w, h, 2, i === 7 ? M : P, T, 1.6);
      if (i === 7) ci(c, -w / 2, -h + 9, 2.4, O);
      c.restore();
    }
    var fx = 28 + 7 * 26 + 62, a = sg(p, 0.42, 0.58) - sg(p, 0.68, 0.8), tap = sg(p, 0.6, 0.63) * 7;
    if (a > 0.01) al(c, a, function () {
      var tx = fx - 9 + tap, ty = base - h + 6 - (1 - a) * 40, sx = tx - 46, sy = ty - 80;
      c.lineCap = 'round'; ln(c, [[sx, sy], [tx, ty]], T, 17); ln(c, [[sx, sy], [tx, ty]], P, 13.8);
      ln(c, [[tx - 7, ty - 2], [tx - 1, ty + 4]], T, 1.2);
    });
  });

  /* ---------- 3 Newton's cradle ---------- */
  add(3, 0, 'Newton’s cradle', 'Information passes through your tools and nobody retypes it.', 6, 0.12, function (c, p) {
    var s = Math.sin(TAU * p), A = 0.62, top = 50, len = 150, r = 21, i;
    ln(c, [[110, 250], [110, top], [370, top], [370, 250]], T, 2.4); ln(c, [[90, 250], [390, 250]], G, 1.6);
    for (i = 0; i < 5; i++) {
      var ang = i === 0 ? -A * Math.max(0, s) : i === 4 ? A * Math.max(0, -s) : 0;
      var px = 240 + (i - 2) * 42, bx = px + Math.sin(ang) * len, by = top + Math.cos(ang) * len;
      ln(c, [[px, top], [bx, by]], D, 1);
      ci(c, bx, by, r, P, T, 1.8);
      if (i === 4) ci(c, bx, by, 3.2, O);
    }
  }, true);

  /* ---------- 4 Sorting board ---------- */
  (function () {
    var R = rng(41), balls = [], cnt = [0, 0, 0], k;
    for (k = 0; k < 15; k++) {
      var kind = Math.floor(R() * 3), rights = [1, 3, 5][kind], ch = [0, 0, 0, 0, 0, 0], n = 0;
      while (n < rights) { var j = Math.floor(R() * 6); if (!ch[j]) { ch[j] = 1; n++; } }
      var wp = [[240, 26]], o = 0;
      for (var r = 0; r < 6; r++) { wp.push([240 + o * 18, 54 + r * 26]); o += ch[r] ? 1 : -1; }
      var idx = cnt[kind]++, cx = 240 + [-4, 0, 4][kind] * 18;
      wp.push([cx + o * 0, 214]);
      wp.push([cx - 16 + (idx % 3) * 16, 272 - Math.floor(idx / 3) * 13]);
      balls.push({ kind: kind, wp: wp });
    }
    function ball(c, x, y, kind) { ci(c, x, y, 5.5, kind === 0 ? T : kind === 1 ? M : P, T, 1.4); }
    add(4, 0, 'Sorting board', 'AI sorting what comes in, each thing to its place.', 12, 0.85, function (c, p) {
      var r, j, i;
      ln(c, [[222, 10], [234, 30]], T, 1.8); ln(c, [[258, 10], [246, 30]], T, 1.8); ci(c, 240, 10, 2.6, O);
      for (r = 0; r < 6; r++) for (j = 0; j <= r; j++) ci(c, 240 + (2 * j - r) * 18, 62 + r * 26, 2.2, D);
      for (i = 0; i < 3; i++) { var cx = 240 + [-4, 0, 4][i] * 18; ln(c, [[cx - 27, 226], [cx - 27, 280], [cx + 27, 280], [cx + 27, 226]], T, 1.8); ball(c, cx, 292, i); }
      for (i = 0; i < balls.length; i++) {
        var st = 0.04 + i * 0.05, q = seg(p, st, st + 0.17); if (q <= 0) continue;
        var f = q * 8, a = Math.min(7, Math.floor(f)), fr = f - a, A = balls[i].wp[a], B = balls[i].wp[a + 1] || A;
        ball(c, lerp(A[0], B[0], fr), lerp(A[1], B[1], fr) - Math.sin(fr * PI) * 5, balls[i].kind);
      }
    });
  })();

  /* ---------- 5 Music box drum ---------- */
  (function () {
    var R = rng(7), pins = [], i, used = {};
    for (i = 0; i < 15; i++) { var col = Math.floor(R() * 16), st = Math.floor(R() * 12); if (used[col + '_' + st]) continue; used[col + '_' + st] = 1; pins.push({ col: col, th: st * TAU / 12 }); }
    add(5, 0, 'Music box drum', 'Write the rule once and it plays the same every time.', 12, 0.3, function (c, p) {
      var pl = [], j, x;
      for (j = 0; j < 16; j++) pl.push(99);
      rr(c, 92, 70, 296, 100, 6, P, T, 2);
      c.beginPath(); c.ellipse(92, 120, 7, 50, 0, 0, TAU); c.fillStyle = P; c.fill(); c.strokeStyle = T; c.lineWidth = 2; c.stroke();
      for (j = 0; j < pins.length; j++) {
        var ph = pins[j].th + TAU * p, cs = Math.cos(ph); x = 104 + pins[j].col * 18.2;
        if (cs > 0) ci(c, x, 120 + 48 * Math.sin(ph), 0.8 + 2.4 * cs, T);
        var pp = (((PI / 2 - pins[j].th) / TAU) % 1 + 1) % 1, dt = (((p - pp) % 1) + 1) % 1 * 12;
        if (dt < pl[pins[j].col]) pl[pins[j].col] = dt;
      }
      ln(c, [[96, 268], [392, 220], [392, 232], [96, 280]], T, 1.8, true);
      for (j = 0; j < 16; j++) {
        x = 104 + j * 18.2; var by = 267 - j * 3.05, dt2 = pl[j], wob = dt2 < 2.5 ? 3.2 * Math.exp(-dt2 * 2.2) * Math.sin(dt2 * 28) : 0;
        c.beginPath(); c.moveTo(x, by); c.quadraticCurveTo(x, (by + 176) / 2, x + wob, 176); c.strokeStyle = T; c.lineWidth = 2.6; c.stroke();
        if (dt2 < 1.4) (function (x, dt2) { al(c, 1 - dt2 / 1.4, function () { ci(c, x, 196 + dt2 * 6, 3 + dt2 * 7, null, MID, 1.4); }); })(x, dt2);
      }
      ln(c, [[388, 120], [424, 120]], T, 2.4);
      var ha = TAU * p * 4, hx = 424 + Math.cos(ha) * 15, hy = 120 + Math.sin(ha) * 15;
      ln(c, [[424, 120], [hx, hy]], T, 2.4); ci(c, hx, hy, 4, O);
    }, true);
  })();

  /* ---------- 6 Pendulum wave ---------- */
  add(6, 0, 'Pendulum wave', 'Out of step, then back in unison.', 24, 0.045, function (c, p) {
    var n = 12, i;
    ln(c, [[200, 22], [280, 22]], T, 3);
    for (i = n - 1; i >= 0; i--) {
      var L = 78 + i * 16.5, N = 16 - i, th = 0.42 * Math.cos(TAU * N * p), x = 240 + L * Math.sin(th), y = 22 + L * Math.cos(th);
      ln(c, [[240, 22], [x, y]], G, 0.9);
      ci(c, x, y, 6.5, i === n - 1 ? P : P, T, 1.6);
      if (i === n - 1) ci(c, x, y, 2.6, O);
    }
  }, true);

  /* ---------- 7 Train switchyard ---------- */
  (function () {
    var ys = [70, 230, 150], paths = [], k;
    for (k = 0; k < 3; k++) paths.push(mk([[14, 150]].concat(samp([170, 150], [222, 150], [228, ys[k]], [280, ys[k]], 24)).concat([[410, ys[k]]])));
    function mark(c, kind, x, y, s) { if (kind === 0) ci(c, x, y, s, T); else if (kind === 1) rr(c, x - s, y - s, s * 2, s * 2, 1, T); else poly(c, [[x, y - s * 1.2], [x + s * 1.1, y + s * 0.9], [x - s * 1.1, y + s * 0.9]], T); }
    add(7, 0, 'Train switchyard', 'Everything routed to the right place, with no one at the lever.', 12, 0.5, function (c, p) {
      var k2;
      for (k2 = 0; k2 < 3; k2++) { ln(c, paths[k2].pts, G, 4.5); ln(c, [[418, ys[k2] - 9], [418, ys[k2] + 9]], T, 2.4); mark(c, k2, 446, ys[k2], 5); }
      var cur = ys[0];
      for (k2 = 1; k2 < 3; k2++) cur = lerp(cur, ys[k2], sg(p, k2 * 0.28 - 0.06, k2 * 0.28 + 0.02));
      var sa = Math.atan2(cur - 150, 70);
      ln(c, [[170, 150], [170 + Math.cos(sa) * 26, 150 + Math.sin(sa) * 26]], T, 3); ci(c, 170, 150, 4, O);
      for (k2 = 0; k2 < 3; k2++) {
        var st = 0.05 + k2 * 0.28, q = sg(p, st, st + 0.27); if (p < st) continue;
        var e = at(paths[k2], q * 0.94);
        c.save(); c.translate(e[0], e[1]); c.rotate(e[2]); rr(c, -17, -9, 34, 18, 4, P, T, 1.8); mark(c, k2, 0, 0, 4); c.restore();
      }
    });
  })();

  /* ---------- 8 Tube post ---------- */
  (function () {
    var routes = [mk([[126, 226], [126, 58], [353, 58], [353, 118]]), mk([[265, 118], [265, 172], [353, 172], [353, 228]]), mk([[160, 118], [160, 172], [215, 172], [215, 228]])];
    var trays = [[126, 240], [353, 132], [265, 132], [353, 242], [160, 132], [215, 242]];
    add(8, 0, 'Tube post', 'Messages reach the right person by themselves.', 12, 0.3, function (c, p) {
      var i;
      rr(c, 70, 40, 340, 220, 4, null, T, 2.2); ln(c, [[70, 150], [410, 150]], T, 1.6); ln(c, [[183, 40], [183, 260]], T, 1.2); ln(c, [[297, 40], [297, 260]], T, 1.2);
      ln(c, [[60, 260], [420, 260]], T, 2.2);
      c.lineJoin = 'round';
      for (i = 0; i < 3; i++) { ln(c, routes[i].pts, G, 10); ln(c, routes[i].pts, P, 6); }
      var arr = [sg(p, 0.33, 0.36), sg(p, 0.58, 0.61), sg(p, 0.83, 0.86)], dest = [1, 3, 5];
      for (i = 0; i < 6; i++) {
        var t = trays[i], di = dest.indexOf(i), lit = di >= 0 ? arr[di] : 0;
        if (lit > 0) al(c, lit, function () { rr(c, t[0] - 13, t[1] - 9, 26, 12, 2, M); });
        ln(c, [[t[0] - 14, t[1] - 10], [t[0] - 14, t[1] + 3], [t[0] + 14, t[1] + 3], [t[0] + 14, t[1] - 10]], T, 1.8);
      }
      for (i = 0; i < 3; i++) {
        var st = 0.05 + i * 0.25, q = seg(p, st, st + 0.29); if (q <= 0 || q >= 1) continue;
        var e = at(routes[i], ez(q)); c.save(); c.translate(e[0], e[1]); c.rotate(e[2]); rr(c, -8, -3.2, 16, 6.4, 3.2, i === 0 ? O : T); c.restore();
      }
    });
  })();

  /* ---------- 9 Telephone switchboard ---------- */
  (function () {
    var cab = [{ a: 0, b: 3 }, { a: 2, b: 1 }, { a: 5, b: 4 }];
    function sx(i) { return 100 + i * 56; }
    add(9, 0, 'Telephone switchboard', 'Your tools get plugged into each other.', 12, 0.85, function (c, p) {
      var i, done = 0;
      rr(c, 60, 36, 360, 186, 10, null, T, 2.2); ln(c, [[40, 262], [440, 262]], T, 2.2);
      for (i = 0; i < 6; i++) { ci(c, sx(i), 96, 9, P, T, 1.8); ci(c, sx(i), 96, 3, T); ci(c, sx(i), 172, 9, P, T, 1.8); ci(c, sx(i), 172, 3, T); }
      for (i = 0; i < 3; i++) {
        var st = 0.08 + i * 0.25, k = sg(p, st, st + 0.2), ax = sx(cab[i].a), ex = lerp(ax + 14, sx(cab[i].b), k), ey = lerp(256, 172, k) - Math.sin(k * PI) * 30;
        if (k >= 1) done++;
        ci(c, ax, 66, 4, k >= 1 ? M : P, T, 1.2); ci(c, sx(cab[i].b), 200, 4, k >= 1 ? M : P, T, 1.2);
        c.beginPath(); c.moveTo(ax, 96); c.quadraticCurveTo((ax + ex) / 2, Math.max(96, ey) + 70 - k * 20, ex, ey); c.strokeStyle = [T, MID, D][i]; c.lineWidth = 3; c.stroke();
        ci(c, ex, ey, 5, T); ci(c, ax, 96, 5, T);
      }
      ci(c, 398, 56, 4, done === 3 ? O : G);
    });
  })();

  /* ---------- 10 Split-flap board ---------- */
  (function () {
    var rows = ['SENT   14', 'FILED  09', 'BOOKED  3'], CH = 'ABCDEFGHIJKLMNOPRSTUVWXYZ0123456789';
    add(10, 0, 'Split-flap board', 'What got done overnight, flipped into view.', 12, 0.8, function (c, p) {
      var r, k;
      rr(c, 52, 44, 376, 212, 10, null, T, 2); ci(c, 410, 60, 3.4, O);
      c.font = '600 26px "Source Sans 3", system-ui, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (r = 0; r < 3; r++) for (k = 0; k < 9; k++) {
        var x = 72 + k * 38, y = 72 + r * 58, st = 0.08 + (r * 9 + k) * 0.014, q = seg(p, st, st + 0.2), tg = rows[r][k], ch = ' ';
        if (q >= 1) ch = tg; else if (q > 0 && tg !== ' ') ch = CH[(Math.floor(p * 12 * 11) + r * 7 + k * 13) % CH.length];
        rr(c, x, y, 32, 44, 4, T);
        c.fillStyle = P; c.fillText(ch, x + 16, y + 23);
        if (q > 0 && q < 1 && tg !== ' ') { var f = (p * 12 * 11) % 1; c.fillStyle = 'rgba(0,77,77,.85)'; c.fillRect(x, y + 22 * f, 32, 22 * (1 - f)); }
        c.fillStyle = P; c.globalAlpha *= 0.5; c.fillRect(x, y + 21.5, 32, 1); c.globalAlpha /= 0.5;
      }
      c.textAlign = 'start'; c.textBaseline = 'alphabetic';
    });
  })();

  /* ---------- 11 Abacus ---------- */
  add(11, 0, 'Abacus', 'The hours you get back, counted one by one.', 12, 0.5, function (c, p) {
    var r, i, count = 0;
    rr(c, 80, 40, 320, 190, 8, null, T, 3);
    for (r = 0; r < 3; r++) {
      var y = 78 + r * 57; ln(c, [[82, y], [398, y]], D, 1.4);
      for (i = 0; i < 6; i++) {
        var k = r * 6 + (5 - i), f = ez(cl(p * 21 - k)), x = lerp(104 + i * 21, 376 - (5 - i) * 21, f);
        if (f > 0.5) count++;
        c.beginPath(); c.ellipse(x, y, 9, 15, 0, 0, TAU); c.fillStyle = f > 0 && f < 1 ? O : f >= 1 ? T : P; c.fill(); c.strokeStyle = f > 0 && f < 1 ? O : T; c.lineWidth = 1.6; c.stroke();
      }
    }
    c.font = '600 28px Literata, Georgia, serif'; c.fillStyle = T; c.textAlign = 'center'; c.fillText(count + ' h', 240, 272); c.textAlign = 'start';
  });

  /* ---------- 12 Murmuration ---------- */
  (function () {
    var R = rng(12), b = [], i;
    for (i = 0; i < 150; i++) b.push({ sx: 20 + R() * 440, sy: 20 + R() * 260, u: R() + R() + R() - 1.5, v: R() + R() + R() - 1.5, ph: R() * TAU, s: 1.2 + R() * 1.2 });
    add(12, 1, 'Murmuration', 'Scattered dots become one flock that turns together.', 12, 0.6, function (c, p) {
      var k = sg(p, 0.1, 0.42), cx = 240 + 120 * Math.sin(TAU * p * 2), cy = 150 + 50 * Math.sin(TAU * p * 3 + 1), rot = 0.6 * Math.sin(TAU * p * 2 + 0.5);
      var ax = 95 * (1 + 0.45 * Math.sin(TAU * p * 3)), ay = 38 * (1 - 0.3 * Math.sin(TAU * p * 3)), cr = Math.cos(rot), sr = Math.sin(rot), j;
      for (j = 0; j < b.length; j++) {
        var o = b[j], fx = o.u * ax, fy = o.v * ay + 14 * Math.sin(o.u * 3 + TAU * p * 4);
        var X = lerp(o.sx + 5 * Math.sin(TAU * p * 2 + o.ph), cx + fx * cr - fy * sr, k), Y = lerp(o.sy + 5 * Math.cos(TAU * p * 2 + o.ph), cy + fx * sr + fy * cr, k);
        ci(c, X, Y, o.s, j === 0 ? O : T);
      }
    });
  })();

  /* ---------- 13 Fireflies ---------- */
  (function () {
    var R = rng(13), f = [], i;
    for (i = 0; i < 42; i++) f.push({ x: 24 + R() * 432, y: 24 + R() * 220, ph: R(), d: R() * TAU });
    add(13, 1, 'Fireflies', 'Random blinking that slowly falls into one rhythm.', 12, 0.83, function (c, p) {
      dark(c); var k = sg(p, 0.15, 0.62), t = p * 12, j;
      for (j = 0; j < 30; j++) { var gx = 8 + j * 16; al(c, 0.35, function () { ln(c, [[gx, 300], [gx + 5 * Math.sin(j * 2.3), 300 - 12 - 10 * Math.abs(Math.sin(j * 1.7))]], M, 1.2); }); }
      for (j = 0; j < f.length; j++) {
        var o = f[j], bl = Math.pow(Math.max(0, Math.sin(TAU * (t / 2 + o.ph * (1 - k)))), 4), x = o.x + 6 * Math.sin(TAU * p + o.d), y = o.y + 5 * Math.cos(TAU * p * 2 + o.d);
        (function (x, y, bl, j) { al(c, 0.22 * bl, function () { ci(c, x, y, 11, j === 0 ? '#ffb27a' : M); }); al(c, 0.25 + 0.75 * bl, function () { ci(c, x, y, 2.2, j === 0 ? O : M); }); })(x, y, bl, j);
      }
    });
  })();

  /* ---------- 14 Roots under the trees ---------- */
  (function () {
    var tx = [80, 190, 300, 410], ms = [[135, 226], [245, 212], [355, 232]], pts = [], i, marks = [0];
    for (i = 0; i < 3; i++) {
      var a = [tx[i], 150], m = ms[i], b = [tx[i + 1], 150];
      pts = pts.concat(samp(a, [a[0], a[1] + 55], [m[0] - 25, m[1]], m, 16)).concat(samp(m, [m[0] + 25, m[1]], [b[0], b[1] + 55], b, 16));
    }
    var path = mk(pts); for (i = 1; i <= 3; i++) marks.push(path.L[i * 34 - 1] / path.len);
    var R = rng(14), rl = [];
    for (i = 0; i < 26; i++) { var u = R(), e = at(path, u), an = PI / 2 + (R() - 0.5) * 2.2, l = 10 + R() * 26; rl.push([[e[0], e[1]], [e[0] + Math.cos(an) * l, Math.max(156, e[1] + Math.sin(an) * l)]]); }
    add(14, 1, 'Roots under the trees', 'What looks separate above ground is connected below.', 12, 0.55, function (c, p) {
      var u = seg(p, 0.06, 0.9), j;
      ln(c, [[10, 150], [470, 150]], T, 1.8);
      for (j = 0; j < rl.length; j++) ln(c, rl[j], G, 1.1);
      ln(c, path.pts, MID, 1.8);
      for (j = 0; j < 4; j++) {
        var r = [30, 36, 28, 33][j], cy = 150 - 38 - r, d = u - marks[j], fl = (d >= 0 && u > 0) ? Math.exp(-d * 9) : 0;
        ln(c, [[tx[j], 150], [tx[j], cy + r - 2]], T, 2.6);
        (function (j, r, cy, fl) { if (fl > 0.02) al(c, fl, function () { ci(c, tx[j], cy, r, M); }); })(j, r, cy, fl);
        ci(c, tx[j], cy, r, null, T, 1.8);
      }
      var e2 = at(path, u); ci(c, e2[0], e2[1], 4.2, O);
    });
  })();

  /* ---------- 15 Ant trail ---------- */
  (function () {
    var trail = mk(samp([58, 228], [190, 250], [250, 50], [424, 82], 40)), R = rng(15), an = [], i, N = 16;
    for (i = 0; i < N; i++) an.push({ a: 0.6 + R() * 0.9, b: 0.6 + R() * 0.9, f: R() * TAU, g: R() * TAU });
    function pos(i, p) {
      var o = an[i], t = p * 12, wx = 240 + 205 * Math.sin(t * 0.45 * o.a + o.f) * Math.cos(t * 0.13 + o.g), wy = 150 + 120 * Math.sin(t * 0.38 * o.b + o.g);
      var fr = ((i / N + p * 3) % 1 + 1) % 1, s = 1 - Math.abs(2 * fr - 1), e = at(trail, s), side = fr < 0.5 ? 4 : -4;
      var k = sg(p, 0.24 + i * 0.018, 0.46 + i * 0.018);
      return [lerp(wx, e[0] - Math.sin(e[2]) * side, k), lerp(wy, e[1] + Math.cos(e[2]) * side, k)];
    }
    add(15, 1, 'Ant trail', 'Once someone finds the way, it becomes the way.', 12, 0.75, function (c, p) {
      c.beginPath(); c.ellipse(48, 236, 26, 12, 0, PI, TAU); c.strokeStyle = T; c.lineWidth = 1.8; c.stroke(); ln(c, [[14, 236], [84, 236]], T, 1.8); ci(c, 50, 232, 3, T);
      al(c, sg(p, 0.35, 0.6) * 0.8, function () { c.setLineDash([2, 7]); ln(c, trail.pts, MID, 1.6); c.setLineDash([]); });
      ci(c, 434, 80, 5, O);
      for (var i2 = 0; i2 < N; i2++) {
        var a = pos(i2, p), b = pos(i2, p + 0.0015), ang = Math.atan2(b[1] - a[1], b[0] - a[0]), cx = Math.cos(ang), sy = Math.sin(ang);
        ci(c, a[0] - cx * 4, a[1] - sy * 4, 2.4, T); ci(c, a[0], a[1], 1.6, T); ci(c, a[0] + cx * 3.4, a[1] + sy * 3.4, 2, T);
      }
    });
  })();

  /* ---------- 16 Streams into one river ---------- */
  (function () {
    var curves = [], i, ms = [[88, 118], [240, 118], [392, 118]];
    function cv(a, b, w) { var my = (a[1] + b[1]) / 2; curves.push({ pts: samp(a, [a[0], my], [b[0], my], b, 20), w: w }); }
    for (i = 0; i < 6; i++) cv([50 + i * 76, 30], ms[Math.floor(i / 2)], 2.2);
    for (i = 0; i < 3; i++) cv(ms[i], [240, 206], 4.6);
    cv([240, 206], [240, 250], 8.5);
    add(16, 1, 'Streams into one river', 'Many sources, one place where the truth lives.', 6, 0.4, function (c, p) {
      var j;
      c.lineCap = 'round';
      for (j = 0; j < curves.length; j++) ln(c, curves[j].pts, T, curves[j].w);
      c.lineCap = 'butt'; c.setLineDash([5, 15]); c.lineDashOffset = -p * 120;
      for (j = 0; j < curves.length; j++) ln(c, curves[j].pts, P, curves[j].w * 0.42);
      c.setLineDash([]); c.lineDashOffset = 0; c.lineCap = 'round';
      for (j = 0; j < 6; j++) ci(c, 50 + j * 76, 26, 5, P, T, 1.8);
      ci(c, 240, 264, 18, '#c9fbe9', T, 2); ci(c, 240, 264, 3.6, O);
    }, true);
  })();

  /* ---------- 17 Lighthouse and boats ---------- */
  (function () {
    var R = rng(17), boats = [], i;
    for (i = 0; i < 7; i++) boats.push({ r: 55 + R() * 85, a: (i / 7 + R() * 0.08) * TAU, h: R() * TAU });
    add(17, 1, 'Lighthouse and boats', 'Every device checks in when the beam comes round.', 6, 0.3, function (c, p) {
      dark(c); var a = TAU * p, j;
      c.setLineDash([2, 8]); for (j = 0; j < 3; j++) al(c, 0.3, function () { ci(c, 240, 150, [50, 95, 140][j], null, P, 1); }); c.setLineDash([]);
      al(c, 0.4, function () { c.beginPath(); c.moveTo(240, 150); c.arc(240, 150, 260, a - 0.34, a); c.closePath(); c.fillStyle = M; c.fill(); });
      for (j = 0; j < boats.length; j++) {
        var o = boats[j], x = 240 + Math.cos(o.a) * o.r * 1.25, y = 150 + Math.sin(o.a) * o.r * 0.9, an = Math.atan2(y - 150, x - 240);
        var d = ((a - an) % TAU + TAU) % TAU / TAU * 6, br = Math.exp(-d * 0.8);
        c.save(); c.translate(x, y); c.rotate(o.h); c.beginPath(); c.moveTo(-9, 0); c.quadraticCurveTo(0, -6, 10, 0); c.quadraticCurveTo(0, 6, -9, 0); c.strokeStyle = P; c.lineWidth = 1.4; c.stroke(); c.restore();
        (function (x, y, d, br) { al(c, 0.25 + 0.75 * br, function () { ci(c, x, y, 2.4, M); }); if (d < 1.6) al(c, 1 - d / 1.6, function () { ci(c, x, y, 4 + d * 9, null, M, 1.2); }); })(x, y, d, br);
      }
      ci(c, 240, 150, 10, P); ci(c, 240, 150, 3.6, O);
    }, true);
  })();

  /* ---------- 18 Plant and drip ---------- */
  add(18, 1, 'Plant and drip', 'Small steady care, and it keeps growing.', 12, 0.9, function (c, p) {
    var j, sc = [], tot = 0;
    for (j = 0; j < 4; j++) { sc.push(sg(p, 0.14 + j * 0.2, 0.28 + j * 0.2)); tot += sc[j]; }
    var h = 26 + 38 * tot, top = 226 - h;
    c.beginPath(); c.moveTo(240, 226); c.quadraticCurveTo(246, 226 - h / 2, 240, top); c.strokeStyle = T; c.lineWidth = 2.4; c.stroke();
    for (j = 0; j < 4; j++) if (sc[j] > 0) {
      var side = j % 2 ? 1 : -1, y = 200 - j * 38, s = sc[j];
      c.save(); c.translate(241, y); c.scale(side * s, s); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(18, -26, 46, -20); c.quadraticCurveTo(30, 4, 0, 0); c.fillStyle = '#c9fbe9'; c.fill(); c.strokeStyle = T; c.lineWidth = 1.6 / Math.max(s, 0.3); c.stroke(); c.restore();
    }
    poly(c, [[206, 228], [274, 228], [264, 276], [216, 276]], P, T, 2.2); ln(c, [[200, 228], [280, 228]], T, 3);
    ln(c, [[20, 46], [258, 46], [258, 62]], T, 3); ln(c, [[252, 62], [264, 62]], T, 3);
    for (j = 0; j < 4; j++) { var q = seg(p, 0.04 + j * 0.2, 0.14 + j * 0.2); if (q > 0 && q < 1) ci(c, 258, lerp(68, 222, q * q), 4, M, T, 1.4); }
    ci(c, 84, 46, 14, P, T, 2); var ha = TAU * p * 5 - PI / 2; ln(c, [[84, 46], [84 + Math.cos(ha) * 9, 46 + Math.sin(ha) * 9]], T, 1.6); ci(c, 84, 46, 2.6, O);
  });

  /* ---------- 19 Metro map ---------- */
  (function () {
    var clean = [[], [[110, 280], [153, 237], [197, 193], [240, 150], [240, 110], [240, 70], [240, 30]], [[60, 40], [130, 40], [185, 95], [240, 150], [295, 205], [350, 260], [430, 260]], []], i, R = rng(19), tang = [], cols = [T, MID, D, M], ws = [4, 4, 4, 6];
    for (i = 0; i < 7; i++) { clean[0].push([40 + i * 66.67, 150]); clean[3].push([373.3, 30 + i * 41.5]); }
    for (i = 0; i < 4; i++) tang.push(clean[i].map(function (q) { return [cl(q[0] + (R() - 0.5) * 300, 24, 456), cl(q[1] + (R() - 0.5) * 240, 22, 278)]; }));
    function spline(c, pts, s, col, w) {
      c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
      for (var j = 0; j < pts.length - 1; j++) { var p0 = pts[j - 1] || pts[j], p1 = pts[j], p2 = pts[j + 1], p3 = pts[j + 2] || p2; c.bezierCurveTo(p1[0] + (p2[0] - p0[0]) / 4 * s, p1[1] + (p2[1] - p0[1]) / 4 * s, p2[0] - (p3[0] - p1[0]) / 4 * s, p2[1] - (p3[1] - p1[1]) / 4 * s, p2[0], p2[1]); }
      c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.stroke();
    }
    add(19, 2, 'Metro map', 'The spaghetti becomes a map, with one place where everything meets.', 12, 0.8, function (c, p) {
      var k = sg(p, 0.18, 0.55), j, n;
      for (j = 3; j >= 0; j--) { var pts = clean[j].map(function (q, n2) { return [lerp(tang[j][n2][0], q[0], k), lerp(tang[j][n2][1], q[1], k)]; }); spline(c, pts, 1 - k, cols[j], ws[j]); clean[j]._p = pts; }
      al(c, sg(p, 0.45, 0.6), function () {
        for (j = 0; j < 4; j++) for (n = 0; n < 7; n++) { var q = clean[j]._p[n]; if (Math.abs(q[0] - 240) < 3 && Math.abs(q[1] - 150) < 3) continue; ci(c, q[0], q[1], 4, P, T, 1.6); }
        ci(c, 240, 150, 10, P, T, 2.2); ci(c, 240, 150, 3.8, O);
      });
    });
  })();

  /* ---------- 20 Cutaway house ---------- */
  add(20, 2, 'Cutaway house', 'The home reacts to the day by itself.', 12, 0.84, function (c, p) {
    var s = seg(p, 0, 0.7), sx = 20 + 440 * s, sy = 112 - 92 * Math.sin(PI * s), night = sg(p, 0.68, 0.76), j;
    al(c, 1 - sg(p, 0.64, 0.7), function () { ci(c, sx, sy, 9, P, T, 1.8); for (j = 0; j < 8; j++) { var a = j * TAU / 8 + p * 3; ln(c, [[sx + Math.cos(a) * 13, sy + Math.sin(a) * 13], [sx + Math.cos(a) * 17, sy + Math.sin(a) * 17]], T, 1.4); } });
    al(c, night, function () { c.beginPath(); c.arc(430, 40, 11, 0.6, 0.6 + PI * 1.25); c.quadraticCurveTo(430, 42, 439, 46.2); c.strokeStyle = T; c.lineWidth = 1.8; c.stroke(); });
    poly(c, [[110, 125], [110, 275], [370, 275], [370, 125]], null, T, 2.4); ln(c, [[92, 127], [240, 60], [388, 127]], T, 2.4);
    ln(c, [[110, 200], [370, 200]], T, 1.6); ln(c, [[240, 125], [240, 275]], T, 1.4); ln(c, [[80, 275], [400, 275]], T, 2.4);
    c.setLineDash([2, 5]); ln(c, [[240, 200], [175, 182]], G, 1.1); ln(c, [[240, 200], [305, 150]], G, 1.1); ln(c, [[240, 200], [165, 235]], G, 1.1); c.setLineDash([]);
    var bl = sg(p, 0.3, 0.42) * (1 - night);
    rr(c, 150, 140, 50, 40, 2, P, T, 1.8); ln(c, [[175, 140], [175, 180]], T, 1);
    if (bl > 0.01) { c.fillStyle = MID; c.fillRect(151, 141, 48, 38 * bl); for (j = 1; j < 5; j++) if (j * 8 < 38 * bl) ln(c, [[151, 141 + j * 8], [199, 141 + j * 8]], P, 1); }
    ln(c, [[305, 125], [305, 146]], T, 1.4); poly(c, [[296, 158], [314, 158], [309, 146], [301, 146]], P, T, 1.6);
    al(c, night * 0.75, function () { poly(c, [[297, 159], [313, 159], [338, 199], [272, 199]], M); });
    rr(c, 135, 240, 60, 28, 3, P, T, 1.8); for (j = 1; j < 6; j++) ln(c, [[135 + j * 10, 240], [135 + j * 10, 268]], T, 1);
    al(c, sg(p, 0.72, 0.8), function () { for (j = 0; j < 3; j++) { c.beginPath(); for (var y = 0; y <= 22; y += 2) { var x = 150 + j * 15 + 3 * Math.sin(y * 0.5 + p * TAU * 4 + j); if (y) c.lineTo(x, 234 - y); else c.moveTo(x, 234 - y); } c.strokeStyle = MID; c.lineWidth = 1.5; c.stroke(); } });
    rr(c, 290, 225, 34, 50, 2, P, T, 1.8); ci(c, 317, 252, 1.8, T);
    [0.3, 0.68, 0.72].forEach(function (t0) { var d = p - t0; if (d > 0 && d < 0.09) al(c, 1 - d / 0.09, function () { ci(c, 240, 200, 5 + d * 260, null, O, 1.3); }); });
    ci(c, 240, 200, 6, P, T, 1.6); ci(c, 240, 200, 3, O);
  });

  /* ---------- 21 Night harbour ---------- */
  add(21, 2, 'Night harbour', 'The work keeps moving while you sleep.', 12, 0.55, function (c, p) {
    dark(c); var cyc = Math.min(2, Math.floor(p * 3)), q = p * 3 - cyc, n, j;
    if (p >= 1) q = 1;
    c.beginPath(); c.arc(70, 50, 13, 0.5, 0.5 + PI * 1.3); c.strokeStyle = P; c.lineWidth = 1.6; c.stroke();
    ln(c, [[0, 235], [250, 235], [250, 262]], P, 2);
    c.beginPath(); for (j = 250; j <= 480; j += 4) { var wy = 252 + 2.5 * Math.sin(j * 0.09 + p * TAU * 2); if (j === 250) c.moveTo(j, wy); else c.lineTo(j, wy); } c.strokeStyle = M; c.lineWidth = 1.4; c.stroke();
    poly(c, [[278, 215], [462, 215], [446, 250], [292, 250]], T, P, 1.8);
    rr(c, 12, 207, 36, 28, 2, null, P, 1.6); ln(c, [[8, 208], [30, 192], [52, 208]], P, 1.6); rr(c, 24, 216, 11, 10, 1, M);
    c.font = 'italic 13px Literata, Georgia, serif'; c.fillStyle = P; for (j = 0; j < 3; j++) { var zf = ((p * 2 + j / 3) % 1); al(c, (1 - zf) * 0.8, function () { c.fillText('z', 40 + zf * 14 + j * 2, 190 - zf * 26); }); }
    ln(c, [[186, 235], [196, 70]], P, 2); ln(c, [[236, 235], [226, 70]], P, 2); ln(c, [[110, 70], [420, 70]], P, 2.6); ln(c, [[211, 36], [130, 70]], P, 1.1); ln(c, [[211, 36], [400, 70]], P, 1.1); ln(c, [[211, 36], [211, 70]], P, 1.6);
    function sxn(n) { return 330 + n * 34; } function qxn(n) { return 78 + n * 34; }
    for (n = 0; n < 3; n++) {
      if (n > cyc || (n === cyc && q < 0.15)) rr(c, sxn(n) - 15, 199, 30, 16, 2, T, P, 1.6);
      if (n < cyc || (n === cyc && q >= 0.72)) rr(c, qxn(n) - 15, 219, 30, 16, 2, T, P, 1.6);
    }
    var prev = cyc > 0 ? qxn(cyc - 1) : sxn(0);
    var tx = q < 0.3 ? lerp(prev, sxn(cyc), sg(q, 0, 0.08)) : lerp(sxn(cyc), qxn(cyc), sg(q, 0.3, 0.55));
    var hy = q < 0.15 ? lerp(100, 199, sg(q, 0.06, 0.15)) : q < 0.3 ? lerp(199, 100, sg(q, 0.15, 0.3)) : q < 0.55 ? 100 : q < 0.72 ? lerp(100, 219, sg(q, 0.55, 0.72)) : lerp(219, 100, sg(q, 0.76, 0.95));
    rr(c, tx - 11, 64, 22, 10, 2, P); ln(c, [[tx, 74], [tx, hy]], P, 1.2); ln(c, [[tx - 13, hy], [tx + 13, hy]], P, 2);
    if (q >= 0.15 && q < 0.72) rr(c, tx - 15, hy, 30, 16, 2, T, P, 1.6);
    ci(c, tx, 69, 3.2, O);
  });

  /* ---------- 22 Orrery ---------- */
  add(22, 2, 'Orrery', 'Everything moves around one centre.', 12, 0.2, function (c, p) {
    var rx = [50, 92, 134, 178], rev = [5, 3, 2, 1], pr = [4, 6, 5, 8], j;
    ln(c, [[240, 140], [240, 252]], T, 2.6); poly(c, [[200, 268], [280, 268], [266, 252], [214, 252]], P, T, 2);
    for (j = 0; j < 4; j++) { c.beginPath(); c.ellipse(240, 140, rx[j], rx[j] * 0.42, 0, 0, TAU); c.strokeStyle = G; c.lineWidth = 1.1; c.stroke(); }
    for (j = 3; j >= 0; j--) {
      var a = TAU * p * rev[j] + j * 1.7, x = 240 + Math.cos(a) * rx[j], y = 140 + Math.sin(a) * rx[j] * 0.42;
      ln(c, [[240, 140], [x, y]], D, 1); ci(c, x, y, pr[j], j % 2 ? '#c9fbe9' : P, T, 1.8);
      if (j === 3) { var b = TAU * p * 8; ci(c, x + Math.cos(b) * 15, y + Math.sin(b) * 7, 2.4, T); }
    }
    ci(c, 240, 140, 9, P, T, 2); ci(c, 240, 140, 4, O);
  }, true);

  /* ---------- 23 Mirrors and one beam ---------- */
  (function () {
    var pts = [[44, 240], [180, 240], [180, 70], [340, 70], [340, 190], [436, 190]], off = [1.0, -0.9, 0.8, -1.1];
    function dir(a, b) { var l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }
    add(23, 2, 'Mirrors and one beam', 'One source of light, turned until it reaches every room.', 12, 0.85, function (c, p) {
      var i, g = [sg(p, 0.03, 0.08)];
      for (i = 0; i < 4; i++) g.push(sg(p, 0.24 + i * 0.17, 0.29 + i * 0.17));
      for (i = 0; i < 5; i++) if (g[i] > 0) {
        var a = pts[i], b = pts[i + 1], e = [lerp(a[0], b[0], g[i]), lerp(a[1], b[1], g[i])];
        ln(c, [a, e], M, 6); ln(c, [a, e], T, 1.2);
      }
      for (i = 0; i < 4; i++) {
        var m = pts[i + 1], din = dir(pts[i], m), dout = dir(m, pts[i + 2]), k = sg(p, 0.12 + i * 0.17, 0.24 + i * 0.17);
        var ang = Math.atan2(din[1] + dout[1], din[0] + dout[0]) + (1 - k) * off[i], mx = Math.cos(ang), my = Math.sin(ang);
        if (g[i] >= 1 && k < 1) { var d = din[0] * mx + din[1] * my, ox = 2 * d * mx - din[0], oy = 2 * d * my - din[1]; al(c, 0.6, function () { ln(c, [m, [m[0] + ox * 46, m[1] + oy * 46]], M, 6); ln(c, [m, [m[0] + ox * 46, m[1] + oy * 46]], T, 1); }); }
        ci(c, m[0], m[1], 22, g[i + 1] > 0 ? 'rgba(143,246,208,.35)' : null, G, 1.1);
        ln(c, [[m[0] - mx * 16, m[1] - my * 16], [m[0] + mx * 16, m[1] + my * 16]], T, 3.4);
      }
      ci(c, 444, 190, 14, g[4] >= 1 ? M : P, T, 2);
      ci(c, 36, 240, 11, P, T, 2); ci(c, 36, 240, 3.6, O);
    });
  })();

  /* ---------- 24 Contour lines ---------- */
  (function () {
    var trail = mk(samp([30, 280], [120, 250], [130, 130], [240, 150], 40));
    add(24, 2, 'Contour lines', 'Rough ground made simple, and a path across it.', 12, 0.85, function (c, p) {
      var rough = 1 - sg(p, 0.12, 0.52), j;
      for (j = 0; j < 7; j++) {
        var rb = 14 + j * 16; c.beginPath();
        for (var a = 0; a <= 120; a++) {
          var th = a / 120 * TAU, r = rb * (1 + 0.09 * Math.sin(2 * th + j * 0.35) + rough * (0.13 * Math.sin(7 * th + j * 1.3) + 0.08 * Math.sin(13 * th + j * 2.1) + 0.05 * Math.sin(23 * th + j)));
          var x = 240 + Math.cos(th) * r * 1.62, y = 150 + Math.sin(th) * r * 0.86; if (a) c.lineTo(x, y); else c.moveTo(x, y);
        }
        c.closePath(); c.strokeStyle = j < 2 ? T : j < 5 ? MID : G; c.lineWidth = 1.3; c.stroke();
      }
      var u = sg(p, 0.55, 0.8);
      if (u > 0) { c.setLineDash([5, 6]); ln(c, upto(trail, u), T, 2); c.setLineDash([]); }
      al(c, sg(p, 0.78, 0.84), function () { ci(c, 240, 150, 4.4, O); });
    });
  })();

  /* ---------- 25 Magnet and filings ---------- */
  (function () {
    var R = rng(25), f = [], i;
    for (i = 0; i < 300; i++) f.push({ x: 10 + R() * 460, y: 8 + R() * 284, a: R() * PI });
    add(25, 3, 'Magnet and filings', 'One reference point and everything lines up.', 12, 0.8, function (c, p) {
      var dy = lerp(-20, 150, sg(p, 0.06, 0.28)), j;
      c.strokeStyle = T; c.lineWidth = 1.5; c.beginPath();
      for (j = 0; j < f.length; j++) {
        var o = f[j], rx = o.x - 240, ry = o.y - 150, d = Math.hypot(rx, ry); if (d < 20) continue;
        var ux = rx / d, uy = ry / d, tg = Math.atan2(3 * ux * uy, 3 * ux * ux - 1), k = sg(p, 0.26 + d / 270 * 0.28, 0.4 + d / 270 * 0.28);
        var df = ((tg - o.a + PI / 2) % PI + PI) % PI - PI / 2, a = o.a + df * k + (1 - k) * 0.25 * Math.sin(p * TAU * 2 + j), cx = Math.cos(a) * 4.5, sy = Math.sin(a) * 4.5;
        c.moveTo(o.x - cx, o.y - sy); c.lineTo(o.x + cx, o.y + sy);
      }
      c.stroke(); ci(c, 240, dy, 12, P); ci(c, 240, dy, 5.5, O);
    });
  })();

  /* ---------- 26 Harmonograph ---------- */
  add(26, 3, 'Harmonograph', 'Two simple swings draw something rich.', 12, 0.86, function (c, p) {
    var um = TAU * 14 * seg(p, 0.03, 0.86), n = Math.max(2, Math.floor(um * 16)), x = 0, y = 0, i;
    c.beginPath();
    for (i = 0; i <= n; i++) { var u = um * i / n, e = Math.exp(-0.019 * u); x = 240 + 168 * Math.sin(2.006 * u + PI / 2) * e; y = 150 + 118 * Math.sin(3 * u) * e; if (i) c.lineTo(x, y); else c.moveTo(x, y); }
    c.strokeStyle = T; c.lineWidth = 0.9; c.globalAlpha *= 0.85; c.stroke(); c.globalAlpha /= 0.85;
    ln(c, [[10, 296], [x, y]], G, 1); ln(c, [[470, 296], [x, y]], G, 1); ci(c, x, y, 3.6, O);
  });

  /* ---------- 27 Tangram ---------- */
  (function () {
    var pc = [[[0, 0], [4, 0], [2, 2]], [[0, 0], [2, 2], [0, 4]], [[4, 4], [2, 4], [4, 2]], [[4, 0], [4, 2], [3, 1]], [[2, 2], [3, 3], [1, 3]], [[2, 2], [3, 1], [4, 2], [3, 3]], [[0, 4], [1, 3], [3, 3], [2, 4]]];
    var sc = [[-150, -70, 1.1], [150, 60, -0.8], [-120, 80, 2.2], [130, -90, -1.6], [40, 110, 0.9], [-30, -105, 0.7], [175, -20, -2.4]], fl = [0.5, 0.3, 0.16, 0.4, 0.22, 0.08, 0.34], U = 44;
    add(27, 3, 'Tangram', 'Seven loose pieces, one clear shape.', 12, 0.8, function (c, p) {
      for (var i = 0; i < 7; i++) {
        var pts = pc[i], cx = 0, cy = 0, j; for (j = 0; j < pts.length; j++) { cx += pts[j][0]; cy += pts[j][1]; } cx /= pts.length; cy /= pts.length;
        var k = sg(p, 0.2 + i * 0.045, 0.48 + i * 0.045), bob = (1 - k) * 4 * Math.sin(TAU * p * 2 + i);
        c.save(); c.translate(240 - 2 * U + cx * U + sc[i][0] * (1 - k), 150 - 2 * U + cy * U + sc[i][1] * (1 - k) + bob); c.rotate(sc[i][2] * (1 - k));
        poly(c, pts.map(function (q) { return [(q[0] - cx) * U, (q[1] - cy) * U]; }), 'rgba(0,101,101,' + fl[i] + ')', T, 1.6);
        if (i === 5) ci(c, 0, 0, 4, O);
        c.restore();
      }
    });
  })();

  /* ---------- 28 Hanging mobile ---------- */
  add(28, 3, 'Hanging mobile', 'Change one thing and the rest finds its balance.', 12, 0.85, function (c, p) {
    var tau = (p - 0.3) * 12, env = tau > 0 ? Math.exp(-0.55 * tau) * Math.cos(2.1 * tau) : 0, tau2 = tau - 0.4, env2 = tau2 > 0 ? Math.exp(-0.5 * tau2) * Math.cos(1.7 * tau2) : 0;
    var t2 = 0.03 * Math.sin(TAU * p * 2) + 0.34 * (tau > 0 ? env * (1 - Math.exp(-tau * 6)) : 0), t1 = 0.02 * Math.sin(TAU * p * 2 + 1) + 0.13 * (tau2 > 0 ? env2 * (1 - Math.exp(-tau2 * 5)) : 0);
    var sh = 16 * sg(p, 0.32, 0.6), att = sg(p, 0.2, 0.3);
    ln(c, [[240, 0], [240, 52]], D, 1);
    var l1 = [240 - Math.cos(t1) * 120, 52 - Math.sin(t1) * 120], r1 = [240 + Math.cos(t1) * 84, 52 + Math.sin(t1) * 84];
    c.lineCap = 'round'; ln(c, [l1, r1], T, 2.6); ci(c, 240, 52, 3, T);
    ln(c, [l1, [l1[0], l1[1] + 56]], D, 1); ci(c, l1[0], l1[1] + 80, 24, '#c9fbe9', T, 1.8);
    var pv = [r1[0], r1[1] + 44]; ln(c, [r1, pv], D, 1);
    var l2 = [pv[0] - Math.cos(t2) * (62 + sh), pv[1] - Math.sin(t2) * (62 + sh)], r2 = [pv[0] + Math.cos(t2) * (62 - sh), pv[1] + Math.sin(t2) * (62 - sh)];
    ln(c, [l2, r2], T, 2.6); ci(c, pv[0], pv[1], 3, T);
    ln(c, [l2, [l2[0], l2[1] + 40]], D, 1); poly(c, [[l2[0], l2[1] + 40], [l2[0] + 17, l2[1] + 70], [l2[0] - 17, l2[1] + 70]], P, T, 1.8);
    ln(c, [r2, [r2[0], r2[1] + 30]], D, 1); rr(c, r2[0] - 12, r2[1] + 30, 24, 24, 4, P, T, 1.8);
    al(c, att, function () { var yy = r2[1] + 54 + (1 - att) * 40; ln(c, [[r2[0], yy], [r2[0], yy + 22]], D, 1); ci(c, r2[0], yy + 33, 11, P, T, 1.8); ci(c, r2[0], yy + 33, 3.4, O); });
  });

  /* ---------- 29 Tidy desk ---------- */
  (function () {
    var R = rng(29), ob = [], i;
    var dr = [
      function (c) { rr(c, -14, -26, 28, 52, 5, P, T, 1.8); ln(c, [[-4, 20], [4, 20]], T, 1.4); ci(c, 8, -19, 2.6, O); },
      function (c) { ci(c, -12, 0, 8, P, T, 1.8); ci(c, -12, 0, 2.4, T); ln(c, [[-4, 0], [22, 0]], T, 2); ln(c, [[13, 0], [13, 6]], T, 2); ln(c, [[19, 0], [19, 5]], T, 2); },
      function (c) { c.beginPath(); c.arc(17, 0, 8, -1.2, 1.2); c.strokeStyle = T; c.lineWidth = 2.4; c.stroke(); ci(c, 0, 0, 17, P, T, 1.8); ci(c, 0, 0, 12, 'rgba(0,101,101,.28)', T, 1); },
      function (c) { rr(c, -30, -3.5, 52, 7, 3, P, T, 1.6); poly(c, [[22, -3.5], [32, 0], [22, 3.5]], T, T, 1); },
      function (c) { rr(c, -13, -24, 26, 48, 1, P, T, 1.6); for (var j = 0; j < 5; j++) ln(c, [[-8, -16 + j * 8], [j % 2 ? 4 : 8, -16 + j * 8]], D, 1.1); },
      function (c) { ci(c, 0, 0, 10, P, T, 1.8); ci(c, 0, 0, 6, null, T, 1); },
      function (c) { rr(c, -17, -17, 34, 34, 1, '#c9fbe9', T, 1.6); ln(c, [[-10, -6], [9, -6]], T, 1.1); ln(c, [[-10, 1], [4, 1]], T, 1.1); },
      function (c) { rr(c, -23, -15, 46, 30, 4, P, T, 1.8); ln(c, [[-23, -6], [23, -6]], T, 3); },
      function (c) { rr(c, -6, -16, 12, 32, 6, null, T, 1.6); rr(c, -3, -10, 6, 22, 3, null, T, 1.4); },
      function (c) { ci(c, -12, 0, 9, null, T, 1.8); ci(c, 12, 0, 9, null, T, 1.8); ln(c, [[-3, -1], [3, -1]], T, 1.8); },
      function (c) { rr(c, -18, -7, 26, 14, 2, P, T, 1.8); rr(c, 8, -5, 11, 10, 1, P, T, 1.6); },
      function (c) { rr(c, -20, -27, 40, 54, 3, P, T, 1.8); for (var j = 0; j < 6; j++) ci(c, -14, -20 + j * 8, 1.6, T); }
    ];
    for (i = 0; i < 12; i++) ob.push({ x: 50 + R() * 380, y: 45 + R() * 210, r: (R() - 0.5) * 2.6, gx: 90 + (i % 4) * 100, gy: 70 + Math.floor(i / 4) * 80 });
    add(29, 3, 'Tidy desk', 'From a mess you search to a place for everything.', 12, 0.8, function (c, p) {
      for (var j = 0; j < 12; j++) { var o = ob[j], k = sg(p, 0.2 + j * 0.03, 0.42 + j * 0.03); c.save(); c.translate(lerp(o.x, o.gx, k), lerp(o.y, o.gy, k)); c.rotate(o.r * (1 - k)); dr[j](c); c.restore(); }
    });
  })();

  /* ---------- 30 Three cups and a ball ---------- */
  (function () {
    var sw = [[0, 1], [1, 2], [0, 2], [0, 1]], xs = [140, 240, 340];
    function cup(c, x, y, a) { poly(c, [[x - 24, y - 62], [x + 24, y - 62], [x + 34, y], [x - 34, y]], 'rgba(252,249,248,' + a + ')', T, 2.2); ln(c, [[x - 26, y - 50], [x + 26, y - 50]], T, 1.2); }
    add(30, 3, 'Three cups and a ball', 'You shouldn’t have to guess.', 12, 0.85, function (c, p) {
      var slot = [0, 1, 2], pos = [], i, j, base = 220;
      for (i = 0; i < 3; i++) pos.push([xs[i], 0]);
      for (j = 0; j < 4; j++) {
        var st = 0.2 + j * 0.11, k = sg(p, st, st + 0.1), A = sw[j][0], B = sw[j][1], ca = slot.indexOf(A), cb = slot.indexOf(B);
        if (k >= 1) { slot[ca] = B; slot[cb] = A; pos[ca] = [xs[B], 0]; pos[cb] = [xs[A], 0]; }
        else if (k > 0) { pos[ca] = [lerp(xs[A], xs[B], k), -Math.sin(k * PI) * 22]; pos[cb] = [lerp(xs[B], xs[A], k), Math.sin(k * PI) * 12]; break; }
        else break;
      }
      var lift = (1 - sg(p, 0.06, 0.15)) * 54, a = 1 - 0.88 * sg(p, 0.68, 0.78);
      ln(c, [[60, base], [420, base]], T, 2);
      ci(c, pos[1][0], base - 11 + pos[1][1], 9, O);
      var order = [0, 1, 2].sort(function (m, n) { return pos[m][1] - pos[n][1]; });
      for (i = 0; i < 3; i++) { var q = order[i]; cup(c, pos[q][0], base + pos[q][1] - (q === 1 ? lift : 0), a); }
      al(c, sg(p, 0.76, 0.84), function () { c.font = 'italic 19px Literata, Georgia, serif'; c.fillStyle = T; c.textAlign = 'center'; c.fillText('You shouldn’t have to guess.', 240, 268); c.textAlign = 'start'; });
    });
  })();

  /* ================= page wiring ================= */
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var playing = !reduce, items = [], t0 = performance.now(), paused = 0, pauseAt = 0;
  var groups = document.querySelectorAll('[data-g]');

  function render(it, p) {
    var c = it.ctx; c.setTransform(it.s, 0, 0, it.s, 0, 0); c.clearRect(0, 0, W, H);
    c.globalAlpha = it.sk.fade ? Math.min(1, seg(p, 0, 0.035), 1 - seg(p, 0.955, 1)) : 1;
    c.lineCap = 'round'; c.lineJoin = 'round'; c.setLineDash([]);
    c.save(); it.sk.draw(c, p); c.restore();
  }
  function size(it) { var w = it.cv.clientWidth || W, d = Math.min(2, window.devicePixelRatio || 1); it.cv.width = Math.round(w * d); it.cv.height = Math.round(w * d * H / W); it.s = it.cv.width / W; }

  S.sort(function (a, b) { return a.n - b.n; }).forEach(function (sk) {
    var host = groups[sk.g]; if (!host) return;
    var fig = document.createElement('figure'); fig.className = 'sk'; fig.id = 's' + sk.n;
    var cv = document.createElement('canvas'); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', sk.name + '. ' + sk.says);
    var cap = document.createElement('figcaption'), b = document.createElement('b'), sp = document.createElement('span'), nm = document.createElement('i');
    nm.textContent = sk.n; b.appendChild(nm); b.appendChild(document.createTextNode(' ' + sk.name)); sp.textContent = sk.says;
    cap.appendChild(b); cap.appendChild(sp); fig.appendChild(cv); fig.appendChild(cap); host.appendChild(fig);
    var it = { sk: sk, cv: cv, ctx: cv.getContext('2d'), vis: false, s: 1 }; items.push(it);
  });

  function still() { items.forEach(function (it) { render(it, it.sk.still); }); }
  var holdP = null;
  function resize() { items.forEach(size); if (!playing) { if (holdP != null) items.forEach(function (it) { render(it, holdP); }); else if (pauseAt) frame(pauseAt, 'all'); else still(); } }
  function frame(now, once) {
    var t = (now - t0 - paused) / 1000;
    items.forEach(function (it) { if (it.vis || once === 'all') render(it, (t % it.sk.dur) / it.sk.dur); });
  }
  function loop(now) { if (!playing) return; frame(now); requestAnimationFrame(loop); }

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { for (var i = 0; i < items.length; i++) if (items[i].cv === e.target) items[i].vis = e.isIntersecting; }); }, { rootMargin: '80px' });
    items.forEach(function (it) { io.observe(it.cv); });
  } else items.forEach(function (it) { it.vis = true; });

  var btn = document.getElementById('sk-toggle');
  function label() { if (btn) btn.textContent = playing ? 'Pause all' : 'Play all'; }
  if (btn) btn.addEventListener('click', function () {
    var now = performance.now();
    if (playing) { playing = false; pauseAt = now; } else { holdP = null; if (pauseAt) paused += now - pauseAt; else t0 = now; pauseAt = 0; playing = true; requestAnimationFrame(loop); }
    label();
  });
  window.addEventListener('resize', resize);
  items.forEach(size); label(); still();
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!playing) still(); });
  if (playing) requestAnimationFrame(loop);
  window.__sk30 = function (p) { playing = false; holdP = p == null ? null : p; pauseAt = 0; label(); items.forEach(function (it) { render(it, p == null ? it.sk.still : p); }); };
})();
