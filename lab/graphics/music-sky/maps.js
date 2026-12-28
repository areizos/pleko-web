/* Two views of the timeline section, loaded on first use: "mood" (the stars fly to their speed, mood and sound) and "map" (where artists are from and based).
   Data: maps.json, made by maps.py. m = {star: [beats a minute, acoustic 0-100, mood 0-100]}, p = {star: [from, based]}, c = {code: [name, x, y]}, sh = country outlines. */
window.MusicMaps=function(A){
'use strict';
var el=A.el,stars=A.stars,D=null,TAU=Math.PI*2,PAPER='#F6F1E7',MINT='#BFE3D6',HONEY='#F3DFAC';
var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var root=el('div','mt vw'),bar=el('div','tl-row'),wrap=el('div','vw-in'),cv=el('canvas'),tip=el('div','tl-tip'),leg=el('div','tl-row vw-leg mp-leg'),tbl=el('div','tl-tbl'),cx=cv.getContext('2d');
cv.tabIndex=0;cv.setAttribute('role','img');tip.setAttribute('aria-live','polite');tbl.hidden=true;tbl.tabIndex=0;wrap.appendChild(cv);wrap.appendChild(tip);root.appendChild(bar);root.appendChild(wrap);root.appendChild(tbl);root.appendChild(leg);
var W=0,H=0,DPR=1,view='',on=false,raf=0,cam={x:0,y:0,k:1},home={x:0,y:0,k:1},fly=null,hov=null,items=[],table=false,mode={mood:'speed',map:'from'},S=[],t0=0,C={},R=[],paths=null;
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function mix(a,b,t){return a.map(function(v,i){return Math.round(v+(b[i]-v)*t)})}
var CO=[255,138,76],MI=[243,223,172],AC=[143,211,240];
function sound(ac){return ac<50?mix(CO,MI,ac/50):mix(MI,AC,(ac-50)/50)}
function the(c){return (c.k==='US'||c.k==='NL'?'the ':'')+c.n}
function hrs(v){v=Math.round(v);return v<1?'under 1 hour':v.toLocaleString('en-GB')+(v===1?' hour':' hours')}
function ph(){return W<620}
/* ---------- the sky by mood ---------- */
function ranks(L,f){var o={};L.slice().sort(function(a,b){return f(a)-f(b)}).forEach(function(s,i){o[s.i]=i/Math.max(1,L.length-1)});return o}
function makeStars(){
  S=Object.keys(D.m).map(function(i){var s=stars[i],m=D.m[i];return {i:+i,s:s,b:m[0],ac:m[1],va:m[2],h:s.h,sc:s.c.split(',').map(Number),wait:0}}).sort(function(a,b){return b.h-a.h});
  var rb=ranks(S,function(s){return s.b}),rv=ranks(S,function(s){return s.va}),ra=ranks(S,function(s){return -s.ac}),x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  S.forEach(function(s){x0=Math.min(x0,s.s.x);x1=Math.max(x1,s.s.x);y0=Math.min(y0,s.s.yy);y1=Math.max(y1,s.s.yy)});
  S.forEach(function(s,k){s.to={sky:[(s.s.x-x0)/(x1-x0),(s.s.yy-y0)/(y1-y0)],speed:[rb[s.i],1-rv[s.i]],sound:[ra[s.i],1-rv[s.i]]};s.p=s.to.sky.slice();s.from=s.p;s.c0=s.sc;s.cc=s.sc;s.wait=((k*37)%100)/100*.45})}
function goMode(m,quick){mode.mood=m;S.forEach(function(s){s.from=s.p.slice();s.c0=s.cc.slice()});t0=performance.now()-(quick||still?1e6:0);A.closeCard();controls();A.say();go()}
function pad(){return ph()?{l:22,r:12,t:26,b:30}:{l:44,r:24,t:34,b:36}}
function drawMood(now){
  var t=(now-t0)/1500,busy=t<1.5,g=pad(),w=W-g.l-g.r,h=H-g.t-g.b,m=mode.mood,base=Math.sqrt(w*h)/(ph()?620:1000),Z=Math.pow(cam.k,.45);items=[];
  S.forEach(function(s){var u=ease(Math.max(0,Math.min(1,t-s.wait))),q=s.to[m];s.p=[s.from[0]+(q[0]-s.from[0])*u,s.from[1]+(q[1]-s.from[1])*u];s.cc=mix(s.c0,m==='sky'?s.sc:sound(s.ac),u);
    s.X=g.l+w/2+((s.p[0]-.5)*w-cam.x)*cam.k;s.Y=g.t+h/2+((s.p[1]-.5)*h-cam.y)*cam.k;s.R=(2+Math.sqrt(s.h)*.95)*base*Z});
  cx.save();cx.beginPath();cx.rect(m==='sky'?0:g.l-8,0,W,m==='sky'?H:H-g.b+14);cx.clip();
  for(var i=S.length-1;i>=0;i--){var s=S[i];if(s.X<-40||s.X>W+40||s.Y<-40||s.Y>H+40)continue;var c='rgb('+s.cc+')';cx.fillStyle=c;cx.globalAlpha=.1;cx.beginPath();cx.arc(s.X,s.Y,s.R*2.3,0,TAU);cx.fill();cx.globalAlpha=1;cx.beginPath();cx.arc(s.X,s.Y,s.R,0,TAU);cx.fill();cx.lineWidth=1.2;cx.strokeStyle='#00494b';cx.stroke();if(hov===s){cx.strokeStyle=PAPER;cx.lineWidth=2;cx.beginPath();cx.arc(s.X,s.Y,s.R+4,0,TAU);cx.stroke()}items.push(s)}
  if(!busy||still){var B=[],n=0,max=Math.round((ph()?16:60)*Math.max(1,cam.k*.8));if(hov)label(hov,B,true);for(i=0;i<S.length&&n<max;i++)if(S[i]!==hov&&label(S[i],B))n++}
  cx.restore();
  if(m!=='sky'){cx.globalAlpha=Math.min(1,t);cx.fillStyle=HONEY;cx.font='600 '+(ph()?13:15)+'px "Source Sans 3",system-ui,sans-serif';cx.textBaseline='alphabetic';cx.textAlign='left';var L=m==='speed'?['Slower','Faster']:['Acoustic','Electronic'];cx.fillText(L[0],g.l,H-8);var a=cx.measureText(L[0]).width,b=cx.measureText(L[1]).width;cx.fillText(L[1],W-g.r-b,H-8);cx.fillRect(g.l+a+12,H-13,w-a-b-24,1);
    cx.save();cx.translate(ph()?14:20,H-g.b);cx.rotate(-Math.PI/2);cx.fillText('Sadder',0,0);var d=cx.measureText('Sadder').width,e=cx.measureText('Happier').width;cx.fillText('Happier',h-e,0);cx.fillRect(d+12,-5,h-d-e-24,1);cx.restore();cx.globalAlpha=1}
  return busy}
function label(s,B,force){var f=s.h>220?17:s.h>90?14:13;if(ph())f=Math.min(f,14);cx.font='600 '+f+'px "Source Sans 3",system-ui,sans-serif';var w=cx.measureText(s.s.n).width,x=Math.max(w/2+pad().l,Math.min(W-w/2-4,s.X)),y=s.Y-s.R-5;if(s.X<0||s.X>W||y<f||s.Y>H)return false;var b=[x-w/2-3,y-f,x+w/2+3,y+3];
  if(!force&&B.some(function(q){return q[0]<b[2]&&q[2]>b[0]&&q[1]<b[3]&&q[3]>b[1]}))return false;B.push(b);cx.textAlign='center';cx.textBaseline='alphabetic';cx.lineJoin='round';cx.lineWidth=4;cx.strokeStyle='rgba(0,78,80,.9)';cx.strokeText(s.s.n,x,y);cx.fillStyle=PAPER;cx.fillText(s.s.n,x,y);return true}
/* ---------- the map ---------- */
function makeMap(){C={};R=[];var rt={};paths=D.sh.map(function(d){return new Path2D(d)});
  Object.keys(D.p).forEach(function(i){var s=stars[i],q=D.p[i],a=q[0],b=q[1];[a,b].forEach(function(k){if(!C[k])C[k]={k:k,n:D.c[k][0],x:D.c[k][1],y:D.c[k][2],from:0,based:0,F:[],B:[],V:0}});C[a].from+=s.h;C[a].F.push(s);C[b].based+=s.h;C[b].B.push(s);
    if(a!==b){var z=rt[a+b];if(!z){z=rt[a+b]={a:C[a],b:C[b],h:0,L:[]};R.push(z)}z.h+=s.h;z.L.push(s)}});
  function by(p,q){return q.h-p.h}for(var k in C){C[k].F.sort(by);C[k].B.sort(by)}R.forEach(function(r){r.L.sort(by)});R.sort(by);
  D.tot=Object.keys(D.p).reduce(function(t,i){return t+stars[i].h},0)}
function frame(b){var k=Math.min(W/(b[2]-b[0]),H/(b[3]-b[1]));return {x:(b[0]+b[2])/2,y:(b[1]+b[3])/2,k:k}}
var WORLD=[150,215,935,640],EU=[455,225,592,408];
function scr(x,y){return [(x-cam.x)*cam.k+W/2,(y-cam.y)*cam.k+H/2]}
function colC(k){return k==='GB'?'#8FD3F0':k==='US'?'#FF8A4C':k==='SE'?'#FFC83D':'#F39AC0'}
function drawMap(now){
  var t=still?1:Math.min(1,(now-t0)/900),u=ease(t),m=mode.map,more=t<1,K=cam.k,z=Math.pow(K/home.k,.42);
  cx.save();cx.translate(W/2-cam.x*K,H/2-cam.y*K);cx.scale(K,K);cx.fillStyle='#0E7C79';cx.strokeStyle='#00595B';cx.lineWidth=.8/K;paths.forEach(function(p){cx.fill(p);cx.stroke(p)});cx.restore();
  var L=Object.keys(C).map(function(k){return C[k]}),un=Math.min(W,H*1.5)/(ph()?1000:1150);
  L.forEach(function(c){var q=scr(c.x,c.y),v=c[m];c.V=c.V0+(v-c.V0)*u;c.X=q[0];c.Y=q[1];c.R=Math.max(3.5,Math.sqrt(c.V)*.72*un*z)});
  R.forEach(function(r){var a=r.a,b=r.b,dx=b.X-a.X,dy=b.Y-a.Y,l=Math.hypot(dx,dy),lift=l*(dx<0?.3:.17)+6;r.q=[(a.X+b.X)/2,(a.Y+b.Y)/2-lift];var lit=!hov||hov===a||hov===b||hov===r;cx.strokeStyle='rgba(243,223,172,'+(lit?hov?.95:.5:.12)+')';cx.lineWidth=Math.max(1,Math.min(7,.8+Math.sqrt(r.h)*.2*un*z));cx.lineCap='round';cx.beginPath();cx.moveTo(a.X,a.Y);cx.quadraticCurveTo(r.q[0],r.q[1],b.X,b.Y);cx.stroke();
    if(!still&&lit&&l>40&&(hov||r.h>25)){more=true;var f=((now/6000+(r.L[0].h*7%10)/10)%1),g=1-f,x=g*g*a.X+2*g*f*r.q[0]+f*f*b.X,y=g*g*a.Y+2*g*f*r.q[1]+f*f*b.Y;cx.fillStyle='#FF8A4C';cx.beginPath();cx.arc(x,y,3.2,0,TAU);cx.fill()}});
  L.sort(function(a,b){return b.V-a.V});items=L;
  L.forEach(function(c){cx.globalAlpha=!hov||hov===c||hov.a===c||hov.b===c||hov.L||R.some(function(r){return r.a===hov&&r.b===c||r.b===hov&&r.a===c})?1:.45;cx.beginPath();cx.arc(c.X,c.Y,c.R,0,TAU);if(c.V>.5){cx.fillStyle=colC(c.k);cx.fill()}cx.strokeStyle=PAPER;cx.lineWidth=hov===c?3:1.2;cx.stroke();cx.globalAlpha=1});
  var B=[];L.forEach(function(c){B.push([c.X-c.R*.7,c.Y-c.R*.7,c.X+c.R*.7,c.Y+c.R*.7,c])});
  (hov&&hov.k?[hov]:[]).concat(L).forEach(function(c,i){if(c===hov&&i)return;if(c.X<-20||c.X>W+20||c.Y<-20||c.Y>H+20)return;var pc=Math.round(c.V/D.tot*100),big=c.R>19;
    if(big){cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle='#0b3d3d';cx.font='700 '+Math.min(20,Math.max(13,Math.round(c.R*.6)))+'px "Source Sans 3",system-ui,sans-serif';cx.fillText(pc+'%',c.X,c.Y+1)}
    var f=c.V/D.tot>.03?15:13,y=c.Y+c.R+f+1;cx.font='600 '+f+'px "Source Sans 3",system-ui,sans-serif';var w=cx.measureText(c.n).width,b=[c.X-w/2-2,y-f+2,c.X+w/2+2,y+3];if(c!==hov&&B.some(function(q){return q[4]!==c&&q[0]<b[2]&&q[2]>b[0]&&q[1]<b[3]&&q[3]>b[1]})){y=c.Y-c.R-5;b=[c.X-w/2-2,y-f+2,c.X+w/2+2,y+3];if(B.some(function(q){return q[4]!==c&&q[0]<b[2]&&q[2]>b[0]&&q[1]<b[3]&&q[3]>b[1]}))return}B.push(b.concat([c]));
    cx.textAlign='center';cx.textBaseline='alphabetic';cx.lineJoin='round';cx.lineWidth=4;cx.strokeStyle='rgba(0,78,80,.9)';cx.strokeText(c.n,c.X,y);cx.fillStyle=PAPER;cx.fillText(c.n,c.X,y)});
  return more}
function flip(m){mode.map=m;for(var k in C)C[k].V0=C[k].V;t0=performance.now();A.closeCard();controls();A.say();go()}
function people(b,t,L,note){if(!L.length)return;b.appendChild(el('h3',null,t));var ol=el('ol');L.slice(0,12).forEach(function(s){var li=el('li'),n=el('span','nm'),q=el('button','tl-name',s.n);q.addEventListener('click',function(){A.one(s)});n.appendChild(q);li.appendChild(n);li.appendChild(el('span',null,note?note(s):hrs(s.h)));ol.appendChild(li)});b.appendChild(ol);if(L.length>12)b.appendChild(el('p','it','And '+(L.length-12)+' more.'))}
function country(c){hov=null;tip.style.display='none';A.openCard(function(b){b.appendChild(el('p','g','On the map'));b.appendChild(el('h2',null,c.n));var nu=el('div','nums');[[Math.round(c.from).toLocaleString('en-GB'),'hours by artists from here'],[String(c.F.length),c.F.length===1?'artist':'artists']].forEach(function(q){var d=el('div');d.appendChild(el('b',null,q[0]));d.appendChild(document.createTextNode(q[1]));nu.appendChild(d)});b.appendChild(nu);
  var idx=function(s){return D.p[stars.indexOf(s)]};people(b,'From here',c.F);people(b,'Moved here',c.B.filter(function(s){return idx(s)[0]!==c.k}),function(s){return 'from '+C[idx(s)[0]].n});people(b,'Left for somewhere else',c.F.filter(function(s){return idx(s)[1]!==c.k}),function(s){return 'to '+C[idx(s)[1]].n})})}
/* ---------- shared ---------- */
function draw(now){raf=0;if(!on||!W||table)return;now=now||performance.now();cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);var more=false;
  if(fly){var t=still?1:Math.min(1,(now-fly.t)/700),u=ease(t);cam.k=fly.a.k*Math.pow(fly.b.k/fly.a.k,u);var w=fly.a.k===fly.b.k?u:(1/fly.a.k-1/cam.k)/(1/fly.a.k-1/fly.b.k);cam.x=fly.a.x+(fly.b.x-fly.a.x)*w;cam.y=fly.a.y+(fly.b.y-fly.a.y)*w;if(t<1)more=true;else fly=null}
  if(view==='map'?drawMap(now):drawMood(now))more=true;if(more)go()}
