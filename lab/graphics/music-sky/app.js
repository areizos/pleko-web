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
var ERAS=[[2009,2012,'First streams'],[2013,2015,'Voices and house'],[2016,2018,'Quieter years'],[2019,2021,'The RY X years'],[2022,2022,'Guitar and piano'],[2023,2024,'Peak listening'],[2025,2026,'Pop comes back']];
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
  var top=W<760?170:190,bot=W<760?150:120;
  var s=Math.min((W-60)/(x1-x0),(H-top-bot)/(y1-y0));
  MID=[(x0+x1)/2,(y0+y1)/2];
  if(d3){go(s*.9,MID[0],MID[1]+(bot-top)/2/s,animate,0);return}
  go(s,(x0+x1)/2,(y0+y1)/2+(bot-top)/2/s,animate);
}
var fly=null;
function go(s,wx,wy,animate,wz){
  var t={S:s,TX:W/2-wx*s,TY:H/2-wy*s,P:[wx,wy,wz||0]};
  if(!animate||still){S=t.S;TX=t.TX;TY=t.TY;PV=t.P;draw();return}
  fly={a:{S:S,TX:TX,TY:TY,P:PV.slice()},b:t,t0:performance.now(),d:d3?1300:900};
}
function zoomAt(f,px,py){
  var n=Math.max(.12,Math.min(24,S*f));f=n/S;
  if(d3){S=n;fly=null;draw();return}
  TX=px-(px-TX)*f;TY=py-(py-TY)*f;S=n;fly=null;draw();
}
function project(){
  var i,o,list=stars.concat(meta.gal);if(you)list.push(you);
  if(!d3){for(i=0;i<list.length;i++){o=list[i];o.sx=o.x*S+TX;o.sy=(o.yy!=null?o.yy:o.y)*S+TY;o.sk=S;o.fade=1}order=stars;return}
  var cy=Math.cos(yaw),sy=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch),Dw=1100/S+300,oy=(W<760&&$('card').classList.contains('on'))?116-H/2:0;
  for(i=0;i<list.length;i++){o=list[i];
    var vx=o.x-PV[0],vy=(o.yy!=null?o.yy:o.y)-PV[1],vz=o.z-PV[2];
    var x1=vx*cy+vz*sy,z1=-vx*sy+vz*cy,y1=vy*cp-z1*sp,z2=vy*sp+z1*cp;
    if(Dw+z2<80){o.sx=-99999;o.sy=-99999;o.sk=0;o.fade=0;o.dz=z2;continue}
    var k=Dw/(Dw+z2);o.sx=W/2+x1*S*k;o.sy=H/2+oy+y1*S*k;o.sk=S*Math.min(k,1.5);o.dz=z2;o.fade=k>1.5?Math.max(.06,1-(k-1.5)*1.6):Math.max(.3,Math.min(1,1-z2/2400));
  }
  order=stars.slice().sort(function(a,b){return b.dz-a.dz});
}
function hoursIn(s){return year?(s.y[year]||0):s.h}
function radius(s){
  if(grow){if(!s.bt)return 0;if(grow<2009&&s.y[2008])return Math.max(11-8.5*Math.max(0,Math.min(1,(grow-2006.5)/2.5)),s.r*Math.sqrt(s.y[2008]*Math.max(.15,Math.min(1,(grow-s.b)/(2009-s.b)))/s.h));var gy=Math.floor(grow),c=s.cum[gy]||0,c0=Math.floor(s.b)===gy?0:s.cum[gy-1]||0,b0=Math.floor(s.b)===gy?s.b-gy:0;c=c0+(c-c0)*Math.max(0,(grow-gy-b0)/(1-b0));return c>0?Math.max(1.2,s.r*Math.sqrt(c/s.h)):s.b<2010.6?1.8:0}
  if(!year)return s.r;
  var h=s.bt>performance.now()?0:s.y[year]||0;
  return h?3+2.6*Math.sqrt(h):Math.max(2.5,s.r*.3);
}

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
  if(p<=0)return;var mx=(x+gx)/2+(gy-y)*k,my=(y+gy)/2-(gx-x)*k;
  function at(t){var u=1-t;return [u*u*x+2*u*t*mx+t*t*gx,u*u*y+2*u*t*my+t*t*gy]}
  if(p>=1){cx.strokeStyle='rgba('+col+','+al+')';cx.beginPath();cx.moveTo(x,y);cx.quadraticCurveTo(mx,my,gx,gy);cx.stroke();return}
  p=1-Math.pow(1-p,2);var h=at(p),q=at(Math.max(0,p-.4)),r=at(Math.max(0,p-.2)),lg;
  cx.strokeStyle='rgba('+col+','+al+')';cx.beginPath();cx.moveTo(x,y);cx.quadraticCurveTo(x+(mx-x)*p,y+(my-y)*p,h[0],h[1]);cx.stroke();
  lg=cx.createLinearGradient(q[0],q[1],h[0],h[1]);lg.addColorStop(0,'rgba(255,255,255,0)');lg.addColorStop(1,'rgba(255,250,230,.95)');cx.strokeStyle=lg;cx.lineWidth=2.2;cx.beginPath();cx.moveTo(q[0],q[1]);cx.quadraticCurveTo(r[0],r[1],h[0],h[1]);cx.stroke();cx.lineWidth=1;
  cx.fillStyle='#fff';cx.beginPath();cx.arc(h[0],h[1],2.2,0,7);cx.fill()}
