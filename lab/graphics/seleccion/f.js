/* pleko lab · the selection · round 4 (24 Dec 2026): four versions of the marble sorter. Orange is used freely here (Alex, 24 Dec). */
(function () {
  'use strict';
  const K = window.PK, { T, TD, M, PM, PM2, O, G, D, P, MID, TAU, PI, cl, seg, ez, sg, lerp, back, rng, ln, ci, al, mk, at, check, round } = K;
  const R = 10, LIGHT = 'rgba(255,255,255,.8)', OS = 'rgba(204,85,0,.16)', FONT = '600 13px "Source Sans 3", system-ui, sans-serif';

  /* marbles: 0 teal, 1 mint, 2 white, 3 orange, 4 the odd two-tone one */
  function ball(c, x, y, k, r) {
    r = r || R;
    if (k === 4) { c.beginPath(); c.arc(x, y, r, PI * .75, PI * 1.75); c.closePath(); c.fillStyle = T; c.fill(); c.beginPath(); c.arc(x, y, r, PI * 1.75, PI * .75); c.closePath(); c.fillStyle = O; c.fill(); ci(c, x, y, r, null, T, 1.5); }
    else ci(c, x, y, r, [T, M, P, O][k], k === 3 ? '#a34400' : T, 1.5);
    ci(c, x - r * .34, y - r * .38, r * .2, LIGHT);
  }
  function mixed(per, odd, seed) { const rnd = rng(seed), a = []; for (let k = 0; k < 4; k++) for (let i = 0; i < per; i++) a.push(k); for (let i = 0; i < odd; i++) a.push(4); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return { a, rnd }; }
  /* a marble's trip is a list of timed legs; nodes remember when they were visited, edges when they were used */
  function kit() {
    const EV = {}, LV = {};
    return {
      start(m, t, at0) { m.t = t; m.t0 = t; m.cur = at0; m.legs = []; },
      line(m, b, dur, e) { const a = m.cur; m.legs.push({ t0: m.t, t1: m.t + dur, f: k => { k = e ? e(k) : ez(k); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k)]; } }); m.t += dur; m.cur = b; },
      fn(m, f, dur, end) { m.legs.push({ t0: m.t, t1: m.t + dur, f }); m.t += dur; m.cur = end; },
      where(m, p) { if (p < m.t0) return null; for (let i = 0; i < m.legs.length; i++) { const l = m.legs[i]; if (p < l.t1) return l.f((p - l.t0) / (l.t1 - l.t0)); } return m.cur; },
      ev(id, t, d) { (EV[id] = EV[id] || []).push({ t, d }); },
      pulse(id, p, w) { let g = 0; (EV[id] || []).forEach(e => { const d = Math.abs(p - e.t) / (w || .022); if (d < 1) g = Math.max(g, 1 - d); }); return g; },
      lean(id, p) { let a = 0; (EV[id] || []).forEach(e => { a = lerp(a, e.d, sg(p, e.t - .012, e.t + .008)); }); return a; },
      use(key, t0, t1) { (LV[key] = LV[key] || []).push([t0, t1]); },
      live(key, p) { return (LV[key] || []).some(q => p >= q[0] && p < q[1]); }
    };
  }
  const fall = k => k * k;
  const edge = (c, a, b, on) => { if (on) ln(c, [a, b], OS, 8); ln(c, [a, b], on ? O : G, on ? 2.6 : 1.5); };
  function node(c, x, y, r, g) { al(c, g * .9, () => ci(c, x, y, r + 4 + 9 * (1 - g), null, O, 1.8)); ci(c, x, y, r, P, T, 2); al(c, g, () => ci(c, x, y, r - 1, OS)); }
  function tube(c, x, top, bot) { c.beginPath(); c.moveTo(x - 14, top); c.lineTo(x - 14, bot); c.arc(x, bot, 14, PI, 0, true); c.lineTo(x + 14, top); c.fillStyle = 'rgba(233,250,244,.75)'; c.fill(); c.strokeStyle = T; c.lineWidth = 2.2; c.stroke(); ln(c, [[x - 19, top], [x - 14, top]], T, 2.2); ln(c, [[x + 14, top], [x + 19, top]], T, 2.2); }
  const text = (c, s, x, y, al2, col) => { c.font = FONT; c.fillStyle = col || T; c.textAlign = al2 || 'center'; c.fillText(s, x, y); c.textAlign = 'start'; };
  const done = (ms, p, odd) => ms.filter(m => (m.k === 4) === !!odd && p >= m.t).length;

  /* ================= 4a the pyramid, with a hopper and gates ================= */
  (function () {
    const X = kit(), DX = 104, RY = [124, 180, 236, 292], NX = (r, i) => 360 + (2 * i - r) * DX / 2, GAP = .036, T0 = .04, E = .045, mx = mixed(4, 2, 11), ASK = [548, 124], cnt = [0, 0, 0, 0, 0];
    const slot = s => { let r = 0, q = s; while (q > r) { q -= r + 1; r++; } return [360 + (q - r / 2) * 21, 66 - r * 18]; };
    const ms = mx.a.map((k, i) => {
      const m = { k, i, idx: cnt[k]++ }; X.start(m, T0 + i * GAP, slot(0)); X.line(m, [360, RY[0]], .03, fall);
      if (k === 4) { X.ev('0,0', m.t, 1); X.use('ask', m.t, m.t + E * 1.5); X.line(m, ASK, E * 1.5); X.ev('ask', m.t, 1); const a = ASK, e = [612, 216 - m.idx * 21]; X.fn(m, f => K.bz(a, [600, 124], [612, 110], e, f * f), .05, e); return m; }
      const mv = [0, 1, 2].map(q => q < k ? 1 : 0); for (let a = 2; a > 0; a--) { const b = Math.floor(mx.rnd() * (a + 1)), s = mv[a]; mv[a] = mv[b]; mv[b] = s; }
      let col = 0; mv.forEach((s, r) => { X.ev(r + ',' + col, m.t, s ? 1 : -1); X.use(r + ',' + col + '>' + (col + s), m.t, m.t + E); col += s; X.line(m, [NX(r + 1, col), RY[r + 1]], E); });
      X.ev('3,' + col, m.t, 0); X.use('d' + col, m.t, m.t + .045); X.line(m, [NX(3, k), 404 - m.idx * 21], .045, fall); return m;
    });
    K.add({
      n: 4.1, tag: '4a', name: 'Sorting, the pyramid', says: 'A hopper of mixed marbles on top. Every node is a little gate that tips left or right, and the path in use lights up orange.', dur: 14, still: .95,
      draw(c, p) {
        ln(c, [[286, -4], [345, 78], [345, 96]], T, 2.2); ln(c, [[434, -4], [375, 78], [375, 96]], T, 2.2);
        for (let r = 0; r < 3; r++) for (let i = 0; i <= r; i++) [0, 1].forEach(s => edge(c, [NX(r, i), RY[r]], [NX(r + 1, i + s), RY[r + 1]], X.live(r + ',' + i + '>' + (i + s), p)));
        edge(c, [360, RY[0]], ASK, X.live('ask', p)); c.beginPath(); c.moveTo(ASK[0], ASK[1]); c.bezierCurveTo(600, 124, 612, 110, 612, 160); c.strokeStyle = G; c.lineWidth = 1.5; c.stroke();
        for (let i = 0; i < 4; i++) { edge(c, [NX(3, i), RY[3]], [NX(3, i), 320], X.live('d' + i, p)); tube(c, NX(3, i), 320, 404); ball(c, NX(3, i), 434, i, 5.5); const n = ms.filter(m => m.k === i && p >= m.t).length; if (n === 4) { const t = Math.max.apply(null, ms.filter(m => m.k === i).map(m => m.t)); al(c, sg(p, t, t + .03), () => check(c, NX(3, i) + 26, 432, 5, O, 2.2)); } }
        tube(c, 612, 172, 216); text(c, 'for you', 612, 252);
        const fl = Math.max(X.pulse('ask', p, .06), 0), up = ms.some(m => m.k === 4 && p >= m.t - .05); ln(c, [[636, 216], [636, 150]], T, 2); if (up) { const w = 3 * fl; K.poly(c, [[636, 150], [658, 157 + w], [636, 164]], O, '#a34400', 1.3); }
        for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) { const id = r + ',' + i, x = NX(r, i), y = RY[r], g = X.pulse(id, p); node(c, x, y, r ? 14 : 18, g); if (r < 3) { const a = PI / 2 - X.lean(id, p) * .7; ln(c, [[x - Math.cos(a) * 8, y - Math.sin(a) * 8], [x + Math.cos(a) * 8, y + Math.sin(a) * 8]], T, 2.4); ci(c, x + Math.cos(a) * 8, y + Math.sin(a) * 8, 2.6, O); } else ci(c, x, y, 2.4, G); }
        node(c, ASK[0], ASK[1], 11, X.pulse('ask', p)); ci(c, ASK[0], ASK[1], 2.4, O);
        const rel = cl((p - T0) / GAP, 0, ms.length);
        ms.forEach(m => { let e = X.where(m, p); if (!e) { const s = m.i - rel, a = Math.floor(s), f = s - a, A = slot(a), B = slot(a + 1); e = [lerp(A[0], B[0], f), lerp(A[1], B[1], f)]; } ball(c, e[0], e[1], m.k); });
        text(c, done(ms, p) + ' sorted', 40, 418, 'left'); text(c, done(ms, p, 1) + ' for you', 40, 436, 'left', O);
      }
    });
  })();

  /* ================= 4b the wheel: one hub, bins all round ================= */
  (function () {
    const X = kit(), HX = 360, HY = 176, RT = 168, AN = [180, 120, 60, 0].map(a => a * PI / 180), STEP = 7.7 * PI / 180, GAP = .04, T0 = .03, mx = mixed(4, 2, 5), cnt = [0, 0, 0, 0, 0];
    const pol = (r, a) => [HX + r * Math.cos(a), HY + r * Math.sin(a)];
    const ms = mx.a.map((k, i) => {
      const m = { k, i, idx: cnt[k]++ }; X.start(m, T0 + i * GAP, [HX, 40]); X.line(m, [HX, HY], .035, fall);
      const a = k === 4 ? PI / 2 : AN[k]; X.ev('hub', m.t, a); X.use('s' + k, m.t, m.t + .055);
      if (k === 4) { X.line(m, pol(RT - m.idx * 21, a), .055); return m; }
      X.line(m, pol(RT, a), .055); const b = a + (m.idx - 1.5) * STEP; X.fn(m, f => pol(RT, lerp(a, b, ez(f))), .03, pol(RT, b)); return m;
    });
    const evs = []; ms.forEach(m => evs.push({ t: m.t0 + .035, a: m.k === 4 ? PI / 2 : AN[m.k] })); evs.sort((a, b) => a.t - b.t);
    K.add({
      n: 4.2, tag: '4b', name: 'Sorting, the wheel', says: 'One hub in the middle reads each marble, swings its arm and sends it out to the right tray on the rim.', dur: 14, still: .95,
      draw(c, p) {
        c.setLineDash([2, 6]); [62, 112].forEach(r => ci(c, HX, HY, r, null, G, 1.4)); c.setLineDash([]);
        ln(c, [[HX - 13, -4], [HX - 13, HY - 34]], T, 2.2); ln(c, [[HX + 13, -4], [HX + 13, HY - 34]], T, 2.2);
        AN.forEach((a, k) => {
          edge(c, pol(30, a), pol(RT - 14, a), X.live('s' + k, p));
          c.beginPath(); c.arc(HX, HY, RT + 14, a - 2.4 * STEP, a + 2.4 * STEP); c.strokeStyle = T; c.lineWidth = 2.4; c.stroke();
          [-2.4, 2.4].forEach(s => ln(c, [pol(RT + 14, a + s * STEP), pol(RT - 6, a + s * STEP)], T, 2.4));
          const q = pol(RT + 34, a); ball(c, q[0], q[1], k, 5.5);
        });
        edge(c, pol(30, PI / 2), pol(RT - 34, PI / 2), X.live('s4', p)); const u = pol(RT + 14, PI / 2); ln(c, [[u[0] - 14, u[1] - 50], [u[0] - 14, u[1]], [u[0] + 14, u[1]], [u[0] + 14, u[1] - 50]], T, 2.4); text(c, 'for you', u[0], u[1] + 20, 'center', O);
        let arm = -PI / 2; evs.forEach(e => { arm = lerp(arm, e.a, sg(p, e.t - .03, e.t - .004)); });
        const g = X.pulse('hub', p, .03), tip = pol(40, arm);
        ln(c, [[HX, HY], tip], T, 5); ci(c, tip[0], tip[1], 5, O, '#a34400', 1.3);
        node(c, HX, HY, 26, g); ci(c, HX, HY, 9 + 2 * g, O); ci(c, HX, HY, 15, null, T, 1.4);
        ms.forEach(m => { const e = X.where(m, p); if (e) ball(c, e[0], e[1], m.k); else if (m.t0 - p < GAP * 4.2) ball(c, HX, 40 - (m.t0 - p) / GAP * 21, m.k); });
        text(c, done(ms, p) + ' sorted', 40, 418, 'left'); text(c, done(ms, p, 1) + ' for you', 40, 436, 'left', O);
      }
    });
  })();

  /* ================= 4c the line: a belt with four checkpoints ================= */
  (function () {
    const X = kit(), RYL = 104, SX = [140, 262, 384, 506], GAP = .03, T0 = .02, V = 3300, mx = mixed(5, 3, 23), cnt = [0, 0, 0, 0, 0], END = 600;
    const ms = mx.a.map((k, i) => {
      const m = { k, i, idx: cnt[k]++ }; X.start(m, T0 + i * GAP, [-20, RYL - R]);
      const stop = k === 4 ? END : SX[k], d = (stop + 20) / V; X.line(m, [stop, RYL - R], d, q => q);
      SX.forEach((x, s) => { if (x <= stop) X.ev('g' + s, m.t0 + (x + 20) / V, s === k ? 1 : 0); });
      if (k === 4) { const a = [END, RYL - R], e = [648, 236 - m.idx * 21]; X.fn(m, f => K.bz(a, [640, RYL - R], [648, 120], e, f * f), .05, e); X.ev('ask', m.t, 1); }
      else { X.use('c' + k, m.t, m.t + .05); X.ev('d' + k, m.t, 1); X.line(m, [SX[k], 344 - m.idx * 21], .05, fall); }
      return m;
    });
    K.add({
      n: 4.3, tag: '4c', name: 'Sorting, the line', says: 'Marbles ride one belt past four checkpoints. Each checkpoint lets the others pass and opens its trap for its own kind.', dur: 14, still: .95,
      draw(c, p) {
        /* belt */
        ln(c, [[-10, RYL + 3], [END, RYL + 3]], T, 2.4); ln(c, [[-10, RYL + 17], [END - 6, RYL + 17]], T, 2.4);
        const o = (p * V * .5) % 22; for (let x = o - 10; x < END - 8; x += 22) ln(c, [[x, RYL + 7], [x + 5, RYL + 13]], G, 1.6);
        ci(c, END - 6, RYL + 10, 7, P, T, 2.2); ci(c, END - 6, RYL + 10, 2, O);
        c.beginPath(); c.moveTo(END, RYL + 3); c.bezierCurveTo(640, RYL + 3, 662, 120, 662, 166); c.strokeStyle = T; c.lineWidth = 2.2; c.stroke();
        tube(c, 648, 166, 236); text(c, "for you", 648, 272, 'center', O);
        ln(c, [[60, 388], [580, 388]], T, 2.2);
        SX.forEach((x, s) => {
          const scan = X.pulse('g' + s, p, .02), open = X.pulse('d' + s, p, .05), on = X.live('c' + s, p);
          /* checkpoint arch with a lamp */
          ln(c, [[x - 22, RYL + 3], [x - 22, 52], [x + 22, 52], [x + 22, RYL + 3]], T, 2.4); K.rr(c, x - 15, 36, 30, 18, 5, P, T, 2); ball(c, x, 45, s, 5.5);
          al(c, scan, () => { ln(c, [[x, 58], [x, RYL - 2]], O, 2); ln(c, [[x, 58], [x, RYL - 2]], OS, 9); });
          ci(c, x + 22, 52, 4.2, scan > .05 ? O : P, T, 1.6);
          /* trap door and chute */
          c.fillStyle = P; c.fillRect(x - 13, RYL, 26, 6); const a = open * 1.15; ln(c, [[x - 13, RYL + 3], [x - 13 + 26 * Math.cos(a), RYL + 3 + 26 * Math.sin(a)]], O, 3);
          edge(c, [x, RYL + 22], [x, 252], on); ln(c, [[x - 16, RYL + 17], [x - 16, RYL + 30]], T, 2.2); ln(c, [[x + 16, RYL + 17], [x + 16, RYL + 30]], T, 2.2);
          tube(c, x, 252, 344); K.rr(c, x - 22, 372, 44, 16, 4, PM, T, 1.8);
          text(c, String(ms.filter(m => m.k === s && p >= m.t).length), x, 414);
        });
        ms.forEach(m => { const e = X.where(m, p); if (e) { c.save(); ball(c, e[0], e[1], m.k); c.restore(); } });
        text(c, done(ms, p) + ' sorted', 40, 436, 'left'); text(c, done(ms, p, 1) + ' for you', 120, 436, 'left', O);
      }
    });
  })();

  /* ================= 4d the network: layers of nodes, left to right ================= */
  (function () {
    const X = kit(), IN = [118, 225, 332].map(y => [86, y]), A = [58, 158, 258, 358].map(y => [236, y]), B = [92, 192, 292, 392].map(y => [398, y]), OUT = [60, 148, 236, 324].map(y => [556, y]), ASK = [556, 410];
    const GAP = .036, T0 = .02, E = .05, mx = mixed(4, 2, 31), cnt = [0, 0, 0, 0, 0], pick = n => Math.floor(mx.rnd() * n);
    const ms = mx.a.map((k, i) => {
      const m = { k, i, idx: cnt[k]++ }, a = pick(3), near = [Math.max(0, a), Math.min(3, a + 1)], b = near[pick(2)], d = k === 4 ? 3 : cl(k + pick(3) - 1, 0, 3);
      X.start(m, T0 + i * GAP, [-20, IN[a][1]]); X.line(m, IN[a], .035, q => q); X.ev('i' + a, m.t);
      X.use('i' + a + 'a' + b, m.t, m.t + E); X.line(m, A[b], E); X.ev('a' + b, m.t);
      X.use('a' + b + 'b' + d, m.t, m.t + E); X.line(m, B[d], E); X.ev('b' + d, m.t);
      const o = k === 4 ? ASK : OUT[k]; X.use('b' + d + 'o' + k, m.t, m.t + E); X.line(m, o, E); X.ev('o' + k, m.t);
      X.line(m, [(k === 4 ? 640 : 686) - m.idx * 21, o[1]], .04); return m;
    });
    K.add({
      n: 4.4, tag: '4d', name: 'Sorting, the network', says: 'Marbles come in anywhere on the left and find their way across layers of nodes. Every route is different and every marble still ends up with its kind.', dur: 14, still: .95,
      draw(c, p) {
        IN.forEach((q, a) => { ln(c, [[-10, q[1]], q], G, 1.5); A.forEach((u, b) => edge(c, q, u, X.live('i' + a + 'a' + b, p))); });
        A.forEach((q, b) => B.forEach((u, d) => edge(c, q, u, X.live('a' + b + 'b' + d, p))));
        B.forEach((q, d) => { OUT.forEach((u, k) => edge(c, q, u, X.live('b' + d + 'o' + k, p))); if (d === 3) edge(c, q, ASK, X.live('b3o4', p)); });
        OUT.forEach((q, k) => { K.rr(c, q[0] + 26, q[1] - 14, 132, 28, 14, 'rgba(233,250,244,.75)', T, 2.2); c.fillStyle = P; c.fillRect(q[0] + 20, q[1] - 12, 12, 24); ln(c, [q, [q[0] + 30, q[1]]], G, 1.5); });
        K.rr(c, ASK[0] + 26, ASK[1] - 14, 86, 28, 14, 'rgba(233,250,244,.75)', T, 2.2); c.fillStyle = P; c.fillRect(ASK[0] + 20, ASK[1] - 12, 12, 24); text(c, 'for you', ASK[0] + 122, ASK[1] + 5, 'left', O);
        IN.forEach((q, a) => { node(c, q[0], q[1], 12, X.pulse('i' + a, p)); ci(c, q[0], q[1], 2.4, G); });
        A.forEach((q, b) => { node(c, q[0], q[1], 13, X.pulse('a' + b, p)); ci(c, q[0], q[1], 3, O); });
        B.forEach((q, d) => { node(c, q[0], q[1], 13, X.pulse('b' + d, p)); ci(c, q[0], q[1], 3, O); });
        OUT.forEach((q, k) => { node(c, q[0], q[1], 14, X.pulse('o' + k, p)); ball(c, q[0], q[1], k, 6); });
        node(c, ASK[0], ASK[1], 11, X.pulse('o4', p)); ci(c, ASK[0], ASK[1], 2.4, O);
        ms.forEach(m => { const e = X.where(m, p); if (e) ball(c, e[0], e[1], m.k); });
        text(c, done(ms, p) + ' sorted', 24, 436, 'left'); text(c, done(ms, p, 1) + ' for you', 104, 436, 'left', O);
      }
    });
  })();
})();