function go(){if(!raf&&on)raf=requestAnimationFrame(draw)}
function flyTo(b){hov=null;tip.style.display='none';fly={a:{x:cam.x,y:cam.y,k:cam.k},b:b,t:performance.now()};go()}
function size(){var p=wrap.getBoundingClientRect(),same=W&&cam.k;W=p.width;H=Math.max(p.height,300);if(!p.width)return;cv.style.height=H+'px';DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;home=view==='map'?frame(WORLD):{x:0,y:0,k:1};if(!same||view==='map')cam={x:home.x,y:home.y,k:home.k};clamp();go()}
function clamp(){var a=home.k,w=view==='map'?500:(W-60)/2,cxx=view==='map'?home.x:0,cy=view==='map'?home.y:0,h=view==='map'?300:(H-60)/2;cam.k=Math.max(a*.8,Math.min(a*(view==='map'?24:10),cam.k));var f=Math.max(0,1-a/cam.k);cam.x=Math.max(cxx-w*f,Math.min(cxx+w*f,cam.x));cam.y=Math.max(cy-h*f,Math.min(cy+h*f,cam.y))}
function zoom(f,x,y){fly=null;var g=view==='map'?[W/2,H/2]:[pad().l+(W-pad().l-pad().r)/2,pad().t+(H-pad().t-pad().b)/2],k=Math.max(home.k*.8,Math.min(home.k*(view==='map'?24:10),cam.k*f));cam.x+=(x-g[0])*(1/cam.k-1/k);cam.y+=(y-g[1])*(1/cam.k-1/k);cam.k=k;clamp();go()}
function pill(t,p,f,l){var b=el('button','pill',t);b.type='button';if(p!=null)b.setAttribute('aria-pressed',p?'true':'false');if(l)b.setAttribute('aria-label',l);b.addEventListener('click',f);return b}
function controls(){bar.textContent='';leg.textContent='';
  if(view==='mood'&&!table)[['speed','Speed and mood'],['sound','Acoustic to electronic'],['sky','Back as on the sky']].forEach(function(k){bar.appendChild(pill(k[1],mode.mood===k[0],function(){goMode(k[0])}))});
  if(view==='map'&&!table){[['from','Where they are from'],['based','Where they are based']].forEach(function(k){bar.appendChild(pill(k[1],mode.map===k[0],function(){flip(k[0])}))});bar.appendChild(pill('Europe close up',null,function(){flyTo(frame(EU))}))}
  if(!table){bar.appendChild(pill('+',null,function(){flyTo({x:cam.x,y:cam.y,k:Math.min(home.k*24,cam.k*1.8)})},'Zoom in'));bar.appendChild(pill('−',null,function(){var k=Math.max(home.k,cam.k/1.8);flyTo(k===home.k?{x:home.x,y:home.y,k:k}:{x:cam.x,y:cam.y,k:k})},'Zoom out'));bar.appendChild(pill(view==='map'?'Whole map':'All of it',null,function(){flyTo({x:home.x,y:home.y,k:home.k})}))}
  bar.appendChild(pill('As a table',table,function(){table=!table;A.closeCard();controls();shape()}));
  if(view==='mood'&&!table&&mode.mood!=='sky')[[AC,'Acoustic'],[MI,'A bit of both'],[CO,'Electronic']].forEach(function(k){var s=el('span','mp-k'),i=el('i');i.style.background='rgb('+k[0]+')';s.appendChild(i);s.appendChild(document.createTextNode(k[1]));leg.appendChild(s)})}
