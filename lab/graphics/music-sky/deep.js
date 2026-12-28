/* Two views of the timeline section, loaded on first use: "passport" (a stamp for every sound I fell for) and "waves" (every sound as a hill over the years).
   Data: deep.json, made by deep.py. mk = months, s = sounds (m = hours x 10 per month), st = stamps, fl = one-artist flings, res = artists who were always there. */
window.MusicDeep=function(A){
'use strict';
var el=A.el,stars=A.stars,D=null,NS='http://www.w3.org/2000/svg',PAPER='#F6F1E7',MINT='#BFE3D6',ML=['January','February','March','April','May','June','July','August','September','October','November','December'];
var still=matchMedia('(prefers-reduced-motion: reduce)').matches,root=el('div','mt vw'),bar=el('div','tl-row'),wrap=el('div','vw-in dp-in'),tbl=el('div','tl-tbl'),leg=el('div','tl-row vw-leg');
root.appendChild(bar);root.appendChild(wrap);root.appendChild(tbl);root.appendChild(leg);tbl.hidden=true;tbl.tabIndex=0;
var css=el('style',null,'.dp-in{overflow:hidden;display:flex;align-items:center;justify-content:center}.dp-in canvas{touch-action:none}.dp-b{display:flex;perspective:2400px;filter:drop-shadow(0 12px 16px rgba(0,40,40,.45))}.dp-b svg{display:block;overflow:hidden;border-radius:16px}.dp-b.two svg:first-child{border-radius:16px 0 0 16px}.dp-b.two svg:last-child{border-radius:0 16px 16px 0}.dp-s{cursor:pointer;outline:none}.dp-s .dp-h{fill:transparent}.dp-s:hover .dp-h,.dp-s:focus-visible .dp-h{fill:rgba(0,101,101,.09)}.dp-s:focus-visible .dp-h{stroke:#12302f;stroke-width:3;stroke-dasharray:6 6}.dp-p{font-size:14px;color:#BFE3D6;margin:0 4px}#card .dp-c{margin-top:16px}.dp-g{display:block;width:100%;margin:12px 0 4px}'+
 '@media (prefers-reduced-motion:no-preference){.dp-k{animation:dpk .4s cubic-bezier(.3,1.3,.5,1) backwards;transform-box:fill-box;transform-origin:center}@keyframes dpk{from{opacity:0;transform:scale(1.5)}}.dp-n{animation:dpn .4s ease-out;transform-origin:left center}.dp-v{animation:dpv .4s ease-out;transform-origin:right center}@keyframes dpn{from{transform:rotateY(-80deg);opacity:.4}}@keyframes dpv{from{transform:rotateY(80deg);opacity:.4}}}');document.head.appendChild(css);
var on=false,view='',table=false,page=0,two=true,W=0,H=0;
function num(v){return Math.round(v).toLocaleString('en-GB')}
function hrs(v){return num(v)+(Math.round(v)===1?' hour':' hours')}
function mon(i,s){var k=D.mk[i],m=ML[+k.slice(5)-1];return (s?m.slice(0,3):m)+' '+k.slice(0,4)}
function title(r){return r.a!=null?stars[r.a].n:D.s[r.s].n}
function lead(r){return r.a!=null?'':stars[r.L[0][0]].n}
function pill(t,p,f,l){var b=el('button','pill',t);b.type='button';if(p!=null)b.setAttribute('aria-pressed',p?'true':'false');if(l)b.setAttribute('aria-label',l);b.addEventListener('click',f);return b}
function sv(n,a,t){var e=document.createElementNS(NS,n);for(var k in a)e.setAttribute(k,a[k]);if(t!=null)e.textContent=t;return e}
/* ---------- the card, shared ---------- */
function people(b,t,L){b.appendChild(el('h3',null,t));var ol=el('ol');L.forEach(function(x){var li=el('li'),n=el('span','nm'),q=el('button','tl-name',stars[x[0]].n);q.addEventListener('click',function(){A.one(stars[x[0]])});n.appendChild(q);li.appendChild(n);li.appendChild(el('span',null,x[1]));ol.appendChild(li)});b.appendChild(ol)}
function graph(m,r){var n=m.length,mx=Math.max.apply(null,m)||1,s=sv('svg',{'class':'dp-g',viewBox:'0 0 '+n+' 74','aria-hidden':'true'}),p='M0 60',q='';m.forEach(function(v,i){var y=60-v/mx*54;p+='L'+(i+.5)+' '+y.toFixed(1);if(r&&i>=r.i&&i<r.i+6)q+=(q?'L':'M'+(i+.5)+' 60L')+(i+.5)+' '+y.toFixed(1)});s.appendChild(sv('path',{d:p+'L'+n+' 60Z',fill:'#006565','fill-opacity':.4}));if(r)s.appendChild(sv('path',{d:q+'L'+(r.i+5.5)+' 60Z',fill:'#cc5500'}));
  [0,n-1].forEach(function(i){s.appendChild(sv('text',{x:i?n:0,y:72,'font-size':10,fill:'currentColor','text-anchor':i?'end':'start'},D.mk[i].slice(0,4)))});return s}
function vals(a){var o=D.mk.map(function(){return 0}),L=A.months(a);for(var i=0;i<L.length;i+=2)o[L[i]]=L[i+1];return o}
function nums(b,L){var nu=el('div','nums');L.forEach(function(q){var d=el('div');d.appendChild(el('b',null,q[0]));d.appendChild(document.createTextNode(q[1]));nu.appendChild(d)});b.appendChild(nu)}
function stampCard(r){A.openCard(function(b){b.appendChild(el('p','g',r.a!=null?'A fling':r.re?'Back again':'Fell for it'));b.appendChild(el('h2',null,title(r)));
  nums(b,r.a!=null?[[num(r.h),'hours in half a year'],[num(r.t),'hours in all the years']]:[[num(r.h),'hours in half a year'],[r.x+' ×','my usual dose']]);
  b.appendChild(el('p','it','It started in '+mon(r.d)+'. The busiest month was '+mon(r.pk)+', with '+hrs(r.ph)+'.'));b.appendChild(graph(r.a!=null?vals(r.a):D.s[r.s].m,r));
  if(r.a!=null){var mb=pill('More about '+title(r),null,function(){A.one(stars[r.a])});mb.className+=' dp-c';b.appendChild(mb);return}
  people(b,'Who did it',r.L.map(function(x){return [x[0],hrs(x[1])]}));var wb=pill('See it in the waves',null,function(){solo=r.s;A.go('waves')});wb.className+=' dp-c';b.appendChild(wb)})}
function soundCard(k){var s=D.s[k],R=D.st.filter(function(r){return r.s===k});A.openCard(function(b){b.appendChild(el('p','g','One of my sounds'));b.appendChild(el('h2',null,s.n));var m=s.m.indexOf(Math.max.apply(null,s.m));nums(b,[[num(s.h),'hours in all'],[num(s.m[m]/10),'hours in '+mon(m)]]);b.appendChild(graph(s.m,R[0]));
  R.forEach(function(r){people(b,(r.re?'Back again: ':'Fell for it: ')+mon(r.d),r.L.slice(0,4).map(function(x){return [x[0],hrs(x[1])]}))})})}
/* ---------- the passport ---------- */
var INK=['#006565','#8A3A73','#B84A00','#1F4E8C','#7A5B00','#3C6E2F'],SH=['round','rect','oval','hex'],ROT=[-8,6,5,-6,-5,8,7,-7,-9,4,6,-4],PW=700,PH=720;
function pages(){var P=[{id:1}],i;for(i=0;i<D.st.length;i+=6)P.push({L:D.st.slice(i,i+6),o:i});P.push({L:D.fl,o:3,fl:1});return P}
function text(g,t,y,f,c,w,F,sp){var a={x:0,y:y,'font-size':f,'text-anchor':'middle',fill:c,'font-weight':w||400,'font-family':F?'Literata,Georgia,serif':'"Source Sans 3",system-ui,sans-serif'};if(sp)a['letter-spacing']=sp;var e=sv('text',a,t);g.appendChild(e);return e}
function stamp(r,k,x,y,quick){var c=INK[(k*5+Math.floor(k/6)*2)%6],s=SH[(k+Math.floor(k/6))%4],g=sv('g',{'class':'dp-s',tabindex:0,role:'button',transform:'translate('+x+','+y+') rotate('+ROT[k%12]+')'}),q=sv('g',{'class':'dp-k'}),n=title(r),w=n.split(' '),dbl=n.length>12&&w.length>1,a=n,b='';
  if(dbl){var h=Math.ceil(w.length/2);if(w.length===3&&(w[0]+w[1]).length>w[2].length+7)h=1;a=w.slice(0,h).join(' ');b=w.slice(h).join(' ')}
  g.setAttribute('aria-label',n+', '+mon(r.d)+', '+hrs(r.h)+' in half a year');if(!quick)q.style.animationDelay=(k%6*70+(page?150:250))+'ms';
  var P=s==='round'?['circle',{r:106},{r:98}]:s==='rect'?['rect',{x:-128,y:-88,width:256,height:176,rx:12},{x:-120,y:-80,width:240,height:160,rx:7}]:s==='oval'?['ellipse',{rx:138,ry:98},{rx:129,ry:89}]:['path',{d:'M-140 0L-92-94H92L140 0L92 94H-92Z','stroke-linejoin':'round'},{d:'M-129 0L-86-85H86L129 0L86 85H-86Z','stroke-linejoin':'round'}];
  var hit=sv(P[0],P[1]);hit.setAttribute('class','dp-h');q.appendChild(hit);[[P[1],4],[P[2],1.5]].forEach(function(z){var e=sv(P[0],z[0]);e.setAttribute('fill','none');e.setAttribute('stroke',c);e.setAttribute('stroke-width',z[1]);q.appendChild(e)});
  var L=lead(r),big=s==='round'?25:30;if(dbl)big=s==='round'?25:27;
  text(q,(r.re?'BACK ':'')+mon(r.d,1).toUpperCase(),dbl?-46:-38,17,c,700,0,1.5);text(q,a,dbl?-15:0,big,c,600,1);if(b)text(q,b,13,big,c,600,1);text(q,hrs(r.h),dbl?41:33,18,c,600);text(q,L||'of '+num(r.t)+' ever',dbl?63:57,17,c);
  g.appendChild(q);g.addEventListener('click',function(){stampCard(r)});g.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();stampCard(r)}});return g}
