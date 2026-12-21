/* NEXUS 2027 uploaded-design navigation. Original entrance and cards preserved. */
'use strict';
function enter(){
 document.body.classList.add('in');
 window.scrollTo({top:0,left:0,behavior:'instant'});
 const main=document.querySelector('main');
 if(main)main.setAttribute('aria-hidden','false');
 const button=document.getElementById('start');
 if(button)button.disabled=true;
}
(()=>{
 const main=document.querySelector('main');
 if(main)main.setAttribute('aria-hidden','true');
 if(matchMedia('(prefers-reduced-motion:reduce)').matches){enter();return}
 const apps=document.getElementById('apps');
 // One listener for all cards instead of one per project.
 if(apps)apps.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse')return;
  const a=e.target.closest('a');
  if(!a||!apps.contains(a))return;
  const b=a.getBoundingClientRect();
  a.style.setProperty('--x',(e.clientX-b.left)+'px');
  a.style.setProperty('--y',(e.clientY-b.top)+'px');
 },{passive:true});
 const target=Date.UTC(2026,11,31,21,0,0);
 function count(){
   const el=document.getElementById('c');if(!el)return;
   const seconds=Math.floor((target-Date.now())/1000);
   el.textContent=seconds>0?'2027’ye '+Math.floor(seconds/86400)+' gün '+Math.floor(seconds/3600)%24+' saat '+Math.floor(seconds/60)%60+' dakika '+seconds%60+' saniye':'2027 başladı.';
 }
 count();setInterval(count,1000);
})();
