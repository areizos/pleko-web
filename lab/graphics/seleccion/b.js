/* pleko lab · the selection · part B: 14 circuit roots, 15 ant trail, 16 streams, 17 lighthouse, 23 mirrors, 24 contour map */
(function () {
  'use strict';
  const K = window.PK, { T, TD, M, PM, PM2, O, G, D, P, MID, SH, TAU, PI, W, H, cl, seg, ez, sg, lerp, back, fr, rng, ln, poly, ci, el, rr, al, samp, mk, at, upto, icon, check, round } = K;

  /* ================= 14 Roots, as a circuit ================= */
  (function () {
    const tx = [100, 230, 360, 490, 620], dx = [20, -20, 0, 20, -20], GY = 190, BUS = 380, yl = [250, 290, 250, 290];
    const stems = tx.map((x, i) => [[x, GY], [x, 300], [x + dx[i], 300 + Math.abs(dx[i])], [x + dx[i], BUS]]);
    const links = yl.map((y, i) => [[tx[i] + 12, GY], [tx[i] + 12, y - 20], [tx[i] + 32, y], [tx[i + 1] - 32, y], [tx[i + 1] - 12, y - 20], [tx[i + 1] - 12, GY]]);
    const stubs = tx.map((x, i) => { const s = i % 2 ? -1 : 1, bx = x + dx[i]; return [[bx, 340], [bx + 14 * s, 354], [bx + 40 * s, 354]]; }).concat([[[50, BUS], [50, 420], [90, 420]], [[670, BUS], [670, 420], [630, 420]], [[300, BUS], [300, 412], [330, 412]], [[420, BUS], [420, 412], [390, 412]]]);
    const routes = links.map((l, i) => ({ path: mk(l), a: i, b: i + 1 })).concat(stems.map((s, i) => ({ path: mk(s.concat(i === 2 ? [] : [[360, BUS]])), a: i, b: -1 })));
    const pulses = [[0, 2, 0, 0], [1, 2, .3, 1], [2, 2, .55, 0], [3, 2, .8, 1], [4, 1, .1, 0], [5, 1, .45, 1], [7, 1, .7, 0], [8, 1, .25, 1], [6, 3, .6, 0], [5, 1, .95, 0], [7, 1, .2, 1]];
    const nodes = [[-15, -8], [9, -15], [15, 9], [-7, 15], [0, 0]], nl = [[0, 4], [1, 4], [2, 4], [3, 4], [0, 1], [2, 3]];
    K.add({
      n: 14, name: 'Roots, as a circuit', says: 'What looks separate above ground is wired together below.', dur: 12, still: .37, fade: false, draw(c, p) {
        c.fillStyle = PM2; c.fillRect(0, GY, W, H - GY);
        c.fillStyle = G; for (let y = 210; y < H; y += 20) for (let x = 20; x < W; x += 20) c.fillRect(x - 1, y - 1, 2, 2);
        stubs.forEach(s => { ln(c, s, MID, 1.6); const e = s[s.length - 1]; ci(c, e[0], e[1], 3.4, P, MID, 1.5); });
        links.forEach(l => ln(c, l, T, 2)); stems.forEach(s => ln(c, s, T, 2)); ln(c, [[50, BUS], [670, BUS]], T, 4);
        links.forEach(l => [l[2], l[3]].forEach(q => ci(c, q[0], q[1], 3.2, P, T, 1.5))); stems.forEach(s => ci(c, s[3][0], s[3][1], 4.2, P, T, 1.8));
        const glow = [0, 0, 0, 0, 0]; let core = 0;
        pulses.forEach(q => {
          const r = routes[q[0]], f = fr(p * q[1] + q[2]), u = q[3] ? 1 - f : f, from = q[3] ? r.b : r.a, to = q[3] ? r.a : r.b;
          const gi = 1 - seg(f, 0, .1), go = seg(f, .92, 1);
          if (from >= 0) glow[from] = Math.max(glow[from], gi); else core = Math.max(core, gi);
          if (to >= 0) glow[to] = Math.max(glow[to], go); else core = Math.max(core, go);
          for (let g = 3; g >= 0; g--) { const e = at(r.path, cl(u + (q[3] ? 1 : -1) * g * .022)); al(c, (1 - g / 4) * Math.min(1, f * 20, (1 - f) * 20), () => { c.save(); c.translate(e[0], e[1]); c.rotate(e[2]); rr(c, -4, -4, 8, 8, 1.5, g ? M : M, g ? null : T, 1.4); c.restore(); }); }
        });
        al(c, core, () => ci(c, 360, BUS, 12 + 6 * (1 - core), null, O, 1.6)); ci(c, 360, BUS, 9, P, T, 2); ci(c, 360, BUS, 4, O);
        ln(c, [[0, GY], [W, GY]], T, 2.2);
        tx.forEach((x, i) => {
          rr(c, x - 16, GY - 8, 32, 8, 2, P, T, 1.8); rr(c, x - 4, 152, 8, 30, 1, T);
          ci(c, x, 116, 37, P, T, 2); al(c, glow[i] * .8, () => ci(c, x, 116, 36, M));
          nl.forEach(l => ln(c, [[x + nodes[l[0]][0], 116 + nodes[l[0]][1]], [x + nodes[l[1]][0], 116 + nodes[l[1]][1]]], T, 1.3));
          nodes.forEach((q, j) => ci(c, x + q[0], 116 + q[1], j === 4 ? 4.5 : 3.4, glow[i] > .3 ? M : P, T, 1.5));
        });
      }
    });
  })();

  /* ================= 15 Ant trail ================= */
  (function () {
    const trail = mk(samp([92, 356], [270, 410], [390, 80], [636, 116], 60)), R = rng(15), N = 18, an = [];
    for (let i = 0; i < N; i++) an.push({ a: .6 + R() * .9, b: .6 + R() * .9, f: R() * TAU, g: R() * TAU });
    const tri = x => 1 - Math.abs(2 * fr(x) - 1);
    function tr(i, p) { /* position along the trail, and which way the ant is heading */
      if (i === 0) { if (p < .27) return [1, 1]; if (p < .45) return [1 - seg(p, .27, .45), -1]; const x = (p - .45) * 2.5; return [tri(x), fr(x) < .5 ? 1 : -1]; }
      const x = i * .618 + p * 2.5; return [tri(x), fr(x) < .5 ? 1 : -1];
    }
    function kk(i, p) { return i === 0 ? sg(p, .16, .27) : sg(p, .36 + i * .016, .52 + i * .016); }
    function pos(i, p) {
      const o = an[i], t = p * 12, wx = 360 + 300 * Math.sin(t * .33 * o.a + o.f) * Math.cos(t * .11 + o.g), wy = 225 + 180 * Math.sin(t * .29 * o.b + o.g);
      const s = tr(i, p), e = at(trail, s[0]), k = kk(i, p), side = 5 * s[1];
      return [lerp(wx, e[0] - Math.sin(e[2]) * side, k), lerp(wy, e[1] + Math.cos(e[2]) * side, k)];
    }
    function ant(c, x, y, a, t, crumb) {
      c.save(); c.translate(x, y); c.rotate(a);
      for (let l = -1; l <= 1; l++) { const w = Math.sin(t * 22 + l * 2) * 1.6; ln(c, [[l * 3, 0], [l * 3 + w, -6.5]], TD, 1); ln(c, [[l * 3, 0], [l * 3 - w, 6.5]], TD, 1); }
      ln(c, [[6.5, -.8], [10.5, -3.6]], TD, 1); ln(c, [[6.5, .8], [10.5, 3.6]], TD, 1);
      el(c, -5.5, 0, 4.2, 2.8, TD); ci(c, 0, 0, 2, TD); ci(c, 5, 0, 2.5, TD);
      if (crumb) rr(c, 7.5, -2.5, 5, 5, 1, P, T, 1.2);
      c.restore();
    }
    K.add({
      n: 15, name: 'Ant trail', says: 'Everyone wanders until one finds the way. Then it becomes the way.', dur: 12, still: .8, draw(c, p) {
        const t = p * 12;
        /* ground details */
        [[310, 300, 26, 17, .3], [468, 190, 20, 14, -.4], [180, 130, 15, 10, .2], [560, 330, 22, 13, .1]].forEach(q => { c.save(); c.translate(q[0], q[1]); c.rotate(q[4]); el(c, 3, 4, q[2], q[3], SH); el(c, 0, 0, q[2], q[3], PM2, G, 1.6); c.restore(); });
        [[130, 250], [420, 360], [250, 60], [590, 230], [660, 400], [60, 80]].forEach(q => [-1, 0, 1].forEach(s => ln(c, [[q[0] + s * 4, q[1]], [q[0] + s * 9, q[1] - 13 + Math.abs(s) * 3]], MID, 1.4)));
        /* nest */
        el(c, 78, 366, 42, 26, PM2, T, 1.8); el(c, 78, 366, 27, 16, null, G, 1.3); el(c, 80, 364, 11, 7, TD);
        /* pheromone trail */
        const laid = p < .27 ? 0 : seg(p, .27, .45), strong = sg(p, .45, .75);
        if (laid > 0) al(c, .45 + .5 * strong, () => { c.setLineDash([1.5, 8]); ln(c, upto(trail, 1 - laid, 1), MID, 2.2 + 2 * strong); c.setLineDash([]); });
        /* food */
        const ping = (p - .27) / .08;
        if (ping > 0 && ping < 1) al(c, 1 - ping, () => ci(c, 648, 108, 12 + 34 * ping, null, O, 1.8));
        rr(c, 634, 104, 15, 15, 2, P, T, 1.6); rr(c, 652, 108, 13, 13, 2, P, T, 1.6); rr(c, 642, 92, 14, 14, 2, P, T, 1.6); ci(c, 649, 99, 4, O);
        /* ants */
        for (let i = 0; i < N; i++) {
          const k = kk(i, p), a = pos(i, p), b = pos(i, p + .0012), ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
          if (k < .6) for (let g = 1; g <= 9; g++) { const q = pos(i, p - g * .006); al(c, (1 - k / .6) * (1 - g / 10) * .6, () => ci(c, q[0], q[1], 1.3, MID)); }
          ant(c, a[0], a[1], ang, t + i, k > .95 && tr(i, p)[1] < 0);
        }
      }
    });
  })();

  /* ================= 16 Streams into one ================= */
  (function () {
    const sx = [90, 220, 360, 500, 630], jy = [200, 130, 50, 160, 230], END = 338;
    const paths = sx.map((x, i) => mk(i === 2 ? [[360, 50], [360, END]] : round([[x, 50], [x, jy[i]], [360, jy[i]], [360, END]], 20)));
    const tribs = sx.map((x, i) => i === 2 ? null : round([[x, 50], [x, jy[i]], [360, jy[i]]], 20));
    const trunk = [[50, 130, 9], [130, 160, 12], [160, 200, 15], [200, 230, 18], [230, END, 21]], cols = [T, MID, TD, MID, T];
    K.add({
      n: 16, name: 'Streams into one', says: 'Many sources, one place where the truth lives.', dur: 6, still: .4, fade: false, draw(c, p) {
        c.lineCap = 'butt';
        tribs.forEach(t => t && ln(c, t, T, 13)); trunk.forEach(s => ln(c, [[360, s[0]], [360, s[1] + .5]], T, s[2] + 4));
        tribs.forEach(t => t && ln(c, t, PM2, 9)); trunk.forEach(s => ln(c, [[360, s[0] - 1], [360, s[1] + 1]], PM2, s[2]));
        c.lineCap = 'round';
        paths.forEach((pa, i) => {
          for (let k = 0; k < 9; k++) {
            const u = fr(p * 2 + k / 9 + i * .137), e = at(pa, u); let x = e[0], y = e[1];
            if (Math.abs(x - 360) < .6 && y > jy[i]) x += (i - 2) * 3.4 * sg(y, jy[i], jy[i] + 30);
            al(c, Math.min(1, u * 14, (1 - u) * 12), () => { c.fillStyle = cols[i]; c.fillRect(x - 2.4, y - 2.4, 4.8, 4.8); });
          }
        });
        sx.forEach((x, i) => { ci(c, x, 44, 17, P, T, 2); icon(c, [0, 1, 5, 2, 3][i], x, 44, 8, T, 1.4); });
        /* the one pool */
        c.beginPath(); c.moveTo(296, 352); c.lineTo(296, 398); c.ellipse(360, 398, 64, 15, 0, PI, 0, true); c.lineTo(424, 352); c.closePath(); c.fillStyle = PM; c.fill(); c.strokeStyle = T; c.lineWidth = 2.2; c.stroke();
        el(c, 360, 375, 64, 15, null, MID, 1.3, 0, PI);
        el(c, 360, 352, 64, 15, PM2, T, 2.2);
        for (let k = 0; k < 2; k++) { const f = fr(p * 2 + k / 2); al(c, (1 - f) * .8, () => el(c, 360, 352, 10 + 46 * f, 2.4 + 10.6 * f, null, MID, 1.4)); }
        ci(c, 360, 392, 4.2, O);
      }
    });
  })();

  /* ================= 17 Lighthouse and files ================= */
  (function () {
    const R = rng(171), docs = [], waves = [];
    for (let i = 0; i < 10; i++) { const a = (i / 10 + R() * .05) * TAU, r = 95 + R() * 95; docs.push({ x: 360 + Math.cos(a) * r * 1.55, y: 225 + Math.sin(a) * r * .95, k: [6, 7, 0, 6, 1, 7, 6, 0, 6, 1][i], rot: (R() - .5) * .5, ph: R() * TAU }); }
    for (let i = 0; i < 26; i++) waves.push([20 + R() * 680, 20 + R() * 410, R() * TAU]);
    K.add({
      n: 17, name: 'Lighthouse and files', says: 'Every file gets checked each time the beam comes round.', dur: 6, still: .3, fade: false, draw(c, p) {
        c.fillStyle = T; c.fillRect(0, 0, W, H);
        const a = TAU * p;
        waves.forEach(w => al(c, .22, () => { const x = w[0] + 5 * Math.sin(TAU * p + w[2]); c.beginPath(); c.moveTo(x - 7, w[1]); c.quadraticCurveTo(x - 3.5, w[1] - 3.5, x, w[1]); c.quadraticCurveTo(x + 3.5, w[1] + 3.5, x + 7, w[1]); c.strokeStyle = P; c.lineWidth = 1.2; c.stroke(); }));
        c.setLineDash([2, 9]); [85, 150, 215].forEach(r => al(c, .28, () => el(c, 360, 225, r * 1.55, r * .95, null, P, 1.1))); c.setLineDash([]);
        for (let k = 1; k <= 9; k++) al(c, .055, () => { c.beginPath(); c.moveTo(360, 225); c.arc(360, 225, 460, a - .06 * k, a); c.closePath(); c.fillStyle = M; c.fill(); });
        al(c, .5, () => ln(c, [[360, 225], [360 + Math.cos(a) * 460, 225 + Math.sin(a) * 460]], PM, 1.4));
        docs.forEach(o => {
          const y = o.y + 3 * Math.sin(TAU * p + o.ph), an = Math.atan2(y - 225, o.x - 360), d = fr((a - an) / TAU) * 6, br = Math.exp(-d * .75);
          c.save(); c.translate(o.x, y); c.rotate(o.rot);
          al(c, .5 + .5 * br, () => icon(c, o.k, 0, 0, 11, P, 1.6));
          al(c, br, () => { ci(c, 12, -12, 7.5, M); check(c, 12, -12, 3.4, T, 1.8); });
          c.restore();
          if (d < 1.2) al(c, (1 - d / 1.2) * .8, () => ci(c, o.x, y, 16 + d * 16, null, M, 1.3));
        });
        ci(c, 360, 225, 24, null, P, 1.4); ci(c, 360, 225, 17, P); ci(c, 360, 225, 11, T); ci(c, 360, 225, 5, O);
      }
    });
  })();

  /* ================= 23 Mirrors and one beam ================= */
  (function () {
    const pts = [[46, 307], [200, 307], [200, 142], [560, 142], [560, 307], [380, 307]], off = [1.0, -.9, .85, -1.1];
    const rooms = [[110, 225, 180, 165], [110, 60, 180, 165], [290, 60, 180, 165], [470, 60, 180, 165], [470, 225, 180, 165], [290, 225, 180, 165]];
    const walls = [[[110, 60], [650, 60]], [[650, 60], [650, 390]], [[650, 390], [110, 390]], [[110, 390], [110, 329]], [[110, 285], [110, 60]], [[110, 225], [178, 225]], [[222, 225], [538, 225]], [[582, 225], [650, 225]], [[290, 60], [290, 120]], [[290, 164], [290, 390]], [[470, 60], [470, 120]], [[470, 164], [470, 285]], [[470, 329], [470, 390]]];
    const furn = [[130, 340, 44, 34], [136, 78, 60, 30], [330, 180, 70, 30], [404, 76, 46, 26], [590, 78, 44, 44], [596, 346, 40, 30], [310, 246, 26, 40]];
    const dir = (a, b) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; };
    function beam(c, a, b, al0) { al(c, al0 * .35, () => ln(c, [a, b], M, 15)); al(c, al0, () => { ln(c, [a, b], M, 7); ln(c, [a, b], '#fff', 2.4); }); }
    K.add({
      n: 23, name: 'Mirrors and one beam', says: 'One source of light, turned mirror by mirror until every room has it.', dur: 12, still: .9, draw(c, p) {
        const g = [sg(p, .03, .1)]; for (let i = 0; i < 4; i++) g.push(sg(p, .22 + i * .17, .27 + i * .17));
        const lit = [seg(g[0], .5, 1), seg(g[1], .4, 1), seg(g[2], .25, .55), seg(g[2], .75, 1), seg(g[3], .4, 1), seg(g[4], .2, .8)];
        rooms.forEach((r, i) => { c.fillStyle = '#eef0ef'; c.fillRect(r[0], r[1], r[2], r[3]); al(c, lit[i], () => { c.fillStyle = PM2; c.fillRect(r[0], r[1], r[2], r[3]); }); });
        furn.forEach(f => rr(c, f[0], f[1], f[2], f[3], 4, null, G, 1.4));
        /* beam */
        for (let i = 0; i < 5; i++) if (g[i] > 0) { const a = pts[i], b = pts[i + 1]; beam(c, a, [lerp(a[0], b[0], g[i]), lerp(a[1], b[1], g[i])], 1); }
        c.lineCap = 'butt'; walls.forEach(w => ln(c, w, T, 5)); c.lineCap = 'round';
        ln(c, [[104, 285], [116, 285]], T, 2); ln(c, [[104, 329], [116, 329]], T, 2);
        /* the plant that was waiting for light */
        const bloom = sg(p, .8, .9);
        for (let k = 0; k < 7; k++) { c.save(); c.translate(380, 307); c.rotate(k * TAU / 7 + .2); const s = .45 + .55 * bloom; el(c, 17 * s, 0, 13 * s, 5.5 * s, bloom > .3 ? M : PM2, T, 1.5); c.restore(); }
        ci(c, 380, 307, 7, P, T, 1.8);
        /* mirrors */
        for (let i = 0; i < 4; i++) {
          const m = pts[i + 1], din = dir(pts[i], m), dout = dir(m, pts[i + 2]), k = back(seg(p, .1 + i * .17, .22 + i * .17));
          const ang = Math.atan2(din[1] + dout[1], din[0] + dout[0]) + (1 - k) * off[i], mx = Math.cos(ang), my = Math.sin(ang);
          if (g[i] >= 1 && g[i + 1] <= 0) { const d = din[0] * mx + din[1] * my, ox = 2 * d * mx - din[0], oy = 2 * d * my - din[1]; beam(c, m, [m[0] + ox * 52, m[1] + oy * 52], .55); }
          ci(c, m[0], m[1], 9, P, T, 1.8);
          ln(c, [[m[0] - mx * 21, m[1] - my * 21], [m[0] + mx * 21, m[1] + my * 21]], T, 5.5); ln(c, [[m[0] - mx * 17, m[1] - my * 17], [m[0] + mx * 17, m[1] + my * 17]], PM, 1.6);
          if (g[i + 1] > 0 && g[i + 1] < 1) al(c, 1 - g[i + 1], () => ci(c, m[0], m[1], 10 + 16 * g[i + 1], null, MID, 1.5));
        }
        /* the sun outside */
        for (let k = 0; k < 10; k++) { const a = k * TAU / 10 + p * TAU / 2; ln(c, [[46 + Math.cos(a) * 21, 307 + Math.sin(a) * 21], [46 + Math.cos(a) * 28, 307 + Math.sin(a) * 28]], T, 1.8); }
        ci(c, 46, 307, 15, P, T, 2); ci(c, 46, 307, 5, O);
      }
    });
  })();

  /* ================= 24 Contour map ================= */
  (function () {
    const st = 10, nx = Math.floor(W / st) + 1, ny = Math.floor(H / st) + 1, A = new Float32Array(nx * ny), B = new Float32Array(nx * ny), Hh = new Float32Array(nx * ny);
    const ga = (x, y, cx, cy, sx, sy) => Math.exp(-((x - cx) * (x - cx) / (sx * sx) + (y - cy) * (y - cy) / (sy * sy)));
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
      const x = i * st, y = j * st, k = j * nx + i;
      A[k] = ga(x, y, 440, 200, 170, 120) + .62 * ga(x, y, 215, 150, 100, 85) + .42 * ga(x, y, 250, 330, 130, 70);
      B[k] = .075 * Math.sin(x * .09 + 1) * Math.cos(y * .11) + .055 * Math.sin(x * .21 + y * .17) + .04 * Math.sin(x * .33 - y * .29 + 2);
    }
    const E = [null, [3, 0], [0, 1], [3, 1], [1, 2], [3, 0, 1, 2], [0, 2], [3, 2], [2, 3], [0, 2], [0, 1, 2, 3], [1, 2], [1, 3], [0, 1], [3, 0], null];
    function contour(c, L) {
      c.beginPath();
      for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
        const k = j * nx + i, v0 = Hh[k], v1 = Hh[k + 1], v2 = Hh[k + nx + 1], v3 = Hh[k + nx], id = (v0 > L ? 1 : 0) | (v1 > L ? 2 : 0) | (v2 > L ? 4 : 0) | (v3 > L ? 8 : 0), e = E[id]; if (!e) continue;
        const x = i * st, y = j * st, pt = n => n === 0 ? [x + st * (L - v0) / (v1 - v0), y] : n === 1 ? [x + st, y + st * (L - v1) / (v2 - v1)] : n === 2 ? [x + st * (L - v3) / (v2 - v3), y + st] : [x, y + st * (L - v0) / (v3 - v0)];
        for (let q = 0; q < e.length; q += 2) { const a = pt(e[q]), b = pt(e[q + 1]); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); }
      }
      c.stroke();
    }
    const route = mk(samp([74, 408], [150, 400], [170, 332], [250, 318], 20).concat(samp([250, 318], [330, 306], [330, 250], [385, 236], 20)).concat(samp([385, 236], [410, 228], [425, 215], [440, 200], 10)));
    K.add({
      n: 24, name: 'Contour map', says: 'Rough ground made readable, and then a clear way up.', dur: 12, still: .92, draw(c, p) {
        const rough = 1 - sg(p, .1, .5);
        for (let k = 0; k < Hh.length; k++) Hh[k] = A[k] + rough * B[k];
        c.save(); rr(c, 14, 14, W - 28, H - 28, 10); c.clip();
        for (let l = 0; l < 11; l++) { const idx = l % 3 === 1; c.strokeStyle = idx ? T : MID; c.lineWidth = idx ? 1.9 : 1.1; c.globalAlpha *= idx ? 1 : .8; contour(c, .14 + l * .09); if (!idx) c.globalAlpha /= .8; }
        c.restore(); rr(c, 14, 14, W - 28, H - 28, 10, null, T, 1.6);
        /* map furniture */
        ln(c, [[560, 420], [660, 420]], T, 2); [560, 610, 660].forEach(x => ln(c, [[x, 414], [x, 426]], T, 2)); c.fillStyle = T; c.fillRect(560, 417, 50, 6);
        poly(c, [[664, 40], [672, 64], [664, 58], [656, 64]], T); ln(c, [[664, 64], [664, 74]], T, 1.6);
        /* the way up */
        const u = sg(p, .52, .82);
        poly(c, [[62, 414], [74, 394], [86, 414]], P, T, 2); ln(c, [[74, 414], [74, 404]], T, 1.6);
        if (u > 0) { c.setLineDash([7, 7]); ln(c, upto(route, u), P, 6); ln(c, upto(route, u), TD, 2.6); c.setLineDash([]); }
        [.34, .66].forEach(w => { if (u > w) { const e = at(route, w); ci(c, e[0], e[1], 4.5, P, TD, 2); } });
        const f = back(seg(p, .8, .88));
        if (f > 0) { ln(c, [[440, 200], [440, 200 - 34 * f]], TD, 2.2); poly(c, [[440, 200 - 34 * f], [462, 200 - 27 * f], [440, 200 - 20 * f]], M, TD, 1.6); }
        al(c, sg(p, .78, .84), () => { ci(c, 440, 200, 8.5, P); ci(c, 440, 200, 4.6, O); });
      }
    });
  })();
})();
