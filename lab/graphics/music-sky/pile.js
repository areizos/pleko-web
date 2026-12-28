/* Stacked names: artist names as pills, piled up in the order I first played them. Data: mountain.json
   'mt' = a film: year by year (or month by month) the new names land on the pile, the camera follows the top, then pans out and the pile opens into one mountain with every name.
   'mo' = only who was played in that year or month; the longer I played them, the bigger the pill. */
window.MusicPile=function(A){
'use strict';
var el=A.el,stars=A.stars,D=null,box=el('div','mt'),cv=el('canvas'),cx=cv.getContext('2d'),W=0,H=0,DPR=1,kind='mt',on=false,playing=false,raf=0,last=0;
var still=matchMedia('(prefers-reduced-motion: reduce)').matches,FF='px "Source Sans 3",system-ui,sans-serif',ML=['January','February','March','April','May','June','July','August','September','October','November','December'];
var T=0,cam={x:0,y:0,s:1},free=false,hov=null,all=false,set=null,sets={},wid={},phase='film',ph0=0,z0=null,months={},moS=1,live={},shown=-1,moving=false,snap=true;
var hud=el('div','mt-hud'),big=el('b','mt-m'),small=el('span'),bar=el('div','mt-bar'),pb=el('button','btn','❚❚'),sl=el('input'),tip=el('div','tl-tip');
hud.appendChild(big);hud.appendChild(small);sl.type='range';sl.min=0;sl.setAttribute('aria-label','Move through time');pb.type='button';bar.appendChild(pb);bar.appendChild(sl);
var ctl=el('div','tl-row'),unit='y',PER={};
function pill(t,f,to){var b=el('button','pill',t);b.type='button';b.setAttribute('aria-pressed','false');b.addEventListener('click',f);(to||ctl).appendChild(b);return b}
function press(b,v){b.setAttribute('aria-pressed',v?'true':'false')}
function sync(){press(kA,kind==='mt');press(kB,kind==='mo');press(uY,unit==='y');press(uM,unit==='m');press(ab,all)}
function change(f){return function(){f();sync();phase='film';set=null;T=0;size();start();if(A.say)A.say()}}
var kA=pill('Adding up',change(function(){kind='mt'})),kB=pill('Only that time',change(function(){kind='mo'})),uY=pill('By year',change(function(){unit='y'})),uM=pill('By month',change(function(){unit='m'}));
var ab=pill('Everyone',change(function(){all=!all}));
var fast=pill('Faster',function(){press(fast,fast.getAttribute('aria-pressed')!=='true')},bar);sync();
cv.setAttribute('role','img');cv.setAttribute('aria-label','Artist names stacked on top of each other, oldest at the bottom');
var stage=el('div','mt-stage');stage.appendChild(cv);stage.appendChild(hud);stage.appendChild(tip);box.appendChild(ctl);box.appendChild(stage);box.appendChild(bar);

var PH=26,FS=15,GAP=4;
function width(n){if(!(n in wid)){cx.font='600 100'+FF;wid[n]=cx.measureText(n).width/100}return wid[n]}
function short(n){return n.length>34?n.slice(0,32).trim()+'…':n}
function look(s){if(!s)return ['#0E6E6B','#CFE9E0'];var c=s.c.split(',').map(Number);return ['rgb('+s.c+')',(c[0]*.299+c[1]*.587+c[2]*.114)>115?'#062E2E':'#FFFFFF']}
function ease(t){return t<=0?0:t>=1?1:1-Math.pow(1-t,3)}
function io(t){return t<=0?0:t>=1?1:t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2}

/* rows of pills, bottom to top; lim(y) says how wide a row may be at that height */
function rows(P,lim,brk,put){
  var y=0,i=0,n=P.length,w0=0;
  while(i<n){var L=lim(y),w=0,h=0,j=i;while(j<n&&(j===i||w+P[j].w<=L)&&!(brk&&j>i&&P[j].k!==P[i].k)){w+=P[j].w+GAP;h=Math.max(h,P[j].h);j++}
    if(brk&&i&&P[i].k!==P[i-1].k)y+=GAP*3;
    var x=-(w-GAP)/2;w0=Math.max(w0,w);for(;i<j;i++){put(P[i],x,y);x+=P[i].w+GAP}y+=h+GAP}
  return {w:w0,h:y};
}
/* the narrowest mountain whose rows still fit under its own slope */
function mountain(P,asp,put){
  var lo=100,hi=60000,k,B,r;function lim(y){return Math.max(B*.12,B*(1-.88*y/(B*asp)))}
  for(k=0;k<18;k++){B=(lo+hi)/2;r=rows(P,lim,false,function(){});if(r.h>B*asp)lo=B;else hi=B}
  B=hi;return rows(P,lim,false,put);
}
/* everybody, or only the artists that are stars on the sky */
function keyB(b){var y=Math.floor(b);return unit==='y'?y:y*100+Math.floor((b-y)*12+.001)+1}
function key4(m){return unit==='y'?+m.slice(0,4):+m.slice(0,4)*100+ +m.slice(5)}
function named(k,sh){return k===2008?(sh?'iTunes':'The iTunes years'):k<3000?''+k:(sh?ML[k%100-1].slice(0,3):ML[k%100-1])+' '+Math.floor(k/100)}
function build(){
  var key=unit+(all?'a':'s')+Math.round(W)+'x'+Math.round(H);if(sets[key])return sets[key];
  var L=[],ix={};D.n.forEach(function(n,i){ix[n]=i;var s=stars[D.s[i]];if(all||s)L.push({n:n,s:s,k:s&&s.f===2008?2008:s&&s.b?Math.min(keyB(s.b),key4(D.mk[D.f[i]])):key4(D.mk[D.f[i]]),o:i})});
  stars.forEach(function(s,i){if(!(s.n in ix))L.push({n:s.n,s:s,k:unit==='y'||s.f===2008?s.f:s.f*100+12,o:1e6+i})});
  L.sort(function(a,b){return a.k-b.k||(a.k===2008?(b.s.y[2008]||0)-(a.s.y[2008]||0):a.o-b.o)});
  L.forEach(function(p){var c=look(p.s);p.h=PH;p.n=short(p.n);p.w=width(p.n)*FS+20;p.c=c[0];p.ink=c[1]});
  var S={P:L,years:[],end:0},tw=all?Math.max(280,Math.min(980,W-120)):W<600?270:470;
  S.t=rows(L,function(){return tw},true,function(p,x,y){p.x=x;p.y=y});
  S.m=mountain(L,Math.max(.4,Math.min(1.7,(H-(W<600?76:30))/(W-(W<600?70:120)))),function(p,x,y){p.mx=x;p.my=y});
  var i=0,t=.6;while(i<L.length){var j=i;while(j<L.length&&L[j].k===L[i].k)j++;var n=j-i,d=unit==='y'||L[i].k===2008?.8+(all?.17:.28)*Math.sqrt(n):.16+(all?.07:.13)*Math.sqrt(n);
    S.years.push({k:L[i].k,a:i,b:j,t:t,d:d});for(var q=i;q<j;q++)L[q].t=t+d*.85*(q-i)/n;t+=d;i=j}
  S.end=t+.6;return sets[key]=S;
}
function count(t){var P=set.P,a=0,b=P.length;while(a<b){var m=(a+b)>>1;if(P[m].t<=t)a=m+1;else b=m}return a}
function yearAt(t){var Y=set.years,i=0;while(i<Y.length-1&&Y[i+1].t<=t)i++;return Y[i]}

/* one month or one year. The file only has a size step per artist and month (the square root of the minutes), so a year is the steps added up the same way */
function periods(){
  if(PER[unit])return PER[unit];var R={k:[],v:[],hr:[]};
  if(unit==='m'){R.k=D.mk;R.v=D.m;R.hr=D.hr}
  else{var S={};D.mk.forEach(function(mk,m){var y=mk.slice(0,4),q=S[y];if(!q){q=S[y]={v:{},h:0};R.k.push(y)}q.h+=D.hr[m];for(var i=0,v=D.m[m];i<v.length;i+=2)q.v[v[i]]=(q.v[v[i]]||0)+v[i+1]*v[i+1]});
    R.k.forEach(function(y){var q=S[y].v,L=Object.keys(q).sort(function(a,b){return q[b]-q[a]}),o=[];L.forEach(function(i){o.push(+i,Math.sqrt(q[i]))});R.v.push(o);R.hr.push(S[y].h)})}
  return PER[unit]=R;
}
function hill(m){
  if(months[m])return months[m];var v=periods().v[m]||[],P=[],i,min=unit==='m'?3:7.7;
  for(i=0;i<v.length;i+=2)if(v[i+1]>=min){var f=Math.min(80,6+(unit==='m'?1.7:1.1)*v[i+1]),n=short(D.n[v[i]]),c=look(stars[D.s[v[i]]]);P.push({i:v[i],n:n,s:stars[D.s[v[i]]],f:f,h:f*1.55,w:width(n)*f+f*1.2,c:c[0],ink:c[1]})}
  var o={P:P,w:0,h:0};if(P.length){var r=mountain(P,Math.max(.42,Math.min(1.5,(H-80)/(W-30))),function(p,x,y){p.x=x;p.y=y});o.w=r.w;o.h=r.h}
  return months[m]=o;
}
function scaleMo(){var w=1,h=1;for(var m=0;m<periods().k.length;m++){var o=hill(m);w=Math.max(w,o.w);h=Math.max(h,o.h)}moS=Math.min((W-20)/w,(H-60)/h)}

/* drawing: x, y = left and bottom of the pill on the screen */
function draw1(p,x,y,s,al,fs,h,w){
  if(x>W||x+w*s<0||y<0||y-h*s>H)return;
  var hh=h*s,ww=w*s,dim=hov&&hov!==p?.45:1;cx.globalAlpha=al*dim;cx.fillStyle=p.c;
  if(hh<5){cx.fillRect(x,y-hh,ww,Math.max(.5,hh));}
  else{cx.beginPath();cx.roundRect(x,y-hh,ww,hh,hh/2);cx.fill()}
  var f=fs*s;if(f<3.4)return;cx.fillStyle=p.ink;var q=Math.round(f*4)/4;if(q!==draw1.f){cx.font='600 '+q+FF;draw1.f=q}
  cx.fillText(p.n,x+(ww-width(p.n)*f)/2,y-hh/2+f*.33);
}
function gy(){return H*.3+cam.y*cam.s}
function put(L,X,Y){cam.s=X;cam.x=0;cam.y=(Y-H*.3)/X;}
function fitTower(){return Math.max((W<600?44:64)/set.t.w,Math.min((W-120)/set.t.w,(H-70)/set.t.h))}
function fitWall(){return Math.min((W-(W<600?64:110))/set.m.w,(H-(W<600?66:24))/set.m.h)}
function film(now){
  var P=set.P,n=count(T),i,p,s,g,x,y,top=0;
  if(phase==='film'){
    if(n)top=P[n-1].y+PH;
    if(!free){s=Math.min(1.5,(W-(W<600?84:130))/set.t.w);var want=Math.max(top+PH*1.5,(H*.7-16)/s);cam.s=s;cam.x=0;cam.y=snap?want:cam.y+(want-cam.y)*.09;if(Math.abs(want-cam.y)>.5)moving=true;snap=false}
  }
  if(phase==='out'){
    var q=(now-ph0)/3800,e=io(q),s2=fitTower(),yb=Math.max((H-16-H*.3)/s2,0);
    cam.s=Math.exp(Math.log(z0.s)+(Math.log(s2)-Math.log(z0.s))*e);var topw=set.t.h,fits=set.t.h*s2<H;yb=fits?(H-16-H*.3)/s2:topw;
    cam.y=z0.y+(yb-z0.y)*((1/z0.s-1/cam.s)/((1/z0.s-1/s2)||1));moving=true;if(q>=1.15){phase='open';ph0=now}
  }
  var open=phase==='open'?Math.min(1.35,(now-ph0)/2600):phase==='end'?9:0,sw=fitWall(),gw=H-14;
  if(phase==='open'){moving=true;if(open>=1.35){phase='end';put(0,sw,gw);open=9}}
  g=gy();s=cam.s;cx.strokeStyle='rgba(246,241,231,.3)';cx.lineWidth=1;cx.beginPath();cx.moveTo(0,g+3);cx.lineTo(W,g+3);if(phase!=='open')cx.stroke();
  for(i=0;i<n;i++){p=P[i];
    if(phase==='end'){draw1(p,W/2+(p.mx-cam.x)*s,g-p.my*s,s,1,FS,PH,p.w);continue}
    x=W/2+(p.x-cam.x)*s;y=g-p.y*s;
    if(phase==='open'){var r=io(open-.35*i/n),ss=s+(sw-s)*r;draw1(p,x+(W/2+p.mx*sw-x)*r,y+(gw-p.my*sw-y)*r,ss,1,FS,PH,p.w);continue}
    if(phase==='film'){if(y-PH*s>H)continue;var a=(T-p.t)/.5;if(a<1){var b=a<.75?1-Math.pow(a/.75,2):-.07*Math.sin((a-.75)/.25*Math.PI);draw1(p,x,y-b*190,s,Math.min(1,a*3),FS,PH,p.w);continue}}
    draw1(p,x,y,s,1,FS,PH,p.w)}
  // the year next to the first row of each year
  cx.globalAlpha=phase==='open'?Math.max(0,Math.min(1,(open-1.05)*4)):1;cx.fillStyle='#F6F1E7';cx.textAlign='right';draw1.f=0;var ly=1e9,fl=phase==='film'?(W<600?(unit==='m'?11:14):unit==='m'?16:20):12,seen={};cx.font='600 '+fl+FF;
  if(phase!=='out')set.years.forEach(function(Y){if(Y.a>=n)return;p=P[Y.a];var wall=phase!=='film',X,YY;
    if(wall){var ps=phase==='end'?s:sw,pg=phase==='end'?g:gw,cxx=phase==='end'?cam.x:0,j=Y.a;while(j>0&&P[j-1].my===p.my)j--;X=W/2+(P[j].mx-cxx)*ps-8;YY=pg-p.my*ps-PH*ps/2+4}else{X=W/2+(-set.t.w/2-cam.x)*s-10;YY=g-p.y*s-PH*s/2+fl*.33}
    if(ly-YY<fl+1)return;ly=YY;var tx=named(wall&&Y.k>3000?Math.floor(Y.k/100):Y.k,true);if(wall&&seen[tx])return;seen[tx]=1;cx.fillText(tx,Math.max(X,cx.measureText(tx).width+2),YY)});
  cx.textAlign='left';cx.globalAlpha=1;
  var Yn=yearAt(T);if(phase==='film'){big.textContent=named(Yn.k);small.textContent=Math.max(0,n-Yn.a).toLocaleString('en-GB')+' new, '+n.toLocaleString('en-GB')+(n===1?' artist':' artists')+' so far'}
  else{big.textContent=n.toLocaleString('en-GB')+' artists';small.textContent=phase==='end'?'Zoom in to read the names':'2009 to 2026, and the iTunes years'}
}
function monthly(now){
  var m=Math.max(0,Math.min(periods().k.length-1,Math.floor(T))),h=hill(m),i,o,q;
  if(shown!==m){var nx={};h.P.forEach(function(p){var l=live[p.i];nx[p.i]=l?{p:p,x:l.X,y:l.Y,t:now,old:1}:{p:p,x:p.x,y:p.y+(still?0:140/moS),t:now}});live=nx;shown=m}
  if(!free){cam.s=moS;cam.x=0;cam.y=(H-14-H*.3)/moS}
  var g=gy(),s=cam.s;cx.strokeStyle='rgba(246,241,231,.3)';cx.lineWidth=1;cx.beginPath();cx.moveTo(0,g+3);cx.lineTo(W,g+3);cx.stroke();
  h.P.forEach(function(p){o=live[p.i];q=still?1:ease((now-o.t)/420);if(q<1)moving=true;o.X=o.x+(p.x-o.x)*q;o.Y=o.y+(p.y-o.y)*q;
    draw1(p,W/2+(o.X-cam.x)*s,g-o.Y*s,s,o.old?1:q,p.f,p.h,p.w)});cx.globalAlpha=1;
  var R=periods(),k=R.k[m],hr=R.hr[m];big.textContent=unit==='y'?k:ML[+k.slice(5)-1]+' '+k.slice(0,4);small.textContent=h.P.length+(h.P.length===1?' artist, ':' artists, ')+hr.toLocaleString('en-GB')+(hr===1?' hour':' hours');
}
function draw(now){moving=false;draw1.f=0;cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);cx.textBaseline='alphabetic';if(kind==='mt')film(now);else monthly(now)}
function len(){return kind==='mt'?set.end:periods().k.length}
function slide(){sl.value=kind==='mt'?Math.round(T/set.end*1000):Math.floor(T);sl.setAttribute('aria-valuetext',big.textContent)}
function step(now){
  raf=0;if(!on)return;var dt=Math.max(0,Math.min(60,now-last));last=now;
  if(playing){T+=dt/(kind==='mt'?1000:unit==='m'?480:2600)*(fast.getAttribute('aria-pressed')==='true'?3:1);
    if(T>=len()){T=kind==='mt'?len():len()-.001;setPlay(false);if(kind==='mt'&&!free){phase='out';ph0=now;z0={s:cam.s,y:cam.y}}}}
  draw(now);if(playing)slide();if(playing||moving)raf=requestAnimationFrame(step);
}
function wake(){if(!raf&&on){last=performance.now();raf=requestAnimationFrame(step)}}
function over(){return T>=len()-.01}
function setPlay(p){playing=p&&!still;pb.textContent=playing?'❚❚':over()?'↻':'▶';pb.setAttribute('aria-label',playing?'Pause':over()?'Play again':'Play');wake()}
function start(){
  if(kind==='mt'){set=build();sl.max=1000}else{sl.max=periods().k.length-1;shown=-1;live={}}
  ab.style.display=kind==='mt'?'':'none';T=0;phase='film';free=false;snap=true;hov=null;tell(null);
  if(still){T=kind==='mt'?set.end:periods().k.length-.001;if(kind==='mt')wall();slide();setPlay(false);return}
  sl.value=0;setPlay(true);
}
function wall(){phase='end';free=false;put(0,fitWall(),H-14)}
pb.addEventListener('click',function(){if(!playing&&over())start();else{if(!playing){free=false;snap=true}setPlay(!playing)}});
sl.addEventListener('input',function(){var v=+sl.value;free=false;snap=true;hov=null;tell(null);if(kind==='mt'){T=v/1000*set.end;phase='film';if(v>=1000)wall()}else T=v+.5;setPlay(false)});

