(function(){
'use strict';
var cv=document.getElementById('sky'),cx=cv.getContext('2d');
var W=0,H=0,DPR=1,S=1,TX=0,TY=0,meta=null,stars=[],byName={},sel=null,hover=null,year=0,gal={},lost=false,night=false,playing=null,noPics=false,dust=[];
var d3=false,yaw=0,pitch=0,PV=[0,0,0],order=[],lastTouch=0,lastT=0,MID=[0,0];
/* Phones get a light version: fewer views, no film, no sound that starts by itself. ?full=1 or the button in the note shows everything. */
var BIGOK=new URLSearchParams(location.search).get('full')==='1';try{if(BIGOK)sessionStorage.setItem('sky-full','1');else BIGOK=sessionStorage.getItem('sky-full')==='1'}catch(e){}
/* no music on phones, not even in the full version; a narrow window on a computer still plays */
var PHONE=matchMedia('(max-width:760px) and (pointer:coarse), (max-height:500px) and (pointer:coarse)').matches;if(PHONE)document.documentElement.classList.add('phone');
var LITE=!BIGOK&&matchMedia('(max-width:760px), (max-height:500px) and (pointer:coarse)').matches;
var tl=null,tlOn=false,gp=false,film=null,growRate=1700,GP=['Britney Spears','Katy Perry','Spice Girls','Melanie C','Addison Rae','Kylie Minogue','Christina Aguilera','Ariana Grande','Alcazar','Sugababes','Will Young','Tate McRae'];
var grow=0,you=null,snd=false,aud=null,sndFor=null,sndWait=null,sndT=0,prev={};
var SPD={m:.5,f:.6,j:.7,t:.7,r:.8,s:.9,a:1,l:1.1,p:1.3,e:1.4,d:1.6,h:1.8};
var GZ={a:0,e:-300,p:250,d:-150,h:350,t:-350,s:200,r:-250,f:300,m:-450,j:450,l:-100};
var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var $=function(i){return document.getElementById(i)};
var fmt=function(n){return Math.round(n).toLocaleString('en-GB')};
var PAPER='246,241,231',MINT='191,227,214';
var SP='https://open.spotify.com/';
var ERAS=[[1997,1999,'Girl power'],[2000,2004,'Stacks of CDs'],[2005,2007,'New sounds'],[2008,2010,'Nordic voices'],[2011,2012,'First streams'],[2013,2015,'Voices and house'],[2016,2018,'Quieter years'],[2019,2021,'The RY X years'],[2022,2022,'Guitar and piano'],[2023,2024,'Peak listening'],[2025,2026,'Pop comes back']];
// One colour per artist (Alex, 27 Dec 2026: "like glitter graffiti", taken from their own photos and covers).
// data.json carries s.c = [main, second] measured by colours.py; GH is only the fallback for the few with no picture.
var GH={a:295,p:335,h:30,s:12,f:90,e:215,r:260,l:0,d:52,j:235,t:190,m:165};
function hsl2rgb(h,s,l){h/=360;var q=l<.5?l*(1+s):l+s-l*s,p2=2*l-q;function f(t){t=(t+1)%1;return t<1/6?p2+(q-p2)*6*t:t<.5?q:t<2/3?p2+(q-p2)*(2/3-t)*6:p2}return [f(h+1/3),f(h),f(h-1/3)].map(function(v){return Math.round(v*255)}).join(',')}
function hex3(c){return parseInt(c.slice(0,2),16)+','+parseInt(c.slice(2,4),16)+','+parseInt(c.slice(4,6),16)}
function colourOf(s,i){
  var k=0,n=s.n;for(var q=0;q<n.length;q++)k=(k*31+n.charCodeAt(q))%9973;var u=k/9973,v=((k*7)%97)/97;
  var h=s.g==='?'?u*360:(GH[s.g]+(u-.5)*46+360)%360;if(h>160&&h<200)h=s.g==='?'?(h+60)%360:h; // keep clear of the teal background
  return hsl2rgb(h,.78+.2*v,(h>160&&h<200?.74:.6)+.12*v)}
// glitter: a four-point glint
function glint(x,y,z,al){if(al<=.02||z<.6)return;cx.globalAlpha=al;cx.fillStyle='#fff';cx.beginPath();cx.moveTo(x,y-z);cx.quadraticCurveTo(x,y,x+z,y);cx.quadraticCurveTo(x,y,x,y+z);cx.quadraticCurveTo(x,y,x-z,y);cx.quadraticCurveTo(x,y,x,y-z);cx.fill();cx.globalAlpha=1}
function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e}
function link(href,text,cls){var a=el('a',cls,text);a.href=href;a.target='_blank';a.rel='noopener';return a}

/* The way in (Alex, 29 Dec 2026: "I don't want like 20 different toggles", no planets, no places): one toggle, Artists, Years, Genres. Everything else is offered a few at a time, once you touch something.
   Years = the river: the same stars, each in the year it was played most (river.json, made by way.py). */
var lay='sky',layP=1,layR=1,layA=null,GA=[],LG={},BX=0,BY=0,RV=null,nuFrom='sky',nuSeen={},nuUsed=false,nuBox=null,nuH=null,nuYear='';
function river(cb){if(RV){cb();return}fetch('river.json?v=5').then(function(r){return r.json()}).then(function(d){RV={g:[],m:{},r:d.r};d.y.forEach(function(q){var g={k:q[0],name:q[1],x:q[2],y:q[3],lr:q[4],z:0};GC[q[0]]=GC[q[5]];RV.g.push(g);RV.m[g.k]=g});
  stars.forEach(function(s){var q=d.s[s.n]||[0,0,'2008'];s.hx=s.x;s.hy=s.yy;s.hz=s.z;s.rx=q[0];s.ry=q[1];s.yk=q[2]});cb()}).catch(function(){$('hint').textContent='The years did not load. Try again in a moment.';$('hint').classList.remove('off')})}
/* Genres on the same canvas as Artists and Years (Alex, 29 Dec 2026, picked "Melt" out of three, then asked for a much more chic animation that works from Artists and from Years).
   One wave from left to right, no separate steps: a thin thread per genre is drawn through the years, the planets fly onto their thread, take their genre's colour, stretch along it like a drop of paint and run together, while the layer swells from its thread until it touches its neighbours.
   Everything is drawn as sharp shapes (no grid). MG.m = how far the melt is (0 to 1), MG.w = how far the threads are drawn. Leaving plays it backwards, faster. Data: melt.json, made by melt.py. The older month by month view is one tap away, "In depth". */
var MD=null,MG=null,MY=2005,MN=(2027-MY)*12,MZ=MN-1,hoverM=null; // MY = first year drawn (Alex, 30 Dec 2026: the years before hold too little to see); planets from earlier years sit at the left edge
var GB={a:[245,96,122],e:[91,141,239],p:[255,157,196],d:[255,200,61],h:[255,107,44],t:[142,124,255],s:[217,70,59],r:[111,214,255],f:[168,214,92],m:[216,230,242],j:[201,138,62],l:[46,230,168]};
function ss(q){q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)}
function meltData(cb){if(MD){meltPlace();cb();return}fetch('melt.json?v=1').then(function(r){return r.json()}).then(function(d){MD={k:d.k.split(''),v:d.v.map(function(r){return r.slice(r.length-MN)})};meltPlace();cb()}).catch(function(){$('hint').textContent='The genres did not load. Try again in a moment.';$('hint').classList.remove('off')})}
/* the layers for this screen: MD.e[g][i] = upper edge of layer g in month i, in sky units; the last row is the bottom */
function meltPlace(){
  var ph=W<760,S0=(W-60)/2520,hw=MD.hw=Math.max(200,ph?Math.min(H-400,330):Math.min(H-300,W*.5))/S0,n=MN,i,g,G=MD.k.length,mx=0,tot=[],E=MD.e=[];MD.s0=S0;
  for(i=0;i<n;i++){tot[i]=0;for(g=0;g<G;g++)tot[i]+=MD.v[g][i];mx=Math.max(mx,tot[i])}MD.mx=mx;
  for(g=0;g<=G;g++)E[g]=[];for(i=0;i<n;i++){var y=-tot[i]/mx*hw/2;for(g=0;g<G;g++){E[g][i]=y;y+=MD.v[g][i]/mx*hw}E[G][i]=y}
  var L=[];stars.forEach(function(s,j){var gi=MD.k.indexOf(s.g);if(gi<0)gi=0;var yr=+s.yk||2008,at=Math.max(1+rnd(j*3+1)*5,(yr-MY)*12+.8+rnd(j*3+1)*10.4),q=MX(at),a=ME(gi,at),z=ME(gi+1,at),th=z-a;s.gi=gi;s.mx=q;s.my=a+th*(.12+.76*rnd(j*3+2));s.m0=q;s.m1=s.my;L.push(s)});
  L.sort(function(p,q){return p.mx-q.mx});var pull=.12,it,u,v,p,q;
  for(it=0;it<24;it++)for(u=0;u<L.length;u++){p=L[u];for(v=u+1;v<L.length;v++){q=L[v];var dx=q.mx-p.mx;if(dx>70)break;var R=(p.r+q.r)*.72+2,dy=q.my-p.my;if(Math.abs(dy)>=R||Math.abs(dx)>=R)continue;var d=Math.sqrt(dx*dx+dy*dy)||.1;if(d<R){var k=(R-d)/2/d*.5;p.mx-=dx*k;q.mx+=dx*k;p.my-=dy*k;q.my+=dy*k}}
    p.mx+=(p.m0-p.mx)*pull;p.my+=(p.m1-p.my)*pull}
  stars.forEach(function(s){s.mu=Math.max(0,Math.min(1,(s.mx+1200)/2400))});
  // a name for each layer, where it is widest and nobody else is written
  MD.l=[];MD.lm={};var used=[];MD.k.map(function(k,g){return [k,g,Math.max.apply(null,MD.v[g])]}).sort(function(p,q){return q[2]-p[2]}).slice(0,ph?6:12).forEach(function(o){var g=o[1],best=-1e9,at=0,f=ph?70:110,nm=gal[o[0]].name,ed=Math.ceil((nm.length*3.6+14)/(2400*S0)*MN);
    for(i=ed;i<n-ed;i++){var th=(E[g+1][i]-E[g][i])*S0,x=MX(i)*S0,y=(E[g+1][i]+E[g][i])/2*S0,sc=Math.min(th,34);used.forEach(function(w){var ax=Math.abs(w[0]-x),ay=Math.abs(w[1]-y);if(ax<w[2]+nm.length*4&&ay<26)sc-=60;else if(ax<f&&ay<34)sc-=6});if(sc>best){best=sc;at=i}}
    var q={k:o[0],name:nm,x:MX(at),y:(E[g+1][at]+E[g][at])/2,lr:0,z:0,th:(E[g+1][at]-E[g][at])*S0};used.push([q.x*S0,q.y*S0,nm.length*4+8]);MD.l.push(q);MD.lm[q.k]=q})}
function MX(i){return -1200+i/MZ*2400}
function ME(g,i){i=Math.max(0,Math.min((MZ-.001),i));var a=Math.floor(i),E=MD.e[g];return E[a]+(E[a+1]-E[a])*(i-a)}
function genreAt(px,py){if(!MD||lay!=='gen')return null;var i=((px-TX)/S+1200)/2400*MZ,y=(py-TY)/S,g;if(i<0||i>MZ)return null;for(g=0;g<MD.k.length;g++)if(y>=ME(g,i)-3/S&&y<ME(g+1,i)+3/S&&ME(g+1,i)-ME(g,i)>.5)return MD.k[g];return null}
function meltAt(px,py){var k=MG&&MG.m<1?null:genreAt(px,py);if(!k)return null;var y=Math.max(0,Math.min(MN/12-1,Math.floor(((px-TX)/S+1200)/2400*MZ/12))),g=MD.k.indexOf(k),h=0,i;for(i=y*12;i<y*12+12;i++)h+=MD.v[g][i];return {k:k,y:MY+y,h:h/10,x:px,py:py}}
function meltTip(){var q=hoverM;if(!q||lay!=='gen'||hoverG)return;var t=gal[q.k].name+' · '+q.y,u=(q.h<1?'under 1 hour':'about '+(q.h<20?Math.round(q.h):Math.round(q.h/5)*5)+' hours'),c=GB[q.k];cx.font='600 14px "Source Sans 3",system-ui,sans-serif';var w=Math.max(cx.measureText(t).width,cx.measureText(u).width)+44,x=Math.max(8,Math.min(W-w-8,q.x+16)),y=Math.max(8,q.py-62);
  cx.fillStyle='rgba('+PAPER+',.97)';rr(x,y,w,48,12);cx.fill();cx.fillStyle='rgb('+c+')';cx.beginPath();cx.arc(x+16,y+17,5,0,7);cx.fill();cx.textAlign='left';cx.textBaseline='middle';cx.fillStyle='#12302f';cx.fillText(t,x+28,y+17);cx.font='14px "Source Sans 3",system-ui,sans-serif';cx.fillText(u,x+28,y+34)}
function meltTick(now){if(!MG)return;var dt=lastT?Math.min(60,now-lastT):0;MG.w=Math.min(1,MG.w+dt/1300);if(MG.on||MG.dir<0)MG.m+=dt/(MG.dir<0?900:2300)*MG.dir;if(MG.m>=1)MG.m=1;if(MG.m<=0&&MG.dir<0){var f=MG.then;MG=null;if(f)f()}}
/* how far the melt is at one place: u = 0 on the left (the first year drawn), 1 on the right (2026). The left melts first. */
function meltK(u){if(!MG)return 1;var k=MG.m*1.8-u*.8;return k<0?0:k>1?1:k}
function ez(q){return q<=0?0:q>=1?1:q<.5?4*q*q*q:1-Math.pow(-2*q+2,3)/2}
function meltFade(s){return 1-ss(meltK(s.mu)/.4)}
function drawMelt(now){
  if(lay!=='gen'||!MD)return;var m=MG?MG.m:1,w=MG?MG.w:1,G=MD.k.length,g,i,j,k,q,c,al=MG?ss(w*1.6)*(MG.dir<0?ss(m*4):1):layA?layP:1,base=MD.hw/2,X=0,Y=0,K=S;
  // the same camera as the planets, also while it is still turning flat
  var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),Dw=1100/S+300;
  function P(x,y){if(!d3){X=x*S+TX;Y=y*S+TY;K=S;return}var vx=x-PV[0],vy=y-PV[1],vz=-PV[2],x1=vx*cy+vz*sy,z1=-vx*sy+vz*cy,y1=vy*cp-z1*sp,z2=vy*sp+z1*cp,f=Dw/Math.max(80,Dw+z2);X=W/2+x1*S*f;Y=H/2+y1*S*f;K=S*Math.min(f,1.5)}
  // the years underneath
  cx.font='12px "Source Sans 3",system-ui,sans-serif';cx.textAlign='center';cx.textBaseline='middle';var st=2400/30*S<34?5:1;
  for(i=0;i<MN/12;i++){if(st>1&&(MY+i)%5)continue;k=al*(MG?ss((w*1.5-i/(MN/12))*4):1);if(k<=0)continue;P(MX(i*12+6),base);cx.fillStyle='rgba('+MINT+','+k+')';cx.fillText(String(MY+i),X,Y+20)}
  if(al>0){var hs=[100,50,25,20,10,5],hh=5,un=MD.hw/MD.mx;for(i=0;i<hs.length;i++)if(hs[i]*10*un*S<=MD.hw*S*.3){hh=hs[i];break}
    var bh=hh*10*un/2;P(-1262,-bh);var bx=X,b0=Y;P(-1262,bh);var b1=Y;cx.strokeStyle='rgba('+MINT+','+.8*al+')';cx.lineWidth=1;cx.beginPath();cx.moveTo(bx-4,b0);cx.lineTo(bx+4,b0);cx.moveTo(bx,b0);cx.lineTo(bx,b1);cx.moveTo(bx-4,b1);cx.lineTo(bx+4,b1);cx.stroke();
    cx.save();cx.translate(bx-10,(b0+b1)/2);cx.rotate(-Math.PI/2);cx.fillStyle='rgba('+MINT+','+al+')';cx.fillText(hh+' hours a month',0,0);cx.restore()}
  if(!al)return;
  // the layers, each swelling from its own middle
  var lw=Math.min(2,1.2+S*.6)*ss((m-.3)/.5),T=[],B=[];cx.lineJoin='round';cx.strokeStyle='rgb('+BGC+')';
  if(m>0)for(g=0;g<G;g++){var E0=MD.e[g],E1=MD.e[g+1],n=0;
    for(i=0;i<360;i=i===358?359:i+2){k=meltK(i/359);if(k<=.24)break;q=m<1?ez((k-.24)/.76):1;var mid=(E0[i]+E1[i])/2,hf=(E1[i]-E0[i])/2*q;P(MX(i),mid-hf);T[n*2]=X;T[n*2+1]=Y;P(MX(i),mid+hf);B[n*2]=X;B[n*2+1]=Y;n++}
    if(n<2)continue;cx.beginPath();for(i=0;i<n;i++)cx.lineTo(T[i*2],T[i*2+1]);for(i=n-1;i>=0;i--)cx.lineTo(B[i*2],B[i*2+1]);cx.closePath();cx.fillStyle='rgb('+GB[MD.k[g]]+')';cx.fill();if(lw>.05){cx.lineWidth=lw;cx.stroke()}}
  if(m>=1)return;
  // the threads the planets land on
  var ta=.7*(1-ss((m-.75)/.25))*(MG&&MG.dir<0?ss(m*4):1),end=w*1.08*MZ;cx.lineWidth=1.25;cx.lineCap='round';
  if(ta>0)for(g=0;g<G;g++){var F0=MD.e[g],F1=MD.e[g+1],pen=false;cx.beginPath();
    for(i=0;i<360&&i<=end;i+=2){if((F1[i]-F0[i])*S<.35){pen=false;continue}P(MX(i),(F0[i]+F1[i])/2);if(pen)cx.lineTo(X,Y);else cx.moveTo(X,Y);pen=true}
    cx.strokeStyle='rgba('+GB[MD.k[g]]+','+ta+')';cx.stroke()}
  if(m<=0)return;
  // the planets as drops of paint: a round drop in the genre's colour that runs out along its layer and never leaves it
  var N=14,CS=MD.cs;if(!CS){CS=MD.cs=[];for(j=0;j<=N;j++)CS[j]=-Math.cos(Math.PI*j/N)}
  for(var si=0;si<stars.length;si++){var s=stars[si];k=meltK(s.mu);if(k<=0||k>=1||!s.sk)continue;g=s.gi;c=GB[MD.k[g]];
    var x=s.sx,y=s.sy,sk=s.sk,r=Math.max(radius(s)*sk,1.4),e=ez((k-.08)/.72),pw=.5+e,L=r+e*(r*1.3+2400*sk*.028),mi=s.mu*359,a0=ME(g,mi),a1=ME(g+1,mi),f=a1-a0>.01?Math.max(.1,Math.min(.9,(s.my-a0)/(a1-a0))):.5;
    if(x<-L||x>W+L||y<-r-60||y>H+r+60)continue;
    var hi=.3*Math.sin(Math.PI*Math.min(1,k/.85)),a=ss(k/.2);cx.fillStyle='rgba('+Math.round(c[0]+(255-c[0])*hi)+','+Math.round(c[1]+(255-c[1])*hi)+','+Math.round(c[2]+(255-c[2])*hi)+','+a+')';cx.beginPath();
    if(e<=0){cx.arc(x,y,r,0,7);cx.fill();continue}
    for(j=0;j<=N;j++){var t=CS[j],i2=Math.max(0,Math.min(359,mi+t*L/(2400*sk)*359)),dx=(i2-mi)/359*2400*sk,b0=ME(g,i2),b1=ME(g+1,i2),yl=b0+f*(b1-b0),hc=r*Math.pow(Math.max(0,1-t*t),pw),lim=Math.max(.5,Math.min(yl-b0,b1-yl)*sk-.4),hh=hc+(Math.min(hc,lim)-hc)*e,yc=y+(yl-(a0+f*(a1-a0)))*sk*e;T[j*2]=x+dx;T[j*2+1]=yc-hh;B[j*2]=x+dx;B[j*2+1]=yc+hh}
    for(j=0;j<=N;j++)cx.lineTo(T[j*2],T[j*2+1]);for(j=N;j>=0;j--)cx.lineTo(B[j*2],B[j*2+1]);cx.closePath();cx.fill()}
  cx.lineCap='butt'}
