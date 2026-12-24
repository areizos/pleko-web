/* pleko lab · the selection · round 3 (24 Dec 2026): dominoes seen from above. 2b a free run, 2c the p, 2d the whole name. */
(function () {
  'use strict';
  const K = window.PK, { T, TD, M, PM, PM2, O, G, P, MID, SH, TAU, PI, cl, seg, ez, sg, lerp, back, ln, ci, al, mk, at, check } = K;
  const mix = (a, b, k) => { const h = s => [1, 3, 5].map(i => parseInt(s.slice(i, i + 2), 16)), x = h(a), y = h(b); return 'rgb(' + x.map((v, i) => Math.round(lerp(v, y[i], k))).join(',') + ')'; };

  /* a smooth line through points, then one domino every `sp` pixels along it */
  function smooth(pts) { const o = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[i - 1] || pts[i], b = pts[i], d = pts[i + 1], e = pts[i + 2] || d; for (let k = 0; k < 14; k++) { const t = k / 14, t2 = t * t, t3 = t2 * t; o.push([.5 * (2 * b[0] + (d[0] - a[0]) * t + (2 * a[0] - 5 * b[0] + 4 * d[0] - e[0]) * t2 + (3 * b[0] - a[0] - 3 * d[0] + e[0]) * t3), .5 * (2 * b[1] + (d[1] - a[1]) * t + (2 * a[1] - 5 * b[1] + 4 * d[1] - e[1]) * t2 + (3 * b[1] - a[1] - 3 * d[1] + e[1]) * t3)]); } } o.push(pts[pts.length - 1]); return o; }
  function along(pts, st) { const path = mk(pts), n = Math.floor(path.len / st.sp), o = []; for (let i = 0; i <= n; i++) { const e = at(path, i * st.sp / path.len); o.push(Object.assign({ x: e[0], y: e[1], tx: Math.cos(e[2]), ty: Math.sin(e[2]) }, st)); } return o; }
  /* dominoes on a honeycomb grid inside a letter outline */
  let probe;
  function inside(d, m, st, box) {
    probe = probe || document.createElement('canvas').getContext('2d');
    const path = new Path2D(d), o = [], e = st.sp * .3; probe.setTransform(m[0], 0, 0, m[1], m[2], m[3]);
    const hit = (x, y) => probe.isPointInPath(path, x, y);
    let row = 0; for (let y = box[1]; y <= box[3]; y += st.sp * .87, row++) for (let x = box[0] + (row % 2 ? st.sp / 2 : 0); x <= box[2]; x += st.sp) if (hit(x, y) || hit(x - e, y) || hit(x + e, y) || hit(x, y - e) || hit(x, y + e)) o.push(Object.assign({ x, y }, st));
    probe.setTransform(1, 0, 0, 1, 0, 0); return o;
  }
  /* who knocks whom: the fall spreads from the first domino to every neighbour in reach */
  function wire(ds, bridge) {
    const n0 = ds.length; let guard = 0, dist, par;
    for (;;) {
      const n = ds.length; dist = new Array(n).fill(Infinity); par = new Array(n).fill(-1); const done = new Array(n).fill(false); dist[0] = 0;
      for (let it = 0; it < n; it++) {
        let u = -1, b = Infinity; for (let i = 0; i < n; i++) if (!done[i] && dist[i] < b) { b = dist[i]; u = i; } if (u < 0) break; done[u] = true;
        const a = ds[u]; for (let i = 0; i < n; i++) { if (done[i]) continue; const q = ds[i], d = Math.hypot(a.x - q.x, a.y - q.y); if (d <= 1.75 * Math.max(a.sp, q.sp) && b + d < dist[i]) { dist[i] = b + d; par[i] = u; } }
      }
      if (guard++ > 30) break;
      let bi = -1, bj = -1, bd = Infinity; for (let i = 0; i < n; i++) { if (dist[i] < Infinity) continue; for (let j = 0; j < n; j++) { if (dist[j] === Infinity) continue; const d = Math.hypot(ds[i].x - ds[j].x, ds[i].y - ds[j].y); if (d < bd) { bd = d; bi = i; bj = j; } } }
      if (bi < 0) break;
      const a = ds[bj], q = ds[bi], k = Math.max(1, Math.round(bd / bridge.sp) - 1); for (let s = 1; s <= k; s++) ds.push(Object.assign({ x: lerp(a.x, q.x, s / (k + 1)), y: lerp(a.y, q.y, s / (k + 1)) }, bridge));
    }
    let mx = 0; ds.forEach((d, i) => {
      if (dist[i] < Infinity) mx = Math.max(mx, dist[i]);
      const q = par[i] >= 0 ? ds[par[i]] : null; let dx = q ? d.x - q.x : (d.tx || 1), dy = q ? d.y - q.y : (d.ty || 0); const l = Math.hypot(dx, dy) || 1; dx /= l; dy /= l;
      if (d.tx != null) { const s = d.tx * dx + d.ty * dy >= 0 ? 1 : -1; d.dx = d.tx * s; d.dy = d.ty * s; } else { d.dx = dx; d.dy = dy; }
    });
    ds.forEach((d, i) => { d.u = dist[i] < Infinity ? dist[i] / mx : 1; });
    return { ds, order: ds.map((_, i) => i).sort((a, b) => ds[b].u - ds[a].u), added: ds.length - n0 };
  }
  function tile(c, d, k, sc) {
    const e = ez(k), len = lerp(d.t, d.L, e) * (sc || 1), w = d.w / 2 * (sc || 1), off = d.ctr ? len / 2 : d.t / 2, bx = d.x - d.dx * off, by = d.y - d.dy * off, nx = -d.dy * w, ny = d.dx * w, fx = d.dx * len, fy = d.dy * len;
    const shape = (ox, oy) => { c.beginPath(); c.moveTo(bx + nx + ox, by + ny + oy); c.lineTo(bx + fx + nx + ox, by + fy + ny + oy); c.lineTo(bx + fx - nx + ox, by + fy - ny + oy); c.lineTo(bx - nx + ox, by - ny + oy); c.closePath(); };
    if (k < 1) { const s = (sc ? 4 + (sc - 1) * 9 : 2.2) * (1 - e * .6); shape(s, s); c.fillStyle = SH; c.fill(); }
    shape(0, 0); c.fillStyle = k > .5 ? d.cf : d.cs; c.fill(); c.strokeStyle = k > .5 ? d.of : d.os; c.lineWidth = d.lw; c.stroke();
  }
  /* the shared story: the pleko piece drops into the gap, a tap, and the whole run falls */
  const DROP0 = .05, DROP1 = .15, TAP = .185, RUN0 = .21, RUN1 = .86, FALL = .035;
  function play(c, p, net, g, extra) {
    const ds = net.ds, tf = d => RUN0 + (RUN1 - RUN0 - FALL) * d.u;
    net.order.forEach(i => { if (i === g) return; const d = ds[i]; tile(c, d, seg(p, tf(d), tf(d) + FALL)); });
    const G0 = ds[g], pl = seg(p, DROP0, DROP1);
    al(c, (1 - sg(p, DROP1 - .04, DROP1)) * (.55 + .4 * Math.sin(p * TAU * 12)), () => { c.setLineDash([3, 3]); ci(c, G0.x, G0.y, G0.w * .95, null, MID, 1.5); c.setLineDash([]); });
    if (pl > 0) al(c, cl(pl * 4), () => tile(c, G0, seg(p, tf(G0), tf(G0) + FALL), lerp(2.6, 1, ez(pl))));
    if (extra) extra(G0, pl, seg(p, tf(G0), tf(G0) + FALL));
    const s = ds[0]; [0, .018].forEach(o => { const k = seg(p, TAP + o, TAP + o + .05); if (k > 0 && k < 1) al(c, 1 - k, () => ci(c, s.x, s.y, 6 + 22 * k, null, T, 1.8)); });
  }
  const LEAD = { cs: P, cf: PM, os: T, of: T, lw: 1 }, INK = { cs: P, cf: T, os: T, of: 'rgba(252,249,248,.45)', lw: .8, ctr: 1 }, LINK = { cs: P, cf: PM2, os: G, of: G, lw: .8 };

  /* ================= 2b a free run ================= */
  (function () {
    const st = Object.assign({ sp: 11, w: 13, t: 3.6, L: 13.4 }, LEAD, { cf: M });
    let ds = along(smooth([[40, 412], [110, 398], [152, 344], [104, 292], [62, 236], [96, 172], [150, 150], [171, 147]]), st);
    const ring = []; for (let k = 0; k < 27; k++) { const a = k / 27 * TAU; ring.push(Object.assign({ x: 218 + 48 * Math.cos(a), y: 120 + 48 * Math.sin(a), tx: -Math.sin(a), ty: Math.cos(a) }, st)); }
    ds = ds.concat(ring, along(smooth([[277, 120], [315, 108], [352, 122]]), st));
    [[[362, 118], [420, 62], [520, 54], [600, 100], [634, 160]], [[364, 126], [430, 122], [520, 116], [588, 142], [630, 170]], [[362, 136], [404, 176], [480, 186], [560, 196], [626, 180]]].forEach(l => { ds = ds.concat(along(smooth(l), st)); });
    const tail = along(smooth([[640, 184], [676, 232], [664, 292], [606, 322], [540, 332], [480, 322], [440, 304], [425, 300]]), st), gi = ds.length + Math.round(tail.length * .55);
    ds = ds.concat(tail);
    const sp = []; for (let k = 0; k <= 200; k++) { const f = k / 200, a = f * TAU * 2.3, r = 95 - 36 * a / TAU; sp.push([330 + r * Math.cos(a), 300 - r * Math.sin(a)]); }
    ds = ds.concat(along(sp, st));
    Object.assign(ds[gi], { cs: T, cf: T, of: T });
    const net = wire(ds, st), end = sp[sp.length - 1];
    K.add({
      n: 2.1, tag: '2b', name: 'Dominoes from above, a free run', says: 'One piece is missing. pleko drops in, one tap, and the run goes all the way: round the ring, down three lanes at once, into the spiral.', dur: 14, still: .93,
      draw(c, p) {
        ci(c, 330, 300, 9, P, G, 1.4);
        play(c, p, net, gi, (g, pl, k) => {
          al(c, sg(p, DROP1, DROP1 + .04), () => { c.font = 'italic 600 16px Literata, Georgia, serif'; c.fillStyle = T; c.textAlign = 'center'; c.fillText('pleko', g.x, g.y + 34); c.textAlign = 'start'; });
          if (k >= 1) ci(c, g.x + g.dx * (g.L / 2 - 1.8), g.y + g.dy * (g.L / 2 - 1.8), 2.6, O);
        });
        const k = seg(p, RUN1, RUN1 + .04); if (k > 0) { ci(c, 330, 300, 9 * back(k), PM, T, 1.6); al(c, k, () => check(c, 330, 300, 4.2, T, 2)); }
      }
    });
  })();

  /* ================= 2c the p, 2d the name ================= */
  function logoDot(c, p, x, y, r) { c.setLineDash([3, 4]); al(c, 1 - sg(p, RUN1 - .02, RUN1 + .02), () => ci(c, x, y, r, null, G, 1.4)); c.setLineDash([]); const k = seg(p, RUN1 - .01, RUN1 + .05); if (k > 0) ci(c, x, y, r * back(k), O); }
  (function () {
    const gl = K.GLYPHS; if (!gl) return;
    /* 2c: the p of the logo, 0.4 px per font unit */
    (function () {
      const lead = Object.assign({ sp: 11, w: 12, t: 3.6, L: 13 }, LEAD), body = Object.assign({ sp: 8, w: 7.2, t: 2.8, L: 8.8 }, INK);
      const a = along(smooth([[52, 64], [128, 84], [168, 152], [116, 224], [88, 306], [146, 382], [236, 404], [300, 380], [306, 368]]), lead), gi = Math.round(a.length * .62);
      Object.assign(a[gi], { cs: T, cf: T, of: T });
      const net = wire(a.concat(inside(gl[0].d, [.4, -.4, 250, 270], body, [240, 50, 490, 372])), lead);
      K.add({ n: 2.2, tag: '2c', name: 'Dominoes from above, the p', says: 'The same run, laid out as the p of the logo. The last domino lights the dot.', dur: 14, still: .93, draw(c, p) { logoDot(c, p, 536, 56, 30); play(c, p, net, gi); } });
    })();
    /* 2d: the whole logo, 2 px per logo unit */
    (function () {
      const lead = Object.assign({ sp: 9.5, w: 10, t: 3.2, L: 11.2 }, LEAD), body = Object.assign({ sp: 5, w: 4.5, t: 2, L: 5.6 }, INK), thr = Object.assign({ sp: 5.6, w: 6, t: 2.2, L: 6.3 }, INK, { ctr: 0 });
      const a = along(smooth([[664, 404], [560, 420], [450, 396], [340, 420], [230, 398], [150, 414], [96, 384], [100, 340], [104, 330]]), lead), gi = Math.round(a.length * .4);
      Object.assign(a[gi], { cs: T, cf: T, of: T });
      let ds = a; gl.forEach(g => { ds = ds.concat(inside(g.d, [.2, -.2, 46 + 2 * (g.tx - 4), 278], body, [46 + 2 * (g.tx - 4), 108, 46 + 2 * (g.tx - 4) + 130, 330])); });
      const th = along([[131, 314], [611, 314]], thr); th.forEach(d => { const f = cl((d.x - 131) / 480); d.cf = mix(T, M, cl((f - .45) / .55)); d.of = f > .7 ? 'rgba(0,101,101,.35)' : INK.of; });
      const net = wire(ds.concat(th), Object.assign({ sp: 5, w: 4.5, t: 2, L: 5.6 }, LINK));
      K.add({ n: 2.3, tag: '2d', name: 'Dominoes from above, the whole name', says: 'The logo built from about a thousand dominoes: the letters, the thread under them and the dot at the end.', dur: 16, still: .93, draw(c, p) { logoDot(c, p, 631, 170, 12.8); play(c, p, net, gi); } });
      K.dominoCount = net.ds.length;
    })();
  })();
})();
