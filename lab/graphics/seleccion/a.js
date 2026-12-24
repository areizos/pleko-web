/* pleko lab · the selection · part A: 1 marble run, 2 dominoes, 4 sorting board, 7 switchyard, 8 tube post, 9 switchboard */
(function () {
  'use strict';
  const K = window.PK, { T, TD, M, PM, PM2, O, G, D, P, MID, SH, TAU, PI, cl, seg, ez, sg, lerp, back, bounce, fr, ln, poly, ci, el, rr, al, samp, mk, at, chan, icon, check, round, offs, nearU } = K;

  /* ================= 1 Marble run ================= */
  (function () {
    const segs = [], S = (pts, dur, e) => segs.push({ path: mk(pts), dur, e });
    S([[62, 74], [118, 84]], .03, 1.6);
    S(samp([118, 84], [190, 84], [205, 130], [252, 148], 20), .07, 1.3);
    const sp = []; for (let k = 0; k <= 90; k++) { const f = k / 90, a = PI + f * TAU * 2.5, rx = lerp(58, 7, f); sp.push([310 + rx * Math.cos(a), lerp(148, 170, f) + rx * .36 * Math.sin(a)]); }
    S(sp, .2, 1.15);
    S([[317, 170], [311, 228]], .025, 2);
    const wh = []; for (let k = 0; k <= 12; k++) { const a = (-90 + 108 * k / 12) * PI / 180; wh.push([310 + 30 * Math.cos(a), 258 + 30 * Math.sin(a)]); }
    S(wh, .1, 1);
    const wv = [], e0 = wh[12]; for (let k = 0; k <= 44; k++) { const f = k / 44; wv.push([lerp(e0[0], 566, f), lerp(e0[1], 300, f) + 7 * Math.sin(f * TAU * 3) * Math.sin(f * PI)]); }
    S(wv, .12, 1);
    S([[566, 300], [648, 314]], .05, 1.3);
    S([[648, 314], [650, 338]], .015, 2);
    S([[650, 338], [562, 356]], .05, 1.3);
    const lp = []; for (let k = 0; k <= 30; k++) { const a = PI / 2 + k / 30 * TAU; lp.push([400 + 24 * Math.cos(a), 372 + 24 * Math.sin(a)]); }
    S(samp([562, 356], [505, 366], [470, 396], [424, 396], 16).concat(lp).concat(samp([400, 396], [330, 396], [240, 414], [176, 406], 16)), .1, 1);
    S([[176, 406], [110, 412], [62, 412]], .04, 1);
    S([[62, 412], [62, 74]], .2, 1);
    let acc = 0; segs.forEach(s => { s.t0 = acc; acc += s.dur; });
    function pos(u) { u = fr(u); for (let i = 0; i < segs.length; i++) { const s = segs[i]; if (u <= s.t0 + s.dur + 1e-9) { const e = at(s.path, Math.pow(cl((u - s.t0) / s.dur), s.e)); return [e[0], e[1], i]; } } return [62, 74, 0]; }
    function flag(c, x, y, p, ph) { ln(c, [[x, y], [x, y - 20]], T, 1.8); const w = 2 * Math.sin(p * TAU * 2 + ph); poly(c, [[x, y - 20], [x + 15, y - 15 + w], [x, y - 10]], M, T, 1.4); }
    K.add({
      n: 1, name: 'Marble run', says: 'One trigger and the whole chain runs, round and round.', dur: 12, still: .1, fade: false, draw(c, p) {
        ln(c, [[14, 424], [706, 424]], T, 2);
        /* toy blocks on the floor */
        rr(c, 478, 402, 28, 22, 3, PM, T, 1.8);
        rr(c, 214, 404, 44, 20, 3, P, T, 1.8); c.beginPath(); c.arc(236, 424, 11, PI, TAU); c.fillStyle = PM; c.fill(); c.strokeStyle = T; c.lineWidth = 1.8; c.stroke();
        /* lift tower */
        rr(c, 44, 60, 36, 364, 4, PM2, T, 2);
        const off = fr(p * 70) * 24; for (let y = 420 - off; y > 66; y -= 24) ln(c, [[50, y], [74, y]], G, 1.6);
        poly(c, [[36, 60], [62, 32], [88, 60]], PM, T, 2); flag(c, 62, 32, p, 0);
        rr(c, 36, 418, 52, 8, 3, P, T, 1.8);
        /* posts */
        rr(c, 270, 236, 10, 188, 3, PM2, T, 1.8); rr(c, 340, 236, 10, 188, 3, PM2, T, 1.8); ln(c, [[270, 258], [350, 258]], G, 1.4);
        [[446, 290], [530, 298]].forEach(q => { ln(c, [[q[0], q[1]], [q[0], 424]], T, 1.8); ln(c, [[q[0] - 7, 424], [q[0] + 7, 424]], T, 3); });
        /* right tower */
        rr(c, 552, 286, 116, 138, 6, PM2, T, 2); rr(c, 560, 294, 100, 82, 4, P, T, 1.4);
        poly(c, [[542, 286], [610, 244], [678, 286]], PM, T, 2); flag(c, 610, 244, p, 1.4);
        c.beginPath(); c.arc(610, 424, 15, PI, TAU); c.fillStyle = P; c.fill(); c.strokeStyle = T; c.lineWidth = 1.8; c.stroke();
        /* channels */
        [0, 1, 5, 6, 8, 9, 10].forEach(i => chan(c, segs[i].path.pts, 9, PM));
        /* funnel */
        poly(c, [[250, 150], [370, 150], [322, 204], [298, 204]], PM2, T, 2); rr(c, 298, 204, 24, 26, 2, PM2, T, 1.8);
        el(c, 310, 148, 62, 23, P, T, 2); el(c, 310, 156, 40, 14.5, null, G, 1.2); el(c, 310, 164, 20, 7, null, G, 1.2); el(c, 310, 170, 8, 3, TD);
        /* paddle wheel */
        const wa = -PI / 2 + (p - .325) * TAU * 3;
        for (let k = 0; k < 6; k++) { const a = wa + k * TAU / 6, cx = Math.cos(a), sy = Math.sin(a); ln(c, [[310 + cx * 7, 258 + sy * 7], [310 + cx * 23, 258 + sy * 23]], T, 2.4); ln(c, [[310 + cx * 23 - sy * 6, 258 + sy * 23 + cx * 6], [310 + cx * 23 + sy * 6, 258 + sy * 23 - cx * 6]], T, 2.4); }
        ci(c, 310, 258, 6, P, T, 2);
        /* marbles */
        let ring = 0;
        const cols = [O, T, M];
        for (let j = 0; j < 3; j++) {
          const u = fr(p + j / 3), q = pos(u), d = (u - .762) / .07; if (d > 0 && d < 1) ring = Math.max(ring, 1 - d);
          if (q[2] === 11) ln(c, [[q[0] - 9, q[1] - 2], [q[0] - 9, q[1] + 8], [q[0] + 9, q[1] + 8], [q[0] + 9, q[1] - 2]], T, 1.8);
          ci(c, q[0], q[1], 6.5, cols[j], j === 2 ? T : null, 1.2); ci(c, q[0] - 2.2, q[1] - 2.2, 1.6, 'rgba(255,255,255,.75)');
        }
        /* bell */
        ln(c, [[150, 424], [150, 368], [176, 368]], T, 2.2);
        c.save(); c.translate(176, 368); c.rotate(.28 * ring * Math.sin(p * TAU * 30));
        c.beginPath(); c.moveTo(-12, 24); c.quadraticCurveTo(-12, 3, 0, 3); c.quadraticCurveTo(12, 3, 12, 24); c.closePath(); c.fillStyle = PM; c.fill(); c.strokeStyle = T; c.lineWidth = 2; c.stroke(); ci(c, 0, 27, 2.6, T); c.restore();
        al(c, ring, () => { [-1, 1].forEach(s => { c.beginPath(); c.arc(176, 384, 22, s > 0 ? -.5 : PI - .5, s > 0 ? .5 : PI + .5); c.strokeStyle = MID; c.lineWidth = 1.6; c.stroke(); c.beginPath(); c.arc(176, 384, 29, s > 0 ? -.4 : PI - .4, s > 0 ? .4 : PI + .4); c.stroke(); }); });
      }
    });
  })();

  /* ================= 2 Dominoes, with the missing piece ================= */
  (function () {
    const N = 17, s = 36, w = 11, h = 54, x0 = 40, base = 330, g = 9, lean = Math.acos(w / s), X = i => x0 + i * s;
    function finger(c, a, tap) {
      al(c, a, () => {
        const tx = X(0) - 7 + tap, ty = base - h + 8 - (1 - a) * 36, sx = tx - 52, sy = ty - 86;
        ln(c, [[sx, sy], [tx, ty]], T, 19); ln(c, [[sx, sy], [tx, ty]], P, 15.5); ln(c, [[tx - 8, ty - 3], [tx - 1, ty + 4]], T, 1.3);
      });
    }
    K.add({
      n: 2, name: 'Dominoes, with the missing piece', says: 'The chain stops where a piece is missing. pleko is that piece.', dur: 12, still: .92, draw(c, p) {
        ln(c, [[18, base], [706, base]], T, 2);
        for (let i = 0; i < N; i += 1) ln(c, [[X(i) + w / 2, base + 5], [X(i) + w / 2, base + 9]], G, 1.4);
        const placed = seg(p, .33, .43);
        al(c, (1 - sg(p, .36, .42)) * (.55 + .35 * Math.sin(p * TAU * 6)), () => { c.setLineDash([4, 5]); rr(c, X(g), base - h, w, h, 3, null, MID, 1.6); c.setLineDash([]); });
        for (let i = 0; i < N; i++) {
          let ang = 0, dy = 0;
          const k2 = seg(p, .5 + i * .017, .55 + i * .017), a2 = k2 * k2 * (i === N - 1 ? PI / 2 : lean);
          if (i === g) { if (placed <= 0) continue; dy = -(1 - bounce(placed)) * 280; ang = a2; }
          else if (i < g) { const k1 = seg(p, .06 + i * .017, .11 + i * .017), a1 = k1 * k1 * (i === g - 1 ? PI / 2 : lean), r = sg(p, .34 + (g - 1 - i) * .008, .42 + (g - 1 - i) * .008); ang = p < .47 ? a1 * (1 - r) : a2; }
          else ang = a2;
          c.save(); c.translate(X(i) + w, base + dy); c.rotate(ang);
          if (i === g) { rr(c, -w, -h, w, h, 3, T, T, 2); ci(c, -w / 2, -h + 9, 2.8, O); }
          else { rr(c, -w, -h, w, h, 3, P, T, 2); ln(c, [[-w + 3, -h / 2], [-3, -h / 2]], T, 1.2); }
          c.restore();
        }
        al(c, sg(p, .42, .48), () => { ln(c, [[X(g) + w / 2, base + 6], [X(g) + w / 2, base + 14]], T, 1.6); c.font = 'italic 600 17px Literata, Georgia, serif'; c.fillStyle = T; c.textAlign = 'center'; c.fillText('pleko', X(g) + w / 2, base + 34); c.textAlign = 'start'; });
        finger(c, sg(p, .01, .04) - sg(p, .09, .13), sg(p, .05, .065) * 8);
        finger(c, sg(p, .44, .48) - sg(p, .54, .58), sg(p, .49, .505) * 8);
        /* finish flag */
        const hit = .5 + (N - 1) * .017 + .05, fy = lerp(base - 20, base - 70, back(seg(p, hit, hit + .07)));
        ln(c, [[694, base], [694, base - 76]], T, 2.2); poly(c, [[694, fy], [694, fy + 18], [670, fy + 9]], M, T, 1.8);
        al(c, sg(p, hit + .04, hit + .08), () => { ci(c, 694, base - 94, 11, PM, T, 1.8); check(c, 694, base - 94, 5, T, 2); });
      }
    });
  })();

  /* ================= 4 Sorting board ================= */
  (function () {
    const bx = [166, 306, 414, 554];
    const raw = [
      [[360, 14], [360, 84], [360, 128], [236, 196], [166, 290], [166, 318]],
      [[360, 14], [360, 84], [360, 128], [236, 196], [306, 290], [306, 318]],
      [[360, 14], [360, 84], [360, 128], [484, 196], [414, 290], [414, 318]],
      [[360, 14], [360, 84], [360, 128], [484, 196], [554, 290], [554, 318]],
      [[360, 14], [360, 70], [590, 70], [640, 104], [640, 168]]
    ];
    const kinds = [0, 2, 1, 3, 0, 4, 2, 1, 3, 2, 4, 0, 1], cnt = [0, 0, 0, 0, 0], TR = .17;
    const items = kinds.map((k, i) => { const idx = cnt[k]++, end = k === 4 ? [640, 220 - idx * 24] : [bx[k], 394 - idx * 24], path = mk(round(raw[k], 22).concat([end])); return { k, t: .04 + i * .058, path, f0: nearU(path, [360, 70]), f1: nearU(path, [360, 128]), f2: nearU(path, k < 2 ? [236, 196] : [484, 196]) }; });
    const draws = raw.map(r => round(r, 22));
    function gate(p, key, pick, dir) { let a = null; items.forEach(it => { if (!pick(it)) return; const d = dir(it), arr = it.t + it[key] * TR; a = a == null ? d : lerp(a, d, sg(p, arr - .042, arr - .012)); }); return a || 0; }
    K.add({
      n: 4, name: 'Sorting board', says: 'Everything that comes in gets read and sent to its place. What it is not sure about, it asks you.', dur: 12, still: .93, draw(c, p) {
        /* chutes */
        draws.forEach(d => ln(c, d, T, 31)); draws.forEach(d => ln(c, d, P, 27));
        c.fillStyle = P; c.fillRect(340, 0, 40, 12);
        ln(c, [[326, 2], [342, 20]], T, 2); ln(c, [[394, 2], [378, 20]], T, 2);
        /* bins */
        bx.forEach((x, i) => { rr(c, x - 44, 306, 88, 106, 4, PM2); ln(c, [[x - 44, 300], [x - 44, 412], [x + 44, 412], [x + 44, 300]], T, 2.4); icon(c, i, x, 432, 9.5, T, 1.6); });
        rr(c, 606, 160, 68, 78, 4, PM2); ln(c, [[606, 154], [606, 238], [674, 238], [674, 154]], T, 2.4); icon(c, 4, 640, 260, 9.5, T, 1.6);
        /* reader */
        let scan = 0; items.forEach(it => { const d = (p - (it.t + it.f0 * TR)) / .03; if (d > -0.3 && d < 1) scan = Math.max(scan, 1 - Math.abs(d)); });
        ci(c, 360, 70, 27, null, T, 2); al(c, scan, () => ci(c, 360, 70, 27 + 8 * scan, null, O, 1.6));
        ci(c, 341, 51, 4.2, O);
        /* gates */
        const a0 = gate(p, 'f0', () => true, it => it.k === 4 ? 1 : 0), ga = lerp(-PI / 2, -PI / 4.3, a0);
        ln(c, [[343, 96], [343 + 40 * Math.cos(ga), 96 + 40 * Math.sin(ga)]], T, 4); ci(c, 343, 96, 3.4, P, T, 1.6);
        [[360, 154, gate(p, 'f1', it => it.k < 4, it => it.k < 2 ? -1 : 1)], [236, 222, gate(p, 'f2', it => it.k < 2, it => it.k === 0 ? -1 : 1)], [484, 222, gate(p, 'f2', it => it.k === 2 || it.k === 3, it => it.k === 2 ? -1 : 1)]].forEach(q => { ln(c, [[q[0], q[1]], [q[0] - q[2] * 15, q[1] - 34]], T, 4); ci(c, q[0], q[1], 3.4, P, T, 1.6); });
        /* items */
        items.forEach(it => {
          const q = seg(p, it.t, it.t + TR); if (q <= 0) return;
          const e = at(it.path, q), wob = q < 1 ? .25 * Math.sin(q * 26 + it.t * 40) : 0;
          c.save(); c.translate(e[0], e[1]); c.rotate(wob); c.globalAlpha *= cl(q * 14);
          rr(c, -11, -11, 22, 22, 5, it.k === 4 ? PM : P, T, 1.6);
          if (it.k === 4) { c.font = '700 15px Literata, Georgia, serif'; c.fillStyle = T; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText('?', 0, 1); c.textAlign = 'start'; c.textBaseline = 'alphabetic'; }
          else icon(c, it.k, 0, 0, 6.2, T, 1.3);
          c.restore();
        });
      }
    });
  })();

  /* ================= 7 Train switchyard ================= */
  (function () {
    const ys = [75, 175, 275, 375], mid = k => k < 2 ? 125 : 325;
    const A = [samp([150, 225], [215, 225], [225, 125], [290, 125], 22), samp([150, 225], [215, 225], [225, 325], [290, 325], 22)];
    const B = ys.map((y, k) => samp([310, mid(k)], [375, mid(k)], [385, y], [450, y], 22));
    const paths = ys.map((y, k) => mk([[-70, 225]].concat(A[k < 2 ? 0 : 1]).concat(B[k]).concat([[800, y]])));
    const rails = paths.map(pa => [offs(pa.pts, 4.5), offs(pa.pts, -4.5)]);
    const sleepers = paths.map(pa => { const o = []; for (let d = 6; d < pa.len; d += 13) { const e = at(pa, d / pa.len), nx = -Math.sin(e[2]) * 8, ny = Math.cos(e[2]) * 8; o.push([[e[0] - nx, e[1] - ny], [e[0] + nx, e[1] + ny]]); } return o; });
    const uS1 = nearU(paths[0], [150, 225]), uS2 = nearU(paths[0], [310, 125]);
    const wk = [0, 2, 1, 3, 1, 3, 0, 2];
    function load(c, k, s) {
      if (k === 0) [-1, 0, 1].forEach(i => ci(c, i * s * 1.1, 0, s * .5, MID, T, 1));
      else if (k === 1) { rr(c, -s, -s * .7, 2 * s, s * 1.4, 2, PM, T, 1.2); ln(c, [[-s, -s * .7], [s, s * .7]], T, 1); ln(c, [[-s, s * .7], [s, -s * .7]], T, 1); }
      else if (k === 2) poly(c, [[-s, s * .7], [0, -s * .8], [s, s * .7]], T);
      else { [-1, 0, 1].forEach(i => ln(c, [[i * s * .8, -s * .7], [i * s * .8, s * .7]], TD, 2.2)); }
    }
    function sw(p, uS, pick, dir) { let dn = -1, dp = 2, a = 0, b = 0; wk.forEach((k, j) => { if (!pick(k)) return; const d = fr(fr(p + j / 8) - uS); if (d > dn) { dn = d; a = dir(k); } if (d < dp) { dp = d; b = dir(k); } }); return lerp(b, a, sg(dn, .955, .99)); }
    const blade = (c, U, Dn, d) => { const k = (d + 1) / 2, pts = []; for (let i = 0; i <= 9; i++) pts.push([lerp(U[i][0], Dn[i][0], k), lerp(U[i][1], Dn[i][1], k)]); ln(c, pts, T, 5); };
    K.add({
      n: 7, name: 'Train switchyard', says: 'Every request is switched onto the right track before it arrives, with no one at the lever.', dur: 12, still: .3, fade: false, draw(c, p) {
        [[120, 110], [96, 336], [252, 225], [392, 225], [524, 125], [524, 325], [206, 58], [206, 396], [70, 150]].forEach((q, i) => ci(c, q[0], q[1], 7 + (i % 3) * 2, PM, MID, 1.2));
        sleepers.forEach(sl => sl.forEach(s => ln(c, s, G, 2.6)));
        rails.forEach(r => { ln(c, r[0], T, 1.5); ln(c, r[1], T, 1.5); });
        blade(c, A[0], A[1], sw(p, uS1, () => true, k => k < 2 ? -1 : 1));
        blade(c, B[0], B[1], sw(p, uS2, k => k < 2, k => k === 0 ? -1 : 1));
        blade(c, B[2], B[3], sw(p, uS2, k => k > 1, k => k === 2 ? -1 : 1));
        [[150, 252, O], [310, 152, M], [310, 352, M]].forEach(q => { ln(c, [[q[0], q[1] - 6], [q[0], q[1] - 16]], T, 1.6); ci(c, q[0], q[1], 5.5, q[2], q[2] === M ? T : null, 1.4); });
        wk.forEach((k, j) => {
          const e = at(paths[k], fr(p + j / 8)); if (e[0] < 30 || e[0] > 640) return;
          c.save(); c.translate(e[0], e[1]); c.rotate(e[2]);
          rr(c, -20, -8, 44, 22, 5, SH); rr(c, -22, -11, 44, 22, 5, P, T, 1.8); ln(c, [[-27, 0], [-22, 0]], T, 2.2); ln(c, [[22, 0], [27, 0]], T, 2.2); load(c, k, 6.5);
          c.restore();
        });
        ys.forEach((y, k) => { rr(c, 598, y - 32, 150, 64, 8, PM2, T, 2); ln(c, [[606, y], [720, y]], G, 1.2); ci(c, 640, y, 15, P, T, 1.8); load(c, k, 6); });
        c.beginPath(); c.roundRect ? c.roundRect(-30, 192, 78, 66, 26) : c.rect(-30, 192, 78, 66); c.fillStyle = T; c.fill(); rr(c, 22, 206, 30, 38, 12, TD);
      }
    });
  })();

  /* ================= 8 Tube post ================= */
  (function () {
    const IN = mk(round([[150, 306], [150, 400], [322, 400]], 12));
    const TU = [mk(round([[340, 380], [340, 275], [277, 275], [277, 178], [205, 178], [205, 226]], 12)), mk(round([[380, 380], [380, 275], [443, 275], [443, 78], [520, 78], [520, 126]], 12)), mk(round([[360, 380], [360, 78], [190, 78], [190, 126]], 12))];
    const dest = [[205, 234, 260], [520, 134, 160], [190, 134, 160]], signs = [1, 2, 0], lamps = [[150, 160], [575, 60], [245, 60]];
    function desk(c, x, y, w) { ln(c, [[x - w, y], [x + w, y]], T, 2.2); ln(c, [[x - w + 6, y], [x - w + 6, y + 26]], T, 1.6); ln(c, [[x + w - 6, y], [x + w - 6, y + 26]], T, 1.6); }
    function tube(c, pa) { ln(c, pa.pts, G, 11); ln(c, pa.pts, P, 6.5); }
    function capsule(c, pa, u) { const e = at(pa, u); c.save(); c.translate(e[0], e[1]); c.rotate(e[2]); rr(c, -9, -3.4, 18, 6.8, 3.4, T); c.fillStyle = M; c.fillRect(-2, -3.4, 4, 6.8); c.restore(); }
    K.add({
      n: 8, name: 'Tube post', says: 'What comes in at the door reaches the right desk by itself.', dur: 12, still: .97, draw(c, p) {
        /* building */
        rr(c, 110, 60, 500, 300, 3, P, T, 2.4); ln(c, [[96, 60], [624, 60]], T, 4); rr(c, 470, 34, 34, 26, 2, PM2, T, 2);
        ln(c, [[110, 160], [610, 160]], T, 1.8); ln(c, [[110, 260], [610, 260]], T, 1.8); ln(c, [[277, 60], [277, 360]], T, 1.4); ln(c, [[443, 60], [443, 360]], T, 1.4);
        rr(c, 110, 360, 500, 66, 3, PM2, T, 2.4); ln(c, [[80, 426], [640, 426]], T, 2);
        /* quiet furniture */
        rr(c, 330, 92, 60, 68, 2, null, G, 1.4); [108, 126, 144].forEach(y => ln(c, [[330, y], [390, y]], G, 1.4));
        desk(c, 360, 236, 40); ci(c, 540, 244, 15, null, G, 1.4); ln(c, [[540, 259], [540, 228]], G, 1.4); ln(c, [[540, 240], [552, 224]], G, 1.4); ln(c, [[540, 244], [528, 228]], G, 1.4);
        rr(c, 480, 300, 80, 34, 8, null, G, 1.4); ln(c, [[480, 322], [560, 322]], G, 1.4); rr(c, 310, 312, 100, 22, 6, null, G, 1.4);
        rr(c, 208, 296, 40, 64, 2, PM2, T, 1.8); ci(c, 240, 330, 2, T);
        /* destination rooms */
        dest.forEach((d, k) => {
          const a = .04 + k * .3, lit = sg(p, a + .27, a + .3), lp = lamps[k];
          ln(c, [[lp[0], lp[1]], [lp[0], lp[1] + 14]], T, 1.4); poly(c, [[lp[0] - 10, lp[1] + 24], [lp[0] + 10, lp[1] + 24], [lp[0] + 5, lp[1] + 14], [lp[0] - 5, lp[1] + 14]], lit > .5 ? M : P, T, 1.6);
          al(c, lit * .55, () => poly(c, [[lp[0] - 10, lp[1] + 25], [lp[0] + 10, lp[1] + 25], [lp[0] + 34, lp[1] + 99], [lp[0] - 34, lp[1] + 99]], M));
          desk(c, d[0], d[1], 38);
          rr(c, d[0] - 62, d[2] - 84, 22, 22, 3, P, T, 1.4); icon(c, signs[k], d[0] - 51, d[2] - 73, 6, T, 1.2);
        });
        /* inbox at the door */
        rr(c, 136, 296, 28, 12, 3, P, T, 1.8); ln(c, [[142, 302], [158, 302]], T, 2);
        /* tubes */
        tube(c, IN); TU.forEach(t => tube(c, t));
        dest.forEach((d, k) => { const a = .04 + k * .3, lit = seg(p, a + .27, a + .31); ln(c, [[d[0] - 13, d[1] - 9], [d[0] - 13, d[1]], [d[0] + 13, d[1]], [d[0] + 13, d[1] - 9]], T, 1.8); if (lit > 0) { c.save(); c.translate(d[0], d[1] - 6); const s = back(lit); c.scale(s, s); rr(c, -9, -6, 18, 11, 2, P, T, 1.4); ln(c, [[-5, -1], [5, -1]], T, 1); c.restore(); } });
        /* hub */
        let pulse = 0;
        for (let k = 0; k < 3; k++) {
          const a = .04 + k * .3;
          al(c, sg(p, a - .035, a - .02) - sg(p, a - .004, a), () => icon(c, 0, 150, lerp(268, 296, sg(p, a - .03, a)), 7, T, 1.4));
          if (p > a && p < a + .09) capsule(c, IN, ez(seg(p, a, a + .09)));
          if (p >= a + .12 && p < a + .27) capsule(c, TU[k], ez(seg(p, a + .12, a + .27)));
          const d = (p - (a + .085)) / .05; if (d > 0 && d < 1) pulse = Math.max(pulse, 1 - d);
        }
        rr(c, 322, 380, 76, 40, 7, P, T, 2.2); ln(c, [[332, 390], [346, 390]], G, 1.6); ln(c, [[374, 390], [388, 390]], G, 1.6);
        al(c, pulse, () => ci(c, 360, 402, 6 + 12 * (1 - pulse), null, O, 1.5)); ci(c, 360, 402, 4.6, O);
      }
    });
  })();

  /* ================= 9 Telephone switchboard ================= */
  (function () {
    const jx = i => 172 + i * 75.2, jy = [128, 232], hx = j => 210 + j * 60, HY = 356;
    const ic = [[0, 1, 5, 3, 2, 4], [4, 2, 0, 5, 1, 3]];
    const con = [{ a: [0, 0], b: [1, 2], h: [0, 1] }, { a: [0, 3], b: [1, 1], h: [2, 3] }, { a: [0, 5], b: [1, 4], h: [4, 5] }], cols = [T, MID, TD];
    function cord(h, J, k) { const tip = [lerp(hx(h), J[0], ez(k)), lerp(HY - 14, J[1], ez(k)) - Math.sin(k * PI) * 26]; return { tip, pts: samp([hx(h), HY], [hx(h), HY - 40 - 30 * k], [tip[0], tip[1] + 30 + 70 * k], [tip[0], tip[1] + 8], 26) }; }
    K.add({
      n: 9, name: 'Telephone switchboard', says: 'Your tools get plugged into each other, and then they talk.', dur: 12, still: .8, draw(c, p) {
        rr(c, 100, 24, 520, 24, 8, P, T, 2.2); rr(c, 110, 44, 500, 284, 12, PM2, T, 2.4); rr(c, 132, 66, 456, 240, 8, P, T, 1.4);
        const done = con.map((q, i) => p >= .23 + i * .2);
        const lit = {}; con.forEach((q, i) => { if (done[i]) { lit[q.a.join()] = 1; lit[q.b.join()] = 1; } });
        for (let r = 0; r < 2; r++) for (let i = 0; i < 6; i++) {
          const x = jx(i), y = jy[r], on = lit[r + ',' + i];
          icon(c, ic[r][i], x, y - 40, 7.5, on ? T : D, 1.4);
          if (on) al(c, .35, () => ci(c, x, y - 20, 8, M)); ci(c, x, y - 20, 3.6, on ? M : P, T, 1.3);
          ci(c, x, y, 10, P, T, 2); ci(c, x, y, 4, TD);
        }
        ci(c, 360, 36, 5, done[0] ? O : G);
        poly(c, [[96, 338], [624, 338], [646, 378], [74, 378]], PM, T, 2.4); rr(c, 74, 378, 572, 14, 4, P, T, 2);
        for (let j = 0; j < 6; j++) el(c, hx(j), HY, 9, 4.5, TD);
        con.forEach((q, i) => {
          const A = cord(q.h[0], [jx(q.a[1]), jy[q.a[0]]], sg(p, .06 + i * .2, .14 + i * .2)), B = cord(q.h[1], [jx(q.b[1]), jy[q.b[0]]], sg(p, .15 + i * .2, .23 + i * .2));
          [A, B].forEach(o => { ln(c, o.pts, cols[i], 3.2); ln(c, [o.tip, [o.tip[0], o.tip[1] + 11]], TD, 7); ci(c, o.tip[0], o.tip[1], 3.2, P, TD, 1.4); });
          if (done[i]) {
            const all = A.pts.slice().reverse().concat(B.pts), pa = mk(all), f = fr((p - (.23 + i * .2)) * 5), u = 1 - Math.abs(2 * f - 1), e = at(pa, u);
            al(c, cl((HY - 6 - e[1]) / 14), () => ci(c, e[0], e[1], 4.4, M, T, 1.4));
          }
        });
      }
    });
  })();
})();
