/* Second version of the music sky (29 Dec 2026). Runs on top of /lab/graphics/music-sky/ without changing it.
   Adds: a shorter first screen, three new views (two years side by side, the faithful and the flings,
   how much of each year was new), "Three things I learned", and the business reading (same data, business words).
   All wording is an English draft for Alex's OK. */
(function(){
'use strict';
var SRC='/lab/graphics/music-sky/',ME='/lab/graphics/music-sky-2/';
var NS='http://www.w3.org/2000/svg';
var GC={a:'245,96,122',e:'91,141,239',p:'255,157,196',d:'255,200,61',h:'255,107,44',t:'142,124,255',s:'217,70,59',r:'111,214,255',f:'168,214,92',m:'216,230,242',j:'201,138,62',l:'46,230,168'};
var $=function(id){return document.getElementById(id)};
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e}
function sv(t,a,x){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);if(x!=null)e.textContent=x;return e}
function nf(n){return Math.round(n).toLocaleString('en-GB')}
function cut(s,n){return s.length>n?s.slice(0,n-1).trim()+'…':s}
function col(s){return s.c&&s.c[0]?'#'+s.c[0]:(GC[s.g]?'rgb('+GC[s.g]+')':'#BFE3D6')}
function hrs(s,y){return s.y[y]||0}

var biz=new URLSearchParams(location.search).get('biz')==='1',meta=null,stars=[],YR=[],open=null,tourAt=-1,cmpA=2025,cmpB=2026,yrUsed=false,jarAt=null;
for(var y0=2008;y0<=2026;y0++)YR.push(''+y0);
/* one word list, two readings */
function t(m,b){return biz?b:m}
function who(n){return n===1?t('artist','customer'):t('artists','customers')}
function amount(h){return biz?nf(h):nf(h)+' h'}

/* The page is written into this address from the first version's folder, so its short links need a hand. */
document.addEventListener('click',function(e){var a=e.target&&e.target.closest?e.target.closest('a'):null;if(!a)return;var h=a.getAttribute('href');
  if(h==='#')e.preventDefault();else if(h&&h.charAt(0)==='?')a.setAttribute('href',location.pathname+h)},true);

/* ---------- first screen ---------- */
var acts=document.querySelector('.acts'),made={};
function pill(id,text,fn,toggle){var b=el('button','pill',text);b.id=id;if(toggle)b.setAttribute('aria-pressed','false');b.addEventListener('click',fn);made[id]=b;return b}
function firstScreen(){
  if(!acts)return;
  var story=el('a','pill','The story behind it');story.id='alt-story';story.href=ME+'how/';
  var list=[pill('alt-b3','Three things I learned',function(){tour(0)}),
    pill('alt-bbiz','Read it as a business',function(){setBiz(!biz)},true),
    $('bask'),
    pill('alt-bcmp','Two years, side by side',function(){sheet('cmp',compare)}),
    pill('alt-bfaith','The faithful and the flings',function(){sheet('faith',faithful)}),
    pill('alt-bnew','How much was new',function(){sheet('new',jars)}),
    story];
  var first=acts.firstChild;list.forEach(function(b){if(b)acts.insertBefore(b,first)});
  made['alt-b3'].classList.add('alt-new');
  var st=$('stats');if(st){var as=el('p','stats');as.id='alt-stats';st.parentNode.insertBefore(as,st.nextSibling);
    var br=el('p','alt-bridge');br.id='alt-bridge';as.parentNode.insertBefore(br,as.nextSibling)}
  var strip=el('div','alt-strip');strip.id='alt-strip';strip.setAttribute('role','status');
  var sp=el('span');sp.appendChild(el('i'));sp.appendChild(el('b',null,'Business reading is on. '));sp.appendChild(document.createTextNode('Artist = customer, genre = product line, hours = revenue. The numbers are still my music.'));
  var b1=el('button',null,'See the translation');b1.addEventListener('click',function(){sheet('swap',swap)});
  var b2=el('button',null,'Back to music');b2.addEventListener('click',function(){setBiz(false)});
  strip.appendChild(sp);strip.appendChild(b1);strip.appendChild(b2);document.body.appendChild(strip);
}
/* the words that change with the reading: [id or selector, music, business] */
var WORDS=[['#blost','Lost loves','Customers who went quiet'],['#bsz','Shazammed','Enquiries that came back'],['#blive','Seen live','Met in person'],
  ['#bask','Ask my music','Ask the data'],['#byears','Through the years','Year by year'],['#bmatch','Find your star','Find a customer'],
  ['#alt-bfaith','The faithful and the flings','The loyal and the one-offs'],['#alt-bnew','How much was new','How much was new business'],
  ['.foot','A star is an artist, sized by hours played. The outer ring is not sorted into genres yet. Built with pleko.','A star is a customer, sized by what they brought in. The outer ring is not sorted into product lines yet. Built with pleko.']];