/* move around: drag, wheel, pinch */
var pt={},pd=0,mv=0;
function busy(){return phase==='out'||phase==='open'}
function zoom(f,px,py){if(busy())return;if(playing)setPlay(false);var n=Math.max(.02,Math.min(5,cam.s*f)),gx=(px-W/2)/cam.s+cam.x,g2=(py-H*.3)/cam.s-cam.y;cam.s=n;cam.x=gx-(px-W/2)/n;cam.y=(py-H*.3)/n-g2;free=true;tell(null);wake()}
function hit(px,py){if(busy())return null;var L=kind==='mt'?set.P:hill(Math.min(periods().k.length-1,Math.floor(T))).P,n=kind==='mt'?count(T):L.length,g=gy(),s=cam.s;
  for(var i=n-1;i>=0;i--){var p=L[i],w=phase==='end'&&kind==='mt',x=W/2+((w?p.mx:p.x)-cam.x)*s,y=g-(w?p.my:p.y)*s;if(px>=x&&px<=x+p.w*s&&py<=y&&py>=y-p.h*s)return p}return null}
cv.addEventListener('wheel',function(e){e.preventDefault();var r=cv.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.002),e.clientX-r.left,e.clientY-r.top)},{passive:false});
cv.addEventListener('pointerdown',function(e){cv.setPointerCapture(e.pointerId);pt[e.pointerId]=[e.clientX,e.clientY];mv=0;pd=0});
cv.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect(),p=pt[e.pointerId];
  if(!p){if(playing||e.pointerType==='touch')return;var o=hit(e.clientX-r.left,e.clientY-r.top);if(o!==hov){hov=o;tell(o,e.clientX-r.left,e.clientY-r.top);wake()}return}
  var dx=e.clientX-p[0],dy=e.clientY-p[1];pt[e.pointerId]=[e.clientX,e.clientY];mv+=Math.abs(dx)+Math.abs(dy);if(mv<5||busy())return;
  var k=Object.keys(pt);if(k.length===2){var a=pt[k[0]],b=pt[k[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom(d/pd,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top);pd=d;return}
  if(playing)setPlay(false);free=true;hov=null;cam.x-=dx/cam.s;cam.y+=dy/cam.s;tell(null);wake()});
