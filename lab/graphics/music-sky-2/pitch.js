/* Music sky, second version: the guided path from music to business (29 Dec 2026).
   Three ideas Alex picked: the funnel "from Shazam to favourite", notes from the assistant, and "in your words".
   Own files (pitch.js, pitch.css). Reads /lab/graphics/music-sky/data.json and changes nothing else.
   Every number is counted here at view time. Links: ?pitch=1 opens it, &as=restaurant or &who=guests&what=bookings sets the words.
   All wording is an English draft for Alex's OK. */
(function(){
'use strict';
var SRC='/lab/graphics/music-sky/';
var GC={a:'245,96,122',e:'91,141,239',p:'255,157,196',d:'255,200,61',h:'255,107,44',t:'142,124,255',s:'217,70,59',r:'111,214,255',f:'168,214,92',m:'216,230,242',j:'201,138,62',l:'46,230,168'};
var KINDS=[['shop','a shop','customers','orders'],['restaurant','a restaurant','guests','bookings'],['agency','an agency','clients','projects'],
  ['clinic','a clinic','patients','appointments'],['studio','a studio','clients','sessions'],['hotel','a hotel','guests','nights'],['own','something else','','']];
var RUDE=/(^|[^a-z])(fuck|shit|cunt|bitch|puta|puto|mierda|joder|polla|nazi|rape|porn)/;
var STOPS=5,Q=new URLSearchParams(location.search);
var meta=null,stars=[],byRank=[],box=null,cv=null,cx=null,at=0,biz=false,pulled=false,fstep=0,noteAt=0,asked=null,audio=null,playing=null,raf=0;
var W={kind:'shop',who:'customers',what:'orders'},hero=null,notes=[],nSz=0,lastY=0,dust=[];
var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function small(){return window.matchMedia&&matchMedia('(max-width: 760px)').matches}

function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function nf(n){return Math.round(n).toLocaleString('en-GB')}
function cap(s){return s.charAt(0).toUpperCase()+s.slice(1)}
function plain(s){return (''+s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
/* text with bold bits: rich(p,'plain ',['bold'],' plain') */
function rich(e){for(var i=1;i<arguments.length;i++){var a=arguments[i];if(a==null)continue;e.appendChild(Array.isArray(a)?el('b',null,a[0]):document.createTextNode(a))}return e}
function btn(c,x,fn){var b=el('button',c,x);b.type='button';b.addEventListener('click',fn);return b}

/* ---------- words ---------- */
function clean(s){s=(''+(s||'')).toLowerCase().replace(/[^a-z\u00e0-\u00ff \-]/g,'').replace(/\s+/g,' ').trim().slice(0,20);return s&&!RUDE.test(s)?s:''}
function setKind(k){for(var i=0;i<KINDS.length;i++)if(KINDS[i][0]===k&&k!=='own'){W={kind:k,who:KINDS[i][2],what:KINDS[i][3]};return true}return false}
(function(){var a=Q.get('as'),who=clean(Q.get('who')),what=clean(Q.get('what'));
  if(who&&what)W={kind:'own',who:who,what:what};else if(a)setKind(clean(a))})();
function link(){var u=location.origin+location.pathname+'?pitch=1';
  return u+(W.kind==='own'?'&who='+encodeURIComponent(W.who)+'&what='+encodeURIComponent(W.what):W.kind!=='shop'?'&as='+W.kind:'')}

/* ---------- the numbers, counted from the data ---------- */
function load(){
  if(meta)return Promise.resolve();
  var url=SRC+'data.json';
  try{var es=performance.getEntriesByType('resource');for(var i=0;i<es.length;i++)if(/music-sky\/data\.json/.test(es[i].name)){url=es[i].name;break}}catch(e){}
  return fetch(url).then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){meta=d[0];stars=d.slice(1);prep()});
}
function hy(s,y){return s.y[y]||0}
function prep(){
  var ys=Object.keys(meta.years||{}).map(Number);lastY=ys.length?Math.max.apply(null,ys):new Date().getFullYear();
  var L=[];for(var y=lastY-18;y<=lastY;y++)L.push(''+y);
  byRank=stars.slice().sort(function(a,b){return b.h-a.h});
  byRank.forEach(function(s,i){s._rank=i+1;s._key=plain(s.n);s._a=0;s._t=0;
    var n=0;L.forEach(function(y){if(hy(s,y)>=1)n++});s._yrs=n;s._back=n>=5;s._faith=n>=15;
    s._sz=null;if(s.sz&&s.sz.length){var m=s.sz[0];s.sz.forEach(function(z){if(z[1]<m[1])m=z});s._sz=m;if(m[1]<s.f)nSz++}
    var last=0;for(var k in s.y)if(s.y[k]>=1&&+k>last)last=+k;s._last=last});
  /* one thread to follow: a song caught with Shazam, played only years later */
  var cand=stars.filter(function(s){return s._sz&&s._sz[1]<s.f});
  hero=cand.filter(function(s){return s.n==='C. Tangana'})[0]||cand.sort(function(a,b){return (b.f-b._sz[1])-(a.f-a._sz[1])||b.p-a.p})[0]||null;
  notes=[];
  /* 1 gone quiet */
  var q=byRank.filter(function(s){return s._last&&s._last<=lastY-5&&s._yrs>=3})[0];
  if(q){var first=Math.min.apply(null,Object.keys(q.y).filter(function(k){return q.y[k]>=1}).map(Number));
    notes.push({s:q,m:[[q.n],': '+nf(q.h)+' hours between '+first+' and '+q._last+'. Nothing since.'],
      b:function(){return ['One of your '+W.who+' had '+W.what+' with you from '+first+' to '+q._last+'. Nothing since. Shall I draft a short hello?']},
      db:'whether it goes out, and what it says.'})}
  /* 2 new and already big */
  var nw=byRank.filter(function(s){return s.f>=lastY-1})[0];
  if(nw)notes.push({s:nw,m:[[nw.n],' arrived in '+nw.f+': '+nf(nw.h)+' hours already, more than any other newcomer.'],
    b:function(){return ['Someone who arrived in '+nw.f+' is already the biggest of your new '+W.who+'. Shall I put a thank-you on your list?']},
      db:'what the thank-you is.'});
  /* 3 back after quiet years */
  var bk=null;stars.forEach(function(s){for(var y=lastY;y>=lastY-8;y--){var v=hy(s,''+y);if(v<10)continue;var gap=0;for(var g=y-1;g>=y-12&&hy(s,''+g)<.5;g--)gap++;
    var before=0;for(var p in s.y)if(+p<y-gap)before+=s.y[p];if(gap>=3&&before>=3&&(!bk||v>bk.v))bk={s:s,y:y,v:v,gap:gap}}});
  if(bk)notes.push({s:bk.s,m:[[bk.s.n],' is back: '+nf(bk.v)+' hours in '+bk.y+', after '+bk.gap+' quiet years.'],
    b:function(){return ['One of the '+W.who+' you had lost is back after '+bk.gap+' quiet years. Want their history in front of you before you reply?']},
      db:'what you say to them.'});
  /* 4 the slow one */
  if(hero)notes.push({s:hero,m:[[hero.n],': Shazammed in '+hero._sz[1]+', first played in '+hero.f+'.'],
    b:function(){return ['An enquiry from '+hero._sz[1]+' turned into '+W.what+' in '+hero.f+'. Shall I list the other old enquiries that never got a second message?']},
      db:'which ones are worth a second try.'});
  /* 5 one name taking a big share of a year */
  var sh=null;stars.forEach(function(s){for(var y in s.y){var t=meta.years[y];if(+y<lastY-18||!t||t<200)continue;var r=s.y[y]/t;if(!sh||r>sh.r)sh={s:s,y:y,r:r}}});
  if(sh){var pc=Math.round(sh.r*100);notes.push({s:sh.s,m:['In '+sh.y+', ',[sh.s.n],' alone took '+pc+'% of everything I listened to.'],
    b:function(){return ['In '+sh.y+', one of your '+W.who+' was '+pc+'% of all your '+W.what+'. Shall I tell you whenever anyone passes '+(pc+1)+'%?']},
      db:'where the line sits.'})}
  /* dust: everyone who passed through once and never became a star */
  var seed=7;function rnd(){seed=(seed*16807)%2147483647;return seed/2147483647}
  var n=Math.min(2200,Math.max(0,(meta.artists||0)-stars.length));dust=[];
  for(var i=0;i<n;i++){var a=rnd()*6.283,r=Math.sqrt(rnd());dust.push([Math.cos(a)*r,Math.sin(a)*r,.25+rnd()*.5])}
}
function cnt(k){var n=0;stars.forEach(function(s){if(s[k])n++});return n}
function find(q){q=plain(q);if(!q)return null;var i,s;
  for(i=0;i<byRank.length;i++)if(byRank[i]._key===q)return byRank[i];
  for(i=0;i<byRank.length;i++)if(byRank[i]._key.indexOf(q)===0)return byRank[i];
  if(q.length>=4)for(i=0;i<byRank.length;i++)if(byRank[i]._key.indexOf(q)>=0)return byRank[i];
  if(q.length>=5)for(i=0;i<byRank.length;i++){s=byRank[i]._key;if(Math.abs(s.length-q.length)<=2&&lev(s,q)<=2)return byRank[i]}
  return null}
function lev(a,b){var p=[],i,j;for(j=0;j<=b.length;j++)p[j]=j;
  for(i=1;i<=a.length;i++){var c=[i];for(j=1;j<=b.length;j++)c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a.charAt(i-1)===b.charAt(j-1)?0:1));p=c}return p[b.length]}