var keep={};
function setBiz(on){
  biz=!!on;document.body.classList.toggle('biz',biz);
  if(made['alt-bbiz']){made['alt-bbiz'].setAttribute('aria-pressed',biz?'true':'false');made['alt-bbiz'].textContent=biz?'Read it as music':'Read it as a business'}
  WORDS.forEach(function(w){var e=document.querySelector(w[0]);if(!e)return;if(keep[w[0]]==null)keep[w[0]]=e.textContent;e.textContent=biz?w[2]:keep[w[0]]});
  var lab=document.querySelector('.head .label');
  if(lab){if(keep.lab==null)keep.lab=lab.lastChild?lab.lastChild.textContent:'';if(lab.lastChild&&lab.lastChild.nodeType===3)lab.lastChild.textContent=biz?'The same data, read as a business':keep.lab}
  var h1=document.querySelector('.head h1');
  if(h1){if(!keep.h1)keep.h1=h1.cloneNode(true);h1.textContent='';
    if(biz){h1.appendChild(document.createTextNode('Every customer who keeps coming back, '));h1.appendChild(el('em',null,'as one map'));h1.appendChild(document.createTextNode('.'))}
    else Array.prototype.slice.call(keep.h1.cloneNode(true).childNodes).forEach(function(n){h1.appendChild(n)})}
  var as=$('alt-stats');if(as&&meta){as.textContent='';[[nf(meta.artists),' customers · '],[nf(meta.plays),' orders · '],[nf(stars.length),' with a name here']].forEach(function(p){as.appendChild(el('b',null,p[0]));as.appendChild(document.createTextNode(p[1]))})}
  var br=$('alt-bridge');if(br)br.textContent=biz?'Underneath it is still 30 years of my music. Yours would be your orders.':'This is 30 years of my music. It could be five years of your orders.';
  redraw();if(tourAt>=0)tour(tourAt);
  dispatchEvent(new Event('sky-words'));
}

/* ---------- a sheet: one view, full screen ---------- */
function closeSheet(){var s=$('alt-sheet');if(s)s.parentNode.removeChild(s);open=null}
function sheet(id,build){
  closeSheet();closeTour();var s=el('section','alt-sheet');s.id='alt-sheet';s.setAttribute('role','dialog');s.setAttribute('aria-modal','true');
  var x=el('button','alt-x','×');x.setAttribute('aria-label','Close and go back to the sky');x.addEventListener('click',closeSheet);
  var inner=el('div','alt-in');s.appendChild(x);s.appendChild(inner);document.body.appendChild(s);open={id:id,build:build,inner:inner,s:s};
  draw();requestAnimationFrame(function(){s.classList.add('on')});x.focus();
}
function draw(){if(!open)return;open.inner.textContent='';if(!stars.length){open.inner.appendChild(el('p','alt-intro','Loading the music…'));return}open.build(open.inner)}
function redraw(){if(open){var top=open.s.scrollTop;draw();open.s.scrollTop=top}}
addEventListener('keydown',function(e){if(e.key==='Escape'){if(open)closeSheet();else closeTour()}});
var rz=null;addEventListener('resize',function(){clearTimeout(rz);rz=setTimeout(redraw,200)});
function head(box,label,title,intro,twin){
  var l=el('p','alt-label');l.appendChild(el('i'));l.appendChild(document.createTextNode(label));box.appendChild(l);
  var h=el('h2',null,title);box.appendChild(h);open.s.setAttribute('aria-label',title);
  box.appendChild(el('p','alt-intro',intro));
  var p=el('p','alt-twin');p.appendChild(el('b',null,biz?'In the music: ':'In a business: '));p.appendChild(document.createTextNode(twin));box.appendChild(p);
}
function width(box){return Math.max(300,Math.min(992,box.clientWidth))}

