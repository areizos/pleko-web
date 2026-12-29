/* Timeline view of the music sky. Loaded on the first press. Data: timeline.json (totals per month and week, hours x 10). */
window.MusicTimeline=function(A){
'use strict';
var el=A.el,stars=A.stars,meta=A.meta,D=null,box,cv,cx,tip,sub,ctl,tbl,leg,W=0,H=0,DPR=1,geo=null,hov=-1,pick=-1,t0=0;
var still=matchMedia('(prefers-reduced-motion: reduce)').matches;
var st={view:'how',by:'m',year:0,g:null,art:null,table:false};
var VIEWS=[['how','How much I listened'],['wo','Zoom into a year'],['gen','Genres over time'],['desk','Mix your own me'],['map','Where my artists are from'],['passport','My music passport'],['waves','Waves of obsession'],['ov','Who overtook whom'],['cl','How they became my favourites'],['new','First listens each year'],['night','What I play at each hour'],['art','One artist'],['sz','What came of my Shazams'],['pl','Every name, stacked'],['mt','The mountain'],['mo','Mountain by month'],['juke','pleko jukebox'],['tapes','My mixtapes']],SHOP={juke:['The pleko ','jukebox','.'],shop:['One shop, ','every genre','.'],tapes:['Thirteen mixtapes, ','from me to you','.']};
var FOOT='September 2008 to December 2026. About a fifth of the hours are by artists without a genre yet.',FOOT2='The artists I already had before September 2008 start the pile together. The rest land when I first added or played them.',foot=A.el('p','tl-foot',FOOT);
var LIGHT={desk:1,map:1,passport:1,waves:1,how:1,gen:1,cl:1,'new':1,night:1,art:1,juke:1,tapes:1};
var HW={desk:['Mix ','your own me','.'],map:['Where the music ','comes from','.'],passport:['Every sound ','I fell for','.'],waves:['Waves of ','obsession','.']},isD=function(k){return k==='passport'||k==='waves'||k==='deep'},isG=function(k){return k==='desk'||k==='map'||k==='maps'||isD(k)},isS=function(k){return k==='shop'||k==='jukebox'},BIG={},bigWait={},names=null,VW={how:1,wo:1,'new':1,night:1,gen:1,sz:1,ov:1,cl:1,art:1},isM=function(){return !!SHOP[st.view]||st.view==='mt'||st.view==='mo'||st.view==='pl'||isG(st.view)||(!!VW[st.view]&&!st.table)},bigKey=function(){return isD(st.view)?'deep':st.view==='desk'?'desk':isG(st.view)?'maps':st.view==='juke'?'jukebox':SHOP[st.view]?'shop':VW[st.view]?'views':st.view==='pl'?'pile':'mountain'};
function fav(L){return L.map(function(x){return [x[0],hrs(x[1])]})}
function yearCard(y){A.openCard(function(b){b.appendChild(el('p','g','On the timeline'));b.appendChild(el('h2',null,String(y.y)));var nu=el('div','nums');[[Math.round(y.v/10).toLocaleString('en-GB'),'hours'],[(y.v/10/365).toFixed(1),'a day']].forEach(function(q){var d=el('div');d.appendChild(el('b',null,q[0]));d.appendChild(document.createTextNode(q[1]));nu.appendChild(d)});b.appendChild(nu);people(b,'Most played artists',fav(y.top))})}
function genreCard(n,g,lead,v){A.openCard(function(b){b.appendChild(el('p','g',g));b.appendChild(el('h2',null,n));var s=v.reduce(add,0),m=0;v.forEach(function(x,i){if(x>v[m])m=i});b.appendChild(el('p','it',hrs(s)+' in all. The busiest month was '+label2(D.mk[m])+'.'));people(b,'Mostly',lead.map(function(a){return [a]}))})}
function people(b,t,L){b.appendChild(el('h3',null,t));var ol=el('ol');L.forEach(function(x){var li=el('li'),n=el('span','nm');if(typeof x[0]==='number'){var q=el('button','tl-name',stars[x[0]].n);q.addEventListener('click',function(){one(stars[x[0]])});n.appendChild(q)}else n.textContent=x[0];li.appendChild(n);if(x[1])li.appendChild(el('span',null,x[1]));ol.appendChild(li)});b.appendChild(ol)}
function hideBig(){for(var k in BIG)BIG[k].hide()}
var MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],ML=['January','February','March','April','May','June','July','August','September','October','November','December'];
var GN={'?':'Not sorted yet'};meta.gal.forEach(function(g){if(!GN[g.k])GN[g.k]=g.name});
var gigs=[];
function month(t){var m=/(?:(\d+) )?([A-Z][a-z]{2}) (\d{4})$/.exec(t||'');return m&&MN.indexOf(m[2])>=0?[m[3]+'-'+('0'+(MN.indexOf(m[2])+1)).slice(-2),m[1]?+m[1]:0]:null}
stars.forEach(function(s){(s.live||[]).forEach(function(c){var m=month(c[0]);if(m)gigs.push([m[0],m[1],s.n])})});
(meta.floor||[]).forEach(function(c){var m=month(c[0]);if(m&&!gigs.some(function(g){return g[0]===m[0]&&g[2]===c[1]}))gigs.push([m[0],m[1],c[1]])});
function set(){return D[st.by]}
function keys(){return st.by==='m'?D.mk:D.wk}
function nameOf(a){return typeof a==='number'?stars[a].n:a}
function colOf(a){return typeof a==='number'&&a>=0?'rgb('+stars[a].c+')':'#8FC9BC'}
function label(k,long){if(st.by==='m')return (long?ML:MN)[+k.slice(5)-1]+' '+k.slice(0,4);return 'Week of '+(+k.slice(8))+' '+MN[+k.slice(5,7)-1]+' '+k.slice(0,4)}
function hrs(v){v=v/10;return v<1&&v>0?'under 1 hour':Math.round(v).toLocaleString('en-GB')+(Math.round(v)===1?' hour':' hours')}
function range(){var K=keys(),a=0,b=K.length;if(st.year){var y=String(st.year);for(a=0;a<K.length&&K[a].slice(0,4)<y;a++);for(b=a;b<K.length&&K[b].slice(0,4)===y;b++);}return [a,b]}
function artLine(){var o=new Array(D.mk.length).fill(0),v=D.a[stars.indexOf(st.art)]||[];for(var i=0;i<v.length;i+=2)o[v[i]]=v[i+1];return o}
function rows(){ // [{name, vals, col(i), k}] one entry per strip
  var s=set();
  if(st.view==='gen'){var L=Object.keys(s.g).filter(function(k){return st.g?k===st.g:k!=='?'});
    L.sort(function(a,b){return (a==='?')-(b==='?')||D.m.g[b].reduce(add)-D.m.g[a].reduce(add)});
    return L.map(function(k){return {k:k,name:GN[k]||k,v:s.g[k],col:function(i){return k==='?'?'rgba(191,227,214,.45)':colOf(s.gt[k][i])}}})}
  if(st.view==='sz')return [{v:s.sz,col:function(){return '#D9A21B'},n:1}];
  if(st.view==='art')return st.art?[{v:artLine(),col:function(){return 'rgb('+st.art.c+')'}}]:[];
  return [{v:s.t,col:function(i){return s.top[i].length?colOf(s.top[i][0]):'#8FC9BC'}}];
}
function add(a,b){return a+b}
function nice(m){var p=Math.pow(10,Math.floor(Math.log(m)/Math.LN10)),q=[1,1.5,2,3,4,5,6,8,10],i=0;while(q[i]*p<m)i++;return q[i]*p}
function bar(x,y,w,h,c){cx.fillStyle=c;if(w>6&&h>4){cx.beginPath();cx.roundRect(x,y,w,h,[Math.min(4,w/2),Math.min(4,w/2),0,0]);cx.fill()}else cx.fillRect(x,y,w,h)}
function paint(now){
  var gr=still?1:Math.min(1,((now||performance.now())-t0)/500);gr=1-Math.pow(1-gr,3);
  cx.setTransform(DPR,0,0,DPR,0,0);cx.clearRect(0,0,W,H);
  var R=rows(),r=range(),a=r[0],b=r[1],n=b-a,ph=W<620,multi=R.length>1,L=multi&&!ph?168:44,top=30,bot=H-26,pw=W-L-8,bw=pw/n,i,j;
  var gap=bw>10?2:bw>4?1:0,rh=(bot-top)/Math.max(1,R.length),max=0;
  geo={L:L,bw:bw,a:a,n:n,top:top,bot:bot,rh:rh,R:R};
  R.forEach(function(o){for(i=a;i<b;i++)max=Math.max(max,o.v[i])});if(!max)max=10;
  var unit=st.view==='sz'?1:10,mx=multi?max:nice(max/unit)*unit;
  cx.font='12px "Source Sans 3",system-ui,sans-serif';cx.textBaseline='middle';
  // years or months along the bottom
  var K=keys(),lastL=-99,prev='';cx.textAlign='left';
  for(i=a;i<b;i++){var t=st.year?K[i].slice(0,7):K[i].slice(0,4);if(t===prev)continue;prev=t;var X=L+(i-a)*bw;
    cx.strokeStyle='rgba(246,241,231,.1)';cx.beginPath();cx.moveTo(X+.5,top);cx.lineTo(X+.5,bot);cx.stroke();
    if(X-lastL>(st.year?30:40)&&X<W-28){cx.fillStyle='#BFE3D6';cx.fillText(st.year?MN[+t.slice(5)-1]:t,X+2,bot+13);lastL=X}}
  if(!multi&&R.length)[.5,1].forEach(function(f){var y=bot-(bot-top)*f;cx.strokeStyle='rgba(246,241,231,.16)';cx.beginPath();cx.moveTo(L,y+.5);cx.lineTo(W-8,y+.5);cx.stroke();cx.fillStyle='#BFE3D6';cx.textAlign='right';var v=mx*f/unit;cx.fillText(String(Math.round(v*10)/10)+(st.view==='sz'?'':' h'),L-6,y);cx.textAlign='left'});
  R.forEach(function(o,q){
    var base=top+rh*(q+1),hh=multi?rh*(ph?.66:.86):rh;
    if(multi){cx.strokeStyle='rgba(246,241,231,.18)';cx.beginPath();cx.moveTo(ph?8:L,base-.5);cx.lineTo(W-8,base-.5);cx.stroke()}
    for(i=a;i<b;i++){var v=o.v[i];if(!v)continue;var h=v/mx*hh*gr,x=L+(i-a)*bw,w=Math.max(bw-gap,.8);
      cx.globalAlpha=hov<0&&pick<0||i===hov||i===pick?1:.55;
      bar(x,base-h,w,h,o.col(i))}
    cx.globalAlpha=1;
    if(multi){cx.fillStyle='#F6F1E7';cx.font=(ph?12:14)+'px "Source Sans 3",system-ui,sans-serif';cx.fillText(o.name,8,ph?base-rh*.8:base-rh*.3);cx.font='12px "Source Sans 3",system-ui,sans-serif'}
  });
  // nights out: a diamond above the bars
  if(st.view!=='sz'){var seen={};gigs.forEach(function(g){var k=gigAt(g);if(k<a||k>=b||(st.view==='art'&&st.art&&g[2]!==st.art.n)||seen[k])return;seen[k]=1;var x=L+(k-a+.5)*bw;cx.fillStyle='#F3DFAC';cx.beginPath();cx.moveTo(x,10);cx.lineTo(x+5,15);cx.lineTo(x,20);cx.lineTo(x-5,15);cx.fill()})}
  var m=hov>=0?hov:pick;if(m>=a&&m<b){var mxX=L+(m-a+.5)*bw;cx.strokeStyle='rgba(246,241,231,.6)';cx.beginPath();cx.moveTo(mxX,top-6);cx.lineTo(mxX,bot);cx.stroke()}
  if(gr<1)requestAnimationFrame(paint);
}
function gigAt(g){if(st.by==='m')return D.mk.indexOf(g[0]);var d=g[0]+'-'+('0'+(g[1]||15)).slice(-2),i=D.wk.length-1;if(d.slice(0,7)>D.mk[D.mk.length-1]||d<D.wk[0])return -1;while(i>=0&&D.wk[i]>d)i--;return i}
function lines(i){ // what the tooltip and the table say
  var s=set(),o=[];
  if(st.view==='sz')return [s.sz[i]+(s.sz[i]===1?' song':' songs')+' Shazammed'];
  if(st.view==='art')return st.art?[hrs(artLine()[i])]:[];
  o.push(hrs(s.t[i]));
  if(st.view==='new'&&s.t[i])o.push(Math.round(s.nw[i]/s.t[i]*100)+'% new to me');
  else if(st.view==='night'&&s.t[i]-s.un[i]>=5)o.push(Math.round(s.nt[i]/(s.t[i]-s.un[i])*100)+'% late');
  else if(st.view==='gen'){var L=Object.keys(s.g).filter(function(k){return k!=='?'&&s.g[k][i]>0}).sort(function(a,b){return s.g[b][i]-s.g[a][i]});if(st.g)o=[hrs(s.g[st.g][i])+' of '+GN[st.g]];else if(L[0])o.push('Most: '+GN[L[0]])}
  else if(s.top[i].length)o.push('Number one: '+nameOf(s.top[i][0]));
  return o;
}
function showTip(i,x){tip.textContent='';if(i<0){tip.style.display='none';return}
  tip.appendChild(el('b',null,label(keys()[i],true)));lines(i).forEach(function(t){tip.appendChild(el('span',null,t))});
  var g=gigs.filter(function(q){return gigAt(q)===i&&(st.view!=='art'||!st.art||q[2]===st.art.n)});if(g.length&&st.view!=='sz')tip.appendChild(el('span','gig','◆ Seen live: '+g.map(function(q){return q[2]}).join(', ')));
  tip.style.display='block';var w=tip.offsetWidth;tip.style.left=Math.max(4,Math.min(W-w-4,x-w/2))+'px'}