/* ---------- the sky behind the path ---------- */
var view={ring:[],names:[],dust:0,dustA:0};
function aim(){
  var ring=[],names=[],f=function(){return true},d=0;
  if(at===0){if(asked&&asked.s){ring=[asked.s];names=[asked.s]}}
  else if(at===1||at===2){var k=at===2?3:fstep;
    if(at===1){d=k===0?1:0;f=k<=1?f:k===2?function(s){return s._back}:function(s){return s._faith};if(k===3)names=stars.filter(f);if(hero&&k<3){ring=[hero];names=[hero]}}
    else if(hero){ring=[hero];names=[hero]}}
  else if(at===3){var n=notes[noteAt];if(n){ring=[n.s];names=[n.s];f=function(s){return s===n.s}}}
  stars.forEach(function(s){s._t=f(s)?1:(at===3?.16:.07)});
  view.ring=ring;view.names=names;view.dust=d;
  if(still){stars.forEach(function(s){s._a=s._t});view.dustA=d;draw()}else if(!raf)raf=requestAnimationFrame(step);
}
function step(){raf=0;var more=false;
  stars.forEach(function(s){var dlt=s._t-s._a;if(Math.abs(dlt)>.01){s._a+=dlt*.14;more=true}else s._a=s._t});
  var dd=view.dust-view.dustA;if(Math.abs(dd)>.01){view.dustA+=dd*.14;more=true}else view.dustA=view.dust;
  draw();if(more&&box)raf=requestAnimationFrame(step)}
