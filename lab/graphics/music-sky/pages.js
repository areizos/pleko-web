/* Artist and genre pages of the music sky (Alex, 28 Dec 2026: the sky is only the landing view, a tap opens a page).
   Every number is worked out here from data.json; shop.json gives the names of the subgenres. */
window.MusicPages=function(A){
'use strict';
var el=A.el,stars=A.stars,meta=A.meta,gal=A.gal,D=null,box=el('section','pg'),inn=el('div','pg-in'),NS='http://www.w3.org/2000/svg',cur=null,sub=-1,RK=[],on=false;
var still=matchMedia('(prefers-reduced-motion: reduce)').matches,Y0=2008,Y1=2026;
box.setAttribute('aria-label','Artist or genre');box.tabIndex=-1;box.appendChild(inn);document.body.appendChild(box);
stars.slice().sort(function(a,b){return b.h-a.h}).forEach(function(s,i){s.rank=i+1;RK.push(s)});
function wide(){return inn.clientWidth-(innerWidth<=760?32:48)}
function fmt(n){return Math.round(n).toLocaleString('en-GB')}
function n1(n,w){return fmt(n)+' '+w+(Math.round(n)===1?'':'s')}
function svg(t,a){var e=document.createElementNS(NS,t);for(var k in a)e.setAttribute(k,a[k]);return e}
function mix(c,k){var q=c.split(',').map(Number),z=[0,58,58];return 'rgb('+q.map(function(v,i){return Math.round(v*k+z[i]*(1-k))}).join(',')+')'}
function ink(c){var q=c.split(',').map(Number);return q[0]*.299+q[1]*.587+q[2]*.114>125?'#062E2E':'#fff'}
function btn(c,t,f){var b=el('button',c,t);b.type='button';b.addEventListener('click',f);return b}
function pct(r){var p=r/meta.artists*100;return p<=.1?'Top 0.1%':p<=.5?'Top 0.5%':p<=1?'Top 1%':p<=2?'Top 2%':'Top 5%'}
// a concert before the first play counts as the first listen
function met(s){return Math.min.apply(0,[began(s)].concat((s.live||[]).map(function(l){return +(/\d{4}/.exec(l[0])||[9999])[0]})))}
function began(s){return s.f===2007?Math.floor(s.b):s.f}
function mine(k){return RK.filter(function(s){return s.g===k})}
/* pictures: the photo stays a coloured disc until it arrives */
function photo(s,node,big){if(!s.pc)return;var im=new Image();im.alt='';im.decoding='async';im.onload=function(){node.insertBefore(im,node.firstChild);node.classList.add('has')};im.src=/^[0-9a-f]{32}$/.test(s.pc)?'https://cdn-images.dzcdn.net/images/artist/'+s.pc+'/'+(big?'500x500':'250x250')+'-000000-80-0-0.jpg':s.pc}
/* years on a thread: one record per year, bigger means more hours */
function thread(y,col,start,what){
  var w=wide(),ph=w<640,L=[],k,mx=0,i;
  if(y[2007]>=1)L.push({t:'Early',h:y[2007],it:true});
  var a=Y0;while(a<Y1&&!(y[a]>0))a++;for(k=a;k<=Y1;k++)L.push({t:String(k),h:y[k]||0});
  L.forEach(function(o){mx=Math.max(mx,o.h)});if(!mx)return el('div');
  var pk=peak(y),len=ph?0:w-8,R=ph?44:74,gap=ph?12:9,tot;
  function rad(o){return o.h?Math.max(3,Math.sqrt(o.h/mx)*R):2.5}
  for(;R>16;R-=1){tot=0;L.forEach(function(o){tot+=2*rad(o)+gap});if(ph||tot+40<=len)break}
  if(!ph){gap+=Math.min(26,(len-40-tot)/L.length);tot=0;L.forEach(function(o){tot+=2*rad(o)+gap})}
  var H=ph?tot+44:2*R+74,s=svg('svg',{viewBox:'0 0 '+w+' '+H,width:w,height:H,role:'img','aria-label':what+' per year: '+L.filter(function(o){return o.h>=1}).map(function(o){return (o.it?'Early years':o.t)+', '+n1(o.h,'hour')}).join('; ')}),mid=ph?R+10:R+34,p=ph?14:20;
  var ln=svg('line',ph?{x1:mid,x2:mid,y1:4,y2:H-6}:{x1:2,x2:w-2,y1:mid,y2:mid});ln.setAttribute('stroke','rgba(246,241,231,.4)');ln.setAttribute('stroke-width','1.5');s.appendChild(ln);
  function tx(t,x,yy,c,sz,an,wt){var e=svg('text',{x:x,y:yy,fill:c,'font-size':sz,'text-anchor':an||'middle','font-weight':wt||400});e.textContent=t;s.appendChild(e)}
  L.forEach(function(o){o.r=rad(o);o.p=p+o.r;p+=2*o.r+gap;o.pk=o.t===pk.t});
  var used=[];L.slice().sort(function(q,z){return (z.pk-q.pk)||z.r-q.r}).forEach(function(o){var d=ph?20:o.it?46:36;if((o.r>5||o.pk||o===L[L.length-1])&&used.every(function(u){return Math.abs(u-o.p)>=d})){used.push(o.p);o.lab=true}});
  L.forEach(function(o,i){var x=ph?mid:o.p,yy=ph?o.p:mid,g=svg('g',{class:'yr-d'});g.style.animationDelay=i*35+'ms';var ti=svg('title',{});ti.textContent=(o.it?'Early years':o.t)+': '+(o.h>=1?n1(o.h,'hour'):o.h?'under 1 hour':'nothing');g.appendChild(ti);
    if(o.r>9){g.appendChild(svg('circle',{cx:x,cy:yy,r:o.r,fill:'#071d22'}));for(k=1;k<4;k++)g.appendChild(svg('circle',{cx:x,cy:yy,r:o.r*(.97-k*.09),fill:'none',stroke:'rgba(255,255,255,.13)','stroke-width':.8}));g.appendChild(svg('circle',{cx:x,cy:yy,r:o.r*.62,fill:o.it?'#BFE3D6':'rgb('+col+')'}))}
    else g.appendChild(svg('circle',{cx:x,cy:yy,r:o.r,fill:o.h?'rgb('+col+')':'#7fb5ad'}));
    s.appendChild(g);if(o.r>9&&o.r*.62<17)g.appendChild(svg('circle',{cx:x,cy:yy,r:1.6,fill:'#071d22'}));
    if(o.r*.62>=17)tx(fmt(o.h)+(o.r*.62>=24?' h':''),x,yy+5,o.it?'#062E2E':ink(col),14,'middle',600);
    if(ph){if(o.lab){tx(o.it?'Early years':o.t,mid+R+18,yy+5,'#F6F1E7',14,'start',o.pk?600:400);if(o.h>=1)tx(n1(o.h,'hour')+(o.pk?', the peak':''),mid+R+(o.it?108:62),yy+5,o.pk?'#F3DFAC':'#BFE3D6',14,'start')}}
    else{if(o.lab)tx(o.it?'Early years':o.t,Math.max(o.it?36:18,x),mid+Math.max(o.r,8)+20,'#F6F1E7',14,'middle',o.pk?600:400);if(o.pk){tx('Peak year',x,mid-o.r-12,'#F3DFAC',14,'middle',600);}}});
  return s}
/* four calmer ways to show the years, for Alex to choose from (29 Dec 2026: "more like a line that goes up and down, or nuggets, rather than CDs"). A.look: a line, b nuggets, c thread, d line with nuggets */
function years(y,col,start,what){
  if(!A.look)return thread(y,col,start,what);
  var w=wide(),ph=w<640,L=[],k,a=Y0,mx=0,lk=A.look;if(y[2007]>=1)L.push({t:'Early years',h:y[2007],it:true});while(a<Y1&&!(y[a]>0))a++;for(k=a;k<=Y1;k++)L.push({t:String(k),h:y[k]||0});
  L.forEach(function(o){mx=Math.max(mx,o.h)});if(!mx)return el('div');
  var pk=peak(y),H=ph?230:280,x0=ph?30:44,x1=w-(ph?18:28),top=lk==='d'?70:52,bot=H-40,n=L.length,step=n>1?(x1-x0)/(n-1):0,c='rgb('+col+')',s=svg('svg',{viewBox:'0 0 '+w+' '+H,width:w,height:H,role:'img','aria-label':what+' per year: '+L.filter(function(o){return o.h>=1}).map(function(o){return o.t+', '+n1(o.h,'hour')}).join('; ')}),id='yg'+Math.random().toString(36).slice(2,8);
  function add(t,q,p){var e=svg(t,q);(p||s).appendChild(e);return e}
  function tx(t,x,yy,f,sz,an,wt){var e=add('text',{x:x,y:yy,fill:f,'font-size':sz,'text-anchor':an||'middle','font-weight':wt||400});e.textContent=t}
  L.forEach(function(o,i){o.x=n>1?x0+i*step:w/2;o.y=bot-(bot-top)*o.h/mx;o.pk=o.it?pk.t==='Early':o.t===pk.t});
  function curve(P){var d='M'+P[0][0]+' '+P[0][1],i;for(i=1;i<P.length;i++){var m=(P[i-1][0]+P[i][0])/2;d+='C'+m+' '+P[i-1][1]+' '+m+' '+P[i][1]+' '+P[i][0]+' '+P[i][1]}return d}
  function rock(x,yy,r,seed,f){var d='',i,N=7,q=[];for(i=0;i<N;i++){var an=i/N*6.283+seed,rr=r*(.82+.3*Math.abs(Math.sin(seed*7.3+i*2.1)));q.push([x+Math.cos(an)*rr,yy+Math.sin(an)*rr*.86])}for(i=0;i<N;i++){var p=q[i],z=q[(i+1)%N],m=[(p[0]+z[0])/2,(p[1]+z[1])/2];d+=(i?'Q'+p[0]+' '+p[1]+' ':'M')+(i?m[0]+' '+m[1]:m[0]+' '+m[1])}d+='Q'+q[0][0]+' '+q[0][1]+' '+(q[0][0]+q[1][0])/2+' '+(q[0][1]+q[1][1])/2+'Z';
    var g=add('g',{class:'yr-d'});add('path',{d:d,fill:f},g);if(r>5)add('ellipse',{cx:x-r*.28,cy:yy-r*.34,rx:r*.3,ry:r*.16,fill:'rgba(255,255,255,.5)',transform:'rotate(-24 '+(x-r*.28)+' '+(yy-r*.34)+')'},g);return g}
  var P=L.map(function(o){return [o.x,o.y]}),e0=L[0].it&&n>1;
  add('line',{x1:x0-12,x2:x1+12,y1:bot,y2:bot,stroke:'rgba(246,241,231,.25)'});
  if(lk==='a'||lk==='d'){var g=add('linearGradient',{id:id,x1:0,y1:0,x2:0,y2:1});add('stop',{offset:0,'stop-color':c,'stop-opacity':lk==='a'?.55:.28},g);add('stop',{offset:1,'stop-color':c,'stop-opacity':0},g);
    add('path',{d:curve(P)+'L'+L[n-1].x+' '+bot+'L'+L[0].x+' '+bot+'Z',fill:'url(#'+id+')'});
    if(e0)add('path',{d:curve(P.slice(0,2)),fill:'none',stroke:'#BFE3D6','stroke-width':2,'stroke-dasharray':'2 6','stroke-linecap':'round'});
    if(P.length>(e0?2:1))add('path',{d:curve(e0?P.slice(1):P),fill:'none',stroke:lk==='a'?mix(col,1.25):'rgba(246,241,231,.6)','stroke-width':lk==='a'?3:2,'stroke-linecap':'round',class:'yr-l',pathLength:1})}
  L.forEach(function(o,i){var f=o.it?'#BFE3D6':c;
    if(lk==='a'&&o.h){add('circle',{cx:o.x,cy:o.y,r:o.pk?6:3.5,fill:o.pk?'#F6F1E7':f,stroke:f,'stroke-width':o.pk?3:0})}
    if(lk==='d'&&o.h)o.top=o.y-rad2(o),rock(o.x,o.y,rad2(o),i*1.7+1,f);
    if(lk==='b'){var u=Math.max(1,Math.ceil(mx/16)),N=Math.ceil(o.h/u),cols=ph?1:2,R=Math.min(step/(cols*2.1),(bot-top)/(Math.ceil(Math.max(1,mx/u)/cols)*1.75),ph?9:13),j;o.u=u;for(j=0;j<N;j++){var rw=Math.floor(j/cols),cc=j%cols,last=j===N-1&&N%cols&&cols>1;rock(o.x+(cols===1?((j*37)%5-2)*.7:last?0:(cc?R*.98:-R*.98))+((j*53+i*17)%5-2)*.5,bot-R-rw*R*1.7,R*(j===N-1?Math.max(.4,Math.sqrt(o.h/u-j)):.94+((j*29+i*11)%7)/40),j*1.3+i,f).style.animationDelay=(i*25+j*20)+'ms'}o.top=bot-Math.ceil(N/cols)*R*1.75}
  });
  function rad2(o){return Math.max(3,Math.sqrt(o.h/mx)*Math.min(ph?16:26,step*.62))}
  if(lk==='c'){var U=[],D=[],i,m,St=14,mid=(top+bot)/2+4;function at(i,q){var a=L[i].h,b=L[Math.min(n-1,i+1)].h,z=q*q*(3-2*q);return Math.sqrt((a+(b-a)*z)/mx)}
    for(i=0;i<n;i++)for(m=0;m<(i===n-1?1:St);m++){var q=m/St,xx=L[i].x+q*step,cy=mid+Math.sin((i+q)*1.25)*16,h=1.4+at(i,q)*(ph?44:58);U.push([xx,cy-h]);D.unshift([xx,cy+h])}
    L.forEach(function(o,i){o.top=mid+Math.sin(i*1.25)*16-1.4-Math.sqrt(o.h/mx)*(ph?44:58)});
    add('path',{d:'M'+U.concat(D).map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1)}).join('L')+'Z',fill:c});
    for(m=-2;m<3;m++){var dd='';U.forEach(function(p,j){var b=D[D.length-1-j],cy=(p[1]+b[1])/2,hh=(b[1]-p[1])/2;dd+=(j?'L':'M')+p[0].toFixed(1)+' '+(cy+hh*(m/3+Math.sin(j*.22+m*1.6)*.16)).toFixed(1)});add('path',{d:dd,fill:'none',stroke:m%2?'rgba(255,255,255,.3)':'rgba(0,30,34,.28)','stroke-width':1.3})}}
  L.forEach(function(o,i){if(o.top==null)o.top=o.y;var hit=add('rect',{x:o.x-step/2,y:0,width:Math.max(step,20),height:H,fill:'transparent'}),t=svg('title',{});t.textContent=o.t+': '+(o.h>=1?n1(o.h,'hour'):o.h?'under 1 hour':'nothing');hit.appendChild(t)});
  // labels: the peak always, then the biggest years with room, never on top of each other
  var used=[];L.slice().sort(function(q,z){return (z.pk-q.pk)||z.h-q.h}).forEach(function(o){var i=L.indexOf(o),d=o.pk?48:36;if(o.h<1||used.length>(ph?4:8)||used.some(function(u){return Math.abs(u-o.x)<d}))return;if(!o.pk&&[L[i-1],L[i+1]].some(function(q){return q&&q.h>o.h&&step<60}))return;used.push(o.x);
    var ax=Math.max(o.pk?38:18,Math.min(w-(o.pk?36:16),o.x));if(o.pk)tx('Peak year',ax,o.top-28,'#F3DFAC',14,'middle',600);tx(fmt(o.h)+' h',ax,o.top-11,'#F6F1E7',14,'middle',600)});
  var g2=ph?4:step<44?2:1;L.forEach(function(o,i){var fromEnd=n-1-i;if(o.it){tx(ph?'Early':'Early years',Math.max(ph?20:38,o.x),H-14,'#BFE3D6',14);return}if(fromEnd%g2||(e0&&o.x-L[0].x<(ph?44:64)))return;tx(o.t,o.x,H-14,o.pk?'#F3DFAC':'#F6F1E7',14,'middle',o.pk?600:400)});
  if(lk==='b')tx('One nugget is about '+n1(Math.max(1,Math.ceil(mx/16)),'hour')+'.',w-4,16,'#BFE3D6',14,'end');
  return s}