/* ---------- view 1: two years, side by side ---------- */
function compare(box){
  var A=''+cmpA,B=''+cmpB;
  /* What is compared (Alex, 29 Dec 2026: "that needs to be clarified or decided"): the 15 most played artists of each year, nothing else. */
  head(box,t('Compare','Compare'),'Two years, side by side.',
    t('My 15 most played artists of each year, biggest at the top. A thread that crosses is an artist on both lists. For the rest, the middle says how much I played them in the other year.',
      'The 15 biggest customers of each year, biggest at the top. A thread that crosses is a customer on both lists. For the rest, the middle says what they brought in in the other year.'),
    t('this is last year against this year. Which big customers stayed, which slipped away without saying anything, and who took their place.','these are artists, and the amounts are hours played.'));
  function best(y){return stars.filter(function(s){return hrs(s,y)>=.5}).sort(function(a,b){return hrs(b,y)-hrs(a,y)}).slice(0,15)}
  function names(L){return L.length<2?L.join(''):L.slice(0,-1).join(', ')+' and '+L[L.length-1]}
  var left=best(A),right=best(B),both=left.filter(function(s){return right.indexOf(s)>=0}),off=left.filter(function(s){return right.indexOf(s)<0}),still2=off.filter(function(s){return hrs(s,B)>=.5}).length;
  box.appendChild(el('p','alt-sum',(both.length?both.length+' of my '+left.length+' '+t('most played artists','biggest customers')+' of '+A+' made the list again in '+B+': '+names(both.map(function(s){return s.n}))+'.':'None of my '+left.length+' '+t('most played artists','biggest customers')+' of '+A+' made the list again in '+B+'.')+
    (!off.length?'':still2===off.length?(both.length?' The other '+off.length+' were still around, lower down.':' All of them were still around, lower down.'):!still2?(both.length?' The other '+off.length+' had gone.':' All of them had gone.'):' '+(both.length?'Of the other '+off.length+', ':'Of those '+off.length+', ')+still2+(still2===1?' was':' were')+' still around and '+(off.length-still2)+' had gone.')));
  var w=width(box),ph=w<620,rowH=30,top=4,nameW=ph?Math.round(w*.35):290,xL=nameW,xR=w-nameW,mx=(xL+xR)/2,fs=ph?12:14,mc=ph?13:30,rows=Math.max(left.length,right.length),H=top+rows*rowH+8;
  var g=sv('svg',{viewBox:'0 0 '+w+' '+H,width:w,height:H,'class':'alt-cmp',role:'img','aria-label':'My most played artists of '+A+' on the left and of '+B+' on the right, with threads between the ones on both lists'});
  /* the two years stand right above their own side and are the drop-downs (Alex, 29 Dec 2026). The arrow glows until one has been used. */
  function drop(id,v,other,set,lab,css){var d=el('label','alt-yr'+(yrUsed?'':' new')),s=el('select');d.id=id;d.setAttribute('style',css);s.setAttribute('aria-label',lab);
    YR.forEach(function(y){var o=el('option',null,y);o.value=y;o.selected=+y===v;o.disabled=+y===other;s.appendChild(o)});
    s.addEventListener('change',function(){yrUsed=true;set(+s.value);redraw();var n=document.querySelector('#'+id+' select');if(n)n.focus({preventScroll:true})});
    var a=sv('svg',{viewBox:'0 0 24 24','aria-hidden':'true'});a.appendChild(sv('path',{d:'M7 10l5 5 5-5'}));d.appendChild(el('span','cap',t('Most played in','Biggest in')));d.appendChild(s);d.appendChild(a);return d}
  var ys=el('div','alt-yrs');ys.appendChild(drop('alt-ya',cmpA,cmpB,function(v){cmpA=v},'First year, on the left','right:'+(w-xL)+'px'));ys.appendChild(drop('alt-yb',cmpB,cmpA,function(v){cmpB=v},'Second year, on the right','left:'+xR+'px'));box.appendChild(ys);
  function wd(h){return Math.max(1.5,Math.min(12,Math.sqrt(h)*1.2))}
  function yy(i){return top+i*rowH+rowH/2}
  function name(s,x,yv,end,k){var tx=sv('text',{x:x,y:yv+fs*.35,'font-size':fs,'text-anchor':end?'end':'start'});
    if(end){tx.appendChild(sv('tspan',{'class':'m','font-size':12},amount(hrs(s,k))+'  '));tx.appendChild(sv('tspan',null,cut(s.n,mc)))}
    else{tx.appendChild(sv('tspan',null,cut(s.n,mc)));tx.appendChild(sv('tspan',{'class':'m','font-size':12},'  '+amount(hrs(s,k))))}return tx}
  /* what became of an artist who is only on one of the lists */
  function fate(x,yv,s,k,end){var h=hrs(s,k),v=h>=.5?amount(h):h>0?(biz?'1':'under 1 h'):'nothing';if(ph)v=h>=.5?v:'0'+(biz?'':' h');else v+=' in '+k;return sv('text',{'class':'m fate',x:x,y:yv+4,'font-size':12,'text-anchor':end?'end':'start'},v)}
  var done={},fades=[],reach=ph?.2:.2;
  left.forEach(function(s,i){var a=yy(i),wa=wd(hrs(s,A)),j=right.indexOf(s),th=sv('g',{'class':'th'}),c=col(s);th.appendChild(sv('title',null,s.n));
    if(j>=0){var b=yy(j),wb=wd(hrs(s,B));done[s.n]=1;
      th.appendChild(sv('path',{d:'M'+xL+','+(a-wa/2)+' C'+mx+','+(a-wa/2)+' '+mx+','+(b-wb/2)+' '+xR+','+(b-wb/2)+' L'+xR+','+(b+wb/2)+' C'+mx+','+(b+wb/2)+' '+mx+','+(a+wa/2)+' '+xL+','+(a+wa/2)+'Z',fill:c,opacity:.85}));
      th.appendChild(name(s,xR+12,b,false,B));th.appendChild(sv('circle',{cx:xR,cy:b,r:3,fill:c}))}
    else{var xe=xL+(xR-xL)*reach;th.appendChild(sv('path',{d:'M'+xL+','+(a-wa/2)+' L'+xe+','+a+' L'+xL+','+(a+wa/2)+'Z',fill:c,opacity:.7}));fades.push(fate(xe+6,a,s,B,false))}
    th.appendChild(name(s,xL-12,a,true,A));th.appendChild(sv('circle',{cx:xL,cy:a,r:3,fill:c}));g.appendChild(th)});
  right.forEach(function(s,j){if(done[s.n])return;var b=yy(j),wb=wd(hrs(s,B)),xs=xR-(xR-xL)*reach,th=sv('g',{'class':'th'}),c=col(s);th.appendChild(sv('title',null,s.n));
    th.appendChild(sv('path',{d:'M'+xR+','+(b-wb/2)+' L'+xs+','+b+' L'+xR+','+(b+wb/2)+'Z',fill:c,opacity:.7}));fades.push(fate(xs-6,b,s,A,true));
    th.appendChild(name(s,xR+12,b,false,B));th.appendChild(sv('circle',{cx:xR,cy:b,r:3,fill:c}));g.appendChild(th)});
  fades.forEach(function(f){g.appendChild(f)});box.appendChild(g);
  box.appendChild(el('p','alt-small',t('A thicker thread means more hours that year.','A thicker thread means more business that year.')));
}