function fit(){if(!cv)return;var r=cv.getBoundingClientRect(),dp=Math.min(2,window.devicePixelRatio||1);cv.width=Math.round(r.width*dp);cv.height=Math.round(r.height*dp);cx.setTransform(dp,0,0,dp,0,0);draw()}
function draw(){
  if(!cx||!stars.length)return;var r=cv.getBoundingClientRect(),Wd=r.width,H=r.height;cx.clearRect(0,0,Wd,H);
  var x0=small()?16:Math.min(560,Wd*.46),x1=Wd-(small()?16:48),y0=small()?12:72,y1=H-(small()?12:72);
  var mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;stars.forEach(function(s){mnx=Math.min(mnx,s.x);mxx=Math.max(mxx,s.x);mny=Math.min(mny,s.yy);mxy=Math.max(mxy,s.yy)});
  var sc=Math.min((x1-x0)/(mxx-mnx||1),(y1-y0)/(mxy-mny||1)),ox=(x0+x1)/2-(mnx+mxx)/2*sc,oy=(y0+y1)/2-(mny+mxy)/2*sc;
  function P(s){return [ox+s.x*sc,oy+s.yy*sc,Math.max(1.3,s.r*sc*1.5)]}
  if(view.dustA>.01){cx.fillStyle='rgba(191,227,214,1)';var rx=(x1-x0)/2,ry=(y1-y0)/2,mx=(x0+x1)/2,my=(y0+y1)/2;
    dust.forEach(function(d){cx.globalAlpha=view.dustA*d[2]*.5;cx.fillRect(mx+d[0]*rx,my+d[1]*ry,1.4,1.4)});cx.globalAlpha=1}
  stars.forEach(function(s){var p=P(s);cx.globalAlpha=Math.max(0,Math.min(1,s._a));cx.fillStyle=s.c&&s.c[0]?'#'+s.c[0]:'rgb('+(GC[s.g]||'191,227,214')+')';
    cx.beginPath();cx.arc(p[0],p[1],p[2],0,6.2832);cx.fill()});
  cx.globalAlpha=1;
  view.ring.forEach(function(s){var p=P(s);cx.strokeStyle='#F0A24A';cx.lineWidth=2;cx.beginPath();cx.arc(p[0],p[1],p[2]+6,0,6.2832);cx.stroke()});
  cx.font='600 12px "Source Sans 3",system-ui,sans-serif';cx.textBaseline='middle';cx.lineJoin='round';
  var used=[];
  view.names.forEach(function(s){var p=P(s),tx=biz&&at>=2?'No. '+s._rank:s.n,w=cx.measureText(tx).width,lx=p[0]+p[2]+10;if(lx+w>Wd-8)lx=p[0]-p[2]-10-w;
    for(var u=0;u<used.length;u++)if(lx<used[u][0]+used[u][2]+6&&lx+w+6>used[u][0]&&Math.abs(p[1]-used[u][1])<14)return;used.push([lx,p[1],w]);
    cx.strokeStyle='rgba(0,82,82,.9)';cx.lineWidth=4;cx.strokeText(tx,lx,p[1]);cx.fillStyle='#F6F1E7';cx.fillText(tx,lx,p[1])});
}