function setLay(v,then){endGrow();stop();if(v===lay&&!(MG&&MG.dir<0)){if(then)then();return}
  if(lay==='gen'&&MG){if(v==='gen'){MG.dir=1;MG.then=MG.to=null;nuPaint();return}MG.to=v;MG.dir=-1;MG.then=function(){setLay(v,then)};if(!still){closeCard();nuPaint();kick();return}MG=null}
  if(v==='gen'&&!(MD&&MD.at===W+'x'+H&&RV)){river(function(){meltData(function(){MD.at=W+'x'+H;setLay(v,then)})});return}
  river(function(){
  var up=v!=='sky',ge=v==='gen',R=v==='river'?RV.r:ge?.8:1;MG=null;stars.forEach(function(s){s.tx=ge?s.mx:up?s.rx:s.hx;s.ty=ge?s.my:up?s.ry:s.hy;s.tz=up?0:s.hz});closeCard();nuYear='';lay=v;GA=ge?MD.l:up?RV.g:meta.gal;LG=ge?MD.lm:up?RV.m:gal;specks=null;bk=[];shot=null;hover=null;hoverG=null;hoverM=null;
  if(!up&&!LITE&&!PHONE){PV=[(W/2-TX)/S,(H/2-TY)/S,0];d3=true}
  stars.forEach(function(s){s.ax=s.x;s.ay=s.yy;s.az=s.z;s.x=s.tx;s.yy=s.ty;s.z=s.tz;s.dl=ge?s.mu*.5:((s.rx+1000)/2000)*.35});
  layA={t:performance.now(),up:up,R:R,d:ge?2000:1500,sp:ge?.5:.65,yaw:yaw%(Math.PI*2),pitch:pitch,r:layR,then:then};if(layA.yaw>Math.PI)layA.yaw-=Math.PI*2;if(layA.yaw<-Math.PI)layA.yaw+=Math.PI*2;
  if(ge)MG={m:0,w:0,dir:1,on:false};if(ge)$('hint').classList.add('off');fit(true);if(still)layEnd();else{layP=0;stars.forEach(function(s){s.x=s.ax;s.yy=s.ay;s.z=s.az});kick()}nuPaint()})}
function layEnd(){var A=layA;layA=null;layP=1;layR=A.R;stars.forEach(function(s){s.x=s.tx;s.yy=s.ty;s.z=s.tz});if(lay==='gen'){if(!MG)MG={m:0,w:0,dir:1};MG.on=true;if(still){MG.m=1;MG.w=1}}
  yaw=A.up?0:.45;pitch=A.up?0:-.3;if(A.up&&d3){S=fly?fly.b.S:S;TX=W/2-PV[0]*S;TY=H/2-PV[1]*S;if(fly){TX=fly.b.TX;TY=fly.b.TY;fly=null}d3=false}BX=A.up?TX:0;BY=A.up?TY:0;draw();if(A.then)A.then()}
function layTick(now){if(!layA)return;var A=layA,p=(now-A.t)/A.d,e=lay==='gen'?ez:function(q){q=Math.max(0,Math.min(1,q));return q*q*(3-2*q)},i,s,q,t=e(lay==='gen'?p*1.5:p);if(p>=1){layEnd();return}
  if(MG&&p>=.42)MG.on=true;
  layP=Math.max(0,(p-.6)/.4);layR=A.r+(A.R-A.r)*t;yaw=A.yaw+((A.up?0:.45)-A.yaw)*t;pitch=A.pitch+((A.up?0:-.3)-A.pitch)*t;
  for(i=0;i<stars.length;i++){s=stars[i];q=e((p-s.dl)/A.sp);s.x=s.ax+(s.tx-s.ax)*q;s.yy=s.ay+(s.ty-s.ay)*q;s.z=s.az+(s.tz-s.az)*q}}
function yearIn(k){endFlow();var g=RV.m[k];nuYear=k;nuUsed=true;go(Math.min(W/420,(H-300)/(g.lr*2)),g.x,g.y,true);kick();nuPaint()}
/* The river plays itself (Alex, 29 Dec 2026: Watch it grow and Years are one view). Flat, never 3D. Each year is named once, its artists pop, the river grows to the right and the camera stays with the newest year; at the end it pans out to the whole river.
   A touch takes the camera over, the river keeps growing. Reduce motion: the camera stands still and shows the whole river from the start. */
var flow=null;
function playRiver(){
  if(film)endFilm();endTour();if(pgOn)hidePage();if(tlOn)tl.close();if(yrs)setYrs(false);if(picked())all();
  if(lay!=='river'){setLay('river',playRiver);return}
  endGrow();stop();closeCard();sel=null;nuYear='';nuUsed=true;fly=null;GT4={};stars.forEach(function(s){s.bt=0});RV.g.forEach(function(g){g.bo=0});
  var g=RV.g[0];flow={i:-1,el:0,d:0,q:[],n:0,follow:!still,x:g.x,y:g.y,s:flowZoom(g)};if(still)fit(false);lastT=0;$('hint').classList.add('off');nuPaint();kick()}
function flowZoom(g){return Math.max(W<760?.8:1,Math.min(W<760?1.8:2.3,(H-(W<760?420:300))/(g.lr*1.9)))}
function flowTick(now){
  if(!flow)return;var F=flow,dt=lastT?Math.min(100,now-lastT):0,L=RV.g,g;F.el+=dt;
  while(F.n<F.q.length&&F.el>=F.q[F.n][1]){F.q[F.n++][0].bt=now}
  if(F.el>=F.d){F.i++;F.el=0;if(F.i>=L.length){var f=F.follow;endFlow();if(f)panOut();return}
    g=L[F.i];GT4[g.k]=now;var A=stars.filter(function(s){return s.yk===g.k}).sort(function(a,b){return a.b-b.b});
    F.d=700+135*Math.sqrt(A.length)+(F.i===L.length-1?1500:0);var span=(F.i===L.length-1?F.d-1500:F.d)*.8;F.q=A.map(function(s,n){return [s,150+n/A.length*span]});F.n=0}
  g=L[F.i];var k=1-Math.exp(-dt/260);L.forEach(function(q,i){q.bo+=((i===F.i?1:0)-q.bo)*k});
  if(!F.follow)return;k=1-Math.exp(-dt/650);F.s*=Math.pow(flowZoom(g)/F.s,k);F.x+=(g.x-(W<760?.08:.12)*W/F.s-F.x)*k;F.y+=(g.y-(W<760?50:24)/F.s-F.y)*k;
  S=F.s;TX=W/2-F.x*S;TY=H/2-F.y*S}
function endFlow(){if(!flow)return;flow=null;stars.forEach(function(s){s.bt=1});RV.g.forEach(function(g){g.bo=0});nuPaint()}
function panOut(){fit(true);if(fly)fly.d=2800;kick()}
/* one artist found in the river */
function inRiver(s){hidePage();if(tlOn)tl.close();setLay('river',function(){sel=s;nuUsed=true;go(W<760?1:1.25,s.x,s.yy,true);kick();setTimeout(function(){if(sel===s){sel=null;draw()}},6000)})}
function picked(){return lost||gp||night}
function all(){if(lost)setLost(false);if(gp)setGp(false);if(night)setNight(false);if(yrs)setYrs(false);nuPaint()}
function nuGo(v){if(v==='years'&&flow){endFlow();panOut();return}nuYear='';endTour();if(pgOn)hidePage();closeCard();if(v==='gen'){all();endGrow();if(tlOn)tl.close();nuFrom='gen';setLay('gen');nuPaint();return}if(tlOn)tl.close();nuFrom=v==='years'?'years':'sky';setLay(v==='years'?'river':'sky');nuPaint()}
function nuAt(){return pgOn?(pgNow.a?'sky':'gen'):tlOn?(tlAt==='gen'?'gen':nuFrom):lay==='gen'?(MG&&MG.to?(MG.to==='river'?'years':'sky'):'gen'):lay==='river'?'years':'sky'}
/* every other view, and where it is offered. 1 = also on phones. Three show at a time; one you have opened makes room for the next. */
function press(id){function f(){$(id).click();nuPaint()}f.id=id;return f}
/* on the second sky the words change with the business reading, so take them from the button itself */
function named(x){return x[1].id&&document.body.classList.contains('biz')?$(x[1].id).textContent:x[0]}
function view(v){function f(){nuFrom=nuAt();timeline(null,v)}f.v=v;return f}
var POOL={
  sky:[['Who I saw live',press('blive'),1],['Ask my music',press('bask'),1],['My ticket stubs',view('tickets'),1],['My lost loves',press('blost'),1],['Mix your own me',view('desk'),1],['Find your star',press('bmatch'),1],['My guilty pleasures',press('bgp'),1],['Where my artists are from',view('map'),1],['Songs I had to Shazam',press('bsz'),1],['Take the tour',press('btour'),1],['Night and day',press('bnight'),1],['Songs from here',press('bcorner')],['Every name, stacked',view('pl')],['The mountain',view('mt')],['Play the film',press('bfilm')],['Save a picture',press('bpic')]],
  years:[['Watch it grow',playRiver,1],['How much I listened',view('how'),1],['First listens each year',view('new'),1],['Waves of obsession',view('waves'),1],['How they became my favourites',view('cl'),1],['Zoom into a year',view('wo')],['Through the years',press('byears'),1],['Mountain by month',view('mo')]],
  gen:[['My music passport',view('passport'),1],['What I play at each hour',view('night'),1],['Who overtook whom',view('ov')],['My mixtapes',view('tapes'),1],['What came of my Shazams',view('sz')],['Around the clock',press('bclock')]]};
function pool(k){return POOL[k].filter(function(x){return (!LITE||x[2])&&!(tlOn&&x[1].v===tlAt)})}
function run(k,x){nuSeen[x[0]]=1;nuUsed=true;var at=k==='years'?'years':'sky';
  function f(){nuFrom=k;x[1]();nuFrom=k;nuPaint()}
  if(k==='sky'||x[0]==='Through the years'||x[0]==='Around the clock'){if(tlOn)tl.close();if(pgOn)hidePage();endGrow();if(x[0]!=='Who I saw live'&&picked())all();if(lay==='gen'||k==='sky'&&lay==='river'&&x[0]!=='Who I saw live'){setLay('sky',f);return}}f()}
/* the full list, one tap away in the small print */
function everyView(){openCard(function(b){b.appendChild(el('p','g','For the curious'));b.appendChild(el('h2',null,'Every view'));
  [['sky','Artists'],['years','Years'],['gen','Genres']].forEach(function(g){b.appendChild(el('h3',null,g[1]));var u=el('ul','nu-l');pool(g[0]).forEach(function(x){var li=el('li'),a=nuBtn('',named(x),function(){closeCard();run(g[0],x)});li.appendChild(a);u.appendChild(li)});b.appendChild(u)})})}
function nuBtn(c,t,f){var b=el('button',c,t);b.type='button';b.addEventListener('click',f);return b}
/* what else you could look at from here: three at most, and only once you have touched something */
function doors(){var at=nuAt(),o=[],s=pgOn&&pgNow.a;
  function to(t){return function(){[].forEach.call(document.querySelectorAll('.pg h3'),function(h){if(h.textContent===t)h.scrollIntoView({behavior:still?'auto':'smooth',block:'center'})})}}
  if(pgOn){if(!s)return o;o.push(['The year I played '+s.n+' most',function(){inRiver(s)}]);if(s.k)o.push(['Artists who sound related',to('From the same shelf')]);if((s.live||[]).some(function(c){return !c[2]}))o.push(['Every time I saw '+s.n+' live',to('Seen live')]);return o}
  if(flow)return [['Stop',function(){endFlow();panOut()}]];if(grow)return [['Stop',function(){endGrow();nuPaint()}]];if(!tlOn&&(picked()||yrs))return [['Everyone again',all]].concat(gp==='live'?[['My ticket stubs',view('tickets')]]:[]);
  var pl=at==='years'&&!tlOn;if(pl)o.push(['▶ Watch it grow',playRiver]);if(at==='gen'&&!tlOn){pl=true;o.push(['In depth',function(){timeline(null,'gen')}])}function mine(x){return x[1]!==playRiver}
  if(!nuUsed&&!tlOn)return o;var k=at,L=pool(k).filter(function(x){return mine(x)&&!nuSeen[x[0]]});if(L.length<3)L=pool(k).filter(function(x){return mine(x)&&nuSeen[x[0]]!==2}).slice(0,3);
  L.slice(0,(W<=760?2:3)-(pl?1:0)).forEach(function(x){o.push([named(x),function(){run(k,x)}])});if(nuYear)o[0]=['All the years',function(){nuYear='';fit(true);kick();nuPaint()}];
  return o}
function nuPaint(){if(!meta)return;if(!nuBox){nuBox=el('nav','nu-b');nuBox.setAttribute('aria-label','Views');document.body.appendChild(nuBox)}
  var m=document.querySelector('.nu-m');if(m)m.remove();nuBox.textContent='';document.body.classList.toggle('nu-gen',tlOn&&tlAt==='gen');var at=nuAt(),D=doors(),row=el('div','nu-d');
  D.forEach(function(x){row.appendChild(nuBtn('pill',x[0],x[1]))});if(D.length){var hd=pgOn&&document.querySelector('.pg-tt');if(hd){var od=hd.querySelector('.nu-d');if(od)od.remove();hd.appendChild(row)}else nuBox.appendChild(row)}
  var g=el('div','nu-t');g.setAttribute('role','group');[['sky','Artists'],['years','Years'],['gen','Genres']].forEach(function(x){var b=nuBtn('',x[1],function(){nuGo(x[0])});b.setAttribute('aria-pressed',at===x[0]?'true':'false');g.appendChild(b)});nuBox.appendChild(g);
  var h=document.querySelector('.head h1');if(lay==='river'){if(nuH==null)nuH=h.innerHTML;h.textContent='Every artist, in the year ';h.appendChild(el('em',null,'I played them most'));h.appendChild(document.createTextNode('.'))}else if(lay==='gen'){if(nuH==null)nuH=h.innerHTML;h.textContent='The same planets, melted into ';h.appendChild(el('em',null,'twelve genres'));h.appendChild(document.createTextNode('.'))}else if(nuH!=null){h.innerHTML=nuH;nuH=null}}
function nuStart(){document.body.classList.add('nu');var hd=document.querySelector('.head'),L=el('span','nu-f');hd.appendChild(nuBtn('pill nu-j','pleko jukebox',function(){nuFrom=nuAt();timeline(null,'juke')}));
  [['How this was made',function(){$('bhow').click()}],['Every view',everyView]].forEach(function(x){L.appendChild(nuBtn('nu-all',x[0],x[1]))});if(W<=760)hd.appendChild(L);else document.querySelector('.foot').appendChild(L);
  if(!PHONE&&!LITE){var s=nuBtn('btn nu-n','♪',function(){$('bsound').click()});s.setAttribute('aria-label','Sound: hear a star when you fly close to it');s.title='Sound';s.setAttribute('aria-pressed','false');$('bsound').addEventListener('click',function(){s.setAttribute('aria-pressed',snd?'true':'false')});document.querySelector('.tools').appendChild(s)}
  function used(){if(!nuUsed&&!film){nuUsed=true;nuPaint()}}addEventListener('sky-words',nuPaint);cv.addEventListener('pointerup',used);cv.addEventListener('wheel',used,{passive:true});nuPaint()}