function shape(){wrap.style.display=table?'none':'';tbl.hidden=!table;if(!table){size();return}tbl.textContent='';var T=el('table'),h=el('tr'),rows=view==='mood'?S.map(function(s){return [s.s,Math.round(s.b)+' a minute',words(s)[2],words(s)[3]]}):Object.keys(D.p).map(function(i){return [stars[i],C[D.p[i][0]].n,C[D.p[i][1]].n]}).sort(function(a,b){return b[0].h-a[0].h});
  (view==='mood'?['Artist','Beats','Sound','Mood']:['Artist','From','Based']).forEach(function(t){h.appendChild(el('th',null,t))});T.appendChild(h);rows.forEach(function(r){var tr=el('tr'),td=el('td'),q=el('button','tl-name',r[0].n);q.addEventListener('click',function(){A.one(r[0])});td.appendChild(q);tr.appendChild(td);r.slice(1).forEach(function(v){tr.appendChild(el('td',null,v))});T.appendChild(tr)});tbl.appendChild(T)}
function words(o){if(o.s)return [o.s.n,'About '+Math.round(o.b)+' beats a minute',o.ac>=60?'Mostly acoustic':o.ac>=30?'A bit of both':'Mostly electronic',o.vr<1/3?'On the sad side':o.vr<2/3?'In between':'On the happy side',hrs(o.h)];
  if(o.L)return [o.a.n+' to '+o.b.n,o.L.slice(0,4).map(function(s){return s.n}).join(', ')+(o.L.length>4?' and '+(o.L.length-4)+' more':'')];
  return [o.n,hrs(o.from)+' by artists from here',hrs(o.based)+' by artists based here',o.F.length?'Mostly '+o.F.slice(0,3).map(function(s){return s.n}).join(', '):'']}
