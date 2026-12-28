/* Drawn views of the timeline: Honeycomb, Worlds inside worlds, the River and What came of it. Loaded on first use.
   Data: timeline.json (totals per month and week) and views.json (hours per subgenre and month). */
window.MusicViews=function(A){
'use strict';
var el=A.el,stars=A.stars,T=null,V=null,TAU=Math.PI*2,MN=A.MN,ML=A.ML,GN=A.GN;
var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var root=el('div','mt vw'),bar=el('div','tl-row'),wrap=el('div','vw-in'),cv=el('canvas'),tip=el('div','tl-tip'),leg=el('div','tl-row vw-leg'),cx=cv.getContext('2d');
cv.tabIndex=0;cv.setAttribute('role','img');tip.setAttribute('aria-live','polite');wrap.appendChild(cv);wrap.appendChild(tip);root.appendChild(bar);root.appendChild(wrap);root.appendChild(leg);
var W=0,H=0,DPR=1,view='',st={by:'m',deep:false,g:null},items=[],hov=-1,t0=0,raf=0,on=false,YR=[],PAPER='#F6F1E7',MINT='#BFE3D6';
var GC={a:'#F5607A',e:'#5B8DEF',p:'#FF9DC4',d:'#FFC83D',h:'#FF6B2C',t:'#8E7CFF',s:'#D9463B',r:'#6FD6FF',f:'#A8D65C',m:'#D8E6F2',j:'#C98A3E',l:'#2EE6A8'},GK=A.gal.map(function(g){return g.k}).filter(function(k){return GC[k]});
function rgb(c){if(c[0]==='#'){var n=parseInt(c.slice(1),16);return [n>>16,n>>8&255,n&255]}return c.replace(/[^\d,]/g,'').split(',').map(Number)}
function colOf(a){return typeof a==='number'&&a>=0&&stars[a]&&stars[a].c?'rgb('+stars[a].c+')':'#8FC9BC'}
function nameOf(a){return typeof a==='number'?(stars[a]?stars[a].n:''):a||''}
function ink(c){var q=rgb(c);return q[0]*.299+q[1]*.587+q[2]*.114>115?'#062E2E':'#fff'}
function mix(c,w,k){var q=rgb(c),z=w?255:20;return 'rgb('+q.map(function(v){return Math.round(v+(z-v)*k)}).join(',')+')'}
function hrs(v){v=v/10;return v<1&&v>0?'under 1 hour':Math.round(v).toLocaleString('en-GB')+(Math.round(v)===1?' hour':' hours')}
function font(s,w,f){cx.font=(w||600)+' '+s+'px '+(f?'Literata,serif':'"Source Sans 3",system-ui,sans-serif')}
function text(t,x,y,s,c,al,w,f){font(s,w,f);cx.fillStyle=c;cx.textAlign=al||'center';cx.textBaseline='middle';cx.fillText(t,x,y)}
function lines(t,max){var L=[''];t.split(' ').forEach(function(w){var l=L[L.length-1];if(l&&cx.measureText(l+' '+w).width>max)L.push(w);else L[L.length-1]=l?l+' '+w:w});return L}
function named(t,x,y,r,c,max,min){for(var s=max;s>=(min||9);s--){font(s,700);var L=lines(t,r*1.6);if(L.length*s*1.1<r*1.3&&L.every(function(l){return cx.measureText(l).width<r*1.66})){L.forEach(function(l,i){text(l,x,y+(i-(L.length-1)/2)*s*1.1,s,c,'center',700)});return true}}return false}
function bubble(x,y,r,c){if(r<=.2)return;cx.fillStyle=c;cx.beginPath();cx.arc(x,y,r,0,TAU);cx.fill();if(r<4)return;var g=cx.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);g.addColorStop(0,'rgba(255,255,255,.38)');g.addColorStop(.5,'rgba(255,255,255,0)');cx.fillStyle=g;cx.beginPath();cx.arc(x,y,r,0,TAU);cx.fill()}
function ease(t){t=Math.max(0,Math.min(1,t));return 1-Math.pow(1-t,3)}
function pop(t){t=Math.max(0,Math.min(1,t));return t<=0?0:1+1.7*Math.pow(t-1,3)*1.6+1.72*Math.pow(t-1,2)}
function hex(x,y,r,flat){cx.beginPath();for(var i=0;i<6;i++){var q=i/6*TAU+(flat?0:Math.PI/6);cx.lineTo(x+Math.cos(q)*r,y+Math.sin(q)*r)}cx.closePath()}
function years(){ // hours and favourites per year, from the monthly totals
  var o={};T.mk.forEach(function(k,i){var y=k.slice(0,4);(o[y]=o[y]||{y:+y,v:0,a:{}}).v+=T.m.t[i]});
  for(var s in T.a){var v=T.a[s];for(var i=0;i<v.length;i+=2){var q=o[T.mk[v[i]].slice(0,4)];q.a[s]=(q.a[s]||0)+v[i+1]}}
  return Object.keys(o).map(function(y){var q=o[y];q.top=Object.keys(q.a).sort(function(a,b){return q.a[b]-q.a[a]}).slice(0,5).map(function(k){return [+k,q.a[k]]});return q})}
function wkName(i){var k=T.wk[i];return +k.slice(8)+' '+MN[+k.slice(5,7)-1]}
/* ---------- honeycomb ---------- */
function layHoney(){
  var by=st.by,ph=W<620,n,i,r,dx,dy,x0,y0,mx,Y,M,q;items=[];lay={by:by};
  if(by==='y'){var c=ph?3:6,rw=Math.ceil(YR.length/c),r=Math.min((W-8)/(c+.5)/Math.sqrt(3),(H-8)/(rw*1.5+.5)),dx=r*Math.sqrt(3),x0=(W-dx*(c+.5))/2+dx/2,y0=(H-r*(rw*1.5+.5))/2+r,mx=Math.max.apply(null,YR.map(function(y){return y.v}));
    YR.forEach(function(y,i){var q=Math.floor(i/c);items.push({x:x0+(i%c+(q%2)*.5)*dx,y:y0+q*r*1.5,R:r,r:Math.sqrt(y.v/mx)*r*.84,c:colOf(y.top.length?y.top[0][0]:-1),yr:y,label:String(y.y),say:[hrs(y.v),y.top.length?'Number one: '+nameOf(y.top[0][0]):''],o:i/YR.length})});return}
  if(by==='m'){n=T.mk.length;mx=Math.max.apply(null,T.m.t);var C=YR.length,flat=!ph; // wide screen: a column per year. Phone: a row per year.
    if(flat){r=Math.min((W-52)/(C*1.5+.5),(H-30)/(12.5*Math.sqrt(3)));var dy=r*Math.sqrt(3);x0=44+(W-52-r*(C*1.5+.5))/2+r;y0=dy/2+2;lay.cols=YR.map(function(y,k){return [y.y,x0+k*r*1.5]});lay.rows=MN.map(function(m,k){return [m,y0+(k+.25)*dy]});lay.lx=x0-r-8;lay.ly=y0+12*dy+4;
      for(i=0;i<n;i++){var Y=+T.mk[i].slice(0,4)-YR[0].y,M=+T.mk[i].slice(5)-1;put(i,x0+Y*r*1.5,y0+(M+(Y%2)*.5)*dy,r,true,T.m.t[i]/mx)}}
    else{r=Math.min((W-42)/(12.5*Math.sqrt(3)),(H-26)/(C*1.5+.5));dx=r*Math.sqrt(3);x0=38+dx/2;y0=r+2;lay.rows=YR.map(function(y,k){return [y.y,y0+k*r*1.5]});lay.cols=MN.map(function(m,k){return [m[0],x0+(k+.25)*dx]});lay.lx=30;lay.ly=y0+C*r*1.5;
      for(i=0;i<n;i++){Y=+T.mk[i].slice(0,4)-YR[0].y;M=+T.mk[i].slice(5)-1;put(i,x0+(M+(Y%2)*.5)*dx,y0+Y*r*1.5,r,false,T.m.t[i]/mx)}}return}
  mx=Math.max.apply(null,T.w.t);n=T.wk.length;
  function wy(k){var a=new Date(k+'T12:00:00Z'),b=Date.UTC(a.getUTCFullYear(),0,1,12);return [a.getUTCFullYear()-YR[0].y,Math.floor((a-b)/6048e5)]}
  if(!ph){r=Math.min((W-44)/(53.5*Math.sqrt(3)),(H-26)/(YR.length*1.5+.5));dx=Math.max(r*Math.sqrt(3),(W-46)/53.5);dy=Math.min((H-26)/(YR.length+.3),r*1.5*1.35);x0=42+dx/2;y0=r+4;lay.rows=YR.map(function(y,k){return [y.y,y0+k*dy]});lay.cols=MN.map(function(m,k){return [m,x0+(k*4.35+1.5)*dx]});lay.lx=36;lay.ly=y0+YR.length*dy;
    for(i=0;i<n;i++){var q=wy(T.wk[i]);if(q[0]<0)continue;put(i,x0+(q[1]+(q[0]%2)*.5)*dx,y0+q[0]*dy,Math.max(r,dy*.56),false,T.w.t[i]/mx)}}
  else{dx=(W-34)/YR.length;r=dx/1.5;dy=(H-24)/53.6;x0=36+dx/2;y0=dy/2+18;lay.cols=YR.map(function(y,k){return ["’"+String(y.y).slice(2),x0+k*dx]});lay.rows=MN.map(function(m,k){return [m,y0+(k*4.35+1.5)*dy]});lay.lx=28;lay.ly=8;
    for(i=0;i<n;i++){q=wy(T.wk[i]);if(q[0]<0)continue;put(i,x0+q[0]*dx,y0+(q[1]+(q[0]%2)*.5)*dy,dy*.57,true,T.w.t[i]/mx)}}
  function put(i,x,y,R,flat,v){var s=by==='m'?T.m:T.w,t=s.top[i][0],h=s.t[i];items.push({x:x,y:y,R:R,r:Math.sqrt(v)*R*(by==='m'?.86:.98),c:colOf(t==null?-1:t),flat:flat,i:i,label:by==='m'?ML[+T.mk[i].slice(5)-1]+' '+T.mk[i].slice(0,4):'Week of '+wkName(i)+' '+T.wk[i].slice(0,4),say:h?[hrs(h),t!=null?'Number one: '+nameOf(t):'']:['No music'],o:i/n})}
}
var lay={};
function drawHoney(now){
  var t=still?9:(now-t0)/1000;
  (lay.rows||[]).forEach(function(q){text(q[0],lay.lx,q[1],12,MINT,'right',400)});(lay.cols||[]).forEach(function(q,i){if(W<620&&st.by==='w'&&i%2)return;text(q[0],q[1],lay.ly+8,12,MINT,'center',400)});
  items.forEach(function(o,i){var R=o.R;hex(o.x,o.y,R*.95,o.flat);cx.fillStyle=o.r?'rgba(0,50,52,.34)':'rgba(0,50,52,.16)';cx.fill();cx.strokeStyle=i===hov?PAPER:'rgba(246,241,231,.13)';cx.lineWidth=i===hov?2:1;cx.stroke();
    var k=pop((t-o.o*1.3)/.5),r=o.r*k*(i===hov?1.06:1);if(r<.3)return;bubble(o.x,o.y,Math.max(r,.8),o.c);
    if(o.yr&&k>=.98){var c=ink(o.c);if(r>46){text(o.yr.y,o.x,o.y-r*.5,Math.min(26,r*.34),c,'center',400,1);named(nameOf(o.yr.top[0][0]),o.x,o.y+r*.1,r*.8,c,18,9);if(r>52)text(Math.round(o.yr.v/10).toLocaleString('en-GB')+' h',o.x,o.y+r*.62,13,c)}else text(o.yr.y,o.x,o.y+(r>15?0:r+10),r>15?Math.min(14,r*.7):12,r>15?c:PAPER)}
    else if(o.i!=null&&st.by==='m'&&r>15&&k>=.98)text(Math.round(T.m.t[o.i]/10),o.x,o.y+.5,Math.min(14,r*.7),ink(o.c))});
  return t<1.9}
