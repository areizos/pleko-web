// Blog post cards, Dec 2026 designs (Alex picked "E with A" on 10 Dec 2026):
//   E "Un hilo": one thread underlines the title, like the logo, then walks off the card (default).
//   A "Cinta":   four parallel square threads that turn together (rotates in).
// Used by render.js for cards with layout "post" and a "design" of "E" or "A".
// Card: {design, bg, title, n (post number), lang, seed}
const fs = require("fs");
const path = require("path");
const ORANGE = "#cc5500";
// Flat colour of each background, used to fill the hollow ring nodes.
const FLAT = { papel: "#f6f3f2", salvia: "#dcefe9", noche: "#006565", "menta-puntos": "#e1f5ee", arena: "#efe7dc", teal: "#006565", menta: "#e1f5ee", marino: "#18284a", "papel-rejilla": "#f6f3f2", "noche-rejilla": "#006565", puntos: "#fcf9f8", lino: "#eef7f3", cuadricula: "#fcf9f8", brillo: "#ffffff" };
const LIGHT = ["#006565", "#2f8f86", "#4fb898", "#0b3d3d"];
const DARK = ["#8ff6d0", "#4fb898", "#2f8f86", "#dcefe9"];

function rng(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
const esc = (s) => String(s || "").replace(/&/g, "&amp;").replace(/</g, "&lt;");
const typo = (s) => String(s).replace(/(\w)'(\w)/g, "$1’$2"); // curly apostrophes

// One thread: a square (90 degree) line, shifted sideways by d, corners as true arcs so neighbours stay parallel.
function offsetPath(pts, d, R) {
  const segs = [];
  for (let i = 0; i < pts.length - 1; i++) segs.push([Math.sign(pts[i + 1][0] - pts[i][0]), Math.sign(pts[i + 1][1] - pts[i][1])]);
  const n = (s) => [-s[1], s[0]];
  const P = pts.map((p, i) => {
    const na = n(segs[Math.max(0, i - 1)]), nb = n(segs[Math.min(segs.length - 1, i)]);
    if (i === 0 || i === pts.length - 1) return [p[0] + d * na[0], p[1] + d * na[1]];
    return [p[0] + d * (na[0] + nb[0]), p[1] + d * (na[1] + nb[1])];
  });
  let out = `M${P[0][0]} ${P[0][1]}`;
  for (let i = 1; i < P.length - 1; i++) {
    const a = segs[i - 1], b = segs[i], cross = a[0] * b[1] - a[1] * b[0];
    const r = Math.max(4, cross > 0 ? R - d : R + d);
    out += ` L${P[i][0] - a[0] * r} ${P[i][1] - a[1] * r} A${r} ${r} 0 0 ${cross > 0 ? 1 : 0} ${P[i][0] + b[0] * r} ${P[i][1] + b[1] * r}`;
  }
  const L = P[P.length - 1];
  return { d: out + ` L${L[0]} ${L[1]}`, end: L };
}
const node = (x, y, c, bgc, orange) => orange
  ? `<circle cx="${x}" cy="${y}" r="8.5" fill="${ORANGE}"/>`
  : `<circle cx="${x}" cy="${y}" r="7" fill="${bgc}" stroke="${c}" stroke-width="3"/>`;

// A "Cinta": four shapes, picked by seed, so neighbouring cards differ.
const RIBBONS = [
  { pts: [[900, -30], [900, 210], [1060, 210], [1060, 430]], trims: [0, 70, 150, 40] },   // from the top, right, down
  { pts: [[1240, 150], [960, 150], [960, 420]], trims: [10, 90, 30, 150] },               // from the right, down
  { pts: [[1090, -30], [1090, 250], [900, 250], [900, 440]], trims: [20, 100, 0, 60] },   // from the top, left, down
  { pts: [[1240, 110], [930, 110], [930, 330], [1130, 330]], trims: [0, 50, 110, 20] },   // from the right, down, back out
];
function ribbon(seed, cols, bgc) {
  const r = rng(seed || 1), R = RIBBONS[(seed || 0) % RIBBONS.length], oi = Math.floor(r() * 4);
  let lines = "", dots = "";
  for (let i = 0; i < 4; i++) {
    const pts = R.pts.map((p) => p.slice()), last = pts[pts.length - 1], prev = pts[pts.length - 2];
    const dir = [Math.sign(last[0] - prev[0]), Math.sign(last[1] - prev[1])];
    last[0] -= dir[0] * R.trims[i]; last[1] -= dir[1] * R.trims[i];
    const p = offsetPath(pts, (i - 1.5) * 30, 62);
    lines += `<path d="${p.d}" stroke="${cols[i]}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    dots += node(p.end[0], p.end[1], cols[i], bgc, i === oi);
  }
  return lines + dots;
}

module.exports = function postCard(c, bg, ROOT) {
  const f = (p) => "file://" + path.join(ROOT, p);
  const dark = !!bg.dark;
  const ink = bg.ink || (dark ? "#ffffff" : "#006565"), body = bg.body || (dark ? "#d6ece6" : "#3e4949"), lab = bg.lab || (dark ? "#8ff6d0" : "#006565");
  const cols = c.bg === "marino" ? ["#a9c5e8", "#8ff6d0", "#6f8fbf", "#d3dcec"] : dark ? DARK : LIGHT;
  const bgc = FLAT[c.bg] || (dark ? "#006565" : "#f6f3f2");
  const hair = dark ? "rgba(143,246,208,.28)" : "rgba(0,101,101,.22)";
  const svgLogo = fs.readFileSync(path.join(ROOT, "pleko-logo.svg"), "utf8");
  const logoSrc = dark ? "data:image/svg+xml;base64," + Buffer.from(svgLogo.replace(/#1f5f5f/gi, "#ffffff")).toString("base64") : f("pleko-logo.svg");
  const num = c.n ? String(c.n).padStart(2, "0") : "";
  const nlab = num ? `<span class="sep"></span><span class="thin">${c.lang === "es" ? "N.º " : "No. "}${num}</span>` : "";
  const E = c.design === "E";
  const maxW = E ? 760 : 690, maxH = E ? 270 : 300, size = E ? 84 : 80;
  const g0 = dark ? "#8ff6d0" : "#006565", g1 = dark ? "#4fb898" : "#8ff6d0";
  // E: measure the last line of the title, underline it and lead the thread off the right edge.
  const script = !E ? "" : `
const rg=document.createRange(); rg.selectNodeContents(t);
const rs=[...rg.getClientRects()], last=rs[rs.length-1], y=Math.round(last.bottom+16), x0=Math.round(last.left+2), up=y>330;
const xT=1010, r=30, yT=up?150:470, e2=up?y-70:y+90;
const d="M"+x0+" "+y+" H"+(xT-r)+" A"+r+" "+r+" 0 0 "+(up?0:1)+" "+xT+" "+(up?y-r:y+r)+" V"+(up?yT+r:yT-r)+" A"+r+" "+r+" 0 0 "+(up?1:0)+" "+(xT+r)+" "+yT+" H1240";
document.getElementById("art").innerHTML='<defs><linearGradient id="g" gradientUnits="userSpaceOnUse" x1="'+x0+'" y1="0" x2="1200" y2="0"><stop offset="0" stop-color="${g0}"/><stop offset="1" stop-color="${g1}"/></linearGradient></defs>'
  +'<path d="M'+(xT+44)+' -20 V'+e2+'" stroke="${cols[2]}" stroke-width="3" fill="none" stroke-linecap="round" opacity=".8"/><circle cx="'+(xT+44)+'" cy="'+e2+'" r="7" fill="${bgc}" stroke="${cols[2]}" stroke-width="3"/>'
  +'<path d="'+d+'" stroke="url(#g)" stroke-width="4.5" fill="none" stroke-linecap="round"/>'
  +'<circle cx="'+x0+'" cy="'+y+'" r="7" fill="${bgc}" stroke="${g0}" stroke-width="3"/>'
  +'<circle cx="'+xT+'" cy="'+Math.round((y+yT)/2)+'" r="8.5" fill="${ORANGE}"/>';`;
  return `<!doctype html><html><head><meta charset="utf-8"><style>
@font-face{font-family:"Source Sans 3";font-weight:200 900;size-adjust:106%;src:url(${f("fonts/source-sans-3-latin.woff2")})}
@font-face{font-family:Literata;font-weight:400 700;src:url(${f("fonts/literata-latin.woff2")})}
@font-face{font-family:Literata;font-weight:400 700;src:url(${f("fonts/literata-greek.woff2")});unicode-range:U+0370-03FF}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1200px;height:630px;overflow:hidden}
body{${bg.css}font-family:"Source Sans 3",sans-serif;color:${body};position:relative}
#art{position:absolute;inset:0}
.card{position:absolute;inset:0;padding:62px 80px;display:flex;flex-direction:column}
.label{font:600 19px/1 "Source Sans 3";letter-spacing:.18em;text-transform:uppercase;color:${lab};display:flex;align-items:center;gap:12px}
.label .thin{font-weight:500;opacity:.78}
.sep{width:26px;height:2px;background:${hair};display:inline-block}
.dot{width:11px;height:11px;border-radius:50%;background:${ORANGE};display:inline-block}
h1{font-family:Literata,serif;font-weight:600;color:${ink};letter-spacing:-.015em;font-size:${size}px;line-height:1.07;margin-top:40px;max-width:${maxW}px;text-wrap:balance}
.logo{height:56px}
.foot{margin-top:auto;display:flex;align-items:center;justify-content:space-between;gap:24px}
.foot.rule{border-top:2px solid ${hair};padding-top:26px}
.who{display:flex;align-items:center;gap:16px}
.who img{width:68px;height:68px;border-radius:50%;filter:grayscale(1)}
.who b{display:block;font:600 23px "Source Sans 3";color:${ink}}
.who i{display:block;font:400 19px "Source Sans 3";font-style:normal;color:${body};margin-top:4px}
</style></head><body>
<svg id="art" viewBox="0 0 1200 630" width="1200" height="630">${E ? "" : ribbon(c.seed, cols, bgc)}</svg>
<div class="card"><p class="label"><span class="dot"></span>${esc(c.label || "Blog")}${nlab}</p>
<h1 id="t">${esc(typo(c.title))}</h1>
<div class="foot${E ? "" : " rule"}"><div class="who"><img src="${f("alex-avatar.jpg")}" /><span><b>Alexandros Reïzos</b><i>pleko.es</i></span></div><img class="logo" src="${logoSrc}" /></div></div>
<script>
document.fonts.ready.then(()=>{
const t=document.getElementById("t");let s=${size};while(t.offsetHeight>${maxH}&&s>46){s-=2;t.style.fontSize=s+"px";}
${script}
});
</script></body></html>`;
};