/* ---------- a song, on computers only ---------- */
function hush(){if(audio){audio.pause();audio=null}if(playing){playing.textContent=playing._label;playing=null}}
function song(b,artist,track){
  var same=playing===b;hush();if(same)return;
  playing=b;b.textContent='Finding the song…';
  fetch('https://itunes.apple.com/search?media=music&entity=song&limit=5&term='+encodeURIComponent(artist+' '+track))
    .then(function(r){return r.json()}).then(function(j){var hit=(j.results||[]).filter(function(x){return x.previewUrl})[0];if(!hit||playing!==b)throw 0;
      audio=new Audio(hit.previewUrl);audio.addEventListener('ended',hush);return audio.play().then(function(){b.textContent='Stop the song'})})
    .catch(function(){if(playing===b){b.textContent='No preview for this one';playing=null;audio=null}});
}
function playBtn(s,track){var t=track||(s.tr&&s.tr[0]&&s.tr[0][0]);if(!t)return null;var b=btn('pt-play','Play 30 seconds',function(){song(b,s.n,t)});b._label='Play 30 seconds';return b}

/* ---------- the stops ---------- */
function rows(){
  var n=[meta.artists,stars.length,cnt('_back'),cnt('_faith')];
  var t=biz?[['showed up once','Everyone who ever asked, looked or tried.'],['became '+W.who,'They came back often enough to count.'],
      ['came back','They show up in your '+W.what+' in five or more different years.'],['never left','In your '+W.what+' in at least 15 of the last 19 years.']]
    :[['artists played','At least one song, at least once.'],['stayed','Played again and again, over months. These are the stars.'],
      ['came back','An hour or more in five different years.'],['never left','An hour or more in at least 15 of the last 19 years.']];
  return t.map(function(x,i){return {n:n[i],t:x[0],d:x[1],of:i?Math.round(n[i-1]/Math.max(1,n[i])):0}});
}
function funnel(pick){
  var ol=el('ol','pt-rows'),R=rows(),top=Math.log(R[0].n+1);
  R.forEach(function(r,i){var li=el('li'),b=el(pick?'button':'div','pt-row'+(pick&&i===fstep?' on':''));
    if(pick){b.type='button';b.setAttribute('aria-pressed',i===fstep?'true':'false');b.addEventListener('click',function(){fstep=i;show()})}
    var line=el('span','pt-th');line.style.width=Math.max(6,Math.round(Math.log(r.n+1)/top*100))+'%';line.appendChild(el('i'));
    var head=el('span','pt-rh');rich(head,[nf(r.n)],' '+r.t);if(r.of>1)head.appendChild(el('em',null,'1 in '+nf(r.of)));
    b.appendChild(head);b.appendChild(line);if(!pick||i===fstep)b.appendChild(el('span','pt-rd',r.d));li.appendChild(b);ol.appendChild(li)});
  return ol;
}
function thread(){
  if(!hero)return null;var d=el('div','pt-card'),gap=hero.f-hero._sz[1];
  d.appendChild(el('p','pt-k',biz?'One thread, start to end':'One song, start to end'));
  if(biz)rich(d.appendChild(el('p')),['An enquiry in '+hero._sz[1]+'.'],' Nothing for '+(gap===1?'a year':gap+' years')+'. Then '+nf(hero.p)+' '+W.what+'. Could you find this one in your own records?');
  else{rich(d.appendChild(el('p')),[hero.n+'.'],' Heard somewhere and Shazammed in '+hero._sz[1]+' (“'+hero._sz[0]+'”). First played in '+hero.f+'. '+nf(hero.p)+' plays since.');
    var pb=playBtn(hero,hero._sz[0]);if(pb)d.appendChild(pb)}
  if(nSz>1)d.appendChild(el('p','pt-s',biz?nf(nSz)+' of your '+W.who+' were an enquiry first, sometimes years before anything else happened.':nf(nSz)+' of the stars were a Shazam before I ever played them.'));
  return d;
}
function words(){
  var d=el('div','pt-say'),p=el('p','pt-sent'),sel=el('select');sel.setAttribute('aria-label','What you run');
  KINDS.forEach(function(k){var o=el('option',null,k[1]);o.value=k[0];if(k[0]===W.kind)o.selected=true;sel.appendChild(o)});
  p.appendChild(document.createTextNode('I run '));p.appendChild(sel);
  if(W.kind==='own'){var a=el('input'),b=el('input');a.value=W.what;b.value=W.who;a.maxLength=b.maxLength=20;a.placeholder='bookings';b.placeholder='guests';
    a.setAttribute('aria-label','What you count, in the plural');b.setAttribute('aria-label','Who they come from, in the plural');
    p.appendChild(document.createTextNode(' and I count '));p.appendChild(a);p.appendChild(document.createTextNode(' from my '));p.appendChild(b);p.appendChild(document.createTextNode('.'));
    var go=function(){var x=clean(a.value),y=clean(b.value);if(x&&y){W={kind:'own',who:y,what:x};show();}};
    a.addEventListener('change',go);b.addEventListener('change',go);
    [a,b].forEach(function(i){i.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();go()}e.stopPropagation()})});
  }else rich(p,' and I count ',[W.what],' from my ',[W.who],'.');
  sel.addEventListener('change',function(){if(!setKind(sel.value))W={kind:'own',who:W.who,what:W.what};show();var s=box.querySelector('.pt-sent '+(W.kind==='own'?'input':'select'));if(s)s.focus()});
  d.appendChild(p);
  var c=btn('pt-ghost','Copy a link with these words',function(){var done=function(){c.textContent='Link copied'};
    if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(link()).then(done,function(){c.textContent=link()});else c.textContent=link()});
  d.appendChild(c);return d;
}
function note(n,i){
  var b=btn('pt-note'+(i===noteAt?' on':''),null,function(){noteAt=i;show()});b.setAttribute('aria-pressed',i===noteAt?'true':'false');
  var p=el('span','pt-nt');p.appendChild(el('i'));rich.apply(null,[p].concat(biz?n.b():n.m));b.appendChild(p);
  if(i===noteAt){if(biz)rich(b.appendChild(el('span','pt-nd')),['You still decide: '],n.db);b.appendChild(el('span','pt-sig','pleko ⚡ Alex’s assistant'))}
  return b;
}
var BUILD=[
  function(b){
    b.appendChild(el('p','pt-k','A guided path, about two minutes'));
    var h=el('h2');rich(h,'First the music. ');h.appendChild(el('em',null,'Then your business'));rich(h,'.');b.appendChild(h);
    b.appendChild(el('p',null,'This sky is 30 years of my own listening. It is also a good way to show what I do with data that is nobody’s secret. One question before we start.'));
    var f=el('form','pt-ask'),lab=el('label',null,'Which artist did you first fall for?'),i=el('input');i.id='pt-q';lab.htmlFor='pt-q';i.autocomplete='off';i.maxLength=40;i.placeholder='An artist or a band';
    if(asked)i.value=asked.q;f.appendChild(lab);var line=el('div');line.appendChild(i);var go=el('button','pt-go','Look');go.type='submit';line.appendChild(go);f.appendChild(line);
    i.addEventListener('keydown',function(e){e.stopPropagation()});
    f.addEventListener('submit',function(e){e.preventDefault();var q=i.value.trim();if(!q)return;asked={q:q,s:find(q)};show();var r=box.querySelector('.pt-res');if(r)r.focus()});
    b.appendChild(f);
    if(asked){var r=el('p','pt-res');r.tabIndex=-1;r.setAttribute('role','status');
      if(asked.s)rich(r,[asked.s.n],' is here: '+nf(asked.s.h)+' hours since '+asked.s.f+', number '+asked.s._rank+' of '+nf(stars.length)+'. So we share one.');
      else rich(r,[asked.q],' is not one of my '+nf(stars.length)+' stars. Most artists never are, and that is the next stop.');
      b.appendChild(r)}
  },
  function(b){
    b.appendChild(el('p','pt-k','From stranger to favourite'));
    b.appendChild(el('h2',null,'Most of what I hear never stays.'));
    b.appendChild(el('p',null,'Tap each line and watch the sky thin out.'));
    b.appendChild(funnel(true));var t=thread();if(t)b.appendChild(t);
  },
  function(b){
    b.appendChild(el('p','pt-k',biz?'The same sky, as a business':'Now pull the lever'));
    b.appendChild(el('h2',null,biz?'Nothing moved. Only the words did.':'What if these were not artists?'));
    b.appendChild(el('p',null,biz?'Every number is the one you just saw. It is how a business asks the same question: where do people drop out?':'Pull the lever above. No star moves and no number changes.'));
    b.appendChild(funnel(false));
    if(pulled){b.appendChild(el('p','pt-k','In your words'));b.appendChild(words());var t=thread();if(t)b.appendChild(t)}
  },
  function(b){
    b.appendChild(el('p','pt-k',biz?'What it would tell you':'What an assistant would have told me'));
    b.appendChild(el('h2',null,biz?'Then the data comes to you.':'The sky can tap you on the shoulder.'));
    b.appendChild(el('p',null,biz?'A chart waits for you to look. These arrive by themselves, with the next step ready.':'Five notes it could have sent me over the years. Tap one to see its star.'));
    var d=el('div','pt-notes');notes.forEach(function(n,i){d.appendChild(note(n,i))});b.appendChild(d);
    var cur=notes[noteAt];if(cur&&!biz){var pb=playBtn(cur.s);if(pb)b.appendChild(pb)}
    b.appendChild(el('p','pt-s',biz?'The numbers are real and still my music. The suggested steps are examples of what I set up.':'Pull the lever to read the same five as a business.'));
  },
  function(b){
    b.appendChild(el('p','pt-k','The last stop'));
    var h=el('h2');rich(h,'This is 30 years of my music. It could be ');h.appendChild(el('em',null,'five years of your '+W.what));rich(h,'.');b.appendChild(h);
    b.appendChild(el('p',null,'I am Alex, and pleko is how I work. First I simplify, then I automate: the reminder, the draft, the step nobody should have to do by hand. You keep the decisions.'));
    var a=el('a','pt-go','Take the 2-minute test');a.href='/en/needs-check/?lite=1';a.setAttribute('data-needs-check','');
    var row=el('div','pt-end');row.appendChild(a);row.appendChild(btn('pt-ghost','Back to the sky',close));b.appendChild(row);
    b.appendChild(el('p','pt-s','Two minutes, a few questions about what you keep doing by hand.'));
  }];