/* ---------- worlds inside worlds ---------- */
var world=null,cam={x:0,y:0,k:1},fly=null,foc=null;
function pack(L,sx){L.sort(function(a,b){return b.r-a.r});var P=[];L.forEach(function(o,i){if(!i){o.x=o.y=0;P.push(o);return}var best=null,bd=1e9;for(var k=0;k<P.length;k++)for(var a=0;a<TAU;a+=.13){var d=P[k].r+o.r+.0001,x=P[k].x+Math.cos(a)*d,y=P[k].y+Math.sin(a)*d,q=Math.hypot(x/sx,y);if(q>=bd)continue;for(var j=0,ok=true;j<P.length;j++)if(Math.hypot(P[j].x-x,P[j].y-y)<P[j].r+o.r-.001){ok=false;break}if(ok){bd=q;best=[x,y]}}o.x=best[0];o.y=best[1];P.push(o)});return P}
function into(p,L,f){ // put packed children inside their parent circle
  if(!L.length)return;pack(L,1);var i,k,x=0,y=0,m=0;for(k=0;k<60;k++){var far=null,fd=-1;L.forEach(function(b){var d=Math.hypot(b.x-x,b.y-y)+b.r;if(d>fd){fd=d;far=b}});x+=(far.x-x)*.08*(1-k/60);y+=(far.y-y)*.08*(1-k/60)}L.forEach(function(b){m=Math.max(m,Math.hypot(b.x-x,b.y-y)+b.r)});var s=p.r*f/m;L.forEach(function(b){b.x=p.x+(b.x-x)*s;b.y=p.y+(b.y-y)*s;b.r*=s*.965})}
function makeWorld(){var sx=Math.max(.6,Math.min(2.2,W/H)),mx=Math.max.apply(null,YR.map(function(y){return y.v}));
  var L=YR.filter(function(y){return y.v>=30}).map(function(y){return {lv:1,r:Math.max(9,Math.sqrt(y.v/mx)*100),v:y.v,yr:y,kids:[],name:String(y.y),c:'#0b7672',top:y.top.length?y.top[0][0]:-1}});pack(L,sx);L.forEach(function(o){o.r*=.965});
  var wm={};T.wk.forEach(function(k,i){(wm[k.slice(0,7)]=wm[k.slice(0,7)]||[]).push(i)});
  L.forEach(function(o){T.mk.forEach(function(k,i){if(+k.slice(0,4)!==o.yr.y||T.m.t[i]<5)return;o.kids.push({lv:2,up:o,r:Math.sqrt(T.m.t[i]),v:T.m.t[i],i:i,kids:[],name:ML[+k.slice(5)-1],sh:MN[+k.slice(5)-1],c:colOf(T.m.top[i][0]),top:T.m.top[i][0]})});into(o,o.kids,.95);
    o.kids.forEach(function(m){(wm[T.mk[m.i]]||[]).forEach(function(w){if(T.w.t[w]<3)return;m.kids.push({lv:3,up:m,r:Math.sqrt(T.w.t[w]),v:T.w.t[w],i:w,kids:[],name:'Week of '+wkName(w),sh:wkName(w),c:colOf(T.w.top[w][0]),top:T.w.top[w][0]})});into(m,m.kids,.93)})});
  world=L;home=fitAll();if(!foc)cam={x:home.x,y:home.y,k:home.k}}
var home;
function fitAll(){var a=1e9,b=-1e9,c=1e9,d=-1e9;world.forEach(function(o){a=Math.min(a,o.x-o.r);b=Math.max(b,o.x+o.r);c=Math.min(c,o.y-o.r);d=Math.max(d,o.y+o.r)});return {x:(a+b)/2,y:(c+d)/2,k:Math.min((W-12)/(b-a),(H-12)/(d-c))}}
function flyTo(o){foc=o;var to=o?{x:o.x,y:o.y,k:Math.min(W,H)/2*.94/o.r}:home;fly={a:{x:cam.x,y:cam.y,k:cam.k},b:to,t:performance.now()};if(still){cam={x:to.x,y:to.y,k:to.k};fly=null}hov=-1;tip.style.display='none';crumbs();go()}
function drawWorld(now){
  if(fly){var t=(now-fly.t)/900,e=t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,a=fly.a,b=fly.b;if(t<=0)e=0;if(t>=1){cam={x:b.x,y:b.y,k:b.k};fly=null}else{var k=a.k*Math.pow(b.k/a.k,e),f=Math.abs(b.k/a.k-1)<.02?e:(1/a.k-1/k)/(1/a.k-1/b.k);cam={x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f,k:k}}}
  var c,g=still?9:(now-t0)/1000;items=[];
  function X(o){return (o.x-cam.x)*cam.k+W/2}function Y(o){return (o.y-cam.y)*cam.k+H/2}
  function seen(x,y,r){return x+r>0&&x-r<W&&y+r>0&&y-r<H}
  world.forEach(function(o,q){var x=X(o),y=Y(o),r=o.r*cam.k*pop((g-q*.05)/.6);if(r<1||!seen(x,y,r))return;var big=Math.min(1,Math.max(0,(r/Math.min(W,H)-.2)/.1));
    cx.fillStyle='rgba(12,128,122,'+(1-big*.45)+')';cx.beginPath();cx.arc(x,y,r,0,TAU);cx.fill();cx.strokeStyle='rgba(246,241,231,.55)';cx.lineWidth=1.5;cx.stroke();items.push({n:o,x:x,y:y,r:r});
    if(g-q*.05>.5)o.kids.forEach(function(m){var mx=X(m),my=Y(m),mr=m.r*cam.k;if(mr<.6||!seen(mx,my,mr))return;var open=Math.min(1,Math.max(0,(mr-60)/50));
      if(open<1)bubble(mx,my,mr,m.c);if(open>0){cx.globalAlpha=open;cx.fillStyle=mix(m.c,false,.62);cx.beginPath();cx.arc(mx,my,mr,0,TAU);cx.fill();cx.strokeStyle=m.c;cx.lineWidth=2;cx.stroke();cx.globalAlpha=1}
      items.push({n:m,x:mx,y:my,r:mr});
      if(open>0)m.kids.forEach(function(w){var wx=X(w),wy=Y(w),wr=w.r*cam.k;if(!seen(wx,wy,wr))return;cx.globalAlpha=open;bubble(wx,wy,wr,w.c);items.push({n:w,x:wx,y:wy,r:wr});if(wr>20){var c=ink(w.c);if(wr>44){named(nameOf(w.top),wx,wy+wr*.08,wr*.88,c,24,10);text(w.sh,wx,wy-wr*.6,13,c)}else text(w.sh,wx,wy,Math.min(12,wr*.5),c)}cx.globalAlpha=1});
      if(open<.5&&mr>13&&big>.05){cx.globalAlpha=Math.min(1,big*2);c=ink(m.c);if(mr>40){text(m.sh,mx,my-mr*.55,13,c);named(nameOf(m.top),mx,my+mr*.08,mr*.86,c,18,9)}else text(m.sh,mx,my,Math.min(13,mr*.6),c);cx.globalAlpha=1}});
    if(big<1&&r>14&&g-q*.05>.6){cx.globalAlpha=1-big;var s=Math.min(30,Math.max(12,r*.36));font(s,700);cx.textAlign='center';cx.textBaseline='middle';cx.lineJoin='round';cx.lineWidth=s*.3;cx.strokeStyle='rgba(0,55,55,.85)';cx.strokeText(o.name,x,y);text(o.name,x,y,s,PAPER,'center',700);cx.globalAlpha=1}});
  if(foc&&foc.lv<3&&!fly){var nm=foc.lv===1?foc.name:foc.name+' '+foc.up.name;font(22,400,1);var tw=Math.max(cx.measureText(nm).width,70)+28;cx.fillStyle='rgba(0,58,60,.86)';cx.beginPath();cx.roundRect(8,8,tw,58,16);cx.fill();text(nm,22,28,22,PAPER,'left',400,1);text(hrs(foc.v),22,51,14,MINT,'left',400)}
  if(hov>=0&&items[hov]){var h=items[hov];cx.strokeStyle=PAPER;cx.lineWidth=2.5;cx.beginPath();cx.arc(h.x,h.y,h.r+1,0,TAU);cx.stroke()}
  return !!fly||g<2}