/* ---------- view 2: the faithful and the flings ---------- */
function loyal(){return stars.map(function(s){var n=0;YR.forEach(function(y){if(hrs(s,y)>=1)n++});return {s:s,n:n}}).sort(function(a,b){return b.n-a.n||b.s.h-a.s.h})}
function flings(){var o=[];stars.forEach(function(s){if(s.h<10)return;var pk=null,mxh=0;for(var k in s.y)if(s.y[k]>mxh){mxh=s.y[k];pk=k}if(pk&&pk!=='2007'&&pk!==YR[YR.length-1]&&mxh/s.h>=.8)o.push({s:s,y:pk,h:mxh})});return o.sort(function(a,b){return b.h-a.h})}
function faithful(box){
  var L=loyal(),F=flings(),n15=L.filter(function(o){return o.n>=15}).length;
  head(box,t('Who stays','Who stays'),t('The faithful and the flings.','The loyal and the one-offs.'),
    t(n15+' artists have had an hour or more of my time in at least 15 of the last '+YR.length+' years. '+F.length+' others had almost all of their hours in one single year.',
      n15+' customers have bought in at least 15 of the last '+YR.length+' years. '+F.length+' others did almost all of their business in one single year.'),
    t('these are the customers who order every year, and the ones who ordered a lot once. Both look the same in a yearly total.','these are artists I return to every year, and artists I played a lot once.'));
  var w=width(box),ph=w<620,LM=ph?104:190,RM=ph?8:84,rowH=ph?30:34,rows=L.slice(0,ph?8:10),step=(w-LM-RM)/(YR.length-1),fs=ph?12:14;
  function X(i){return LM+i*step}
  function ticks(g,yv){YR.forEach(function(y,i){if(ph&&i%3)return;g.appendChild(sv('text',{x:X(i),y:yv,'text-anchor':'middle','font-size':12,'class':'m'},"'"+y.slice(2)))})}
  box.appendChild(el('h3',null,t('The faithful','The loyal')));box.appendChild(el('p',null,t('One thread per artist. It swells in the years I played them most.','One thread per customer. It swells in their biggest years.')));
  var H=rows.length*rowH+28,g=sv('svg',{viewBox:'0 0 '+w+' '+H,width:w,height:H,role:'img','aria-label':t('The most faithful artists, year by year','The most loyal customers, year by year')});
  rows.forEach(function(o,r){var cy=r*rowH+rowH/2,up=[],dn=[];
    YR.forEach(function(y,i){var h=hrs(o.s,y),th=h<.2?.8:Math.min(rowH-8,2+Math.sqrt(h)*2.4);up.push([X(i),cy-th/2]);dn.push([X(i),cy+th/2])});
    function run(p){var d='';for(var i=1;i<p.length;i++){var a=p[i-1],b=p[i],m=(a[0]+b[0])/2;d+=' C'+m+','+a[1]+' '+m+','+b[1]+' '+b[0]+','+b[1]}return d}
    dn.reverse();g.appendChild(sv('path',{d:'M'+up[0][0]+','+up[0][1]+run(up)+' L'+dn[0][0]+','+dn[0][1]+run(dn)+'Z',fill:col(o.s),opacity:.9}));
    g.appendChild(sv('text',{x:LM-12,y:cy+fs*.35,'text-anchor':'end','font-size':fs},cut(o.s.n,ph?13:24)));
    if(!ph)g.appendChild(sv('text',{x:w-RM+12,y:cy+4,'font-size':12,'class':'m'},o.n+' of '+YR.length))});
  ticks(g,H-6);box.appendChild(g);
  box.appendChild(el('h3',null,t('The flings','The one-offs')));box.appendChild(el('p',null,t('One dot per artist, under the year it happened. A bigger dot means more hours. Point at a dot, or tap it, for the name.','One dot per customer, under the year it happened. A bigger dot means more business. Point at a dot, or tap it, for the name.')));
  var rs=Math.min(1,(step/2-1)/14.5),col2={},maxY=0,items=F.map(function(f){var i=YR.indexOf(f.y),r=Math.max(3,Math.sqrt(f.h)*1.5*rs),y1=col2[i]||22;col2[i]=y1+2*r+3;maxY=Math.max(maxY,col2[i]);return {f:f,x:X(i),y:y1+r,r:r}});
  var g2=sv('svg',{viewBox:'0 0 '+w+' '+(maxY+8),width:w,height:maxY+8,'class':'alt-fl',role:'img','aria-label':t('Artists played for one year only','Customers who bought in one year only')});ticks(g2,12);
  var cap=el('p','alt-cap');
  function say(f,c){cap.textContent='';cap.appendChild(el('b',null,f.s.n));cap.appendChild(document.createTextNode(' · '+f.y+' · '+t(nf(f.h)+' of '+nf(f.s.h)+' hours came in that one year','nearly all of their business came in that one year')));
    Array.prototype.forEach.call(g2.querySelectorAll('circle.on'),function(e){e.classList.remove('on')});if(c)c.classList.add('on')}
  items.forEach(function(it,i){var c=sv('circle',{cx:it.x,cy:it.y,r:it.r,fill:col(it.f.s),opacity:.92});c.appendChild(sv('title',null,it.f.s.n+', '+it.f.y));
    c.addEventListener('mouseenter',function(){say(it.f,c)});c.addEventListener('click',function(){say(it.f,c)});g2.appendChild(c);if(!i)say(it.f,c)});
  box.appendChild(g2);box.appendChild(cap);
  box.appendChild(el('p','alt-names',t('The biggest: ','The biggest: ')+F.slice(0,12).map(function(f){return f.s.n+' ('+f.y+')'}).join(', ')+'.'));
  box.appendChild(el('p','alt-small',t('Faithful means an hour or more in a year. A fling is ten hours or more in total, with at least four fifths of them in one year. The years before 2008 are left out here, and so are artists who only arrived in '+YR[YR.length-1]+'.',
    'Loyal means real business in a year. A one-off has at least four fifths of their business in one year. The years before 2008 are left out here.')));
}

