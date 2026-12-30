'use strict';
(()=>{
 const gallery=$('.journey'),stage=$('.stage'),sky=$('.sky'),motion=$('#motion'),canvas=$('#universe');
 const cards=all('.scene'),tabs=all('.selector button'),orbit=$('.orbit'),hint=$('.scrollhint');
 const reduced=matchMedia('(prefers-reduced-motion:reduce)'),small=matchMedia('(max-width:600px)');
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(n,b));
 const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
 const count=cards.length,wrap=x=>((x%count)+count)%count;
 const nearest=x=>wrap(x+count/2)-count/2;
 let w,h,span,inline,paused=root.hasAttribute('data-paused')||reduced.matches;
 let target=0,scroll=0,active=-1,visible=true,handle=0,prev=0,time=0,px=0,py=0,dx=0,dy=0,dpr=1;
 const gl=canvas.getContext('webgl',{alpha:true,antialias:false,depth:false,powerPreference:'low-power'});
 function engine(){
  if(!gl)return;
  const vertex=`precision highp float;
  attribute vec4 a; uniform vec2 screen; uniform vec2 pointer;
  uniform float clock,drift,dpi,narrow;
  varying vec4 color;
  void main(){
    float ratio=screen.y/screen.x;
    vec3 warm=vec3(1.,.36,.54), cool=vec3(.31,.57,1.);
    float pi=3.14159265;
    float star=step(.89,a.w);
    
    if(star>.5){
      float z=1.+a.z*2.1;
      vec2 xy=(a.xy-.5)*2.22;
      xy.x+=.018*sin(clock*.16+a.z*20.);
      xy.y+=.016*cos(clock*.21+a.y*25.);
      xy+=pointer*.028/z;
      gl_Position=vec4(xy,0.,1.);
      gl_PointSize=dpi*mix(.7,2.9,pow(a.z,6.));
      color=vec4(mix(vec3(.42,.55,1.),vec3(1.,.78,.85),a.y),.15+.34*pow(sin(clock*.46+a.x*330.),2.));
    }else{
      float f=fract(a.y+clock*(.011+.009*a.w)+.18*drift);
      float strand=step(.455,a.w);
      float hue=.5+.43*cos(a.w*6.6+f*3.6+clock*.13);
      vec3 rgb=mix(warm,cool,hue);
      float y=(f-.5)*2.55;
      float angle=f*14.4+clock*.43+drift*5.6+strand*pi;
      float fuzz=pow(a.z,3.);
      float radius=.34+.04*drift+.05*sin(f*23.+clock*.5)+fuzz*(.39+.1*drift);
      angle+=(a.x-.5)*(.66+fuzz*5.);
      float z=cos(angle)*radius;
      float x=sin(angle)*radius;
      float end=1.-smoothstep(.02,.38,f);
      x*=1.+end*2.;
      float depth=1./(1.5-z*.52);
      vec2 xy=vec2(x*min(1.14,ratio),y)*depth;
      xy.x+=pointer.x*z*.11;
      xy.y+=pointer.y*z*.06;
      vec2 ct=vec2(0.0,-0.015);
      vec2 p=xy*1.77+ct;
      gl_Position=vec4(p,0.,1.);
      float intensity=pow(.5+.5*sin(a.z*440.+a.y+clock*1.16),2.);
      gl_PointSize=clamp(dpi*depth*(.9+3.*intensity+3.*pow(a.x,50.))*(1.45+.21*drift),1.,9.);
      float alpha=(.12+.55*intensity)*mix(.88,1.,drift)*smoothstep(.0,.09,f)*(1.-smoothstep(.85,1.,f));
      color=vec4(mix(rgb,vec3(1.),pow(a.x,17.)*.81),alpha);
    }
  }`;
  const frag=`precision mediump float;
    varying vec4 color;
    void main(){ vec2 p=gl_PointCoord*2.-1.;float glow=max(0.,1.-dot(p,p));gl_FragColor=vec4(color.rgb*color.a*glow*glow,glow*color.a);}`;
  const prog=gl.createProgram();
  for(const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,frag]]){
   const shader=gl.createShader(kind);gl.shaderSource(shader,src);gl.compileShader(shader);
   if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return;
   gl.attachShader(prog,shader);
  }
  gl.linkProgram(prog);if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return;
  gl.useProgram(prog);
  const loc=n=>gl.getUniformLocation(prog,n);
  const [screen,pointer,clock,drift,dpi,compact]=['screen','pointer','clock','drift','dpi','narrow'].map(loc);
  let seed=3348;
  const data=new Float32Array(38500*4);
  for(let i=0;i<data.length;i++){seed=(seed*16807)%2147483647;data[i]=seed/2147483647}
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
  const pos=gl.getAttribLocation(prog,'a');gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,4,gl.FLOAT,false,0,0);
  gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);gl.clearColor(0,0,0,0);
  return t=>{
   gl.viewport(0,0,canvas.width,canvas.height);gl.clear(gl.COLOR_BUFFER_BIT);
   gl.uniform2f(screen,w,h);gl.uniform2f(pointer,px,py);gl.uniform1f(clock,time);gl.uniform1f(drift,t);gl.uniform1f(dpi,dpr);
   gl.uniform1f(compact,small.matches?1:0);gl.drawArrays(gl.POINTS,0,small.matches?14000:38500);
  };
 }
  // Software-rendered perspective projection for browsers without WebGL.
 function fallback(){
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  const rand=n=>(Math.sin(n*343.121+44.78)*48931.485%1+1)%1;
  const pts=Array.from({length:6000},(_,i)=>[rand(i*7),rand(i*7+1),rand(i*7+2),rand(i*7+3)]);
  const colors=['#ff75a6','#ffb498','#a18aff','#6daaff','#fbe1ff'];
  let last=-1;
  return t=>{
   if(!paused&&Math.abs(last-time)<.027&&Math.abs(target-scroll)<.001)return;
   last=time;
   ctx.setTransform(dpr,0,0,dpr,0,0);ctx.clearRect(0,0,w,h);
   const narrow=small.matches,S=Math.min(w,h)*1.12;
   const cx=w*.5,cy=h*.5;
   ctx.globalCompositeOperation='lighter';
   const total=narrow?2700:6000;
   for(let i=0;i<total;i++){
    const [a,b,c,d]=pts[i];
    const pulse=.5+.5*Math.sin(c*40+time*1.45);
    if(i<total*.11){
     ctx.fillStyle=colors[i%5];ctx.globalAlpha=.14+.34*pulse;
     const r=c*c*1.6+.35;
     ctx.fillRect(a*w+px*c*14+Math.sin(time*.2+b*40)*3,b*h+py*c*12+Math.sin(time*.21+c)*6,r,r);
    }else{
     const f=(b+time*(.019+.015*d)+.08*t)%1;
     const fuzz=c*c*c;
     const angle=f*14.4+time*.43+t*5.6+Math.PI*(i%2)+(a-.5)*(.66+fuzz*6);
     const R=.34+.04*t+.055*Math.sin(23*f+time*.6)+fuzz*(.39+.1*t);
     const z=R*Math.cos(angle),depth=1/(1.4-z*.5);
     const x=cx+S*depth*(Math.sin(angle)*R+px*z*.17);
     const y=cy+(f-.5)*h*(2.46)*depth+py*z*17;
     const size=(.6+.8*pulse+a*a)*depth*(1.57+t*.4);
     ctx.fillStyle=colors[i%5];
     ctx.globalAlpha=(.17+.58*pulse)*(.89+.11*t)*clamp(f*10)*clamp((1-f)*9);
     ctx.fillRect(x,y,size,size);
    }
   }
  };
 }
 let draw=gl?engine():fallback();
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();draw=null});
 canvas.addEventListener('webglcontextrestored',()=>{draw=engine();wake()});

 // Three flowing ribbons orbit the same axis as the particle field.
 // Draw at a limited resolution so touch and scroll stay responsive.
 const veil=document.createElement('canvas');
 sky.prepend(veil);
 const ribbon=veil.getContext('2d');
 function filaments(){
  if(!ribbon)return;
  const W=veil.width,H=veil.height,t=time*.4+scroll*.87;
  const spread=Math.min(W*.44,H*.73);
  ribbon.clearRect(0,0,W,H);ribbon.globalCompositeOperation='lighter';
  for(let m=0;m<3;m++){
   const a=t+m*2.094,glow=ribbon.createLinearGradient(0,0,0,H);
   const colors=[['#59bfff','#a585ff','#ff619c'],['#f098ca','#9157ff','#4abfff'],['#ff5489','#935bff','#ffad71']][m];
   glow.addColorStop(0,colors[0]);glow.addColorStop(.52,colors[1]);glow.addColorStop(1,colors[2]);
   ribbon.strokeStyle=glow;
   const bands=small.matches?15:24;
   for(let j=-2;j<bands;j++){
    const f=j<0?.52:j/bands,phase=a+(f-.5)*.94;
    ribbon.beginPath();
    for(let k=0;k<=103;k++){
     const u=k/103,b=phase+u*6.9;
     const z=Math.cos(b);
     const p=1/(1-.27*z);
     const radius=.68+.145*Math.sin(u*11+f*3+t)+.072*Math.cos(b*2+f*7);
     const x=W*.5+spread*(Math.sin(b)*radius+.08*Math.cos(u*19+f*4-t)+px*.06*z)*p;
     const y=H*((u-.5)*1.4+.5+.094*z+.056*Math.sin(u*9+t+f*4));
     ribbon.lineTo(x,y);
    }
    ribbon.lineWidth=j<0?(j===-2?61:24):j%6===0?1.55:.74;
    ribbon.globalAlpha=j<0?.038:.074+.21*Math.pow(Math.sin(phase*2+f*4+time*.31),4);
    ribbon.stroke();
   }
  }
 }

 // Project a different parametric surface for each glass cover. Each path
 // traces one fibre, with perspective and depth-dependent illumination.
 const palettes=[
  ['#ffa8cd','#ffd9fb','#a695ff','#99c9ff'],
  ['#4476ff','#79c9ff','#dffaff','#a785ff'],
  ['#22dddc','#b4ffe1','#77ccff','#6e80ff'],
  ['#ffa861','#ffe5a5','#fba0a0','#de7fff'],
  ['#ff93ec','#c1abff','#a6eaff','#5286ff'],
  ['#ff7097','#ffc28a','#ffe2d7','#ff7fd5']
 ];
 const covers=cards.map((c,i)=>{
  const surface=c.querySelector('canvas');
  const ctx=surface.getContext('2d');
  surface.width=800;surface.height=530;
  let last=-1;
  const TAU=2*Math.PI,sin=Math.sin,cos=Math.cos;
  const samples=122,points=Array.from({length:samples+1},(_,k)=>{
   const u=k/samples*TAU;
   return [cos(u),sin(u),cos(2*u),sin(2*u),cos(3*u),sin(3*u),u];
  });
  return (now)=>{
   if(!ctx||Math.abs(last-now)<.062)return;
   last=now;
   ctx.clearRect(0,0,800,530);
   const colors=palettes[i],angle=.35*sin(now*.31+i)+i*.71;
   const ca=cos(angle),sa=sin(angle),ax=.34+.28*sin(now*.44+i),cx=cos(ax),sx=sin(ax);
   const gradient=ctx.createLinearGradient(110,470,700,30);
   colors.forEach((v,k)=>gradient.addColorStop(k/3,v));
   ctx.globalCompositeOperation='lighter';ctx.strokeStyle=gradient;
   for(let j=0;j<74;j++){
    const v=j*TAU/74,sv=sin(v),cv=cos(v);ctx.beginPath();
    let X,Y,Z;
    for(const [c,s,c2,s2,c3,s3,u] of points){
     const a=now*.32+v;
     if(i===1||i===4){
      const radius=1.05+.25*cos(3*u+a)+.105*cv;
      X=radius*c;Y=radius*s;Z=.6*sin(3*u+a)+.22*sv;
      if(i===4){X+=.42*cv;Y*=.72;Z+=.48*s2}
     }else if(i===5||i===2){
      const r=.82+.28*cos(2*u+a)+.13*cv;
      X=r*c2+.4*c;Y=r*s2-.44*s;Z=.6*s3+.32*sv;
      if(i===2){X=.99*c+.31*cv;Y=.85*s2+.17*sv;Z=.64*cos(3*u+a)}
     }else{
      const r=.94+.17*cos(5*u+a)+.21*cv;
      X=r*c;Y=r*s;Z=.44*sin(4*u+a)+.3*sv;
     }
     const y=Y*cx-Z*sx,z=Z*cx+Y*sx;
     const scale=195/(1-z*.17);
     ctx.lineTo(400+(X*ca-y*sa)*scale,265+(X*sa+y*ca)*scale);
    }
    ctx.globalAlpha= .19+.4*Math.pow(.5+.5*cos(v*3+now*.54),4);
    ctx.lineWidth=j%9===0?1.55:.83;ctx.stroke();
   }
   ctx.globalAlpha=1;
  };
 });
 const panelContent=cards.map(card=>card.lastElementChild);
 let radius,depth,approach,lastScroll=NaN,drag=null,tickTime=-1,stopTimer;
 function setActive(i){
  if(active===i)return;
  active=i;
  cards.forEach((card,k)=>{
   const away=k!==i;
   card.classList.toggle('away',away);
   panelContent[k].inert=away;
   card.setAttribute('aria-hidden',String(away));
   tabs[k].setAttribute('aria-selected',String(!away));
   tabs[k].tabIndex=away?-1:0;
   if(away&&panelContent[k].contains(document.activeElement))tabs[i].focus({preventScroll:true});
  });
  const text=active===count-1?'Try the demo':inline?'Next example':'Scroll to explore';
  hint.lastElementChild.textContent=text;
  hint.setAttribute('aria-label',text);
 }
 function position(){
  const pivot=scroll,sideShift=w<601?0:Math.min(9,Math.max(0,(w-820)/60));
  setActive(wrap(Math.round(pivot)));
  for(let i=0;i<count;i++){
   const card=cards[i],offset=nearest(i-pivot),distance=Math.abs(offset);
   const fade=1-smooth((distance-1.07)/.61);
   if(!fade){card.style.visibility='hidden';continue}
   card.style.visibility='visible';
   const theta=offset*Math.PI/3;
   const z=(Math.cos(theta)-1)*depth;
   const x=Math.sin(theta)*radius;
   const yaw=Math.sin(theta)*approach;
   const y=Math.sin(theta*1.5)*h*.03;
   const focus=1-smooth((distance-.19)/.48);
   card.style.setProperty('--focus',focus.toFixed(4));
   card.style.setProperty('--offset',(-Math.sign(offset)*sideShift)+'%');
   card.style.transform='translate3d('+x.toFixed(2)+'px,'+y.toFixed(2)+'px,'+z.toFixed(2)+'px) rotateY('+yaw.toFixed(2)+'deg) rotateZ('+(-1.9*Math.sin(theta)).toFixed(2)+'deg)';
   card.style.opacity=String(fade*(.81+.19*focus));
   card.style.zIndex=String(Math.round(1200+z));
   card.style.pointerEvents=distance>1.45?'none':'auto';
  }
 }
 function paint(){
  filaments();
  draw?.(.5-.45*Math.cos(scroll*1.35));
  for(let i=0;i<count;i++){
   const d=Math.abs(nearest(i-scroll));
   if(d>.16&&d<1.69)covers[i](time);
  }
 }
 function tick(now){
  handle=0;
  const dt=clamp(now-(prev||now-16),0,65);prev=now;
  if(!paused){time+=dt/1000;px+=(dx-px)*.065;py+=(dy-py)*.065}
  if(!drag||!drag.moved){
   scroll=paused?target:scroll+(target-scroll)*(1-Math.exp(-dt*.012));
   if(Math.abs(target-scroll)<.0007)scroll=target;
  }
  const changed=lastScroll!==scroll;
  if(changed){position();lastScroll=scroll}
  if(visible&&(changed||tickTime<0||(!paused&&now-tickTime>=22))){paint();tickTime=now}
  if(!document.hidden&&visible&&(!paused||target!==scroll))wake();
 }
 function wake(){if(!handle)handle=requestAnimationFrame(tick)}
 function readScroll(){
  const bounds=gallery.getBoundingClientRect();
  stage.classList.toggle('onstage',bounds.bottom>parseFloat(getComputedStyle(root).getPropertyValue('--bar'))+5);
  motion.classList.toggle('off',bounds.bottom<h-5);
  if(inline||drag?.moved)return;
  const progress=clamp(-bounds.top/span,0,count-1);
  const visual=Math.floor(progress)+smooth((progress%1-.11)/.78);
  target=visual;
  if(paused)target=Math.round(progress);
  clearTimeout(stopTimer);
  stopTimer=setTimeout(()=>{
   if(!drag){target=Math.round(progress);wake()}
  },155);
  wake();
 }
 function go(i){
  clearTimeout(stopTimer);
  const k=wrap(i);
  if(!inline){
   // Change the native scroll position in one step and animate the depth
   // rotation separately, including the short path from Intro to Modules.
   window.scrollTo({top:gallery.getBoundingClientRect().top+scrollY+span*k,behavior:'instant'});
  }
  target=k;scroll=k+nearest(scroll-k);wake();
 }
 function size(){
  const saved=active;
  root.classList.add('carousel');
  inline=reduced.matches||matchMedia('(max-height:519px),(max-height:589px) and (max-width:600px)').matches;
  root.classList.toggle('inline',inline);
  h=stage.offsetHeight;w=stage.clientWidth;
  span=Math.max(310,Math.round(h*.72));
  gallery.style.setProperty('--step',span+'px');
  gallery.style.setProperty('--range',Math.round((count-1+.23)*span)+'px');
  dpr=Math.min(devicePixelRatio||1,1.55);
  canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);
  const resolution=Math.min(1,1340/w,940/h);
  veil.width=Math.round(w*resolution);veil.height=Math.round(h*resolution);
  // Solve for the projected distance between each front edge. Leave
  // neighbours visible, even when the display is short and very wide.
  const cardW=cards[0].offsetWidth;
  const perspective=parseFloat(getComputedStyle(orbit).perspective)||1250;
  const gutter=clamp(w*.033,14,72);
  depth=Math.min(perspective*.59,cardW*.95);
  approach=w<=600?53:44;
  const angle=approach*Math.PI/180*Math.sin(Math.PI/3);
  radius=((cardW*.5+gutter)*(1+(depth*.5-cardW*.5*Math.sin(angle))/perspective)+cardW*.5*Math.cos(angle))/Math.sin(Math.PI/3);
  if(inline)target=Math.max(0,saved);
  active=-1;
  readScroll();scroll=target;lastScroll=NaN;tickTime=-1;wake();
 }
 tabs.forEach((btn,i)=>{
  btn.onclick=()=>go(i);
  btn.onkeydown=e=>{
   const index=({ArrowRight:wrap(i+1),ArrowLeft:wrap(i-1),Home:0,End:count-1})[e.key];
   if(index!==undefined){e.preventDefault();tabs[index].focus({preventScroll:true});go(index)}
  };

 });
 hint.onclick=()=>active===count-1?$('#try').scrollIntoView({behavior:paused?'instant':'smooth'}):go(active+1);
 // Browsers may target the perspective container when a tilted panel
 // is behind its plane. Resolve taps by position in the stage as well.
 stage.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0||e.target.closest('a,button,pre,.deckbar'))return;
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:scroll,moved:false};
 };
 orbit.onpointermove=e=>{
  if(!drag||e.pointerId!==drag.id)return;
  const delta=drag.x-e.clientX;
  if(!drag.moved){
   if(Math.abs(delta)<9||Math.abs(e.clientY-drag.y)>Math.abs(delta))return;
   drag.moved=true;orbit.setPointerCapture(e.pointerId);
   root.classList.add('dragging');clearTimeout(stopTimer);
  }
  if(!paused)scroll=drag.start+delta/(cards[0].offsetWidth*.83);
  wake();
 };
 function end(e){
  if(!drag||drag.id!==e.pointerId)return;
  const {x,y:startY,moved,start}=drag;drag=null;root.classList.remove('dragging');
  if(!moved){
   if(e.type==='pointercancel'||Math.abs(e.clientX-x)>12||Math.abs(e.clientY-startY)>12)return;
   const box=cards[active].getBoundingClientRect();
   const pressed=e.target.closest('.scene.away');
   if(pressed){go(cards.indexOf(pressed));return}
   if(startY>=box.top&&startY<=box.bottom){
    if(x<box.left)go(active-1);
    else if(x>box.right)go(active+1);
   }
   return;
  }
  const d=x-e.clientX;
  const next=Math.abs(d)>32?Math.round(start)+Math.sign(d)*Math.max(1,Math.round(Math.abs(d)/(cards[0].offsetWidth*.83))):Math.round(start);
  go(next);

 }
 addEventListener('pointerup',end);addEventListener('pointercancel',end);
 function label(){
  root.toggleAttribute('data-paused',paused);
  motion.title=paused?'Play motion':'Pause motion';motion.setAttribute('aria-label',motion.title);
  motion.hidden=reduced.matches;
 }
 motion.onclick=()=>{paused=!paused;try{localStorage.setItem('nurture-motion',paused?'off':'on')}catch{}label();wake()};
 reduced.addEventListener('change',()=>{paused=reduced.matches;label();size()});
 addEventListener('pointermove',e=>{dx=e.clientX/innerWidth*2-1;dy=1-e.clientY/innerHeight*2},{passive:true});
 addEventListener('resize',size,{passive:true});addEventListener('pageshow',size);
 addEventListener('scroll',readScroll,{passive:true});document.addEventListener('visibilitychange',wake);
 new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;wake()}).observe(stage);
 label();size();
})();