/* ---------- the river ---------- */
var riv=null;
function smooth(v){var o=[],K=4;for(var i=0;i<v.length;i++){var s=0,c=0;for(var z=-K;z<=K;z++)if(v[i+z]!=null){var w=K+1-Math.abs(z);s+=v[i+z]*w;c+=w}o.push(s/c)}return o}
function layRiver(){
  var L=[],n=T.mk.length,a=0,i,left=6,right=6,top=10,bot=H-26;
  GK.forEach(function(g){if(st.g&&g!==st.g)return;var S=V.sub.map(function(s,k){return [s,k]}).filter(function(q){return q[0][0]===g});S.sort(function(x,y){return (x[0][1]==='The rest')-(y[0][1]==='The rest')});
    if(st.deep||st.g)S.forEach(function(q,k){var m=S.length>1?k/(S.length-1):0;L.push({g:g,name:q[0][1]==='The rest'?'Other '+(GN[g]||g).toLowerCase():q[0][1],v:q[0][2],c:k%2?mix(GC[g],false,.1+m*.24):mix(GC[g],true,.04+m*.38),lead:q[0][3]})});
    else L.push({g:g,name:GN[g],v:T.m.g[g],c:GC[g],gt:T.m.gt[g]})});
  L.forEach(function(o){o.s=smooth(o.v).slice(a)});n-=a;var tot=[],mx=0;for(i=0;i<n;i++){var s=0;L.forEach(function(o){s+=o.s[i]});tot.push(s);mx=Math.max(mx,s)}
  var k=(bot-top)/mx,b=tot.map(function(t){return (top+bot)/2-t*k/2});L.forEach(function(o){o.a=b.slice();b=b.map(function(y,i){return y+o.s[i]*k});o.b=b.slice();
    // the label goes where this band is widest
    var best=0,at=0;font(14,700);o.tw=cx.measureText(o.name).width;var hw=Math.ceil(o.tw/2/((W-left-right)/(n-1)))+1;for(i=hw+1;i<n-hw-1;i++){var m=1e9,lo=-1e9,hi=1e9;for(var j=i-hw;j<=i+hw;j+=Math.max(1,Math.floor(hw/4))){lo=Math.max(lo,o.a[j]);hi=Math.min(hi,o.b[j])}m=hi-lo;if(m>best){best=m;at=[i,(lo+hi)/2]}}o.at=at;o.gap=best});
  riv={L:L,n:n,a:a,x:function(i){return left+i/(n-1)*(W-left-right)},left:left,w:W-left-right,bot:bot};items=L}
function drawRiver(now){
  var t=still?1:ease((now-t0)/1600),L=riv.L,n=riv.n,i;cx.save();cx.beginPath();cx.rect(0,0,riv.left+riv.w*t+2,H);cx.clip();
  L.forEach(function(o,q){cx.globalAlpha=hov>=0&&hov!==q?.35:1;cx.fillStyle=o.c;cx.beginPath();cx.moveTo(riv.x(0),o.a[0]);for(i=1;i<n;i++){var x=(riv.x(i-1)+riv.x(i))/2;cx.quadraticCurveTo(riv.x(i-1),o.a[i-1],x,(o.a[i-1]+o.a[i])/2)}cx.lineTo(riv.x(n-1),o.a[n-1]);cx.lineTo(riv.x(n-1),o.b[n-1]);for(i=n-1;i>0;i--){x=(riv.x(i-1)+riv.x(i))/2;cx.quadraticCurveTo(riv.x(i),o.b[i],x,(o.b[i-1]+o.b[i])/2)}cx.lineTo(riv.x(0),o.b[0]);cx.closePath();cx.fill();var brk=q&&L[q-1].g!==o.g;cx.strokeStyle='#005a5a';cx.lineWidth=brk||!st.deep?1.4:.5;cx.stroke()});cx.globalAlpha=1;
  L.forEach(function(o,q){if(o.gap<11||(hov>=0&&hov!==q))return;var s=Math.min(o.gap*.8,W<620?13:16);if(s<9)return;text(o.name,riv.x(o.at[0]),o.at[1],s,ink(o.c),'center',700)});cx.restore();
  var step=W<620?3:1;
  for(i=0;i<n;i++){var k=T.mk[i+riv.a];if(k.slice(5)==='01'&&(+k.slice(0,4)-2010)%step===0)text(k.slice(0,4),riv.x(i)+14,H-12,12,MINT,'center',400)}
  if(hov>=0&&riv.mi!=null){x=riv.x(riv.mi);cx.strokeStyle='rgba(246,241,231,.7)';cx.lineWidth=1;cx.beginPath();cx.moveTo(x,8);cx.lineTo(x,riv.bot);cx.stroke()}
  return t<1}
/* ---------- what came of it ---------- */
var LX=0,RX=0;
function layCame(){
  var ph=W<620,L=[],y0=function(y){return 14+(y-2008)/18*(H-30)};LX=ph?40:150;RX=W-(ph?128:210);
  stars.forEach(function(s){if(!s.sz||!s.sz.length)return;var q=s.sz.slice().sort(function(a,b){return a[1]-b[1]})[0],b=0,by=0;for(var y in s.y)if(+y>2007&&s.y[y]>b){b=s.y[y];by=+y}if(by)L.push({s:s,f:+q[1],song:q[0],b:by,h:s.h,c:'rgb('+s.c+')'})});
  L.sort(function(a,b){return a.h-b.h});function spread(k,K){var m={};L.forEach(function(o){(m[o[k]]=m[o[k]]||[]).push(o)});for(var y in m){m[y].sort(function(a,b){return (k==='f'?a.b-b.b:a.f-b.f)});m[y].forEach(function(o,i){o[K]=y0(+y)+((i+1)/(m[y].length+1)-.5)*(H-30)/18*.84})}}spread('f','A');spread('b','B');
  var used=[];L.slice().reverse().forEach(function(o){if(used.every(function(u){return Math.abs(u-o.B)>15})){used.push(o.B);o.tag=true}});items=L;lay={y0:y0}}
function curve(o){cx.beginPath();cx.moveTo(LX,o.A);var m=(RX-LX)*.45;cx.bezierCurveTo(LX+m,o.A,RX-m,o.B,RX,o.B)}
function drawCame(now){
  var t=still?9:(now-t0)/1000,ph=W<620,len=(RX-LX)*1.6;cx.lineCap='round';
  items.forEach(function(o,i){var k=ease((t-(o.f-2009)*.07)/1.1);if(k<=0)return;cx.globalAlpha=hov<0?.8:i===hov?1:.12;cx.strokeStyle=o.c;cx.lineWidth=(1.2+o.h/30)*(i===hov?1.25:1);cx.setLineDash(k<1?[len*k,len*2]:[]);curve(o);cx.stroke()});cx.setLineDash([]);cx.globalAlpha=1;
  for(var y=2008;y<=2026;y++){text(y,LX-10,lay.y0(y),12,MINT,'right',400);if(!ph)text(y,RX+10,lay.y0(y),12,MINT,'left',400)}
  if(!ph){['Year I','Shazammed','it'].forEach(function(s,i){text(s,0,H/2-24+i*22,W<1300?16:20,PAPER,'left',400,1)})}
  if(t>1.2)items.forEach(function(o,i){if(hov>=0?i===hov:o.tag){font(ph?12:14,700);var n=o.s.n,m=ph?116:154;while(cx.measureText(n).width>m&&n.length>4)n=n.slice(0,-2).trim()+'…';text(n,RX+(ph?10:50),o.B,ph?12:14,PAPER,'left',700)}});
  return t<2.6}
/* ---------- who overtook whom (the all-time chart, year by year) and how they became my favourites (hours adding up) ---------- */
var CUM=null,OV=null,CL=null;
function sums(){if(CUM)return;CUM=[];for(var k in T.a){var v=T.a[k],m=new Array(T.mk.length).fill(0),s=0;for(var i=0;i<v.length;i+=2)m[v[i]]=v[i+1];CUM.push({s:stars[k],c:colOf(+k),m:m.map(function(x){return s+=x})})}CUM.sort(function(a,b){return b.m[b.m.length-1]-a.m[a.m.length-1]})}
function layOver(){sums();var ph=W<620,N=12,Y0=2009,yy=[],i;for(var y=Y0;y<=YR[YR.length-1].y;y++){for(i=T.mk.length-1;T.mk[i].slice(0,4)>String(y);i--);yy.push([y,i])}
  if(!OV){OV=yy.map(function(q){return CUM.slice().sort(function(a,b){return b.m[q[1]]-a.m[q[1]]})})}
  var L=CUM.filter(function(o){return OV.some(function(R){return R.indexOf(o)<N})}),x0=ph?8:134,x1=W-(ph?138:190),rh=(H-34)/N;L.forEach(function(o){o.rk=OV.map(function(R){return R.indexOf(o)});o.end=o.rk[o.rk.length-1]});L.sort(function(a,b){return b.end-a.end});
  items=L;lay={yy:yy,N:N,x0:x0,x1:x1,rh:rh,mx:CUM[0].m[T.mk.length-1],x:function(i){return x0+i/(yy.length-1)*(x1-x0)},y:function(k){return rh*(Math.min(k,N+.4)+.5)}}}