function idPage(s){var f=function(t,x,y,z,c,w,F){s.appendChild(sv('text',{x:x,y:y,'font-size':z,fill:c||'#12302f','font-weight':w||400,'font-family':F||'"Source Sans 3",system-ui,sans-serif'},t))},LB='#006565';
  f('MUSIC PASSPORT',50,70,18,LB,700);s.lastChild.setAttribute('letter-spacing',3);
  var g=sv('g',{transform:'translate(150,215)'});g.appendChild(sv('rect',{x:-100,y:-110,width:200,height:220,rx:8,fill:'#DDEBE3'}));g.appendChild(sv('circle',{r:80,fill:'#12302f'}));[68,58,48,38].forEach(function(r){g.appendChild(sv('circle',{r:r,fill:'none',stroke:'#F6F1E7','stroke-opacity':.25}))});g.appendChild(sv('circle',{r:27,fill:'#8A3A73'}));g.appendChild(sv('circle',{r:4,fill:PAPER}));s.appendChild(g);
  [['Holder','Alex'],['Issued',mon(0)],['Hours travelled',num(A.meta.hours)],['Artists heard',num(A.meta.artists)]].forEach(function(r,i){f(r[0],290,125+i*56,16,LB,600);f(r[1],290,150+i*56,25,null,500,'Literata,Georgia,serif')});
  f('Permanent residents',50,388,26,null,600,'Literata,Georgia,serif');f('They never left, whatever I was in love with.',50,414,17,'#4d5f5c');
  D.res.forEach(function(r,i){var y=452+i*36,a=sv('a',{'class':'dp-s',tabindex:0,role:'button'});a.appendChild(sv('rect',{'class':'dp-h',x:42,y:y-24,width:616,height:34,rx:6}));a.appendChild(sv('text',{x:50,y:y,'font-size':21,'font-weight':600,fill:'#12302f','font-family':'"Source Sans 3",system-ui,sans-serif'},stars[r[0]].n));a.appendChild(sv('text',{x:650,y:y,'font-size':18,'text-anchor':'end',fill:LB,'font-family':'"Source Sans 3",system-ui,sans-serif'},r[1]+' of '+D.ny+' years, '+hrs(r[2])));var go=function(){A.one(stars[r[0]])};a.addEventListener('click',go);a.addEventListener('keydown',function(e){if(e.key==='Enter')go()});s.appendChild(a)});
  ['P<MUS<<ALEX<<<<<<<<<<<<<<<<<<<<<<<<<<<<',('H'+A.meta.hours+'<<A'+A.meta.artists+'<<2008<FOREVER<<<<<<<<<<<<<<').slice(0,40)].forEach(function(t,i){s.appendChild(sv('text',{x:50,y:664+i*28,'font-size':20,textLength:600,lengthAdjust:'spacingAndGlyphs',fill:'#12302f','fill-opacity':.65,'font-family':'ui-monospace,Menlo,Consolas,monospace','aria-hidden':'true'},t))})}
