/* The mountain: artist names pile up as time goes by. Two kinds: 'mt' everybody so far, 'mo' only who was played that month. Data: mountain.json */
window.MusicMountain=function(A){
'use strict';
var el=A.el,stars=A.stars,D=null,box=el('div','mt'),cv=el('canvas'),cx=cv.getContext('2d'),W=0,H=0,DPR=1,kind='mt',on=false,playing=false,done=false,T=0,last=0,raf=0;
var still=matchMedia('(prefers-reduced-motion: reduce)').matches,F='600 ',FF='px "Source Sans 3",system-ui,sans-serif',ML=['January','February','March','April','May','June','July','August','September','October','November','December'];
var cam={x:0,y:0,s:1},free=false,wid=[],items=[],heap=null,at=0,cnt=[],MS=300,moS=1,months={},live={},shown=-1,zoomT=0,z0=null,hov=null;
var hud=el('div','mt-hud'),big=el('b'),small=el('span'),bar=el('div','mt-bar'),pb=el('button','btn','❚❚'),sl=el('input'),tip=el('div','tl-tip');
big.className='mt-m';hud.appendChild(big);hud.appendChild(small);
sl.type='range';sl.min=0;sl.setAttribute('aria-label','Month');pb.type='button';bar.appendChild(pb);bar.appendChild(sl);
var fast=el('button','pill','Faster');fast.type='button';fast.setAttribute('aria-pressed','false');bar.appendChild(fast);
cv.setAttribute('role','img');cv.setAttribute('aria-label','A mountain made of artist names');
var stage=el('div','mt-stage');stage.appendChild(cv);stage.appendChild(hud);stage.appendChild(tip);box.appendChild(stage);box.appendChild(bar);

/* a pile: each name aims for a spot (more often near the middle) and lands on the lowest, flattest place around it, so a hill grows */
var C=3,K=.9;
function Heap(){this.N=12000;this.h=new Float32Array(this.N);this.R=0;this.top=0;this.A=0;this.q=7}
Heap.prototype.rnd=function(){this.q=(this.q*48271)%2147483647;return this.q/2147483647};
Heap.prototype.add=function(w,h){
  this.A+=w*h*1.25;
  var c=Math.ceil((w+4)/C),mid=this.N/2,aim=mid+(this.rnd()-this.rnd())*Math.sqrt(this.A/K)/C-c/2,reach=c/2+90,hh=this.h,
    a=Math.max(0,Math.round(aim-reach)),b=Math.min(this.N-c,Math.round(aim+reach)),best=1e9,bx=a,bh=0,s,i,m,sum;
  for(s=a;s<=b;s++){m=0;sum=0;for(i=s;i<s+c;i++){if(hh[i]>m)m=hh[i];sum+=hh[i]}
    var p=m+(m-sum/c)*.35+K*C*Math.max(0,s-mid,mid-s-c)+Math.abs(s-aim)*C*.04;if(p<best){best=p;bx=s}}
  for(i=bx;i<bx+c;i++)if(hh[i]>bh)bh=hh[i];
  for(i=bx;i<bx+c;i++)hh[i]=bh+h;
  this.R=Math.max(this.R,mid-bx,bx+c-mid);this.top=Math.max(this.top,bh+h);
  return [(bx-mid)*C+2,bh];
};
function size(i,z){return kind==='mt'?Math.min(70,5+1.8*D.z[i]):Math.min(84,5+1.7*z)}
function colour(i){return D.s[i]>=0?'rgb('+stars[D.s[i]].c+')':'#A9D3C8'}
function reset(){heap=new Heap();items=[];at=0;live={};shown=-1}
function grow(n,t){for(;at<n;at++){var f=size(at),w=wid[at]*f,p=heap.add(w,f*1.02);items.push({i:at,x:p[0],y:p[1],w:w,f:f,c:colour(at),t:t})}}
function hill(m){if(months[m])return months[m];var h=new Heap(),v=D.m[m]||[],o={L:[],top:0,R:0,n:v.length/2};
  for(var j=0;j<v.length;j+=2){var i=v[j],f=size(i,v[j+1]),w=wid[i]*f,p=h.add(w,f*1.02);o.L.push({i:i,x:p[0],y:p[1],w:w,f:f,c:colour(i)})}
  o.top=h.top;o.R=h.R*C;return months[m]=o}
function total(m){return m<0?0:cnt[Math.min(m,cnt.length-1)]}
function ease(t){return t<0?0:t>1?1:1-Math.pow(1-t,3)}
function fitS(R,top){return Math.min((W-32)/(2*R),(H-90)/top)}
function step(now){
  raf=0;if(!on)return;var dt=Math.max(0,Math.min(60,now-last));last=now;
  if(playing){T+=dt/MS/(fast.getAttribute('aria-pressed')==='true'?.33:1);if(T>=D.mk.length){T=D.mk.length;playing=false;finish(now)}sl.value=Math.min(D.mk.length-1,Math.floor(T))}
  draw(now);
  if(playing||zoomT||moving)raf=requestAnimationFrame(step);
}
var moving=false;
function finish(now){pb.textContent='↻';pb.setAttribute('aria-label','Play again');done=true;if(kind==='mt'&&!free){z0={x:cam.x,y:cam.y,s:cam.s};zoomT=now}}
function wake(){if(!raf&&on){last=performance.now();raf=requestAnimationFrame(step)}}
function draw(now){
  var m=Math.min(D.mk.length-1,Math.floor(T)),fr=T-m,i,o,L,falling=0;moving=false;
  cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);
  if(kind==='mt'){
    var want=T>=D.mk.length?D.n.length:Math.floor(total(m-1)+(total(m)-total(m-1))*fr);
    if(want<at)reset();
    grow(want,want-at>1500||still?-1e6:now);
    if(!free){var s1=Math.min(2,Math.max(W<600?.85:1.1,(H*.62)/Math.max(60,heap.top))),ty=heap.top;
      if(zoomT){var e=(now-zoomT)/4200,q=e<0?0:e>1?1:e<.5?4*e*e*e:1-Math.pow(-2*e+2,3)/2,s2=fitS(heap.R*C,heap.top);
        cam.s=Math.exp(Math.log(z0.s)+(Math.log(s2)-Math.log(z0.s))*q);var y2=(H-24)/s2-(H*.3)/s2; // ground at the bottom
        cam.y=z0.y+(y2-z0.y)*(z0.s===s2?q:(1/z0.s-1/cam.s)/(1/z0.s-1/s2));cam.x=0;if(e>=1)zoomT=0}
      else if(done){cam.s=fitS(heap.R*C,heap.top);cam.y=(H-24)/cam.s-(H*.3)/cam.s;cam.x=0}
      else{var k=playing?.06:1;cam.s+=(s1-cam.s)*k;var g=Math.max(ty,(H*.7-24)/cam.s);cam.y+=(g-cam.y)*k;cam.x=0}}
    L=items;
  }else{
    if(shown!==m){var hl=hill(m),nx={},nw=now;hl.L.forEach(function(b){var p=live[b.i];nx[b.i]=p?{x0:p.cx,y0:p.cy,f0:p.cf,b:b,t:nw,a0:1}:{x0:b.x,y0:b.y+(still?0:160),f0:b.f,b:b,t:nw,a0:0}});live=nx;shown=m}
    L=[];var qq;for(i in live){o=live[i];qq=still||!playing&&now-o.t>400?1:ease((now-o.t)/Math.min(320,MS*1.1));if(qq<1)moving=true;o.cx=o.x0+(o.b.x-o.x0)*qq;o.cy=o.y0+(o.b.y-o.y0)*qq;o.cf=o.f0+(o.b.f-o.f0)*qq;L.push({i:o.b.i,x:o.cx,y:o.cy,w:o.b.w*o.cf/o.b.f,f:o.cf,c:o.b.c,al:o.a0?1:qq})}
    if(!free){cam.s=moS;cam.x=0;cam.y=(H-24)/moS-(H*.3)/moS}
  }
  // ground line
  var gy=H*.3+cam.y*cam.s;cx.strokeStyle='rgba(246,241,231,.3)';cx.lineWidth=1;cx.beginPath();cx.moveTo(0,gy+4);cx.lineTo(W,gy+4);cx.stroke();
  var lastF=0,crisp=!zoomT&&!playing;cx.textBaseline='alphabetic';
  for(i=0;i<L.length;i++){o=L[i];var s=cam.s,x=W/2+(o.x-cam.x)*s,y=gy-o.y*s,f=o.f*s,al=o.al==null?1:o.al;
    if(o.t>0){var a=(now-o.t)/480;if(a<1){moving=true;y-=(1-ease(a))*140;al=Math.min(1,a*2)}}
    if(x>W||x+o.w*s<0||y<-10||y-f>H)continue;
    cx.globalAlpha=al*(hov&&hov.i!==o.i?.45:1);cx.fillStyle=o.c;
    if(f<(crisp?1.2:3.2)){cx.fillRect(x,y-f*.62,o.w*s,Math.max(.6,f*.5));continue}
    f=Math.round(f*4)/4;if(f!==lastF){cx.font=F+f+FF;lastF=f}cx.fillText(D.n[o.i],x,y-f*.18)}
  cx.globalAlpha=1;
  var k2=D.mk[m];big.textContent=ML[+k2.slice(5)-1]+' '+k2.slice(0,4);
  if(kind==='mt')small.textContent=at.toLocaleString('en-GB')+(at===1?' artist':' artists')+' so far';
  else{var h3=hill(m);small.textContent=h3.n.toLocaleString('en-GB')+(h3.n===1?' artist':' artists')+' in '+D.hr[m]+(D.hr[m]===1?' hour':' hours')}
}
function hit(px,py){var gy=H*.3+cam.y*cam.s,L=kind==='mt'?items:hill(Math.min(D.mk.length-1,Math.floor(T))).L;for(var i=L.length-1;i>=0;i--){var o=L[i],x=W/2+(o.x-cam.x)*cam.s,y=gy-o.y*cam.s;if(px>=x&&px<=x+o.w*cam.s&&py<=y&&py>=y-o.f*cam.s)return o}return null}
function setPlay(p){playing=p&&!still;pb.textContent=playing?'❚❚':'▶';pb.setAttribute('aria-label',playing?'Pause':'Play');wake()}
function start(){reset();T=0;done=false;zoomT=0;free=false;hov=null;cam={x:0,y:(H*.7-24)/2,s:2};if(still){T=D.mk.length;done=true;sl.value=D.mk.length-1;setPlay(false);return}setPlay(true)}
pb.addEventListener('click',function(){if(done||T>=D.mk.length)start();else{if(!playing)free=false;setPlay(!playing)}});
fast.addEventListener('click',function(){fast.setAttribute('aria-pressed',fast.getAttribute('aria-pressed')==='true'?'false':'true')});
sl.addEventListener('input',function(){var v=+sl.value;playing=false;zoomT=0;free=false;done=v>=D.mk.length-1;T=v+(done?1:.999);setPlay(false)});
/* move around: drag, wheel, pinch */
var pt={},pd=0,mv=0;
function zoom(f,px,py){var n=Math.max(.02,Math.min(6,cam.s*f)),gx=(px-W/2)/cam.s+cam.x,gyy=(py-H*.3)/cam.s-cam.y;cam.s=n;cam.x=gx-(px-W/2)/n;cam.y=(py-H*.3)/n-gyy;free=true;zoomT=0;wake()}
cv.addEventListener('wheel',function(e){e.preventDefault();var r=cv.getBoundingClientRect();zoom(Math.exp(-e.deltaY*.002),e.clientX-r.left,e.clientY-r.top)},{passive:false});
cv.addEventListener('pointerdown',function(e){cv.setPointerCapture(e.pointerId);pt[e.pointerId]=[e.clientX,e.clientY];mv=0;pd=0});
cv.addEventListener('pointermove',function(e){var r=cv.getBoundingClientRect(),p=pt[e.pointerId];
  if(!p){if(playing||e.pointerType==='touch')return;var o=hit(e.clientX-r.left,e.clientY-r.top);if(o!==hov){hov=o;tell(o,e.clientX-r.left,e.clientY-r.top);wake()}return}
  var dx=e.clientX-p[0],dy=e.clientY-p[1];pt[e.pointerId]=[e.clientX,e.clientY];mv+=Math.abs(dx)+Math.abs(dy);if(mv<5)return;
  var k=Object.keys(pt);if(k.length===2){var a=pt[k[0]],b=pt[k[1]],d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom(d/pd,(a[0]+b[0])/2-r.left,(a[1]+b[1])/2-r.top);pd=d;return}
  if(playing)setPlay(false);free=true;zoomT=0;cam.x-=dx/cam.s;cam.y+=dy/cam.s;tell(null);wake()});