function drawOver(now){var g=lay,t=still?1:ease((now-t0)/2400),n=g.yy.length,ph=W<620,i;
  cx.save();cx.beginPath();cx.rect(0,0,g.x0+(g.x1-g.x0)*t+(t>=1?W:0),g.rh*g.N+2);cx.clip();
  items.forEach(function(o,q){var on=hov===q,top=o.end<g.N;cx.globalAlpha=hov>=0?(on?1:.13):top?.95:.32;cx.fillStyle=o.c;function th(i){return Math.min(g.rh*.8,3+o.m[g.yy[i][1]]/g.mx*g.rh*.8)}
    for(i=0;i<n-1;i++){if(o.rk[i]>=g.N&&o.rk[i+1]>=g.N)continue;var a=th(i),b=th(i+1),xa=g.x(i),xb=g.x(i+1),m=(xa+xb)/2,ya=g.y(o.rk[i]),yb=g.y(o.rk[i+1]);cx.beginPath();cx.moveTo(xa-.3,ya-a/2);cx.bezierCurveTo(m,ya-a/2,m,yb-b/2,xb+.3,yb-b/2);cx.lineTo(xb+.3,yb+b/2);cx.bezierCurveTo(m,yb+b/2,m,ya+a/2,xa-.3,ya+a/2);cx.fill()}});cx.restore();cx.globalAlpha=1;
  items.forEach(function(o,q){var f=hov>=0&&hov!==q?.3:1;cx.globalAlpha=f;if(!ph&&o.rk[0]<g.N&&t>.05)text(cut(o.s.n,112,12,600),g.x0-10,g.y(o.rk[0]),12,o.end<g.N||hov===q?PAPER:MINT,'right',600);
    if(o.end<g.N&&t>.96){var y=g.y(o.end),r=Math.min(15,g.rh*.42);bubble(g.x1,y,r,o.c);text(o.end+1,g.x1,y,Math.min(13,r),ink(o.c),'center',700);text(cut(o.s.n,ph?110:158,ph?12:15,700),g.x1+r+8,y,ph?12:15,PAPER,'left',700)}});cx.globalAlpha=1;
  g.yy.forEach(function(q,i){if(i%(ph?4:2)===0)text(q[0],g.x(i)+(i?0:ph?12:0),H-12,12,MINT,'center',400)});return t<1}
function cut(n,m,s,w){font(s,w);while(cx.measureText(n).width>m&&n.length>4)n=n.replace('…','').slice(0,-1).trim()+'…';return n}
function layClimb(){sums();var ph=W<620,a=0,n=T.mk.length-a,L=CUM.slice(0,ph?12:16),mx=L[0].m[T.mk.length-1],x0=40,x1=W-(ph?126:190),bot=H-28,y=function(v){return bot-v/mx*(bot-22)};
  for(var c0=null,c1=0,ii=a;ii<T.mk.length;ii++){var bb=CUM[0];CUM.forEach(function(o){if(o.m[ii]>bb.m[ii])bb=o});c1=bb===c0?c1+1:1;c0=bb;if(c1===6&&bb.m[ii]>300&&L.indexOf(bb)<0)L.push(bb)} // anyone who once led is drawn too
  items=L;L.forEach(function(o){o.ly=y(o.m[T.mk.length-1])});var s=ph?14:17,p=-99;L.slice().reverse();var S=L.slice().sort(function(a,b){return a.ly-b.ly});S.forEach(function(o){o.ly=Math.max(o.ly,p+s);p=o.ly});for(var i=S.length-1,q=bot;i>=0;i--){S[i].ly=Math.min(S[i].ly,q);q=S[i].ly-s}
  // who was in front, and for how long: only leads of half a year or more get a label
  var ld=[],cur=null;for(i=a;i<T.mk.length;i++){var b=CUM[0];CUM.forEach(function(o){if(o.m[i]>b.m[i])b=o});if(b!==cur){ld.push({o:b,i:i,n:0});cur=b}ld[ld.length-1].n++}
  ld=ld.filter(function(d){return d.n>=6&&d.o.m[d.i]>300});var z=[],last=null;ld.forEach(function(d){if(d.o!==last)z.push(d);last=d.o});z.reverse().forEach(function(d,k){var X=x0+(d.i-a)/(n-1)*(x1-x0),Y=y(d.o.m[d.i])-60;z.slice(0,k).forEach(function(p){if(Math.abs(p.X-X)<200&&Math.abs(p.U-Y)<38)Y=p.U+38});var top=y(d.o.m[d.i])-30;if(Y>top){Y=y(d.o.m[d.i])-60;z.slice(0,k).forEach(function(p){if(Math.abs(p.X-X)<200)Y=Math.min(Y,p.U-38)})}d.X=X;d.U=Math.max(30,Y)});z.reverse();
  lay={x:function(i){return x0+(i-a)/(n-1)*(x1-x0)},y:y,a:a,x0:x0,x1:x1,bot:bot,mx:mx,ld:z}}
function drawClimb(now){var g=lay,t=still?1:Math.min(1,(now-t0)/3200),e=t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2,ph=W<620,n=T.mk.length,i,to=g.a+(n-1-g.a)*e;
  [1000,2000,3000].forEach(function(v){if(v>g.mx)return;var y=g.y(v);cx.strokeStyle='rgba(246,241,231,.14)';cx.lineWidth=1;cx.beginPath();cx.moveTo(g.x0,y);cx.lineTo(g.x1,y);cx.stroke();text(v/10+' h',g.x0-6,y,12,MINT,'right',400)});
  for(i=g.a;i<n;i++)if(T.mk[i].slice(5)==='01'&&(+T.mk[i].slice(0,4)-2010)%(ph?4:2)===0)text(T.mk[i].slice(0,4),g.x(i),H-12,12,MINT,'center',400);
  var said=[];cx.lineCap=cx.lineJoin='round';items.slice().reverse().forEach(function(o){var q=items.indexOf(o),on=hov===q;cx.globalAlpha=hov>=0?(on?1:.16):q<6?1:.6;cx.strokeStyle=o.c;cx.lineWidth=on?6:q<6?4.5:2.5;cx.beginPath();for(i=g.a;i<=to;i++)cx.lineTo(g.x(i),g.y(o.m[i]));var f=Math.floor(to),h=o.m[f]+((o.m[f+1]||o.m[f])-o.m[f])*(to-f);cx.lineTo(g.x(to),g.y(h));cx.stroke();bubble(g.x(to),g.y(h),on?9:q<6?7:5,o.c);
    if(t<1&&q<6&&h>60&&said.every(function(u){return Math.abs(u-g.y(h))>14})&&said.push(g.y(h)))text(o.s.n,g.x(to)+13,g.y(h),13,PAPER,'left',700);if(t>=1){if(Math.abs(o.ly-g.y(h))>3){cx.lineWidth=1;cx.beginPath();cx.moveTo(g.x1+7,g.y(h));cx.lineTo(g.x1+20,o.ly);cx.stroke()}text(cut(o.s.n,ph?98:160,ph?12:14,q<6?700:500),g.x1+24,o.ly,ph?12:14,PAPER,'left',q<6?700:500)}});cx.globalAlpha=1;
  if(!ph&&hov<0)g.ld.forEach(function(d,k){if(d.i>to)return;var x=g.x(d.i),y=g.y(d.o.m[d.i]),u=d.U;cx.strokeStyle='rgba(246,241,231,.6)';cx.lineWidth=1;cx.beginPath();cx.moveTo(x,y-8);cx.lineTo(x,u+10);cx.stroke();var al=x<200?'left':'right',lx=x<200?x-4:x+4;text(d.o.s.n+(k?' takes over':' leads'),lx,u,13,PAPER,al,700);text(ML[+T.mk[d.i].slice(5)-1]+' '+T.mk[d.i].slice(0,4),lx,u-16,12,MINT,al,400)});
  return t<1}
/* ---------- one artist as a record: a groove per year, January at the notch ---------- */
var spin=!still,ang=0,lastT=0,over=false;
function layDisc(){var s=A.art();if(!s){items=[];return}var v=T.a[stars.indexOf(s)]||[],R=Math.min(W,H)/2-14,o=[],mx=0,i;for(i=0;i<v.length;i+=2)mx=Math.max(mx,v[i+1]);
  var y0=v.length?+T.mk[v[0]].slice(0,4):2026,y1=YR[YR.length-1].y,n=y1-y0+1,r0=R*.31,step=Math.min((R*.95-r0)/n,R*.12);r0=R*.95-step*n;
  for(i=0;i<v.length;i+=2){var k=T.mk[v[i]],y=+k.slice(0,4)-y0;o.push({i:v[i],v:v[i+1],f:Math.sqrt(v[i+1]/mx),big:v[i+1]/mx>.35,r:r0+(y+.5)*step,a:(+k.slice(5)-1)/12*TAU-Math.PI/2,y:y})}
  items=o;lay={s:s,R:R,r0:r0,step:step,cx:W/2,cy:H/2,y0:y0,y1:y1,gigs:A.gigs(s.n),lab:Math.min(R*.28,r0-4)}}
function drawDisc(now){var g=lay,s=g&&g.s;if(!s||!A.art())return false;var t=still?9:(now-t0)/1000,dt=Math.min(.05,(now-lastT)/1000);lastT=now;if(spin&&!over)ang=(ang+dt*TAU/24)%TAU;
  var c1='rgb('+s.c+')',c2=s.c2?'rgb('+s.c2+')':mix(c1,true,.4),x=g.cx,y=g.cy,i;cx.fillStyle='#071d22';cx.beginPath();cx.arc(x,y,g.R,0,TAU);cx.fill();cx.strokeStyle='rgba(255,255,255,.07)';cx.lineWidth=.6;for(i=g.lab+5;i<g.R-2;i+=3){cx.beginPath();cx.arc(x,y,i,0,TAU);cx.stroke()}
  cx.save();cx.translate(x,y);cx.rotate(ang);cx.fillStyle=PAPER;cx.beginPath();cx.moveTo(-5,-g.R-1);cx.lineTo(5,-g.R-1);cx.lineTo(0,-g.R+8);cx.fill();cx.lineCap='round';
  items.forEach(function(o,q){var k=ease((t-(o.y+(o.a+Math.PI/2)/TAU)*.12)/.6);if(k<=0)return;var on=q===hov,w=Math.min(g.step*.82,2+o.f*g.step*.85),pad=Math.min(.2,(w/2+1)/o.r);cx.globalAlpha=on?1:(hov>=0?.5:1)*(.4+.6*o.f);cx.strokeStyle=o.big?c2:c1;cx.lineWidth=on?w+2:w;cx.beginPath();cx.arc(0,0,o.r,o.a+pad,o.a+pad+Math.max(.01,(TAU/12-2*pad)*k));cx.stroke()});cx.globalAlpha=1;
  g.gigs.forEach(function(q){var yy=+q[0].slice(0,4)-g.y0;if(yy<0)return;var a=(+q[0].slice(5)-.5)/12*TAU-Math.PI/2,rr=g.r0+(yy+.5)*g.step;cx.save();cx.translate(Math.cos(a)*rr,Math.sin(a)*rr);cx.rotate(Math.PI/4);cx.fillStyle='#F3DFAC';cx.strokeStyle='#071d22';cx.lineWidth=2;cx.beginPath();cx.rect(-5,-5,10,10);cx.stroke();cx.fill();cx.restore()});cx.restore();
  cx.fillStyle='rgba(255,255,255,.07)';[-.9,2.24].forEach(function(a){cx.beginPath();cx.moveTo(x,y);cx.arc(x,y,g.R-2,a,a+.42);cx.fill()});
  cx.fillStyle=c1;cx.beginPath();cx.arc(x,y,g.lab,0,TAU);cx.fill();var k=ink(c1);named(s.n,x,y-g.lab*.42,g.lab*.62,k,22,9);cx.fillStyle='#071d22';cx.beginPath();cx.arc(x,y,4,0,TAU);cx.fill();if(g.lab>40){text(g.y0+' inside',x,y+g.lab*.34,12,k,'center',400);text(g.y1+' outside',x,y+g.lab*.34+16,12,k,'center',400)}
  return t<3||(spin&&!over)}