function hit(x,y,touch){var b=null,d=1e9;items.forEach(function(o){if(o.X==null)return;var e=Math.hypot(o.X-x,o.Y-y)-o.R;if(e<(touch?14:5)&&e<d){d=e;b=o}});if(b||view!=='map')return b;d=touch?12:7;R.forEach(function(r){for(var i=1;i<40;i++){var f=i/40,g=1-f,e=Math.hypot(g*g*r.a.X+2*g*f*r.q[0]+f*f*r.b.X-x,g*g*r.a.Y+2*g*f*r.q[1]+f*f*r.b.Y-y);if(e<d){d=e;b=r}}});return b}
function show(o,x,y){tip.textContent='';if(!o){tip.style.display='none';return}words(o).filter(Boolean).forEach(function(t,k){tip.appendChild(el(k?'span':'b',null,t))});tip.style.display='block';var a=tip.offsetWidth,b=tip.offsetHeight,yy=y-b-16;if(yy<0)yy=y+22;tip.style.left=Math.max(2,Math.min(W-a-2,x-a/2))+'px';tip.style.top=Math.max(0,Math.min(yy,H-b-2))+'px'}
function press(o,x,y){if(!o){A.closeCard();return}if(o.s)A.one(o.s);else if(o.L){hov=o;show(o,x,y);go()}else country(o)}
function pt(e){var q=cv.getBoundingClientRect();return [e.clientX-q.left,e.clientY-q.top]}
var P={},moved=0;
cv.addEventListener('pointerdown',function(e){P[e.pointerId]=pt(e);if(Object.keys(P).length===1)moved=0;if(e.pointerType!=='mouse')try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',function(e){var q=pt(e),o=P[e.pointerId],n=Object.keys(P);
  if(o){moved+=Math.hypot(q[0]-o[0],q[1]-o[1]);if(n.length===2){var r=P[n[0]===String(e.pointerId)?n[1]:n[0]];zoom(Math.hypot(q[0]-r[0],q[1]-r[1])/Math.max(20,Math.hypot(o[0]-r[0],o[1]-r[1])),(q[0]+r[0])/2,(q[1]+r[1])/2)}else if(moved>6){fly=null;cam.x-=(q[0]-o[0])/cam.k;cam.y-=(q[1]-o[1])/cam.k;clamp();hov=null;tip.style.display='none';go()}P[e.pointerId]=q;return}
  if(e.pointerType==='touch')return;var h=hit(q[0],q[1]);cv.style.cursor=h?'pointer':cam.k>home.k*1.02?'grab':'default';if(h!==hov){hov=h;go()}show(h,q[0],q[1])});
