/* pleko "in unison" stack: tilt-maze layers that snap together on scroll.
   Mounts on [data-unisono]. Stage lives in a shadow root so site CSS cannot leak in. */
(function(){
 [].forEach.call(document.querySelectorAll('[data-unisono]'),function(story){
  if(story.__uni) return; story.__uni=1; /* one stack per element; data-hold keeps it apart (never snaps) */
  var host=story.querySelector('.uni-stage'); if(!host||!host.attachShadow) return;
  var sh=host.attachShadow({mode:'open'});
  sh.innerHTML='<style>'+":host{display:block;--ink:#1b1c1c;--muted:#5c6767;--line:#e3e8e7;--tint:#f0eded;--night:#0b3d3d;--teal:#006565;--mint:#8ff6d0;--orange:#cc5500;--body:'Source Sans 3','Source Sans 3 Fallback',system-ui,sans-serif}\n*{box-sizing:border-box}\n/* ---------- stage ---------- */\n.stage{position:relative;width:100%;height:520px}\n.stack{position:absolute;width:200px;height:200px;transform-style:preserve-3d;will-change:transform}\n.layer{position:absolute;inset:0;border-radius:16px;background:#fff;border:1px solid var(--line);box-shadow:0 18px 30px rgba(11,61,61,.10);transition:border-color .5s}\n.layer--base{background:var(--tint)}\n.is-connected .layer{border-color:rgba(0,101,101,.28)}\n.layer svg{position:absolute;inset:0;width:200px;height:200px;overflow:visible}\n.card{fill:#fff;stroke:#cfd8d7;stroke-width:1}.layer--base .card{fill:#f8f6f5}.card.on{fill:#e1f5ee;stroke:#a9dccb}.bar{fill:#dfe5e4}.wire{fill:none;stroke:#bdc9c8;stroke-width:1.25;stroke-linecap:round}.pad{fill:#fff;stroke:#6e9c9a;stroke-width:1.25}\n.walls{fill:none;stroke:#bdc9c8;stroke-width:1.5;stroke-linecap:round}\n.track{fill:none;stroke:var(--teal);stroke-width:2;stroke-linecap:round;stroke-dasharray:1 1;stroke-dashoffset:1}\n.band{fill:none;stroke:var(--mint);stroke-width:2.5;stroke-linecap:round}\n.go{transform-box:fill-box;transform-origin:center}\n.go.pulse{animation:pulse 1.4s ease-in-out}\ncircle.go.pulse{animation:dotpulse 1.4s ease-in-out}\n@keyframes dotpulse{0%{transform:scale(1)}45%{transform:scale(1.5)}100%{transform:scale(1)}}\n@keyframes pulse{0%{transform:scale(1)}45%{transform:scale(1.07)}100%{transform:scale(1)}}\n.thread{position:absolute;left:0;top:0;width:2px;margin-left:-1px;background-color:var(--teal);background-repeat:no-repeat;background-size:100% 46px;background-image:linear-gradient(to bottom,rgba(143,246,208,0),#8ff6d0 50%,rgba(143,246,208,0));transform-origin:50% 0}\n.node{position:absolute;left:-6px;top:-6px;width:12px;height:12px;border-radius:50%;background:#6e7979;border:2px solid #fff;transition:background-color .35s,box-shadow .35s}\n.node.has-c{background:var(--c);box-shadow:0 0 0 1px rgba(11,61,61,.3)}\n.is-connected .node.has-c{background:var(--orange);box-shadow:0 0 10px 2px rgba(204,85,0,.55)}\n.label .dot.has-c{width:8px;height:8px;background:var(--c);box-shadow:0 0 0 1px rgba(11,61,61,.3)}\n.is-connected .node{background:var(--orange);box-shadow:0 0 10px 2px rgba(204,85,0,.55)}\n.tail{position:absolute;left:-4px;top:-4px;width:8px;height:8px;border-radius:50%;background:var(--orange);opacity:0}\n.pop{position:absolute;width:260px;height:260px;margin:-130px 0 0 -130px;border-radius:50%;border:2px solid var(--mint);box-shadow:0 0 28px 6px rgba(143,246,208,.7),inset 0 0 28px 6px rgba(143,246,208,.5);opacity:0;pointer-events:none}\n.pop.fire{animation:pop .9s cubic-bezier(.2,.7,.2,1)}\n@keyframes pop{0%{opacity:.9;transform:scale(.35)}100%{opacity:0;transform:scale(1.7)}}\n\n.label{position:absolute;display:flex;align-items:center;gap:8px;transform:translateY(-50%);transform-origin:0 50%;white-space:nowrap}\n.label i{display:block;width:var(--leader,38px);height:1px;background:#bdc9c8;flex:none;transition:opacity .4s}\n.is-connected .label i{opacity:0}\n.label{z-index:2}\n.spine{position:absolute;width:2px;margin-left:-1px;background-color:var(--teal);background-image:linear-gradient(to bottom,rgba(143,246,208,0),#8ff6d0 50%,rgba(143,246,208,0));background-repeat:no-repeat;background-size:100% 70px;transform-origin:50% 0;transform:scaleY(0);border-radius:1px;z-index:1}\n@keyframes spine{from{background-position:0 -70px}to{background-position:0 calc(100% + 70px)}}\n@media (prefers-reduced-motion:reduce){.spine{animation:none;background-image:none}}\n.label .dot{width:6px;height:6px;border-radius:50%;background:var(--teal);flex:none;transition:background-color .4s}\n.label b{display:block;font:500 13px/1.25 var(--body);color:var(--ink)}\n.label .sub{display:grid}\n.label small{grid-area:1/1;font:400 11px/1.3 var(--body);color:var(--muted);transition:opacity .45s}\n.label small.after{opacity:0;color:var(--teal)}\n.is-connected .label small.before{opacity:0}\n.is-connected .label small.after{opacity:1}\n\n@media (max-width:430px){.label{gap:6px}.label b{font-size:12.5px}}\n@media (prefers-reduced-motion:reduce){.node,.label i{transition:none}}\n"+'</style><div id="scene"><div class="stage" id="stage" role="img"><div class="pop" id="pop"></div><div class="spine" id="spine"></div><div class="stack" id="stack"></div></div></div><svg width="0" height="0" style="position:absolute" aria-hidden="true"><path id="ref-low" d="M-14 30H40Q46 30 46 36V84Q46 90 52 90H62Q68 90 68 96V134Q68 140 74 140H112Q118 140 118 146V172Q118 178 124 178H164Q170 178 170 184V214"/><path id="ref-top" d="M-14 30H8Q18 30 18 40V150Q18 160 28 160H46"/></svg>';
  sh.getElementById('stage').setAttribute('aria-label',story.getAttribute('data-alt')||'');
  var reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hold=story.hasAttribute('data-hold');
  /* data-colours: one colour per layer, bottom to top. Each marble keeps the colour of the tool it came from; once connected they all turn orange. */
  var COL=(story.getAttribute('data-colours')||'').split('|').filter(function(x){return /^#[0-9a-f]{6}$/i.test(x);});

  var LABELS=(story.getAttribute('data-labels')||'').split('|').map(function(x){return [x,'',''];});
  var TXT={solo:story.getAttribute('data-solo')||'solo',uni:story.getAttribute('data-unison')||'in unison',s1:story.getAttribute('data-s1')||'',s2:story.getAttribute('data-s2')||''};
  var LOW='M-14 30H40Q46 30 46 36V84Q46 90 52 90H62Q68 90 68 96V134Q68 140 74 140H112Q118 140 118 146V172Q118 178 124 178H164Q170 178 170 184V214', TOP='M-14 30H8Q18 30 18 40V150Q18 160 28 160H46';
  var N=5, SIN=Math.sin(58*Math.PI/180), RAD=Math.PI/180, NS='http://www.w3.org/2000/svg';
  var GAP_LOOSE=108, GAP_TIGHT=78, V=64;
  var ROT=[6,-8,5,-6,4], OFF=[[-10,8],[14,-6],[-12,-10],[10,12],[-6,-4]];
  var PR=[170,214], PL=[-14,30];
  var TILT=[8,-10,7,-9,6], tilt0=[0,0,0,0,0], curTilt=[0,0,0,0,0];
  var MX=28, MY=12, MC=32, MN=5;

  var scene=sh.getElementById('scene'), stage=sh.getElementById('stage'), stack=sh.getElementById('stack'), pin=story.querySelector('.uni-pin'), copy=story.querySelector('.uni-copy');
  var refLow=sh.getElementById('ref-low'), refTop=sh.getElementById('ref-top');
  var LP=refLow.getTotalLength(), LT=refTop.getTotalLength();
  var badge=story.querySelector('.uni-badge'), statusEl=story.querySelector('.uni-status'), hint=story.querySelector('.uni-hint'), pop=sh.getElementById('pop'), spine=sh.getElementById('spine');
  function svg(tag,attrs,parent){var e=document.createElementNS(NS,tag);for(var a in attrs)e.setAttribute(a,attrs[a]);if(parent)parent.appendChild(e);return e;}

  // ---- mazes ----
  function rng(seed){return function(){seed=(seed*1664525+1013904223)>>>0;return seed/4294967296;};}
  function makeMaze(seed){
    var R=rng(seed), adj=[], seen=[], st=[0], i; for(i=0;i<MN*MN;i++)adj.push([]); seen[0]=1;
    while(st.length){
      var cur=st[st.length-1], x=cur%MN, y=(cur-x)/MN, nb=[];
      if(x<MN-1&&!seen[cur+1])nb.push(cur+1); if(x>0&&!seen[cur-1])nb.push(cur-1);
      if(y<MN-1&&!seen[cur+MN])nb.push(cur+MN); if(y>0&&!seen[cur-MN])nb.push(cur-MN);
      if(!nb.length){st.pop();continue;}
      var nx=nb[Math.floor(R()*nb.length)]; seen[nx]=1; adj[cur].push(nx); adj[nx].push(cur); st.push(nx);
    }
    var d='';
    for(i=0;i<MN*MN;i++){var cx_=i%MN, cy_=(i-cx_)/MN;
      if(cx_<MN-1&&adj[i].indexOf(i+1)<0) d+='M'+(MX+(cx_+1)*MC)+' '+(MY+cy_*MC)+'v'+MC;
      if(cy_<MN-1&&adj[i].indexOf(i+MN)<0) d+='M'+(MX+cx_*MC)+' '+(MY+(cy_+1)*MC)+'h'+MC;
    }
    return {adj:adj,d:d};
  }
  var HOLE=[-1,20,24,0,20];
  function distTo(adj,target){var d=[],q=[target],i;for(i=0;i<MN*MN;i++)d.push(99);d[target]=0;
    while(q.length){var c=q.shift();adj[c].forEach(function(nb){if(d[nb]>d[c]+1){d[nb]=d[c]+1;q.push(nb);}});}return d;}
  function cellXY(c){var x=c%MN;return [MX+(x+.5)*MC, MY+((c-x)/MN+.5)*MC];}

  // ---- build layers ----
  var CARDS=[[58,20,34,15],[8,48,28,17],[8,72,28,17],[80,110,40,17],[18,150,38,17],[18,173,38,13],[130,146,32,17],[128,118,38,15],[84,186,26,10]];
  var WIRES='M46 58H36M46 80H36M68 118H80M68 128H56V150M118 158H130M118 150V133H128M124 178V190H110';
  var PADS=[[46,58],[46,80],[68,118],[68,128],[118,158],[118,150],[124,178]];
  var layers=[], tracks=[], bands=[], wallsG=[], boardG=[], shades=[], mazes=[], pageG, go, dot;
  for(var i=0;i<N;i++){
    var el=document.createElement('div'); el.className='layer'+(i===0?' layer--base':''); stack.appendChild(el);
    var s=svg('svg',{viewBox:'0 0 200 200','aria-hidden':'true'},el);
    var mz=makeMaze(7+i*13); mazes.push(mz); mz.dist=HOLE[i]>=0?distTo(mz.adj,HOLE[i]):null;
    var g=svg('g',{},s); svg('rect',{'class':'walls',x:MX,y:MY,width:MC*MN,height:MC*MN,rx:5},g); svg('path',{'class':'walls',d:mz.d},g); if(HOLE[i]>=0){var hc=cellXY(HOLE[i]);svg('circle',{cx:hc[0],cy:hc[1],r:9.5,fill:'#0b3d3d',opacity:.82},g);svg('circle',{cx:hc[0]+1.5,cy:hc[1]+2,r:7,fill:'#062c2c'},g);} wallsG.push(g);
    if(i<N-1){
      var bg=svg('g',{opacity:0},s); boardG.push(bg); var sh=[]; shades.push(sh);
      svg('path',{'class':'wire',d:WIRES},bg);
      CARDS.forEach(function(c,ci){ if((ci+i)%5===4) return;
        svg('rect',{'class':'card'+((ci+i*2)%4===0?' on':''),x:c[0],y:c[1],width:c[2],height:c[3],rx:4},bg);
        sh.push({el:svg('rect',{x:c[0],y:c[1],width:c[2],height:c[3],rx:4,fill:'#0b3d3d',opacity:0},bg),x:c[0]+c[2]/2,y:c[1]+c[3]/2,h:0,shown:0});
        if(c[3]>14) svg('rect',{'class':'bar',x:c[0]+5,y:c[1]+5,width:c[2]*0.5,height:3,rx:1.5},bg);
      });
      PADS.forEach(function(p_){svg('circle',{'class':'pad',cx:p_[0],cy:p_[1],r:2.4},bg);});
    }
    if(i===N-1){
      pageG=svg('g',{opacity:0},s);
      svg('rect',{x:46,y:30,width:96,height:13,rx:4,fill:'#0b3d3d'},pageG);
      svg('rect',{x:46,y:57,width:124,height:6,rx:3,fill:'#e3e8e7'},pageG);
      svg('rect',{x:46,y:71,width:92,height:6,rx:3,fill:'#e3e8e7'},pageG);
      svg('rect',{x:120,y:98,width:58,height:60,rx:9,fill:'#e1f5ee'},pageG);
      var mk=svg('g',{transform:'translate(121 100) scale(0.56)'},pageG);
      svg('path',{transform:'translate(16.288 66.211) scale(0.0860 -0.0860)',fill:'#1f5f5f',d:'M103 412Q104 434 98.0 443.5Q92 453 78 453Q67 453 49.0 447.5Q31 442 20 435L4 488Q20 497 42.0 505.5Q64 514 89.5 519.5Q115 525 140 525Q186 525 205.0 496.5Q224 468 218 420L191 199L199 197L234 326Q247 373 261.5 410.0Q276 447 295.5 472.5Q315 498 343.5 511.5Q372 525 412 525Q465 525 500.5 499.0Q536 473 554.0 425.5Q572 378 572 310Q572 239 554.0 179.5Q536 120 502.5 76.5Q469 33 421.5 9.5Q374 -14 315 -14Q281 -14 249.5 -6.0Q218 2 200 11L187 -161L284 -175L277 -225L85 -227L69 -211L90 61ZM381 447Q362 447 347.5 437.5Q333 428 320.0 404.0Q307 380 292.5 336.5Q278 293 259 225L215 68Q233 59 255.0 53.0Q277 47 302 47Q335 47 361.0 67.0Q387 87 405.5 123.5Q424 160 433.5 209.5Q443 259 443 315Q443 341 440.5 364.0Q438 387 432.0 406.0Q426 425 413.5 436.0Q401 447 381 447Z'},mk);
      dot=svg('circle',{'class':'go',cx:77.86,cy:19.77,r:5.5,fill:'#cc5500'},mk);
      go=svg('rect',{'class':'go',x:46,y:151,width:58,height:18,rx:9,fill:'#006565'},pageG);
    }
    var dd=i===N-1?TOP:LOW;
    tracks.push(svg('path',{'class':'track',pathLength:1,d:dd},s));
    bands.push(svg('path',{'class':'band',d:dd,opacity:0},s));
    layers.push(el);
  }

  // route: layer 0, up right, layer 1 (reversed), up left, layer 2, up right, layer 3 (reversed), up left, top
  var segs=[], acc=0;
  for(i=0;i<N;i++){
    var len=i===N-1?LT:LP;
    segs.push({type:'L',i:i,start:acc,len:len,rev:i%2===1}); acc+=len;
    if(i<N-1){segs.push({type:'V',i:i,start:acc,len:V,q:i%2===0?PR:PL}); acc+=V;}
  }
  var TOTAL=acc, BAND=80, SPACING=TOTAL/4;

  var threads=[];
  for(var j=0;j<N-1;j++){var th=document.createElement('div');th.className='thread';stack.appendChild(th);threads.push(th);}
  var nodes=[];
  segs.filter(function(s){return s.type==='L'}).forEach(function(s,li){
    [0.2,0.5,0.8].forEach(function(f,n){
      var el=document.createElement('div');el.className='node';
      var t1=document.createElement('div'),t2=document.createElement('div');t1.className=t2.className='tail'; if(COL[li]){el.classList.add('has-c');el.style.setProperty('--c',COL[li]);}
      stack.appendChild(t2);stack.appendChild(t1);stack.appendChild(el);
      var c0=Math.floor(Math.random()*MN*MN), adj=mazes[li].adj;
      nodes.push({el:el,t1:t1,t2:t2,base:s.start+s.len*f,last:0,layer:li,cell:c0,prev:-1,next:-1,f:0,v:0,pause:0,fall:-1,fromL:li,fadeT:-1,toL:-1,born:0});
    });
  });
  var labels=LABELS.map(function(d){
    var el=document.createElement('div');el.className='label';
    el.innerHTML='<i></i><span class="dot"></span><span><b></b><span class="sub"><small class="before"></small><small class="after"></small></span></span>';
    el.querySelector('b').textContent=d[0]; var ci=LABELS.indexOf(d); if(COL[ci]){var ld=el.querySelector('.dot');ld.classList.add('has-c');ld.style.setProperty('--c',COL[ci]);}el.querySelector('.before').textContent=d[1];el.querySelector('.after').textContent=d[2];
    stage.appendChild(el);return el;
  });

  var k=1,cx=0,cy=0,scrollMode=false;
  function layout(){
    var w=stage.clientWidth, small=w<430, labelW=small?142:176, leader=small?14:38;
    k=Math.max(0.5,Math.min(1.18,(w-labelW-leader-14)/283));
    if(scrollMode){var oneCol=copy.getBoundingClientRect().bottom<=stage.getBoundingClientRect().top+4, avail=pinH()-(oneCol?copy.offsetHeight+40:0)-110; k=Math.max(0.42,Math.min(k,avail/((150+4*GAP_LOOSE*SIN+50))));}
    var h=Math.round((150+4*GAP_LOOSE*SIN+50)*k);
    stage.style.height=h+'px'; cx=6+141.5*k; cy=h/2;
    stack.style.left=(cx-100)+'px'; stack.style.top=(cy-100)+'px';
    stack.style.transform='scale3d('+k+','+k+','+k+') rotateX(58deg) rotateZ(-42deg)';
    pop.style.left=cx+'px'; pop.style.top=cy+'px'; pop.style.width=pop.style.height=(280*k)+'px'; pop.style.margin=(-140*k)+'px 0 0 '+(-140*k)+'px';
    var sy=cy-(2*GAP_TIGHT*SIN+75)*k; spine.style.left=(cx+141.5*k+6+leader+(small?6:8)+3)+'px'; spine.style.top=sy+'px'; spine.style.height=(h-sy)+'px';
    labels.forEach(function(l){l.style.left=(cx+141.5*k+6)+'px';l.style.setProperty('--leader',leader+'px');});
  }
  function pinH(){return Math.min(window.innerHeight,820);}
  function setMode(){
    story.style.setProperty('--uni-pin',pinH()+'px');
    scrollMode=!reduce&&!story.hasAttribute('data-auto');
    story.classList.toggle('is-scroll',scrollMode);
    if(hint) hint.style.display=scrollMode?'':'none';
  }

  function clamp(x){return x<0?0:x>1?1:x;}
  function sm(x){x=clamp(x);return x*x*(3-2*x);}
  function tf(i,x,y,c,gap){var a=ROT[i]*c*RAD, dx=x-100, dy=y-100, al=TX[i]*RAD, be=TY[i]*RAD;
    var x1=dx*Math.cos(be), z1=-dx*Math.sin(be), y2=dy*Math.cos(al)-z1*Math.sin(al), z2=dy*Math.sin(al)+z1*Math.cos(al);
    return [100+x1*Math.cos(a)-y2*Math.sin(a)+OFF[i][0]*c, 100+x1*Math.sin(a)+y2*Math.cos(a)+OFF[i][1]*c, (i-2)*gap+z2];}
  function point(s,c,gap){
    s=((s%TOTAL)+TOTAL)%TOTAL;
    for(var n=0;n<segs.length;n++){var g=segs[n]; if(s<g.start+g.len||n===segs.length-1){
      var u=Math.max(0,Math.min(g.len,s-g.start));
      if(g.type==='V') return [g.q[0],g.q[1],(g.i-2+u/V)*gap];
      var p=(g.i===N-1?refTop:refLow).getPointAtLength(g.rev?g.len-u:u);
      return tf(g.i,p.x,p.y,c,gap);
    }}
  }
  var DIRS=[[1,0],[-1,0],[0,1],[0,-1]], TX=[0,0,0,0,0], TY=[0,0,0,0,0], tiltDir=[0,1,2,3,0], tiltT=[0.4,0.9,0.2,1.1,0.6];
  function onLayer(i){var c_=0;nodes.forEach(function(m){if(m.layer===i&&m.fall<0&&m.fadeT<0)c_++;});return c_;}
  function refill(i){
    // keep at least 3 marbles on every board: borrow the oldest one from the fullest board
    if(snapped||onLayer(i)>=3) return;
    var best=-1,bc=3; for(var j_=0;j_<N;j_++){var c_=onLayer(j_); if(j_!==i&&c_>bc){bc=c_;best=j_;}}
    if(best<0) return;
    var pool=nodes.filter(function(m){return m.layer===best&&m.fall<0&&m.fadeT<0;}).sort(function(a,b_){return a.born-b_.born;});
    if(pool.length){pool[0].fadeT=0;pool[0].toL=i;}
  }
  function stepTilt(i,dt,amp){
    tiltT[i]-=dt;
    if(tiltT[i]<=0){ tiltT[i]=1.5+Math.random()*1.5; refill(i); var d=Math.floor(Math.random()*4), dd_=mazes[i].dist;
      if(dd_&&Math.random()<0.35){ var on=nodes.filter(function(m){return m.layer===i&&m.fall<0;});
        if(on.length){var m=on[Math.floor(Math.random()*on.length)], best=-1, bd=dd_[m.cell];
          mazes[i].adj[m.cell].forEach(function(nb){if(dd_[nb]<bd){bd=dd_[nb];best=nb;}});
          if(best>=0){var df=best-m.cell; d=df===1?0:df===-1?1:df===MN?2:3;}}}
      tiltDir[i]=d; }
    var D_=DIRS[tiltDir[i]], kx=Math.min(1,dt*2.2);
    TY[i]+=(D_[0]*3.2*amp-TY[i])*kx; TX[i]+=(-D_[1]*3.2*amp-TX[i])*kx;
  }
  function stepMouse(n,dt){
    if(n.fadeT>=0){var was=n.fadeT; n.fadeT+=dt;
      if(was<0.3&&n.fadeT>=0.3){n.layer=(n.toL>=0?n.toL:N-1);n.toL=-1;n.cell=Math.floor(Math.random()*12);n.next=-1;n.f=0;n.v=0;n.born=clock;}
      if(n.fadeT>=0.6)n.fadeT=-1; if(n.fadeT>=0&&n.fadeT<0.3)return;}
    if(n.fall>=0){n.fall+=dt/0.55; if(n.fall>=1){n.fall=-1;n.v=0;
        if(n.layer===0){var low=nodes.filter(function(m){return m.layer===0&&m.fall<0&&m.fadeT<0&&m!==n;});
          if(low.length>=4){low.sort(function(a,b_){return a.born-b_.born;});low[0].fadeT=0;low[0].toL=N-1;}}
      } return;}
    var D_=DIRS[tiltDir[n.layer]], want=n.cell+D_[0]+D_[1]*MN;
    if(n.next<0){
      var x=n.cell%MN, okx=!(D_[0]===1&&x===MN-1)&&!(D_[0]===-1&&x===0);
      if(okx&&mazes[n.layer].adj[n.cell].indexOf(want)>=0){n.next=want;n.f=0;} else {n.v=0;return;}
    } else if(n.next-n.cell===-(D_[0]+D_[1]*MN)){ var tmp=n.cell;n.cell=n.next;n.next=tmp;n.f=1-n.f;n.v=0; }
    n.v=Math.min(4,n.v+6*dt); n.f+=n.v*dt;
    if(n.f>=1){ n.cell=n.next; n.next=-1; n.f=0;
      if(n.cell===HOLE[n.layer]&&!snapped&&onLayer(n.layer)>=3){n.fromL=n.layer;n.layer-=1;n.fall=0;n.v=0;n.born=clock;}
    }
  }

  // ---- state ----
  var p=0, auto=-1, snapped=false, tau=0, gap0=GAP_LOOSE, c0=1, b=0, e=0, D=0, clock=0, connected=false, curGap=GAP_LOOSE, curC=1;
  function readScroll(){
    var r=story.getBoundingClientRect(), span=story.offsetHeight-pinH();
    return span>0?clamp(-r.top/span):0;
  }
  function render(dt){
    clock+=dt;
    if(scrollMode) p=readScroll(); else if(auto>=0){auto+=dt; p=hold?0:clamp((auto-1.6)/2.6);}
    var q=clamp(p/0.46), gapL=GAP_LOOSE-18*sm(q), cL=1-0.7*sm(q);
    if(!snapped&&p>=0.46){snapped=true;tau=0;gap0=curGap;c0=curC;tilt0=curTilt.slice();b=1;pop.classList.remove('fire');void pop.offsetWidth;pop.classList.add('fire');}
    else if(snapped&&p<0.32){snapped=false;}
    if(snapped) tau+=dt; else b=Math.max(0,b-dt/0.5);
    var spring=Math.exp(-7*tau)*Math.cos(13*tau);
    var gap=(GAP_TIGHT+(gap0-GAP_TIGHT)*spring)*b+gapL*(1-b), c=(c0*spring)*b+cL*(1-b);
    curGap=gap;curC=c;
    var target=snapped&&tau>0.1?1:0; e+=Math.max(-dt/0.45,Math.min(dt/0.55,target-e)); var es=sm(e);
    var speed=0;
    if(e>=1){speed=26+270*Math.pow(Math.sin(Math.PI*(tau+1.2)/6),2);D+=speed*dt;} else if(e<=0) D=0;
    var sb=tau*70;

    for(var i=0;i<N;i++){
      if(dt>0) stepTilt(i,dt,Math.max(0,Math.min(1,c)));
      layers[i].style.transform='translate3d('+OFF[i][0]*c+'px,'+OFF[i][1]*c+'px,'+(i-2)*gap+'px) rotateZ('+ROT[i]*c+'deg) rotateX('+TX[i].toFixed(2)+'deg) rotateY('+TY[i].toFixed(2)+'deg)';
      var pr=sm((e-i*0.08)/0.6);
      tracks[i].style.strokeDashoffset=(i%2===1?-(1-pr):(1-pr));
      wallsG[i].setAttribute('opacity',1-es);
      var sg=segs[i*2], u=sb-sg.start;
      bands[i].setAttribute('opacity',e>=1?0.95:0);
      bands[i].style.strokeDasharray=BAND+' '+(SPACING-BAND);
      bands[i].style.strokeDashoffset=sg.rev?(u-sg.len):-(u-BAND);
      var ang=(tilt0[i]*spring)*b+TILT[i]*(1-1.6*sm(q))*(1-b); curTilt[i]=ang;
      labels[i].style.transform='translateY(-50%) rotate('+ang.toFixed(2)+'deg)';
      labels[i].style.top=(cy-(i-2)*gap*SIN*k+OFF[i][1]*c*0.3*k)+'px';
    }
    var ph=((tau+1.2)%6)/6, br=e>=1?Math.pow(Math.sin(Math.PI*ph),2):0;
    spine.style.transform='scaleY('+es+')'; spine.style.backgroundPosition='0 '+(ph*(spine.offsetHeight+140)-70)+'px';
    dot.style.transform='scale('+(1+0.45*br)+')'; go.style.transform='scale('+(1+0.05*br)+')';
    pageG.setAttribute('opacity',es); for(var bi=0;bi<boardG.length;bi++) boardG[bi].setAttribute('opacity',sm((e-0.25-bi*0.06)/0.6));
    for(var j=0;j<N-1;j++){
      var qq=j%2===0?PR:PL, sv=segs[j*2+1], uu=(((sb-sv.start)%SPACING)+SPACING)%SPACING;
      threads[j].style.height=gap+'px';
      threads[j].style.opacity=es>0?1:0;
      threads[j].style.backgroundPosition='0 '+(e>=1?(uu-46)*gap/V:-200)+'px';
      threads[j].style.transform='translate3d('+qq[0]+'px,'+qq[1]+'px,'+(j-2)*gap+'px) rotateZ(42deg) rotateX(90deg) scaleY('+es+')';
    }
    var tailA=clamp((speed-120)/260);
    nodes.forEach(function(n){
      if(e<1&&dt>0) stepMouse(n,dt);
      var a=cellXY(n.cell), bb=n.next<0?a:cellXY(n.next), mp=tf(n.layer,a[0]+(bb[0]-a[0])*n.f,a[1]+(bb[1]-a[1])*n.f,c,gap);
      if(n.fall>=0){var ft=clamp(n.fall), up=tf(n.fromL,a[0],a[1],c,gap), lo=tf(n.layer,a[0],a[1],c,gap);
        mp=[up[0]+(lo[0]-up[0])*ft, up[1]+(lo[1]-up[1])*ft, up[2]+(lo[2]-up[2])*ft*ft];}
      var mo=n.fadeT<0?1:Math.abs(n.fadeT-0.3)/0.3;
      var s=(((n.base+D)%TOTAL)+TOTAL)%TOTAL;
      if(s<n.last-TOTAL/2&&e>=1) arrive();
      n.last=s;
      var rp=point(s,c,gap);
      if(e>=1){ for(var gi=0;gi<segs.length;gi+=2){var sg2=segs[gi]; if(s>=sg2.start&&s<sg2.start+sg2.len&&sg2.i<N-1){
        var u2=s-sg2.start, lp=refLow.getPointAtLength(sg2.rev?sg2.len-u2:u2), arr=shades[sg2.i];
        for(var ai=0;ai<arr.length;ai++){var dx2=arr[ai].x-lp.x, dy2=arr[ai].y-lp.y; if(dx2*dx2+dy2*dy2<28*28) arr[ai].h=1;}
        break; }}}
      n.el.style.transform='translate3d('+(mp[0]+(rp[0]-mp[0])*es)+'px,'+(mp[1]+(rp[1]-mp[1])*es)+'px,'+(mp[2]+(rp[2]-mp[2])*es+1)+'px)';
      var fade=Math.min(1,s/22,(TOTAL-s)/22);
      n.el.style.opacity=(1-es)*mo+fade*es;
      if(tailA>0.02&&s>40){
        var p1=point(s-13,c,gap), p2=point(s-27,c,gap);
        n.t1.style.transform='translate3d('+p1[0]+'px,'+p1[1]+'px,'+(p1[2]+1)+'px)'; n.t1.style.opacity=0.5*tailA*fade;
        n.t2.style.transform='translate3d('+p2[0]+'px,'+p2[1]+'px,'+(p2[2]+1)+'px) scale(.7)'; n.t2.style.opacity=0.25*tailA*fade;
      } else {n.t1.style.opacity=0;n.t2.style.opacity=0;}
    });
    for(var si=0;si<shades.length;si++) for(var sj=0;sj<shades[si].length;sj++){var S=shades[si][sj];
      if(S.h>0||S.shown>0){var o=e>=1?S.h*S.h*0.05:0; S.el.setAttribute('opacity',o.toFixed(3)); S.shown=o; S.h=Math.max(0,S.h-dt/0.55);}}
    var now=e>0.5;
    if(now!==connected){connected=now;scene.classList.toggle('is-connected',now);story.classList.toggle('is-connected',now);badge.textContent=now?TXT.uni:TXT.solo;statusEl.textContent=now?TXT.s2:TXT.s1;if(window.__uniLine)window.__uniLine();}
  }
  function arrive(){}

  var playing=true, visible=true, raf=0, prev=0;
  function frame(ts){ raf=0; var dt=prev?Math.min(0.05,(ts-prev)/1000):0; prev=ts; render(dt); loop(); }
  function loop(){ if(!raf&&playing&&visible&&!reduce) raf=requestAnimationFrame(frame); else if(!(playing&&visible)) prev=0; }

  setMode(); layout();
  if(reduce&&hold){ render(0); }
  else if(reduce){ p=1;snapped=true;tau=50;b=1;e=1;gap0=GAP_TIGHT;c0=0; render(0); }
  else{
    render(0);
    if('IntersectionObserver' in window){ new IntersectionObserver(function(en){visible=en[0].isIntersecting; if(!scrollMode&&!visible){auto=0;snapped=false;tau=0;b=0;e=0;D=0;render(0);} if(visible&&!scrollMode&&auto<0)auto=0; prev=0; loop();},{threshold:0.25}).observe(stage); }
    else if(!scrollMode) auto=0;
    loop();
  }
  window.addEventListener('resize',function(){setMode();layout();if(reduce)render(0);pageLine();});
  var bp=story.querySelector('.uni-pause');
  if(bp) bp.addEventListener('click',function(){playing=!playing;bp.textContent=playing?bp.getAttribute('data-pause'):bp.getAttribute('data-play');prev=0;loop();});

  // ---- thread from the hero laptop down to the stack ----
  var src=document.querySelector(story.getAttribute('data-from')||'.lp-base'), L={};
  function mkLine(cls,parent){var d=document.createElement('div');d.className='uni-line '+cls;parent.appendChild(d);return d;}
  if(src){L.v1=mkLine('',document.body);L.h=mkLine('',document.body);L.v2=mkLine('uni-line--dim',document.body);L.lit=mkLine('',L.v2);L.lit.style.cssText='left:0;top:0;width:100%';
    L.c1=mkLine('uni-line--dim',pin);L.c2=mkLine('uni-line--dim',pin);}
  var v2top=0,v2len=0;
  function pageLine(){
    if(!src) return;
    var sy=window.scrollY, sx=window.scrollX, a=src.getBoundingClientRect(); if(!a.width&&!a.height&&src.parentElement) a=src.parentElement.getBoundingClientRect();
    var hide=!a.width&&!a.height; L.v1.style.display=L.h.style.display=L.v2.style.display=hide?'none':''; if(hide) a={left:0,width:0,bottom:0};
    var s=story.getBoundingClientRect(), p_=pin.getBoundingClientRect(), sp=spine.getBoundingClientRect();
    var dw=document.documentElement.clientWidth, gx=Math.min(dw-9, s.right+30), x0=a.left+a.width/2+sx, y0=a.bottom+sy, y1=y0+26, yEnd=s.top+sy;
    function box(el,x,y,w,h){el.style.left=x+'px';el.style.top=y+'px';el.style.width=w+'px';el.style.height=h+'px';}
    box(L.v1,x0-1,y0,2,26); box(L.h,Math.min(x0,gx)-1,y1-1,Math.abs(gx-x0)+2,2); box(L.v2,gx-1,y1,2,Math.max(0,yEnd-y1));
    v2top=y1; v2len=Math.max(0,yEnd-y1);
    var sTop=sp.top-p_.top, sX=sp.left+sp.width/2-p_.left, gX=gx-p_.left;
    box(L.c1,gX-1,0,2,sTop+1); box(L.c2,Math.min(sX,gX)-1,sTop-1,Math.abs(gX-sX)+2,2);
    lineScroll();
  }
  function lineScroll(){
    if(!src) return;
    var lit=Math.max(0,Math.min(v2len,window.scrollY+window.innerHeight*0.6-v2top));
    L.lit.style.height=lit+'px';
    var on=lit>=v2len-1; L.c1.classList.toggle('uni-line--dim',!on); L.c2.classList.toggle('uni-line--dim',!on);
  }
  window.__uniLine=pageLine;
  window.addEventListener('scroll',lineScroll,{passive:true});
  window.addEventListener('load',function(){layout();pageLine();});
  if('ResizeObserver' in window) new ResizeObserver(function(){pageLine();}).observe(document.body);
  setTimeout(function(){layout();pageLine();},600);
  pageLine();
 });
})();