function paper(p,side,quick,wd,ht){var s=sv('svg',{viewBox:'0 0 '+PW+' '+PH,width:wd,height:ht}),d=sv('defs',{}),id='dpg'+side,pt=sv('pattern',{id:id,width:60,height:24,patternUnits:'userSpaceOnUse'});pt.appendChild(sv('path',{d:'M0 12q15-14 30 0t30 0M0 20q15-14 30 0t30 0',fill:'none',stroke:'#006565','stroke-opacity':.09}));d.appendChild(pt);
  if(side!=='o'){var lg=sv('linearGradient',{id:id+'f',x1:side==='l'?1:0,x2:side==='l'?0:1});lg.appendChild(sv('stop',{offset:0,'stop-color':'#8a7c5c','stop-opacity':.38}));lg.appendChild(sv('stop',{offset:.09,'stop-color':'#8a7c5c','stop-opacity':0}));d.appendChild(lg)}s.appendChild(d);
  s.appendChild(sv('rect',{width:PW,height:PH,fill:PAPER}));s.appendChild(sv('rect',{width:PW,height:PH,fill:'url(#'+id+')'}));if(side!=='o')s.appendChild(sv('rect',{width:PW,height:PH,fill:'url(#'+id+'f)'}));
  if(!p)return s;if(p.id){idPage(s);return s}
  if(p.fl){s.appendChild(sv('text',{x:350,y:36,'font-size':22,'font-weight':600,'text-anchor':'middle',fill:'#12302f','font-family':'Literata,Georgia,serif'},'Flings: one artist, one half year, then gone'))}
  p.L.forEach(function(r,i){s.appendChild(stamp(r,p.o+i,182+(i%2)*336+(i%3-1)*7,(p.fl?170:126)+Math.floor(i/2)*(p.fl?216:234)+(i%2?9:-9),quick))});return s}