/* the best dated year; when the undated hours outweigh it by far, that is where the peak was */
function peak(y){var b={t:'',h:0},k;for(k=Y0;k<=Y1;k++)if((y[k]||0)>b.h)b={t:String(k),h:y[k]};if((y[2007]||0)/6>b.h)return {t:'Early',h:y[2007]};return b}
function facts(L){var d=el('dl','pg-f');L.forEach(function(f){if(!f)return;var c=el('div',f[3]);if(f[4])c.appendChild(f[4]);var dt=el('dt',null,f[0]),dd=el('dd',null,f[1]);c.appendChild(dt);c.appendChild(dd);if(f[2])c.appendChild(el('dd','pg-s',f[2]));d.appendChild(c)});return d}
function face(s){var b=btn('pg-face',null,function(){A.go({a:s})}),d=el('span','pg-disc');d.style.background='rgb('+s.c+')';d.style.color=ink(s.c);d.appendChild(el('i',null,s.n.replace(/^The /,'').charAt(0)));photo(s,d);b.appendChild(d);b.appendChild(el('span',null,s.n));return b}
function top(from,mid){var t=el('div','pg-top');t.appendChild(btn('pill','← '+(from||'Back to the sky'),A.back));if(from&&from!=='Back to the sky')t.appendChild(btn('pill','The sky',A.sky));if(mid)t.appendChild(mid);
  var i=el('input','tl-in');i.type='search';i.placeholder='Find an artist';i.setAttribute('aria-label','Find an artist');i.autocomplete='off';A.suggest(i,function(s){if(!(cur&&cur.a===s))A.go({a:s})});t.appendChild(i);return t}
