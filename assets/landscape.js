'use strict';
// Read actual chapter offsets so resizing, keyboard navigation and deep links
// all use the same camera path, without intercepting browser scroll events.
(() => {
 const layers = Object.fromEntries(all('.landscape > div').map(el=>[el.className,el]));
 const pages = all('.ascent,.chapter'), welcome=pages[0];
 const next = $('#advance'), pause = $('#motion'), controls = $('.controls');
 const signature = $('.signature'), discover = $('.discover');
 const reduce = matchMedia('(prefers-reduced-motion: reduce)');
 const portrait = matchMedia('(max-width:740px), (max-aspect-ratio:4/5)');
 const names = ['Back to top','The language','Try an example','The editor','Command reference','About Nurture','Code examples'];
 const clamp = t=>Math.min(1,Math.max(0,t));
 function ramp(t,a,b) {
   const v=clamp((t-a)/(b-a));
   return v*v*(3-2*v);
 }
 function show(el,opacity,transform='') {
   if(opacity<.002 && el.style.visibility==='hidden')return;
   el.style.opacity=opacity.toFixed(4);
   el.style.visibility=opacity<.002?'hidden':'visible';
   if (opacity>.001) el.style.transform=transform;
 }
 const move=(x,y,k=1)=>'translate3d('+x+'%,'+y+'%,0) scale('+k+')';
 const paused=()=>reduce.matches || root.hasAttribute('data-paused');
 let points, height, frame, camera, last, target=0;
 function layout(){
   points=pages.map(s=>s.offsetTop);
   height=$('.intro').offsetHeight;
   camera=scrollY;
   update();
 }
 function paint(y){
   const [ ,start, ,sea,second,grove,night] = points;
   const h=height, phone=portrait.matches, still=paused();
   const t=clamp(y/start);
   const opening=still?0:ramp(t,.16,.88);
   const sky=still?ramp(t,.26,.68):ramp(t,.025,.28);
   const clouds=ramp(y,sea-.89*h,sea-.13*h);
   const forest=ramp(y,grove-.92*h,grove-.17*h);
   const dark=ramp(y,night-.86*h,night-.1*h);
   const across=still?0:ramp(y,sea-.05*h,second+.12*h);
   const high=ramp(y,0,sea),land=1-clouds;
   const textFade=still?1:1-ramp(t,.22,.58);
   const reveal=still?0:ramp(t,.025,.28)*(1-ramp(t,.5,.94));
   const pos='translate(-70%, -22%) translate('+(-17*opening)+'vw,'+(-6*opening)+'vh) scale('+(1-.62*opening)+')';
   const day=sky>.57 && clouds<.42;
   const page=Math.max(points.findIndex(v=>v>y+h*.36),0);
   const body=document.body.classList;
   body.toggle('day',day);
   body.toggle('reading',dark>.7);
   controls.classList.toggle('end',!page);
   if(next.hash!=='#'+pages[page].id){
     next.href='#'+pages[page].id;
     next.setAttribute('aria-label',names[page]);
     next.title=names[page];
   }
   show(layers.night,1-sky,'translate(-70%, -22%)');
   show(layers.sky,sky*land,still?'':move(0,10-19*high,1.15-.15*high));
   show(layers.rays,reveal,move(17*opening-6,0));
   show(layers.summit,reveal,pos);
   const fog=ramp(t,.085,.58), mist=ramp(t,.25,.8);
   show(layers.haze,still?0:fog*land*.94*(1-ramp(t,.78,1)),move(-5+9*high,30-44*fog-6*high,1.06));
   show(layers.mist,still?0:mist*land*.74*(1-ramp(high,.4,.92)),move(6-12*high,34-36*mist-15*high,1.1));
   show(layers.ocean,clouds*(1-forest),still?'':move((phone ? -8 : -38)*across,phone ? 2+across : -3*across,1.03+(phone ? .22 : 1.34)*across));
   show(layers.passing,still?0:Math.sin(clouds*Math.PI)*.88,move(0,45-104*clouds,1.08)+' rotate(180deg)');
   show(layers.trees,forest*(1-dark),still?'':move(0,0,1.16-.15*ramp(y,grove-h,night)));
   show(layers.nightfall,dark);
   show(signature,textFade,still?'':move(-64*opening,0,1+.85*opening));
   signature.style.color=day?'#211f20':'';
   show(discover,still?1:1-ramp(t,0,.18));
 }
 function tick(now) {
   frame=0;
   const amount=1-Math.exp(-clamp((now-last)/80)*80/68);
   last=now;
   camera+=(target-camera)*amount;
   if(Math.abs(target-camera)<.45 || paused() || Math.abs(target-camera)>height) camera=target;
   paint(camera);
   if(camera!==target) frame=requestAnimationFrame(tick);
 }
 function update(){
   target=Math.max(0,scrollY);
   if(!frame){last=performance.now()-14;frame=requestAnimationFrame(tick)}
 }
 function setMotion(){
   const label=paused()?'Enable motion':'Pause motion';
   pause.setAttribute('aria-label',label);
   pause.title=label;
   layout();
 }
 pause.addEventListener('click',()=>{
   const fraction=Math.min(1,scrollY/welcome.offsetHeight);
   const distance=scrollY-fraction*welcome.offsetHeight;
   root.toggleAttribute('data-paused');
   try{localStorage.setItem('nurture-motion',paused()?'off':'on')}catch{}
   scrollTo({top:distance+fraction*welcome.offsetHeight,behavior:'instant'});
   setMotion();
 });
 document.body.classList.add('cinematic');
 setMotion();
 paint(scrollY);
 addEventListener('scroll',update,{passive:true});
 addEventListener('resize',layout);
 addEventListener('pageshow',layout);
 reduce.addEventListener('change',setMotion);
 new ResizeObserver(layout).observe($('#main'));
})();
