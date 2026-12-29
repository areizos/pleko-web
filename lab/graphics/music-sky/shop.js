/* The record shop (four signs, crates, dividers, sleeves, one record: every step zooms in) and the mixtapes (thirteen playlists as cassettes).
   Loaded on first use by timeline.js. Data: shop.json (names only). Songs, colours and picture addresses come from the sky's own data. */
window.MusicShop=function(A){
'use strict';
var el=A.el,S=A.stars,D=null,on=false,kind='',root=el('div','sh'),still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var FC=['#FF7A3C','#FF8DB8','#F2B93B','#8FB2F7'],TC=['#F2B93B','#EFA06A','#8CC7B8','#F6D98A','#B9A4E8'],SC=['#E4572E','#2F6FD6','#1FA67A','#E8A61C','#7A4FC9','#D93A6A','#24292d','#1C9CB8','#E887AE','#5E9E3A','#C8322F','#4C55C4','#3E4A52'],INK=['#1c2b6b','#1b1b1b','#a3151f'];
function css(i){return 'rgb('+S[i].c+')'}
function ink(c){var q=c.split(',').map(Number);return q[0]*.299+q[1]*.587+q[2]*.114>120?'#062E2E':'#fff'}
function names(L,n){var o=L.slice(0,n).map(function(i){return S[i].n});return o.join(', ')+(L.length>n?' and '+(L.length-n)+' more':'')}
function btn(c,f){var b=el('button',c);b.type='button';b.addEventListener('click',f);return b}
function edges(L,n,c){var d=el('span',c);d.setAttribute('aria-hidden','true');for(var k=0;k<n;k++){var i=el('i');i.style.background=css(L[k%L.length]);if(c==='sh-rec')i.style.height=(78+(k*7%5)*5)+'%';d.appendChild(i)}return d}
function all(g){return g[2].reduce(function(z,s){return z.concat(s[2])},[]).sort(function(a,b){return a-b})}
function ready(){if(window.FontFace&&!ready.f){ready.f=new FontFace('Hand Marker','url(/fonts/hand-permanent-marker.woff2)');ready.f.load().then(function(f){document.fonts.add(f)}).catch(function(){})}}

/* ---------- the record shop ---------- */
var shop=el('div','sh'),trail=el('nav','sh-tr'),stage=el('div','sh-st'),path=[],scene=null,busy=false,rects=[],turn=0,quiet=0;
trail.setAttribute('aria-label','Where you are in the shop');shop.appendChild(trail);shop.appendChild(stage);
function node(){var n=D.tree,o=null;path.forEach(function(i,k){o=k<3?n[i]:n[i];n=k<3?o[2]:null});return o}
function title(k){if(!k)return 'The shop';var n=D.tree,o;for(var j=0;j<k;j++){o=n[path[j]];n=o[2]}return typeof o==='number'?S[o].n:o[0]}
function item(c,i){return btn('sh-it '+(c||''),function(){dive(i,this)})}
function sleeve(i,big){var w=el('span','sh-sl'),p=el('span','sh-pic',S[i].n),v=S[i].pc;p.style.background=css(i);p.style.color=ink(S[i].c);
  if(v){var im=new Image();im.alt='';im.loading='lazy';im.referrerPolicy='no-referrer';im.onerror=function(){im.remove()};im.src=/^[0-9a-f]{32}$/.test(v)?'https://cdn-images.dzcdn.net/images/artist/'+v+'/'+(big?'500x500':'250x250')+'-000000-80-0-0.jpg':v;p.appendChild(im)}
  w.appendChild(p);return w}
function make(){
  var k=path.length,o=node(),sc=el('div','sh-sc'),g;sc.tabIndex=-1;
  function head(t,p){sc.appendChild(el('h3',null,t));sc.appendChild(el('p',null,p));sc.setAttribute('aria-label',t)}
  if(!k){head('What are you in the mood for?','Four corners. Pick one and walk in.');g=el('div','sh-in sh-f');
    D.tree.forEach(function(f,i){var b=item('',i),s=el('span','sh-sign',f[0]),L=f[2].reduce(function(z,q){return z.concat(all(q))},[]).sort(function(a,b){return a-b});s.style.background=FC[i];s.appendChild(el('small',null,f[1]));b.appendChild(s);b.appendChild(edges(L,22,'sh-rec'));b.appendChild(el('span','sh-cr'));b.appendChild(el('span','sh-what',f[2].map(function(q){return q[0]}).join(' · ')));g.appendChild(b)})}
  else if(k===1){head(o[0],o[1]);g=el('div','sh-in sh-g');g.style.setProperty('--n',o[2].length);
    o[2].forEach(function(q,i){var b=item('',i),L=all(q),c=el('span','sh-cr'),t=el('span','mt-tape',q[0]);t.style.color=INK[i%3];c.appendChild(t);b.appendChild(edges(L,26,'sh-rec'));b.appendChild(c);var w=el('span','sh-what');w.appendChild(el('b',null,q[1]));w.appendChild(document.createTextNode(names(L,4)));b.appendChild(w);g.appendChild(b)})}
  else if(k===2){head(o[0],o[1]+' Flip through the dividers.');g=el('div','sh-in sh-s');var n=o[2].length;
    o[2].forEach(function(q,i){var b=item('',i);b.appendChild(edges(q[2],4,'sh-edges'));var t=el('span','sh-tab',q[0]);t.style.background=TC[i%5];t.style.setProperty('--x',(4+i*(n>1?52/(n-1):0))+'%');b.appendChild(t);var f=el('span','sh-face');f.appendChild(el('b',null,q[1]));f.appendChild(document.createTextNode(names(q[2],5)));b.appendChild(f);g.appendChild(b)});
    var c=el('span','sh-cr'),t=el('span','mt-tape',o[0]);c.setAttribute('aria-hidden','true');c.appendChild(t);g.appendChild(c)}
  else if(k===3){head(o[0],o[1]+' '+o[2].length+(o[2].length===1?' artist, the one I play.':' artists, the ones I play most first.'));g=el('div','sh-in sh-a');
    o[2].forEach(function(i,j){var b=item('',j);b.appendChild(sleeve(i));b.appendChild(el('b',null,S[i].n));g.appendChild(b)})}
  else{var s=S[o];g=el('div','sh-in sh-r');sc.setAttribute('aria-label',s.n);g.appendChild(sleeve(o,true));var d=el('div');d.appendChild(el('h3',null,s.n));d.appendChild(el('p',null,title(3)+(s.f?', with me since '+(s.f===2007?Math.floor(s.b):s.f)+'.':'.')));
    var pl=el('div','sh-pl');if(s.tr&&s.tr.length){var ol=el('ol');s.tr.forEach(function(t){var li=el('li'),b=btn('',function(){A.embed(pl,'spotify:track:'+t[1],t[0],152)});b.textContent=t[0];b.setAttribute('aria-label','Play '+t[0]);li.appendChild(b);ol.appendChild(li)});d.appendChild(ol)}d.appendChild(pl);
    var a=el('div','acts');[['About the artist',function(){A.star(s)}],['When I listened',function(){A.one(s)}]].forEach(function(q){var b=btn('pill',q[1]);b.textContent=q[0];a.appendChild(b)});d.appendChild(a);g.appendChild(d)}
  sc.appendChild(g);return sc}
function crumbs(){trail.textContent='';for(var k=0;k<=path.length;k++){if(k)trail.appendChild(document.createTextNode('›'));if(k===path.length){var b=el('b',null,title(k));b.setAttribute('aria-current','true');trail.appendChild(b)}else(function(k){var b=btn('',function(){back(k)});b.textContent=title(k);trail.appendChild(b)})(k)}}
/* the zoom: the thing you touched grows until it fills the room, and the next room appears inside it */
function map(r){var W=stage.clientWidth,H=stage.clientHeight,s=Math.min(W/r.w,H/r.h);return {out:'translate('+((W-r.w*s)/2-r.x*s)+'px,'+((H-r.h*s)/2-r.y*s)+'px) scale('+s+')',inn:'translate('+(r.x+r.w/2-W/s/2)+'px,'+(r.y+r.h/2-H/s/2)+'px) scale('+1/s+')'}}
function swap(r,into,focus){
  var old=scene,nw=make();A.quiet();crumbs();scene=nw;stage.appendChild(nw);A.say();
  function end(){if(old)old.remove();busy=false;if(focus)nw.focus({preventScroll:true})}
  if(!old||!r||still||!nw.animate){end();return}
  busy=true;var m=map(r),o={duration:720,easing:'cubic-bezier(.6,0,.25,1)',fill:'both'};nw.scrollTop=0;
  if(into){old.animate([{transform:'none',opacity:1},{opacity:1,offset:.45},{transform:m.out,opacity:0}],o);nw.animate([{transform:m.inn,opacity:0},{opacity:0,offset:.3},{opacity:1,offset:.75},{transform:'none',opacity:1}],o).onfinish=function(){this.cancel();end()}}
  else{old.animate([{transform:'none',opacity:1},{opacity:0,offset:.6},{transform:m.inn,opacity:0}],o);nw.animate([{transform:m.out,opacity:0},{opacity:1,offset:.6},{transform:'none',opacity:1}],o).onfinish=function(){this.cancel();end()}}}
function dive(i,b){if(busy||path.length>3)return;var a=stage.getBoundingClientRect(),q=b.getBoundingClientRect();rects.push({x:q.left-a.left,y:q.top-a.top,w:q.width,h:q.height,s:scene.scrollTop});path.push(i);swap(rects[rects.length-1],true,true)}
function back(k){if(busy||k>=path.length)return false;var r=rects[k];path.length=rects.length=k;swap(r,false,true);scene.scrollTop=r.s;return true}
stage.addEventListener('wheel',function(e){
  var room=scene.scrollHeight>scene.clientHeight+2;if(room&&!e.ctrlKey)return;e.preventDefault();var now=performance.now();if(busy||now<quiet){return}
  if(now-turn.t>300)turn={v:0,t:now};turn={v:(turn.v||0)+e.deltaY*(e.ctrlKey?6:1),t:now};
  if(turn.v<-60){var b=e.target.closest&&e.target.closest('.sh-it');turn.v=0;if(b){quiet=now+1100;b.click()}}else if(turn.v>60){turn.v=0;if(path.length){quiet=now+1100;back(path.length-1)}}},{passive:false});turn={v:0,t:0};

/* ---------- the mixtapes ---------- */
var tp=el('div','tp'),ov=el('div','tp-ov'),shelves=[],cur=-1,spines=[],phone=null;ov.hidden=true;
function svg(n,a,p){var e=document.createElementNS('http://www.w3.org/2000/svg',n);for(var k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e}
function cassette(name,k){
  var box=el('div','tp-ca'),v=svg('svg',{viewBox:'0 0 320 205','aria-hidden':'true'}),i;
  var df=svg('defs',{},v),lg=svg('linearGradient',{id:'tpg',x1:0,y1:0,x2:0,y2:1},df);[[0,.22],[.12,.04],[.4,0]].forEach(function(q){svg('stop',{offset:q[0],'stop-color':'#fff','stop-opacity':q[1]},lg)});var cp=svg('clipPath',{id:'tpc'},df);svg('rect',{x:124,y:96,width:72,height:34,rx:4},cp);
  svg('rect',{x:0,y:0,width:320,height:205,rx:13,fill:'#24292d'},v);svg('rect',{x:.6,y:.6,width:318.8,height:203.8,rx:12.4,fill:'url(#tpg)',stroke:'rgba(255,255,255,.18)'},v);
  svg('rect',{x:18,y:18,width:284,height:141,rx:8,fill:'#343b40',stroke:'rgba(255,255,255,.08)'},v);svg('rect',{x:18,y:142,width:284,height:8,fill:SC[k]==='#24292d'?'#cc5500':SC[k]},v);
  svg('path',{d:'M62 205L76 168H244L258 205Z',fill:'rgba(0,0,0,.28)'},v);[[96,190,6],[132,193,4.5],[188,193,4.5],[224,190,6]].forEach(function(c){svg('circle',{cx:c[0],cy:c[1],r:c[2],fill:'rgba(0,0,0,.55)'},v)});
  [[12,12],[308,12],[12,193],[308,193],[160,186]].forEach(function(c){svg('circle',{cx:c[0],cy:c[1],r:3.6,fill:'#b9c0bf'},v);svg('path',{d:'M'+(c[0]-2.4)+' '+(c[1]-1.4)+'l4.8 2.8',stroke:'#555'},v)});
  svg('rect',{x:72,y:89,width:176,height:48,rx:24,fill:'#15191c',stroke:'rgba(255,255,255,.15)'},v);var w=svg('g',{'clip-path':'url(#tpc)'},v);svg('rect',{x:120,y:90,width:80,height:46,fill:'#6b5846'},w);svg('circle',{cx:101,cy:113,r:52,fill:'#2b1d15'},w);svg('circle',{cx:219,cy:113,r:34,fill:'#2b1d15'},w);svg('rect',{x:124,y:96,width:72,height:14,fill:'rgba(255,255,255,.12)'},w);
  [101,219].forEach(function(x){var g=svg('g',{'class':'tp-reel'},v);svg('circle',{cx:x,cy:113,r:17,fill:'#f3efe6'},g);svg('circle',{cx:x,cy:113,r:10.6,fill:'#1b2023'},g);for(i=0;i<6;i++){var q=i/6*Math.PI*2;svg('path',{d:'M'+(x+Math.cos(q)*6)+' '+(113+Math.sin(q)*6)+'L'+(x+Math.cos(q)*11.4)+' '+(113+Math.sin(q)*11.4),stroke:'#f3efe6','stroke-width':3,'stroke-linecap':'round'},g)}});
  box.appendChild(v);var t=el('span','mt-tape',name);t.style.color=INK[k%3];t.style.setProperty('--len',Math.max(10,name.length));box.appendChild(t);var cq=el('div','tp-cq');cq.appendChild(box);return cq}
function shelve(){var ph=innerWidth<=760;if(phone===ph)return;phone=ph;shelves.forEach(function(s){s.remove()});shelves=[];spines=[];
  (ph?[[0,7],[7,13]]:[[0,13]]).forEach(function(r){var s=el('div','tp-sh');for(var i=r[0];i<r[1];i++)(function(i){var t=D.tapes[i],b=btn('tp-sp',function(){pull(i)}),m=el('span','mt-tape',t[0]);b.setAttribute('aria-label','Mixtape: '+t[0]);b.style.setProperty('--c',SC[i]);b.style.setProperty('--len',Math.max(12,t[0].length));b.style.setProperty('--t',[-.7,.5,.9,-.4,.6][i%5]+'deg');m.style.color=INK[i%3];b.appendChild(m);s.appendChild(b);spines[i]=b})(i);tp.insertBefore(s,ov);shelves.push(s)});if(cur>=0)spines[cur].classList.add('out')}
function pull(i){
  if(cur>=0)spines[cur].classList.remove('out');A.quiet();cur=i;var t=D.tapes[i],r=spines[i].getBoundingClientRect(),c=cassette(t[0],i),d=el('div','tp-in'),pl=el('div','sh-pl'),a=el('div','acts');ov.textContent='';ov.hidden=false;ov.appendChild(c);ov.appendChild(d);spines[i].classList.add('out');
  d.appendChild(el('h3',null,t[0]));d.appendChild(el('p',null,t[2]+' '+t[3]+' songs.'));
  var go=btn('pill tp-go',function(){A.embed(pl,'spotify:playlist:'+t[1],t[0],352,function(p){c.classList.toggle('tp-on',p)})});go.textContent='▶ Play this tape';a.appendChild(go);
  var l=el('a','pill','Open in Spotify');l.href='https://open.spotify.com/playlist/'+t[1];l.target='_blank';l.rel='noopener';a.appendChild(l);
  var nx=btn('pill',function(){pull((i+1)%D.tapes.length)});nx.textContent='Next tape';a.appendChild(nx);var bk=btn('pill',put);bk.textContent='Put it back';a.appendChild(bk);d.appendChild(a);
  if(!t[4])d.appendChild(el('p',null,'This tape is still private on Spotify, so it may not play for you yet.'));d.appendChild(pl);
  go.focus({preventScroll:true});
  if(!still&&c.animate){var q=c.getBoundingClientRect(),x=r.left+r.width/2-q.left-q.width/2,y=r.top+r.height/2-q.top-q.height/2;c.animate([{transform:'translate('+x+'px,'+y+'px) rotate(-90deg) scale('+r.height/q.width+') rotateX(80deg)',opacity:.4},{transform:'translate('+x*.5+'px,'+(y*.5-40)+'px) rotate(-24deg) scale(.9) rotateX(20deg)',opacity:1,offset:.55},{transform:'none',opacity:1}],{duration:720,easing:'cubic-bezier(.3,0,.2,1)'});d.animate([{opacity:0},{opacity:0,offset:.5},{opacity:1}],{duration:800})}}
function put(){if(cur<0)return false;var b=spines[cur];A.quiet();b.classList.remove('out');cur=-1;ov.hidden=true;ov.textContent='';b.focus({preventScroll:true});return true}
ov.addEventListener('click',function(e){if(e.target===ov)put()});
addEventListener('resize',function(){if(on&&kind==='tapes')shelve()});
tp.appendChild(ov);root.appendChild(shop);root.appendChild(tp);
return {el:root,
  load:function(d){D=d},
  show:function(k){ready();on=true;kind=k;root.style.display='';shop.style.display=k==='shop'?'':'none';tp.style.display=k==='tapes'?'':'none';if(k==='shop'){if(!scene)swap(null,true,false)}else shelve()},
  hide:function(){if(on)A.quiet();on=false;root.style.display='none'},
  back:function(){return kind==='shop'?back(path.length-1):put()},
  text:function(k){return k==='tapes'?'Thirteen playlists, only songs I really play. Pull one off the shelf'+(A.lite?'.':' and press play.'):'You don’t need to know any genres. Every step goes one level deeper: a corner, a crate, a divider, a record, a song.'},
  foot:function(k){return k==='tapes'&&A.lite?'On a computer you can listen to these tapes right here.':k==='tapes'?'The player is Spotify’s and loads only when you press play. Without a Spotify account you may hear short previews.':'Sorted by Claude, so a few may stand in the wrong crate. '+(D.loose?D.loose+' more artists are still waiting for a crate. ':'')+'Artist pictures come from Deezer, songs from Spotify.'}};
};
