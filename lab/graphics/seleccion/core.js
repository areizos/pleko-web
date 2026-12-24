/* pleko lab · polished brand graphics (24 Dec 2026). Shared drawing kit. Canvas only, no library. */
window.PK = (function () {
  'use strict';
  const K = {
    T: '#006565', TD: '#004d4d', M: '#8ff6d0', PM: '#c9fbe9', PM2: '#e9faf4', O: '#cc5500', G: '#bdc9c8', D: '#6e7979',
    P: '#fcf9f8', MID: '#4fa69a', SH: 'rgba(0,77,77,.13)', W: 720, H: 450, TAU: Math.PI * 2, PI: Math.PI, S: []
  };
  const { T, P, TAU } = K;
  K.cl = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
  K.seg = (p, a, b) => K.cl((p - a) / (b - a));
  K.ez = x => x * x * (3 - 2 * x);
  K.sg = (p, a, b) => K.ez(K.seg(p, a, b));
  K.lerp = (a, b, k) => a + (b - a) * k;
  K.back = x => { const c1 = 1.70158, c3 = c1 + 1; x = K.cl(x); return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  K.bounce = x => { x = K.cl(x); const n = 7.5625, d = 2.75; if (x < 1 / d) return n * x * x; if (x < 2 / d) return n * (x -= 1.5 / d) * x + .75; if (x < 2.5 / d) return n * (x -= 2.25 / d) * x + .9375; return n * (x -= 2.625 / d) * x + .984375; };
  K.fr = x => ((x % 1) + 1) % 1;
  K.rng = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  K.ln = (c, pts, col, w, close) => { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); if (close) c.closePath(); c.strokeStyle = col || T; c.lineWidth = w || 2; c.stroke(); };
  K.poly = (c, pts, fill, stroke, w) => { c.beginPath(); pts.forEach((q, i) => i ? c.lineTo(q[0], q[1]) : c.moveTo(q[0], q[1])); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w || 2; c.stroke(); } };
  K.ci = (c, x, y, r, fill, stroke, w) => { if (r <= 0) return; c.beginPath(); c.arc(x, y, r, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w || 2; c.stroke(); } };
  K.el = (c, x, y, rx, ry, fill, stroke, w, a0, a1) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, a0 == null ? 0 : a0, a1 == null ? TAU : a1); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = w || 2; c.stroke(); } };
  K.rr = (c, x, y, w, h, r, fill, stroke, lw) => { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 2; c.stroke(); } };
  K.al = (c, a, fn) => { a = K.cl(a); if (a <= 0.003) return; const o = c.globalAlpha; c.globalAlpha = o * a; fn(); c.globalAlpha = o; };
  K.bz = (a, b, d, e, t) => { const u = 1 - t; return [u * u * u * a[0] + 3 * u * u * t * b[0] + 3 * u * t * t * d[0] + t * t * t * e[0], u * u * u * a[1] + 3 * u * u * t * b[1] + 3 * u * t * t * d[1] + t * t * t * e[1]]; };
  K.samp = (a, b, d, e, n) => { const o = []; for (let i = 0; i <= n; i++) o.push(K.bz(a, b, d, e, i / n)); return o; };
  K.mk = pts => { const L = [0]; for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); return { pts, L, len: L[L.length - 1] }; };
  K.at = (path, u) => { const d = K.cl(u) * path.len, L = path.L; let i = 1; while (i < L.length - 1 && L[i] < d) i++; const a = path.pts[i - 1], b = path.pts[i], k = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1); return [K.lerp(a[0], b[0], k), K.lerp(a[1], b[1], k), Math.atan2(b[1] - a[1], b[0] - a[0])]; };
  K.upto = (path, u0, u1) => { if (u1 == null) { u1 = u0; u0 = 0; } const o = [], n = 40; for (let i = 0; i <= n; i++) { const e = K.at(path, K.lerp(u0, u1, i / n)); o.push([e[0], e[1]]); } return o; };
  K.nearU = (path, pt) => { let b = 0, bd = 1e9; path.pts.forEach((q, i) => { const d = Math.hypot(q[0] - pt[0], q[1] - pt[1]); if (d < bd) { bd = d; b = i; } }); return path.L[b] / path.len; };
  K.round = (pts, r, n = 6) => { const o = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const a = pts[i - 1], b = pts[i], d = pts[i + 1], la = Math.hypot(a[0] - b[0], a[1] - b[1]), lb = Math.hypot(d[0] - b[0], d[1] - b[1]), q = Math.min(r, la / 2, lb / 2), p1 = [b[0] + (a[0] - b[0]) / la * q, b[1] + (a[1] - b[1]) / la * q], p2 = [b[0] + (d[0] - b[0]) / lb * q, b[1] + (d[1] - b[1]) / lb * q]; for (let k = 0; k <= n; k++) { const t = k / n, u = 1 - t; o.push([u * u * p1[0] + 2 * u * t * b[0] + t * t * p2[0], u * u * p1[1] + 2 * u * t * b[1] + t * t * p2[1]]); } } o.push(pts[pts.length - 1]); return o; };
  K.offs = (pts, d) => pts.map((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1; return [q[0] - dy / l * d, q[1] + dx / l * d]; });
  K.chan = (c, pts, w, inner) => { K.ln(c, pts, T, w + 4); K.ln(c, pts, inner || K.PM, w); };
  K.check = (c, x, y, s, col, w) => K.ln(c, [[x - s, y], [x - s * .25, y + s * .7], [x + s, y - s * .7]], col || T, w || 2);
  /* small line icons, drawn inside a box of half-size s */
  K.icon = (c, k, x, y, s, col, w) => {
    col = col || T; w = w || 1.5; c.save(); c.translate(x, y);
    if (k === 0) { K.rr(c, -s, -s * .7, 2 * s, s * 1.4, s * .15, null, col, w); K.ln(c, [[-s, -s * .6], [0, s * .1], [s, -s * .6]], col, w); }
    else if (k === 1) { K.rr(c, -s * .85, -s * .75, s * 1.7, s * 1.6, s * .2, null, col, w); K.ln(c, [[-s * .85, -s * .25], [s * .85, -s * .25]], col, w); K.ln(c, [[-s * .4, -s], [-s * .4, -s * .55]], col, w); K.ln(c, [[s * .4, -s], [s * .4, -s * .55]], col, w); K.ci(c, s * .25, s * .35, s * .16, col); }
    else if (k === 2) { K.ln(c, [[-s * .65, s * .95], [-s * .65, -s], [s * .65, -s], [s * .65, s * .95], [s * .33, s * .7], [0, s * .95], [-s * .33, s * .7], [-s * .65, s * .95]], col, w); K.ln(c, [[-s * .3, -s * .45], [s * .3, -s * .45]], col, w); K.ln(c, [[-s * .3, 0], [s * .15, 0]], col, w); }
    else if (k === 3) { K.rr(c, -s, -s * .8, 2 * s, s * 1.3, s * .4, null, col, w); K.ln(c, [[-s * .4, s * .5], [-s * .55, s], [0, s * .5]], col, w); }
    else if (k === 4) { K.ci(c, 0, -s * .4, s * .42, null, col, w); c.beginPath(); c.arc(0, s * .95, s * .8, Math.PI * 1.12, Math.PI * 1.88); c.strokeStyle = col; c.lineWidth = w; c.stroke(); }
    else if (k === 5) { K.rr(c, -s, -s * .8, 2 * s, s * 1.6, s * .15, null, col, w); K.ln(c, [[-s, -s * .25], [s, -s * .25]], col, w); K.ln(c, [[-s * .3, -s * .8], [-s * .3, s * .8]], col, w); }
    else if (k === 6) { K.ln(c, [[-s * .7, -s], [s * .25, -s], [s * .7, -s * .5], [s * .7, s], [-s * .7, s], [-s * .7, -s]], col, w); K.ln(c, [[s * .25, -s], [s * .25, -s * .5], [s * .7, -s * .5]], col, w); K.ln(c, [[-s * .35, 0], [s * .35, 0]], col, w); K.ln(c, [[-s * .35, s * .45], [s * .2, s * .45]], col, w); }
    else if (k === 7) { K.ln(c, [[-s, -s * .7], [-s * .2, -s * .7], [0, -s * .4], [s, -s * .4], [s, s * .8], [-s, s * .8], [-s, -s * .7]], col, w); }
    c.restore();
  };
  K.add = o => K.S.push(Object.assign({ dur: 12, still: .8, fade: true }, o));
  return K;
})();
