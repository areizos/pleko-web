/* My ticket stubs: every concert and DJ set as a paper ticket on a wall, oldest first (Alex, 29 Dec 2026, instead of the list "On the dance floor").
   Loaded on first use by timeline.js (?view=tickets). Data: s.live on each star and meta.floor, both made by concerts.py. One ticket per night. */
window.MusicTickets=function(A){
'use strict';
var el=A.el,stars=A.stars,meta=A.meta,still=matchMedia('(prefers-reduced-motion: reduce)').matches,by={},N=[],show='all',seen=false,on=false;
stars.forEach(function(s){by[s.n]=s});
var css=el('style',null,
 '.tk{flex:1;min-height:0;display:flex;flex-direction:column}.tk-in{flex:1;min-height:0;overflow:auto;padding:16px 12px 32px;-webkit-overflow-scrolling:touch}'+
 '.tk-w{list-style:none;margin:0 auto;padding:0;max-width:1360px;display:flex;flex-wrap:wrap;justify-content:center;gap:24px 20px}'+
 '.tk-t{--p:#F6F1E7;--i:#12302F;--c:#006565;--s:#F6F1E7;display:flex;color:var(--i);transform:rotate(var(--r));filter:drop-shadow(0 6px 10px rgba(0,30,32,.38));transition:transform .2s;max-width:100%}'+
 '.tk-t.dj{--p:#14282B;--i:#F6F1E7}.tk-t.b1{--p:#F3E9D2}.tk-t.b2{--p:#EFE6DA}.tk-t.dj.b1{--p:#1B2430}.tk-t.dj.b2{--p:#2A1C2B}'+
 '.tk-m{box-sizing:border-box;min-height:128px;width:var(--w);min-width:0;padding:12px 20px 12px 24px;display:flex;flex-direction:column;background:radial-gradient(circle at 0 50%,transparent 9px,var(--p) 9.5px);position:relative}'+
 '.tk-m:before{content:"";position:absolute;left:24px;right:20px;top:0;height:6px;background:var(--c)}'+
 '.tk-k{font-size:12px;letter-spacing:.12em;text-transform:uppercase;opacity:.75;margin:8px 0 4px;display:flex;justify-content:space-between;gap:12px}'+
 '.tk-n{font-family:var(--serif);line-height:1.1;margin:0;text-wrap:balance}.tk-n.x3{font-size:28px}.tk-n.x2{font-size:20px;line-height:1.25}.tk-n.x1{font-size:18px;line-height:1.25}'+
 '.tk-n button{border:0;background:none;padding:0;margin:0;font:inherit;color:inherit;text-align:left;cursor:pointer;text-decoration:underline transparent;text-underline-offset:4px;transition:text-decoration-color .2s}.tk-n button:hover{text-decoration-color:currentColor}.tk-n button:focus-visible{outline:2px solid #cc5500;outline-offset:2px;border-radius:2px}.tk-n i{font-style:normal;opacity:.5;margin:0 2px 0 6px}.tk-o{display:inline-block;max-width:100%}'+
 '.tk-v{font-size:14px;line-height:1.25;margin:auto 0 0;padding-top:8px}.tk-v b{font-weight:600;display:block}'+
 '.tk-s{box-sizing:border-box;width:84px;flex:none;padding:12px 8px 12px 12px;background:radial-gradient(circle at 100% 50%,transparent 9px,var(--c) 9.5px);color:var(--ci);display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;border-left:2px dashed var(--p);margin-left:-1px;transform-origin:0 100%;transition:transform .2s}'+
 '.tk-s b{font-family:var(--serif);font-weight:400;font-size:28px;line-height:1.1}.tk-s b.y{font-size:20px}.tk-s span{font-size:14px;line-height:1.25;font-weight:600}.tk-s em{font-family:var(--serif);font-size:18px;line-height:1.25}'+
 '@media (hover:hover){.tk-t:hover{transform:rotate(0) translateY(-4px)}.tk-t:hover .tk-s{transform:translateX(5px) rotate(4deg)}}'+
 '.tk-t.torn .tk-s{transform:translate(28px,36px) rotate(24deg);opacity:0;transition:transform .4s,opacity .4s}'+
 '@media (max-width:760px){.tk-in{padding:12px 4px 24px}.tk-w{gap:16px}.tk-t{width:calc(100% - 12px)}.tk-m{flex:1;width:auto;min-height:112px;padding-left:20px}.tk-n.x3{font-size:20px;line-height:1.25}}'+
 '@media (prefers-reduced-motion:no-preference){.tk-t.in{animation:tk-in .4s both;animation-delay:var(--d)}}@keyframes tk-in{from{opacity:0;transform:translateY(-32px) rotate(calc(var(--r)*3))}}'+
 '@media (prefers-reduced-motion:reduce){.tk-t,.tk-s,.tk-t.torn .tk-s{transition:none}}');
var root=el('div','tk'),bar=el('div','tl-row'),wrap=el('div','tk-in'),ul=el('ul','tk-w');root.appendChild(css);root.appendChild(bar);wrap.appendChild(ul);wrap.tabIndex=-1;root.appendChild(wrap);
var MO=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
function when(t){var m=/^(?:(\d+) )?(?:([A-Z][a-z]{2}) )?(?:Summer )?(?:About )?(\d{4})$/.exec(t||'');if(!m)return {y:0,k:99999999};var mo=m[2]?MO.indexOf(m[2])+1:/^Summer/.test(t)?7:0;return {d:m[1]||'',m:m[2]||(/^Summer/.test(t)?'Summer':/^About/.test(t)?'About':''),y:+m[3],k:+m[3]*10000+mo*100+(+m[1]||0)}}
/* the night's place, without the notes about who else played */
function place(t){t=(t||'').replace(/^(With [^,]+|As [^,]+|DJ set|Club set|Live set)(, |$)/,'').replace(/, with [^,]+$/,'');var p=t.split(', '),c=p.length>1?p.pop():'';return {v:p.join(', '),c:c}}
function make(){var G={};
  function add(n,t,w,dj){if(/^And /.test(w))return;var d=when(t),p=place(w),key=d.d?d.k+(dj?'d':'c'):t+'|'+p.v+p.c+(d.y&&p.v?'':n),g=G[key]||(G[key]={d:d,p:p,dj:dj,a:[]});if((p.v+p.c).length>(g.p.v+g.p.c).length)g.p=p;if(g.a.indexOf(n)<0)g.a.push(n)}
  stars.forEach(function(s){(s.live||[]).forEach(function(c){add(s.n,c[0],c[1],!!c[2])})});(meta.floor||[]).forEach(function(c){add(c[1],c[0],c[2],true)});
  N=Object.keys(G).map(function(k){return G[k]}).sort(function(a,b){return a.d.k-b.d.k||(a.dj?1:0)-(b.dj?1:0)});
  N.forEach(function(g){g.a.sort(function(a,b){return ((by[b]||{}).h||0)-((by[a]||{}).h||0)})})}
var OWN=['142,124,255','255,107,44','138,58,115','46,200,168','217,161,27'];
function ink(c){var v=c.split(',');return (.299*v[0]+.587*v[1]+.114*v[2])>140?'#12302F':'#F6F1E7'}
function ticket(g,i){var li=el('li','tk-t b'+i%3+(g.dj?' dj':'')),s=null,k;for(k=0;k<g.a.length&&!s;k++)s=by[g.a[k]];
  var c=s?String(s.c):OWN[i%5],len=g.a.join('   ').length;li.style.setProperty('--c','rgb('+c+')');li.style.setProperty('--ci',ink(c));
  li.style.setProperty('--r',(((i*7919)%100)/100*5-2.5).toFixed(2)+'deg');li.style.setProperty('--w',(len>44?320:len>20?264:216)+'px');li.style.setProperty('--d',(Math.min(i,24)*.03).toFixed(2)+'s');
  var m=el('div','tk-m'),kk=el('div','tk-k');kk.appendChild(el('span',null,g.dj?'DJ set':'Live'));kk.appendChild(el('span',null,'No. '+(i+1)));m.appendChild(kk);
  var n=el('p','tk-n x'+(len<=20?3:len<=44?2:1));g.a.forEach(function(a,j){if(j)n.appendChild(document.createTextNode(' '));var w=el('span','tk-o'),t=by[a];if(t){var b=el('button',null,a);b.type='button';b.addEventListener('click',function(){if(still){A.one(t);return}li.classList.add('torn');setTimeout(function(){A.one(t);li.classList.remove('torn')},380)});w.appendChild(b)}else w.appendChild(document.createTextNode(a));if(j<g.a.length-1)w.appendChild(el('i',null,'·'));n.appendChild(w)});m.appendChild(n);
  if(g.p.v||g.p.c){var v=el('p','tk-v');v.appendChild(el('b',null,g.p.v||g.p.c));if(g.p.v&&g.p.c)v.appendChild(document.createTextNode(g.p.c));m.appendChild(v)}li.appendChild(m);
  var st=el('div','tk-s');if(g.d.y){if(g.d.d)st.appendChild(el('b',null,g.d.d));if(g.d.m)st.appendChild(el('span',null,g.d.m));st.appendChild(g.d.m?el('span',null,String(g.d.y)):el('b','y',String(g.d.y)))}else st.appendChild(el('em',null,'Some night'));li.appendChild(st);return li}
function paint(){bar.textContent='';[['all','All of them'],['live','Concerts'],['dj','DJ sets']].forEach(function(x){var b=el('button','pill',x[1]);b.type='button';b.setAttribute('aria-pressed',show===x[0]?'true':'false');b.addEventListener('click',function(){show=x[0];seen=false;paint();wrap.scrollTop=0;A.say()});bar.appendChild(b)});
  ul.textContent='';N.forEach(function(g,i){if(show==='all'||(show==='dj')===!!g.dj){var t=ticket(g,i);if(!seen&&!still)t.classList.add('in');ul.appendChild(t)}});seen=true}
return {el:root,load:function(){make();paint()},
 text:function(){var n=N.filter(function(g){return show==='all'||(show==='dj')===!!g.dj}).length;return n+(show==='dj'?' DJ sets':show==='live'?' concerts':' nights out')+' so far, oldest first. Tap a name to open the artist.'},
 foot:function(){return 'Pale tickets are concerts, dark ones are DJ sets. The pile is still growing.'},
 show:function(){on=true;root.style.display=''},hide:function(){on=false;root.style.display='none'}};
};