/* pictures from Spotify (album covers, artist photos), fetched only when needed */
var thumbs={},queue=[],busy=0;
function thumb(kind,id,cb){
  if(!id)return null;var k=kind+'/'+id,t=thumbs[k];
  if(t){if(t.img)return t.img;if(cb&&t.wait)t.wait.push(cb);return null}
  t=thumbs[k]={wait:cb?[cb]:[]};queue.push(k);pump();return null;
}
/* Artist photos for everyone else come from Deezer's public search, looked up by name only when a star gets big.
   Deezer only answers as a script, so the lookup runs inside a locked box (a sandboxed frame with no access to this page)
   and only a picture address that matches Deezer's own pattern is accepted back. */
var dzBox=null,dzWait={},dzN=0;
function dzAsk(name,cb){
  if(!dzBox){dzBox=document.createElement('iframe');dzBox.setAttribute('sandbox','allow-scripts');dzBox.setAttribute('aria-hidden','true');dzBox.tabIndex=-1;dzBox.style.cssText='position:absolute;width:0;height:0;border:0;visibility:hidden';
    dzBox.srcdoc='<script>var N=function(s){return s.toLowerCase().normalize("NFD").replace(/[\\u0300-\\u036f]/g,"").replace(/&/g,"and").replace(/[^a-z0-9]/g,"")};addEventListener("message",function(e){var q=e.data.q,k=e.data.k,cb="c"+k,s=document.createElement("script"),fin=function(u){parent.postMessage({dz:k,u:u||""},"*");s.remove();delete window[cb]};window[cb]=function(r){var a=(r.data||[]).filter(function(x){return N(x.name)===N(q)})[0];fin(a&&a.picture_medium)};s.onerror=function(){fin("")};s.src="https://api.deezer.com/search/artist?limit=5&output=jsonp&callback="+cb+"&q="+encodeURIComponent(q);document.head.appendChild(s)})<\/script>';
    dzBox.onload=function(){dzBox.ok=true;(dzBox.q||[]).forEach(function(m){dzBox.contentWindow.postMessage(m,'*')});dzBox.q=null};dzBox.q=[];document.body.appendChild(dzBox);
    addEventListener('message',function(e){if(e.source!==dzBox.contentWindow||!e.data||!dzWait[e.data.dz])return;var f=dzWait[e.data.dz];delete dzWait[e.data.dz];f(/^https:\/\/cdn-images\.dzcdn\.net\/images\/artist\/[0-9a-f]{32}\/[0-9x\-]+\.jpg$/.test(e.data.u)?e.data.u:'')})}
  var k=++dzN,m={q:name,k:k};dzWait[k]=cb;setTimeout(function(){if(dzWait[k]){delete dzWait[k];cb('')}},12000);
  if(dzBox.ok)dzBox.contentWindow.postMessage(m,'*');else dzBox.q.push(m)}
function pump(){
  while(busy<4&&queue.length){(function(k){busy++;
    var done=function(img){var t=thumbs[k];t.img=img;busy--;if(img){(t.wait||[]).forEach(function(f){f(img)});kick();if(still)draw()}t.wait=null;pump()};
    if(k.slice(0,3)==='pc/'){var pv=k.slice(3),im0=new Image();im0.crossOrigin='anonymous';im0.onload=function(){done(im0)};im0.onerror=function(){done(null)};im0.src=/^[0-9a-f]{32}$/.test(pv)?'https://cdn-images.dzcdn.net/images/artist/'+pv+'/250x250-000000-80-0-0.jpg':pv;return}
    if(k.slice(0,3)==='dz/'){dzAsk(k.slice(3),function(u){if(!u)return done(null);var im=new Image();im.crossOrigin='anonymous';im.onload=function(){done(im)};im.onerror=function(){done(null)};im.src=u});return}
    fetch(SP+'oembed?url='+encodeURIComponent(SP+k)).then(function(r){return r.json()}).then(function(d){
      if(!d.thumbnail_url)return done(null);var im=new Image();im.onload=function(){done(im)};im.onerror=function(){done(null)};im.src=d.thumbnail_url;
    }).catch(function(){done(null)});
  })(queue.shift())}
}

function size(){DPR=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*DPR;cv.height=H*DPR;draw()}
function fit(animate){
  var a=stars.filter(function(s){return s.g!=='?'}),x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
  a.forEach(function(s){x0=Math.min(x0,s.x-s.r);x1=Math.max(x1,s.x+s.r);y0=Math.min(y0,s.yy-s.r);y1=Math.max(y1,s.yy+s.r)});
  if(lay==='gen'){x0=-1290;x1=1230;y0=-MD.hw/2;y1=MD.hw/2+30/MD.s0}
  if(lay==='river'&&RV)RV.g.forEach(function(g){x0=Math.min(x0,g.x-60);x1=Math.max(x1,g.x+60)});
  var on=yrs||!!grow,top=W<760?(on?165:170):lay==='gen'?120:190,bot=(lay!=='sky'?150:110)+(on&&W<=760?264:0);
  var s=Math.min((W-60)/(x1-x0),(H-top-bot)/(y1-y0));
  MID=[(x0+x1)/2-(on&&W>760&&lay==='sky'?Math.min(130,W*.08)/s:0),(y0+y1)/2];
  if(d3&&lay==='sky'){go(s*.9,MID[0],MID[1]+(bot-top)/2/s,animate,0);return}
  go(s,(x0+x1)/2,(y0+y1)/2+(bot-top)/2/s,animate);
}
var fly=null;
function go(s,wx,wy,animate,wz){
  var t={S:s,TX:W/2-wx*s,TY:H/2-wy*s,P:[wx,wy,wz||0]};
  if(!animate||still){S=t.S;TX=t.TX;TY=t.TY;PV=t.P;draw();return}
  fly={a:{S:S,TX:TX,TY:TY,P:PV.slice()},b:t,t0:performance.now(),d:d3?1300:900};
}
function zoomAt(f,px,py){
  if(flow)flow.follow=false;
  var n=Math.max(.12,Math.min(24,S*f));f=n/S;
  if(d3){S=n;fly=null;draw();return}
  TX=px-(px-TX)*f;TY=py-(py-TY)*f;S=n;fly=null;draw();
}
function project(){
  var i,o,list=stars.concat(GA);if(you)list.push(you);
  if(!d3){for(i=0;i<list.length;i++){o=list[i];o.sx=o.x*S+TX;o.sy=(o.yy!=null?o.yy:o.y)*S+TY;o.sk=S;o.fade=1}order=stars;if(lay==='gen'&&MG)stars.forEach(function(s){s.fade=meltFade(s)});else if(lay==='gen')stars.forEach(function(s){s.fade=0});return}
  var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),Dw=1100/S+300,oy=(W<760&&$('card').classList.contains('on'))?116-H/2:0;
  for(i=0;i<list.length;i++){o=list[i];
    var vx=o.x-PV[0],vy=(o.yy!=null?o.yy:o.y)-PV[1],vz=o.z-PV[2];
    var x1=vx*cy+vz*sy,z1=-vx*sy+vz*cy,y1=vy*cp-z1*sp,z2=vy*sp+z1*cp;
    if(Dw+z2<80){o.sx=-99999;o.sy=-99999;o.sk=0;o.fade=0;o.dz=z2;continue}
    var k=Dw/(Dw+z2);o.sx=W/2+x1*S*k;o.sy=H/2+oy+y1*S*k;o.sk=S*Math.min(k,1.5);o.dz=z2;o.fade=k>1.5?Math.max(.06,1-(k-1.5)*1.6):Math.max(.3,Math.min(1,1-z2/2400));
  }
  order=stars.slice().sort(function(a,b){return b.dz-a.dz});
  if(lay==='gen'&&MG)stars.forEach(function(s){s.fade*=meltFade(s)});
}
function hoursIn(s){return year?(s.y[year]||0):s.h}
function radius(s){
  if(grow){if(!s.bt)return 0;if(grow<2008&&s.b<2008)return Math.max(11-8.5*Math.max(0,Math.min(1,(grow-2005.5)/2.5)),grown(s));return grown(s)}
  if(flow&&!s.bt)return 0;
  if(!year)return s.r*layR;
  var h=s.bt>performance.now()?0:s.y[year]||0;
  return h?3+2.6*Math.sqrt(h):Math.max(2.5,s.r*.3);
}
function grown(s){var gy=Math.floor(grow),c=s.cum[gy]||0,c0=Math.floor(s.b)===gy?0:s.cum[gy-1]||0,b0=Math.floor(s.b)===gy?s.b-gy:0;c=c0+(c-c0)*Math.max(0,(grow-gy-b0)/(1-b0));return c>0?Math.max(1.2,s.r*Math.sqrt(c/s.h)):s.b<2010.6?1.8:0}

/* A new star is a little big bang (Alex, 28 Dec 2026): it pops like popcorn, then threads shoot out to the stars it is related to.
   s.b = when it arrived, s.kin = up to three relatives that were already there (same style first, then subgenre, then genre). s.bt = the moment it pops on screen. */
var T0=1996,POP=420,FLY=340,kinT=0;
function family(){
  var L=stars.filter(function(s){return s.k}).sort(function(a,b){return a.b-b.b});
  stars.forEach(function(s){s.kin=[];s.bt=1});
  L.forEach(function(s,i){var c=[],j,q,lv,d;for(j=0;j<i;j++){q=L[j];if(q.k[0]!==s.k[0]||q.k[1]!==s.k[1])continue;lv=q.k[2]!==s.k[2]?2:q.k[3]!==s.k[3]?1:0;d=Math.hypot(q.x-s.x,q.yy-s.yy);c.push([lv*160+d,q,d])}
    c.sort(function(a,b){return a[0]-b[0]});s.kin=c.filter(function(x,n){return n===0||x[2]<380}).slice(0,3).map(function(x){return x[1]})})}
function age(s,now){return still||!s.bt?1e6:now-s.bt}
function popScale(a){if(a>=POP)return 1;var t=a/POP;return t<.3?1.7*(1-Math.pow(1-t/.3,3)):1+.7*Math.exp(-(t-.3)*5.5)*Math.cos((t-.3)*11)*(1-(t-.3)/.7)}
/* one thread, drawn from the new star outwards; while it flies it has a bright head and a tail */
function strand(x,y,gx,gy,p,col,al,k){
  if(p<=0)return null;var mx=(x+gx)/2+(gy-y)*k,my=(y+gy)/2-(gx-x)*k;
  function at(t){var u=1-t;return [u*u*x+2*u*t*mx+t*t*gx,u*u*y+2*u*t*my+t*t*gy]}
  if(p>=1){cx.strokeStyle='rgba('+col+','+al+')';cx.beginPath();cx.moveTo(x,y);cx.quadraticCurveTo(mx,my,gx,gy);cx.stroke();return null}
  p=1-Math.pow(1-p,2);var h=at(p),q=at(Math.max(0,p-.4)),r=at(Math.max(0,p-.2)),lg;
  cx.strokeStyle='rgba('+col+','+al+')';cx.beginPath();cx.moveTo(x,y);cx.quadraticCurveTo(x+(mx-x)*p,y+(my-y)*p,h[0],h[1]);cx.stroke();
  lg=cx.createLinearGradient(q[0],q[1],h[0],h[1]);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(1,'rgba(255,250,230,.95)');cx.strokeStyle=lg;cx.lineWidth=2.2;cx.beginPath();cx.moveTo(q[0],q[1]);cx.quadraticCurveTo(r[0],r[1],h[0],h[1]);cx.stroke();cx.lineWidth=1;
  cx.fillStyle='#fff';cx.beginPath();cx.arc(h[0],h[1],2.2,0,7);cx.fill();return h}
function kinLines(now){
  var end=grow?1:year?1:Math.max(0,1-(now-kinT)/1200);if(!end||lost||night||gp)return;
  for(var i=0;i<stars.length;i++){var s=stars[i],a;if(!s.kin.length||!s.sk||(grow?!s.bt:year&&s.f!==year))continue;a=age(s,now);if(a<60)continue;
    for(var j=0;j<s.kin.length;j++){var q=s.kin[j];if(!q.sk||(grow?!q.bt:year&&(q.f>year||q.bt>now)))continue;
      var p=(a-60-j*50)/FLY,hd=strand(s.sx,s.sy,q.sx,q.sy,p,s.c,(year?.5:.3)*end*Math.min(s.fade,q.fade)*(p<1?1:Math.max(.25,Math.min(1,110/Math.hypot(s.sx-q.sx,s.sy-q.sy)))),j%2?-.12:.12);
      if(!j&&p>0&&p<1.9)flash(s.n,(hd||[q.sx])[0],(hd||[0,q.sy])[1],p<1?1:1-(p-1)/.9);
      if(p>1&&p<1.7){var f=(p-1)/.7;cx.strokeStyle='rgba('+s.c+','+(1-f)*.8+')';cx.beginPath();cx.arc(q.sx,q.sy,radius(q)*q.sk+3+f*8,0,7);cx.stroke()}}}}
function bangs(now){
  if(still||(!grow&&!year&&!flow)||lost||night||gp)return;
  for(var i=0;i<stars.length;i++){var s=stars[i];if(!s.bt||!s.sk||(!grow&&!flow&&s.f!==year))continue;var a=age(s,now);if(a<0||a>520)continue;
    var t=a/520,e=1-Math.pow(1-t,3),x=s.sx,y=s.sy,r=radius(s)*s.sk,k=Math.max(.6,Math.min(1.6,s.sk/.5)),j;if(x<-60||y<-60||x>W+60||y>H+60)continue;
    if(t<.35){cx.fillStyle='rgba(255,252,238,'+(1-t/.35)*.95+')';cx.beginPath();cx.arc(x,y,(r+4*k)*(.6+t*2),0,7);cx.fill()}
    cx.strokeStyle='rgba('+s.c+','+(1-t)*.9+')';cx.lineWidth=2.4*(1-t)+.4;cx.beginPath();cx.arc(x,y,r+3+e*20*k,0,7);cx.stroke();
    cx.fillStyle='rgba(255,250,230,'+(1-t)+')';for(j=0;j<6;j++){var an=s.ph+j*1.047,d=r+2+e*(17+(j*7%5)*3)*k;cx.beginPath();cx.arc(x+Math.cos(an)*d,y+Math.sin(an)*d,1.7*(1-t)+.3,0,7);cx.fill()}cx.lineWidth=1}}
/* one year picked with the slider or the play button: its new stars pop one after another, all within a second */
function popYear(){
  var now=performance.now(),L=stars.filter(function(s){return s.f===year});stars.forEach(function(s){s.bt=1});if(still||!year)return;
  L.sort(function(a,b){return a.b-b.b}).forEach(function(s,i){s.bt=now+60+i/L.length*Math.min(850,L.length*45)})}

/* shooting stars: songs played 100 times or more, in their biggest year */
var shoots=[];
function launch(){
  shoots=[];if(!year||still||lost)return;
  var now=performance.now();
  meta.shoot.filter(function(x){return x[3]===year}).slice(0,6).forEach(function(x,i){
    var s=byName[x[0]];if(s)shoots.push({s:s,t:x[1],c:x[2],t0:now+500+i*1100,a:-0.5-((i*37)%10)/10});
  });
}

/* Background (Alex chose A + B, 28 Dec 2026): a soft glow plus the faint lines of a sky globe. Both follow the camera. */
function bgRot(x,y,z,ya,pi){var cy=Math.cos(ya),sy=Math.sin(ya),cp=Math.cos(pi),sp=Math.sin(pi),x1=x*cy+z*sy,z1=-x*sy+z*cy;return [x1,y*cp-z1*sp,y*sp+z1*cp]}
function bgLine(pts,ya,pi,F,al){var on=false;cx.beginPath();for(var i=0;i<pts.length;i++){var q=bgRot(pts[i][0],pts[i][1],pts[i][2],ya,pi);if(q[2]<.08){on=false;continue}var X=W/2+q[0]/q[2]*F,Y=H/2+q[1]/q[2]*F;if(on)cx.lineTo(X,Y);else cx.moveTo(X,Y);on=true}cx.strokeStyle='rgba(143,246,208,'+al+')';cx.stroke()}
/* The sky changes colour with where you look (Alex, 28 Dec 2026): teal at home, then plum, berry, burnt orange, gold and moss, and round to teal again.
   In 3D it follows the turn, on the flat map it follows where you are. All six are about as dark as the teal, so the text stays readable. */
var SKY=[[0,101,101],[98,40,88],[132,38,62],[150,62,14],[132,92,8],[66,96,36]],BGC='0,101,101',BGD='0,82,82',BGU=0,bgSaid='',bgT=0;
function skyAt(u){u=((u%1)+1)%1*SKY.length;var i=Math.floor(u),f=u-i,a=SKY[i%6],b=SKY[(i+1)%6];f=f*f*(3-2*f);return a.map(function(v,k){return v+(b[k]-v)*f})}
function tone(c,m,add){return c.map(function(v){return Math.round(Math.min(255,v*m+(add||0)))}).join(',')}
function skyColour(now){
  if(d3)BGU=(yaw-.45)/(Math.PI*2)+(pitch+.3)/(Math.PI*4);
  else{var dx=(W/2-TX)/S-MID[0],dy=(H/2-TY)/S-MID[1],d=Math.hypot(dx,dy),k=d?Math.max(0,d-70)/d:0;BGU=(dx*k+dy*k*.6)/2400}
  var c=skyAt(BGU);BGC=tone(c,1);BGD=tone(c,.81);
  if(bgSaid!==BGC&&now-bgT>90){bgSaid=BGC;bgT=now;var st=document.documentElement.style;st.setProperty('--sky',BGC);st.setProperty('--sky-deep',BGD)}}