function details(i){pick=i;var s=set(),k=keys()[i];
  A.openCard(function(b){
    b.appendChild(el('p','g','On the timeline'));b.appendChild(el('h2',null,label(k,true)));
    var nu=el('div','nums');function num(v,t){var d=el('div');d.appendChild(el('b',null,v));d.appendChild(document.createTextNode(t));nu.appendChild(d)}
    var days=st.by==='w'?7:new Date(+k.slice(0,4),+k.slice(5),0).getDate();
    num(String(Math.round(s.t[i]/10)),'hours');num((s.t[i]/10/days).toFixed(1),'a day');if(s.t[i])num(Math.round(s.nw[i]/s.t[i]*100)+'%','new to me');b.appendChild(nu);
    if(!s.t[i]){b.appendChild(el('p','it','No music that '+(st.by==='m'?'month':'week')+'.'));return}
    function list(t,L,btn){if(!L.length)return;b.appendChild(el('h3',null,t));var ol=el('ol');L.forEach(function(x){var li=el('li'),n=el('span','nm');
      if(btn&&typeof x[0]==='number'){var q=el('button','tl-name',stars[x[0]].n);q.addEventListener('click',function(){one(stars[x[0]])});n.appendChild(q)}else n.textContent=nameOf(x[0]);
      li.appendChild(n);if(x[1])li.appendChild(el('span',null,x[1]));ol.appendChild(li)});b.appendChild(ol)}
    list('Most played artists',s.top[i].map(function(a){return [a]}),true);
    var G=Object.keys(s.g).filter(function(q){return q!=='?'&&s.g[q][i]>=1}).sort(function(x,y){return s.g[y][i]-s.g[x][i]}).slice(0,4);
    list('Genres',G.map(function(q){return [GN[q],Math.round(s.g[q][i]/s.t[i]*100)+'%']}));
    list('Played for the first time',s.fi[i].map(function(a){return [a]}),true);
    var gg=gigs.filter(function(q){return gigAt(q)===i});list('Seen live',gg.map(function(q){return [q[2]]}));
    if(s.sz[i])b.appendChild(el('p','it','I Shazammed '+s.sz[i]+(s.sz[i]===1?' song':' songs')+' too.'));
  });showTip(-1);if(!isM())paint()}