/* ---------- view 3: how much of each year was new (jars of marbles) ---------- */
var UNIT=45;
function newness(){return YR.map(function(y){var tot=0,nw=0,names=[];stars.forEach(function(s){var h=hrs(s,y);if(!h)return;tot+=h;if(''+s.f===y){nw+=h;names.push(s)}});
  names.sort(function(a,b){return hrs(b,y)-hrs(a,y)});return {y:y,tot:tot,nw:nw,share:tot?nw/tot:0,names:names}})}
function jar(d){var n=Math.min(45,Math.max(d.tot?1:0,Math.round(d.tot/UNIT))),k=Math.min(n,Math.round(n*d.share)),g=sv('svg',{viewBox:'0 0 72 132','aria-hidden':'true'});
  g.appendChild(sv('path',{d:'M22 6H50V14Q50 20 58 22Q66 24 66 34V114Q66 126 54 126H18Q6 126 6 114V34Q6 24 14 22Q22 20 22 14Z',fill:'rgba(246,241,231,.06)',stroke:'rgba(246,241,231,.6)','stroke-width':1.5}));
  g.appendChild(sv('path',{d:'M20 6H52',stroke:'rgba(246,241,231,.8)','stroke-width':3,'stroke-linecap':'round'}));
  for(var i=0;i<n;i++){var r=Math.floor(i/5),c=i%5,isNew=i>=n-k,cx=14+c*11+(r%2?0:0),cy=118-r*10;
    g.appendChild(sv('circle',{cx:cx,cy:cy,r:4.6,fill:isNew?'#D9A21B':'rgba(191,227,214,.5)'}));if(isNew)g.appendChild(sv('circle',{cx:cx-1.4,cy:cy-1.4,r:1.2,fill:'#F3DFAC'}))}
  return g}
