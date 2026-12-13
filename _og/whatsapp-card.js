// Draws the preview cards for the hidden WhatsApp link pages (og/whatsapp-es.jpg, og/whatsapp-en.jpg).
// Run from the repo root: node _og/whatsapp-card.js   (no prices on preview cards)
const path=require("path");const fs=require("fs");const {chromium}=require("playwright");const ROOT=path.resolve(__dirname,"..");const f=p=>"file://"+path.join(ROOT,p);
const cards=[{out:"og/whatsapp-es.jpg",label:"WhatsApp · Asistente de IA",title:"Saluda al asistente de IA de pleko.",lead:"Pregúntale qué hago, cómo trabajo y cómo reservar una llamada gratuita."},
{out:"og/whatsapp-en.jpg",label:"WhatsApp · AI assistant",title:"Say hello to pleko’s AI assistant.",lead:"Ask what I do, how I work and how to book a free call."}];
const html=c=>`<html><head><style>
@font-face{font-family:Literata;src:url(${f("fonts/literata-latin.woff2")});font-weight:200 900}
@font-face{font-family:"Source Sans 3";src:url(${f("fonts/source-sans-3-latin.woff2")});font-weight:200 900;size-adjust:106%}
body{margin:0;width:1200px;height:630px;background:radial-gradient(circle,rgba(0,101,101,.13) 1.6px,transparent 2px) 0 0/28px 28px,#fcf9f8 url(${f("paper.png")});position:relative;overflow:hidden;font-family:"Source Sans 3",sans-serif}
.t{position:absolute;left:80px;top:140px;width:610px}
.l{font:600 20px "Source Sans 3";letter-spacing:.12em;text-transform:uppercase;color:#5c6767;display:flex;align-items:center;gap:12px}
.l i{width:12px;height:12px;border-radius:50%;background:#cc5500}
h1{font:600 60px/1.1 Literata,serif;color:#006565;margin:22px 0 22px;letter-spacing:-.01em}
p{font:400 27px/1.4 "Source Sans 3";color:#3e4949;margin:0}
.logo{position:absolute;left:80px;bottom:56px;height:44px}
.av{position:absolute;right:120px;top:135px;width:360px;height:360px;border-radius:50%;box-shadow:0 6px 10px rgba(11,61,61,.18),0 34px 60px rgba(11,61,61,.24)}
svg{position:absolute;inset:0}
</style></head><body>
<svg width="1200" height="630" fill="none" stroke-linecap="round" stroke-linejoin="round"><path d="M1200 90H1010V135" stroke="#2f8f86" stroke-width="4"/><path d="M900 495V560H1200" stroke="#006565" stroke-width="4"/><path d="M720 315H690V560H780" stroke="#4fb898" stroke-width="4"/><circle cx="780" cy="560" r="9" fill="#fcf9f8" stroke="#4fb898" stroke-width="4"/><circle cx="1010" cy="90" r="11" fill="#cc5500"/></svg>
<div class="t"><div class="l"><i></i>${c.label}</div><h1>${c.title}</h1><p>${c.lead}</p></div>
<img class="logo" src="${f("pleko-logo.svg")}"><img class="av" src="${f("whatsapp-avatar.png")}">
</body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:1200,height:630}});
for(const c of cards){const tmp=path.join(__dirname,"_wa-tmp.html");fs.writeFileSync(tmp,html(c));await p.goto("file://"+tmp);await p.waitForTimeout(400);await p.screenshot({path:path.join(ROOT,c.out),type:"jpeg",quality:88});}
fs.unlinkSync(path.join(__dirname,"_wa-tmp.html"));await b.close()})();