function one(s){A.page(s)}
function rec(s){st.table=false;st.view='art';st.art=s;st.by='m';st.g=null;pick=-1;A.closeCard();build()}
function pill(t,on,f){var b=el('button','pill',t);b.type='button';if(on!=null)b.setAttribute('aria-pressed',on?'true':'false');b.addEventListener('click',f);return b}
function go(f){f();hov=pick=-1;A.closeCard();build()}
function say(){
  var s=D.m,m=0,i,t;for(i=0;i<s.t.length;i++)if(s.t[i]>s.t[m])m=i;
  var P=st.by==='m'?'month':'week';
  if(SHOP[st.view]||isG(st.view))return BIG[bigKey()]?BIG[bigKey()].text(st.view):'';
  if(VW[st.view]&&!st.table)return BIG.views?BIG.views.text(st.view):'';
  if(st.view==='how'||st.view==='wo'||st.view==='ov'||st.view==='cl'){t='Each bar wears the colour of that '+P+'’s number one artist. My busiest month was '+label2(D.mk[m])+', about '+Math.round(s.t[m]/10/new Date(+D.mk[m].slice(0,4),+D.mk[m].slice(5),0).getDate())+' hours a day.'}
  else if(st.view==='gen')t=st.g?'The colour is the artist who led '+GN[st.g]+' that '+P+'.':'One thread per genre, in the colour of the artist who led it that '+P+'. Tap a genre to see it alone.';
  else if(st.view==='new')t='New to me: I first played the artist less than three months earlier.';
  else if(st.view==='night')t='Late means between 22:00 and 06:00.';
  else if(st.view==='sz')t='Songs I had to ask my phone about.';
  else if(st.view==='mt')t='Every artist I have really listened to, stacked in the order I first listened to them. The bigger the name, the more hours.';
  else if(st.view==='mo')t='Only who I was playing that month. A big hill of small names: I was exploring. A few huge names: I was hooked.';
  else if(st.view==='pl')t=BIG.pile?BIG.pile.text():'';
  else t=st.art?st.art.n+', '+P+' by '+P+'.':'Pick an artist to see when they were around.';
  return t}