function up(e){delete P[e.pointerId]}addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('pointerleave',function(e){if(e.pointerType==='touch')return;hov=null;tip.style.display='none';go()});
cv.addEventListener('click',function(e){if(moved>6){moved=0;return}var q=pt(e);hov=null;tip.style.display='none';press(hit(q[0],q[1],e.pointerType==='touch'),q[0],q[1]);go()});
cv.addEventListener('wheel',function(e){e.preventDefault();hov=null;tip.style.display='none';var q=pt(e);zoom(Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*(e.ctrlKey?.014:.005)),q[0],q[1])},{passive:false});
var gs=1;cv.addEventListener('gesturestart',function(e){e.preventDefault();gs=1});cv.addEventListener('gesturechange',function(e){e.preventDefault();if(Object.keys(P).length>1)return;var q=pt(e);zoom(e.scale/gs,q[0],q[1]);gs=e.scale});
cv.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0;
  if(d){e.preventDefault();e.stopPropagation();var L=view==='map'?items:S;hov=L[((L.indexOf(hov)<0&&d<0?0:L.indexOf(hov))+d+L.length)%L.length];show(hov,hov.X,hov.Y);go()}
  else if(e.key==='Enter'&&hov)press(hov,hov.X,hov.Y);else if(e.key==='+'||e.key==='=')zoom(1.5,W/2,H/2);else if(e.key==='-')zoom(1/1.5,W/2,H/2)});