function up(e){var had=pt[e.pointerId];delete pt[e.pointerId];pd=0;if(e.type==='pointerup'&&had&&mv<5){var r=cv.getBoundingClientRect(),o=hit(e.clientX-r.left,e.clientY-r.top);
  if(o&&e.pointerType!=='touch'&&D.s[o.i]>=0){A.one(stars[D.s[o.i]]);return}if(playing)setPlay(false);hov=o;tell(o,e.clientX-r.left,e.clientY-r.top);wake()}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);cv.addEventListener('pointerleave',function(){if(hov&&!Object.keys(pt).length){hov=null;tell(null);wake()}});
function tell(o,x,y){tip.textContent='';if(!o){tip.style.display='none';return}var k=D.mk[D.f[o.i]];tip.appendChild(el('b',null,D.n[o.i]));tip.appendChild(el('span',null,'First played in '+ML[+k.slice(5)-1]+' '+k.slice(0,4)));tip.style.display='block';tip.style.left=Math.max(4,Math.min(W-tip.offsetWidth-4,x-tip.offsetWidth/2))+'px';tip.style.top=Math.max(4,y-tip.offsetHeight-16)+'px'}
function size2(){var r=stage.getBoundingClientRect();W=r.width;H=r.height;DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;var k0=Math.max(.7,Math.min(1.6,2*(H-90)/W));if(Math.abs(k0-K)>.05){K=k0;months={};if(heap)reset()}if(kind==='mo')scaleMo();wake()}
function scaleMo(){var R=0,t=0;for(var m=0;m<D.mk.length;m++){var h=hill(m);R=Math.max(R,h.R);t=Math.max(t,h.top)}moS=fitS(R,t)}
addEventListener('resize',function(){if(on)size2()});
return {el:box,
  load:function(d){D=d;sl.max=d.mk.length-1;cx.font=F+100+FF;wid=d.n.map(function(n){return cx.measureText(n).width/100});var c=0,j=0;cnt=d.mk.map(function(_,m){while(j<d.f.length&&d.f[j]<=m){j++;c++}return c})},
  show:function(k){box.style.display='';kind=k;MS=k==='mt'?300:420;months={};on=true;tell(null);size2();start()},
  hide:function(){box.style.display='none';on=false;playing=false}};
};
