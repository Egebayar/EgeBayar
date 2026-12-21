/* NEXUS 2027 · FINAL STABLE 27.5 — client behaviors
   Grid is server-rendered HTML; if JavaScript fails, all 17 cards remain visible. */
'use strict';
(()=>{
 const $=id=>document.getElementById(id);
 const cards=[...document.querySelectorAll('.card')],tabs=[...document.querySelectorAll('[data-filter]')];
 const search=$('search'),grid=$('grid'),stats=$('stats'),empty=$('empty');
 const key='nx27-final-favorites';
 let mode='all',favs;
 try{const saved=JSON.parse(localStorage.getItem(key)||'[]');favs=new Set(Array.isArray(saved)?saved:[])}catch{favs=new Set()}
 const norm=v=>String(v||'').toLocaleLowerCase('tr-TR');
 function performFilter(){
   const term=norm(search.value.trim());let visible=0;
   cards.forEach(card=>{
     const id=card.dataset.id,type=card.dataset.type;
     const show=(mode==='all'||mode==='fav'&&favs.has(id)||mode===type)&&(!term||norm(card.dataset.search).includes(term));
     card.hidden=!show;if(show)visible++;
     const star=card.querySelector('[data-fav]');
     if(star){let isFav=favs.has(id);star.textContent=isFav?'★':'☆';star.setAttribute('aria-pressed',String(isFav));star.setAttribute('aria-label',(isFav?'Favorilerden çıkar: ':'Favorilere ekle: ')+card.querySelector('h3').textContent)}
   });
   stats.textContent=visible+' KART · FINAL 27.5';empty.hidden=visible!==0;
 }
 function updateFilter(){
   if(typeof document.startViewTransition==='function'&&!matchMedia('(prefers-reduced-motion:reduce)').matches){
     document.startViewTransition(performFilter);
   }else performFilter();
 }
 tabs.forEach(b=>b.addEventListener('click',()=>{
   mode=b.dataset.filter;tabs.forEach(t=>t.setAttribute('aria-pressed',String(t===b)));updateFilter();
 }));
 grid.addEventListener('click',e=>{
   const b=e.target.closest('[data-fav]');if(!b)return;
   const id=b.dataset.fav;favs.has(id)?favs.delete(id):favs.add(id);
   try{localStorage.setItem(key,JSON.stringify([...favs]))}catch{}
   updateFilter();
 });
 search.addEventListener('input',performFilter);
 document.addEventListener('keydown',e=>{
   if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search.focus();$('projects').scrollIntoView({behavior:'smooth'})}
   if(e.key==='Escape'&&document.activeElement===search){search.value='';search.blur();performFilter()}
 });
 // Event delegation avoids 17 separate high-frequency pointer listeners.
 grid.addEventListener('pointermove',e=>{
   if(e.pointerType!=='mouse')return;
   const card=e.target.closest('.card');if(!card)return;
   const r=card.getBoundingClientRect();
   card.style.setProperty('--x',(e.clientX-r.left)+'px');
   card.style.setProperty('--y',(e.clientY-r.top)+'px');
 },{passive:true});
 const dialog=$('adminDialog');
 $('adminBtn').addEventListener('click',()=>{if(dialog.showModal)dialog.showModal();else location.href='legacy-3.3.html?classic=1#admin'});
 $('closeDialog').addEventListener('click',()=>dialog.close());
 dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
 // Countdown uses the 2027 Istanbul midnight (UTC+3), irrespective of visitor timezone.
 const target=Date.UTC(2026,11,31,21,0,0);
 function countdown(){
   const remaining=Math.floor((target-Date.now())/1000),text=$('countdown').querySelector('span');
   if(remaining<=0){text.textContent='2027 başladı. NEXUS geleceğe hazır.';return}
   const dd=Math.floor(remaining/86400),hh=Math.floor(remaining/3600)%24,mm=Math.floor(remaining/60)%60,ss=remaining%60;
   text.textContent='2027’ye '+dd+' gün '+hh+' saat '+mm+' dakika '+ss+' saniye';
 }
 countdown();setInterval(countdown,1000);
 function reveal(){document.body.classList.add('ready')}
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)reveal();else setTimeout(reveal,2050);
 // A horizontal scroll amount does not change viewport layout; mobile overflow is CSS controlled.
 performFilter();
})();