function show(){
  if(!box)return;hush();
  var body=box.querySelector('.pt-body');body.textContent='';BUILD[at](body);
  box.className='pt on pt-'+at+(biz?' pt-biz':'');
  var lv=box.querySelector('.pt-lever');lv.hidden=at<2;lv.classList.toggle('call',at===2&&!pulled);
  var sw=lv.querySelector('button');sw.setAttribute('aria-checked',biz?'true':'false');
  lv.querySelector('.pt-lt').textContent=biz?'Business. Same numbers, still my music.':'Music';
  var nav=box.querySelector('.pt-nav'),bk=nav.querySelector('.pt-bk'),nx=nav.querySelector('.pt-nx');bk.disabled=at===0;nx.hidden=at===STOPS-1;
  nx.textContent=at===0?(asked?'Start':'Skip the question'):'Next';
  nav.querySelector('.pt-at').textContent=(at+1)+' of '+STOPS;
  aim();
}
function go(i){at=Math.max(0,Math.min(STOPS-1,i));if(at<2)biz=false;show();var p=box.querySelector('.pt-panel');if(p)p.scrollTop=0;if(small())box.scrollTop=0}
function flip(){biz=!biz;pulled=true;show()}
function key(e){if(!box)return;if(e.key==='Escape')close();else if(e.key==='ArrowRight')go(at+1);else if(e.key==='ArrowLeft')go(at-1)}
function close(){if(!box)return;hush();if(raf){cancelAnimationFrame(raf);raf=0}document.removeEventListener('keydown',key);window.removeEventListener('resize',fit);
  box.parentNode.removeChild(box);box=null;cv=cx=null;document.body.classList.remove('pt-open');var b=document.getElementById('alt-pitch');if(b)b.focus()}
