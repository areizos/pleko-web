/* The pleko jukebox: a fifties jukebox with one record inside. Tap a slice and it opens: group, genre, subgenre, style, artist, song.
   Loaded on first use by timeline.js. Data: shop.json (names only). Songs and colours come from the sky's own data. */
window.MusicJukebox=function(A){
'use strict';
var el=A.el,S=A.stars,D=null,on=false,TAU=Math.PI*2,still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var PAL=[['#FF7A3C','#FFB07C','#E5583A','#FFCDA0','#C94A33'],['#FF8DB8','#FFBAD3','#DE6399','#FFD6E5','#C2528A'],['#F2B93B','#F8DC8E','#D9981F','#FBEBBE','#BC8424'],['#8FB2F7','#B8CEFB','#6F95E8','#D5E1FD','#5F80D2']];
var SANS='"Source Sans 3",system-ui,sans-serif',SERIF='Literata,Georgia,serif';
var root=el('div','jb'),bar=el('div','jb-bar'),trail=el('nav','jb-tr'),desc=el('p','jb-d'),st=el('div','jb-st'),cab=el('div','jb-cab'),cv=el('canvas','jb-cv'),panel=el('div','jb-pn'),keys=el('div','jb-ky'),pl=el('div','jb-pl'),cx=cv.getContext('2d');
var tree=null,cur=null,hov=null,W=0,H=0,DPR=1,g={},disc=null,rot=0,anim=null,spin=0,playing=false,raf=0,last=0;
function btn(c,t,f){var b=el('button',c,t);b.type='button';b.addEventListener('click',f);return b}
function lum(c){var q=c[0]==='#'?[1,3,5].map(function(i){return parseInt(c.substr(i,2),16)}):c.match(/\d+/g).map(Number);return q[0]*.299+q[1]*.587+q[2]*.114}
function ink(c){return lum(c)>118?'#062E2E':'#fff'}
function some(L,n){return L.slice(0,n).join(', ')+(L.length>n?' and '+(L.length-n)+' more':'')}

/* one shape for every level: {n name, d words, k children, up, c colour, w weight, s star, song} */
function grow(){
  function artist(i,up){var s=S[i],a={n:s.n,s:s,up:up,c:'rgb('+s.c+')',w:1,kind:'artist',k:[]};a.k=(s.tr||[]).map(function(t,j){return {n:t[0],id:t[1],up:a,c:PAL[up.gi][j%5],w:1,kind:'song',k:[]}});return a}
  function leaf(o,L){o.k=L.map(function(i){return artist(i,o)});o.w=L.reduce(function(z,i){return z+S[i].h},0)}
  function kids(o){o.w=o.k.reduce(function(z,q){return z+q.w},0)}
  tree={n:'Everything',d:'Every artist here fits in one of four corners. Pick one.',up:null,c:'#F6F1E7',lv:0,kind:'all',gi:0};
  tree.k=D.tree.map(function(f,i){var F={n:f[0],d:f[1],up:tree,c:PAL[i][0],lv:1,gi:i,kind:'group'};
    F.k=f[2].map(function(q,j){var G={n:q[0],d:q[1],up:F,c:PAL[i][(j+1)%5],lv:2,gi:i,kind:'genre'};
      G.k=q[2].map(function(s,z){var B={n:s[0],d:s[1],up:G,c:PAL[i][z%5],lv:3,gi:i,kind:'sub'};
        if(s[3]&&s[3].length){B.k=s[3].map(function(y,x){var Y={n:y[0],up:B,c:PAL[i][(x+1)%5],lv:4,gi:i,kind:'style'};leaf(Y,y[1]);Y.d=y[1].length+(y[1].length===1?' artist':' artists')+' in this corner of '+B.n+'.';return Y});kids(B)}else leaf(B,s[2]);return B});kids(G);return G});kids(F);return F});kids(tree);
  /* where every slice sits on the record */
  (function lay(o,a,b){o.a0=a;o.a1=b;if(o.lv<4&&o.k[0]&&o.k[0].lv){var x=a;o.k.forEach(function(q){var w=(b-a)*q.w/o.w;lay(q,x,x+w);x+=w})}})(tree,-Math.PI*.75,-Math.PI*.75+TAU);
  cur=tree}
function what(o){ /* what a slice splits into, in words */
  if(o.kind==='song')return '';if(o.kind==='artist')return o.k.length?'♪ '+o.k[0].n:'';return o.k.map(function(q){return q.n}).join(', ')}
function place(){var o=cur;while(!o.lv&&o.up)o=o.up;return o}

/* ---------- the cabinet ---------- */
function svg(n,a,p,t){var e=document.createElementNS('http://www.w3.org/2000/svg',n);for(var k in a)e.setAttribute(k,a[k]);if(t)e.textContent=t;if(p)p.appendChild(e);return e}
function grad(d,id,x2,y2,L){var q=svg('linearGradient',{id:id,x1:0,y1:0,x2:x2,y2:y2},d);L.forEach(function(s){svg('stop',{offset:s[0],'stop-color':s[1],'stop-opacity':s[2]==null?1:s[2]},q)})}
function cabinet(){
  var v=svg('svg',{viewBox:'0 0 400 600','aria-hidden':'true'},cab),d=svg('defs',{},v);
  grad(d,'jbw',1,0,[[0,'#3a140a'],[.12,'#8a3b1c'],[.5,'#6b2a14'],[.88,'#8a3b1c'],[1,'#3a140a']]);
  grad(d,'jbc',0,1,[[0,'#fdfefe'],[.35,'#9fb0b0'],[.5,'#f4f8f8'],[.75,'#7d8f90'],[1,'#dfe7e7']]);
  grad(d,'jbt',0,1,[[0,'#ffd34d'],[.22,'#ff8a2b'],[.45,'#f2382f'],[.68,'#e0318a'],[.85,'#7a4fd9'],[1,'#17a398']]);
  grad(d,'jbg',0,1,[[0,'#ffb52e'],[.5,'#ff8a1f'],[1,'#e8541a']]);
  var rg=svg('radialGradient',{id:'jbi',cx:.5,cy:.55,r:.6},d);[[0,'#7a4a1a'],[.6,'#3b1c10'],[1,'#160a08']].forEach(function(q){svg('stop',{offset:q[0],'stop-color':q[1]},rg)});
  var f=svg('filter',{id:'jbb',x:'-30%',y:'-30%',width:'160%',height:'160%'},d);svg('feGaussianBlur',{stdDeviation:11},f);
  function arch(r,b){return 'M'+(200-r)+' '+b+'V200A'+r+' '+r+' 0 0 1 '+(200+r)+' 200V'+b}
  svg('path',{d:arch(181,575),fill:'none',stroke:'url(#jbt)','stroke-width':24,filter:'url(#jbb)','class':'jb-glow'},v);
  svg('path',{d:arch(196,592)+'Z',fill:'url(#jbw)',stroke:'#240b05','stroke-width':2},v);
  svg('path',{d:arch(181,560),fill:'none',stroke:'#2a0d06','stroke-width':27},v);
  svg('path',{d:arch(181,560),fill:'none',stroke:'url(#jbt)','stroke-width':22,'class':'jb-tube'},v);
  svg('path',{d:arch(186,560),fill:'none',stroke:'#fff','stroke-width':3.5,opacity:.5},v);
  [-1,1].forEach(function(s){[250,340,430,520].forEach(function(y){svg('rect',{x:200+s*181-14,y:y,width:28,height:7,rx:2,fill:'url(#jbc)'},v)})});
  svg('path',{d:'M184 6h32l7 28h-46z',fill:'url(#jbc)',stroke:'#5f6f70'},v);svg('circle',{cx:200,cy:20,r:6,fill:'#cc5500'},v);
  svg('path',{d:arch(158,548),fill:'none',stroke:'url(#jbc)','stroke-width':19},v);
  svg('path',{d:arch(158,545),fill:'none',stroke:'#7a3a08','stroke-width':14},v);svg('path',{d:arch(158,545),fill:'none',stroke:'url(#jbg)','stroke-width':11,'class':'jb-tube'},v);
  /* bubbles: up each side and over the top */
  if(!still)[['M42 545V200A158 158 0 0 1 192 42.2',0],['M358 545V200A158 158 0 0 0 208 42.2',1]].forEach(function(p){for(var i=0;i<15;i++){var c=svg('circle',{r:[2.8,4,2.2,4.6,3.2][(i*3+p[1])%5],fill:'rgba(255,250,225,.95)',stroke:'rgba(180,80,10,.5)','stroke-width':.8},v),m=svg('animateMotion',{path:p[0],dur:(i%3?12:6)+'s',begin:'-'+((i*2.37+p[1]*1.1)%12).toFixed(2)+'s',repeatCount:'indefinite'},c)}});
  svg('path',{d:arch(158,545),fill:'none',stroke:'#fff','stroke-width':2.2,opacity:.4,transform:'translate(-2.6 0)'},v);
  svg('path',{d:'M54 346V200A146 146 0 0 1 346 200V346Z',fill:'url(#jbi)',stroke:'url(#jbc)','stroke-width':4},v);
  svg('rect',{x:50,y:344,width:300,height:36,rx:5,fill:'url(#jbc)'},v);svg('rect',{x:54,y:347,width:292,height:30,rx:3,fill:'#F6F1E7'},v);
  [72,328].forEach(function(x){svg('path',{d:'M'+x+' 353l2.4 5.6 6 .5-4.6 4 1.4 6-5.2-3.2-5.2 3.2 1.4-6-4.6-4 6-.5z',fill:'#D9A21B'},v)});
  svg('rect',{x:54,y:382,width:292,height:167,rx:4,fill:'#0c3f40',stroke:'url(#jbc)','stroke-width':3},v);
  svg('rect',{x:10,y:552,width:380,height:44,rx:6,fill:'url(#jbc)',stroke:'#5f6f70'},v)}
cabinet();

/* ---------- the record and the fan (canvas) ---------- */
var RR=[.27,.58,.78,.9,1];
function sect(c,x,y,r0,r1,a0,a1){c.beginPath();c.arc(x,y,r1,a0,a1);c.arc(x,y,r0,a1,a0,true);c.closePath()}
function press(){ /* the record, drawn once */
  var R=g.R,n=Math.ceil((R+6)*2*DPR),c=el('canvas'),x=c.getContext('2d');c.width=c.height=n;x.scale(DPR,DPR);x.translate(R+6,R+6);
  x.fillStyle='#101214';x.beginPath();x.arc(0,0,R+4,0,TAU);x.fill();
  (function dr(o){if(o.lv){x.fillStyle=o.c;sect(x,0,0,RR[o.lv-1]*R,RR[o.k[0].lv?o.lv:4]*R,o.a0,o.a1);x.fill();x.strokeStyle='#101214';x.lineWidth=[0,2.4,1.8,1.2,.8][o.lv];x.stroke()}o.k.forEach(function(q){if(q.lv)dr(q)})})(tree);
  for(var r=RR[0]*R+2,i=0;r<R;r+=2.8,i++){x.strokeStyle='rgba(11,13,14,'+(i%5<3?.4:.22)+')';x.lineWidth=i%5<3?1.1:.6;x.beginPath();x.arc(0,0,r,0,TAU);x.stroke()}
  x.fillStyle='#F6F1E7';x.beginPath();x.arc(0,0,RR[0]*R-2,0,TAU);x.fill();disc=c}
function ease(t){return t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}
function fit(t,w,s,f,min){do{cx.font=f+s+'px '+(f.indexOf('L')===0?SERIF:SANS)}while(cx.measureText(t).width>w&&(s-=1)>=min);return s}
function font(w,s,serif){cx.font=w+' '+s+'px '+(serif?SERIF:SANS)}
function size1(t,w,max,min,wt,serif){var s=max;font(wt,s,serif);while(cx.measureText(t).width>w&&s>min){s--;font(wt,s,serif)}return s}
function cut(t,w){if(cx.measureText(t).width<=w)return t;while(t.length>2&&cx.measureText(t+'…').width>w)t=t.slice(0,-1);return t.trim()+'…'}
function twoLines(t){var m=t.split(' '),b=null,i;for(i=1;i<m.length;i++){var a=m.slice(0,i).join(' '),c=m.slice(i).join(' '),d=Math.max(a.length,c.length);if(!b||d<b[2])b=[a,c,d]}return b?[b[0],b[1]]:[t]}
function slices(o,A0,A1){var L=o.k,f=L.map(function(q){return q.lv?Math.sqrt(q.w):1}),m=Math.max.apply(null,f.concat(.001)),z;f=f.map(function(v){return Math.max(v,m*.45)});z=f.reduce(function(a,b){return a+b},0);var a=A0;return L.map(function(q,i){var w=(A1-A0)*f[i]/z,r=[q,a,a+w];a+=w;return r})}
function fanAngles(o){var n=o.k.length;return Math.min(g.A,n<3?g.A*.7:g.A)}
function fan(o,A0,A1,al,full){
  var x=g.fx,y=g.fy,r0=g.r0,r1=g.r1,r2=g.r2;if(!o.k.length&&o.kind!=='artist')return;
  cx.globalAlpha=al;sect(cx,x,y,r0-5,r2+5,A0-.01,A1+.01);cx.fillStyle='#101214';cx.fill();
  sect(cx,x,y,r0,r1-3,A0,A1);cx.fillStyle=o.c;cx.fill();
  var L=slices(o,A0,A1);if(full)g.sl=L;
  L.forEach(function(q){sect(cx,x,y,r1+3,r2,q[1]+.004,q[2]-.004);cx.fillStyle=q[0].c;cx.fill();if(hov===q[0]){cx.fillStyle='rgba(255,255,255,.28)';cx.fill()}});
  cx.save();sect(cx,x,y,r0,r2,A0,A1);cx.clip();cx.strokeStyle='rgba(11,13,14,.2)';for(var r=r0+4,i=0;r<r2;r+=5,i++){cx.lineWidth=i%4?1.2:1.9;cx.beginPath();cx.arc(x,y,r,A0,A1);cx.stroke()}
  var sh=cx.createLinearGradient(x+r0,y-r2*.35,x+r2,y+r2*.2);sh.addColorStop(.35,'rgba(255,255,255,0)');sh.addColorStop(.5,'rgba(255,255,255,.26)');sh.addColorStop(.65,'rgba(255,255,255,0)');cx.fillStyle=sh;cx.fillRect(x,y-r2,r2+9,r2*2);cx.restore();
  if(!full){cx.globalAlpha=1;return}
  cx.textBaseline='middle';cx.textAlign='center';
  var bw=r1-r0-20,T=[o.n],s=size1(o.n,bw,36,12,400,true);if(s<24&&o.n.indexOf(' ')>0){T=twoLines(o.n);s=Math.min(size1(T[0],bw,30,12,400,true),size1(T[1],bw,30,12,400,true));font(400,s,true)}
  var up=o.up?12:0;cx.fillStyle=ink(o.c);T.forEach(function(t,j){cx.fillText(t,x+(r0+r1)/2,y+(j-(T.length-1)/2)*s*1.1-up)});if(o.up){font(600,14);cx.fillText('‹ back',x+(r0+r1)/2,y+T.length*s*.55+4)}
  L.forEach(function(q){var o1=q[0],m=(q[1]+q[2])/2,h=(q[2]-q[1])*(r1+r2)/2,lw=r2-r1-28;cx.save();cx.translate(x,y);cx.rotate(m);
    var t=(o1.kind==='song'?'▶ ':'')+o1.n,s2=size1(t,lw,Math.min(24,h*.72),12,600);cx.fillStyle=ink(o1.c);cx.textAlign='center';cx.fillText(cut(t,lw),(r1+r2)/2,1);cx.restore();
    /* on the rim: what comes next */
    var K=o1.k,n=Math.min(K.length,Math.max(1,Math.floor((q[2]-q[1])*(r2+14)/19)));cx.textAlign='left';
    for(var j=0;j<n;j++){var a=q[1]+(q[2]-q[1])*(j+.5)/n,c=K[j];cx.save();cx.translate(x,y);cx.rotate(a);
      if(c.kind==='artist'){cx.fillStyle=c.c;cx.beginPath();cx.arc(r2+16,0,6,0,TAU);cx.fill();cx.fillStyle='#101214';cx.beginPath();cx.arc(r2+16,0,1.7,0,TAU);cx.fill()}else if(c.kind!=='song'){cx.fillStyle=c.c;cx.fillRect(r2+9,-5,13,10)}
      font(c.lv?600:400,15);cx.fillStyle='#F6F1E7';var rm=n<K.length&&j===n-1?' +'+(K.length-n):'';cx.fillText(cut((c.kind==='song'?'♪ ':'')+c.n,g.rim-(rm?28:0))+rm,r2+(c.kind==='song'?11:28),1);cx.restore()}});
  cx.globalAlpha=1}
function paint(){
  if(!tree||!W)return;var now=performance.now(),t=1,e=1,cxx=g.cx,cy=g.cy,R=g.R;
  if(anim){t=Math.min(1,(now-anim.t)/anim.ms);e=ease(t);rot=anim.r0+(anim.r1-anim.r0)*e}
  cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);
  var p=place();
  /* light from the slice under the needle to the fan */
  if(g.wide&&p.lv&&cur.k.length){var ha=(p.a1-p.a0)/2,q=Math.min(ha,.9),A=fanAngles(cur);cx.globalAlpha=.16*e;cx.fillStyle='#ffe9b8';cx.beginPath();cx.moveTo(cxx+Math.cos(q)*R,cy-Math.sin(q)*R);cx.lineTo(g.fx+Math.cos(A)*g.r0,g.fy-Math.sin(A)*g.r0);cx.lineTo(g.fx+Math.cos(A)*g.r0,g.fy+Math.sin(A)*g.r0);cx.lineTo(cxx+Math.cos(q)*R,cy+Math.sin(q)*R);cx.fill();cx.globalAlpha=1}
  cx.save();cx.translate(cxx,cy);cx.rotate(rot);cx.drawImage(disc,-R-6,-R-6,(R+6)*2,(R+6)*2);cx.restore();
  if(cx.createConicGradient)[0,Math.PI].forEach(function(q){var h=cx.createConicGradient(q+.6+spin,cxx,cy);h.addColorStop(0,'rgba(255,255,255,0)');h.addColorStop(.05,'rgba(255,255,255,.3)');h.addColorStop(.1,'rgba(255,255,255,0)');h.addColorStop(1,'rgba(255,255,255,0)');cx.fillStyle=h;sect(cx,cxx,cy,R*RR[0],R+4,0,TAU);cx.fill()});
  var h=hov&&hov.lv?hov:null;[h,p.lv?p:null].forEach(function(o,i){if(!o||(i===0&&o===p))return;sect(cx,cxx,cy,RR[o.lv-1]*R,R+1,o.a0+rot,o.a1+rot);cx.strokeStyle=i?'#fff':'rgba(255,255,255,.7)';cx.lineWidth=i?3:2;cx.stroke()});
  cx.textAlign='center';cx.textBaseline='middle';
  tree.k.forEach(function(f){[f].forEach(function(o){var rm=(RR[o.lv-1]+RR[o.lv])/2*R,m=(o.a0+o.a1)/2+rot,sp=(o.a1-o.a0)*rm;font(600,12);var L=o.n.length>9?twoLines(o.n):[o.n];if(o.lv===2&&(sp<34||cx.measureText(L[0]).width>Math.max(sp*1.05,R*.2)))return;cx.fillStyle=ink(o.c);if(o.n.indexOf(',')>0)L=['Soul, jazz','and Latin'];L.forEach(function(q,j){cx.fillText(q,cxx+Math.cos(m)*rm,cy+Math.sin(m)*rm+(j-(L.length-1)/2)*13)})})});
  font(500,14,true);cx.fillStyle='#101214';cx.fillText('All',cxx,cy-R*.13);font(600,12);cx.fillStyle='#B34A00';cx.fillText('side A',cxx,cy+R*.14);cx.fillStyle='#101214';cx.beginPath();cx.arc(cxx,cy,4,0,TAU);cx.fill();
  /* the arm */
  var tr=p.lv?(RR[p.lv-1]+RR[p.k[0].lv?p.lv:4])/2*R:R*1.0,ta=p.lv?0:.62,nx=cxx+Math.cos(ta)*tr,ny=cy+Math.sin(ta)*tr,px=cxx+R*.93,py=cy+R*.93;cx.strokeStyle='rgba(0,0,0,.35)';cx.lineCap='round';cx.lineJoin='round';
  [[3,'rgba(0,0,0,.35)',7],[0,'#dfe5e4',5]].forEach(function(z){cx.strokeStyle=z[1];cx.lineWidth=z[2];cx.beginPath();cx.moveTo(px+z[0],py+z[0]);cx.lineTo(cxx+R*.97+z[0],ny+(py-ny)*.4+z[0]);cx.lineTo(nx+z[0],ny+z[0]);cx.stroke()});cx.fillStyle='#8b9593';cx.beginPath();cx.arc(px,py,9,0,TAU);cx.fill();cx.fillStyle='#cc5500';cx.beginPath();cx.arc(nx,ny,4.5,0,TAU);cx.fill();
  if(g.wide){var F=fanAngles(cur);if(anim&&t<1){var a0=anim.a0+(-F-anim.a0)*e,a1=anim.a1+(F-anim.a1)*e;fan(cur,a0,a1,Math.min(1,.35+e),false)}else fan(cur,-F,F,1,true)}
  if(anim&&t>=1){anim=null}
}
function loop(now){raf=0;if(!on)return;var dt=Math.min(50,now-last);last=now;if(playing&&!still)spin=(spin+dt/1800*TAU)%TAU;paint();if(anim||(playing&&!still))raf=requestAnimationFrame(loop)}
function tick(){if(!raf){last=performance.now();raf=requestAnimationFrame(loop)}}
function size(){
  if(!on||!tree)return;var r=st.getBoundingClientRect();W=r.width;g.wide=W>=760;root.classList.toggle('jb-one',!g.wide);r=st.getBoundingClientRect();
  var ah=r.height,cw=g.wide?Math.min(W*.4,ah/1.5,460):Math.min(W,420);cab.style.width=cw+'px';cab.style.height=cw*1.5+'px';st.style.minHeight=g.wide?'':cw*1.5+'px';H=g.wide?ah:cw*1.5;
  var k=cw/400,L=g.wide?0:(W-cw)/2;cab.style.left=L+'px';cab.style.setProperty('--k',k);g.R=138*k;g.cx=L+200*k;g.cy=200*k;
  if(g.wide){var F=W-cw,ph=pl.firstChild?170:0;g.fh=ah-ph;g.fx=cw-84;g.r0=112;g.r1=g.r0+Math.max(110,F*.19);g.rim=Math.min(210,F*.27);g.r2=g.fx+0<W?W-g.fx-g.rim-34:0;g.A=Math.min(.66,Math.asin(Math.min(1,(g.fh/2-14)/(g.r2+16))));g.fy=g.fh/2}
  DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;cv.style.height=H+'px';press();paint()}

