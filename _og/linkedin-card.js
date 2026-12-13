// Draws a square LinkedIn post picture (1200 x 1200) in the pleko template: label with its orange dot,
// one line in Literata with ONE italic phrase, logo and name. Two looks: paper and dark (brand teal).
// Run from the repo root:
//   node _og/linkedin-card.js "<label>" "<upright line>" "<italic line>" paper|dark <out.png>
// Example: node _og/linkedin-card.js "How I work" "First I simplify," "then I automate." dark out.png
const path=require("path");const fs=require("fs");const {chromium}=require("playwright");const ROOT=path.resolve(__dirname,"..");const f=p=>"file://"+path.join(ROOT,p);
const [label="How I work",line="First I simplify,",voice="then I automate.",look="paper",out="linkedin-card.png"]=process.argv.slice(2);
const BG=process.env.PLEKO_DARK||"#006565"; // dark look = brand teal
const esc=s=>s.replace(/&/g,"&amp;").replace(/</g,"&lt;");
const dark=look==="dark";
const html=`<html><head><style>
@font-face{font-family:Literata;src:url(${f("fonts/literata-latin.woff2")});font-weight:200 900}
@font-face{font-family:Literata;font-style:italic;src:url(${f("fonts/literata-italic-latin.woff2")});font-weight:200 900}
@font-face{font-family:"Source Sans 3";src:url(${f("fonts/source-sans-3-latin.woff2")});font-weight:200 900;size-adjust:106%}
body{margin:0;width:1200px;height:1200px;box-sizing:border-box;padding:96px;display:flex;flex-direction:column;font-family:"Source Sans 3",sans-serif;
background:${dark?BG:`#fcf9f8 url(${f("paper.png")})`};color:${dark?"#fff":"#1b1c1c"}}
.l{font:500 30px ui-monospace,SFMono-Regular,Menlo,monospace;letter-spacing:.1em;text-transform:uppercase;color:${dark?"#8ff6d0":"#5c6767"};display:flex;align-items:center;gap:16px}
.l i{width:14px;height:14px;border-radius:50%;background:#cc5500}
h1{font:600 110px/1.1 Literata,serif;letter-spacing:-.01em;margin:auto 0}
h1 em{font-style:italic;font-weight:inherit}
.ft{display:flex;justify-content:space-between;align-items:flex-end;font-size:32px;color:${dark?"rgba(255,255,255,.75)":"#5c6767"}}
.ft img{width:264px}
</style></head><body>
<div class="l"><i></i>${esc(label)}</div>
<h1>${esc(line)}<br><em>${esc(voice)}</em></h1>
<div class="ft"><img src="${f(dark?"pleko-logo-dark.svg":"pleko-logo.svg")}"><span>Alexandros Reïzos</span></div>
</body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:1200}});
const tmp=path.join(__dirname,"_li-tmp.html");fs.writeFileSync(tmp,html);await p.goto("file://"+tmp);await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(300);
await p.screenshot({path:path.resolve(out)});fs.unlinkSync(tmp);await b.close()})();