function kinLines(now){
  var end=grow?1:year?1:Math.max(0,1-(now-kinT)/1200);if(!end||lost||night||gp)return;
  for(var i=0;i<stars.length;i++){var s=stars[i],a;if(!s.kin.length||!s.sk||(grow?!s.bt:year&&s.f!==year))continue;a=age(s,now);if(a<60)continue;
    for(var j=0;j<s.kin.length;j++){var q=s.kin[j];if(!q.sk||(grow?!q.bt:year&&(q.f>year||q.bt>now)))continue;
      var p=(a-60-j*50)/FLY;strand(s.sx,s.sy,q.sx,q.sy,p,s.c,(year?.5:.3)*end*Math.min(s.fade,q.fade)*(p<1?1:Math.max(.25,Math.min(1,110/Math.hypot(s.sx-q.sx,s.sy-q.sy)))),j%2?-.12:.12);
      if(p>1&&p<1.7){var f=(p-1)/.7;cx.strokeStyle='rgba('+s.c+','+(1-f)*.8+')';cx.beginPath();cx.arc(q.sx,q.sy,radius(q)*q.sk+3+f*8,0,7);cx.stroke()}}}}
function bangs(now){
  if(still||(!grow&&!year)||lost||night||gp)return;
  for(var i=0;i<stars.length;i++){var s=stars[i];if(!s.bt||!s.sk||(!grow&&s.f!==year))continue;var a=age(s,now);if(a<0||a>520)continue;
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
  var ya=d3?yaw:-TX/1400,pi=d3?pitch:TY/1400,F=Math.max(W,H)*.75,i,j,g,pts,lo,la;
  var gx=W/2-Math.sin(ya)*W*.55,gy=H/2+Math.sin(pi)*H*.6,R=Math.max(W,H)*.8;
  g=cx.createRadialGradient(gx,gy,0,gx,gy,R);var hi=tone(skyAt(BGU+.07),1.25,38),lo2=tone(skyAt(BGU-.07),.55);g.addColorStop(0,'rgba('+hi+',.42)');g.addColorStop(.5,'rgba('+hi+',.14)');g.addColorStop(1,'rgba('+hi+',0)');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  gx=W-gx;gy=H-gy;g=cx.createRadialGradient(gx,gy,0,gx,gy,R);g.addColorStop(0,'rgba('+lo2+',.42)');g.addColorStop(1,'rgba('+lo2+',0)');cx.fillStyle=g;cx.fillRect(0,0,W,H);
  cx.lineWidth=1;
  for(i=0;i<12;i++){pts=[];for(j=-80;j<=80;j+=5){lo=i*Math.PI/6;la=j*Math.PI/180;pts.push([Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo)])}bgLine(pts,ya,pi,F,.1)}
  for(i=-60;i<=60;i+=30){pts=[];for(j=0;j<=360;j+=5){la=i*Math.PI/180;lo=j*Math.PI/180;pts.push([Math.cos(la)*Math.sin(lo),Math.sin(la),Math.cos(la)*Math.cos(lo)])}bgLine(pts,ya,pi,F,i?.1:.2)}
}
/* Sunburst (Alex, 28 Dec 2026): zoom in on an artist and one ray per month opens around them, clockwise from the first song to today. A long ray = many hours. */
var RAY=null,rayAsk=0,rayS=null,rayT=0,RAY0=40;
function rays(i){
  if(!RAY){if(!rayAsk){rayAsk=1;fetch('rays.json?v=1').then(function(r){return r.json()}).then(function(d){RAY=d;kick();draw()}).catch(function(){rayAsk=0})}return null}
  var a=RAY.a[i];if(!a||!a.length)return null;if(a.q)return a.q;
  var q={a:a[0],n:RAY.n-a[0],v:[],mx:0},k;for(k=0;k<a.length;k+=2){q.v[a[k]-a[0]]=a[k+1];q.mx=Math.max(q.mx,a[k+1])}
  return a.q=q;
}
function rayStar(){
  if(grow||lost||night||gp)return null;if(sel&&sel.sk&&radius(sel)*sel.sk>=RAY0&&sel.sx>0&&sel.sx<W&&sel.sy>0&&sel.sy<H&&(!year||hoursIn(sel)))return sel;
  var b=null,bd=1e9,i,s,r,d;
  for(i=0;i<stars.length;i++){s=stars[i];if(!s.sk||year&&!hoursIn(s))continue;r=radius(s)*s.sk;if(r<RAY0)continue;d=Math.hypot(s.sx-W/2,s.sy-H/2)-r-(s===rayS?180:0);if(s.sx>-r&&s.sx<W+r&&s.sy>-r&&s.sy<H+r&&d<bd){bd=d;b=s}}
  return b;
}
function rayLen(r){return Math.min(r*.95,Math.min(W,H)*.2)}
function burst(s,x,y,r,now){
  var q=rays(stars.indexOf(s));if(!q)return 0;
  if(rayS!==s){rayS=s;rayT=now}
  var L=rayLen(r),open=still?1:Math.min(1,(now-rayT)/1100),al=Math.min(1,(r-RAY0)/8+.3),r0=r+5,i,v,A,f,st=Math.PI*2/(q.n+Math.max(2,q.n*.04)),y0=+RAY.m0.slice(0,4)*12+ +RAY.m0.slice(5)-1+q.a,ev=q.n>96?2:1;
  if(still)kick();
  var g=cx.createRadialGradient(x,y,r,x,y,r0+L+46);g.addColorStop(0,'rgba('+BGD+',.9)');g.addColorStop(.75,'rgba('+BGD+',.72)');g.addColorStop(1,'rgba('+BGD+',0)');cx.globalAlpha=al;cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r0+L+46,0,7);cx.fill();
  cx.lineCap='round';cx.lineWidth=Math.max(1.4,Math.min(9,st*r0*.62));
  for(i=0;i<q.n;i++){
    f=still?1:Math.max(0,Math.min(1,(open*1.35-i/q.n)*2.9));if(!f)break;f=1-Math.pow(1-f,3);
    v=q.v[i]?Math.sqrt(q.v[i]/q.mx):0;A=(i+.5)*st-Math.PI/2;var c=Math.cos(A),n=Math.sin(A),yr=Math.floor((y0+i)/12),dim=year&&yr!==year?.22:1;
    cx.strokeStyle=v>.6&&s.c2!==s.c?'rgb('+s.c2+')':'rgb('+s.c+')';cx.globalAlpha=al*dim*(v?.55+.45*v:.16);
    cx.beginPath();cx.moveTo(x+c*r0,y+n*r0);cx.lineTo(x+c*(r0+1+v*L*f),y+n*(r0+1+v*L*f));cx.stroke();
  }
  cx.lineCap='butt';cx.lineWidth=1;
  if(r>70){cx.font='600 12px "Source Sans 3",system-ui,sans-serif';cx.textAlign='center';cx.textBaseline='middle';cx.fillStyle='rgb('+PAPER+')';
    var la=null;for(i=0;i<q.n;i++){var m=y0+i,Y=Math.floor(m/12);if(i&&(m%12||Y%ev))continue;A=(i+.5)*st-Math.PI/2;if(la!=null&&(A-la)*(r0+L)<34)continue;la=A;
      f=Math.min(1,Math.max(0,(open*1.35-i/q.n)*2.9));cx.globalAlpha=al*f*.9;cx.fillText(Y,x+Math.cos(A)*(r0+L+18),y+Math.sin(A)*(r0+L+14))}}
  cx.globalAlpha=1;return L+(r>70?34:4);
}
function draw(now){
  if(tlOn)return;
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
  project();
  // threads to a second genre
  cx.lineWidth=1;
  for(i=0;i<stars.length;i++){s=stars[i];if(!s.g2)continue;
    g=gal[s.g2];var on=(sel===s||hover===s);
    if(year&&!(s.y[year]))continue;if(lost&&!s.lost)continue;
    if(!s.sk||(grow&&!s.bt))continue;var ag2=grow||(year&&s.f===year)?age(s,now):1e6;
    strand(s.sx,s.sy,g.sx,g.sy,(ag2-60)/(FLY*1.3),s.c,on?.95:.2,.12);
  }
  kinLines(now);
  var labels=[],foc=rayStar(),list=order;if(!foc)rayS=null;else list=order.filter(function(q){return q!==foc}).concat([foc]);
  for(i=0;i<list.length;i++){s=list[i];var out=0;if(!s.sk)continue;
    r=radius(s)*s.sk;x=s.sx;y=s.sy;
    if(x<-r-80||x>W+r+80||y<-r-40||y>H+r+40)continue;
    if(grow&&!r)continue;
    var soon=year&&s.bt>now,hy=soon?0:hoursIn(s),un=s.g==='?',a,fill;
    if(night){fill=s.nt==null?'rgba('+PAPER+',.1)':s.nt>=meta.night+.08?'rgba(221,191,211,.95)':s.nt<=meta.night-.08?'rgba(243,223,172,.95)':'rgba('+PAPER+',.3)'}
    else if(gp){fill=(gp==='live'?s.live:gp==='sz'?s.sz:s.gp)?'rgba(217,162,27,'+(.85+.15*Math.sin(tw*1.5+s.ph))+')':'rgba('+PAPER+',.1)'}
    else if(lost){fill=s.lost?'rgba(221,191,211,'+(.9+.1*Math.sin(tw+s.ph))+')':'rgba('+PAPER+',.1)'}
    else if(grow){var nw=(s.y[Math.floor(grow)]||0)>s.h*.12;fill='rgba('+s.c+','+(nw?1:s.g==='?'?.45:.8)+')'}
    else if(!year){a=un?.3:.8+.2*Math.sin(tw*s.sp+s.ph);if(!un&&!still)r*=1+.05*Math.sin(tw*s.sp+s.ph);fill='rgba('+s.c+','+(un?.55:a)+')'}
    else if(s.f>year||soon){fill='rgba('+PAPER+',.1)'}
    else if(hy){a=.8+.2*Math.sin(tw+s.ph);fill='rgba('+s.c+','+a+')'}
    else fill='rgba('+MINT+',.3)';
    r=Math.max(r,un?1:1.4);if(!still&&(grow||(year&&s.f===year&&!soon)))r*=popScale(age(s,now));
    if(year&&hy&&r>3){var gr=cx.createRadialGradient(x,y,r*.6,x,y,r*2.1);gr.addColorStop(0,'rgba('+s.c+',.45)');gr.addColorStop(1,'rgba('+s.c+',0)');cx.fillStyle=gr;cx.beginPath();cx.arc(x,y,r*2.1,0,7);cx.fill()}
    var col=!night&&!gp&&!lost&&!(year&&(s.f>year||!hy));
    if(s===foc)out=burst(s,x,y,r,now);
    if(col&&r>2.5&&!out){cx.globalAlpha=(s.c2===s.c?.16:.34)*s.fade;cx.fillStyle='rgb('+s.c2+')';cx.beginPath();cx.arc(x,y,r*1.55,0,7);cx.fill();cx.globalAlpha=1}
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
    if(show)labels.push([s,x,y,r,hy,!!pic,out]);
    if(grow){if(s.es===2&&s.bt&&grow<2008&&!gp&&!night)labels.push([s,x,y,r,true]);continue} // the first years are nearly empty: name the ones I remember
    // albums when close: covers if Spotify gave one, dots if not
    if(s.al.length&&r>40&&(!foc||s===foc)&&!lost&&(!year||hy)){
      for(k=0;k<s.al.length;k++){
        var an=-Math.PI/2+(k+.5)*(Math.PI*2/s.al.length),big=r>70,cr=big?16:9,ar=r+(big?30:20)+(k%2)*10+out;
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
  bangs(now);
  // artist names
  cx.textAlign='center';
  labels.sort(function(a,b){return b[3]-a[3]});
  var used=[];
  for(i=0;i<labels.length;i++){var L=labels[i];s=L[0];r=L[3];
    var bigL=r>30,fs=bigL?16:r>16?14:12,txt=lost&&s.lost?s.n+' · '+(s.last===2008?'iTunes':s.last):s.n;
    cx.font=(bigL?'500 ':'')+fs+'px '+(bigL?'"Literata",Georgia,serif':'"Source Sans 3",system-ui,sans-serif');
    var inside=!L[5]&&r>34&&cx.measureText(txt).width<r*1.8;
    var ly=inside?L[2]:L[2]+r+fs*.9+(s===foc&&L[6]?L[6]+(H>0?22:0):0),w=cx.measureText(txt).width/2+4;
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
  // genre names, fading as you zoom in
  var ga=Math.max(0,Math.min(1,(1.9-S)/.7));
  if(ga>0){cx.textAlign='center';cx.textBaseline='middle';
    var gl=[],f;
    for(var key in gal){g=gal[key];f=Math.min(22,(W<760?10:15)+S*8);cx.font='italic '+f+'px "Literata",Georgia,serif';
      gl.push({t:g.name,x:g.sx,y:g.sy-g.lr*g.sk-f,w:cx.measureText(g.name).width+20,h:f*1.5})}
    gl.sort(function(a,b){return a.y-b.y});
    for(i=0;i<gl.length;i++)for(k=0;k<i;k++){var p1=gl[k],q=gl[i];if(Math.abs(p1.x-q.x)<(p1.w+q.w)/2+6&&Math.abs(p1.y-q.y)<p1.h+4)q.y=p1.y+p1.h+6}
    gl.forEach(function(q){cx.fillStyle='rgba('+BGD+','+(.78*ga)+')';rr(q.x-q.w/2,q.y-q.h/2,q.w,q.h,q.h/2);cx.fill();
      cx.fillStyle='rgba('+PAPER+','+ga+')';cx.fillText(q.t,q.x,q.y+1)});
  }
}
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
  else if(d3&&!still&&lastT&&now-lastTouch>4000&&ti<0&&!$('card').classList.contains('on'))yaw+=(now-lastT)*.00005;
  if(grow&&lastT){grow+=Math.min(100,now-lastT)/growRate/(grow<2003?.45:grow<2009?.9:1);for(var bi=0;bi<stars.length;bi++)if(!stars[bi].bt&&grow>=stars[bi].b)stars[bi].bt=still?1:now;var gyr=Math.floor(grow);if(grow>=2027){endGrow()}else if(gyr!==growShown){growShown=gyr;$('yr').textContent=gyr;$('ysub').textContent=gyr<2009?(function(n){return n+(n===1?' artist':' artists')})(stars.filter(function(s){return s.b<gyr+1}).length)+' so far · '+(gyr<2008?'dates are estimates':'the iTunes years'):eraOf(gyr)+' · '+fmt(meta.cum[gyr]-stars.reduce(function(z,s){return z+(s.b>=gyr+1?s.y[2008]||0:0)},0))+' hours so far';$('year').value=Math.max(2008,gyr)}}
  if(film&&now-film.t0>film.d){film.i++;filmStep()}
  lastT=now;
  draw(now);drawYou(now);soundTick(now);
  if(!still||fly||grow||film)requestAnimationFrame(loop);else idle=true;
}
var growShown=0;
function endGrow(){if(!grow)return;grow=0;kinT=performance.now();stars.forEach(function(s){s.bt=1});growShown=0;$('bgrow').setAttribute('aria-pressed','false');$('bgrow').textContent='Watch it grow';setYear(2007,true)}
function kick(){if(still&&idle){idle=false;requestAnimationFrame(loop)}}

function pick(px,py){
  var best=null,bd=1e9;
  for(var i=0;i<stars.length;i++){var s=stars[i];if(!s.sk)continue;var r=Math.max(radius(s)*s.sk,10),dx=s.sx-px,dy=s.sy-py,d=Math.hypot(dx,dy);
    if(d<r+4&&d-r-(d3?s.dz*.001:0)<bd){bd=d-r-(d3?s.dz*.001:0);best=s}}
  return best;
}

/* the card: one artist, the songs of a year, or how this was made */
function openCard(build){var b=$('cbody');b.textContent='';build(b);$('card').classList.add('on');$('card').scrollTop=0;$('hint').classList.add('off')}
function setLink(s){try{history.replaceState(null,'',s?'?a='+encodeURIComponent(s.n).replace(/%20/g,'+'):location.pathname+(tlOn?'?view='+(tlAt==='juke'?'jukebox':tlAt==='shop'||tlAt==='tapes'?tlAt:'timeline'):''))}catch(e){}}
function closeCard(){setLink(null);$('card').classList.remove('on');$('cbody').textContent='';sel=null;playing=null;draw()}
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
function select(s,flyTo){setLink(s);
  if(!s){closeCard();return}
  sel=s;
  openCard(function(b){
    b.appendChild(el('p','g',s.g==='?'?'Not sorted yet':gal[s.g].name+(s.g2?' · '+gal[s.g2].name:'')));
    b.appendChild(el('h2',null,s.n));
    b.appendChild(link(s.id?SP+'artist/'+s.id:SP+'search/'+encodeURIComponent(s.n)+'/artists','Open in Spotify ↗','open'));
    var nums=el('div','nums');
    [[fmt(s.h),'hours'],[fmt(s.p),'plays'],[s.es?'~'+Math.floor(s.b):s.f===2008?'iTunes':s.f,s.es?'with me since':'on repeat since']].forEach(function(p){var d=el('div');d.appendChild(el('b',null,p[0]));d.appendChild(document.createTextNode(p[1]));nums.appendChild(d)});
    b.appendChild(nums);
    var bars=el('div','bars'),mx=0,y;
    for(y=2009;y<=2026;y++)mx=Math.max(mx,s.y[y]||0);
    for(y=2009;y<=2026;y++){var i=el('i');i.style.height=(mx?(s.y[y]||0)/mx*100:0)+'%';i.title=y+': '+(s.y[y]||0)+' h';if(y===year)i.className='now';bars.appendChild(i)}
    b.appendChild(bars);
    var bx=el('div','bars-x');bx.appendChild(el('span',null,'2009'));bx.appendChild(el('span',null,'2026'));b.appendChild(bx);
    var notes=[];
    if(s.es)notes.push(s.es===2?'The start year is from memory.':'The start year is an estimate.');
    if(s.y[2008])notes.push(fmt(s.y[2008])+' of those hours are from the iTunes years, before streaming.');
    if(s.nt!=null)notes.push(Math.round(s.nt*100)+'% of the listening is after 22:00 (my average is '+Math.round(meta.night*100)+'%).');
    if(s.lost)notes.push('A lost love: last on repeat in '+(s.last===2008?'the iTunes years':s.last)+'.');
    if(notes.length)b.appendChild(el('p','it',notes.join(' ')));
    if(s.live)[['Seen live',function(c){return !c[2]}],['On the dance floor',function(c){return c[2]}]].forEach(function(k){var ls=s.live.filter(k[1]);if(!ls.length)return;b.appendChild(el('h3',null,k[0]));var lo=el('ol','live');ls.forEach(function(c){var li=el('li'),n=el('span','nm');n.textContent=c[1]||'Yes, I was there';if(c[0])n.appendChild(el('small',null,c[0]));li.appendChild(n);lo.appendChild(li)});b.appendChild(lo)})
    if(s.sz){b.appendChild(el('h3',null,'Shazammed'));var lz=el('ol','live');s.sz.forEach(function(c){var li=el('li'),n=el('span','nm');n.textContent=c[0];n.appendChild(el('small',null,String(c[1])));li.appendChild(n);lz.appendChild(li)});b.appendChild(lz)}
    var sv=el('button','pill dark','Save a picture');sv.addEventListener('click',function(){sharePic(s.n+' in Alex’s music sky',fmt(s.h)+' hours · '+fmt(s.p)+' plays')});b.appendChild(sv);
    var tb=el('button','pill dark','On the timeline');tb.style.marginLeft='8px';tb.addEventListener('click',function(){timeline(s)});b.appendChild(tb);
    var cl=el('button','pill dark','Copy link');cl.style.marginLeft='8px';cl.addEventListener('click',function(){var t=this;if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(function(){t.textContent='Link copied';setTimeout(function(){t.textContent='Copy link'},2000)})});b.appendChild(cl);
    var pl=el('div');pl.id='player';pl.style.marginTop='16px';b.appendChild(pl);
    if(s.tr.length){b.appendChild(el('h3',null,'Most played songs'));var ol=el('ol');
      s.tr.forEach(function(t){var hit=meta.hits[s.n+'|'+t[0]];ol.appendChild(songRow(t[0],t[1],null,hit?hit+' plays':null))});b.appendChild(ol)}
    if(s.al.length){b.appendChild(el('h3',null,'Most played albums'));var ol2=el('ol');
      s.al.forEach(function(a){var li=el('li'),im=el('img');im.alt='';im.width=32;im.height=32;
        var got=thumb('track',a[2],function(img){im.src=img.src});if(got)im.src=got.src;
        li.appendChild(im);var n=el('span','nm');n.appendChild(link(SP+'search/'+encodeURIComponent(s.n+' '+a[0])+'/albums',a[0]));li.appendChild(n);
        li.appendChild(el('span',null,fmt(a[1])+' h'));ol2.appendChild(li)});b.appendChild(ol2)}
  });
  if(flyTo){var ph=W<760,z=Math.max(S,Math.min(24,(ph?46:Math.min(100,H*.135))/s.r));
    /* leave room for the card, so the sunburst is in full view */
    go(z,s.x+(ph||d3?0:Math.max(0,W/2-(W-372)*.56)/z),s.yy+(d3?0:ph?(H/2-116)/z:-H*.05/z),true,s.z);kick()}
  draw();
}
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
    [['The raw files','35 files from Spotify and one from iTunes. Rows of text: a time, a song, how long it played. '+fmt(meta.plays)+' rows worth keeping.'],
     ['Adding it up','Claude, an AI assistant, added up every play by artist, album, song and year. '+fmt(meta.artists)+' artists came out. The '+stars.length+' most played made it into the sky.'],
     ['Sorting','Claude sorted the '+stars.filter(function(s){return s.g!=='?'}).length+' biggest into 12 genres from what it knows about them. I correct the ones it gets wrong. The rest wait in the outer ring.'],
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
    for(var i=0;i<3;i++){var inp=el('input');inp.type='text';inp.setAttribute('list','names');inp.setAttribute('aria-label','Artist '+(i+1));inp.placeholder='Artist '+(i+1);inp.autocomplete='off';ins.push(inp);f.appendChild(inp)}
    var go2=el('button','pill dark','Look in the sky');go2.type='submit';f.appendChild(go2);b.appendChild(f);
    var res=el('div');b.appendChild(res);
    f.addEventListener('submit',function(e){e.preventDefault();res.textContent='';var hit=0,asked=0,ol=el('ol');
      var found=[];ins.forEach(function(inp){var v=inp.value.trim().toLowerCase();if(!v)return;asked++;
        var s=stars.filter(function(s){return s.n.toLowerCase()===v})[0]||stars.filter(function(s){return s.n.toLowerCase().indexOf(v)===0})[0];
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
        endGrow();if(year)setYear(2007,true);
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
cv.addEventListener('pointerdown',function(e){cv.setPointerCapture(e.pointerId);pts[e.pointerId]={x:e.clientX,y:e.clientY};moved=0;pd=0;fly=null;lastTouch=performance.now();cv.classList.add('drag');$('hint').classList.add('off')});
cv.addEventListener('pointermove',function(e){
  var p=pts[e.pointerId],ids=Object.keys(pts);
  if(!p){var h=pick(e.clientX,e.clientY);if(h!==hover){hover=h;cv.classList.toggle('hit',!!h);draw()}return}
  lastTouch=performance.now();
  if(ids.length===1&&d3){yaw+=(e.clientX-p.x)*.005;pitch=Math.max(-1.3,Math.min(1.3,pitch-(e.clientY-p.y)*.005));moved+=Math.abs(e.clientX-p.x)+Math.abs(e.clientY-p.y)}
  else if(ids.length===1){TX+=e.clientX-p.x;TY+=e.clientY-p.y;moved+=Math.abs(e.clientX-p.x)+Math.abs(e.clientY-p.y)}
  p.x=e.clientX;p.y=e.clientY;
  if(ids.length===2){var a=pts[ids[0]],b=pts[ids[1]],d=Math.hypot(a.x-b.x,a.y-b.y);if(pd)zoomAt(d/pd,(a.x+b.x)/2,(a.y+b.y)/2);pd=d;moved=99}
  draw();
});
function up(e){if(!pts[e.pointerId])return;delete pts[e.pointerId];pd=0;cv.classList.remove('drag');
  if(moved<6&&e.type==='pointerup'){var s=pick(e.clientX,e.clientY);if(s)select(s,true);else if(sel)closeCard()}}
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
cv.addEventListener('wheel',function(e){e.preventDefault();lastTouch=performance.now();$('hint').classList.add('off');zoomAt(Math.exp(-e.deltaY*(e.ctrlKey?.01:.0016)),e.clientX,e.clientY)},{passive:false});
$('zin').addEventListener('click',function(){zoomAt(1.5,W/2,H/2)});$('zout').addEventListener('click',function(){zoomAt(1/1.5,W/2,H/2)});
$('home').addEventListener('click',function(){closeCard();fit(true);kick()});
$('close').addEventListener('click',closeCard);
addEventListener('keydown',function(e){
  if(e.target.tagName==='INPUT'||tlOn)return;
  var k=e.key;if(k==='+'||k==='=')zoomAt(1.3,W/2,H/2);else if(k==='-')zoomAt(1/1.3,W/2,H/2);
  else if(d3&&k.indexOf('Arrow')===0){lastTouch=performance.now();if(k==='ArrowLeft')yaw-=.12;if(k==='ArrowRight')yaw+=.12;if(k==='ArrowUp')pitch=Math.min(1.3,pitch+.12);if(k==='ArrowDown')pitch=Math.max(-1.3,pitch-.12);draw()}
  else if(k==='ArrowLeft'){TX+=60;draw()}else if(k==='ArrowRight'){TX-=60;draw()}else if(k==='ArrowUp'){TY+=60;draw()}else if(k==='ArrowDown'){TY-=60;draw()}
  else if(k==='Escape'){closeCard();endTour()}
});
$('find').addEventListener('change',function(){var v=this.value.trim().toLowerCase();if(!v)return;
  var s=stars.filter(function(s){return s.n.toLowerCase()===v})[0]||stars.filter(function(s){return s.n.toLowerCase().indexOf(v)===0})[0]||stars.filter(function(s){return s.n.toLowerCase().indexOf(v)>=0})[0];
  if(s){select(s,true);this.blur()}});

// time and eras
var timer=null;
function eraOf(y){for(var i=0;i<ERAS.length;i++)if(y>=ERAS[i][0]&&y<=ERAS[i][1])return ERAS[i][2];return ''}
function setYear(v,quiet){var was=year;
  year=v<=2007?0:v;$('year').value=v;
  if(year&&lost)setLost(false);if(year&&night)setNight(false);
  $('yr').textContent=year===2008?'iTunes years':year||'All time';
  if(year===2008)$('ysub').textContent=fmt(meta.years[2008]||0)+' hours, before streaming';
  else if(year)$('ysub').textContent=eraOf(year)+' · '+fmt(meta.years[year]||0)+' hours';
  else $('ysub').textContent=fmt(meta.hours)+' hours in total';
  $('key').style.visibility=year?'visible':'hidden';
  $('ysongs').hidden=!(year>2008&&meta.yt[year]);
  if(year>2008)$('ysongs').textContent='Songs of '+year;
  if(year!==was)popYear();if(!quiet)launch();
  if(sel)select(sel);else draw();
}
$('year').addEventListener('input',function(){stop();setYear(+this.value)});
$('ysongs').addEventListener('click',yearSongs);
function stop(){if(timer){clearInterval(timer);timer=null;$('play').textContent='▶';$('play').setAttribute('aria-label','Play through the years')}}
$('play').addEventListener('click',function(){
  if(timer){stop();return}
  if(+$('year').value>=2026||+$('year').value<=2007)setYear(2008);
  this.textContent='❚❚';this.setAttribute('aria-label','Pause');
  timer=setInterval(function(){var v=+$('year').value;if(v>=2026){stop();return}setYear(v+1)},1500);
});

// lost loves
function setNight(on){if(on&&gp)setGp(false);night=on;$('bnight').setAttribute('aria-pressed',on?'true':'false');if(on){if(lost)setLost(false);stop();endTour();if(year)setYear(2007,true);shoots=[];closeCard();fit(true);kick();$('ysub').textContent='Plum: more late-night than usual. Honey: more daytime.'}else if(meta)setYear(+$('year').value,true);draw()}
function setGp(on){gp=on;$('bgp').setAttribute('aria-pressed',on===true?'true':'false');$('bsz').setAttribute('aria-pressed',on==='sz'?'true':'false');$('blive').setAttribute('aria-pressed',on==='live'?'true':'false');
  if(on){if(lost)setLost(false);if(night)setNight(false);stop();endTour();endGrow();if(year)setYear(2007,true);closeCard();if(on==='live'||on==='sz')fit(true);else{var g=gal.p;go(Math.min(W,H)/560,g.x,g.y,true,g.z)}
    $('hint').textContent=on==='live'?'The ones I have stood in front of. The list is still growing.':on==='sz'?'I have Shazammed about '+Math.round(meta.sz[0]/50)*50+' songs. These artists made it onto my sky.':'The ones I sing along to when nobody is listening.';$('hint').classList.remove('off');setTimeout(function(){$('hint').classList.add('off')},6000);kick()}
  draw()}
function setLost(on){if(on&&gp)setGp(false);lost=on;$('blost').setAttribute('aria-pressed',on?'true':'false');if(on){if(night)setNight(false);stop();endTour();if(year)setYear(2007,true);shoots=[];closeCard();fit(true);kick()}draw()}
$('blost').addEventListener('click',function(){setLost(!lost)});
$('bhow').addEventListener('click',howMade);
function floorCard(){openCard(function(b){b.appendChild(el('div','lab','Seen live'));b.appendChild(el('h2',null,'On the dance floor'));
  var ol=el('ol','live');(meta.floor||[]).forEach(function(c){var li=el('li'),nm=el('span','nm'),s=byName[c[1]];
    if(s){var bt=el('a',null,c[1]);bt.href='#';bt.addEventListener('click',function(e){e.preventDefault();select(s,true)});nm.appendChild(bt)}else nm.appendChild(document.createTextNode(c[1]));
    var w=[c[0],c[2]].filter(Boolean).join(' · ');if(w)nm.appendChild(el('small',null,w));li.appendChild(nm);ol.appendChild(li)});b.appendChild(ol)})}
$('bfloor').addEventListener('click',floorCard);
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
  closeCard();endTour();stop();if(lost)setLost(false);if(night)setNight(false);setYear(2007,true);fit(false);
  grow=T0;stars.forEach(function(s){s.bt=0});growShown=0;lastT=0;this.setAttribute('aria-pressed','true');this.textContent='Stop';$('key').style.visibility='hidden';kick();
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
  if(!quiet){$('hint').textContent=d3?'Drag to look around. Scroll or pinch to fly in.':'Scroll or pinch to zoom. Tap a star.';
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
        if(j.year&&j.year!==year){year=j.year;$('year').value=j.year;$('yr').textContent=j.year===2008?'iTunes years':j.year;$('ysub').textContent=(j.year===2008?'before streaming':eraOf(j.year))+' · '+fmt(meta.years[j.year]||0)+' hours';$('key').style.visibility='visible'}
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
  else if(i===1){growRate=650;grow=T0;stars.forEach(function(s){s.bt=0});growShown=0;lastT=0;T.textContent='Watch it arrive, year by year. The first years are from memory.';film.d=18500}
  else if(i===2){endGrow();growRate=1700;var z=Math.min(3,(W<760?46:70)/top.r);sel=top;go(z,top.x,top.yy,true,top.z);T.textContent=top.n+' became the biggest star: '+fmt(top.h)+' hours.';film.d=7000}
  else if(i===3){sel=null;setLost(true);$('card').classList.remove('on');T.textContent='Some stars went dark. I loved them, then I stopped.';film.d=7000}
  else if(i===4){setLost(false);set3d(true,true);T.textContent='And it is a sky you can walk through.';film.d=8000}
  else if(i===5){set3d(false,true);fit(true);T.textContent='Now it is yours. Drag, zoom, tap a star.';film.d=4500}
  else{film.busy=false;endFilm();return}
  film.busy=false;film.t0=performance.now();kick();
}
function startFilm(){
  closeCard();endTour();stop();endGrow();if(gp)setGp(false);if(lost)setLost(false);if(night)setNight(false);if(d3)set3d(false,true);setYear(2007,true);
  film={i:0,t0:0,d:0};$('tour').classList.add('on','film');$('tn').textContent='';$('tback').hidden=true;$('tnext').hidden=true;$('tend').textContent='Skip';$('hint').classList.add('off');
  filmStep();
}
function endFilm(){
  if(!film||film.busy)return;var was=film.i;film=null;endGrow();growRate=1700;if(lost)setLost(false);if(d3&&was<6)set3d(false,true);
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
    {y:2007,t:fmt(meta.hours)+' hours of music since the iTunes days. Every star is an artist. The bigger the star, the more hours.'},
    {y:2008,a:'Tori Amos',t:'Before streaming there was an iTunes library. Tori Amos leads it with '+hrs('Tori Amos',2008)+' hours, then Kate Bush with '+hrs('Kate Bush',2008)+'.'},
    {y:2013,a:'Agnes Obel',t:'2013, the first full year on Spotify. Agnes Obel is on top with '+hrs('Agnes Obel',2013)+' hours, next to Buika and Lila Downs.'},
    {y:2015,g:'h',t:'By 2015 the dance floor has arrived: Flight Facilities, Katy B, Hot Natured and a first '+hrs('Bob Moses',2015)+' hours of Bob Moses.'},
    {y:2019,a:'RY X',t:'2019 belongs to RY X: '+hrs('RY X',2019)+' hours in a single year.'},
    {y:2022,a:'Raoul Vignal',t:'2022 goes quiet. Raoul Vignal on guitar ('+hrs('Raoul Vignal',2022)+' hours) and Guillaume Poncelet on piano ('+hrs('Guillaume Poncelet',2022)+').'},
    {y:2023,a:top.n,t:'2023 is the biggest year of all, '+fmt(meta.years[2023])+' hours. '+top.n+' takes '+hrs(top.n,2023)+' of them and becomes the biggest star in the sky.'},
    {y:2025,a:'Addison Rae',t:'2025: Addison Rae arrives, and five of her songs pass 180 plays each.'},
    {y:2026,a:'Tori Amos',t:'2026: Cleo Sol leads, and Tori Amos is back with '+hrs('Tori Amos',2026)+' hours. Some stars never set.'},
    {y:2007,t:'That is the tour. Now it is yours: zoom in, tap a star, press play.'}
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
function endTour(){if(film&&film.busy)return;if(film){endFilm();return}if(ti<0)return;ti=-1;$('tour').classList.remove('on');sel=null;draw()}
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
  var sc=document.createElement('script');sc.src='timeline.js?v=11';sc.onerror=fail;
  sc.onload=function(){fetch('timeline.json?v=1').then(function(r){return r.json()}).then(function(d){
    b.textContent='Timeline';
    tl=window.MusicTimeline({lite:LITE,phone:PHONE,el:el,stars:stars,meta:meta,openCard:openCard,closeCard:closeCard,select:select,embed:embed,quiet:songOff,where:function(v){tlAt=v;setLink(null)},cardOpen:function(){return $('card').classList.contains('on')},
      find:function(v){v=v.trim().toLowerCase();return stars.filter(function(x){return x.n.toLowerCase()===v})[0]},
      shown:function(on){tlOn=on;setLink(null);if(!on){draw();kick()}}});
    tl.load(d);tl.open(s,v)}).catch(fail)};
  document.body.appendChild(sc);
}
$('btl').addEventListener('click',function(){timeline()});
$('btapes').addEventListener('click',function(){timeline(null,'juke')});
fetch('data.json?v=13').then(function(r){return r.json()}).then(function(d){
  meta=d[0];stars=d.slice(1);
  meta.gal.forEach(function(g){gal[g.k]=g});
  meta.hits={};meta.shoot.forEach(function(x){meta.hits[x[0]+'|'+x[1]]=x[2]});
  meta.gal.forEach(function(g){g.z=GZ[g.k]||0});meta.cum={};var run=0;for(var yy0=2008;yy0<=2026;yy0++){run+=meta.years[yy0]||0;meta.cum[yy0]=run}
  stars.forEach(function(s,i){s.ph=(i*2.399)%6.283;byName[s.n]=s;s.sp=SPD[s.g]||1;s.gp=GP.indexOf(s.n)>=0;var cc=s.c;s.c=cc?hex3(cc[0]):colourOf(s,i);s.c2=cc&&cc[1]?hex3(cc[1]):s.c;s.cum={};var c=0;for(var q=2008;q<=2026;q++){c+=s.y[q]||0;s.cum[q]=c}var hz=((i*7919)%1000)/1000-.5;s.z=s.g==='?'?hz*1700:(GZ[s.g]||0)+hz*380+(s.g2?((GZ[s.g2]||0)-(GZ[s.g]||0))*.14:0);
    var last=0;for(var y in s.y)if(s.y[y]>=1&&+y>last)last=+y;s.last=last;
    s.lost=s.h>=15&&last>0&&last<=2022});
  meta.top=stars[0];
  var seed=11;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  for(var i=0;i<260;i++)dust.push([(rnd()-.5)*9000,(rnd()-.5)*7000,.25+rnd()*.3,.6+rnd()*.9]);
  var dl=$('names');stars.forEach(function(s){var o=document.createElement('option');o.value=s.n;dl.appendChild(o)});
  var st=$('stats');
  [[fmt(meta.hours),' hours · '],[fmt(meta.plays),' plays · '],[fmt(meta.artists),' artists, the '+stars.length+' most played shown']].forEach(function(p){st.appendChild(el('b',null,p[0]));st.appendChild(document.createTextNode(p[1]))});
  family();makeTour();
  size();fit(false);setYear(2007,true);
  if(document.fonts&&document.fonts.ready)document.fonts.ready.then(function(){draw()});
  requestAnimationFrame(loop);
  var qa=new URLSearchParams(location.search).get('a');var qv=new URLSearchParams(location.search).get('view');if(qv==='timeline')timeline();else if(qv==='jukebox')timeline(null,'juke');else if(qv==='shop'||qv==='tapes')timeline(null,qv);else if(qa&&byName[qa])setTimeout(function(){select(byName[qa],true)},600);
  else{var seen=false;try{seen=sessionStorage.getItem('sky-film');sessionStorage.setItem('sky-film','1')}catch(e){}if(!seen&&!still&&!LITE&&!new URLSearchParams(location.search).get('nofilm'))setTimeout(startFilm,900)}
  setTimeout(function(){$('hint').classList.add('off')},7000);
}).catch(function(){$('stats').textContent='The music data did not load. Reload the page to try again.'});
addEventListener('resize',function(){size();if(meta)fit(false)});
})();