function drawBg(){
  var ya=d3?yaw:-(TX-BX)/1400,pi=d3?pitch:(TY-BY)/1400,F=Math.max(W,H)*.75,i,j,g,pts,lo,la;
  var gx=W/2-Math.sin(ya)*W*.55,gy=H/2+Math.sin(pi)*H*.6,R=Math.max(W,H)*.8;
  g=cx.createRadialGradient(gx,gy,0,gx,gy,R);var hi=tone(skyAt(BGU+.07),1.25,38),lo2=tone(skyAt(BGU-.07),.55);g.addColorStop(0,'rgba('+hi+',.42)');g.addColorStop(.5,'rgba('+hi+',.14)');g.addColorStop(1,'rgba('+hi+',0)');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  gx=W-gx;gy=H-gy;g=cx.createRadialGradient(gx,gy,0,gx,gy,R);g.addColorStop(0,'rgba('+lo2+',.42)');g.addColorStop(1,'rgba('+lo2+',0)');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  cx.lineWidth=1;
  for(i=0;i<12;i++){pts=[];for(j=-80;j<=80;j+=5){lo=i*Math.PI/6;la=j*Math.PI/180;pts.push([Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo)])}bgLine(pts,ya,pi,F,.1)}
  for(i=-60;i<=60;i+=30){pts=[];for(j=0;j<=360;j+=5){la=i*Math.PI/180;lo=j*Math.PI/180;pts.push([Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo)])}bgLine(pts,ya,pi,F,i?.1:.2)}
}
/* A faint aurora behind every genre, each in its own colour (Alex, 28 Dec 2026), so you see which stars belong together. */
var GC={a:'245,96,122',e:'91,141,239',p:'255,157,196',d:'255,200,61',h:'255,107,44',t:'142,124,255',s:'217,70,59',r:'111,214,255',f:'168,214,92',m:'216,230,242',j:'201,138,62',l:'46,230,168'};
/* while the sky grows, a genre's name and glow wait for its fourth artist, then fade in (Alex, 29 Dec 2026) */
var GN4={},GT4={};
function gin(k,now){return !grow&&!flow?1:!GT4[k]?0:still?1:Math.min(1,(now-GT4[k])/(flow?450:1200))}
function aurora(tw){
  if(lay==='gen'||lost||night||gp)return;var i,j,g,R,x,y,q,a;
  for(i=0;i<GA.length;i++){g=GA[i];if(!g.sk||!GC[g.k]||!gin(g.k,performance.now()))continue;R=(g.lr*1.15+50)*g.sk;a=.14*layP*gin(g.k,performance.now())*g.fade*Math.max(.35,Math.min(1,1.6-S*.5));
    for(j=0;j<2;j++){x=g.sx+Math.sin(tw/2+i*1.7+j*2.6)*R*.16;y=g.sy+Math.cos(tw/2+i*2.3+j*1.9)*R*.12;if(x<-R||y<-R||x>W+R||y>H+R)continue;
      q=cx.createRadialGradient(x,y,0,x,y,R*(j?.75:1));q.addColorStop(0,'rgba('+GC[g.k]+','+a+')');q.addColorStop(.55,'rgba('+GC[g.k]+','+a*.45+')');q.addColorStop(1,'rgba('+GC[g.k]+',0)');cx.fillStyle=q;cx.fillRect(x-R,y-R,R*2,R*2)}}}
/* Glitter (Alex, 29 Dec 2026: "a little bit more glitter or spark... not so spacey"): a few blinking glints on the big stars, fine specks in each genre's glow, a short sparkle trail behind the shooting star. Never on phones or under reduce motion. */
var GLIT=!still&&!LITE&&!PHONE,specks=null,trail=[],trT=0;
function calm(){return lay==='gen'||!GLIT||grow||flow||year||lost||night||gp}
function rnd(n){n=Math.sin(n*127.1+311.7)*43758.5453;return n-Math.floor(n)}
function glitter(tw,now){
  if(calm())return;var i,j,g,k,b;
  if(!specks){specks=[];for(i=0;i<GA.length;i++){g=GA[i];if(!GC[g.k])continue;var own=stars.filter(function(s){return (lay==='river'?s.yk:s.g)===g.k}),n=Math.min(70,18+Math.round(own.length*.5));
    for(j=0;j<n;j++){k=i*1000+j;var u=rnd(k)*2-1,a=rnd(k+.3)*6.283,q=Math.sqrt(1-u*u),R=.35+.75*Math.sqrt(rnd(k+.6)),s=own[Math.floor(rnd(k+.9)*own.length)];
      specks.push([g,Math.cos(a)*q*R,u*R*.85,Math.sin(a)*q*R,s?s.c:GC[g.k],rnd(k+.2)*6.283,1+Math.floor(rnd(k+.4)*2)])}}}
  var cy=Math.cos(yaw),sy=Math.sin(yaw),z=Math.min(1.5,.8+S*.25);
  for(i=0;i<specks.length;i++){b=specks[i];g=b[0];if(!g.sk)continue;var X=d3?b[1]*cy-b[3]*sy:b[1],l=(g.lr*1.1+30)*g.sk,x=g.sx+X*l,y=g.sy+b[2]*l;
    if(x<0||y<0||x>W||y>H)continue;
    var c=Math.pow(Math.max(0,Math.sin(tw*b[6]+b[5]+(d3?yaw*5:0))),10); // catches the light now and then
    cx.globalAlpha=(.24+.5*c)*g.fade;cx.fillStyle='rgb('+b[4]+')';if(c<.05)cx.fillRect(x-z*.6,y-z*.6,z*1.2,z*1.2);else{cx.beginPath();cx.arc(x,y,z*(.8+.5*c),0,7);cx.fill()}
    if(c>.25)glint(x,y,z*4.2*c,c*.85*g.fade)}
  cx.globalAlpha=1}
/* five blinks per six seconds, each on another big star */
function blinks(now){
  if(calm()||fly)return;
  for(var i=0;i<5;i++){var q=now/6000+i/5,n=Math.floor(q),p=(q-n)/.24;if(p>=1)continue;if(!bk[i]||bk[i][0]!==n)bk[i]=[n,bigOne(n*5+i)];var s=bk[i][1];if(!s||!s.sk)continue;
    var r=radius(s)*s.sk,a=Math.sin(p*Math.PI);glint(s.sx-r*.6,s.sy-r*.6,Math.min(26,9+r*.42)*a,a)}}
var bk=[];
function bigOne(k){var L=order.filter(function(s){return s.sk&&s.g!=='?'&&s.fade>.5&&radius(s)*s.sk>7&&s.sx>10&&s.sx<W-10&&s.sy>10&&s.sy<H-10});return L[Math.floor(rnd(k)*L.length)]}
function sparkle(h,c,now){
  if(calm())return;
  if(h&&now-trT>26){trT=now;trail.push([h[0]+(Math.random()-.5)*9,h[1]+(Math.random()-.5)*9,now,(Math.random()-.5)*14,6+Math.random()*12,c,1+Math.random()*1.6])}
  for(var i=trail.length-1;i>=0;i--){var t=trail[i],p=(now-t[2])/1100;if(p>=1){trail.splice(i,1);continue}
    var x=t[0]+t[3]*p,y=t[1]+t[4]*p*p,a=(1-p)*(.6+.4*Math.sin(p*14+t[6]*9));cx.globalAlpha=a;cx.fillStyle='rgb('+(i%2?'255,253,244':t[5])+')';cx.beginPath();cx.arc(x,y,t[6]*(1-p*.5),0,7);cx.fill();if(i%3===0)glint(x,y,t[6]*3.4*(1-p),a)}
  cx.globalAlpha=1}
/* the name of an artist, for a blink, next to its shooting star */
function flash(n,x,y,al){if(al<=0)return;cx.globalAlpha=Math.min(1,al);cx.font='500 16px "Literata",Georgia,serif';cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=3;cx.strokeStyle='rgba('+BGC+',.8)';cx.strokeText(n,x,y-16);cx.fillStyle='#FFFDF4';cx.fillText(n,x,y-16);cx.globalAlpha=1;cx.lineWidth=1}
/* TRY-OUT, only with ?hints=1 (Alex, 29 Dec 2026): on the turning sky one small card at a time says what you can do, with a thin arrow to a real star, genre or button. Any touch sends it away; it comes back after ten quiet seconds. */
var HINT=/[?&]hints=1/.test(location.search),wh=null;
function whisper(now){
  if(!wh){if(!d3)return;var b=el('div','whi'),g=document.createElementNS('http://www.w3.org/2000/svg','svg');g.setAttribute('class','whi-s');g.setAttribute('aria-hidden','true');g.innerHTML='<path class="whi-l" pathLength="1"/><path class="whi-h"/>';document.body.appendChild(g);document.body.appendChild(b);$('hint').classList.add('off');wh={b:b,g:g,i:0,t:now+1500,on:false,lt:lastTouch}}
  var ok=d3&&now-lastTouch>(wh.touched?10000:4000)&&!fly&&!grow&&!yrs&&!year&&!film&&ti<0&&lay==='sky'&&!gp&&!lost&&!night&&!sel&&!$('card').classList.contains('on');
  if(lastTouch!==wh.lt){wh.lt=lastTouch;wh.touched=true}
  if(!ok){if(wh.on)whOff(now,0);return}
  if(!wh.on){if(now<wh.t)return;
    for(var n=0;n<6;n++){var w=whPick(wh.i++%6);if(w)break}if(!w)return;
    wh.w=w;var p=w.at();if(!p){wh.t=now+300;return}wh.b.textContent=w.say;wh.on=true;wh.t0=now;
    var bw=wh.b.offsetWidth,bh=wh.b.offsetHeight,side=w.side||(p[0]<W/2?-1:1);
    wh.x=Math.max(24,Math.min(W-24-bw,w.dy?p[0]+side*130-(side<0?bw:0):side<0?whEdge(-1)-40-bw:whEdge(1)+40));wh.y=w.dy?p[1]+w.dy-(w.dy<0?bh:0):Math.max(210,Math.min(H-190-bh,p[1]-90-bh/2));wh.bw=bw;wh.bh=bh;
    wh.b.style.left=wh.x+'px';wh.b.style.top=wh.y+'px';wh.b.classList.add('on');wh.g.setAttribute('class','whi-s on'+(w.bare?' bare':''))}
  if(now-wh.t0>5600){whOff(now,2200);return}
  var q=wh.w.at();if(!q)return;
  var cxx=wh.x+wh.bw/2,cyy=wh.y+wh.bh/2,ax=q[0]>cxx+wh.bw/2?wh.x+wh.bw+6:q[0]<cxx-wh.bw/2?wh.x-6:cxx,ay=ax===cxx?(q[1]>cyy?wh.y+wh.bh+6:wh.y-6):cyy,dx=q[0]-ax,dy=q[1]-ay,L=Math.hypot(dx,dy)||1,mx=ax+dx*.5-dy*.18,my=ay+dy*.5+dx*.18,ex=q[0]-dx/L*q[2],ey=q[1]-dy/L*q[2],an=Math.atan2(ey-my,ex-mx);
  wh.g.children[0].setAttribute('d','M'+ax+' '+ay+' Q'+mx+' '+my+' '+ex+' '+ey);
  wh.g.children[1].setAttribute('d','M'+(ex-10*Math.cos(an-.45))+' '+(ey-10*Math.sin(an-.45))+' L'+ex+' '+ey+' L'+(ex-10*Math.cos(an+.45))+' '+(ey-10*Math.sin(an+.45)))}
/* where the stars end, left or right: the cards sit outside */
function whEdge(d){var L=order.filter(function(s){return s.sk&&s.g!=='?'}).map(function(s){return s.sx}).sort(function(a,b){return a-b});return L.length?L[Math.floor((L.length-1)*(d<0?.01:.99))]:W/2}
function whOff(now,gap){wh.on=false;wh.t=now+gap;wh.b.classList.remove('on');wh.g.setAttribute('class','whi-s')}
function whBox(e){return function(){if(!e)return null;var r=e.getBoundingClientRect();return r.width?[r.left+r.width/2,r.top+r.height/2,r.height/2+8]:null}}
function whPick(i){
  if(i===0||i===4){var s=bigOne(Math.floor(performance.now()/1000)+i);return s&&{say:'This star is '+s.n+'. Tap it.',at:function(){return s.sk?[s.sx,s.sy,radius(s)*s.sk+9]:null}}}
  if(i===1){var G=GL.filter(function(q){return q.x>W*.3&&q.y>150&&q.y<H-200}),k=G.length&&G[Math.floor(Math.random()*G.length)].k;return k&&{say:'Tap a genre and step inside.',at:function(){var q=GL.find(function(z){return z.k===k});if(!q)return null;var c=wh.on?wh.x+wh.bw/2:q.x<W/2?0:W;return [q.x+(c<q.x?-1:1)*q.w/2,q.y,8]}}}
  if(i===2)return {say:'Scroll to fly closer, or all the way out.',at:whBox($('zin')),dy:70,side:-1};
  if(i===3)return {say:'Drag the sky. It turns with you.',at:function(){return [W*.5,H*.42,0]},side:1,bare:true};
  return {say:'The same music, year by year.',at:whBox([].filter.call(document.querySelectorAll('.nu-b button'),function(b){return b.textContent==='Years'})[0]),dy:-80,side:1}}
/* at rest, every few seconds one star shoots across to a relative */
var shot=null,shotT=0;
function idleShot(now){
  if(still||grow||flow||lay==='gen'||year||lost||night||gp||fly)  {shot=null;return}
  if(!shot&&now-shotT>1500){var L=stars.filter(function(s){return s.kin.length&&s.g!=='?'&&s.sk&&s.fade>.45&&s.sx>40&&s.sx<W-40&&s.sy>60&&s.sy<H-40}),s=L[Math.floor(Math.random()*L.length)],q=s&&s.kin.slice().sort(function(a,b){return Math.hypot(b.sx-s.sx,b.sy-s.sy)-Math.hypot(a.sx-s.sx,a.sy-s.sy)})[0];if(q&&q.sk&&Math.hypot(q.sx-s.sx,q.sy-s.sy)>50)shot={s:s,q:q,t:now};else shotT=now-1000}
  if(!shot){sparkle(null,null,now);return}var p=(now-shot.t)/900,a=shot.s,b=shot.q,h=strand(a.sx,a.sy,b.sx,b.sy,p,a.c,.5*Math.max(0,Math.min(1,2-p)),.12)||[b.sx,b.sy];
  sparkle(p<1?h:null,a.c,now);flash(a.n,h[0],h[1],p<.15?p/.15:p<1?1:1-(p-1)/.6);if(p>1.6){shot=null;shotT=now}}
