/* pleko lab · the selection · part C: 25 magnet, 26 harmonograph, 27 tangram, 29 tidy desk, 30 three cups */
(function () {
  'use strict';
  const K = window.PK, { T, TD, M, PM, PM2, O, G, D, P, MID, SH, TAU, PI, W, H, cl, seg, ez, sg, lerp, back, fr, rng, ln, poly, ci, el, rr, al, check } = K;

  /* ================= 25 Magnet and filings ================= */
  (function () {
    const R = rng(25), f = [];
    for (let j = 0; j < 21; j++) for (let i = 0; i < 33; i++) f.push({ x: 12 + i * 21.8 + (R() - .5) * 18, y: 12 + j * 21.4 + (R() - .5) * 18, a: R() * PI, l: 3.6 + R() * 2.6, w: R() * TAU });
    f.forEach(o => { o.d = Math.hypot(o.x - 360, o.y - 225); o.th = Math.atan2(o.y - 225, o.x - 360); });
    K.add({
      n: 25, name: 'Magnet and filings', says: 'One clear reference point and everything lines up. Turn it, and everything follows.', dur: 12, still: .5, draw(c, p) {
        const mx = lerp(-40, 360, sg(p, .04, .22)), phi = PI * sg(p, .58, .86), tA = .2;
        const groups = [[], [], []];
        f.forEach(o => {
          if (o.d < 26) return;
          const k = sg(p, tA + o.d / 430 * .24, tA + o.d / 430 * .24 + .1), th = o.th - phi, tg = phi + Math.atan2(3 * Math.sin(th) * Math.cos(th), 3 * Math.cos(th) * Math.cos(th) - 1);
          const df = fr((tg - o.a + PI / 2) / PI) * PI - PI / 2, a = o.a + df * k + (1 - k) * .3 * Math.sin(p * TAU * 2 + o.w), l = o.l * (1 + .5 * k);
          groups[o.d < 140 ? 0 : o.d < 260 ? 1 : 2].push(o.x - Math.cos(a) * l, o.y - Math.sin(a) * l, o.x + Math.cos(a) * l, o.y + Math.sin(a) * l);
        });
        groups.forEach((gp, i) => { c.beginPath(); for (let q = 0; q < gp.length; q += 4) { c.moveTo(gp[q], gp[q + 1]); c.lineTo(gp[q + 2], gp[q + 3]); } c.strokeStyle = [TD, T, MID][i]; c.lineWidth = [1.9, 1.6, 1.4][i]; c.stroke(); });
        const wf = (p - tA) / .3; if (wf > 0 && wf < 1) al(c, (1 - wf) * .7, () => ci(c, 360, 225, wf * 430, null, M, 3));
        ci(c, mx, 225, 22, P);
        ln(c, [[mx - Math.cos(phi) * 19, 225 - Math.sin(phi) * 19], [mx + Math.cos(phi) * 19, 225 + Math.sin(phi) * 19]], T, 2.2);
        ci(c, mx + Math.cos(phi) * 19, 225 + Math.sin(phi) * 19, 3, T); ci(c, mx - Math.cos(phi) * 19, 225 - Math.sin(phi) * 19, 3, P, T, 1.6);
        ci(c, mx, 225, 7, O);
      }
    });
  })();

  /* ================= 26 Harmonograph ================= */
  (function () {
    const UM = TAU * 15, fx = u => Math.sin(2.006 * u + PI / 2) * Math.exp(-.017 * u), fy = u => Math.sin(3 * u) * Math.exp(-.017 * u);
    function pend(c, px, v) { const a = v * .5; poly(c, [[px - 12, 384], [px + 12, 384], [px, 398]], P, T, 2); const bx = px + Math.sin(a) * 40, by = 398 + Math.cos(a) * 40; ln(c, [[px, 398], [bx, by]], T, 2.2); ci(c, bx, by, 9, T); ci(c, px, 398, 2.6, P, T, 1.4); return [px - Math.sin(a) * 16, 398 - Math.cos(a) * 16]; }
    K.add({
      n: 26, name: 'Harmonograph', says: 'Two simple swings, and the pen draws something neither could alone.', dur: 12, still: .9, draw(c, p) {
        rr(c, 146, 30, 440, 336, 8, SH); rr(c, 140, 24, 440, 336, 8, '#fff', G, 1.4);
        const um = UM * seg(p, .04, .88), n = Math.max(8, Math.floor(um * 26)), CH = 8;
        let x = 360, y = 192;
        for (let q = 0; q < CH; q++) {
          c.beginPath();
          for (let i = Math.floor(n * q / CH); i <= Math.floor(n * (q + 1) / CH); i++) { const u = um * i / n; x = 360 + 196 * fx(u); y = 192 + 146 * fy(u); if (i === Math.floor(n * q / CH)) c.moveTo(x, y); else c.lineTo(x, y); }
          c.strokeStyle = T; c.lineWidth = .9; const o = c.globalAlpha; c.globalAlpha = o * (.3 + .6 * (q + 1) / CH); c.stroke(); c.globalAlpha = o;
        }
        ln(c, [[130, 410], [590, 410]], T, 2); ln(c, [[220, 410], [220, 384]], T, 2); ln(c, [[500, 410], [500, 384]], T, 2);
        const a = pend(c, 220, fx(um)), b = pend(c, 500, fy(um));
        ln(c, [a, [x, y]], D, 1.2); ln(c, [b, [x, y]], D, 1.2); ci(c, a[0], a[1], 2.4, P, D, 1.2); ci(c, b[0], b[1], 2.4, P, D, 1.2);
        ci(c, x, y, 7, null, T, 1.6); ci(c, x, y, 3.8, O);
      }
    });
  })();

  /* ================= 27 Tangram ================= */
  (function () {
    const pc = [[[0, 0], [4, 0], [2, 2]], [[0, 0], [2, 2], [0, 4]], [[4, 4], [2, 4], [4, 2]], [[4, 0], [4, 2], [3, 1]], [[2, 2], [3, 3], [1, 3]], [[2, 2], [3, 1], [4, 2], [3, 3]], [[0, 4], [1, 3], [3, 3], [2, 4]]];
    const fills = [T, MID, '#8cc9bf', TD, PM, P, M], U = 56, OX = 360 - 2 * U, OY = 214 - 2 * U;
    const sc = [[-150, -40, 1.2], [-175, 70, -.9], [150, 60, 2.3], [150, -70, -1.7], [50, 95, 1.0], [-10, -105, .8], [175, 10, -2.5]];
    const cen = pc.map(q => [q.reduce((s, v) => s + v[0], 0) / q.length, q.reduce((s, v) => s + v[1], 0) / q.length]);
    const order = [0, 1, 2, 6, 3, 4, 5];
    K.add({
      n: 27, name: 'Tangram', says: 'Seven loose pieces. Nothing added, nothing thrown away, one clear shape.', dur: 12, still: .86, draw(c, p) {
        const done = sg(p, .7, .76);
        al(c, done, () => { c.setLineDash([3, 7]); rr(c, OX - 14, OY - 14, 4 * U + 28, 4 * U + 28, 10, null, MID, 1.6); c.setLineDash([]); });
        for (let pass = 0; pass < 2; pass++) order.forEach((i, n) => {
          const k = sg(p, .16 + n * .065, .4 + n * .065), lift = Math.sin(k * PI), drift = 1 - k;
          const x = OX + cen[i][0] * U + sc[i][0] * drift + drift * 7 * Math.sin(TAU * p * 2 + i), y = OY + cen[i][1] * U + sc[i][1] * drift + drift * 7 * Math.cos(TAU * p * 2 + i * 1.7);
          const rot = sc[i][2] * drift + drift * .12 * Math.sin(TAU * p * 2 + i * 2.1), pts = pc[i].map(q => [(q[0] - cen[i][0]) * U, (q[1] - cen[i][1]) * U]);
          c.save();
          if (pass === 0) { c.translate(x + 4 + 9 * lift, y + 5 + 11 * lift); c.rotate(rot); poly(c, pts, SH); }
          else { c.translate(x, y - 5 * lift); c.rotate(rot); poly(c, pts, fills[i], i === 5 || i === 4 ? T : P, i === 5 || i === 4 ? 1.8 : 2.4); if (i === 5) ci(c, 0, 0, 5, O); }
          c.restore();
        });
        al(c, sg(p, .76, .82), () => { c.font = 'italic 600 24px Literata, Georgia, serif'; c.fillStyle = T; c.textAlign = 'center'; c.fillText('7 = 1', 360, 396); c.textAlign = 'start'; });
      }
    });
  })();

  /* ================= 29 Tidy desk ================= */
  (function () {
    const R = rng(292), ob = [];
    const A = (dr, gx, gy, gr) => ob.push({ dr, gx, gy, gr: gr || 0, x: 100 + R() * 520, y: 85 + R() * 280, r: (R() - .5) * 3 });
    const receipt = c => { rr(c, -22, -32, 46, 66, 2, SH); rr(c, -24, -34, 48, 68, 2, '#fff', T, 1.6); [-22, -12, -2, 8].forEach((y, i) => ln(c, [[-16, y], [i % 2 ? 6 : 14, y]], G, 1.6)); ln(c, [[4, 22], [16, 22]], T, 1.8); };
    const note = c => { rr(c, -19, -19, 42, 42, 2, SH); rr(c, -21, -21, 42, 42, 2, PM, T, 1.6); ln(c, [[-12, -8], [11, -8]], T, 1.3); ln(c, [[-12, 0], [5, 0]], T, 1.3); };
    const clip = c => { rr(c, -5, -13, 10, 26, 5, null, T, 1.6); rr(c, -2.4, -8, 4.8, 18, 2.4, null, T, 1.4); };
    const coin = c => { ci(c, 2, 2, 11, SH); ci(c, 0, 0, 11, P, T, 1.8); ci(c, 0, 0, 6.5, null, MID, 1.2); };
    A(c => { rr(c, -46, -62, 100, 132, 5, SH); rr(c, -50, -66, 100, 132, 5, PM2, T, 2); ln(c, [[-34, -66], [-34, 66]], T, 1.4); for (let j = 0; j < 8; j++) ci(c, -42, -52 + j * 15, 2, T); rr(c, -20, -44, 52, 20, 3, P, T, 1.4); }, 150, 160);
    A(c => { rr(c, -4, -58, 9, 108, 4, P, T, 1.8); poly(c, [[-4, 50], [5, 50], [.5, 64]], T, T, 1); ln(c, [[-4, -40], [5, -40]], T, 1.4); }, 226, 160);
    A(c => { rr(c, -4, -58, 9, 104, 2, PM, T, 1.8); poly(c, [[-4, 46], [5, 46], [.5, 62]], P, T, 1.6); rr(c, -4, -62, 9, 8, 2, MID, T, 1.4); }, 248, 160);
    A(receipt, 144, 322, -.05); A(receipt, 150, 318, .03); A(receipt, 156, 314, 0);
    A(note, 318, 118); A(note, 368, 118); A(note, 418, 118);
    A(c => { rr(c, -46, -28, 100, 62, 3, SH); rr(c, -50, -32, 100, 62, 3, '#fff', T, 1.8); ln(c, [[-50, -30], [0, 4], [50, -30]], T, 1.6); }, 368, 214);
    A(clip, 524, 110, .3); A(clip, 544, 126, -.5); A(clip, 560, 104, 1.1); A(clip, 536, 96, 1.9);
    A(coin, 510, 206); A(coin, 540, 206); A(coin, 570, 206);
    A(c => { ci(c, 4, 5, 33, SH); ci(c, 0, 0, 33, P, T, 2); c.beginPath(); c.arc(30, 0, 12, -1.1, 1.1); c.strokeStyle = T; c.lineWidth = 4; c.stroke(); ci(c, 0, 0, 25, PM2, T, 1.6); ci(c, 0, 0, 19, 'rgba(0,101,101,.3)'); }, 330, 322);
    A(c => { ci(c, -15, 0, 12, null, T, 2); ci(c, 15, 0, 12, null, T, 2); ln(c, [[-3, -2], [3, -2]], T, 2); ln(c, [[-27, -3], [-36, -12]], T, 2); ln(c, [[27, -3], [36, -12]], T, 2); }, 430, 322);
    A(c => { ci(c, -18, 0, 11, null, T, 2.2); ln(c, [[-7, 0], [26, 0]], T, 2.6); ln(c, [[14, 0], [14, 8]], T, 2.6); ln(c, [[22, 0], [22, 7]], T, 2.6); rr(c, -34, 8, 22, 26, 5, PM, T, 1.8); ci(c, -23, 24, 3.6, O); }, 545, 316);
    const zones = [[86, 82, 186, 162], [106, 270, 92, 104], [286, 86, 164, 64], [306, 172, 124, 84], [490, 68, 104, 86], [488, 180, 104, 52], [282, 276, 204, 92], [498, 286, 96, 76]];
    K.add({
      n: 29, name: 'Tidy desk', says: 'From things you have to search for, to a place for everything.', dur: 12, still: .9, draw(c, p) {
        rr(c, 46, 36, 640, 392, 20, SH); rr(c, 40, 28, 640, 392, 20, P, T, 2.2);
        al(c, sg(p, .1, .2) * (1 - .55 * sg(p, .7, .8)), () => { c.setLineDash([4, 6]); zones.forEach(z => rr(c, z[0], z[1], z[2], z[3], 10, null, MID, 1.4)); c.setLineDash([]); });
        ob.forEach((o, j) => {
          const k = sg(p, .2 + j * .022, .42 + j * .022), kb = back(seg(p, .2 + j * .022, .42 + j * .022));
          c.save(); c.translate(lerp(o.x, o.gx, kb), lerp(o.y, o.gy, kb) - 6 * Math.sin(k * PI)); c.rotate(lerp(o.r, o.gr, k)); o.dr(c); c.restore();
        });
      }
    });
  })();

  /* ================= 30 Three cups and a ball ================= */
  (function () {
    const xs = [220, 360, 500], base = 318;
    const sw = [[0, 1, .12, .06], [1, 2, .18, .06], [0, 1, .24, .06], [0, 2, .30, .06], [1, 2, .36, .06], [0, 2, .66, .09], [0, 1, .75, .09]];
    function cup(c, x, y, s, g) {
      c.save(); c.translate(x, y); c.scale(s, s);
      c.beginPath(); c.moveTo(-32, -92); c.ellipse(0, -92, 32, 7, 0, PI, 0); c.lineTo(46, 0); c.ellipse(0, 0, 46, 10, 0, 0, PI); c.closePath();
      c.fillStyle = PM2; const o = c.globalAlpha; c.globalAlpha = o * (1 - .86 * g); c.fill(); c.globalAlpha = o; c.strokeStyle = T; c.lineWidth = 2.2; c.stroke();
      el(c, 0, -92, 32, 7, null, T, 1.6, 0, PI);
      al(c, 1 - g, () => { el(c, 0, -70, 35.5, 8, null, T, 1.4, .15, PI - .15); el(c, 0, -62, 36.8, 8.3, null, MID, 3, .15, PI - .15); });
      al(c, g, () => { el(c, 0, 0, 46, 10, null, MID, 1.2, PI, TAU); ln(c, [[-22, -78], [-29, -22]], '#fff', 3); });
      c.restore();
    }
    K.add({
      n: 30, name: 'Three cups and a ball', says: 'You shouldn’t have to guess. So the cups turn to glass.', dur: 18, still: .93, draw(c, p) {
        const slot = [0, 1, 2], pos = [[xs[0], 0], [xs[1], 0], [xs[2], 0]];
        for (const q of sw) {
          const k = sg(p, q[2], q[2] + q[3]), ca = slot.indexOf(q[0]), cb = slot.indexOf(q[1]);
          if (k >= 1) { slot[ca] = q[1]; slot[cb] = q[0]; pos[ca] = [xs[q[1]], 0]; pos[cb] = [xs[q[0]], 0]; }
          else if (k > 0) { pos[ca] = [lerp(xs[q[0]], xs[q[1]], k), -Math.sin(k * PI)]; pos[cb] = [lerp(xs[q[1]], xs[q[0]], k), Math.sin(k * PI)]; break; }
          else break;
        }
        const g = sg(p, .55, .64), lift = (1 - sg(p, .05, .1)) * 86;
        rr(c, 96, base + 4, 528, 16, 8, PM, T, 2); ln(c, [[130, base + 20], [124, 400]], T, 2); ln(c, [[590, base + 20], [596, 400]], T, 2);
        const ord = [0, 1, 2].sort((a, b) => pos[a][1] - pos[b][1]);
        ord.forEach(i => { const d = pos[i][1], s = 1 + .07 * d; el(c, pos[i][0], base + 8 + 12 * d, 50 * s, 8, SH); });
        ord.forEach(i => {
          const d = pos[i][1], s = 1 + .07 * d, y = base + 6 + 12 * d;
          if (i === 1) { ci(c, pos[i][0], y - 13 * s, 13 * s, O); ci(c, pos[i][0] - 4 * s, y - 17 * s, 3 * s, 'rgba(255,255,255,.55)'); }
          cup(c, pos[i][0], y - (i === 1 ? lift : 0), s, g);
        });
        al(c, sg(p, .44, .48) - sg(p, .53, .57), () => { c.font = 'italic 600 30px Literata, Georgia, serif'; c.fillStyle = MID; c.textAlign = 'center'; xs.forEach(x => c.fillText('?', x, base - 118)); c.textAlign = 'start'; });
        al(c, sg(p, .86, .91), () => { c.font = 'italic 600 24px Literata, Georgia, serif'; c.fillStyle = T; c.textAlign = 'center'; c.fillText('You shouldn’t have to guess.', 360, 84); c.textAlign = 'start'; });
      }
    });
  })();
})();