/* ---------- who I met each year: a festival poster, one line per year ---------- */
function posterRow(){return W<620?58:42}
function posterH(){return Object.keys(V.po).length*posterRow()+16}
function layPoster(){
  var ph=W<620,Y=Object.keys(V.po),rh=(H-16)/Y.length,x0=ph?46:76,mx=0;items=[];lay={rows:[]};
  Y.forEach(function(y){mx=Math.max(mx,V.po[y][0][1])});
  Y.forEach(function(y,r){var x=x0,ln=0,base=8+rh*(r+(ph?.42:.68));lay.rows.push({y:y,base:base,r:r});
    V.po[y].some(function(q,k){var big=!k,s=big?(ph?18:22)+q[1]/mx*(ph?8:16):Math.max(12,Math.min(ph?14:19,(ph?10:11)+q[1]*.6)),t=nameOf(q[0]);font(s,big?500:600,big);var w=cx.measureText(t).width;
      if(x+w>W-6&&!big){if(!ph||ln)return true;ln=1;x=x0;if(x+w>W-6)return true}
      items.push({a:q[0],t:t,yr:y,s:s,big:big,r:r,x:x-4,w:w+8,y:base+ln*21-s*.8,h:s*1.15,tx:x,by:base+ln*21,c:mix(colOf(q[0]),true,.22),dot:x>x0});x+=w+(ph?14:24)})})}
function drawPoster(now){var t=still?99:(now-t0)/1000,ph=W<620,x0=ph?46:76;cx.textBaseline='alphabetic';
  lay.rows.forEach(function(q){cx.globalAlpha=Math.min(1,Math.max(0,(t-q.r*.06)*4));font(ph?13:15,500,1);cx.fillStyle=MINT;cx.textAlign='right';cx.fillText(q.y,x0-(ph?10:20),q.base)});
  items.forEach(function(o,i){var k=ease((t-o.r*.06-(o.big?0:.18))/.5),a=k*(hov<0||hov===i?1:.7);if(k<=0)return;cx.globalAlpha=a;font(o.s,o.big?500:600,o.big);cx.textAlign='left';cx.fillStyle=o.c;cx.fillText(o.t,o.tx,o.by+(1-k)*14);
    if(hov===i)cx.fillRect(o.tx,o.by+5,o.w-8,2);
    if(o.dot){cx.fillStyle=PAPER;cx.globalAlpha=a*.5;cx.beginPath();cx.arc(o.tx-(ph?7:12),o.by-5,ph?1.4:2,0,TAU);cx.fill()}});cx.globalAlpha=1;
  return t<lay.rows.length*.06+.8}
/* ---------- what I play at each hour: an old radio that opens on the show for the time in Barcelona ---------- */
var SH=[['Breakfast',7,10,'#f0a95c'],['The morning desk',10,13,'#fbcf6d'],['After lunch',13,17,'#f9b957'],['Golden hour',17,21,'#d9706a'],['The late show',21,24,'#7a5bd0'],['Past midnight',0,7,'#4a55c4']],rad={h:0,n:0,drag:false,e:-1,a:null};
function showAt(h){for(var i=0;i<6;i++)if(h>=SH[i][1]&&h<SH[i][2])return i;return 5}
function hh(h){return ('0'+h).slice(-2)+':00'}
function clock(){return new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZone:'Europe/Madrid'}).format(new Date())}
function nowH(){return +clock().slice(0,2)}
function onAir(){var L=rad.e<0?V.ra[rad.h]:V.ry[rad.e][4][rad.h];return rad.a==null?L:[rad.a].concat(L.filter(function(a){return a!==rad.a}))}
function eraName(e){return e<0?'All years':V.ry[e][0]+'–'+String(V.ry[e][1]).slice(2)}
function late(h){return h>=22||h<6}
function tune(h,e,a){rad.h=(h+24)%24;if(e!=null)rad.e=e;rad.a=a==null?null:a;layRadio();hov=-1;tip.style.display='none';cv.setAttribute('aria-label','Radio, tuned to '+hh(rad.h)+', '+SH[showAt(rad.h)][0]+(rad.e<0?'':', '+V.ry[rad.e][0]+' to '+V.ry[rad.e][1])+': '+onAir().map(nameOf).join(', ')+'. Use the arrow keys to turn the dial.');go()}
function dialAt(q){var f=(q[0]-lay.sx)/lay.sw*24;return (Math.max(0,Math.min(23,Math.floor(f)))+lay.s0)%24}
function knobAt(q){return Math.floor((((Math.atan2(q[1]-lay.cy,q[0]-lay.cx)+Math.PI/2)/TAU*24)+24)%24)}
function layRadio(){
  var ph=W<620,w=Math.min(W-4,1080),x=(W-w)/2,p=ph?12:24,h=Math.min(H-14,ph?640:660),y=(H-14-h)/2+1,g={s0:ph?7:6,ph:ph,x:x,y:y,w:w,h:h};items=[];
  g.dx=x+p;g.dy=y+p;g.dw=w-2*p;g.dh=ph?64:Math.round((h-64)*.57);g.sx=g.dx+(ph?14:92);g.sw=g.dw-(ph?28:116);
  var bh=ph?82:0;g.by=y+h-p-bh+(ph?0:16);g.my=g.dy+g.dh+(ph?10:16);g.mh=g.by-(ph?10:16)-g.my;
  if(ph){g.lh=Math.round(g.mh*.55);g.lw=g.dw;g.cx=x+w/2;g.cr=(g.mh-g.lh-10)/2;g.cy=g.my+g.lh+10+g.cr}else{g.lh=g.mh;g.cr=Math.min(g.mh/2-12,g.dw*.095);g.cx=g.dx+g.dw-g.cr-8;g.cy=g.my+g.mh/2-10;g.lw=Math.round(g.dw*.46);g.ex=g.dx+g.lw+20;g.ew=g.cx-g.cr-20-g.ex}
  for(var i=0;i<24;i++)items.push({hr:(i+g.s0)%24,x:g.sx+i/24*g.sw,y:g.dy,w:g.sw/24,h:g.dh});
  if(!ph){ // glass dial: four rows of years, two lines of stations round each row
    g.r0=g.dy+46;g.rh=(g.dh-52)/4;var fs=g.rows=g.rh>60?12.5:11.5;font(fs,600);
    V.ry.forEach(function(R,e){var by=g.r0+e*g.rh,L=[[],[]];R[5].forEach(function(s){var n=nameOf(s[0]),w=cx.measureText(n).width,c=g.sx+((s[1]+18)%24+.5)/24*g.sw;c=Math.max(g.sx+w/2,Math.min(g.sx+g.sw-w/2,c));
      for(var r=0;r<2;r++)if(L[r].every(function(o){return Math.abs(o[0]-c)>(o[1]+w)/2+10})){L[r].push([c,w]);items.push({st:s[0],e:e,h0:s[1],x:c-w/2-4,y:by+g.rh/2+(r?6:-24),w:w+8,h:18});return}})});
    var eh=(g.mh-26-16)/3,ew=(g.ew-8)/2;[-1,0,1,2,3].forEach(function(e,i){items.push({era:e,x:g.ex+(i?(i-1)%2*(ew+8):0),y:g.my+(i?1+Math.floor((i-1)/2):0)*(eh+8),w:i?ew:g.ew,h:eh})})}
  if(ph)SH.forEach(function(s,i){var n=ph?3:6,bw=(g.dw-(n-1)*8)/n;items.push({hr:s[1],show:i,x:g.dx+i%n*(bw+8),y:g.by+Math.floor(i/n)*43,w:bw,h:ph?38:bh})});
  var N=onAir(),k=Math.min(1,g.lh/300),big=(ph?30:46)*k;g.k=k;g.pad=ph?16:26;g.y1=g.my+(ph?14:20)*k+13;g.y2=g.y1+(ph?34:48)*k+6;g.y3=g.y2+(ph?26:38)*k;
  while(big>18&&(font(big,700),cx.measureText(nameOf(N[0])).width>g.lw-2*g.pad))big-=2;g.big=big;g.y4=g.y3+big*.75+(ph?4:8);
  font(big,700);items.push({a:N[0],lead:1,x:g.dx+g.pad-4,y:g.y4-big*.6,w:cx.measureText(nameOf(N[0])).width+8,h:big*1.2});
  var ly=g.y4+big*.7+4,room=g.my+g.lh-10-ly,rows=Math.max(1,Math.min(3,Math.floor(room/21))),lh=Math.min(32,room/rows),cw=(g.lw-2*g.pad)/2;
  N.slice(1,1+rows*2).forEach(function(a,i){items.push({a:a,x:g.dx+g.pad+i%2*cw,y:ly+Math.floor(i/2)*lh,w:cw-6,h:lh,s:ph?14:18})});lay=g}