function book(dir,quick){wrap.textContent='';var p=wrap.getBoundingClientRect();W=p.width;H=Math.max(p.height,300);if(!W)return;var P=pages();two=W>=720&&W/H>1.15;var n=two?Math.ceil(P.length/2):P.length;page=Math.max(0,Math.min(n-1,page));
  var w=Math.min((W-24)/(two?2:1),(H-28)*PW/PH),h=w*PH/PW,b=el('div','dp-b'+(two?' two':''));
  (two?[P[page*2],P[page*2+1]]:[P[page]]).forEach(function(q,i){var s=paper(q,two?i?'r':'l':'o',quick,w,h);if(dir&&!still&&(!two||(dir>0?i===1:i===0)))s.setAttribute('class',dir>0?'dp-n':'dp-v');b.appendChild(s)});wrap.appendChild(b);controls(n)}
function turn(d){var o=page,n=two?Math.ceil(pages().length/2):pages().length;page=Math.max(0,Math.min(n-1,page+d));if(page!==o){A.closeCard();book(d)}}
var tx=null;wrap.addEventListener('pointerdown',function(e){tx=[e.clientX,e.clientY]});wrap.addEventListener('pointerup',function(e){if(view==='passport'&&tx&&e.pointerType==='touch'){var dx=e.clientX-tx[0];if(Math.abs(dx)>50&&Math.abs(dx)>Math.abs(e.clientY-tx[1])*1.5)turn(dx<0?1:-1)}tx=null});
root.addEventListener('keydown',function(e){if(view!=='passport'||table)return;var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();e.stopPropagation();turn(d);var f=wrap.querySelector('.dp-s');if(f)f.focus({preventScroll:true})}});
/* ---------- the waves ---------- */
var cv=el('canvas'),cx=cv.getContext('2d'),tip=el('div','tl-tip'),DPR=1,cam=null,full=null,fly=null,raf=0,solo=null,hov=null,V=[],t0=0;cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','Hills over the years, one per sound. Use the arrow keys to move between sounds and Enter to open one, or press As a table.');tip.setAttribute('aria-live','polite');
function smooth(L,r){return L.map(function(_,i){var s=0,w=0;for(var j=-Math.ceil(3*r);j<=3*r;j++)if(L[i+j]!=null){var g=Math.exp(-j*j/2/r/r);s+=L[i+j]*g;w+=g}return s/w})}
var cache={};function curves(){var f=(cam.b-cam.a)/(full.b-full.a),r=Math.round((.55+.95*Math.sqrt(f))*10)/10;if(!cache[r])cache[r]=D.s.map(function(s){return smooth(s.m,r)});return cache[r]}
function shown(k){return solo==null?D.s[k].w||hov===k:solo===k}
function X(i){return 12+(i-cam.a)/(cam.b-cam.a)*(W-24)}
function tangents(v){var n=v.length,t=[0],i,a,b;for(i=1;i<n-1;i++){a=v[i]-v[i-1];b=v[i+1]-v[i];t[i]=a*b<=0?0:2*a*b/(a+b)}t[n-1]=0;return t}
function at(v,x){var i=Math.max(0,Math.min(v.length-2,Math.floor(x))),f=Math.max(0,Math.min(1,x-i));return v[i]+(v[i+1]-v[i])*f*f*(3-2*f)}
function draw(now){raf=0;if(!on||view!=='waves'||table||!W)return;now=now||performance.now();var more=false,u;cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);
  if(fly){u=still?1:Math.min(1,(now-fly.t)/400);var e=1-Math.pow(1-u,3);cam={a:fly.a.a+(fly.b.a-fly.a.a)*e,b:fly.a.b+(fly.b.b-fly.a.b)*e};if(u<1)more=true;else fly=null}
  var g=still?1:Math.min(1,(now-t0)/1200),ph=W<620,C=curves(),top=ph?70:86,base=H-28,mx=0;if(g<1)more=true;
  V=D.s.map(function(s,k){var v=C[k],m=0,i,a=Math.max(0,Math.ceil(cam.a)),b=Math.min(v.length-1,Math.floor(cam.b)),pi=a;for(i=a;i<=b;i++)if(v[i]>m){m=v[i];pi=i}return {k:k,s:s,v:v,m:m,pi:pi,a:a,b:b}}).filter(function(o){return shown(o.k)});V.forEach(function(o){mx=Math.max(mx,o.m)});mx=Math.max(mx,20);V.sort(function(a,b){return b.m-a.m});V.mx=mx;V.top=top;V.base=base;
  function Y(v,i){var d=Math.max(0,Math.min(1,g*1.8-(i-cam.a)/(cam.b-cam.a)*.8));d=1-Math.pow(1-d,3);return base-v/mx*(base-top)*d}
  cx.font='13px "Source Sans 3",system-ui,sans-serif';cx.textBaseline='alphabetic';cx.textAlign='left';var pm=(W-24)/(cam.b-cam.a),last=-99;
  D.mk.forEach(function(k,i){var ja=k.slice(5)==='01',x=X(i);if(x<0||x>W)return;if(ja){cx.fillStyle='rgba(246,241,231,.1)';cx.fillRect(x,top-20,1,base-top+20);if(x-last>40&&x<W-30){cx.fillStyle=PAPER;cx.fillText(k.slice(0,4),x+3,base+19);last=x}}else if(pm>34&&x-last>30&&x<W-24){cx.fillStyle=MINT;cx.fillText(ML[+k.slice(5)-1].slice(0,3),x+3,base+19);last=x}});
  V.forEach(function(o){var v=o.v,t=tangents(v),i,p=new Path2D(),a=Math.max(0,o.a-1),b=Math.min(v.length-1,o.b+1),dim=hov!=null&&hov!==o.k;p.moveTo(X(a),Y(v[a],a));for(i=a;i<b;i++)p.bezierCurveTo(X(i+1/3),Y(v[i]+t[i]/3,i),X(i+2/3),Y(v[i+1]-t[i+1]/3,i+1),X(i+1),Y(v[i+1],i+1));var q=new Path2D(p);q.lineTo(X(b),base);q.lineTo(X(a),base);q.closePath();
    cx.fillStyle='#'+o.s.c;cx.globalAlpha=dim?.12:hov===o.k||solo===o.k?.85:.55;cx.fill(q);cx.globalAlpha=dim?.25:1;cx.strokeStyle='#'+o.s.c;cx.lineWidth=hov===o.k?3:2;cx.stroke(p);cx.globalAlpha=1});
  cx.fillStyle='rgba(246,241,231,.35)';cx.fillRect(0,base,W,1);
  if(g>.75||still){cx.globalAlpha=still?1:Math.min(1,(g-.75)*4);var B=[],L=V.slice();if(hov!=null)L.sort(function(a,b){return (b.k===hov)-(a.k===hov)||b.m-a.m});cx.textAlign='center';
    L.forEach(function(o){if(o.m<mx*(ph?.3:.16)&&o.k!==hov)return;var f=ph?15:18,x0=X(o.pi),y0=base-o.m/mx*(base-top),raw=o.pi;for(var j=Math.max(0,o.pi-3);j<=Math.min(o.s.m.length-1,o.pi+3);j++)if(o.s.m[j]>o.s.m[raw])raw=j;
      cx.font='600 '+f+'px Literata,Georgia,serif';var w=Math.max(cx.measureText(o.s.n).width,96),x=Math.max(w/2+4,Math.min(W-w/2-4,x0)),y=y0-26,n=0,hit=function(){return B.some(function(q){return Math.abs(q[0]-x)<(q[2]+w)/2+6&&Math.abs(q[1]-y)<f+20})};while(hit()&&n++<(ph?14:60)&&y>f)y-=6;if(hit()||y<f)return;B.push([x,y,w]);
      if(y0-y>34){cx.fillStyle='rgba(246,241,231,.55)';cx.fillRect(x0,y+20,1,y0-y-20)}cx.lineJoin='round';cx.lineWidth=4;cx.strokeStyle='rgba(0,78,80,.85)';cx.strokeText(o.s.n,x,y);cx.fillStyle=PAPER;cx.fillText(o.s.n,x,y);cx.font='13px "Source Sans 3",system-ui,sans-serif';cx.strokeText(mon(raw),x,y+15);cx.fillStyle=MINT;cx.fillText(mon(raw),x,y+15)});cx.globalAlpha=1}
  if(more)go()}