addEventListener('resize',function(){if(on&&!table){W=0;size()}});
if(window.ResizeObserver)new ResizeObserver(function(){if(!on||table)return;var p=wrap.getBoundingClientRect();if(p.width&&(Math.abs(p.width-W)>1||Math.abs(Math.max(p.height,300)-H)>1))size()}).observe(wrap);
return {el:root,load:function(d){D=d;makeStars();var r=ranks(S,function(s){return s.va});S.forEach(function(s){s.vr=r[s.i]});makeMap()},
 text:function(v){if(!D)return '';if(v==='map'){var L=Object.keys(C).map(function(k){return C[k]}),m=mode.map;L.sort(function(a,b){return b[m]-a[m]});return (m==='from'?'Bigger circle: more hours by artists from that country. ':'Now sized by where artists built their career. ')+'In front: '+the(L[0])+' with '+Math.round(L[0][m]/D.tot*100)+'%, then '+the(L[1])+' with '+Math.round(L[1][m]/D.tot*100)+'%. The lines are artists who moved. Tap a country to see who.'}
  return mode.mood==='sky'?'This is how the stars sit on the sky, by genre. Pick another order and watch them fly.':mode.mood==='speed'?'The same stars in a new order. Slow songs on the left, fast ones on the right. Sad at the bottom, happy at the top.':'The same stars again. Guitars and pianos on the left, machines on the right. Sad at the bottom, happy at the top.'},
 foot:function(v){return v==='map'?'From: where the artist was born or grew up, or where the band started. Based: where they built their career. '+Object.keys(D.p).length+' artists.':S.length+' artists. Everybody is spread out evenly, so the order is right but the gaps are not. Speed, mood and sound are measured by software from the songs I play most.'},
 show:function(v){on=true;root.style.display='';var nw=v!==view;view=v;hov=null;tip.style.display='none';fly=null;if(nw){table=false;W=0;mode[v]=v==='map'?'from':'speed'}cv.style.touchAction='none';cv.setAttribute('aria-label',v==='map'?'Map of the countries my artists are from. Use the arrow keys to move between countries and Enter to open one, or press As a table.':'My artists ordered by speed, mood and sound. Use the arrow keys to move between artists and Enter to open one, or press As a table.');controls();shape();
   if(nw&&v==='mood'){S.forEach(function(s){s.p=s.to.sky.slice();s.from=s.p;s.cc=s.sc;s.c0=s.sc});t0=performance.now()+(still?-1e6:700);go()}if(nw&&v==='map'){for(var k in C)C[k].V0=0;t0=performance.now();go()}},
 hide:function(){on=false;root.style.display='none';tip.style.display='none'}};
};