function box(x,y,w,h,r,c,s,l){cx.beginPath();cx.roundRect(x,y,w,h,r);if(c){cx.fillStyle=c;cx.fill()}if(s){cx.strokeStyle=s;cx.lineWidth=l||1;cx.stroke()}}
function glass(g,t){ // a lit scale: across the 24 hours, one row per stretch of years, bright where I listened most
  var i,x,b;box(g.dx,g.dy,g.dw,g.dh,12,'#0d1f1e','#d6b376',2);
  for(i=0;i<=24;i++){b=i%3===0;x=g.sx+i/24*g.sw;cx.fillStyle='rgba(243,223,172,.7)';cx.fillRect(x-.5,g.dy+30,1,b?10:5);if(b)text(('0'+(i+6)%24).slice(-2),x,g.dy+18,13,'#F3DFAC','center',600)}
  V.ry.forEach(function(R,e){var y=g.r0+e*g.rh+g.rh/2,dim=rad.e<0||rad.e===e?1:.3,cw=g.sw/24;cx.globalAlpha=dim;text(eraName(e),g.dx+16,y,14,'#F3DFAC','left',700);
    for(i=0;i<24;i++){var h=(i+6)%24,v=Math.pow(R[2][h]/100,1.3);cx.globalAlpha=dim*(.07+.93*v)*Math.max(0,Math.min(1,t*3-i/12));box(g.sx+i*cw+1,y-4,cw-2,8,2,late(h)?'#B79AD6':'#D9A21B')}});
  items.forEach(function(o,k){if(o.st==null)return;var me=rad.a===o.st&&rad.h===o.h0,l=hov===k||me;cx.globalAlpha=(rad.e<0||rad.e===o.e?1:.3)*t;text(nameOf(o.st),o.x+o.w/2,o.y+o.h/2,g.rows,l?'#ffb27a':'#FFF3D0','center',600);if(l)cx.fillRect(o.x+4,o.y+o.h-1,o.w-8,1.5)});cx.globalAlpha=1}
function knob(g){
  items.forEach(function(o,k){if(o.era==null)return;var on=o.era===rad.e,y=o.y+(on?2:0);box(o.x,y,o.w,o.h-(on?2:4),8,on?'#F6E7C2':hov===k?'#e6d0a0':'#d3b983','#4a2a14');if(!on)box(o.x+6,o.y+o.h-9,o.w-12,2.5,1,'rgba(60,20,5,.3)');text(eraName(o.era),o.x+o.w/2+(on?7:0),y+(o.h-4)/2,15,'#3b2412','center',700);if(on){font(15,700);cx.fillStyle='#e0480f';cx.beginPath();cx.arc(o.x+o.w/2+7-cx.measureText(eraName(o.era)).width/2-11,y+(o.h-4)/2,4,0,TAU);cx.fill()}});
  text('pick the years',g.ex+g.ew/2,g.my+g.mh-9,14,'#F6E7C2','center',400,1);text('turn the day',g.cx,g.my+g.mh-9,14,'#F6E7C2','center',400,1);
  var r=g.cr*.86,q=cx.createRadialGradient(g.cx-r*.3,g.cy-r*.35,r*.1,g.cx,g.cy,r),a,i;q.addColorStop(0,'#f3dcab');q.addColorStop(1,'#a97a3a');box(g.cx-g.cr,g.cy-g.cr,g.cr*2,g.cr*2,g.cr,'#3b2412');box(g.cx-r,g.cy-r,r*2,r*2,r,q);
  a=(rad.n+.5)/24*TAU-Math.PI/2;cx.lineCap='round';cx.strokeStyle='#6b4a1f';cx.lineWidth=1.5;for(i=0;i<48;i++){var z=a+i/48*TAU;cx.beginPath();cx.moveTo(g.cx+Math.cos(z)*r*.88,g.cy+Math.sin(z)*r*.88);cx.lineTo(g.cx+Math.cos(z)*r*.97,g.cy+Math.sin(z)*r*.97);cx.stroke()}
  cx.strokeStyle='#3b2412';cx.lineWidth=5;cx.beginPath();cx.moveTo(g.cx+Math.cos(a)*r*.3,g.cy+Math.sin(a)*r*.3);cx.lineTo(g.cx+Math.cos(a)*r*.74,g.cy+Math.sin(a)*r*.74);cx.stroke();cx.lineCap='butt'}
function hourLine(g){var p=(rad.e<0?V.rp:V.ry[rad.e][3])[rad.h],a=(p?p+'%':'Under 1%')+' of my listening '+(rad.e<0?'':'in '+eraName(rad.e)+' ')+'is at this hour. I reach for';font(16,400);return cx.measureText(a).width<=g.lw-2*g.pad?a:'At this hour I reach for'}
function drawRadio(now){
  var g=lay,d=rad.h-rad.n,i,x,t=still?1:ease((now-t0)/900);if(d>12)d-=24;if(d<-12)d+=24;var moving=Math.abs(d)>.01;rad.n=still||!moving?rad.h:(rad.n+d*.16+24)%24;
  var S=showAt(rad.h),live=rad.h===nowH(),N=onAir(),q=cx.createLinearGradient(0,g.y,0,g.y+g.h),INK='#3a1505';
  box(g.x+g.w*.1,g.y+g.h-4,g.w*.08,14,4,'#3a1a0b');box(g.x+g.w*.82,g.y+g.h-4,g.w*.08,14,4,'#3a1a0b');
  q.addColorStop(0,g.ph?'#c9713a':'#8b5632');q.addColorStop(1,g.ph?'#8f431f':'#5e371d');box(g.x,g.y,g.w,g.h,g.ph?22:36,q);box(g.x+6,g.y+6,g.w-12,g.h-12,g.ph?17:30,null,'rgba(255,225,180,.4)',1.5);
  // the dial: 24 hours, a band per show
  if(!g.ph)glass(g,t);else{
  box(g.dx,g.dy,g.dw,g.dh,12,'#fbeecb');for(i=0;i<=24;i++){var b=i%3===0;x=g.sx+i/24*g.sw;cx.fillStyle='#5a2b12';cx.fillRect(x-(b?1.2:.6),g.dy+(g.ph?8:10),b?2.4:1.2,b?16:9);if(b)text(('0'+(i+7)%24).slice(-2),x,g.dy+(g.ph?34:39),g.ph?12:14,'#5a2b12','center',700)}
  SH.forEach(function(s,k){cx.globalAlpha=k===S?1:.5;box(g.sx+(s[1]+17)%24/24*g.sw+2,g.dy+g.dh-(g.ph?16:20),(s[2]-s[1])/24*g.sw-4,g.ph?8:10,5,s[3])});cx.globalAlpha=1}
  // the display
  var dark=S>3;q=cx.createLinearGradient(g.dx,g.my,g.dx+g.lw,g.my+g.lh);q.addColorStop(0,dark?mix(SH[S][3],false,.62):mix(SH[S][3],true,.35));q.addColorStop(1,dark?mix(SH[S][3],false,.3):SH[S][3]);if(dark)INK='#FFF1D6';
  box(g.dx,g.my,g.lw,g.lh,16,q);font(12,700);var bt=live?'ON AIR':'TUNED TO',bw=cx.measureText(bt).width+(live?34:20),px=g.dx+g.pad;box(px,g.y1-12,bw,24,12,live?'#c8201a':'#062E2E');
  if(live){cx.globalAlpha=still?1:.65+.35*Math.cos((now-t0)/6000*TAU);cx.fillStyle='#fff';cx.beginPath();cx.arc(px+13,g.y1,4,0,TAU);cx.fill();cx.globalAlpha=1}
  text(bt,px+(live?24:10),g.y1+1,12,'#fff','left',700);text((live?clock():hh(rad.h))+' in Barcelona',px+bw+10,g.y1+1,g.ph?13:15,INK,'left',600);
  text(SH[S][0],px,g.y2,(g.ph?30:44)*Math.max(.7,g.k),INK,'left',500,1);text(g.ph?'At this hour I reach for':hourLine(g),px,g.y3,g.ph?13:16,INK,'left',400);
  items.forEach(function(o,k){if(o.a==null)return;var tx=o.lead?px:o.x+19,s=o.lead?g.big:o.s,yy=o.lead?g.y4:o.y+o.h/2,n=o.lead?nameOf(o.a):cut(nameOf(o.a),o.w-22,s,700);
    if(!o.lead){cx.fillStyle=colOf(o.a);cx.strokeStyle=INK;cx.lineWidth=1;cx.beginPath();cx.arc(o.x+6,yy,6,0,TAU);cx.fill();cx.stroke()}
    text(n,tx,yy,s,INK,'left',700);if(hov===k)cx.fillRect(tx,yy+s*.55,cx.measureText(n).width,2)});
  if(!g.ph){knob(g);x=g.sx+((live&&!moving?+clock().slice(0,2)+clock().slice(3)/60:rad.n+.5)+18)%24/24*g.sw;cx.fillStyle='#ff5a1f';cx.shadowColor='#ff5a1f';cx.shadowBlur=10;cx.fillRect(x-1.5,g.dy+6,3,g.dh-12);cx.shadowBlur=0;return moving||t<1||(live&&!still)}
  // the speaker: 24 rays like a clock, one per hour, as long as that hour is busy
  box(g.cx-g.cr,g.cy-g.cr,g.cr*2,g.cr*2,g.cr,'#5a2b12');var r0=g.cr*.56,cc=colOf(N[0]);cx.lineCap='round';
  for(i=0;i<24;i++){var a=i/24*TAU-Math.PI/2,r1=r0+6,r2=r1+(.12+.88*V.rt[i]/100)*t*g.cr*.33,on=i===rad.h;cx.strokeStyle=on?'#ffcf6b':'rgba(255,214,150,.55)';cx.lineWidth=Math.max(3,g.cr*(on?.075:.05));cx.beginPath();cx.moveTo(g.cx+Math.cos(a)*r1,g.cy+Math.sin(a)*r1);cx.lineTo(g.cx+Math.cos(a)*r2,g.cy+Math.sin(a)*r2);cx.stroke()}
  bubble(g.cx,g.cy,r0,cc);named(nameOf(N[0]),g.cx,g.cy,r0,ink(cc),g.ph?18:26,10);
  // six buttons, one per show
  items.forEach(function(o,k){if(o.show==null)return;var on=o.show===S,c=SH[o.show][3];box(o.x,o.y+(on?2:0),o.w,o.h-(on?2:4),10,on?PAPER:hov===k?mix(c,true,.2):c);if(!on)box(o.x+4,o.y+o.h-8,o.w-8,3,2,'rgba(60,20,5,.28)');text(cut(SH[o.show][0],o.w-10,g.ph?12:15,700),o.x+o.w/2,o.y+o.h/2-(on?-1:2),g.ph?12:15,on?'#062E2E':ink(c),'center',700)});
  x=g.sx+(rad.n+17.5)%24/24*g.sw;cx.fillStyle='#e0261b';cx.fillRect(x-2,g.dy-2,4,g.dh+4);cx.beginPath();cx.arc(x,g.dy-2,6,0,TAU);cx.fill();
  return moving||t<1||(live&&!still)}