function go(){if(!raf&&on)raf=requestAnimationFrame(draw)}
function clamp(c){var w=Math.max(8,Math.min(full.b-full.a,c.b-c.a)),a=Math.max(full.a,Math.min(full.b-w,c.a));return {a:a,b:a+w}}
function zoom(f,x,smoothly){var m=cam.a+(x-12)/(W-24)*(cam.b-cam.a),c=clamp({a:m-(m-cam.a)/f,b:m-(m-cam.a)/f+(cam.b-cam.a)/f});if(smoothly)fly={a:cam,b:c,t:performance.now()};else{fly=null;cam=c}go()}
function hit(x,y){var i=cam.a+(x-12)/(W-24)*(cam.b-cam.a),b=null,by=1e9;V.forEach(function(o){var v=at(o.v,i),q=V.base-v/V.mx*(V.base-V.top);if(y>=q-6&&y<=V.base+4&&v<by&&v>V.mx*.012){by=v;b=o}});return b?[b,Math.max(0,Math.min(D.mk.length-1,Math.round(i)))]:null}
function show(h,x,y){tip.textContent='';if(!h){tip.style.display='none';return}var m=h[0].s.m[h[1]]/10;[h[0].s.n,mon(h[1])+': '+(m>0&&m<1?'under 1 hour':hrs(m))].forEach(function(t,k){tip.appendChild(el(k?'span':'b',null,t))});tip.style.display='block';var a=tip.offsetWidth,b=tip.offsetHeight,yy=y-b-16;if(yy<0)yy=y+20;tip.style.left=Math.max(2,Math.min(W-a-2,x-a/2))+'px';tip.style.top=yy+'px'}
function pt(e){var q=cv.getBoundingClientRect();return [e.clientX-q.left,e.clientY-q.top]}
var P={},moved=0;
cv.addEventListener('pointerdown',function(e){P[e.pointerId]=pt(e);if(Object.keys(P).length===1)moved=0;if(e.pointerType!=='mouse')try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',function(e){var q=pt(e),o=P[e.pointerId],n=Object.keys(P);
  if(o){moved+=Math.abs(q[0]-o[0])+Math.abs(q[1]-o[1]);if(n.length===2){var r=P[n[0]===String(e.pointerId)?n[1]:n[0]];zoom(Math.max(20,Math.abs(q[0]-r[0]))/Math.max(20,Math.abs(o[0]-r[0])),(q[0]+r[0])/2)}else if(moved>6){fly=null;var d=(q[0]-o[0])/(W-24)*(cam.b-cam.a);cam=clamp({a:cam.a-d,b:cam.b-d});hov=null;show();go()}P[e.pointerId]=q;return}
  if(e.pointerType==='touch')return;var h=hit(q[0],q[1]),k=h?h[0].k:null;cv.style.cursor=h?'pointer':cam.b-cam.a<full.b-full.a-1?'grab':'default';if(k!==hov){hov=k;go()}show(h,q[0],q[1])});
