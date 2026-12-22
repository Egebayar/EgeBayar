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

 // Messages from a same-origin child window always target the existing NEXUS shell.
 window.addEventListener('message',e=>{
   if(e.origin!==location.origin||e.source!==frame?.contentWindow)return;
   const d=e.data;if(!d||typeof d!=='object')return;
   if(d.type==='nexus:home'){closeWorkspace();return}
   if(d.type==='nexus:open'&&typeof d.href==='string'){
     try{const u=new URL(d.href,location.href);
       if(u.origin===location.origin && u.pathname.endsWith('.html'))openWorkspace(u.href,d.title||'NEXUS');
     }catch{}
   }
 });
 frame?.addEventListener('load',()=>{
   if(workspace.hidden)return;
   indicator.textContent='';
   try{
     const inner=frame.contentDocument,child=frame.contentWindow;
     if(!inner||!child||child.location.href==='about:blank')return;
     // Restore focus/position on child loads, including launcher -> common app shell redirects.
     child.addEventListener('pagehide',()=>{if(!workspace.hidden)indicator.textContent='Uygulama değiştiriliyor…'},{once:true});
     inner.addEventListener('click',e=>{
       if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
       const a=e.target.closest?.('a[href]');if(!a||a.hasAttribute('download'))return;
       let u;try{u=new URL(a.href,child.location.href)}catch{return}
       if(u.origin!==location.origin)return;
       if(/\/(?:gradian-2027|nexus-original-2027|index)\.html$/.test(u.pathname)){
         e.preventDefault();closeWorkspace();return
       }
       if(a.target==='_top'||a.target==='_parent'){
         e.preventDefault();openWorkspace(u.href,a.textContent?.trim()||'NEXUS');return
       }
     },true);
   }catch{}
 });
 document.addEventListener('keydown',e=>{
   if(workspace?.hidden||!workspace)return;
   if(e.key==='Escape'&&e.target===document.body){e.preventDefault();closeWorkspace()}
 });
 const target=Date.UTC(2026,11,31,21,0,0);
 function count(){
   const el=document.getElementById('c');if(!el)return;
   const seconds=Math.floor((target-Date.now())/1000);
   el.textContent=seconds>0?'2027’ye '+Math.floor(seconds/86400)+' gün '+Math.floor(seconds/3600)%24+' saat '+Math.floor(seconds/60)%60+' dakika '+seconds%60+' saniye':'2027 başladı.';
 }
 count();setInterval(count,1000);
})();