/* ---------- moving about ---------- */
function crumbs(){trail.textContent='';var L=[],o=cur;while(o){L.unshift(o);o=o.up}L.forEach(function(q,i){if(i)trail.appendChild(document.createTextNode('›'));if(q===cur){var b=el('b',null,q.n);b.setAttribute('aria-current','true');trail.appendChild(b)}else trail.appendChild(btn('',q.n,function(){go(q)}))});
  desc.textContent=cur.kind==='artist'?(cur.k.length?'Pick a song.':'No songs to play here yet.')+(cur.s.f?' With me since '+(cur.s.y&&cur.s.y[2008]?'the iTunes years':cur.s.f)+'.':''):cur.d+(cur.up&&cur.k[0].lv?' It splits into '+cur.k.length+'.':'')}
function strips(){panel.textContent='';var L=cur.k,two=L.length>5;panel.className='jb-pn'+(two?' two':L.length===5?' five':'');
  L.forEach(function(q,i){var b=btn('jb-s','',function(){tap(q)}),w=what(q);b.appendChild(el('i',null,String.fromCharCode(65+i)));var t=el('span');t.appendChild(el('b',null,(q.kind==='song'?'▶ ':'')+q.n));if(w&&!two)t.appendChild(el('small',null,w));b.appendChild(t);b.style.setProperty('--c',q.c);b.setAttribute('aria-label',q.kind==='song'?'Play '+q.n:q.n+(w&&q.kind!=='artist'?', splits into '+w:''));
    b.addEventListener('pointerenter',function(){light(q)});b.addEventListener('pointerleave',function(){light(null)});b.addEventListener('focus',function(){light(q)});panel.appendChild(b)});
  if(cur.kind==='artist'){var s=cur.s;[['See the star',function(){A.star(s)}],['When I listened',function(){A.one(s)}]].forEach(function(q){panel.appendChild(btn('jb-s jb-x',q[0],q[1]))})}
  kb.disabled=!cur.up}