function jars(box){
  var D=newness(),best=D.filter(function(d){return d.tot>300}).sort(function(a,b){return b.share-a.share})[0],last=D[D.length-1];
  head(box,t('What is new','What is new'),t('How much of each year was new.','How much of each year was new business.'),
    t('A jar is a year. The honey marbles are the hours that went to artists I had only just found. In '+best.y+' that was '+Math.round(best.share*100)+' in every 100 hours. In '+last.y+' it was '+Math.round(last.share*100)+'.',
      'A jar is a year. The honey marbles are the business that came from customers who were new that year. In '+best.y+' that was '+Math.round(best.share*100)+' in every 100. In '+last.y+' it was '+Math.round(last.share*100)+'.'),
    t('this is new customers against returning ones. A full jar can hide that almost nobody new is coming in.','these are artists I heard for the first time that year.'));
  var wrap=el('div','alt-jars'),cap=el('p','alt-cap'),btns=[];
  function pick(d){jarAt=d.y;btns.forEach(function(b){b.setAttribute('aria-pressed',b.dataset.y===d.y?'true':'false')});cap.textContent='';cap.appendChild(el('b',null,d.y+': '));
    cap.appendChild(document.createTextNode(d.names.length?t('new that year: ','new that year: ')+d.names.slice(0,6).map(function(s){return s.n}).join(', ')+(d.names.length>6?' and '+(d.names.length-6)+' more.':'.'):t('nobody new with a name here.','nobody new with a name here.')))}
  D.forEach(function(d){var b=el('button','alt-jar');b.dataset.y=d.y;b.setAttribute('aria-pressed','false');b.setAttribute('aria-label',d.y+', '+(d.tot<150?'little data':Math.round(d.share*100)+' percent new'));
    b.appendChild(jar(d));b.appendChild(el('b',null,d.y));b.appendChild(el('span',null,d.tot<150?'little data':Math.round(d.share*100)+'% new'));b.addEventListener('click',function(){pick(d)});btns.push(b);wrap.appendChild(b)});
  box.appendChild(wrap);
  var key=el('div','alt-key'),k1=el('span'),k2=el('span'),i1=el('i'),i2=el('i');i1.style.background='#D9A21B';i2.style.background='rgba(191,227,214,.5)';
  k1.appendChild(i1);k1.appendChild(document.createTextNode(t('new that year','new that year')));k2.appendChild(i2);k2.appendChild(document.createTextNode(t('artists I already knew','customers I already had')));key.appendChild(k1);key.appendChild(k2);box.appendChild(key);
  box.appendChild(cap);pick(D.filter(function(d){return d.y===jarAt})[0]||best);
  box.appendChild(el('p','alt-small',t('One marble is about '+UNIT+' hours. Only artists with a name on the sky are counted, and an artist needs a few months of listening to get a name, so the newest arrivals in the last jar are undercounted. The thin jars of 2010 to 2012 are years with little data.',
    'One marble is about '+UNIT+' hours of my listening. Only named artists are counted, and a name takes a few months to earn, so the newest arrivals in the last jar are undercounted. The thin jars of 2010 to 2012 are years with little data.')));
}

