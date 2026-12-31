'use strict';
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const root=document.documentElement;
const menu=$('.hamb');
function toggleMenu(open){
 menu.setAttribute('aria-expanded',String(open));
 $('.top').classList.toggle('open',open);
}
menu.onclick=()=>toggleMenu(menu.getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.top.open')){toggleMenu(false);menu.focus()}});
document.addEventListener('click',e=>{if(!e.target.closest('.top')||e.target.closest('nav a'))toggleMenu(false)});
const header = $('.top');
let shaded;
function updateNav(){
 const scrolled = scrollY > 24;
 if (shaded === scrolled) return;
 shaded = scrolled;
 header.classList.toggle('shade',scrolled);
}
addEventListener('scroll',updateNav,{passive:true});updateNav();
$('#theme').value=root.dataset.theme||'night';
$('#theme').onchange=e=>{
 root.dataset.theme=e.target.value;
 try{localStorage.setItem('nt',e.target.value)}catch{}
};
for(const btn of all('.copy'))btn.onclick=async()=>{
 const el=btn.closest('.sample').querySelector('code'),label=btn.querySelector('span');
 try{
  await navigator.clipboard.writeText(el.textContent);label.textContent='Copied';
 }catch{
  const range=new Range();range.selectNodeContents(el);
  const selection=getSelection();selection.removeAllRanges();selection.addRange(range);label.textContent='Text selected';
 }
 setTimeout(()=>label.textContent='Copy',2000);
};
if($('#demo')){
 const demo=$('#demo'),input=$('#first'),out=$('output');
 demo.onsubmit=e=>{
  e.preventDefault();out.textContent='Welcome, '+(input.value.trim()||'Nurture')+'!';
  if(!matchMedia('(prefers-reduced-motion:reduce)').matches&&!root.hasAttribute('data-paused'))out.animate([{opacity:0},{opacity:1}],350);
 };
}
if($('#query')){
 const q=$('#query'),select=$('#category'),groups=all('[data-group]');
 function filter(){
  const term=q.value.trim().toLowerCase();let n=0;
  for(const group of groups){
   let count=0;
   for(const row of group.querySelectorAll('details')){
    const match=(!select.value||group.dataset.group===select.value)&&row.querySelector('summary').textContent.toLowerCase().includes(term);
    row.hidden=!match;if(match)count++;
   }
   group.hidden=count===0;n+=count;
  }
  $('.empty').hidden=n>0;$('#count').textContent=n+' command'+(n===1?'':'s');
 }
 q.addEventListener('input',filter);select.addEventListener('change',filter);
 $('.empty button').onclick=()=>{q.value=select.value='';filter();q.focus()};
 function highlight(){
  const el=document.getElementById(location.hash.slice(1));
  if(el?.tagName==='DETAILS'){el.open=true;el.scrollIntoView({block:'center'})}
 }
 addEventListener('hashchange',highlight);highlight();
}
if($('.split')){
 const list=all('aside a');
 const selectSection=()=>{
  const here=list.filter(a=>$(a.hash).getBoundingClientRect().top<innerHeight*.38).pop()||list[0];
  for(const a of list)a.classList.toggle('selected',a===here);
 };
 addEventListener('scroll',selectSection,{passive:true});selectSection();
}