function light(o){if(hov!==o){hov=o;if(!anim)paint()}}
function hush(){playing=false;root.classList.remove('jb-on');if(pl.firstChild){pl.textContent='';A.quiet()}}
function go(o){
  if(o===cur)return;var from=cur,ix=(g.sl||[]).filter(function(q){return q[0]===o})[0],F;hush();cur=o;hov=null;crumbs();strips();A.say();size();F=g.wide?fanAngles(cur):0;
  var p=place(),r1=p.lv?-(p.a0+p.a1)/2:0,turn=TAU;r1+=Math.round((rot-r1)/TAU)*TAU;if(o.lv||!o.up)r1+=(r1<rot?1:0)*TAU;if(p.lv&&Math.abs(r1-rot)<.01)turn=0;
  if(!still)anim={t:performance.now(),ms:turn?950:600,r0:rot,r1:r1,a0:ix?ix[1]:from.up&&o.kind!=='artist'?-F*.2:-F*.2,a1:ix?ix[2]:F*.2};else rot=r1;
  if(document.activeElement===document.body||root.contains(document.activeElement))panel.focus({preventScroll:true});tick()}
function tap(q){if(q.kind!=='song'){go(q);return}
  A.embed(pl,'spotify:track:'+q.id,q.n,152,function(p){playing=p;root.classList.toggle('jb-on',p);tick()});if(pl.firstChild)size()}
