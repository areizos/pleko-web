/* Concept: 4 paper layers. Chaos (offset, tangled) -> order (aligned, drifting together). Nodes run along each layer and jump up between layers. */
(function(){
  var root=document.querySelector('.ch');if(!root)return;
  var stage=root.querySelector('.ch-stage'),box=root.querySelector('.ch-box'),labs=root.querySelector('.ch-labels'),btn=root.querySelector('.ch-toggle');
  var still=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var P=[
    [[.12,.2],[.12,.5],[.45,.5],[.45,.8],[.8,.8]],
    [[.8,.8],[.8,.5],[.5,.5],[.5,.25],[.2,.25]],
    [[.2,.25],[.2,.6],[.55,.6],[.55,.85],[.85,.85]],
    [[.85,.85],[.85,.4],[.6,.4],[.6,.18],[.3,.18]]
  ];
  var OFF=[[-.13,.07,-14],[.15,-.1,11],[-.1,-.11,-9],[.13,.1,16]];
  var NL=P.length,DZ_FAR=112,rnd=function(a,b){return a+Math.random()*(b-a)};
  function len(p){var s=0;for(var i=1;i<p.length;i++)s+=Math.abs(p[i][0]-p[i-1][0])+Math.abs(p[i][1]-p[i-1][1]);return s}
  function at(p,u){var L=len(p),d=u*L;for(var i=1;i<p.length;i++){var a=p[i-1],b=p[i],l=Math.abs(b[0]-a[0])+Math.abs(b[1]-a[1]);if(d<=l||i==p.length-1){var f=l?Math.min(d/l,1):1;return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]}d-=l}return p[p.length-1]}
  function el(c,par,css){var e=document.createElement('div');e.className=c;if(css)e.style.cssText=css;par.appendChild(e);return e}
  var layers=[],amb=[],extras=[],beams=[],pk=[];
  for(var i=0;i<NL;i++){
    var l=el('ch-l'+(i==0?' base':''),box);layers.push(l);var p=P[i];
    for(var k=1;k<p.length;k++){var a=p[k-1],b=p[k];
      if(a[1]==b[1])el('ch-s',l,'left:'+Math.min(a[0],b[0])*100+'%;top:'+a[1]*100+'%;width:'+Math.abs(b[0]-a[0])*100+'%;height:2px;margin-top:-1px');
      else el('ch-s',l,'left:'+a[0]*100+'%;top:'+Math.min(a[1],b[1])*100+'%;height:'+Math.abs(b[1]-a[1])*100+'%;width:2px;margin-left:-1px')}
    p.forEach(function(q,k){var j=(k==0&&i>0)||(k==p.length-1&&i<NL-1),fin=(k==p.length-1&&i==NL-1);
      var s=el('ch-n'+(j?' j':'')+(fin?' fin':''),l,'left:'+q[0]*100+'%;top:'+q[1]*100+'%');if(fin)layers[i].fin=s});
    var d=[];for(var k=0;k<2;k++)d.push(el('ch-d',l));amb.push(d);
    var ex=[];for(var k=0;k<5;k++){ex.push(el('ch-x'+(k==4?' err':''),l,'left:'+rnd(-.1,.7)*100+'%;top:'+rnd(.05,.95)*100+'%;width:'+rnd(.35,.75)*100+'%;transform:rotate('+rnd(-70,70)+'deg)'))}
    extras.push(ex);
  }
  for(var j=0;j<NL-1;j++){beams.push({e:el('ch-beam',box),op:0,h:0})}
  for(var q=0;q<2;q++)pk.push(el('ch-pk',box));
  var labTxt=['1|Lo que llega|datos y mensajes','2|Tus herramientas|las que ya usas','3|Un paso de IA|con revisión humana','✓|Hecho|y avisado'];
  var lab=labTxt.map(function(t){t=t.split('|');var li=document.createElement('li');li.innerHTML='<span class="em">'+t[0]+'</span><span><b>'+t[1]+'</b><small>'+t[2]+'</small></span>';labs.appendChild(li);return li});
  var T_LAYER=1.5,T_JUMP=.9,T_REST=1.4,PL=P.map(len);
  var cycle=0;PL.forEach(function(x){cycle+=x*T_LAYER});cycle+=(NL-1)*T_JUMP+T_REST;
  function journey(tm){
    var u=((tm%cycle)+cycle)%cycle;
    for(var i=0;i<NL;i++){var d=PL[i]*T_LAYER;
      if(u<d){var xy=at(P[i],u/d);return{x:xy[0],y:xy[1],z:i,j:-1}}u-=d;
      if(i<NL-1){if(u<T_JUMP){var xy2=P[i][P[i].length-1],f=u/T_JUMP;f=f*f*(3-2*f);return{x:xy2[0],y:xy2[1],z:i+f,j:i,f:f}}u-=T_JUMP}}
    return{x:P[NL-1][4][0],y:P[NL-1][4][1],z:NL-1,j:-1,rest:true}
  }
  var c=1,cT=1,t0=performance.now(),run=true,L=0,flashAt=-9,lastRest=false;
  function size(){L=box.offsetWidth;var h=L*.75,H=h+(NL-1)*DZ_FAR*.848,w=L*1.414;stage.style.height=H+'px';
    box.style.left=(stage.offsetWidth-L)/2-(labs.offsetWidth/2)+'px';box.style.top=(H-h/2-L/2)+'px';stage._H=H;stage._h=h;stage._w=w}
  function frame(now){
    var tm=still?7:(now-t0)/1000;
    if(!still){var step=.016*.45;if(tm>3.4&&!root._manual)cT=0;if(btn){var lb=cT?'Poner orden':'Ver el caos';if(btn._l!==lb){btn._l=lb;btn.textContent=lb;btn.setAttribute('aria-pressed',cT?'true':'false')}}c+=(cT-c)*.045;if(Math.abs(cT-c)<.002)c=cT}else{c=0}
    var d=(Math.sin(tm*.5)+1)/2,dz=(1-c)*(56+40*d)+c*DZ_FAR;
    var H=stage._H,h=stage._h;
    for(var i=0;i<NL;i++){var o=OFF[i];
      layers[i].style.transform='translate3d('+o[0]*c*L+'px,'+o[1]*c*L+'px,'+i*dz+'px) rotateZ('+o[2]*c+'deg)';
      lab[i].style.top=(H-h/2-i*dz*.848-22)+'px';
      var sp=.9+i*.23;
      for(var k=0;k<2;k++){var dd=amb[i][k],ph=k*.5,u=Math.abs(((tm*.11*sp+ph)%2)-1);
        var a=at(P[i],u),bx=.5+.42*Math.sin(tm*(1.1+i*.4+k*.7)+k*2.3),by=.5+.42*Math.sin(tm*(1.5+k*.6)+i*1.7),x=a[0]*(1-c)+bx*c,y=a[1]*(1-c)+by*c;
        dd.style.left=x*100+'%';dd.style.top=y*100+'%';dd.className='ch-d'+(c>.4&&k==1?' err':'')}
      for(var k=0;k<5;k++)extras[i][k].style.opacity=c*(k==4?.9:.6)}
    var any=false;beams.forEach(function(b){b._a=false});
    for(var n=0;n<2;n++){var e=pk[n];
      if(c>.05){e.style.opacity=0;continue}
      var r=journey(tm+n*cycle/2),zi=Math.floor(r.z),zf=r.z-zi,z=(zi+zf)*dz+2;
      var pxs=r.x*L,pys=r.y*L,ps=L*.05;
      e.style.width=e.style.height=ps+'px';e.style.opacity=1;
      e.style.transform='translate3d('+(pxs-ps/2)+'px,'+(pys-ps/2)+'px,'+z+'px)';
      if(r.j>=0){var b=beams[r.j];b._a=true;b.op=1;b.h=r.f*dz;b.x=r.x*L;b.y=r.y*L;b.z=r.j*dz}
      if(r.rest&&n==0&&!lastRest){flashAt=tm}if(n==0)lastRest=!!r.rest}
    beams.forEach(function(b,j){if(!b._a){b.op*=.94;b.h=dz;b.x=P[j][P[j].length-1][0]*L;b.y=P[j][P[j].length-1][1]*L;b.z=j*dz}
      b.e.style.opacity=c>.05?0:b.op*.7;b.e.style.height=b.h+'px';b.e.style.transform='translate3d('+(b.x-1)+'px,'+b.y+'px,'+(b.z+2)+'px) rotateX(90deg)'});
    layers[NL-1].fin.classList.toggle('flash',tm-flashAt<.9&&c<.05);
    if(run&&!still)requestAnimationFrame(frame)
  }
  size();window.addEventListener('resize',size);
  if(btn)btn.addEventListener('click',function(){root._manual=true;cT=cT?0:1});
  if('IntersectionObserver' in window)new IntersectionObserver(function(es){var v=es[0].isIntersecting;if(v&&!run){run=true;requestAnimationFrame(frame)}run=v;},{threshold:.1}).observe(root);
  if(still){frame(0)}else requestAnimationFrame(frame);
})();
