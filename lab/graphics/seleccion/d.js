/* pleko lab · the selection · round 3 (24 Dec 2026): 1 marble run (big toy set), 4 sorting with marbles and nodes */
(function () {
  'use strict';
  const K = window.PK, { T, TD, M, PM, PM2, O, G, D, P, MID, SH, TAU, PI, cl, seg, ez, sg, lerp, back, fr, rng, ln, poly, ci, el, rr, al, samp, mk, at, check, round } = K;
  const LIGHT = 'rgba(255,255,255,.8)';

  /* ================= 1 Marble run ================= */
  (function () {
    const W = 1100, H = 600, GY = 562, R = 9, NM = 12, segs = [];
    const add = o => { segs.push(o); return o; };
    const pathSeg = (pts, dur, e, lay) => { const path = mk(pts); return add({ pts, dur, lay, f: k => at(path, Math.pow(k, e || 1)) }); };
    const hop = (a, b, h, dur) => add({ dur, f: k => [lerp(a[0], b[0], k), lerp(a[1], b[1], k) - h * 4 * k * (1 - k)] });

    /* the route, in order */
    add({ dur: .2, f: k => [64, lerp(530, 70, k)] });                                     /* 0 lift */
    const wave = samp([64, 70], [64, 44], [98, 50], [106, 80], 10);
    for (let k = 1; k <= 40; k++) { const f = k / 40; wave.push([lerp(106, 262, f), lerp(80, 142, f) + 8 * Math.sin(f * TAU * 2.5) * Math.sin(f * PI)]); }
    pathSeg(wave, .07, 1.15);                                                               /* 1 tip out and wave slide */
    const VX = 336, VY = 150, spiral = [];
    for (let k = 0; k <= 130; k++) { const f = k / 130, a = PI + f * TAU * 2.75, rx = lerp(72, 7, f); spiral.push([VX + rx * Math.cos(a), lerp(VY, VY + 28, f) + rx * .36 * Math.sin(a)]); }
    pathSeg(spiral, .15, 1.12);                                                             /* 2 funnel */
    const sEnd = spiral[spiral.length - 1];
    pathSeg([sEnd, [VX, 236]], .015, 2, 0);                                                 /* 3 down the pipe */
    const WX = 336, WY = 272, WR = 36, wh = [];
    for (let k = 0; k <= 14; k++) { const a = (-90 + 108 * k / 14) * PI / 180; wh.push([WX + WR * Math.cos(a), WY + WR * Math.sin(a)]); }
    const sWheel = pathSeg(wh, .0375, 1);                                                   /* 4 paddle wheel */
    const ramp1 = [wh[14], [476, 300]]; pathSeg(ramp1, .035, 1.3);                          /* 5 ramp */
    const bars = []; for (let k = 0; k < 9; k++) bars.push([524 + k * 42, 322 + k * 5]);
    const stops = [[476, 300]].concat(bars.map(b => [b[0], b[1] - R]), [[911, 362]]), hits = [];
    for (let k = 0; k < stops.length - 1; k++) hits.push(hop(stops[k], stops[k + 1], k ? 17 : 12, .012)); /* 6..15 chime stairs */
    const HX = 975, HR = 64, hel = k => { const a = PI - k * 3 * TAU; return [HX + HR * Math.cos(a), lerp(362, 478, k) + 17 * Math.sin(a), Math.sin(a)]; };
    add({ dur: .15, f: hel, lay: k => Math.sin(PI - k * 3 * TAU) > 0 ? 1 : 0 });           /* 16 spiral tower */
    const ramp2 = [[911, 478], [850, 484], [790, 490]]; pathSeg(ramp2, .03, 1.2);          /* 17 */
    const LX = 790, LY = 460, LR = 30, loop = []; for (let k = 0; k <= 44; k++) { const a = PI / 2 + k / 44 * TAU; loop.push([LX + LR * Math.cos(a), LY + LR * Math.sin(a)]); }
    pathSeg(loop, .04, 1);                                                                  /* 18 loop */
    const run1 = round([[790, 490], [700, 496], [530, 506], [496, 506], [470, 498]], 14); const sTun = pathSeg(run1, .065, 1, 0); /* 19 tunnel, up the lip */
    hop([470, 498], [380, 512], 24, .022);                                                  /* 20 jump through the hoop */
    const run2 = [[380, 512], [300, 518], [110, 528], [64, 530]]; const sEndRun = pathSeg(run2, .0655, 1); /* 21 past the bell, home */
    let acc = 0; segs.forEach(s => { s.t0 = acc; acc += s.dur; });
    function pos(u) { u = fr(u); for (let i = 0; i < segs.length; i++) { const s = segs[i]; if (u < s.t0 + s.dur || i === segs.length - 1) { const k = cl((u - s.t0) / s.dur), q = s.f(k); return { x: q[0], y: q[1], s, L: s.lay == null ? 1 : typeof s.lay === 'function' ? s.lay(k) : s.lay }; } } }
    const since = (p, t) => fr((p - t) * NM) / NM;            /* time since the last marble passed moment t */
    const glow = (p, t, d) => Math.max(0, 1 - since(p, t) / d);
    let tBell = sEndRun.t0; for (let k = 0; k <= 1; k += .01) { if (sEndRun.f(k)[0] < 300) { tBell = sEndRun.t0 + k * sEndRun.dur; break; } }
    const helB = [], helF = []; (function () { let cur = null, front = null; for (let i = 0; i <= 360; i++) { const q = hel(i / 360), f = q[2] > 0; if (f !== front) { cur = []; (f ? helF : helB).push(cur); front = f; if (i) cur.push(hel((i - 1) / 360)); } cur.push(q); } })();

    const cols = [O, T, M, TD, PM, MID, P, T, M, TD, PM, MID];
    function marble(c, x, y, j) {
      const col = cols[j], dark = col === T || col === TD || col === O || col === MID;
      ci(c, x, y, R, col, T, 1.4);
      c.save(); c.translate(x, y); c.rotate(x / R); c.beginPath(); c.arc(0, 0, R * .52, -.7, 1.3); c.strokeStyle = dark ? 'rgba(255,255,255,.5)' : 'rgba(0,101,101,.4)'; c.lineWidth = 1.7; c.stroke(); c.restore();
      ci(c, x - R * .34, y - R * .38, R * .2, LIGHT);
    }
    const track = (c, pts) => { ln(c, pts, T, 19); ln(c, pts, PM2, 15); };
    const FILL = [PM2, P, PM, P, PM2, M];
    function tower(c, x, w, top, seed) {
      const hs = [46, 30, 54, 36, 42, 28, 50]; let y = GY, i = seed;
      while (y - top > 4) {
        let h = hs[i % hs.length]; if (y - h - top < 16) h = y - top;
        const f = FILL[i % FILL.length], k = (i * 7 + seed) % 4; rr(c, x - w / 2, y - h, w, h, 3, f, T, 1.6);
        if (k === 0 && h > 30) ci(c, x, y - h / 2, Math.min(w, h) * .22, P, T, 1.3);
        else if (k === 1) { ln(c, [[x - w / 2 + 5, y - h + 7], [x + w / 2 - 5, y - h + 7]], G, 1.3); ln(c, [[x - w / 2 + 5, y - 7], [x + w / 2 - 5, y - 7]], G, 1.3); }
        else if (k === 2 && h > 34) { c.beginPath(); c.arc(x, y, w * .28, PI, TAU); c.fillStyle = P; c.fill(); c.strokeStyle = T; c.lineWidth = 1.3; c.stroke(); }
        y -= h; i++;
      }
    }
    function flag(c, x, y, p, ph) { ln(c, [[x, y], [x, y - 24]], T, 1.8); const w = 2.4 * Math.sin(p * TAU * 4 + ph); poly(c, [[x, y - 24], [x + 18, y - 18 + w], [x, y - 12]], M, T, 1.4); }
    function post(c, x, top) { ln(c, [[x, top], [x, GY]], T, 5); ln(c, [[x, top], [x, GY]], PM2, 2); rr(c, x - 11, GY - 7, 22, 7, 2, PM, T, 1.5); }

    K.add({
      n: 1, w: W, h: H, wide: true, name: 'Marble run', says: 'One trigger and the whole chain runs: lift, slide, funnel, wheel, chime stairs, spiral tower, loop, tunnel, jump, bell. Twelve marbles, round and round.', dur: 24, still: .04, fade: false,
      draw(c, p) {
        /* soft hills and floor */
        c.save(); c.beginPath(); c.rect(0, 0, W, GY); c.clip(); el(c, 250, GY + 30, 250, 170, PM2); el(c, 830, GY + 40, 330, 230, PM2); el(c, 560, GY + 20, 150, 90, '#f1fbf7'); c.restore();
        ln(c, [[14, GY], [W - 14, GY]], T, 2.2);
        for (let x = 30; x < W - 20; x += 46) ln(c, [[x, GY + 9], [x + 16, GY + 9]], G, 1.4);
        /* supports */
        tower(c, 150, 34, 112, 0); tower(c, 236, 30, 148, 3);
        post(c, 476, 310); ln(c, [[VX, 206], [VX, GY]], T, 13); ln(c, [[VX, 206], [VX, GY]], PM2, 9.5); rr(c, VX - 20, GY - 9, 40, 9, 3, PM, T, 1.6);
        tower(c, 566, 30, 348, 2); tower(c, 742, 28, 368, 5);
        ln(c, [[502, 340], [884, 386]], T, 8); ln(c, [[502, 340], [884, 386]], PM, 4.5);
        post(c, LX, LY + LR + 8); post(c, 850, 494); post(c, 380, 522); post(c, 200, 532);
        /* pinwheel */
        ln(c, [[196, 318], [196, GY]], T, 3); c.save(); c.translate(196, 318); c.rotate(p * TAU * 4);
        for (let k = 0; k < 4; k++) { c.rotate(TAU / 4); poly(c, [[0, 0], [30, -5], [20, 13]], k % 2 ? M : PM, T, 1.5); } c.restore(); ci(c, 196, 318, 3.4, P, T, 1.5);
        /* hoop, far half */
        ln(c, [[425, 506], [425, GY]], T, 3); c.beginPath(); c.ellipse(425, 482, 7, 24, 0, PI / 2, PI * 1.5); c.strokeStyle = T; c.lineWidth = 3.2; c.stroke();
        /* lift */
        rr(c, 42, 58, 44, GY - 58, 5, PM2, T, 2); rr(c, 51, 68, 26, GY - 82, 4, P, G, 1.3);
        const v = 460 / .2, sp = v / (NM * 4), o = fr(p * v / sp) * sp;
        for (let y = 530 - o; y > 74; y -= sp) { ln(c, [[53, y + R - 5], [53, y + R + 2], [75, y + R + 2], [75, y + R - 5]], T, 2); ci(c, 64, y + R + 2, 1.8, T); }
        for (let y = 530 - o + sp / 2; y > 74; y -= sp) ci(c, 64, y, 1.5, G);
        poly(c, [[34, 58], [64, 26], [94, 58]], PM, T, 2); flag(c, 64, 26, p, 0); ci(c, 64, 45, 4, P, T, 1.4);
        rr(c, 34, GY - 8, 60, 8, 3, P, T, 1.6);
        /* tracks */
        track(c, wave.slice(10)); track(c, ramp1); track(c, ramp2); track(c, loop); track(c, run1); track(c, run2);
        /* wheel */
        const wa = -PI / 2 + (p - sWheel.t0) * TAU * NM;
        ci(c, WX, WY, 25, PM, T, 2);
        for (let k = 0; k < 8; k++) { const a = wa + (k + .5) * TAU / 8, cx = Math.cos(a), sy = Math.sin(a); ln(c, [[WX + cx * 10, WY + sy * 10], [WX + cx * 47, WY + sy * 47]], T, 3.4); ci(c, WX + cx * 47, WY + sy * 47, 2.6, k % 2 ? M : P, T, 1.3); }
        ci(c, WX, WY, 9, P, T, 2); ci(c, WX, WY, 2.6, T);
        /* spiral tower, far side */
        helB.forEach(r => track(c, r));
        /* chime bars */
        bars.forEach((b, k) => {
          const g = glow(p, hits[k].t0 + hits[k].dur, .03), dy = 3 * g;
          ln(c, [[b[0], b[1] + 6 + dy], [b[0], 340 + (b[0] - 502) * 46 / 382]], T, 2.4);
          rr(c, b[0] - 16, b[1] + dy, 32, 8, 4, g > .02 ? M : PM, T, 1.8);
          al(c, g, () => { [-1, 0, 1].forEach(s => ln(c, [[b[0] + s * 11, b[1] - 20 - 10 * (1 - g)], [b[0] + s * 15, b[1] - 29 - 12 * (1 - g)]], MID, 1.6)); });
        });
        /* marbles, in two layers */
        const ms = []; for (let j = 0; j < NM; j++) { const q = pos(p + j / NM); q.j = j; ms.push(q); }
        ms.forEach(q => { if (q.L === 0) marble(c, q.x, q.y, q.j); });
        /* things that hide a marble */
        poly(c, [[VX - 82, VY + 2], [VX + 82, VY + 2], [VX + 13, 208], [VX - 13, 208]], PM2, T, 2); rr(c, VX - 13, 206, 26, 24, 2, PM2, T, 1.8);
        ln(c, [[VX - 46, 176], [VX + 46, 176]], G, 1.2); ln(c, [[VX - 26, 192], [VX + 26, 192]], G, 1.2);
        el(c, VX, VY, 82, 30, P, T, 2.2); el(c, VX, VY + 7, 58, 21, null, G, 1.2); el(c, VX, VY + 15, 34, 12, null, G, 1.2); el(c, VX, VY + 23, 13, 4.6, TD);
        rr(c, HX - 15, 330, 30, GY - 330, 4, PM2, T, 2); for (let y = 372; y < GY - 20; y += 40) ln(c, [[HX - 15, y], [HX + 15, y]], G, 1.3);
        rr(c, HX - 28, GY - 10, 56, 10, 3, PM, T, 1.6); poly(c, [[HX - 26, 330], [HX, 292], [HX + 26, 330]], PM, T, 2); flag(c, HX, 292, p, 1.7);
        helF.forEach(r => track(c, r));
        rr(c, 606, 462, 76, GY - 462, 6, PM, T, 2); rr(c, 614, 470, 60, 14, 3, null, G, 1.2);
        c.save(); c.beginPath(); c.arc(644, 501, 15, 0, TAU); c.clip(); c.fillStyle = TD; c.fillRect(620, 480, 50, 44); ms.forEach(q => { if (q.s === sTun) marble(c, q.x, q.y, q.j); }); c.restore(); ci(c, 644, 501, 15, null, T, 2);
        ms.forEach(q => { if (q.L === 1) marble(c, q.x, q.y, q.j); });
        /* hoop, near half */
        c.beginPath(); c.ellipse(425, 482, 7, 24, 0, -PI / 2, PI / 2); c.strokeStyle = T; c.lineWidth = 3.2; c.stroke();
        /* bell */
        const ring = glow(p, tBell, .04);
        ln(c, [[262, GY], [262, 446], [300, 446]], T, 3); rr(c, 251, GY - 7, 22, 7, 2, PM, T, 1.5);
        c.save(); c.translate(300, 446); c.rotate(.3 * ring * Math.sin(p * TAU * 60));
        c.beginPath(); c.moveTo(-15, 34); c.quadraticCurveTo(-15, 5, 0, 5); c.quadraticCurveTo(15, 5, 15, 34); c.closePath(); c.fillStyle = M; c.fill(); c.strokeStyle = T; c.lineWidth = 2; c.stroke(); ln(c, [[-18, 34], [18, 34]], T, 2.4); ci(c, 0, 40, 3.2, T); c.restore();
        al(c, ring, () => { [-1, 1].forEach(s => { [27, 35].forEach((r, i) => { c.beginPath(); c.arc(300, 470, r, s > 0 ? -.5 + i * .1 : PI - .5 + i * .1, s > 0 ? .5 - i * .1 : PI + .5 - i * .1); c.strokeStyle = MID; c.lineWidth = 1.7; c.stroke(); }); }); });
      }
    });
  })();

  /* ================= 4 Sorting, with marbles ================= */
  (function () {
    const R = 10, DX = 104, RY = [92, 154, 216, 278], NX = (r, i) => 360 + (2 * i - r) * DX / 2, N = 18, GAP = .037, T0 = .02, FEED = .085, EDGE = .045, DROP = .045;
    const rnd = rng(11), kinds = [0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 0, 1, 2, 3, 4, 4];
    for (let i = N - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = kinds[i]; kinds[i] = kinds[j]; kinds[j] = t; }
    const feed = mk(round([[-24, 36], [318, 36], [360, 46], [360, RY[0]]], 26)), ASK = [548, RY[0]], cnt = [0, 0, 0, 0, 0];
    const ms = kinds.map((k, i) => {
      const t = T0 + i * GAP, idx = cnt[k]++, m = { k, t, idx, nodes: [[0, 0]] };
      if (k < 4) { const mv = [0, 0, 0].map((_, q) => q < k ? 1 : 0); for (let a = 2; a > 0; a--) { const b = Math.floor(rnd() * (a + 1)), s = mv[a]; mv[a] = mv[b]; mv[b] = s; } let c2 = 0; mv.forEach((s, r) => { c2 += s; m.nodes.push([r + 1, c2]); }); m.end = [NX(3, k), 404 - idx * 21]; }
      else m.end = [612, 214 - idx * 21];
      return m;
    });
    const arrive = (m, n) => m.t + FEED + n * EDGE;
    function where(m, p) {
      const q = p - m.t; if (q <= 0) return null;
      if (q < FEED) { const e = at(feed, q / FEED); return [e[0], e[1]]; }
      if (m.k === 4) { const a = q - FEED; if (a < EDGE * 1.6) { const f = ez(a / (EDGE * 1.6)); return [lerp(360, ASK[0], f), RY[0]]; } const f = cl((a - EDGE * 1.6) / DROP), e = K.bz(ASK, [600, RY[0]], [612, 110], m.end, f * f); return e; }
      const n = Math.floor((q - FEED) / EDGE);
      if (n < 3) { const f = ez(((q - FEED) / EDGE) - n), A = m.nodes[n], B = m.nodes[n + 1]; return [lerp(NX(A[0], A[1]), NX(B[0], B[1]), f), lerp(RY[A[0]], RY[B[0]], f)]; }
      const f = cl((q - FEED - 3 * EDGE) / DROP), x = m.end[0]; return [x, lerp(RY[3], m.end[1], f * f)];
    }
    function ball(c, x, y, k, r) {
      r = r || R;
      if (k === 4) { c.beginPath(); c.arc(x, y, r, PI * .75, PI * 1.75); c.closePath(); c.fillStyle = T; c.fill(); c.beginPath(); c.arc(x, y, r, PI * 1.75, PI * .75); c.closePath(); c.fillStyle = M; c.fill(); ci(c, x, y, r, null, T, 1.5); }
      else { ci(c, x, y, r, [T, M, P, PM][k], T, 1.5); if (k === 3) ci(c, x, y, r * .4, T); }
      ci(c, x - r * .34, y - r * .38, r * .2, LIGHT);
    }
    function tube(c, x, top, bot) { c.beginPath(); c.moveTo(x - 14, top); c.lineTo(x - 14, bot); c.arc(x, bot, 14, PI, 0, true); c.lineTo(x + 14, top); c.fillStyle = 'rgba(233,250,244,.75)'; c.fill(); c.strokeStyle = T; c.lineWidth = 2.2; c.stroke(); ln(c, [[x - 19, top], [x - 14, top]], T, 2.2); ln(c, [[x + 14, top], [x + 19, top]], T, 2.2); }
    K.add({
      n: 4, name: 'Sorting, with marbles', says: 'Mixed marbles come in. Each node reads one and passes it on, and every marble ends up with its own kind. The odd one goes to you.', dur: 14, still: .94,
      draw(c, p) {
        /* feed rail */
        ln(c, feed.pts, T, 3);
        /* edges */
        const live = {}; ms.forEach(m => { if (m.k === 4) { const a = p - m.t - FEED; if (a > 0 && a < EDGE * 1.6) live.ask = 1; return; } const q = (p - m.t - FEED) / EDGE, n = Math.floor(q); if (q > 0 && n < 3) live[m.nodes[n].join() + '>' + m.nodes[n + 1].join()] = 1; else if (n === 3 && q < 3 + DROP / EDGE) live['d' + m.k] = 1; });
        for (let r = 0; r < 3; r++) for (let i = 0; i <= r; i++) [0, 1].forEach(s => { const on = live[r + ',' + i + '>' + (r + 1) + ',' + (i + s)]; ln(c, [[NX(r, i), RY[r]], [NX(r + 1, i + s), RY[r + 1]]], on ? T : G, on ? 2.6 : 1.6); });
        ln(c, [[360, RY[0]], ASK], live.ask ? T : G, live.ask ? 2.6 : 1.6); c.beginPath(); c.moveTo(ASK[0], ASK[1]); c.bezierCurveTo(600, RY[0], 612, 110, 612, 150); c.strokeStyle = G; c.lineWidth = 1.6; c.stroke();
        for (let i = 0; i < 4; i++) ln(c, [[NX(3, i), RY[3]], [NX(3, i), 318]], live['d' + i] ? T : G, live['d' + i] ? 2.6 : 1.6);
        /* tubes */
        for (let i = 0; i < 4; i++) { tube(c, NX(3, i), 318, 404); ball(c, NX(3, i), 434, i, 5.5); }
        tube(c, 612, 168, 214); c.font = 'italic 600 17px Literata, Georgia, serif'; c.fillStyle = T; c.textAlign = 'center'; c.fillText('?', 612, 252); c.textAlign = 'start';
        /* nodes */
        const pulse = (r, i) => { let g = 0; ms.forEach(m => { if (m.k === 4 && r) return; const n = m.nodes.findIndex(q => q[0] === r && q[1] === i); if (n < 0) return; const d = Math.abs(p - arrive(m, n)) / .022; if (d < 1) g = Math.max(g, 1 - d); }); return g; };
        for (let r = 0; r < 4; r++) for (let i = 0; i <= r; i++) { const g = pulse(r, i), x = NX(r, i), y = RY[r], rad = r ? 14 : 19; al(c, g * .8, () => ci(c, x, y, rad + 4 + 8 * (1 - g), null, MID, 1.6)); ci(c, x, y, rad, g > .05 ? PM : P, T, 2); if (r) ci(c, x, y, 2.4, G); }
        let ga = 0; ms.forEach(m => { if (m.k !== 4) return; const d = Math.abs(p - (m.t + FEED + EDGE * 1.6)) / .022; if (d < 1) ga = Math.max(ga, 1 - d); }); ci(c, ASK[0], ASK[1], 11, ga > .05 ? PM : P, T, 2); ci(c, ASK[0], ASK[1], 2.2, G);
        ci(c, 360 + 14.5, RY[0] - 14.5, 4.4, O);
        /* marbles */
        ms.forEach(m => { const e = where(m, p); if (e) ball(c, e[0], e[1], m.k); });
      }
    });
  })();
})();