function surprise(){var L=[];(function w(o){o.k.forEach(function(q){if(q.kind==='artist'){if(q.k.length)L.push(q)}else w(q)})})(tree);go(L[Math.floor(Math.random()*L.length)])}
function hit(e){var b=cv.getBoundingClientRect(),x=e.clientX-b.left,y=e.clientY-b.top,dx=x-g.cx,dy=y-g.cy,r=Math.hypot(dx,dy)/g.R,a,o;
  if(r<=1.03){if(r<RR[0])return tree;a=Math.atan2(dy,dx)-rot;o=tree;while(true){var n=o.k.filter(function(q){if(!q.lv)return false;var m=((a-q.a0)%TAU+TAU)%TAU;return m<q.a1-q.a0})[0];if(!n)return o;o=n;if(r<RR[o.lv])return o}}
  if(!g.wide||!g.sl||anim)return null;dx=x-g.fx;dy=y-g.fy;r=Math.hypot(dx,dy);a=Math.atan2(dy,dx);if(r<g.r0||r>g.r2+g.rim+30)return null;var F=fanAngles(cur);if(Math.abs(a)>F)return null;if(r<g.r1)return cur.up;var z=g.sl.filter(function(q){return a>=q[1]&&a<=q[2]})[0];return z?z[0]:null}