/* ---------- shared ---------- */
function draw(now){raf=0;if(!on||!W)return;cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);now=now||performance.now();
  var more=view==='how'?drawHoney(now):view==='wo'?drawWorld(now):view==='gen'?drawRiver(now):view==='ov'?drawOver(now):view==='cl'?drawClimb(now):view==='art'?drawDisc(now):view==='new'?drawPoster(now):view==='night'?drawRadio(now):drawCame(now);if(more)go()}
function go(){if(!raf)raf=requestAnimationFrame(draw)}
function size(){var p=wrap.getBoundingClientRect();W=p.width;H=p.height;if(!W||!H)return;if(view==='how'&&st.by==='w'&&W<620)H=Math.max(H,900);if(view==='new')H=Math.max(H,posterH());if(view==='night')H=Math.max(H,W<620?660:580);cv.style.height=H+'px';DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;
  if(view==='how')layHoney();else if(view==='wo'){makeWorld();if(foc){var f=foc;foc=null;world.forEach(function(o){if(o.name===(f.lv===1?f:f.up).name){if(f.lv===1)foc=o;else o.kids.forEach(function(m){if(m.i===f.i)foc=m})}});var z=foc||home;cam=foc?{x:foc.x,y:foc.y,k:Math.min(W,H)/2*.94/foc.r}:{x:home.x,y:home.y,k:home.k}}}else if(view==='gen')layRiver();else if(view==='ov')layOver();else if(view==='cl')layClimb();else if(view==='art')layDisc();else if(view==='new')layPoster();else if(view==='night')layRadio();else layCame();
  go()}
function restart(){hov=-1;tip.style.display='none';wrap.scrollTop=0;t0=performance.now();size()}
function pill(t,p,f){var b=el('button','pill',t);b.type='button';if(p!=null)b.setAttribute('aria-pressed',p?'true':'false');b.addEventListener('click',f);return b}
function crumbs(){controls();A.say()}
function controls(){
  bar.textContent='';leg.textContent='';
  if(view==='how')[['y','By year'],['m','By month'],['w','By week']].forEach(function(k){bar.appendChild(pill(k[1],st.by===k[0],function(){st.by=k[0];A.closeCard();controls();restart()}))});
  if(view==='wo'){bar.appendChild(pill('All years',!foc,function(){A.closeCard();flyTo(null)}));if(foc){var y=foc.lv===1?foc:foc.up;bar.appendChild(pill(y.name,foc===y,function(){A.closeCard();flyTo(y)}));if(foc.lv===2)bar.appendChild(pill(foc.name,true,function(){flyTo(foc)}))}}
  if(view==='gen'){if(st.g)bar.appendChild(pill('All genres',null,function(){st.g=null;controls();A.say();restart()}));else [[false,'Broad'],[true,'In depth']].forEach(function(k){bar.appendChild(pill(k[1],st.deep===k[0],function(){st.deep=k[0];controls();A.say();restart()}))});
    GK.forEach(function(g){var b=pill('',st.g===g,function(){st.g=st.g===g?null:g;controls();A.say();restart()});b.className='pill vw-g';var i=el('i');i.style.background=GC[g];b.appendChild(i);b.appendChild(document.createTextNode(GN[g]));leg.appendChild(b)})}
  if(view==='art'){var s=A.art(),inp=el('input','tl-in');inp.type='search';inp.setAttribute('list','names');inp.placeholder='Type an artist';inp.setAttribute('aria-label','Artist to show');inp.value=s?s.n:'';var f=function(){var q=A.find(inp.value);if(q&&q!==A.art()){A.setArt(q);A.closeCard();controls();A.say();restart()}};inp.addEventListener('change',f);inp.addEventListener('input',f);bar.appendChild(inp);
    if(s)bar.appendChild(pill('See the star',null,function(){A.star(s)}));if(!still)bar.appendChild(pill(spin?'Stop the record':'Spin the record',null,function(){spin=!spin;controls();lastT=performance.now();go()}))}
  if(view==='night')bar.appendChild(pill('Right now',null,function(){tune(nowH(),-1)}));
  bar.appendChild(pill('As a table',null,function(){A.table(view==='how'&&st.by==='w'?'w':'m')}))}
function hit(x,y){var i,b=-1,d;
  if(view==='how'){items.forEach(function(o,k){if(Math.hypot(o.x-x,o.y-y)<o.R*.95)b=k});return b}
  if(view==='wo'){for(i=items.length-1;i>=0;i--){var o=items[i],lv=foc?foc.lv:0;if(Math.hypot(o.x-x,o.y-y)>o.r)continue;if(o.n===foc)return -1;
      // only offer the next step down from what is open: a year first, then its months, then its weeks
      if(o.n.lv>1&&o.n.up.r*cam.k<Math.min(W,H)*.22&&o.n.lv===2)continue;if(b<0)b=i;break}return b}
  if(view==='gen'){var q=Math.round((x-riv.left)/riv.w*(riv.n-1));if(q<0||q>=riv.n)return -1;riv.mi=q;riv.L.forEach(function(o,k){if(y>=o.a[q]&&y<o.b[q])b=k});return b}
  if(view==='ov'){if(x>lay.x1-14){var k=Math.floor(y/lay.rh);items.forEach(function(o,q){if(o.end===k&&k<lay.N)b=q});lay.at=lay.yy.length-1;return b}if(x<lay.x0-6){items.forEach(function(o,q){if(o.rk[0]===Math.floor(y/lay.rh))b=q});lay.at=0;return b}
    var f=(x-lay.x0)/(lay.x1-lay.x0)*(lay.yy.length-1),j=Math.max(0,Math.min(lay.yy.length-2,Math.floor(f))),u2=f-j,ez=u2*u2*(3-2*u2);d=lay.rh*.45;lay.at=Math.round(f);items.forEach(function(o,q){var e=Math.abs(lay.y(o.rk[j])*(1-ez)+lay.y(o.rk[j+1])*ez-y);if((o.rk[j]<lay.N||o.rk[j+1]<lay.N)&&e<d){d=e;b=q}});return b}
  if(view==='cl'){d=14;var mi=Math.max(lay.a,Math.min(T.mk.length-1,Math.round(lay.a+(x-lay.x0)/(lay.x1-lay.x0)*(T.mk.length-1-lay.a))));lay.at=mi;items.forEach(function(o,q){var e=Math.abs((x>lay.x1+10?o.ly:lay.y(o.m[mi]))-y);if(e<d){d=e;b=q}});return b}
  if(view==='new'||view==='night'){items.forEach(function(o,k){if(x>=o.x&&x<=o.x+o.w&&y>=o.y&&y<=o.y+o.h)b=k});return b}
  if(view==='art'){var g=lay,dx=x-g.cx,dy=y-g.cy,rr=Math.hypot(dx,dy),an=((Math.atan2(dy,dx)-ang+Math.PI/2)%TAU+TAU)%TAU,yk=Math.floor((rr-g.r0)/g.step),mk=Math.floor(an/TAU*12);over=rr<g.R;if(yk<0)return -1;items.forEach(function(o,q){if(o.y===yk&&Math.round((o.a+Math.PI/2)/TAU*12)===mk)b=q});return b}
  if(x<LX-8)return -1;if(x>RX){d=12;items.forEach(function(o,k){if(o.tag&&Math.abs(o.B-y)<d){d=Math.abs(o.B-y);b=k}});return b}
  d=9;items.forEach(function(o,k){var lo=0,hi=1,m=.45;for(var z=0;z<14;z++){var t=(lo+hi)/2,u=1-t,xx=3*u*u*t*m+3*u*t*t*(1-m)+t*t*t;if(xx<(x-LX)/(RX-LX))lo=t;else hi=t}t=(lo+hi)/2;u=1-t;var yy=(u*u*u+3*u*u*t)*o.A+(3*u*t*t+t*t*t)*o.B,e=Math.abs(yy-y)-(.6+o.h/60);if(e<d){d=e;b=k}});return b}
function words(i){var o=items[i];if(!o)return null;
  if(view==='how')return [o.label].concat(o.say);
  if(view==='wo')return [o.n.lv===2?o.n.name+' '+o.n.up.name:o.n.name,hrs(o.n.v),'Number one: '+nameOf(o.n.top)];
  if(view==='gen'){var m=riv.mi==null?Math.round(o.at?o.at[0]:0):riv.mi,k=m+riv.a,a=[o.name,ML[+T.mk[k].slice(5)-1]+' '+T.mk[k].slice(0,4)+': '+(o.v[k]?hrs(o.v[k]):'nothing')];if(o.gt&&o.gt[k]>=0&&o.v[k]>=10)a.push('Most: '+nameOf(o.gt[k]));if(o.lead)a.push('Mostly '+o.lead.slice(0,3).map(nameOf).join(', '));return a}
  if(view==='art'){var kk=T.mk[o.i];return [ML[+kk.slice(5)-1]+' '+kk.slice(0,4),hrs(o.v)].concat(lay.gigs.some(function(q){return q[0]===kk})?['◆ Seen live']:[])}
  if(view==='new')return [nameOf(o.a),'We met in '+o.yr].concat(typeof o.a==='number'?[Math.round(stars[o.a].h)+' hours since']:[]);
  if(view==='night'&&o.st!=null)return [nameOf(o.st),'Around '+hh(o.h0)+', '+V.ry[o.e][0]+' to '+V.ry[o.e][1],'Tap to tune in'];
  if(view==='night'&&o.era!=null)return null;
  if(view==='night')return o.hr!=null?[o.show==null?hh(o.hr):hh(o.hr)+' to '+hh(SH[o.show][2]%24),SH[showAt(o.hr)][0]]:[stars[o.a].n,'Tap to see when I played them'];
  if(view==='ov'){var w=lay.at==null?lay.yy.length-1:lay.at,rk=o.rk[w],mo=lay.yy[w];return [o.s.n,rk<lay.N?'Number '+(rk+1)+' at the end of '+mo[0]:'Not in the top '+lay.N+' in '+mo[0],hrs(o.m[mo[1]])+' by then']}
  if(view==='cl'){var z=lay.at==null?T.mk.length-1:lay.at;return [o.s.n,hrs(o.m[z])+' by '+ML[+T.mk[z].slice(5)-1]+' '+T.mk[z].slice(0,4)]}
  return [o.s.n,'Shazammed '+o.song+' in '+o.f,'Played most in '+o.b+', '+Math.round(o.h)+' hours in all']}