function tone(c){box.style.setProperty('--c','rgb('+c+')');box.style.setProperty('--c1',mix(c,.42));box.style.setProperty('--c2',mix(c,.1))}
function sec(t,n){var s=el('section','pg-sec');s.appendChild(el('h3',null,t));if(n)s.appendChild(n);return s}
function kin(s){var L=RK.filter(function(q){return q!==s});if(!s.k)return s.g==='?'?L.sort(function(a,b){return Math.abs(a.rank-s.rank)-Math.abs(b.rank-s.rank)}).slice(0,8):L.filter(function(q){return q.g===s.g}).slice(0,8);
  function far(q){return !q.k||q.k[0]!==s.k[0]||q.k[1]!==s.k[1]?9:q.k[2]!==s.k[2]?2:q.k[3]!==s.k[3]?1:0}
  return L.filter(function(q){return far(q)<9}).sort(function(a,b){return far(a)-far(b)||b.h-a.h}).slice(0,8)}
function artist(s,from){
  tone(s.c);var nav=el('div','pg-nav'),p=RK[s.rank-2],n=RK[s.rank];
  [[p,'‹','One place up: '],[n,'›','One place down: ']].forEach(function(q,i){var b=btn('btn',q[1],function(){A.go({a:q[0]},true)});b.disabled=!q[0];b.setAttribute('aria-label',q[0]?q[2]+q[0].n:'No more');if(q[0])b.title='#'+q[0].rank+' '+q[0].n;if(i)nav.appendChild(el('span',null,'#'+s.rank));nav.appendChild(b)});
  inn.appendChild(top(from,nav));
  var hd=el('header','pg-hd'),rec=el('div','pg-rec'),lab=el('span','pg-disc');lab.style.background='rgb('+s.c+')';lab.style.color=ink(s.c);lab.appendChild(el('i',null,s.n.replace(/^The /,'').charAt(0)));photo(s,lab,true);rec.appendChild(lab);hd.appendChild(rec);
  var tt=el('div','pg-tt'),gs=el('p','pg-g');if(s.g==='?')gs.textContent='Not sorted yet';else [s.g,s.g2].forEach(function(k,i){if(!k||!gal[k])return;gs.appendChild(btn('pill',gal[k].name,function(){A.go({g:k})}))});tt.appendChild(gs);tt.appendChild(el('h2',null,s.n));
  var acts=el('p','pg-a');acts.appendChild(A.link(A.SP+(s.id?'artist/'+s.id:'search/'+encodeURIComponent(s.n)+'/artists'),'Open in Spotify ↗'));acts.appendChild(btn('pg-l','Month by month',function(){A.record(s)}));acts.appendChild(btn('pg-l','Copy link',function(){var t=this;if(navigator.clipboard)navigator.clipboard.writeText(location.href).then(function(){t.textContent='Link copied';setTimeout(function(){t.textContent='Copy link'},2000)})}));tt.appendChild(acts);hd.appendChild(tt);inn.appendChild(hd);
  var pk=peak(s.y),al=s.al[0],cov=null;if(al){cov=el('img');cov.alt='';cov.width=72;cov.height=72;cov.hidden=true;var got=A.thumb('track',al[2],function(im){cov.src=im.src;cov.hidden=false});if(got){cov.src=got.src;cov.hidden=false}}
  inn.appendChild(facts([['My ranking','#'+s.rank,pct(s.rank)+' of '+fmt(meta.artists)+' artists'],['Time together',n1(s.h,'hour'),s.h>=48?'That is '+fmt(s.h/24)+' days and nights':'Since the first listen'],['First listen',String(met(s)),''],['Peak year',pk.t==='Early'?'Early years':pk.t,n1(pk.h,'hour')+(pk.t==='Early'?', up to 2008':' that year')],al&&['Album I played most',al[0],n1(al[1],'hour'),'pg-al',cov]]));
  inn.appendChild(sec(A.look?'Every year of us':'Every year of us. A bigger record means more hours.',years(s.y,s.c,began(s),'Hours of '+s.n)));
  var ex=el('div','pg-ex');[['Seen live',function(c){return !c[2]}],['On the dance floor',function(c){return c[2]}]].forEach(function(k){var ls=(s.live||[]).filter(k[1]);if(!ls.length)return;var o=el('ul');ls.forEach(function(c){var li=el('li',null,c[1]||'Yes, I was there');if(c[0])li.appendChild(el('small',null,c[0]));o.appendChild(li)});ex.appendChild(sec(k[0],o))});
  if(s.sz){var o=el('ul');s.sz.slice(0,6).forEach(function(c){var li=el('li',null,c[0]);li.appendChild(el('small',null,String(c[1])));o.appendChild(li)});ex.appendChild(sec('Songs I had to Shazam',o))}if(ex.firstChild)inn.appendChild(ex);
  var K=kin(s);if(K.length){var r=el('div','pg-row');K.forEach(function(q){r.appendChild(face(q))});inn.appendChild(sec(s.g==='?'?'Close by in my ranking':'From the same shelf',r))}}
