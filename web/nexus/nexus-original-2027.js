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
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)enter();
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

 // Keep browser address unchanged: run every local HTML project and classic admin inside NEXUS.
 const workspace=document.getElementById('nx-workspace');
 const frame=document.getElementById('nx-workspace-frame');
 const title=document.getElementById('nx-workspace-title');
 const indicator=document.getElementById('nx-workspace-status');
 const closeButton=document.getElementById('nx-workspace-close');
 const reloadButton=document.getElementById('nx-workspace-refresh');
 let previouslyFocused=null;
 function openWorkspace(url,label){
   if(!workspace||!frame)return;
   previouslyFocused=document.activeElement;
   title.textContent=label||'NEXUS Uygulaması';
   indicator.textContent='Yükleniyor…';
   workspace.hidden=false;
   document.body.classList.add('workspace-open');
   frame.title=title.textContent+' çalışma alanı';
   frame.src=url;
   closeButton.focus({preventScroll:true});
 }
 function closeWorkspace(){
   if(!workspace||workspace.hidden)return;
   workspace.hidden=true;
   document.body.classList.remove('workspace-open');
   frame.src='about:blank';
   indicator.textContent='';
   if(previouslyFocused?.isConnected)previouslyFocused.focus({preventScroll:true});
 }
 const frameLinks=document.querySelector('main');
 frameLinks?.addEventListener('click',e=>{
   if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
   const a=e.target.closest('a[href]');
   if(!a||a.target==='_blank'||a.hasAttribute('download'))return;
   let target;try{target=new URL(a.href,location.href)}catch{return}
   if(target.origin!==location.origin||!target.pathname.toLowerCase().endsWith('.html'))return;
   e.preventDefault();
   openWorkspace(target.href,a.querySelector('h3')?.textContent?.trim()||a.textContent.trim()||'NEXUS');
 });
 closeButton?.addEventListener('click',closeWorkspace);
 reloadButton?.addEventListener('click',()=>{
   if(!frame||workspace.hidden)return;
   indicator.textContent='Yeniden yükleniyor…';
   try{frame.contentWindow?.location.reload()}catch{frame.src=frame.src}
 });
 frame?.addEventListener('load',()=>{
   if(workspace.hidden)return;
   indicator.textContent='';
   try{
     const inner=frame.contentDocument;
     if(!inner)return;
     // Application toolbar's home button should return to the actual parent page.
     inner.addEventListener('click',e=>{
       if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
       const a=e.target.closest('a[href]');
       if(!a)return;
       let u;try{u=new URL(a.href,frame.contentWindow.location.href)}catch{return}
       if(u.origin===location.origin&&/\/(?:gradian-2027|nexus-original-2027|index)\.html$/.test(u.pathname)){
         e.preventDefault();closeWorkspace();
       }
     });
   }catch{}
 });
 document.addEventListener('keydown',e=>{
   if(workspace?.hidden||!workspace)return;
   if(e.key==='Escape'){e.preventDefault();closeWorkspace()}
 });
 const target=Date.UTC(2026,11,31,21,0,0);
 function count(){
   const el=document.getElementById('c');if(!el)return;
   const seconds=Math.floor((target-Date.now())/1000);
   el.textContent=seconds>0?'2027’ye '+Math.floor(seconds/86400)+' gün '+Math.floor(seconds/3600)%24+' saat '+Math.floor(seconds/60)%60+' dakika '+seconds%60+' saniye':'2027 başladı.';
 }
 count();setInterval(count,1000);
})();