function show(i,x,y){tip.textContent='';var w=i<0?null:words(i);if(!w){tip.style.display='none';return}w.filter(Boolean).forEach(function(t,k){tip.appendChild(el(k?'span':'b',null,t))});tip.style.display='block';var a=tip.offsetWidth,b=tip.offsetHeight,yy=y-b-16;if(yy<wrap.scrollTop)yy=y+22;tip.style.left=Math.max(2,Math.min(W-a-2,x-a/2))+'px';tip.style.top=Math.min(yy,H-b-2)+'px'}
function press(i){var o=items[i];if(!o){if(view==='wo'&&foc)flyTo(foc.lv===2?foc.up:null);return}
  if(view==='how'){if(o.yr)A.year(o.yr);else A.details(st.by,o.i)}
  else if(view==='wo'){var n=o.n;if(n.lv===3)A.details('w',n.i);else flyTo(n)}
  else if(view==='gen'){if(!st.g){st.g=o.g;controls();A.say();restart()}else if(o.lead)A.genre(o.name,GN[o.g],o.lead,o.v)}
  else if(view==='art')A.details('m',o.i);
  else if(view==='night'&&o.st!=null)tune(o.h0,o.e,o.st);
  else if(view==='night'&&o.era!=null)tune(rad.h,o.era);
  else if(view==='night'&&o.hr!=null)tune(o.hr);
  else if(view==='new'||view==='night'){if(typeof o.a==='number')A.one(stars[o.a])}
  else A.one(o.s)}
function pt(e){var q=cv.getBoundingClientRect();return [e.clientX-q.left,e.clientY-q.top]}
var P={},moved=0,start=null;
cv.addEventListener('pointerdown',function(e){var q=pt(e);P[e.pointerId]=q;if(Object.keys(P).length===1)moved=0;start=null;rad.drag=view==='night'&&q[1]>=lay.dy&&q[1]<=lay.dy+lay.dh;rad.knob=view==='night'&&!lay.ph&&Math.hypot(q[0]-lay.cx,q[1]-lay.cy)<=lay.cr;if(view==='wo'&&e.pointerType!=='mouse')try{cv.setPointerCapture(e.pointerId)}catch(_){}});
cv.addEventListener('pointermove',function(e){var q=pt(e),o=P[e.pointerId],n=Object.keys(P);
  if(o&&view==='night'&&rad.knob){moved=9;var kh=knobAt(q);if(kh!==rad.h)tune(kh);return}
  if(o&&view==='night'&&rad.drag){moved+=Math.hypot(q[0]-o[0],q[1]-o[1]);P[e.pointerId]=q;if(moved<6)return;var hd=dialAt(q);if(hd!==rad.h)tune(hd);return}
  if(o){moved+=Math.hypot(q[0]-o[0],q[1]-o[1]);if(view==='wo'){fly=null;if(n.length===2){var r=P[n[0]===String(e.pointerId)?n[1]:n[0]],d0=Math.hypot(o[0]-r[0],o[1]-r[1]),d1=Math.hypot(q[0]-r[0],q[1]-r[1]);zoom(d1/Math.max(1,d0),(q[0]+r[0])/2,(q[1]+r[1])/2)}else if(moved>6){cam.x-=(q[0]-o[0])/cam.k;cam.y-=(q[1]-o[1])/cam.k}go()}P[e.pointerId]=q;if(moved>6){hov=-1;tip.style.display='none';return}}
  if(e.pointerType==='touch')return;var i=hit(q[0],q[1]);cv.style.cursor=i>=0?'pointer':view==='wo'?'grab':'default';if(i!==hov||view==='gen'){hov=i;go()}show(i,q[0],q[1])});
function up(e){delete P[e.pointerId]}cv.addEventListener('pointercancel',up);addEventListener('pointerup',up);
cv.addEventListener('pointerleave',function(e){if(e.pointerType==='touch')return;hov=-1;over=false;tip.style.display='none';go()});
cv.addEventListener('click',function(e){if(moved>6){moved=0;return}var q=pt(e);hov=-1;tip.style.display='none';press(hit(q[0],q[1]));go()});
function zoom(f,x,y){var k=Math.max(home.k*.8,Math.min(home.k*400,cam.k*f));cam.x+=(x-W/2)*(1/cam.k-1/k);cam.y+=(y-H/2)*(1/cam.k-1/k);cam.k=k;if(f<1&&k<home.k*1.6){var z=Math.min(1,(1.6-k/home.k)*.5);cam.x+=(home.x-cam.x)*z;cam.y+=(home.y-cam.y)*z}var L=null;world.forEach(function(o){if(o.r*k>Math.min(W,H)*.36&&Math.hypot(o.x-cam.x,o.y-cam.y)<o.r){L=o;o.kids.forEach(function(m){if(m.r*k>Math.min(W,H)*.36&&Math.hypot(m.x-cam.x,m.y-cam.y)<m.r)L=m})}});if(L!==foc){foc=L;crumbs()}}
cv.addEventListener('wheel',function(e){if(view!=='wo')return;e.preventDefault();fly=null;var q=pt(e);hov=-1;tip.style.display='none';zoom(Math.exp(-Math.max(-60,Math.min(60,e.deltaY))*.006),q[0],q[1]);go()},{passive:false});
cv.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0,L=items.length;
  if(d&&view==='night'){e.preventDefault();e.stopPropagation();tune(rad.h+d);return}
  if(d&&L){e.preventDefault();e.stopPropagation();if(view==='wo'){var K=items.map(function(o,i){return i}).filter(function(i){return foc?items[i].n.up===foc:items[i].n.lv===1}),z=K.indexOf(hov);if(!K.length)return;hov=K[(z+d+K.length)%K.length];show(hov,items[hov].x,items[hov].y)}else{hov=(hov+d+L)%L;var o=items[hov];if(view==='art'){spin=false;controls();var an=o.a+ang+TAU/24;show(hov,lay.cx+Math.cos(an)*o.r,lay.cy+Math.sin(an)*o.r);go();return}if(view==='gen')riv.mi=o.at?o.at[0]:0;if(view==='ov'||view==='cl'){lay.at=null;show(hov,W/2,view==='cl'?o.ly:lay.y(o.end))}else if(view==='new'){wrap.scrollTop=Math.max(0,o.y-wrap.clientHeight/2);show(hov,o.x+o.w/2,o.y)}else show(hov,view==='how'?o.x:view==='gen'?riv.x(riv.mi):W/2,view==='how'?o.y:view==='gen'?(o.at?o.at[1]:H/2):o.B)}go()}
  else if(e.key==='Enter'&&hov>=0)press(hov);else if(e.key==='Backspace'&&view==='wo'&&foc){e.preventDefault();flyTo(foc.lv===2?foc.up:null)}});
addEventListener('resize',function(){if(on)size()});
var SAY={'new':'Every year is a line on the poster. The headliner is the artist I met that year and went on to play most. The rest of the line-up gets smaller.',night:'A radio that only knows my music. It opens on the time it is in Barcelona right now. Turn the dial for another hour, or tap a name to tune in to it.',art:'One groove for every year, one step round for every month. It lights up where I played them, and January sits at the little notch.',ov:'My all-time chart, year by year. When two ribbons cross, one artist has passed the other. Thicker means more hours.',cl:'Every line adds up the hours I have given an artist since the first song. Steep means obsession, flat means we took a break.',how:'Every bubble is a year, a month or a week. Bigger means more hours, and it wears the colour of that time’s number one artist.',wo:'Every year is a world made of its months, and every month is made of its weeks. Tap to go in, tap outside to come back out.',sz:'On the left, the year I asked my phone what was playing. On the right, the year I played that artist most. Thick threads became real love stories.'};
return {el:root,load:function(t,v){T=t;V=v;YR=years()},text:function(v){return v==='gen'?(st.g?GN[st.g]+', split into its smaller streams. Tap one to see who is in it.':st.deep?'The same river with every genre split into its subgenres. Tap one to go in.':'The wider the river, the more I was listening. Tap a genre to see what it is made of.'):v==='night'&&innerWidth<660?'A radio that only knows my music. It opens on the time it is in Barcelona right now. Turn the dial to see who I reach for at another hour.':SAY[v]},
 show:function(v){on=true;root.style.display='';if(v==='night'){rad.h=rad.n=nowH();rad.e=-1;rad.a=null}if(v!==view){view=v;foc=null;st.g=null;fly=null}cv.style.touchAction=v==='wo'?'none':v==='night'?'pan-y':'auto';cv.setAttribute('aria-label',{how:'Honeycomb of listening hours','new':'Festival poster: the artists I met each year',night:'Radio with a dial for the 24 hours of the day',wo:'Years, months and weeks as circles inside circles',gen:'River of genres over time',ov:'All-time artist chart over the years',cl:'Hours per artist adding up over time',art:'Listening to one artist as a record',sz:'Threads from the year of a Shazam to the year the artist was played most'}[v]+'. Use the arrow keys to move and Enter to open, or press As a table.');controls();restart()},
 hide:function(){on=false;root.style.display='none';tip.style.display='none'}};
};