function draw(now){
  if(tlOn||pgOn)return;
  now=now||performance.now();
  cx.setTransform(DPR,0,0,DPR,0,0);
  skyColour(now);cx.fillStyle='rgb('+BGC+')';cx.fillRect(0,0,W,H);
  drawBg();
  if(!meta)return;
  var tw=still?0:now/6000*Math.PI*2,i,k,s,x,y,r,g;
  // far dust, moves slower than the stars
  cx.fillStyle='rgba('+MINT+',.16)';
  for(i=0;i<dust.length;i++){var d=dust[i];x=d[0]*S*d[2]+(d3?W/2-yaw*900:TX)*d[2]+W/2*(1-d[2]);y=d[1]*S*d[2]+(d3?H/2-pitch*900:TY)*d[2]+H/2*(1-d[2]);
    if(x<0||x>W||y<0||y>H)continue;cx.beginPath();cx.arc(x,y,d[3],0,7);cx.fill()}
  project();aurora(tw);yearMark(now);glitter(tw,now);drawMelt(now);
  // threads to a second genre
  cx.lineWidth=1;
  for(i=0;i<stars.length;i++){s=stars[i];if(!s.g2||lay!=='sky')continue;
    g=gal[s.g2];var on=(sel===s||hover===s);
    if(year&&!(s.y[year]))continue;if(lost&&!s.lost)continue;
    if(!s.sk||(grow&&!s.bt))continue;var ag2=grow||(year&&s.f===year)?age(s,now):1e6;
    strand(s.sx,s.sy,g.sx,g.sy,(ag2-60)/(FLY*1.3),s.c,on?.95:.2,.12);
  }
  kinLines(now);
  var labels=[],list=order;
  for(i=0;i<list.length;i++){s=list[i];if(!s.sk||s.fade<.02)continue;
    r=radius(s)*s.sk;x=s.sx;y=s.sy;
    if(x<-r-80||x>W+r+80||y<-r-40||y>H+r+40)continue;
    if((grow||flow)&&!r)continue;
    var soon=year&&s.bt>now,hy=soon?0:hoursIn(s),un=s.g==='?',a,fill;
    if(night){fill=s.nt==null?'rgba('+PAPER+',.1)':s.nt>=meta.night+.08?'rgba(221,191,211,.95)':s.nt<=meta.night-.08?'rgba(243,223,172,.95)':'rgba('+PAPER+',.3)'}
    else if(gp){fill=(gp==='live'?s.live:gp==='sz'?s.sz:s.gp)?'rgba(217,162,27,'+(.85+.15*Math.sin(tw*1.5+s.ph))+')':'rgba('+PAPER+',.1)'}
    else if(lost){fill=s.lost?'rgba(221,191,211,'+(.9+.1*Math.sin(tw+s.ph))+')':'rgba('+PAPER+',.1)'}
    else if(grow){var nw=(s.y[Math.floor(grow)]||0)>s.h*.12;fill='rgba('+s.c+','+(nw?1:s.g==='?'?.45:.8)+')'}
    else if(!year){a=un?.3:.8+.2*Math.sin(tw*s.sp+s.ph);if(!un&&!still)r*=1+.05*Math.sin(tw*s.sp+s.ph);fill='rgba('+s.c+','+(un?.55:a)+')'}
    else if(s.f>year||soon){fill='rgba('+PAPER+',.1)'}
    else if(hy){a=.8+.2*Math.sin(tw+s.ph);fill='rgba('+s.c+','+a+')'}
    else fill='rgba('+MINT+',.3)';
    r=Math.max(r,un?1:1.4);if(!still&&(grow||flow||(year&&s.f===year&&!soon)))r*=popScale(age(s,now));
    if(year&&hy&&r>3){var gr=cx.createRadialGradient(x,y,r*.6,x,y,r*2.1);gr.addColorStop(0,'rgba('+s.c+',.45)');gr.addColorStop(1,'rgba('+s.c+',0)');cx.fillStyle=gr;cx.beginPath();cx.arc(x,y,r*2.1,0,7);cx.fill()}
    var col=!night&&!gp&&!lost&&!(year&&(s.f>year||!hy));
    if(col&&r>2.5){cx.globalAlpha=(s.c2===s.c?.16:.34)*s.fade;cx.fillStyle='rgb('+s.c2+')';cx.beginPath();cx.arc(x,y,r*1.55,0,7);cx.fill();cx.globalAlpha=1}
    cx.globalAlpha=s.fade;cx.fillStyle=fill;cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();cx.globalAlpha=1;
    if(col&&r>2.5){var ng=r>14?3:r>6?2:1;for(var gi=0;gi<ng;gi++){var ga=s.ph*3+gi*2.4,gt=still?.6:Math.max(0,Math.sin(tw*(1.1+gi*.37)+s.ph*5+gi*2));glint(x+Math.cos(ga)*r*(.45+.2*gi),y+Math.sin(ga)*r*(.45+.2*gi),Math.max(1.6,Math.min(9,r*.42))*gt,gt*gt*.95*s.fade)}}
    // artist photo inside the biggest stars, once you are close
    var pic=null;
    if(r>22&&!grow&&!lost&&!night&&!noPics&&!(year&&s.f>year)){pic=s.pc?thumb('pc',s.pc):s.id?thumb('artist',s.id):thumb('dz',s.n);
      if(pic){cx.save();cx.beginPath();cx.arc(x,y,r-2,0,7);cx.clip();cx.globalAlpha=year&&!hy?.45:1;cx.drawImage(pic,x-r,y-r,r*2,r*2);cx.restore()}}
    if(year&&s.f===year&&!soon){cx.strokeStyle='#D9A21B';cx.lineWidth=2;cx.beginPath();cx.arc(x,y,r+4,0,7);cx.stroke();cx.lineWidth=1}
    if(s===playing){var pr=r+7+(still?0:3*Math.sin(now/1000*Math.PI));cx.strokeStyle='#F0A24A';cx.lineWidth=3;cx.beginPath();cx.arc(x,y,pr,0,7);cx.stroke();cx.lineWidth=1}
    if(!year&&!lost&&!night&&s===meta.top){cx.fillStyle='#cc5500';cx.beginPath();cx.arc(x+r*.72,y-r*.72,Math.max(2.5,Math.min(6,r*.14)),0,7);cx.fill()}
    if(s===sel||s===hover){cx.strokeStyle='rgba('+PAPER+',.95)';cx.lineWidth=1.5;cx.beginPath();cx.arc(x,y,r+7,0,7);cx.stroke();cx.lineWidth=1}
    var show=s===sel||s===hover||(gp?(gp==='live'?s.live:gp==='sz'?s.sz:s.gp):night?s.nt!=null&&Math.abs(s.nt-meta.night)>=.08&&r>5.5:lost?s.lost&&r>4:(year?(hy&&r>5.5):(r>(un?7:5.5))));
    if(grow)show=r>9*Math.min(1,s.sk/S*1.2)&&r>6;
    if(show&&(lay!=='gen'||s.fade>.6))labels.push([s,x,y,r,hy,!!pic]);
    if(grow){if(s.es===2&&s.bt&&grow<2008&&!gp&&!night)labels.push([s,x,y,r,true]);continue} // the first years are nearly empty: name the first ones
    // albums when close: covers if Spotify gave one, dots if not
    if(s.al.length&&r>40&&!flow&&!lost&&(!year||hy)){
      for(k=0;k<s.al.length;k++){
        var an=-Math.PI/2+(k+.5)*(Math.PI*2/s.al.length),big=r>70,cr=big?16:9,ar=r+(big?30:20)+(k%2)*10;
        var ax=x+Math.cos(an)*ar,ay=y+Math.sin(an)*ar;
        cx.strokeStyle='rgba('+MINT+',.35)';cx.beginPath();cx.moveTo(x+(ax-x)*r/ar,y+(ay-y)*r/ar);cx.lineTo(ax,ay);cx.stroke();
        var cov=noPics?null:thumb('track',s.al[k][2]);
        if(cov){cx.save();cx.beginPath();cx.arc(ax,ay,cr,0,7);cx.clip();cx.drawImage(cov,ax-cr,ay-cr,cr*2,cr*2);cx.restore();
          cx.strokeStyle='rgba('+PAPER+',.8)';cx.beginPath();cx.arc(ax,ay,cr,0,7);cx.stroke()}
        else{cr=3+Math.sqrt(s.al[k][1])*.5;cx.fillStyle='#BFE3D6';cx.beginPath();cx.arc(ax,ay,cr,0,7);cx.fill()}
        cx.font='12px "Source Sans 3",system-ui,sans-serif';cx.textAlign=ax<x?'right':'left';cx.textBaseline='middle';
        var nm=s.al[k][0];if(nm.length>30)nm=nm.slice(0,29)+'…';
        var lx=ax+(ax<x?-cr-6:cr+6);
        cx.lineJoin='round';cx.lineWidth=3;cx.strokeStyle='rgba('+BGC+',.85)';cx.strokeText(nm,lx,ay);cx.lineWidth=1;
        cx.fillStyle='rgba('+MINT+',.95)';cx.fillText(nm,lx,ay);
      }
    }
  }
  blinks(now);bangs(now);
  // artist names
  cx.textAlign='center';
  labels.sort(function(a,b){return b[3]-a[3]});
  var used=[];
  for(i=0;i<labels.length;i++){var L=labels[i];s=L[0];r=L[3];
    var bigL=r>30,fs=bigL?16:r>16?14:12,txt=lost&&s.lost?s.n+' · '+s.last:s.n;
    cx.font=(bigL?'500 ':'')+fs+'px '+(bigL?'"Literata",Georgia,serif':'"Source Sans 3",system-ui,sans-serif');
    var inside=!L[5]&&r>34&&cx.measureText(txt).width<r*1.8;
    var ly=inside?L[2]:L[2]+r+fs*.9,w=cx.measureText(txt).width/2+4;
    var box=[L[1]-w,ly-fs*.7,L[1]+w,ly+fs*.7],clash=false;
    if(s!==sel&&s!==hover)for(k=0;k<used.length;k++){var u=used[k];if(box[0]<u[2]&&box[2]>u[0]&&box[1]<u[3]&&box[3]>u[1]){clash=true;break}}
    if(clash)continue;used.push(box);
    cx.textBaseline='middle';
    if(inside){cx.fillStyle=year&&L[4]?'#3b1a00':'#12302f'}
    else{cx.lineJoin='round';cx.lineWidth=3;cx.strokeStyle='rgba('+BGC+',.85)';cx.strokeText(txt,L[1],ly);cx.lineWidth=1;cx.fillStyle='rgba('+PAPER+','+(year&&s.f>year?.4:.95)+')'}
    cx.fillText(txt,L[1],ly);
  }
  // shooting stars
  for(i=0;i<shoots.length;i++){var sh=shoots[i],p=(now-sh.t0)/2600;if(p<=0||p>=1)continue;
    s=sh.s;r=radius(s)*s.sk;x=s.sx;y=s.sy;
    var e=1-Math.pow(1-p,2),dist=r+10+e*190,hx=x+Math.cos(sh.a)*dist,hy2=y+Math.sin(sh.a)*dist,tl=Math.min(90,dist-r),al=p<.75?1:(1-p)/.25;
    var lg=cx.createLinearGradient(hx,hy2,hx-Math.cos(sh.a)*tl,hy2-Math.sin(sh.a)*tl);lg.addColorStop(0,'rgba(240,162,74,'+al+')');lg.addColorStop(1,'rgba(240,162,74,0)');
    cx.strokeStyle=lg;cx.lineWidth=2;cx.beginPath();cx.moveTo(hx,hy2);cx.lineTo(hx-Math.cos(sh.a)*tl,hy2-Math.sin(sh.a)*tl);cx.stroke();cx.lineWidth=1;
    cx.fillStyle='rgba(246,241,231,'+al+')';cx.beginPath();cx.arc(hx,hy2,3,0,7);cx.fill();
    cx.font='14px "Source Sans 3",system-ui,sans-serif';cx.textAlign='left';cx.textBaseline='middle';
    var st=(sh.t.length>34?sh.t.slice(0,33)+'…':sh.t)+' · '+sh.c+' plays';
    cx.lineJoin='round';cx.lineWidth=3;cx.strokeStyle='rgba('+BGC+','+(.85*al)+')';cx.strokeText(st,hx+10,hy2-10);cx.lineWidth=1;
    cx.fillStyle='rgba(246,241,231,'+al+')';cx.fillText(st,hx+10,hy2-10);
  }
  idleShot(now);if(HINT)whisper(now);
  // genre names, fading as you zoom in
  var ga0=flow?1:Math.max(0,Math.min(1,(1.9-S)/.7))*layP;if(lay==='gen')ga0=1;
  GL=[];if(ga0>0){cx.textAlign='center';cx.textBaseline='middle';
    var gl=[],f;
    for(var key in LG){g=LG[key];if(flow&&!gin(key,now))continue;f=(lay==='gen'?Math.max(W<760?11:13,Math.min(W<760?14:20,g.th*.5)):Math.min(22,(W<760?10:15)+S*8))*(1+(W<760?.7:1.1)*(g.bo||0));cx.font='italic '+f+'px "Literata",Georgia,serif';
      gl.push({k:key,t:g.name,x:g.sx,y:lay==='gen'?g.sy:flow?Math.max(W<760?285:110,g.sy-g.lr*g.sk-f):g.sy-g.lr*g.sk-f,w:cx.measureText(g.name).width+20,h:f*1.5,f:f})}
    gl.sort(function(a,b){return a.y-b.y});
    for(i=0;i<gl.length;i++)for(k=0;k<i;k++){var p1=gl[k],q=gl[i];if(Math.abs(p1.x-q.x)<(p1.w+q.w)/2+6&&Math.abs(p1.y-q.y)<p1.h+4)q.y=p1.y+p1.h+6}
    gl.forEach(function(q){var ga=ga0*gin(q.k,now);if(lay==='gen'){ga=ss((meltK((LG[q.k].x+1200)/2400)-.8)/.2);q.y+=(1-ga)*8}if(!ga)return;if(ga>.4)GL.push(q);var on=hoverG===q.k;cx.fillStyle=on?'rgba('+PAPER+',.95)':'rgba('+BGD+','+(.78*ga)+')';rr(q.x-q.w/2,q.y-q.h/2,q.w,q.h,q.h/2);cx.fill();
      cx.fillStyle=on?'#12302f':'rgba('+PAPER+','+ga+')';cx.font='italic '+q.f+'px "Literata",Georgia,serif';cx.fillText(q.t,q.x,q.y+1)});
  }
  meltTip();
}
var GL=[],hoverG=null;
function pickG(x,y){for(var i=GL.length-1;i>=0;i--){var q=GL[i];if(Math.abs(x-q.x)<=q.w/2+4&&Math.abs(y-q.y)<=q.h/2+4)return q.k}return null}
function drawYou(now){
  if(!you||!you.sk)return;var x=you.sx,y=you.sy,r=Math.max(7,9*you.sk),p=still?0:2*Math.sin(now/3000*Math.PI);
  cx.fillStyle='#D9A21B';cx.beginPath();cx.arc(x,y,r,0,7);cx.fill();
  cx.strokeStyle='#F3DFAC';cx.lineWidth=2;cx.beginPath();cx.arc(x,y,r+6+p,0,7);cx.stroke();cx.lineWidth=1;
  cx.font='600 15px "Source Sans 3",system-ui,sans-serif';cx.textAlign='center';cx.textBaseline='top';cx.fillStyle='#F3DFAC';cx.fillText('You',x,y+r+10);
}
function rr(x,y,w,h,r){cx.beginPath();cx.moveTo(x+r,y);cx.arcTo(x+w,y,x+w,y+h,r);cx.arcTo(x+w,y+h,x,y+h,r);cx.arcTo(x,y+h,x,y,r);cx.arcTo(x,y,x+w,y,r);cx.closePath()}

var idle=false;
function loop(now){
  if(fly){var t=Math.min(1,(now-fly.t0)/fly.d),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
    S=fly.a.S*Math.pow(fly.b.S/fly.a.S,e);
    var wx0=(W/2-fly.a.TX)/fly.a.S,wy0=(H/2-fly.a.TY)/fly.a.S,wx1=(W/2-fly.b.TX)/fly.b.S,wy1=(H/2-fly.b.TY)/fly.b.S;
    TX=W/2-(wx0+(wx1-wx0)*e)*S;TY=H/2-(wy0+(wy1-wy0)*e)*S;
    PV=[0,1,2].map(function(i){return fly.a.P[i]+(fly.b.P[i]-fly.a.P[i])*e});
    if(t>=1)fly=null;
  }
  else if(d3&&!still&&lastT&&now-lastTouch>4000&&ti<0&&lay==='sky'&&layP===1&&!$('card').classList.contains('on'))yaw+=(now-lastT)*.00005;
  if(grow&&lastT){grow+=Math.min(100,now-lastT)/growRate/(grow<2003?.45:grow<2008?.9:1);for(var bi=0;bi<stars.length;bi++)if(!stars[bi].bt&&grow>=stars[bi].b){stars[bi].bt=still?1:now;var g4=stars[bi].g;if((GN4[g4]=(GN4[g4]||0)+1)===4)GT4[g4]=now}var gyr=Math.floor(grow);if(grow>=2027){endGrow()}else if(gyr!==growShown){growShown=gyr;$('yr').textContent=gyr;$('ysub').textContent=gyr<2005?(function(n){return n+(n===1?' artist':' artists')})(stars.filter(function(s){return s.b<gyr+1}).length)+' so far':fmt(meta.cum[gyr])+' hours so far';$('year').value=Math.max(1997,gyr)}}
  if(film&&now-film.t0>film.d){film.i++;filmStep()}
  flowTick(now);meltTick(now);lastT=now;layTick(now);
  draw(now);drawYou(now);soundTick(now);
  if(!still||fly||grow||flow||film)requestAnimationFrame(loop);else idle=true;
}
var growShown=0;
function endGrow(){endFlow();if(!grow)return;grow=0;bars();if(!film)fit(true);kinT=performance.now();stars.forEach(function(s){s.bt=1});growShown=0;$('bgrow').setAttribute('aria-pressed','false');$('bgrow').textContent='Watch it grow';setYear(1996,true)}
function kick(){if(still&&idle){idle=false;requestAnimationFrame(loop)}}

function pick(px,py){
  var best=null,bd=1e9;
  for(var i=0;i<stars.length;i++){var s=stars[i];if(!s.sk||(flow&&!s.bt)||(lay==='gen'&&s.fade<.3))continue;var r=Math.max(radius(s)*s.sk,lay==='gen'?5:10),dx=s.sx-px,dy=s.sy-py,d=Math.hypot(dx,dy);
    if(d<r+4&&d-r-(d3?s.dz*.001:0)<bd){bd=d-r-(d3?s.dz*.001:0);best=s}}
  return best;
}

/* the card: one artist, the songs of a year, or how this was made */
function openCard(build){var b=$('cbody');b.textContent='';build(b);$('card').classList.add('on');$('card').scrollTop=0;$('hint').classList.add('off')}
function setLink(s){try{history.replaceState(null,'',location.pathname+(tlOn?'?view='+(tlAt==='juke'?'jukebox':/^(shop|tapes|desk|tickets|map|passport|waves)$/.test(tlAt)?tlAt:'timeline'):''))}catch(e){}}
function closeCard(){if(!pgOn)setLink(null);$('card').classList.remove('on');$('cbody').textContent='';sel=null;playing=null;draw()}
function play(id,title,artist){if(PHONE){noMusic();return}var p=$('player');if(!p)return;embed(p,'spotify:track:'+id,title,152);playing=byName[artist]||sel||null}
/* one player at a time, wherever it sits: the card, the record shop or a mixtape. told(true) when music really runs */
var emb=null,nmT=0;
/* phones: no music on the page, a small note says where to hear it */
function noMusic(){var n=$('nomusic');if(!n){n=el('div','lite-m');n.id='nomusic';n.setAttribute('role','status');document.body.appendChild(n)}
  n.textContent='';n.appendChild(el('b',null,'Music plays on a computer'));n.appendChild(el('p',null,'Open this page on a desktop to hear previews and listen to the songs.'));
  var b=el('button','pill','OK');b.type='button';b.addEventListener('click',function(){clearTimeout(nmT);n.remove()});n.appendChild(b);clearTimeout(nmT);nmT=setTimeout(function(){n.remove()},8000)}