function open(){
  if(box)return;
  box=el('section','pt');box.id='pt';box.setAttribute('role','dialog');box.setAttribute('aria-modal','true');box.setAttribute('aria-label','A guided path from my music to your business');
  cv=el('canvas','pt-c');cv.setAttribute('aria-hidden','true');cx=cv.getContext('2d');box.appendChild(cv);
  var x=btn('pt-x','×',close);x.setAttribute('aria-label','Close and go back to the sky');box.appendChild(x);
  var panel=el('div','pt-panel'),lv=el('div','pt-lever');lv.hidden=true;
  var sw=btn('pt-sw',null,flip);sw.setAttribute('role','switch');sw.setAttribute('aria-label','Read it as a business');sw.appendChild(el('span','pt-lamp'));sw.appendChild(el('span','pt-slot')).appendChild(el('span','pt-knob'));
  lv.appendChild(sw);var lt=el('span','pt-lt');lt.setAttribute('aria-live','polite');lv.appendChild(lt);panel.appendChild(lv);
  panel.appendChild(el('div','pt-body',null));
  var nav=el('nav','pt-nav');nav.setAttribute('aria-label','Stops');nav.appendChild(btn('pt-ghost pt-bk','Back',function(){go(at-1)}));nav.appendChild(el('span','pt-at'));nav.appendChild(btn('pt-go pt-nx','Next',function(){go(at+1)}));
  panel.appendChild(nav);box.appendChild(panel);document.body.appendChild(box);document.body.classList.add('pt-open');
  box.querySelector('.pt-body').appendChild(el('p',null,'One moment, counting the stars.'));
  document.addEventListener('keydown',key);window.addEventListener('resize',fit);
  load().then(function(){if(!box)return;fit();stars.forEach(function(s){s._a=0});show();x.focus()})
    .catch(function(){if(box)box.querySelector('.pt-body').textContent='The numbers did not load. Close this and try again.'});
  requestAnimationFrame(function(){if(box)box.classList.add('on')});
}

/* ---------- the way in ---------- */
function way(){
  var acts=document.querySelector('.head .acts')||document.querySelector('.acts');if(!acts||document.getElementById('alt-pitch'))return;
  var b=btn('pill alt-new','From music to your business',open);b.id='alt-pitch';
  var after=document.getElementById('alt-b3');if(after&&after.parentNode===acts)acts.insertBefore(b,after.nextSibling);else acts.insertBefore(b,acts.firstChild);
}
way();setTimeout(way,1500);
if(Q.get('pitch')==='1')open();
})();