function label2(k){return ML[+k.slice(5)-1]+' '+k.slice(0,4)}
function build(){
  ctl.textContent='';leg.textContent='';sub.textContent=say();var hw=SHOP[st.view]||HW[st.view]||['The same music, ','in order','.'];h2.textContent=hw[0];h2.appendChild(el('em',null,hw[1]));h2.appendChild(document.createTextNode(hw[2]));A.where(st.view);
  var v=el('div','tl-row');v.setAttribute('role','group');v.setAttribute('aria-label','What to show');
  VIEWS.filter(function(x){return x[0]!=='art'}).filter(function(x){return !A.lite||LIGHT[x[0]]||x[0]===st.view}).forEach(function(x){v.appendChild(pill(x[1],st.view===x[0],function(){go(function(){st.view=x[0];st.g=null;st.table=false;if(x[0]==='art')st.by='m'})}))});ctl.appendChild(v);var cur=v.querySelector('[aria-pressed=true]');if(cur)v.scrollLeft=Math.max(0,cur.offsetLeft-v.offsetLeft-40);
  box.classList.toggle('mtn',isM());if(isM()){mountain();return}hideBig();foot.textContent=FOOT;
  var w=el('div','tl-row');
  if(st.view==='art'){var inp=el('input','tl-in');inp.type='search';inp.placeholder='Type an artist';inp.setAttribute('aria-label','Artist to show');inp.value=st.art?st.art.n:'';
    A.suggest(inp,function(s){go(function(){st.art=s})});w.appendChild(inp);
    if(st.art)w.appendChild(pill('About this artist',null,function(){A.page(st.art)}))}
  else ['m','w'].forEach(function(k){w.appendChild(pill(k==='m'?'By month':'By week',st.by===k,function(){go(function(){st.by=k})}))});
  if(st.g)w.appendChild(pill('All genres',null,function(){go(function(){st.g=null})}));
  var y0=+D.mk[0].slice(0,4),y1=+D.mk[D.mk.length-1].slice(0,4),se=el('select','tl-in');se.setAttribute('aria-label','Years');[0].concat(Array.from({length:y1-y0+1},function(_,i){return y1-i})).forEach(function(y){var o=el('option',null,y?String(y):'All years');o.value=y;if(y===st.year)o.selected=true;se.appendChild(o)});
  se.addEventListener('change',function(){var y=+se.value;go(function(){st.year=y})});w.appendChild(se);
  if(st.year){var pv=pill('‹',null,function(){go(function(){st.year--})}),nx=pill('›',null,function(){go(function(){st.year++})});pv.setAttribute('aria-label','Year before');nx.setAttribute('aria-label','Year after');pv.disabled=st.year<=y0;nx.disabled=st.year>=y1;w.appendChild(pv);w.appendChild(nx)}
  w.appendChild(pill('As a table',st.table,function(){st.table=!st.table;build()}));ctl.appendChild(w);
  function key(c,t,cl){var s=el('span'),i=el('i',cl);if(c)i.style.background=c;s.appendChild(i);s.appendChild(document.createTextNode(t));leg.appendChild(s)}
  if(st.view!=='sz')key('','Seen live','gig');
  tbl.hidden=!st.table;box.querySelector('.tl-plot').hidden=st.table;
  if(st.table){tbl.textContent='';var T=el('table'),hd=el('tr');[st.by==='m'?'Month':'Week','What'].forEach(function(t){hd.appendChild(el('th',null,t))});T.appendChild(hd);var r=range();for(var i=r[1]-1;i>=r[0];i--){var tr=el('tr');tr.appendChild(el('td',null,label(keys()[i],true)));tr.appendChild(el('td',null,lines(i).join(' · ')));T.appendChild(tr)}tbl.appendChild(T)}
  else size();
}
function mountain(){
  leg.textContent='';tbl.hidden=true;box.querySelector('.tl-plot').hidden=true;
  var k=bigKey();hideBig();foot.textContent=k==='pile'?FOOT2:isS(k)||isG(k)?'':st.view==='new'?'A bigger name means more hours since the first listen. Tap a name to see when I played them.':st.view==='night'?'A brighter light, or a longer ray on a phone, means a busier hour. Purple is after ten at night.':FOOT;
  if(BIG[k]){BIG[k].show(st.view);if(isS(k)||isG(k))foot.textContent=BIG[k].foot(st.view);sub.textContent=say();return}
  if(bigWait[k])return;bigWait[k]=true;if(isS(k)){var ln=el('link');ln.rel='stylesheet';ln.href=k==='shop'?'shop.css?v=2':'jukebox.css?v=2';document.head.appendChild(ln)}sub.textContent=VW[st.view]||isS(k)||isG(k)?'Loading…':'Loading the names…';
  function fail(){bigWait[k]=false;sub.textContent='That did not load. Try again in a moment.'}
  var sc=document.createElement('script'),vw=k==='views';sc.src=k+(k==='mountain'?'.js?v=3':isS(k)?'.js?v=5':isG(k)?'.js?v=1':vw?'.js?v=7':(k==='pile'?'.js?v=5':'.js?v=1'));sc.onerror=fail;
  sc.onload=function(){var wait=isS(k)?fetch('shop.json?v=7').then(function(r){return r.json()}):isG(k)?fetch(k==='deep'?'deep.json?v=3':'maps.json?v=4').then(function(r){return r.json()}):vw?fetch('views.json?v=7').then(function(r){return r.json()}):(names=names||fetch('mountain.json?v=6').then(function(r){return r.json()}));wait.then(function(d){return (document.fonts?document.fonts.load('600 20px "Source Sans 3"'):Promise.resolve()).then(function(){
    bigWait[k]=false;var o=BIG[k]=k==='jukebox'?window.MusicJukebox({lite:A.phone,el:el,stars:stars,one:rec,embed:A.embed,quiet:A.quiet,star:one,tapes:function(){go(function(){st.view='tapes'})},say:function(){sub.textContent=say()}}):k==='shop'?window.MusicShop({lite:A.phone,el:el,stars:stars,one:rec,embed:A.embed,quiet:A.quiet,star:one,say:function(){sub.textContent=say()}}):k==='deep'?window.MusicDeep({el:el,stars:stars,meta:meta,one:one,openCard:A.openCard,closeCard:A.closeCard,months:function(a){return D.a[a]||[]},leaving:function(){return st.view!=='waves'},go:function(v){go(function(){st.view=v})}}):isG(k)?(k==='desk'?window.MusicDesk:window.MusicMaps)({el:el,stars:stars,one:one,openCard:A.openCard,closeCard:A.closeCard,say:function(){sub.textContent=say()}}):vw?window.MusicViews({el:el,stars:stars,gal:meta.gal,GN:GN,MN:MN,ML:ML,one:one,find:A.find,art:function(){return st.art||(st.art=stars[0])},setArt:function(s){st.art=s},star:one,suggest:A.suggest,gigs:function(n){return gigs.filter(function(g){return g[2]===n})},closeCard:A.closeCard,year:yearCard,genre:genreCard,say:function(){sub.textContent=say()},table:function(by){A.closeCard();st.by=by;st.table=true;build()},details:function(by,i){st.by=by;details(i)}}):(k==='pile'?window.MusicPile:window.MusicMountain)({el:el,stars:stars,one:one,say:function(){sub.textContent=say()}});box.insertBefore(o.el,tbl);if(vw)o.load(D,d);else o.load(d);o.hide();
    if(isM()&&bigKey()===k&&box.classList.contains('on')){o.show(st.view);sub.textContent=say();if(isS(k)||isG(k))foot.textContent=o.foot(st.view)}})}).catch(function(){names=null;fail()})};
  document.body.appendChild(sc)}