function embed(p,uri,title,h,told){
  if(PHONE){noMusic();return}
  sndOff();if(emb&&emb!==p)emb.textContent='';emb=p;p.textContent='';
  var slot=el('div');p.appendChild(slot);p.appendChild(el(told?'small':'p',null,'Player by Spotify. It loads only when you press play.'));
  var my=++playN,done=false;
  function plain(){if(done||my!==playN)return;done=true;var f=el('iframe');f.src=SP+'embed/'+uri.split(':').slice(1).join('/')+'?utm_source=generator';f.height=h;f.title='Spotify player: '+title;f.allow='autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';if(slot.parentNode)slot.parentNode.replaceChild(f,slot)}
  /* Spotify's own player script lets one press start the song; without it the plain player needs a second press */
  spApi(function(api){if(done||my!==playN||!slot.parentNode)return;done=true;
    try{api.createController(slot,{uri:uri,height:h,width:'100%'},function(c){
      var fr=p.querySelector('iframe');if(fr)fr.title='Spotify player: '+title;
      if(told)c.addListener('playback_update',function(e){if(my===playN)told(!!(e&&e.data&&!e.data.isPaused))});
      var go=false;c.addListener('ready',function(){if(go||my!==playN)return;go=true;try{c.play()}catch(e){}})})}catch(e){done=false;plain()}
  },plain);
}
var playN=0,spWait=null,spGot=null;
function spApi(ok,no){
  if(spGot){ok(spGot);return}
  var t=setTimeout(no,4000);
  if(!spWait){spWait=[];window.onSpotifyIframeApiReady=function(api){spGot=api;spWait.forEach(function(f){f(api)});spWait=[]};
    var sc=document.createElement('script');sc.src=SP+'embed/iframe-api/v1';sc.async=true;sc.onerror=function(){spWait=null};document.head.appendChild(sc)}
  spWait.push(function(api){clearTimeout(t);ok(api)});
}
function songRow(name,id,sub,right){
  var li=el('li');
  if(id){var b=el('button','pl','▶');b.setAttribute('aria-label','Play '+name);b.addEventListener('click',function(){play(id,name,sub)});li.appendChild(b)}
  var n=el('span','nm');n.appendChild(id?link(SP+'track/'+id,name):document.createTextNode(name));
  if(sub)n.appendChild(el('small',null,sub));li.appendChild(n);
  if(right)li.appendChild(el('span',null,right));return li;
}
/* Search that forgives: accents, dots, "the", small typos (Alex, 28 Dec 2026: Bjork must find Björk) */
var AKA={MARINA:'marina and the diamonds','Najwa':'najwa nimri','Tina Turner':'ike tina turner'},FO={'ø':'o','æ':'ae','å':'a','ß':'ss','đ':'d','ł':'l','œ':'oe','ð':'d','þ':'th','ı':'i','$':'s'};
function fold(t){return t.toLowerCase().replace(/&/g,' and ').replace(/[øæåßđłœðþı$]/g,function(c){return FO[c]}).normalize('NFKD').replace(/[\u0300-\u036f'’.]/g,'').replace(/[^\p{L}\p{N}]+/gu,' ').trim().replace(/^the /,'')}
function typo(a,b,mx){var i,j,p=[],q=[],o,la=a.length,lb=b.length;if(Math.abs(la-lb)>mx)return 9;for(j=0;j<=lb;j++)q[j]=j;for(i=1;i<=la;i++){o=p;p=q;q=[i];for(j=1;j<=lb;j++){q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])q[j]=Math.min(q[j],o[j-2]+1)}}return q[lb]}
function seek(v){v=fold(v);if(!v)return [];var z=v.replace(/ /g,''),mx=z.length<4?0:z.length<7?1:2,o=[];
  stars.forEach(function(s){var c=9,f=s.fo||(s.fo=[fold(s.n)].concat(AKA[s.n]?[AKA[s.n]]:[]));
    f.forEach(function(n){var y=n.replace(/ /g,''),i;if(n===v||y===z)c=0;else if(n.indexOf(v)===0||y.indexOf(z)===0)c=Math.min(c,1);else if((' '+n).indexOf(' '+v)>=0)c=Math.min(c,2);else if(z.length>2&&y.indexOf(z)>=0)c=Math.min(c,3);
      if(c>3&&mx){var d=typo(z,y,mx);for(i=-1;i<2;i++)d=Math.min(d,typo(z,y.slice(0,z.length+i),mx)+.5);n.split(' ').forEach(function(w){if(w.length>3)d=Math.min(d,typo(z,w,mx)+.6)});if(d<=mx+.6&&y[0]!==z[0])d+=.7;if(d<=mx+.6)c=Math.min(c,4+d)}});
    if(c<9)o.push([c,s])});
  return o.sort(function(a,b){return a[0]-b[0]||b[1].h-a[1].h}).map(function(q){return q[1]})}
/* the list under a search box */
var sgN=0;
function suggest(inp,cb){var ul=el('ul','sg'),L=[],at=-1,id='sg'+(++sgN);ul.id=id;ul.setAttribute('role','listbox');inp.removeAttribute('list');inp.autocomplete='off';inp.setAttribute('role','combobox');inp.setAttribute('aria-expanded','false');inp.setAttribute('aria-controls',id);inp.setAttribute('aria-autocomplete','list');
  function shut(){ul.remove();L=[];at=-1;inp.setAttribute('aria-expanded','false');inp.removeAttribute('aria-activedescendant')}
  function take(s){shut();inp.value=s.n;if(cb){inp.value='';inp.blur();cb(s)}}
  function mark(){[].forEach.call(ul.children,function(li,i){li.setAttribute('aria-selected',i===at?'true':'false')});if(at>=0)inp.setAttribute('aria-activedescendant',id+'-'+at)}
  function show(){L=seek(inp.value).slice(0,7);at=-1;if(!inp.value.trim()){shut();return}ul.textContent='';
    if(!L.length)ul.appendChild(el('li','no','Not on my sky'));
    L.forEach(function(s,i){var li=el('li',null,s.n);li.id=id+'-'+i;li.setAttribute('role','option');var d=el('i');d.style.background='rgb('+s.c+')';li.insertBefore(d,li.firstChild);li.addEventListener('pointerdown',function(e){e.preventDefault()});li.addEventListener('click',function(){take(s)});ul.appendChild(li)});
    var r=inp.getBoundingClientRect(),w=Math.max(r.width,220);ul.style.cssText='width:'+w+'px;left:'+Math.max(8,Math.min(r.left,innerWidth-w-8))+'px;top:'+(r.bottom+4)+'px';document.body.appendChild(ul);inp.setAttribute('aria-expanded','true')}
  inp.addEventListener('input',show);inp.addEventListener('focus',function(){if(inp.value&&!cb)inp.select()});inp.addEventListener('blur',shut);
  inp.addEventListener('keydown',function(e){if(e.key==='ArrowDown'||e.key==='ArrowUp'){if(!L.length)return;e.preventDefault();at=(at+(e.key==='ArrowDown'?1:-1)+L.length)%L.length;mark()}else if(e.key==='Enter'){if(L.length){e.preventDefault();e.stopPropagation();take(L[Math.max(0,at)])}}else if(e.key==='Escape'&&ul.parentNode){e.stopPropagation();shut()}})}
suggest($('find'),function(s){select(s)});
/* Pages: an artist or a genre opens on its own page, the sky stays behind (Alex, 28 Dec 2026). The browser's back button works. */
var pages=null,pgOn=false,pgNow=null,pgWait=null,tapAt=null;
function select(s){if(!s){closeCard();return}openPage({a:s})}
function slug(k){return gal[k].name.toLowerCase().replace(/[^a-z]+/g,'-')}
function where(){return pgOn?'Back to '+(pgNow.a?pgNow.a.n:gal[pgNow.g].name):tlOn?(tlAt==='juke'?'Back to the jukebox':tlAt==='tapes'?'Back to the mixtapes':tlAt==='map'?'Back to the map':tlAt==='tickets'?'Back to the ticket stubs':'Back to the timeline'):'Back to the sky'}
function getPages(cb){if(pages){cb();return}if(pgWait){if(cb)pgWait.push(cb);return}pgWait=cb?[cb]:[];
  var sc=document.createElement('script');sc.src='pages.js?v=8';sc.onerror=function(){pgWait=null;$('hint').textContent='That page did not load. Try again in a moment.';$('hint').classList.remove('off')};
  sc.onload=function(){pages=window.MusicPages({el:el,link:link,SP:SP,stars:stars,meta:meta,gal:gal,GC:GC,thumb:thumb,go:openPage,back:pageBack,sky:function(){hidePage();if(tlOn)tl.close();setLink(null)},record:function(s){try{history.pushState(null,'',location.pathname)}catch(e){}hidePage();timeline(s)},suggest:suggest});
    var w=pgWait;pgWait=null;fetch('shop.json?v=12').then(function(r){return r.json()}).then(function(d){pages.load(d)}).catch(function(){}).then(function(){w.forEach(function(f){f()})})};document.body.appendChild(sc)}
function openPage(p,rep,pop){var at=tapAt||[W/2,H/2];getPages(function(){
  var st=history.state||{},from=pop?pop.from:rep?st.from:where(),d=(st.d||0)+(rep||pop?0:1);
  if(!pgOn){stop();endTour();endGrow();sndOff();songOff();if($('card').classList.contains('on'))closeCard()}
  if(!pop)try{history[rep?'replaceState':'pushState']({pg:1,from:from,d:d},'','?'+(p.a?'a='+encodeURIComponent(p.a.n).replace(/%20/g,'+'):'g='+slug(p.g)))}catch(e){}
  pgOn=true;pgNow=p;document.body.classList.add('pg-on');$('hint').classList.add('off');pages.open(p,from||'Back to the sky',at);nuPaint()})}
function hidePage(){if(!pgOn)return;pgOn=false;pgNow=null;document.body.classList.remove('pg-on');pages.hide();nuPaint();hover=null;hoverG=null;lastT=0;draw();kick()}
function pageBack(){var st=history.state;if(st&&st.pg&&st.d>0)history.back();else{hidePage();setLink(null)}}
function route(pop){var q=new URLSearchParams(location.search),a=q.get('a'),g=q.get('g'),p=null;if(a&&byName[a])p={a:byName[a]};else if(g)for(var k in gal)if(slug(k)===g)p={g:k};if(p)openPage(p,false,pop);return !!p}
addEventListener('popstate',function(){if(!meta||route(history.state||{}))return;hidePage();if(tlOn&&!new URLSearchParams(location.search).get('view'))tl.close()});
addEventListener('keydown',function(e){if(e.key==='Escape'&&pgOn){e.stopImmediatePropagation();pageBack()}},true);
/* the year bar only shows when somebody asks for it, or while the sky grows */
var yrs=false;
function bars(){document.body.classList.toggle('yrs',yrs||!!grow);nuPaint()}
function setYrs(on){yrs=on;$('byears').setAttribute('aria-pressed',on?'true':'false');if(!on){stop();if(year)setYear(1996,true)}bars()}
$('byears').addEventListener('click',function(){endTour();endGrow();closeCard();setYrs(!yrs);fit(true);kick()});
$('yclose').addEventListener('click',function(){if(grow)endGrow();setYrs(false);fit(true);kick()});
function yearSongs(){
  var list=meta.yt[year];if(!list)return;sel=null;
  openCard(function(b){
    b.appendChild(el('p','g',eraOf(year)||''));
    b.appendChild(el('h2',null,'The songs of '+year));
    var pl=el('div');pl.id='player';b.appendChild(pl);
    var ol=el('ol');list.forEach(function(t){ol.appendChild(songRow(t[1],t[3],t[0],t[2]+' plays'))});b.appendChild(ol);
  });draw();
}
function howMade(){
  sel=null;
  openCard(function(b){
    b.appendChild(el('p','g','How this was made'));
    b.appendChild(el('h2',null,'From a data export to a sky'));
    var ol=el('ol','steps');
    [['The raw files','35 files from Spotify, one from iTunes and two years of Last.fm. Rows of text: a time, a song, how long it played. '+fmt(meta.plays)+' rows worth keeping.'],
     ['Adding it up','Claude, an AI assistant, added up every play by artist, album, song and year. '+fmt(meta.artists)+' artists came out. The '+stars.length+' most played made it into the sky.'],
     ['Sorting','Claude sorted the '+stars.filter(function(s){return s.g!=='?'}).length+' artists here into 12 genres from what it knows about them. I correct the ones it gets wrong.'],
     ['A first, ugly sky','The first version was dots on a flat map. I asked for a time slider, then covers, a player, a tour, lost loves, 3D, sound. Each one was a sentence from me and a new version back.'],
     ['One evening','All of it was built on 26 December 2026, in one conversation. I did not write a line of code. I chose the idea, the look and what to keep.']
    ].forEach(function(s){var li=el('li');li.appendChild(el('b',null,s[0]));li.appendChild(el('span',null,s[1]));ol.appendChild(li)});
    b.appendChild(ol);
    b.appendChild(el('p','it','Only totals are on this page. The raw history stays on my computer.'));
    b.appendChild(el('p',null,'I build things like this for people and companies. That is pleko.'));
    b.appendChild(el('h3',null,'Want one made from your own data?'));
    var pc=el('p');pc.appendChild(document.createTextNode('Sales, bookings, customers, anything with rows. '));pc.appendChild(link('https://pleko.es/en/?utm_source=music_sky&utm_medium=lab#book','Book a free 20-minute call'));pc.appendChild(document.createTextNode('.'));b.appendChild(pc);
  });draw();
}


/* do we match: a visitor types three artists and sees which are in the sky */
function matchCard(){
  sel=null;
  openCard(function(b){
    b.appendChild(el('p','g','Find your star'));
    b.appendChild(el('h2',null,'Name three artists you love'));
    var f=el('form','match'),ins=[];
    for(var i=0;i<3;i++){var inp=el('input');inp.type='text';inp.setAttribute('aria-label','Artist '+(i+1));inp.placeholder='Artist '+(i+1);inp.autocomplete='off';ins.push(inp);f.appendChild(inp);suggest(inp)}
    var go2=el('button','pill dark','Look in the sky');go2.type='submit';f.appendChild(go2);b.appendChild(f);
    var res=el('div');b.appendChild(res);
    f.addEventListener('submit',function(e){e.preventDefault();res.textContent='';var hit=0,asked=0,ol=el('ol');
      var found=[];ins.forEach(function(inp){var v=inp.value.trim();if(!v)return;asked++;
        var s=seek(v)[0];
        var li=el('li'),n=el('span','nm');
        if(s){hit++;found.push(s);var bt=el('a',null,s.n);bt.href='#';bt.addEventListener('click',function(ev){ev.preventDefault();select(s,true)});n.appendChild(bt);n.appendChild(el('small',null,(s.g==='?'?'Not sorted yet':gal[s.g].name)+' · '+fmt(s.h)+' hours'));li.appendChild(n);li.appendChild(el('span',null,'Yes'))}
        else{n.textContent=inp.value.trim();n.appendChild(el('small',null,'Not among my '+stars.length+' most played'));li.appendChild(n);li.appendChild(el('span',null,'No'))}
        ol.appendChild(li)});
      if(!asked)return;
      res.appendChild(el('h3',null,hit+' of '+asked+' in my sky'));res.appendChild(ol);
      if(found.length){var wx=0,wy=0,wz=0,gc={};found.forEach(function(s){wx+=s.x;wy+=s.yy;wz+=s.z;if(s.g!=='?')gc[s.g]=(gc[s.g]||0)+1});
        you={x:wx/found.length,yy:wy/found.length+(found.length===1?found[0].r+26:0),z:wz/found.length};
        var best=null,bd=1e9;meta.gal.forEach(function(g){var d=Math.hypot(g.x-you.x,g.y-you.yy);if(d<bd){bd=d;best=g}});
        res.appendChild(el('p',null,'You have a star now, the honey one marked “You”. It sits between your artists, closest to '+best.name+'.'));
        endGrow();if(year)setYear(1996,true);
        var z=Math.min(2.2,Math.max(S,.9));go(z,you.x,you.yy+(W<760&&!d3?H*.2/z:0),true,you.z);kick()}
      res.appendChild(el('p','it',hit===asked?'We would get on.':hit?'Some common ground.':'Different skies. Tell me what I am missing.'));
    });
  });draw();
}

/* a picture of the current view, to share */
function sharePic(title,line){
  var c=document.createElement('canvas'),N=1200;c.width=N;c.height=N;
  var keep={cx:cx,W:W,H:H,DPR:DPR,S:S,TX:TX,TY:TY,hover:hover};
  var k=N/Math.min(W,H),wx=(W/2-TX)/S,wy=(H/2-TY)/S;
  cx=c.getContext('2d');W=N;H=N;DPR=1;S=keep.S*k;TX=N/2-wx*S;TY=N/2-wy*S;hover=null;noPics=true;
  try{draw();
    var g=cx.createLinearGradient(0,N-300,0,N);g.addColorStop(0,'rgba('+BGD+',0)');g.addColorStop(.5,'rgba('+BGD+',.92)');g.addColorStop(1,'rgba('+BGD+',.98)');cx.fillStyle=g;cx.fillRect(0,N-300,N,300);
    cx.textAlign='left';cx.textBaseline='alphabetic';cx.fillStyle='#F6F1E7';cx.font='500 52px "Literata",Georgia,serif';cx.fillText(title,60,N-118);
    cx.font='28px "Source Sans 3",system-ui,sans-serif';cx.fillStyle='#BFE3D6';cx.fillText(line,60,N-66);
    cx.textAlign='right';cx.fillText('Made with pleko.es',N-60,N-66);cx.fillStyle='#cc5500';cx.beginPath();cx.arc(N-60-cx.measureText('Made with pleko.es').width-16,N-76,7,0,7);cx.fill();
  }finally{cx=keep.cx;W=keep.W;H=keep.H;DPR=keep.DPR;S=keep.S;TX=keep.TX;TY=keep.TY;hover=keep.hover;noPics=false;draw()}
  c.toBlob(function(bl){if(!bl)return;var u=URL.createObjectURL(bl),a=el('a');a.href=u;a.download='music-sky.png';document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(u)},4000)},'image/png');
}
// pointer: drag, pinch, tap
var pts={},moved=0,pd=0;
cv.addEventListener('pointerdown',function(e){cv.setPointerCapture(e.pointerId);pts[e.pointerId]={x:e.clientX,y:e.clientY};moved=0;pd=0;fly=null;if(flow)flow.follow=false;lastTouch=performance.now();cv.classList.add('drag');$('hint').classList.add('off')});
cv.addEventListener('pointermove',function(e){
  var p=pts[e.pointerId],ids=Object.keys(pts);
  if(!p){var hg=pickG(e.clientX,e.clientY),h=hg?null:pick(e.clientX,e.clientY),hm=lay==='gen'&&e.pointerType==='mouse'&&!hg?meltAt(e.clientX,e.clientY):null;if(h!==hover||hg!==hoverG||hm||hoverM){hover=h;hoverG=hg;hoverM=hm;cv.classList.toggle('hit',!!(h||hg||hm));draw()}return}
  lastTouch=performance.now();
  if(ids.length===1&&d3){yaw+=(e.clientX-p.x)*.005;pitch=Math.max(-1.3,Math.min(1.3,pitch-(e.clientY-p.y)*.005));moved+=Math.abs(e.clientX-p.x)+Math.abs(e.clientY-p.y)}
  else if(ids.length===1){TX+=e.clientX-p.x;TY+=e.clientY-p.y;moved+=Math.abs(e.clientX-p.x)+Math.abs(e.clientY-p.y)}
  p.x=e.clientX;p.y=e.clientY;
  if(ids.length===2){var a=pts[ids[0]],b=pts[ids[1]],d=Math.hypot(a.x-b.x,a.y-b.y);if(pd)zoomAt(d/pd,(a.x+b.x)/2,(a.y+b.y)/2);pd=d;moved=99}
  draw();
});
function up(e){if(!pts[e.pointerId])return;delete pts[e.pointerId];pd=0;cv.classList.remove('drag');
  if(moved<6&&e.type==='pointerup'){var k=film?null:pickG(e.clientX,e.clientY),s=k?null:pick(e.clientX,e.clientY);tapAt=[e.clientX,e.clientY];if(k&&lay==='gen')openPage({g:k});else if(k&&LG!==gal)yearIn(k);else if(k)openPage({g:k});else if(s)select(s);else if(genreAt(e.clientX,e.clientY))openPage({g:genreAt(e.clientX,e.clientY)});else if($('card').classList.contains('on')||sel)closeCard();tapAt=null}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',function(e){e.preventDefault();lastTouch=performance.now();$('hint').classList.add('off');zoomAt(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)),e.clientX,e.clientY)},{passive:false});
$('zin').addEventListener('click',function(){zoomAt(1.5,W/2,H/2)});$('zout').addEventListener('click',function(){zoomAt(1/1.5,W/2,H/2)});
$('home').addEventListener('click',function(){endFlow();closeCard();fit(true);kick()});
$('close').addEventListener('click',closeCard);
addEventListener('keydown',function(e){
  if(e.target.tagName==='INPUT'||tlOn||pgOn)return;
  var k=e.key;if(k==='+'||k==='=')zoomAt(1.3,W/2,H/2);else if(k==='-')zoomAt(1/1.3,W/2,H/2);
  else if(d3&&k.indexOf('Arrow')===0){lastTouch=performance.now();if(k==='ArrowLeft')yaw-=.12;if(k==='ArrowRight')yaw+=.12;if(k==='ArrowUp')pitch=Math.min(1.3,pitch+.12);if(k==='ArrowDown')pitch=Math.max(-1.3,pitch-.12);draw()}
  else if(k==='ArrowLeft'){TX+=60;draw()}else if(k==='ArrowRight'){TX-=60;draw()}else if(k==='ArrowUp'){TY+=60;draw()}else if(k==='ArrowDown'){TY-=60;draw()}
  else if(k==='Escape'){closeCard();endTour()}
});

// time and eras
/* The year stands among the stars and a ring turns around it, one step per year (Alex, 29 Dec 2026: no straight timeline at the bottom). The slider is still there for the keyboard and for screen readers. */
var RG=null,rgA=0,rgY='',rgT=0,rgS=[];
(function(){for(var i=0;i<64;i++){var a=i*2.399963,q=((i*7919)%997)/997;rgS.push([a,.5+q*.75,1+((i*31)%7)/5,(i*1.7)%6.28])}
  var N='http://www.w3.org/2000/svg',s=document.createElementNS(N,'svg'),i,a;function add(t,p){var e=document.createElementNS(N,t);for(var k in p)e.setAttribute(k,p[k]);s.appendChild(e);return e}
  s.setAttribute('viewBox','-160 -160 320 320');s.setAttribute('class','ring');s.setAttribute('aria-hidden','true');
  add('circle',{r:132,class:'rg-l'});for(i=0;i<=30;i++){a=i/31*Math.PI*2;var L=i&&(1996+i)%5===0,r2=L?146:140;add('line',{x1:Math.sin(a)*132,y1:-Math.cos(a)*132,x2:Math.sin(a)*r2,y2:-Math.cos(a)*r2,class:'rg-t'});if(L){var t=add('text',{x:Math.sin(a)*154,y:-Math.cos(a)*154+4});t.textContent="'"+String(1996+i).slice(2)}}
  var arc=add('path',{class:'rg-a'}),kn=add('circle',{r:9,class:'rg-k'}),hit=add('circle',{r:132,class:'rg-h'});RG={s:s,arc:arc,kn:kn};document.querySelector('.time').insertBefore(s,document.querySelector('.time').firstChild);
  var down=false;function to(e){var b=s.getBoundingClientRect(),x=e.clientX-b.left-b.width/2,y=e.clientY-b.top-b.height/2,q=Math.atan2(x,-y);if(q<0)q+=Math.PI*2;var v=1996+Math.min(30,Math.round(q/Math.PI/2*31)),o=+$('year').value;if(Math.abs(v-o)>20&&down==='go')v=o>2011?2026:1996;if(grow)endGrow();if(!yrs)setYrs(true);if(v!==o||!year&&v>1996)setYear(v);kick()}
  hit.addEventListener('pointerdown',function(e){if(film)endFilm();stop();down=true;hit.setPointerCapture(e.pointerId);to(e);down='go';e.preventDefault()});hit.addEventListener('pointermove',function(e){if(down)to(e)});['pointerup','pointercancel'].forEach(function(n){hit.addEventListener(n,function(){down=false})})
})();
function yearMark(now){
  if(!document.body.classList.contains('yrs')||lay!=='sky')return;var v=grow?Math.min(2026.99,Math.max(1996,grow)):year||1996,A=(v-1996)/31*Math.PI*2;rgA=still||grow||Math.abs(A-rgA)<.004?A:rgA+(A-rgA)*.16;
  var x=Math.sin(rgA)*132,y=-Math.cos(rgA)*132;RG.kn.setAttribute('cx',x);RG.kn.setAttribute('cy',y);RG.arc.setAttribute('d',rgA<.01?'':'M0-132A132 132 0 '+(rgA>Math.PI?1:0)+' 1 '+x+' '+y);
  var tx=grow?String(Math.floor(v)):year?String(year):'All time',bx=RG.s.getBoundingClientRect(),m=bx.width/320;if(tx!==rgY){rgY=tx;rgT=now}
  var X=bx.left+bx.width/2,Y=bx.top+bx.height/2,b=still?0:Math.max(0,1-(now-rgT)/900),g=cx.createRadialGradient(X,Y,10,X,Y,150*m);g.addColorStop(0,'rgba('+BGD+',.72)');g.addColorStop(.75,'rgba('+BGD+',.5)');g.addColorStop(1,'rgba('+BGD+',0)');cx.fillStyle=g;cx.beginPath();cx.arc(X,Y,150*m,0,7);cx.fill();
  for(var i=0;i<rgS.length;i++){var q=rgS[i],tw=still?.5:.5+.5*Math.sin(now/6000*Math.PI*2*(1+i%3)+q[3]),d=(118*q[1]+b*26)*m;cx.fillStyle='rgba('+(i%4?'243,223,172':PAPER)+','+Math.min(1,(.15+tw*.6+b*.5))+')';cx.beginPath();cx.arc(X+Math.cos(q[0])*d,Y+Math.sin(q[0])*d*.8,q[2]*(.6+tw*.5+b*.6),0,7);cx.fill()}
}
var timer=null;
function eraOf(y){for(var i=0;i<ERAS.length;i++)if(y>=ERAS[i][0]&&y<=ERAS[i][1])return ERAS[i][2];return ''}
function setYear(v,quiet){var was=year;
  year=v<=1996?0:v;$('year').value=v;
  if(year&&lost)setLost(false);if(year&&night)setNight(false);
  $('yr').textContent=year||'All time';
  if(year)$('ysub').textContent=eraOf(year)+' · '+fmt(meta.years[year]||0)+' hours';
  else $('ysub').textContent=fmt(meta.hours)+' hours in total';
  $('key').style.visibility=year?'visible':'hidden';
  $('ysongs').hidden=!(year&&meta.yt[year]);
  if(year)$('ysongs').textContent='Songs of '+year;
  if(year!==was)popYear();if(!quiet)launch();
  draw();
}
$('year').addEventListener('input',function(){stop();setYear(+this.value)});
$('ysongs').addEventListener('click',yearSongs);
function stop(){if(timer){clearInterval(timer);timer=null;$('play').textContent='▶';$('play').setAttribute('aria-label','Play through the years')}}
$('play').addEventListener('click',function(){
  if(timer){stop();return}
  if(+$('year').value>=2026||+$('year').value<=1996)setYear(1997);
  this.textContent='❚❚';this.setAttribute('aria-label','Pause');
  timer=setInterval(function(){var v=+$('year').value;if(v>=2026){stop();return}setYear(v+1)},1500);
});

// lost loves
function setNight(on){if(on&&gp)setGp(false);night=on;$('bnight').setAttribute('aria-pressed',on?'true':'false');if(on){if(lost)setLost(false);stop();endTour();if(year)setYear(1996,true);shoots=[];closeCard();fit(true);kick();$('hint').textContent='Plum: more late-night than usual. Honey: more daytime.';$('hint').classList.remove('off');setTimeout(function(){$('hint').classList.add('off')},6000)}else if(meta)setYear(+$('year').value,true);draw()}
function setGp(on){gp=on;$('bgp').setAttribute('aria-pressed',on===true?'true':'false');$('bsz').setAttribute('aria-pressed',on==='sz'?'true':'false');$('blive').setAttribute('aria-pressed',on==='live'?'true':'false');
  if(on){if(lost)setLost(false);if(night)setNight(false);stop();endTour();endGrow();if(year)setYear(1996,true);closeCard();fit(true);
    $('hint').textContent=on==='live'?'The ones I have stood in front of. The list is still growing.':on==='sz'?'I have Shazammed about '+Math.round(meta.sz[0]/50)*50+' songs. These artists made it onto my sky.':'The ones I sing along to when nobody is listening.';$('hint').classList.remove('off');setTimeout(function(){$('hint').classList.add('off')},6000);kick()}
  draw()}
function setLost(on){if(on&&gp)setGp(false);lost=on;$('blost').setAttribute('aria-pressed',on?'true':'false');if(on){if(night)setNight(false);stop();endTour();if(year)setYear(1996,true);shoots=[];closeCard();fit(true);kick()}draw()}
$('blost').addEventListener('click',function(){setLost(!lost)});
$('bhow').addEventListener('click',howMade);
$('bfloor').addEventListener('click',function(){timeline(null,'tickets')});
function cornerSongs(){
  var seen=stars.filter(function(s){return s.sk&&s.tr&&s.tr.length&&s.tr[0][1]&&s.sx>0&&s.sx<W&&s.sy>0&&s.sy<H&&s.fade>.3});
  seen.sort(function(a,b){return radius(b)*b.sk-radius(a)*a.sk});seen=seen.slice(0,12);sel=null;
  openCard(function(b){
    b.appendChild(el('p','g','From what is on screen now'));
    b.appendChild(el('h2',null,'Songs from this corner'));
    b.appendChild(el('p',null,seen.length?'My most played song from each of the '+seen.length+' biggest stars in view. Move the sky and ask again for a different mix.':'No stars in view. Zoom out a little and try again.'));
    var pl=el('div');pl.id='player';b.appendChild(pl);
    var ol=el('ol');seen.forEach(function(s){ol.appendChild(songRow(s.tr[0][0],s.tr[0][1],s.n,''))});b.appendChild(ol);
  });draw();
}
$('bcorner').addEventListener('click',cornerSongs);
$('bgrow').addEventListener('click',function(){
  if(grow){endGrow();return}
  playRiver();
});
/* sound: a 30 second preview fades in when a star sits in the middle of the screen */
function fade(a,to,done){var st=a.volume,t0=performance.now();(function f(){var t=Math.min(1,(performance.now()-t0)/900);a.volume=st+(to-st)*t;if(t<1)requestAnimationFrame(f);else if(done)done()})()}
/* one sound at a time: a song in the card switches the previews off, and switching the previews on closes the song */
function sndOff(){if(!snd&&!aud)return;snd=false;var o=aud;hush();if(o)o.pause();var b=$('bsound');b.setAttribute('aria-pressed','false');b.textContent='Sound'}
function songOff(){playN++;if(emb){emb.textContent='';emb=null}var p=$('player');if(p&&p.firstChild){p.textContent='';playing=null}}
function hush(){if(aud){var o=aud;aud=null;fade(o,0,function(){o.pause()})}sndFor=null;if(playing&&playing.pv){playing.pv=false;playing=null}}
function sing(s){
  var key=s.n+' '+s.tr[0][0];sndFor=s;
  function start(v){if(sndFor!==s||!snd||!v)return;var o=new Audio(v[0]);o.volume=0;o.play().then(function(){if(sndFor!==s||!snd||aud){o.pause();return}aud=o;fade(o,.7);playing=s;s.pv=true;
    $('hint').textContent='♪ '+v[1]+' · '+s.n+' · preview from Apple Music';$('hint').classList.remove('off')}).catch(function(){})}
  if(key in prev){start(prev[key]);return}
  fetch('https://itunes.apple.com/search?media=music&entity=song&limit=8&term='+encodeURIComponent(key)).then(function(r){return r.json()}).then(function(j){
    var lo=function(t){return String(t||'').toLowerCase()},an=lo(s.n),tn=lo(s.tr[0][0]);
    var same=(j.results||[]).filter(function(x){return x.previewUrl&&(lo(x.artistName).indexOf(an)>=0||an.indexOf(lo(x.artistName))>=0)});
    var hit=same.filter(function(x){return lo(x.trackName).indexOf(tn)===0})[0]||same[0];
    prev[key]=hit?[hit.previewUrl,hit.trackName]:null;start(prev[key])}).catch(function(){prev[key]=null});
}
function soundTick(now){
  if(!snd||now-sndT<400)return;sndT=now;
  var best=null,bd=1e9;
  if(!grow)for(var i=0;i<stars.length;i++){var s=stars[i];if(!s.sk||!s.tr||!s.tr.length)continue;var r=radius(s)*s.sk;if(r<24)continue;var d=Math.hypot(s.sx-W/2,s.sy-H/2);if(d<Math.max(r*1.6,140)&&d<bd){bd=d;best=s}}
  if(best===sndFor){sndWait=null;return}
  if(best!==sndWait){sndWait=best;sndWait_t=now;return}
  if(now-sndWait_t<700)return;
  hush();$('hint').classList.add('off');if(best)sing(best);
}
var sndWait_t=0;
$('bsound').addEventListener('click',function(){
  snd=!snd;this.setAttribute('aria-pressed',snd?'true':'false');this.textContent=snd?'Sound on':'Sound';
  if(!snd){hush();$('hint').classList.add('off')}
  else{songOff();$('hint').textContent='Fly close to a big star to hear it.';$('hint').classList.remove('off');setTimeout(function(){if(!aud)$('hint').classList.add('off')},5000)}
  kick();
});
function set3d(on,quiet){
  d3=on;$('b3d').setAttribute('aria-pressed',d3?'true':'false');fly=null;
  if(d3){yaw=.45;pitch=-.3;lastTouch=performance.now()-3000}
  if(!quiet){$('hint').textContent=d3?'Drag to look around. Tap a star or a genre.':'Scroll or pinch to zoom. Tap a star or a genre.';
    $('hint').classList.remove('off');setTimeout(function(){$('hint').classList.add('off')},5000)}
  fit(false);kick();
}
$('b3d').addEventListener('click',function(){set3d(!d3)});
$('bgp').addEventListener('click',function(){setGp(gp===true?false:true)});$('bsz').addEventListener('click',function(){setGp(gp==='sz'?false:'sz')});$('blive').addEventListener('click',function(){setGp(gp==='live'?false:'live')});
/* around the clock: what plays at each hour (Spotify years, Madrid time) */
function clockCard(){
  sel=null;var C=meta.clock,mx=0,pk=0;C.forEach(function(c,i){if(c[0]>mx){mx=c[0];pk=i}});
  openCard(function(b){
    b.appendChild(el('p','g','One day in my life'));
    b.appendChild(el('h2',null,'Around the clock'));
    var c=el('canvas');c.width=560;c.height=560;c.style.width='100%';c.style.maxWidth='280px';c.style.display='block';c.style.margin='8px auto';c.setAttribute('role','img');b.appendChild(c);
    var r=el('input');r.type='range';r.min=0;r.max=23;r.value=pk;r.style.width='100%';r.setAttribute('aria-label','Hour of the day');b.appendChild(r);
    var out=el('div');b.appendChild(out);
    function show(h){
      var g=c.getContext('2d');g.clearRect(0,0,560,560);g.lineCap='round';
      for(var i=0;i<24;i++){var an=-Math.PI/2+i/24*Math.PI*2,len=30+150*C[i][0]/mx;
        g.strokeStyle=i===h?'#cc5500':(i>=22||i<6)?'#8A3A73':'#006565';g.lineWidth=i===h?20:14;g.globalAlpha=i===h?1:.75;
        g.beginPath();g.moveTo(280+Math.cos(an)*78,280+Math.sin(an)*78);g.lineTo(280+Math.cos(an)*(78+len),280+Math.sin(an)*(78+len));g.stroke()}
      g.globalAlpha=1;g.fillStyle='#12302f';g.textAlign='center';g.textBaseline='middle';g.font='600 52px Literata,Georgia,serif';g.fillText((h<10?'0':'')+h+':00',280,280);
      c.setAttribute('aria-label','Clock of listening by hour. '+h+':00 selected.');
      out.textContent='';out.appendChild(el('h3',null,fmt(C[h][0])+' hours between '+h+':00 and '+((h+1)%24)+':00'));
      var ol=el('ol');C[h][1].forEach(function(n){var s=byName[n],li=el('li'),nm=el('span','nm'),bt=el('a',null,n);bt.href='#';bt.addEventListener('click',function(e){e.preventDefault();select(s,true)});nm.appendChild(bt);nm.appendChild(el('small',null,s.g==='?'?'':gal[s.g].name));li.appendChild(nm);ol.appendChild(li)});
      out.appendChild(ol);
    }
    r.addEventListener('input',function(){show(+this.value)});
    c.addEventListener('click',function(e){var q=c.getBoundingClientRect(),an=Math.atan2(e.clientY-q.top-q.height/2,e.clientX-q.left-q.width/2)+Math.PI/2;if(an<0)an+=Math.PI*2;var h=Math.round(an/(Math.PI*2)*24)%24;r.value=h;show(h)});
    show(pk);
    b.appendChild(el('p','it','Madrid time, Spotify years only. Plum is the night, from 22:00 to 6:00.'));
  });draw();
}
$('bclock').addEventListener('click',clockCard);
/* ask my music: a question goes to a small AI flow that knows only the totals on this page */
var ASK='https://n8n-t5ly.srv2030958.hstgr.cloud/webhook/pleko-music-sky-ask';
function askCard(){
  sel=null;
  openCard(function(b){
    b.appendChild(el('p','g','Ask my music'));
    b.appendChild(el('h2',null,'Ask it anything'));
    var f=el('form','match'),inp=el('input');inp.type='text';inp.maxLength=200;inp.placeholder='Who did Alex play most in 2019?';inp.setAttribute('aria-label','Your question');inp.autocomplete='off';f.appendChild(inp);
    var trap=el('input');trap.type='text';trap.name='web';trap.tabIndex=-1;trap.autocomplete='off';trap.setAttribute('aria-hidden','true');trap.style.cssText='position:absolute;left:-9999px;height:0;width:0;border:0;padding:0';f.appendChild(trap);
    var go2=el('button','pill dark','Ask');go2.type='submit';f.appendChild(go2);b.appendChild(f);
    var eg=el('p');['What plays at 3 in the morning?','Which year was the quietest?','Who came back after years away?'].forEach(function(t,i){if(i)eg.appendChild(document.createTextNode(' · '));var l=el('a',null,t);l.href='#';l.addEventListener('click',function(e){e.preventDefault();inp.value=t;send()});eg.appendChild(l)});b.appendChild(eg);
    var res=el('div');res.setAttribute('aria-live','polite');b.appendChild(res);
    b.appendChild(el('p','it','An AI answers from the totals on this page and nothing else. It can be wrong. Your question is sent to it and not saved. pleko ⚡ Alex’s assistant (automatic message)'));
    var busyQ=false;
    function send(){var q=inp.value.trim();if(busyQ||q.length<4)return;busyQ=true;go2.disabled=true;res.textContent='';res.appendChild(el('p',null,'Looking…'));
      fetch(ASK,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({q:q,web:trap.value})}).then(function(r){return r.json()}).then(function(j){
        res.textContent='';res.appendChild(el('h3',null,q));var p=el('p',null,String(j.answer||''));p.style.fontSize='18px';res.appendChild(p);
        var hit=(j.artists||[]).map(function(n){return byName[n]}).filter(Boolean);
        if(hit.length){var ol=el('ol');hit.forEach(function(s){var li=el('li'),nm=el('span','nm'),bt=el('a',null,s.n);bt.href='#';bt.addEventListener('click',function(e){e.preventDefault();select(s,true)});nm.appendChild(bt);nm.appendChild(el('small',null,(s.g==='?'?'Not sorted yet':gal[s.g].name)+' · '+fmt(s.h)+' hours'));li.appendChild(nm);ol.appendChild(li)});res.appendChild(ol)}
        endGrow();if(gp)setGp(false);if(lost)setLost(false);if(night)setNight(false);
        $('card').classList.add('on');
        if(j.year&&j.year!==year){yrs=true;$('byears').setAttribute('aria-pressed','true');bars();year=j.year;$('year').value=j.year;$('yr').textContent=j.year;$('ysub').textContent=eraOf(j.year)+' · '+fmt(meta.years[j.year]||0)+' hours';$('key').style.visibility='visible'}
        if(hit.length){var s0=hit[0],z=Math.min(2.4,(W<760?40:60)/Math.max(radius(s0),8));hover=s0;go(z,s0.x,s0.yy+(W<760&&!d3?H*.2/z:0),true,s0.z)}
        draw();kick();
      }).catch(function(){res.textContent='';res.appendChild(el('p',null,'No answer came back. Try again in a moment.'))}).then(function(){busyQ=false;go2.disabled=false});
    }
    f.addEventListener('submit',function(e){e.preventDefault();send()});
  });draw();
}
$('bask').addEventListener('click',askCard);
if(LITE){document.body.classList.add('lite');(function(){var said=false;try{said=sessionStorage.getItem('sky-lite')}catch(e){}
  var n=el('aside','lite-n'),full=location.pathname+'?full=1',b=el('button','pill','Got it'),a=el('a',null,'Show everything anyway');n.setAttribute('aria-label','About the phone version');n.appendChild(el('b',null,'You are on the light version'));n.appendChild(el('p',null,'This was made for a big screen. On a computer you can also listen to the music, watch the opening film, fly through the sky in 3D and see all the timelines.'));
  b.type='button';b.addEventListener('click',function(){n.remove();try{sessionStorage.setItem('sky-lite','1')}catch(e){}});a.href=full;var r=el('div','acts');r.appendChild(b);r.appendChild(a);n.appendChild(r);if(!said)document.body.appendChild(n);
  var t=el('a','lite-t','Light version');t.href=full;t.setAttribute('aria-label','Light version for phones. Tap to show everything anyway.');document.querySelector('.head').appendChild(t)})()}