function up(e){delete P[e.pointerId]}addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('pointerleave',function(e){if(e.pointerType==='touch')return;hov=null;show();go()});
cv.addEventListener('click',function(e){if(moved>6){moved=0;return}var q=pt(e),h=hit(q[0],q[1]);show();hov=null;if(h)soundCard(h[0].k);else A.closeCard();go()});
cv.addEventListener('wheel',function(e){e.preventDefault();show();hov=null;if(!e.ctrlKey&&Math.abs(e.deltaX)>Math.abs(e.deltaY)){var d=e.deltaX/(W-24)*(cam.b-cam.a);fly=null;cam=clamp({a:cam.a+d,b:cam.b+d});go();return}zoom(Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*(e.ctrlKey?.014:.005)),pt(e)[0])},{passive:false});
var gs=1;cv.addEventListener('gesturestart',function(e){e.preventDefault();gs=1});cv.addEventListener('gesturechange',function(e){e.preventDefault();if(Object.keys(P).length>1)return;zoom(e.scale/gs,pt(e)[0]);gs=e.scale});
cv.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d&&V.length){e.preventDefault();e.stopPropagation();var L=V.slice().sort(function(a,b){return a.pi-b.pi}),i=L.findIndex(function(o){return o.k===hov}),o=L[((i<0&&d<0?0:i)+d+L.length)%L.length];hov=o.k;show([o,o.pi],X(o.pi),V.base-o.m/V.mx*(V.base-V.top));go()}else if(e.key==='Enter'&&hov!=null)soundCard(hov);else if(e.key==='+'||e.key==='=')zoom(1.6,W/2,true);else if(e.key==='-')zoom(1/1.6,W/2,true)});
function size(){var p=wrap.getBoundingClientRect();if(!p.width)return;W=p.width;H=Math.max(p.height,300);cv.style.height=H+'px';DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;go()}
/* ---------- shared ---------- */
function controls(n){bar.textContent='';leg.textContent='';
  if(view==='passport'&&!table){var a=pill('‹ Back',null,function(){turn(-1)}),b=pill('Turn the page ›',null,function(){turn(1)});a.disabled=page===0;b.disabled=page===n-1;bar.appendChild(a);bar.appendChild(b);bar.appendChild(el('span','dp-p',(page+1)+' of '+n))}
  if(view==='waves'&&!table){bar.appendChild(pill('+',null,function(){zoom(1.8,W/2,true)},'Zoom in'));bar.appendChild(pill('−',null,function(){zoom(1/1.8,W/2,true)},'Zoom out'));bar.appendChild(pill('All the years',null,function(){fly={a:cam,b:{a:full.a,b:full.b},t:performance.now()};go()}));
    leg.appendChild(pill('All together',solo==null,function(){solo=null;hov=null;A.closeCard();controls();go()}));D.s.forEach(function(s,k){var b=pill(s.n,solo===k,function(){solo=solo===k?null:k;hov=null;show();A.closeCard();controls();go()}),i=el('i');i.style.cssText='display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:8px;background:#'+s.c;b.insertBefore(i,b.firstChild);leg.appendChild(b)})}
  bar.appendChild(pill('As a table',table,function(){table=!table;A.closeCard();shape()}))}