function size(){var p=cv.parentNode.getBoundingClientRect();W=p.width;H=p.height;DPR=Math.min(2,devicePixelRatio||1);cv.width=W*DPR;cv.height=H*DPR;t0=performance.now();paint()}
function at(e){var q=cv.getBoundingClientRect(),x=e.clientX-q.left,i=Math.floor((x-geo.L)/geo.bw)+geo.a;return [i>=geo.a&&i<geo.a+geo.n&&x>=geo.L?i:-1,x,e.clientY-q.top]}
function rowAt(y){return geo.R.length>1?geo.R[Math.max(0,Math.min(geo.R.length-1,Math.floor((y-geo.top)/geo.rh)))]:null}
function close(){hideBig();box.classList.remove('on');document.body.classList.remove('tl-on');A.closeCard();A.shown(false)}
function open(s,v){if(v){st.view=v;st.table=false}else if(!s&&SHOP[st.view])st.view='how';
  if(s){st.table=false;st.view='art';st.art=s;st.by='m';st.year=0}
  box.classList.add('on');document.body.classList.add('tl-on');A.closeCard();A.shown(true);hov=pick=-1;build();box.querySelector('.tl-x').focus({preventScroll:true})}
box=el('section','tl');box.setAttribute('aria-label','Timeline');
var hd=el('div','tl-hd'),ti=el('div');var h2=el('h2');h2.appendChild(document.createTextNode('The same music, '));h2.appendChild(el('em',null,'in order'));h2.appendChild(document.createTextNode('.'));ti.appendChild(h2);sub=el('p','tl-sub');ti.appendChild(sub);hd.appendChild(ti);
var xb=pill('Back to the sky',null,function(){close()});xb.className='pill tl-x';hd.appendChild(xb);box.appendChild(hd);
ctl=el('div','tl-ctl');box.appendChild(ctl);leg=el('div','tl-leg');box.appendChild(leg);
var pl=el('div','tl-plot');cv=el('canvas');cv.tabIndex=0;cv.setAttribute('role','img');cv.setAttribute('aria-label','Chart of listening over time. Use the arrow keys to move and Enter to open, or press As a table.');tip=el('div','tl-tip');tip.setAttribute('aria-live','polite');pl.appendChild(cv);pl.appendChild(tip);box.appendChild(pl);
tbl=el('div','tl-tbl');tbl.tabIndex=0;tbl.hidden=true;box.appendChild(tbl);
box.appendChild(foot);
document.body.appendChild(box);cx=cv.getContext('2d');
cv.addEventListener('pointermove',function(e){if(!geo||e.pointerType==='touch')return;var q=at(e);cv.style.cursor=q[0]>=0||(geo.R.length>1&&!st.g)?'pointer':'default';if(q[0]!==hov){hov=q[0];paint()}showTip(q[0],q[1])});
cv.addEventListener('pointerleave',function(){hov=-1;showTip(-1);paint()});
cv.addEventListener('click',function(e){var q=at(e),r=rowAt(q[2]);if(r&&!st.g&&(q[0]<0||W<620)){go(function(){st.g=r.k});return}if(q[0]>=0)details(q[0])});
cv.addEventListener('keydown',function(e){var d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0;if(d){e.preventDefault();e.stopPropagation();hov=hov<0?(d>0?geo.a:geo.a+geo.n-1):Math.max(geo.a,Math.min(geo.a+geo.n-1,hov+d));paint();showTip(hov,geo.L+(hov-geo.a+.5)*geo.bw)}else if(e.key==='Enter'&&hov>=0)details(hov)});
addEventListener('keydown',function(e){if(e.key==='Escape'&&box.classList.contains('on')){if(A.cardOpen())A.closeCard();else if(!(SHOP[st.view]&&BIG[bigKey()]&&BIG[bigKey()].back()))close();e.stopImmediatePropagation()}},true);
addEventListener('resize',function(){if(box.classList.contains('on')&&!st.table&&!isM())size()});
return {load:function(d){D=d},open:open,close:close};
};