$('bmore').addEventListener('click',function(){var l=this.parentNode.classList.toggle('less');this.textContent=l?'More':'Less';this.setAttribute('aria-expanded',l?'false':'true')});
/* the opening film: under a minute, then the sky is yours */
function filmStep(){
  if(!film)return;var i=film.i,top=meta.top,T=$('ttext');film.busy=true;
  if(i===0){fit(false);T.textContent='Thirty years of my music. '+fmt(meta.hours)+' hours of it counted.';film.d=4000}
  else if(i===1){growRate=650;grow=T0;bars();GN4={};GT4={};stars.forEach(function(s){s.bt=0});growShown=0;lastT=0;T.textContent='Watch it arrive, year by year.';film.d=18500}
  else if(i===2){endGrow();growRate=1700;var z=Math.min(3,(W<760?46:70)/top.r);sel=top;go(z,top.x,top.yy,true,top.z);T.textContent=top.n+' became the biggest star: '+fmt(top.h)+' hours.';film.d=7000}
  else if(i===3){sel=null;setLost(true);$('card').classList.remove('on');T.textContent='Some stars went dark. I loved them, then I stopped.';film.d=7000}
  else if(i===4){setLost(false);set3d(true,true);T.textContent='And it is a sky you can walk through.';film.d=8000}
  else if(i===5){T.textContent='Now it is yours. Look around, tap a star or a genre.';film.d=4500}
  else{film.busy=false;endFilm();return}
  film.busy=false;film.t0=performance.now();kick();
}
function startFilm(){
  closeCard();endTour();stop();endGrow();if(gp)setGp(false);if(lost)setLost(false);if(night)setNight(false);if(d3)set3d(false,true);setYear(1996,true);
  film={i:0,t0:0,d:0};$('tour').classList.add('on','film');$('tn').textContent='';$('tback').hidden=true;$('tnext').hidden=true;$('tend').textContent='Skip';$('hint').classList.add('off');
  filmStep();
}
function endFilm(){
  if(!film||film.busy)return;var was=film.i;film=null;endGrow();growRate=1700;if(lost)setLost(false);if(!d3&&!LITE)set3d(true,true);
  $('tour').classList.remove('on','film');$('tback').hidden=false;$('tnext').hidden=false;$('tend').textContent='End tour';sel=null;fit(true);kick();
}
$('bfilm').addEventListener('click',startFilm);
cv.addEventListener('pointerdown',function(){if(film)endFilm()},true);