function shape(){wrap.style.display=table?'none':'';tbl.hidden=!table;if(!table){if(view==='passport')book(0);else{wrap.textContent='';wrap.appendChild(cv);wrap.appendChild(tip);controls();size()}return}
  controls();tbl.textContent='';var T=el('table'),h=el('tr');['Sound','It started','Hours in half a year','Mostly'].forEach(function(t){h.appendChild(el('th',null,t))});T.appendChild(h);D.st.concat(D.fl).forEach(function(r){var tr=el('tr'),td=el('td'),q=el('button','tl-name',title(r));q.addEventListener('click',function(){stampCard(r)});td.appendChild(q);tr.appendChild(td);[mon(r.d)+(r.re?' (back again)':''),num(r.h),lead(r)||'A fling'].forEach(function(v){tr.appendChild(el('td',null,v))});T.appendChild(tr)});tbl.appendChild(T)}
function resized(){if(!on||table)return;var p=wrap.getBoundingClientRect();if(!p.width||Math.abs(p.width-W)<=1&&Math.abs(Math.max(p.height,300)-H)<=1)return;if(view==='passport')book(0,true);else size()}
addEventListener('resize',resized);if(window.ResizeObserver)new ResizeObserver(resized).observe(wrap);
return {el:root,load:function(d){D=d;full={a:0,b:d.mk.length-1};cam={a:0,b:full.b}},
 text:function(v){return !D?'':v==='waves'?'Each hill is one sound, and the peak is when I could not get enough of it. Tap a hill to see who caused it.':'A stamp for every sound I fell for, dated when it started. The hours are for the half year I had it worst. Tap a stamp to see who caused it.'},
 foot:function(v){return v==='waves'?'Hours per month, smoothed a little so the hills are easy to follow. An artist can belong to more than one hill.':'Back: a sound I had loved before. Fling: an artist I played almost only in one half year.'},
 show:function(v){on=true;root.style.display='';var nw=v!==view;view=v;hov=null;tip.style.display='none';if(nw){table=false;page=0;W=0;if(v==='waves'){cam={a:0,b:full.b};fly=null;t0=performance.now()}}shape()},
 hide:function(){if(on&&view==='waves'&&A.leaving())solo=null;on=false;root.style.display='none';tip.style.display='none'}};
};