/* ---------- the translation ---------- */
function swap(box){
  var l=el('p','alt-label');l.appendChild(el('i'));l.appendChild(document.createTextNode('The translation'));box.appendChild(l);
  box.appendChild(el('h2',null,'Now swap the words.'));open.s.setAttribute('aria-label','The translation');
  box.appendChild(el('p','alt-intro','Nothing on this page is invented business data. It is my music, read with business words, to show what the same work would tell you about your own numbers.'));
  var tb=el('ul','alt-swap');
  [['An artist','A customer'],['A genre','A product line, or a type of client'],['Hours played','Revenue'],['A play','An order'],['First listen','First order'],
   ['Lost loves','Customers who quietly stopped buying'],['The faithful and the flings','Loyal customers and one-off buyers'],['How much of a year was new','New customers against returning ones'],
   ['A song I asked my phone about, then played for years','An enquiry that became a customer'],['Ask my music','Ask your sales, in plain words']].forEach(function(r){var li=el('li');li.appendChild(el('span','a',r[0]));li.appendChild(el('i'));li.appendChild(el('span','b',r[1]));tb.appendChild(li)});
  box.appendChild(tb);var a=el('a','alt-go','Read how it was made');a.href=ME+'how/';box.appendChild(a);
}

/* ---------- three things I learned ---------- */
function closeTour(){var e=$('alt-tour');if(e)e.parentNode.removeChild(e);tourAt=-1}
function steps(){
  var L=loyal(),F=flings(),n15=L.filter(function(o){return o.n>=15}).length,D=newness(),best=D.filter(function(d){return d.tot>300}).sort(function(a,b){return b.share-a.share})[0],last=D[D.length-1];
  var S=[{f:n15+' artists have had an hour or more of my time in at least 15 of the last '+YR.length+' years. '+F.length+' others burned bright for one single year.',
      b:'The customers who order every year, and the ones who ordered a lot once. Do you know which is which?',go:function(){sheet('faith',faithful)}},
    {f:'In '+best.y+', '+Math.round(best.share*100)+' of every 100 hours went to artists I had only just found. In '+last.y+' it was '+Math.round(last.share*100)+'.',
      b:'How much of this year came from new customers? A falling number is easy to miss while the total looks fine.',go:function(){sheet('new',jars)}}];
  var ct=null;stars.forEach(function(s){if(s.n==='C. Tangana')ct=s});
  if(ct&&ct.sz&&ct.sz.length&&ct.p>=200)S.push({f:'In '+ct.sz[0][1]+' I asked my phone what a song was. It was C. Tangana. I have played him hundreds of times since.',
      b:'An enquiry that turned into a regular customer. Most companies cannot follow that thread in their own data.',go:function(){closeTour();var b=$('bsz');if(b)b.click()}});
  return S}