function up(e){var had=pt[e.pointerId];delete pt[e.pointerId];pd=0;if(e.type==='pointerup'&&had&&mv<5){var r=cv.getBoundingClientRect(),o=hit(e.clientX-r.left,e.clientY-r.top);
  if(playing)setPlay(false);if(o&&e.pointerType!=='touch'&&o.s){A.one(o.s);return}hov=o;tell(o,e.clientX-r.left,e.clientY-r.top);wake()}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',function(){if(hov&&!Object.keys(pt).length){hov=null;tell(null);wake()}});
function tell(o,x,y){tip.textContent='';if(!o){tip.style.display='none';return}var t;if(o.k===2008)t='From the iTunes years';else{var i=o.i==null?o.o:o.i,k=D.mk[D.f[i]];var ob=o.s&&o.s.b,oy=Math.floor(ob);t=ob&&(!k||ob<+k.slice(0,4)+(+k.slice(5)-1)/12-.01)?'In my iTunes since '+ML[Math.min(11,Math.floor((ob-oy)*12+.001))]+' '+oy:k?'First played in '+ML[+k.slice(5)-1]+' '+k.slice(0,4):'In the pile since '+o.k}
  tip.appendChild(el('b',null,o.n));tip.appendChild(el('span',null,t));tip.style.display='block';tip.style.left=Math.max(4,Math.min(W-tip.offsetWidth-4,x-tip.offsetWidth/2))+'px';tip.style.top=Math.max(4,y-tip.offsetHeight-16)+'px'}
function size(){var r=stage.getBoundingClientRect();if(!r.width)return;W=r.width;H=r.height;DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;months={};shown=-1;live={};
  if(kind==='mo')scaleMo();else{var f=set?T/set.end:0;set=build();T=f*set.end;snap=true;if(phase!=='film')wall()}wake()}
addEventListener('resize',function(){if(on)size()});
return {el:box,load:function(d){D=d},
  text:function(){return kind==='mt'?'Every '+(unit==='y'?'year':'month')+', the new names land on top of the old ones.':'Only who I played that '+(unit==='y'?'year, for an hour or more.':'month, for ten minutes or more.')+' The longer I played them, the bigger the name.'},
  show:function(){box.style.display='';on=true;phase='film';set=null;T=0;size();start()},
  hide:function(){on=false;playing=false;box.style.display='none'}};
};