/* a wall of records: the area of a sleeve follows the hours (softened, so small names stay readable) */
function wall(L,w,h){
  var v=L.map(function(s){return Math.pow(s.h,.72)}),t=v.reduce(function(a,b){return a+b},0),o=[],x=0,y=0,W=w,H=h,i=0;v=v.map(function(q){return q/t*w*h});
  while(i<v.length){var sh=Math.min(W,H),row=[],sum=0,bad=1e9,j=i;
    for(;j<v.length;j++){var s2=sum+v[j],r2=row.concat(v[j]),b2=0;r2.forEach(function(q){var th=s2/sh,l=q/th;b2=Math.max(b2,th/l,l/th)});if(b2>bad)break;bad=b2;row=r2;sum=s2}
    var th=sum/sh,p=0;row.forEach(function(q,k){var l=q/th;o.push(W>=H?[x,y+p,th,l]:[x+p,y,l,th]);p+=l});if(W>=H){x+=th;W-=th}else{y+=th;H-=th}i=j}
  return o}
function genre(k,from){
  var g=gal[k],L=mine(k),y={},hh=0,tot=0;tone(A.GC[k]);L.forEach(function(s){hh+=s.h;for(var q in s.y)y[q]=(y[q]||0)+s.y[q]});RK.forEach(function(s){if(s.g!=='?')tot+=s.h});
  inn.appendChild(top(from));var T=D&&L[0]&&(L.filter(function(s){return s.k})[0]||{}).k,node=T?D.tree[T[0]][2][T[1]]:null;
  var hd=el('header','pg-hd pg-gh'),tt=el('div','pg-tt');tt.appendChild(el('h2',null,g.name));if(node)tt.appendChild(el('p','pg-d',node[1]));hd.appendChild(tt);inn.appendChild(hd);
  var first=L.slice().sort(function(a,b){return a.b-b.b})[0],pk=peak(y);
  inn.appendChild(facts([['On this shelf',n1(L.length,'artist'),fmt(hh/tot*100)+'% of the music I have sorted'],['Time together',n1(hh,'hour'),'That is '+fmt(hh/24)+' days and nights'],['Number one',L[0].n,n1(L[0].h,'hour')],['It started with',first.n,'In '+began(first)],['Peak year',pk.t==='Early'?'Early years':pk.t,n1(pk.h,'hour')+(pk.t==='Early'?', up to 2008':' that year')]]));
  var W=el('div','pg-wall'),ch=el('div','tl-row pg-ch');
  function paint(){W.textContent='';var M=sub<0?L:L.filter(function(s){return s.k&&s.k[2]===sub}),w=wide(),ph=w<640,h=Math.max(150,ph?Math.min(1100,90+M.length*34):Math.min(620,150+M.length*22));W.style.height=h+'px';
    wall(M,w,h).forEach(function(r,i){var s=M[i],b=btn('pg-t',null,function(){A.go({a:s})}),m=Math.min(r[2],r[3]);b.style.cssText='left:'+r[0]+'px;top:'+r[1]+'px;width:'+(r[2]-4)+'px;height:'+(r[3]-4)+'px;background:rgb('+s.c+');color:'+ink(s.c)+';animation-delay:'+i*18+'ms';
      var n=el('span',null,s.n);n.style.fontSize=(m>150?20:m>100?16:m>58?14:12)+'px';b.title=s.n+', '+n1(s.h,'hour');b.appendChild(n);if(m>84)b.appendChild(el('small',null,n1(s.h,'hour')));photo(s,b,m>200);W.appendChild(b)});
    [].forEach.call(ch.children,function(b,i){b.setAttribute('aria-pressed',b.sub===sub?'true':'false')});ds.textContent=sub<0||!node?'A bigger sleeve means more hours. Tap one to open the artist.':node[2][sub][0]+'. '+node[2][sub][1]}
  var ds=el('p','pg-ds');if(node){var a=btn('pill','Everything',function(){sub=-1;paint()});a.sub=-1;ch.appendChild(a);node[2].forEach(function(q,i){if(!L.some(function(s){return s.k&&s.k[2]===i}))return;var b=btn('pill',q[0],function(){sub=i;paint()});b.sub=i;ch.appendChild(b)})}
  var sc=sec('Who is on it',ch);sc.appendChild(ds);sc.appendChild(W);inn.appendChild(sc);paint();
  inn.appendChild(sec(A.look?'Every year of it':'Every year of it. A bigger record means more hours.',years(y,A.GC[k],0,'Hours of '+g.name)));
  var o=el('div','tl-row');meta.gal.filter(function(q){return q.k!==k}).forEach(function(q){var b=btn('pill vw-g',null,function(){A.go({g:q.k})}),i=el('i');i.style.background='rgb('+A.GC[q.k]+')';b.appendChild(i);b.appendChild(document.createTextNode(q.name));o.appendChild(b)});inn.appendChild(sec('Other shelves',o))}
function build(p,from){cur=p;inn.textContent='';if(p.a)artist(p.a,from);else genre(p.g,from)}
var last='';
addEventListener('resize',function(){if(!on||!cur)return;var w=inn.clientWidth;if(w===box.w)return;box.w=w;build(cur,last)});
return {load:function(d){D=d},
  open:function(p,from,at){last=from;sub=-1;var was=on;on=true;box.classList.add('on');build(p,from);box.w=inn.clientWidth;box.scrollTop=0;
    if(!still&&!was&&at){box.style.setProperty('--x',at[0]+'px');box.style.setProperty('--y',at[1]+'px');box.classList.remove('grow');void box.offsetWidth;box.classList.add('grow')}box.focus({preventScroll:true})},
  hide:function(){on=false;cur=null;box.classList.remove('on','grow');inn.textContent=''}};
};