function tour(i){
  if(!stars.length)return;var S=steps();i=Math.max(0,Math.min(S.length-1,i));closeTour();closeSheet();tourAt=i;var s=S[i],e=el('div','alt-tour');e.id='alt-tour';e.setAttribute('role','dialog');e.setAttribute('aria-label','Three things I learned');
  e.appendChild(el('p','n',(i+1)+' of '+S.length+' · things my own data told me'));e.appendChild(el('p','f',s.f));var b=el('p','b');b.appendChild(el('b',null,'In a business: '));b.appendChild(document.createTextNode(s.b));e.appendChild(b);
  var row=el('div','row'),end=el('button','end','Close'),show=el('button',null,'Show me'),nx=el('button','go',i<S.length-1?'Next':'Done');
  end.addEventListener('click',closeTour);show.addEventListener('click',function(){var at=i;s.go();tourAt=-1;void at});nx.addEventListener('click',function(){if(i<S.length-1)tour(i+1);else closeTour()});
  row.appendChild(end);if(i>0){var bk=el('button',null,'Back');bk.addEventListener('click',function(){tour(i-1)});row.appendChild(bk)}row.appendChild(show);row.appendChild(nx);e.appendChild(row);document.body.appendChild(e);nx.focus();
}

/* ---------- start ---------- */
firstScreen();setBiz(biz);
fetch(SRC+'data.json').then(function(r){return r.json()}).then(function(d){meta=d[0];stars=d.slice(1).filter(function(s){return s&&s.n&&s.y});setBiz(biz);
  var v=new URLSearchParams(location.search).get('see');if(v==='compare')sheet('cmp',compare);else if(v==='faithful')sheet('faith',faithful);else if(v==='new')sheet('new',jars);else if(v==='three')tour(0);else if(v==='translation')sheet('swap',swap)}).catch(function(){});
})();
