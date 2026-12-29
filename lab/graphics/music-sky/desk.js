/* "Mix my own me": a mixing desk with five sliders that finds the artists who fit. Loaded on first use by timeline.js (?view=desk).
   Data: maps.json, made by maps.py. m = {star: [beats a minute, acoustic 0-100, mood 0-100]}, v = {star: who sings F M X N O + S D B}. */
window.MusicDesk=function(A){
'use strict';
var el=A.el,stars=A.stars,still=matchMedia('(prefers-reduced-motion: reduce)').matches,NS='http://www.w3.org/2000/svg',S=[],total=1,CH=[],by={},open=false,raf=0,on=false,first=true,guess=null,last='',timers=[];
var css=el('style',null,
 '.dk-in{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(280px,1fr);gap:32px;padding:4px 2px 16px;align-items:start}'+
 '.dk-d{background:#2a1c14;border-radius:20px;padding:12px;box-shadow:0 16px 32px rgba(0,40,40,.4)}'+
 '.dk-f{background:#e9dfc9;color:#0b3d3d;border-radius:12px;display:grid;grid-template-columns:repeat(5,minmax(0,1fr));padding:16px 8px 12px}'+
 '.dk-c{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0;font-size:16px;line-height:1.25}.dk-c+.dk-c{border-left:1px solid rgba(11,61,61,.14)}'+
 '.dk-c h3{font:600 17px/1.25 var(--serif);margin:0 0 6px;min-height:1.25em;color:#0b3d3d}.dk-e{font-weight:600;min-height:20px}'+
 '.dk-t{position:relative;width:100%;height:var(--th,260px);margin:24px 0;touch-action:none;cursor:pointer;outline:none}'+
 '.dk-t i{position:absolute;left:50%;height:3px;margin-top:-1.5px;border-radius:2px;background:#b5a684;transform:translateX(-50%);transition:background .2s}.dk-t i.in{background:var(--dk)}'+
 '.dk-r{position:absolute;left:50%;top:-10px;bottom:-10px;width:16px;margin-left:-8px;background:#e9dfc9}.dk-r:after{content:"";position:absolute;left:4px;right:4px;top:0;bottom:0;border-radius:4px;background:#1d1712}'+
 '.dk-k{position:absolute;left:50%;width:56px;height:40px;margin:-20px 0 0 -28px;border-radius:8px;background:#8f8672;box-shadow:0 4px 0 rgba(0,0,0,.28);transition:background .2s;cursor:grab}.dk-k:after{content:"";position:absolute;left:8px;right:8px;top:18px;height:3px;border-radius:2px;background:#fff}.dk-c.on .dk-k{background:var(--dk)}'+
 '.dk-t:focus-visible .dk-k{outline:3px solid #0b3d3d;outline-offset:3px}.dk-v{box-sizing:border-box;width:calc(100% - 16px);max-width:132px;font-size:14px;font-weight:600;min-height:44px;padding:4px;margin:0 0 12px;border-radius:6px;display:flex;align-items:center;justify-content:center;background:#1d1712;color:#9a8d72;box-shadow:inset 0 2px 4px #000}.dk-c.on .dk-v{color:#F3DFAC}'+
 '.dk-b{all:unset;box-sizing:border-box;width:100%;max-width:112px;min-height:72px;margin-bottom:12px;display:grid;grid-template-columns:1fr 20px 1fr;grid-template-rows:20px 44px;row-gap:6px;align-items:center;justify-items:center;cursor:pointer;font:600 14px/1 "Source Sans 3",system-ui,sans-serif;color:#7d7461;-webkit-tap-highlight-color:transparent}.dk-b:focus-visible{outline:2px solid #0b3d3d;border-radius:12px}'+
 '.dk-led{grid-column:2;grid-row:1;width:12px;height:12px;border-radius:50%;background:#6d5a4c;box-shadow:0 0 0 2px #8d8a80,inset 0 2px 3px rgba(0,0,0,.5);transition:background .2s,box-shadow .2s}.dk-c.on .dk-led{background:#ff8a4c;box-shadow:0 0 0 2px #8d8a80,0 0 14px 5px rgba(255,122,48,.75),inset 0 2px 2px rgba(255,255,255,.7)}'+
 '.dk-sw{grid-column:1/4;grid-row:2;position:relative;width:40px;height:40px;border-radius:50%;background:conic-gradient(#f4f4f0,#9b9c97,#e6e6e1,#85867f,#f4f4f0,#9b9c97,#e6e6e1,#85867f,#f4f4f0);box-shadow:0 2px 4px rgba(0,0,0,.4)}.dk-sw:before{content:"";position:absolute;inset:9px;border-radius:50%;background:#26231e;box-shadow:inset 0 2px 4px #000}'+
 '.dk-sw:after{content:"";position:absolute;left:14px;top:12px;width:34px;height:16px;border-radius:7px 9px 9px 7px;background:linear-gradient(#fdfdfb,#c9cac4 38%,#7f807a 78%,#a9aaa4);box-shadow:0 5px 6px rgba(0,0,0,.35);transform-origin:6px 8px;transform:rotate(180deg) scaleY(-1);transition:transform .2s cubic-bezier(.4,1.5,.5,1)}.dk-c.on .dk-sw:after{transform:none}'+
 '.dk-of,.dk-on{grid-row:1;padding:0 4px}.dk-of{color:#0b3d3d;grid-column:1;justify-self:end}.dk-on{grid-column:3;justify-self:start}.dk-c.on .dk-of{color:#7d7461}.dk-c.on .dk-on{color:#0b3d3d}'+
 '.dk-s{position:sticky;top:0;min-width:0}.dk-s h3{font:500 28px/1.25 var(--serif);margin:0;color:#F6F1E7;text-wrap:balance}.dk-m{display:flex;gap:16px;align-items:center;margin:12px 0}.dk-m svg{width:132px;flex:none;display:block}.dk-m p{margin:0;font-size:16px;line-height:1.5;color:#BFE3D6}.dk-m b{color:#F3DFAC;font-size:20px;display:block;line-height:1.25}'+
 '.dk-l{list-style:none;margin:0;padding:0}.dk-l li{border-top:1px solid rgba(246,241,231,.16)}.dk-l button{all:unset;box-sizing:border-box;width:100%;display:flex;align-items:center;gap:12px;min-height:44px;cursor:pointer;color:#F6F1E7;font-size:18px;font-weight:600}.dk-l button:hover span:nth-child(2){text-decoration:underline;text-underline-offset:3px}.dk-l button:focus-visible{outline:2px solid #F6F1E7}.dk-l i{width:40px;flex:none;display:flex;justify-content:center}.dk-l i:before{content:"";width:var(--r);height:var(--r);border-radius:50%;background:var(--c)}.dk-l span{min-width:0;flex:1}.dk-l em{font-style:normal;font-weight:400;font-size:16px;color:#BFE3D6}'+
 '.dk-s .pill{margin-top:8px}'+
 '@media (prefers-reduced-motion:reduce){.dk-sw:after{transition:none}}@media (prefers-reduced-motion:no-preference){.dk-l li.nw{animation:dkl .4s ease backwards}@keyframes dkl{from{opacity:0;transform:translateY(8px)}}.dk-n{transition:transform .4s cubic-bezier(.3,1.4,.5,1)}}'+
 '@media (max-width:760px){.dk-p{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.dk-p .pill{flex:none}.dk-in{grid-template-columns:minmax(0,1fr);gap:20px}.dk-f{padding:12px 2px 8px}.dk-c{font-size:12px}.dk-c h3{font-size:14px;min-height:2.5em}.dk-k{width:44px;height:36px;margin:-18px 0 0 -22px}.dk-k:after{top:16px}.dk-v{width:calc(100% - 6px);font-size:12px;min-height:40px;padding:2px}.dk-b{font-size:12px;grid-template-columns:1fr 14px 1fr;margin-bottom:8px}.dk-of,.dk-on{padding:0 2px}.dk-in{gap:12px}.dk-s{display:contents}.dk-s h3{font-size:20px;order:-2}.dk-m{order:-1;margin:0}.dk-m svg{width:88px}.dk-l,.dk-s .pill{order:2}.dk-s .pill{justify-self:start}}');
var root=el('div','mt vw'),bar=el('div','tl-row dk-p'),wrap=el('div','vw-in dk-in'),desk=el('div','dk-d'),face=el('div','dk-f'),side=el('div','dk-s'),head=el('h3'),met=el('div','dk-m'),num=el('p'),list=el('ul','dk-l'),more=el('button','pill');
document.head.appendChild(css);desk.appendChild(face);wrap.appendChild(desk);wrap.appendChild(side);[head,met,list,more].forEach(function(x){side.appendChild(x)});root.appendChild(bar);root.appendChild(wrap);head.setAttribute('aria-live','polite');more.type='button';
/* the needle: how much of all my listening this mix is */
var svg=document.createElementNS(NS,'svg'),nd;svg.setAttribute('viewBox','0 0 132 78');svg.setAttribute('aria-hidden','true');
(function(){function p(t,o){var n=document.createElementNS(NS,t);for(var k in o)n.setAttribute(k,o[k]);svg.appendChild(n);return n}
 p('rect',{x:1,y:1,width:130,height:76,rx:8,fill:'#F3DFAC'});for(var i=0;i<=10;i++){var b=(-56+i*11.2)*Math.PI/180,r=i%5?50:46;p('path',{d:'M'+(66+Math.sin(b)*r)+' '+(72-Math.cos(b)*r)+'L'+(66+Math.sin(b)*56)+' '+(72-Math.cos(b)*56),stroke:i>7?'#cc5500':'#0b3d3d','stroke-width':i%5?1.5:2.5})}
 nd=p('path',{d:'M66 72V20',stroke:'#0b3d3d','stroke-width':2.5,'stroke-linecap':'round','class':'dk-n'});nd.style.transformOrigin='66px 72px';p('circle',{cx:66,cy:72,r:6,fill:'#0b3d3d'})})();
met.appendChild(svg);met.appendChild(num);
var DEF=[
 {k:'voice',t:'Who sings',c:'#C2410C',a:'Women',b:'No singer',st:[['F','Women','sung by women'],['N','Non-binary','sung by non-binary singers'],['X','Mixed or guests','mixed voices'],['M','Men','sung by men'],['O','No singer','no singer']]},
 {k:'act',t:'Solo or band',c:'#8A3A73',a:'Solo',b:'Band',st:[['S','Solo','solo'],['D','Duo','duos'],['B','Band','bands']]},
 {k:'speed',t:'Speed',c:'#A66A00',a:'Fast',b:'Slow',w:['Fast','Rather fast','Medium speed','Rather slow','Slow']},
 {k:'mood',t:'Mood',c:'#1F6F8C',a:'Happy',b:'Sad',w:['Happy','Rather happy','Not sad, not happy','Rather sad','Sad']},
 {k:'sound',t:'Sound',c:'#006565',a:'Electronic',b:'Acoustic',w:['Electronic','Rather electronic','Half and half','Rather acoustic','Acoustic']}];
var WIN=.15;
function word(c){return c.st?c.st[idx(c)]:c.w[Math.min(4,Math.floor(c.p*5))]}
function idx(c){return Math.round(c.p*(c.st.length-1))}
function mid(c){return Math.max(WIN-.02,Math.min(1-WIN+.02,c.p))}
function off(s,c){var q=s.q[c.k];if(q==null)return 9;return c.st?(Math.abs(q-c.st[idx(c)].i)<.01?0:1):Math.max(0,Math.abs(q-mid(c))-WIN)}
function hrs(v){v=Math.round(v);return v<1?'under 1 hour':v.toLocaleString('en-GB')+(v===1?' hour':' hours')}
function make(d){
  S=stars.map(function(s,i){return {s:s,h:s.h,m:d.m[i],v:d.v[i],q:{}}});total=S.reduce(function(t,s){return t+s.h},0);
  function rank(k,f){var L=S.filter(function(s){return s.m}).sort(function(a,b){return f(a)-f(b)});L.forEach(function(s,i){s.q[k]=i/(L.length-1)})}
  rank('speed',function(s){return -s.m[0]});rank('mood',function(s){return -s.m[2]});rank('sound',function(s){return s.m[1]});
  DEF.forEach(function(c){if(c.st)c.st.forEach(function(z,i){z.i=i/(c.st.length-1);S.forEach(function(s){if(s.v&&s.v[c.k==='voice'?0:1]===z[0])s.q[c.k]=z.i})})});
  DEF.forEach(function(c){c.p=c.st?(c.k==='act'?0:.75):.5;c.on=false;by[c.k]=c;channel(c)});CH=DEF}
function channel(c){
  var b=el('div','dk-c'),t=el('div','dk-t'),n=c.st?c.st.length:21,H=[],mx=0;b.style.setProperty('--dk',c.c);
  for(var i=0;i<n;i++)H.push(0);S.forEach(function(s){var q=s.q[c.k];if(q!=null)H[Math.round(q*(n-1))]+=s.h});mx=Math.max.apply(null,H);
  c.tk=H.map(function(h,i){var x=el('i');x.style.top=i/(n-1)*100+'%';x.style.width='calc(28px + '+(Math.sqrt(h/mx)*62).toFixed(1)+'% - '+(Math.sqrt(h/mx)*28).toFixed(0)+'px)';t.appendChild(x);return x});
  t.appendChild(el('span','dk-r'));c.kn=el('span','dk-k');t.appendChild(c.kn);t.tabIndex=0;t.setAttribute('role','slider');t.setAttribute('aria-orientation','vertical');t.setAttribute('aria-label',c.t);t.setAttribute('aria-valuemin','0');t.setAttribute('aria-valuemax','100');
  b.appendChild(el('h3',null,c.t));c.val=el('div','dk-v');b.appendChild(c.val);
  c.bt=el('button','dk-b');c.bt.type='button';c.bt.setAttribute('role','switch');['led','of','sw','on'].forEach(function(k){c.bt.appendChild(el('span','dk-'+k,k==='of'?'Off':k==='on'?'On':null))});c.bt.addEventListener('click',function(){stop();guess=null;c.on=!c.on;paint()});b.appendChild(c.bt);b.appendChild(el('div','dk-e',c.a));b.appendChild(t);b.appendChild(el('div','dk-e',c.b));c.box=b;c.tr=t;face.appendChild(b);
  var drag=false;function to(e){var r=t.getBoundingClientRect();set(c,(e.clientY-r.top)/r.height,true)}
  t.addEventListener('pointerdown',function(e){stop();guess=null;drag=true;try{t.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();t.focus({preventScroll:true});to(e)});
  t.addEventListener('pointermove',function(e){if(drag)to(e)});function up(){if(!drag)return;drag=false;if(c.st)set(c,idx(c)/(c.st.length-1))}
  t.addEventListener('pointerup',up);t.addEventListener('pointercancel',up);
  t.addEventListener('keydown',function(e){var s=c.st?1/(c.st.length-1):.05,p={ArrowUp:c.p-s,ArrowLeft:c.p-s,ArrowDown:c.p+s,ArrowRight:c.p+s,Home:0,End:1,PageUp:c.p-.2,PageDown:c.p+.2}[e.key];
    if(p!=null){e.preventDefault();e.stopPropagation();stop();guess=null;set(c,c.st?Math.round(p*(c.st.length-1))/(c.st.length-1):p)}else if(e.key===' '||e.key==='Enter'){e.preventDefault();c.on=!c.on;guess=null;paint()}})}
function set(c,p){c.p=Math.max(0,Math.min(1,p));c.on=true;paint()}
function stop(){timers.forEach(clearTimeout);timers=[];cancelAnimationFrame(raf);raf=0}
/* move several sliders by themselves: {name: place}, one after the other */
function glide(T,then){stop();CH.forEach(function(c){if(T[c.k]==null)c.on=false});var L=CH.filter(function(c){return T[c.k]!=null});
  if(still){L.forEach(function(c){c.p=T[c.k];c.on=true});paint();if(then)then();return}
  var t0=performance.now();L.forEach(function(c){c.a0=c.p;c.done=false});(function f(now){var busy=false;L.forEach(function(c,i){var u=Math.max(0,Math.min(1,(now-t0-i*180)/520));if(u<1)busy=true;if(u>0){c.on=true;c.p=c.a0+(T[c.k]-c.a0)*(1-Math.pow(1-u,3))}});paint();if(busy)raf=requestAnimationFrame(f);else{raf=0;if(then)then()}})(t0)}
function title(){var L=CH.filter(function(c){return c.on}),w=['mood','sound','speed','act','voice'].map(function(k){var c=by[k];return !c.on?'':c.st?word(c)[2]:word(c).toLowerCase()}).filter(Boolean).join(', ');return L.length?w.charAt(0).toUpperCase()+w.slice(1):'Everything I play'}
function paint(){
  CH.forEach(function(c){c.box.classList.toggle('on',c.on);c.kn.style.top=c.p*100+'%';var w=c.st?word(c)[1]:word(c);c.val.textContent=c.on?w:'Any';c.bt.setAttribute('aria-checked',c.on?'true':'false');c.bt.setAttribute('aria-label',c.t);c.tr.setAttribute('aria-valuenow',Math.round(c.p*100));c.tr.setAttribute('aria-valuetext',c.on?w:'Any, switched off');
    c.tk.forEach(function(x,i){var q=i/(c.tk.length-1);x.className=c.on&&(c.st?i===idx(c):Math.abs(q-mid(c))<=WIN)?'in':''})});
  var act=CH.filter(function(c){return c.on}),L=S.filter(function(s){return act.every(function(c){return off(s,c)===0})}).sort(function(a,b){return b.h-a.h}),none=!L.length,h=L.reduce(function(t,s){return t+s.h},0);
  if(none)L=S.map(function(s){return {s:s,d:act.reduce(function(t,c){return t+Math.min(2,off(s,c))},0)}}).sort(function(a,b){return a.d-b.d||b.s.h-a.s.h}).slice(0,3).map(function(x){return x.s});
  if(guess){L=[guess].concat(L.filter(function(s){return s!==guess}))}
  var hd=guess?'That would be '+guess.s.n:title();if(head.textContent!==hd)head.textContent=hd;
  var pc=h/total*100;nd.style.transform='rotate('+(-56+Math.min(100,Math.sqrt(pc)*10)*1.12)+'deg)';
  num.textContent='';num.appendChild(el('b',null,none?'Nobody fits exactly':(L.length===1?'1 artist':L.length+' artists')));num.appendChild(document.createTextNode(none?'These three come closest.':act.length?(pc<1?'Under 1%':Math.round(pc)+'%')+' of my listening':'Push a slider to start.'));
  var max=open?L.length:innerWidth<760?6:7,sh=L.slice(0,max),key=(none?'n':'')+sh.map(function(s){return s.s.n}).join('|');
  if(key!==last){var old='|'+last+'|';last=key;list.textContent='';sh.forEach(function(s,i){var li=el('li',old.indexOf('|'+s.s.n+'|')<0?'nw':''),b=el('button'),d=el('i');b.type='button';d.style.setProperty('--c','rgb('+s.s.c+')');d.style.setProperty('--r',Math.min(36,10+Math.sqrt(s.h)*1.3).toFixed(0)+'px');b.appendChild(d);b.appendChild(el('span',null,s.s.n));b.appendChild(el('em',null,hrs(s.h)));b.addEventListener('click',function(){A.one(s.s)});li.style.animationDelay=Math.min(i,8)*30+'ms';li.appendChild(b);list.appendChild(li)})}
  more.style.display=L.length>max||open&&L.length>7?'':'none';more.textContent=open?'Show fewer':'Show all '+L.length;
}
more.addEventListener('click',function(){open=!open;paint()});
/* the sliders take the height that is left, so the whole desk stays in view */
function fit(){if(!on||!CH.length)return;var h=wrap.clientHeight;if(!h)return;root.style.setProperty('--th',Math.max(innerWidth<760?150:170,Math.min(400,h-(desk.offsetHeight-CH[0].tr.offsetHeight)-24-(innerWidth<760?head.offsetHeight+met.offsetHeight+24:0)))+'px')}
addEventListener('resize',fit);if(window.ResizeObserver)new ResizeObserver(fit).observe(wrap);
function pill(t,f){var b=el('button','pill',t);b.type='button';b.addEventListener('click',f);bar.appendChild(b)}
function mix(T){return function(){guess=null;open=false;glide(T)}}
pill('Surprise me',function(){open=false;var P=S.filter(function(s){return s.h>15&&s.m&&s.v&&s!==guess}),s=P[Math.floor(Math.random()*P.length)];guess=null;glide(s.q,function(){guess=s;paint()})});
pill('Rainy Sunday',mix({mood:.95,sound:.95,speed:.8}));pill('Dance floor',mix({mood:.12,sound:.1,speed:.12}));pill('No words',mix({voice:1}));
pill('All off',function(){stop();guess=null;open=false;CH.forEach(function(c){c.on=false});paint()});
return {el:root,load:function(d){make(d);paint()},
 text:function(){return 'Push a slider and the artists who fit show up. A longer line on the desk means more hours there.'},
 foot:function(){return 'Fast, sad or acoustic: compared with the rest of my music. Speed, mood and sound are measured by software.'},
 show:function(){on=true;root.style.display='';fit();if(first){first=false;var T={voice:0,mood:.9,sound:.92};if(still)glide(T);else timers.push(setTimeout(function(){glide(T)},700))}},
 hide:function(){on=false;stop();root.style.display='none'}};
};