$('bnight').addEventListener('click',function(){setNight(!night)});
$('bmatch').addEventListener('click',matchCard);
$('bpic').addEventListener('click',function(){sharePic('Alex’s music sky',fmt(meta.hours)+' hours · '+fmt(meta.plays)+' plays · '+fmt(meta.artists)+' artists')});

// guided tour
var ti=-1,TOUR=[];
function hrs(n,y){var s=byName[n];return s?fmt(y?s.y[y]||0:s.h):'0'}
function makeTour(){
  var top=meta.top;
  TOUR=[
    {y:1996,t:fmt(meta.hours)+' hours of music over thirty years. Every star is an artist. The bigger the star, the more hours.'},
    {y:2009,a:'Kate Bush',t:'2009. Kate Bush leads with '+hrs('Kate Bush',2009)+' hours, then Ane Brun and Viktoria Tolstoy with '+hrs('Ane Brun',2009)+' each.'},
    {y:2013,a:'Agnes Obel',t:'2013. Agnes Obel is on top with '+hrs('Agnes Obel',2013)+' hours, next to Buika and Lila Downs.'},
    {y:2015,g:'h',t:'By 2015 the dance floor has arrived: Flight Facilities, Katy B, Hot Natured and a first '+hrs('Bob Moses',2015)+' hours of Bob Moses.'},
    {y:2019,a:'RY X',t:'2019 belongs to RY X: '+hrs('RY X',2019)+' hours in a single year.'},
    {y:2023,a:top.n,t:'2023 is the biggest year of all, '+fmt(meta.years[2023])+' hours. '+top.n+' takes '+hrs(top.n,2023)+' of them and becomes the biggest star in the sky.'},
    {y:2025,a:'Addison Rae',t:'2025: Addison Rae arrives, and five of her songs pass 180 plays each.'},
    {y:2026,a:'Tori Amos',t:'2026: Cleo Sol leads, and Tori Amos is back with '+hrs('Tori Amos',2026)+' hours. Some stars never set.'},
    {y:1996,t:'That is the tour. Now it is yours: zoom in, tap a star, press play.'}
  ];
}
function showStop(){
  var st=TOUR[ti];stop();if(lost)setLost(false);if(night)setNight(false);$('card').classList.remove('on');sel=null;
  setYear(st.y);
  if(st.a&&byName[st.a]){var s=byName[st.a],z=Math.min(3.2,(W<760?46:70)/Math.max(radius(s),8));sel=s;go(z,s.x,s.yy+(W<760&&!d3?H*.08:0)/z,true,s.z)}
  else if(st.g){var g=gal[st.g];go(Math.min(W,H)/620,g.x,g.y,true,g.z)}
  else fit(true);
  kick();
  $('ttext').textContent=st.t;$('tn').textContent=(ti+1)+' of '+TOUR.length;
  $('tback').disabled=ti===0;$('tnext').textContent=ti===TOUR.length-1?'Done':'Next';
  $('tour').classList.add('on');$('hint').classList.add('off');
}
function endTour(){if(film&&film.busy)return;if(film){endFilm();return}if(ti<0)return;ti=-1;$('tour').classList.remove('on');sel=null;if(!yrs&&year)setYear(1996,true);draw()}
$('btour').addEventListener('click',function(){if(film)endFilm();ti=0;showStop()});
$('tnext').addEventListener('click',function(){if(ti>=TOUR.length-1){endTour();return}ti++;showStop()});
$('tback').addEventListener('click',function(){if(ti>0){ti--;showStop()}});
$('tend').addEventListener('click',endTour);

/* the timeline view lives in its own file and loads on the first press */
var tlAt='';
function timeline(s,v){
  stop();endTour();endGrow();if(snd)$('bsound').click();
  songOff();if(tl){tl.open(s,v);return}
  var b=$('btl');b.textContent='Loading…';
  function fail(){b.textContent='Timeline';$('hint').textContent='The timeline did not load. Try again in a moment.';$('hint').classList.remove('off')}
  var sc=document.createElement('script');sc.src='timeline.js?v=32';sc.onerror=fail;
  sc.onload=function(){fetch('timeline.json?v=8').then(function(r){return r.json()}).then(function(d){
    b.textContent='Timeline';
    tl=window.MusicTimeline({lite:LITE,phone:PHONE,el:el,stars:stars,meta:meta,openCard:openCard,closeCard:closeCard,page:select,embed:embed,quiet:songOff,where:function(v){tlAt=v;setLink(null);nuPaint()},cardOpen:function(){return $('card').classList.contains('on')},
      find:function(v){return seek(v)[0]},suggest:suggest,
      shown:function(on){tlOn=on;setLink(null);nuPaint();if(!on){draw();kick()}}});
    tl.load(d);tl.open(s,v)}).catch(fail)};
  document.body.appendChild(sc);
}
$('btl').addEventListener('click',function(){timeline()});
$('btapes').addEventListener('click',function(){timeline(null,'juke')});
fetch('data.json?v=45').then(function(r){return r.json()}).then(function(d){
  meta=d[0];stars=d.slice(1);
  meta.gal.forEach(function(g){gal[g.k]=g});GA=meta.gal;LG=gal;
  meta.hits={};meta.shoot.forEach(function(x){meta.hits[x[0]+'|'+x[1]]=x[2]});
  meta.gal.forEach(function(g){g.z=GZ[g.k]||0});meta.cum={};var run=0;for(var yy0=1996;yy0<=2026;yy0++){run+=meta.years[yy0]||0;meta.cum[yy0]=run}
  stars.forEach(function(s,i){s.ph=(i*2.399)%6.283;byName[s.n]=s;s.sp=SPD[s.g]||1;s.gp=GP.indexOf(s.n)>=0;var cc=s.c;s.c=cc?hex3(cc[0]):colourOf(s,i);s.c2=cc&&cc[1]?hex3(cc[1]):s.c;s.cum={};var c=0;for(var q=1996;q<=2026;q++){c+=s.y[q]||0;s.cum[q]=c}var hz=((i*7919)%1000)/1000-.5;s.z=s.g==='?'?hz*1700:(GZ[s.g]||0)+hz*380+(s.g2?((GZ[s.g2]||0)-(GZ[s.g]||0))*.14:0);
    var last=0;for(var y in s.y)if(s.y[y]>=1&&+y>last)last=+y;s.last=last;
    s.lost=s.h>=15&&last>0&&last<=2022});
  meta.top=stars[0];
  var seed=11;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  for(var i=0;i<260;i++)dust.push([(rnd()-.5)*9000,(rnd()-.5)*7000,.25+rnd()*.3,.6+rnd()*.9]);

  var st=$('stats');
  [[fmt(meta.hours),' hours · '],[fmt(meta.plays),' plays · '],[fmt(meta.artists),' artists, the '+stars.length+' most played shown']].forEach(function(p){st.appendChild(el('b',null,p[0]));st.appendChild(document.createTextNode(p[1]))});
  family();makeTour();
  size();if(LITE)fit(false);else set3d(true,true);setYear(1996,true);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){draw()});
  requestAnimationFrame(loop);nuStart();
  var qa=new URLSearchParams(location.search).get('a');var qv=new URLSearchParams(location.search).get('view');if(qv==='timeline')timeline();else if(qv==='jukebox')timeline(null,'juke');else if(qv==='mood')timeline(null,'desk');else if(qv==='shop'||qv==='tapes'||qv==='desk'||qv==='tickets'||qv==='map'||qv==='passport'||qv==='waves')timeline(null,qv);else if(route({}));
  else{var seen=false;try{seen=sessionStorage.getItem('sky-film');sessionStorage.setItem('sky-film','1')}catch(e){}if(!seen&&!still&&!LITE&&!new URLSearchParams(location.search).get('nofilm'))setTimeout(startFilm,900)}
  setTimeout(function(){$('hint').classList.add('off')},7000);setTimeout(function(){getPages(function(){})},2500);
}).catch(function(){$('stats').textContent='The music data did not load. Reload the page to try again.'});
addEventListener('resize',function(){size();if(lay==='gen'&&MD){meltPlace();MD.at=W+'x'+H;GA=MD.l;LG=MD.lm;stars.forEach(function(s){s.x=s.tx=s.mx;s.yy=s.ty=s.my})}if(meta)fit(false)});
})();
