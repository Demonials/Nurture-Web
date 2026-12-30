(()=>{try{
 const mode=localStorage.getItem('nt');
 if(['ocean','night','blossom','light'].includes(mode)) document.documentElement.dataset.theme=mode;
 if(localStorage.getItem('nurture-motion')==='off')document.documentElement.dataset.paused='';
}catch{}
const page=location.hash.slice(2);
if(location.pathname==='/' && location.hash.startsWith('#/') && ['docs','commands','install','about','contact','roadmap','terms','copyright','privacy'].includes(page)) location.replace('/'+page);
})();