cv.addEventListener('pointermove',function(e){if(e.pointerType==='touch'||anim||!tree)return;var o=hit(e);cv.style.cursor=o&&o!==cur?'pointer':'default';light(o===cur.up?null:o)});
cv.addEventListener('pointerleave',function(){light(null)});
cv.addEventListener('click',function(e){if(anim)return;var o=hit(e);if(o&&o!==cur)tap(o)});
cv.setAttribute('aria-hidden','true');trail.setAttribute('aria-label','Where you are in the jukebox');panel.tabIndex=-1;panel.setAttribute('role','group');panel.setAttribute('aria-label','Choices');
var kb=btn('jb-k','‹ Back',function(){back()});keys.appendChild(kb);keys.appendChild(btn('jb-k jb-r','Surprise me',surprise));keys.appendChild(btn('jb-k','Mixtapes',function(){A.tapes()}));
function back(){if(!cur||!cur.up)return false;go(cur.up);return true}
var logo=el('a','jb-lg'),im=el('img');logo.href='https://pleko.es/en/?utm_source=music_sky&utm_medium=jukebox';logo.target='_blank';logo.rel='noopener';logo.setAttribute('aria-label','Made by pleko. Opens pleko.es in a new tab');im.src='/pleko-logo.svg';im.alt='pleko';im.width=314;im.height=116;logo.appendChild(im);logo.appendChild(el('span',null,'jukebox'));cab.appendChild(logo);
cab.appendChild(panel);cab.appendChild(keys);bar.appendChild(trail);bar.appendChild(desc);st.appendChild(cab);st.appendChild(cv);st.appendChild(pl);root.appendChild(bar);root.appendChild(st);
addEventListener('resize',size);
return {el:root,
  load:function(d){D=d;grow()},
  show:function(){on=true;root.style.display='';crumbs();strips();size();if(document.fonts)Promise.all([document.fonts.load('400 30px Literata'),document.fonts.load('600 16px "Source Sans 3"')]).then(function(){if(on)size()}).catch(function(){})},
  hide:function(){if(on)hush();on=false;root.style.display='none'},
  back:back,
  text:function(){return 'You don’t need to know any genres. Tap a slice of the record and it opens, until you reach a song.'},
  foot:function(){return (A.lite?'On a computer you can listen to the songs right here. ':'Songs play in Spotify’s own player. ')+'Genres and styles were sorted by Claude, so a few artists may sit in the wrong groove.'}};
};
