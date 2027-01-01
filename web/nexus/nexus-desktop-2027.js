/* NEXUS Desktop 2027 — Dock, Spotlight, multiple persistent app windows, Control Center and PWA.
   No changes to the supplied original intro or card geometry. */
'use strict';
(()=>{
 const base=new URL('./',location.href);
 const icon={home:'⌂',os:'▦',earth:'◎',studio:'✳',music:'♫',code:'⌘',connect:'⇄',admin:'⚙',search:'⌕',control:'☷',bank:'▣'};
 const labels={os:'NEXUS OS',earth:'NEXUS Earth',studio:'NEXUS Studio',music:'E-Music',code:'NEXUS Code',connect:'NEXUS Connect',admin:'Yönetim Paneli',bank:'EBANK 2027'};
 const projects=['os','earth','studio','music','code','connect'];
 const running=new Map();
 let seq=810,active=null,spotIndex=0,installEvent=null,toastTimer=0;
 const $=id=>document.getElementById(id);
 function safeLocal(key,defaultValue){try{return localStorage.getItem(key)||defaultValue}catch{return defaultValue}}
 const prefersReduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
 function canonical(url){
   let u;try{u=new URL(url,base)}catch{return null}
   if(u.origin!==location.origin||!u.pathname.toLowerCase().endsWith('.html'))return null;
   const name=u.pathname.split('/').pop();
   const aliases={'nexus-os.html':'os','nexus-earth.html':'earth','nexus-studio.html':'studio','nexus-code.html':'code','nexus-connect.html':'connect','e-music.html':'music'};
   if(aliases[name]){u=new URL('2027-app.html?app='+aliases[name],base)}
   return u;
 }
 function keyFor(u){return u.pathname+'?'+u.searchParams.toString()}
 function titleFor(u,provided){
   if(provided&&provided.trim())return provided.trim().slice(0,85);
   const key=u.searchParams.get('app');return labels[key]||'NEXUS Uygulaması'
 }
 function toast(message){
   let el=$('nx-desktop-toast');
   if(!el){el=document.createElement('div');el.id='nx-desktop-toast';el.className='nx-toast';document.body.append(el)}
   el.textContent=message;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,3300)
 }
 function metrics(name){
   try{let data=JSON.parse(localStorage.getItem('nx27.desktop.metrics')||'{}');
     if(!data||typeof data!=='object')data={};
     const record=data[name]||{opens:0};
     record.opens++;record.last=new Date().toISOString();data[name]=record;
     localStorage.setItem('nx27.desktop.metrics',JSON.stringify(data))
   }catch{}
 }
 function desktopState(){
   const hasActive=[...running.values()].some(w=>!w.min);
   document.body.classList.toggle('workspace-open',hasActive);
   refreshDock();
   const n=$('nx-open-count');if(n)n.textContent=running.size+' açık pencere';
   for(const w of running.values()){
     try{w.frame.contentWindow?.postMessage({type:'nx:window-state',visible:!w.min&&w.key===active},location.origin)}catch{}
   }
 }
 function refreshDock(){
   document.querySelectorAll('.nx-dock-button[data-app]').forEach(b=>{
     const u=new URL('2027-app.html?app='+b.dataset.app,base),key=keyFor(u);
     const w=running.get(key);
     b.dataset.running=String(!!w);
     b.dataset.active=String(!!w&&!w.min&&active===key);
     b.setAttribute('aria-pressed',String(!!w&&!w.min&&active===key))
   });
   const extras=$('nx-running-extras');if(!extras)return;
   extras.replaceChildren();
   for(const w of running.values()){
     const app=w.url.searchParams.get('app');
     if(projects.includes(app))continue;
     const b=document.createElement('button');
     b.className='nx-dock-button';b.type='button';
     b.textContent=icon[app]||(w.url.pathname.includes('admin')?'⚙':'▣');
     b.title=w.label;b.setAttribute('aria-label','Pencereye geç: '+w.label);
     b.dataset.running='true';b.dataset.active=String(!w.min&&active===w.key);
     b.addEventListener('click',()=>toggleWindow(w.key));
     extras.append(b)
   }
 }
 function focus(key){
   const w=running.get(key);if(!w)return;
   if(w.min){w.min=false;w.el.classList.remove('nx-minimized')}
   w.el.style.zIndex=++seq;
   active=key;
   for(const win of running.values())win.el.classList.toggle('nx-focus',win.key===key);
   desktopState();
 }
 function toggleWindow(key){
   const w=running.get(key);if(!w)return;
   if(active===key&&!w.min){minimize(key)}else focus(key)
 }
 function minimize(key){
   const w=running.get(key);if(!w)return;
   w.min=true;w.el.classList.add('nx-minimized');
   if(active===key){active=null;
     const other=[...running.values()].reverse().find(x=>!x.min&&x.key!==key);
     if(other)focus(other.key)
   }
   desktopState();
 }
 function closeWindow(key){
   const w=running.get(key);if(!w)return;
   try{w.frame.src='about:blank'}catch{}
   w.el.remove();running.delete(key);
   if(active===key){active=null;const next=[...running.values()].reverse().find(x=>!x.min);if(next)focus(next.key)}
   desktopState()
 }
 function maximize(key){
   const w=running.get(key);if(!w)return;
   const max=w.el.classList.toggle('nx-max');
   w.head.querySelector('[data-action=max]').setAttribute('aria-label',max?'Pencereyi küçült':'Pencereyi büyüt');
   focus(key)
 }
 function attachDrag(w){
   if(matchMedia('(pointer: coarse)').matches)return;
   w.head.addEventListener('pointerdown',e=>{
     if(e.button!==0||e.target.closest('button')||w.el.classList.contains('nx-max'))return;
     focus(w.key);
     const rect=w.el.getBoundingClientRect(),dx=e.clientX-rect.left,dy=e.clientY-rect.top;
     w.head.setPointerCapture(e.pointerId);
     const move=ev=>{
       const x=Math.max(0,Math.min(innerWidth-80,ev.clientX-dx));
       const y=Math.max(0,Math.min(innerHeight-90,ev.clientY-dy));
       w.el.style.left=x+'px';w.el.style.top=y+'px';
     };
     const stop=()=>{w.head.removeEventListener('pointermove',move);w.head.removeEventListener('pointerup',stop);w.head.removeEventListener('pointercancel',stop)};
     w.head.addEventListener('pointermove',move);
     w.head.addEventListener('pointerup',stop,{once:true});
     w.head.addEventListener('pointercancel',stop,{once:true})
   })
 }
 function loadFrame(w){
   const frame=w.frame;
   frame.addEventListener('load',()=>{
     try{
       const child=frame.contentWindow,doc=frame.contentDocument;
       if(!child||!doc||child.location.href==='about:blank')return;
       child.postMessage({type:'nx:window-state',visible:!w.min&&active===w.key},location.origin);
       if(w.url.pathname.endsWith('/legacy-3.3.html')&&w.url.searchParams.has('nxembed')){
         child.admin?.();
         doc.getElementById('box')?.addEventListener('close',()=>{if(running.has(w.key))closeWindow(w.key)},{once:true})
       }
       // Prevent a legacy link from replacing the entire browser tab.
       doc.addEventListener('click',e=>{
         if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
         const a=e.target.closest?.('a[href]');if(!a||a.hasAttribute('download'))return;
         if(a.target==='_blank')return;
         let target;try{target=new URL(a.href,child.location.href)}catch{return}
         if(target.origin!==location.origin||!target.pathname.endsWith('.html'))return;
         e.preventDefault();e.stopPropagation();
         const p=target.pathname.split('/').pop();
         if(['index.html','gradian-2027.html','nexus-original-2027.html'].includes(p))closeWindow(w.key);
         else open(target.href,a.textContent?.trim()||'NEXUS');
       },true)
     }catch{}
   })
 }
 function open(input,label){
   const url=canonical(input);if(!url)return false;
   const key=keyFor(url),present=running.get(key);
   if(present){focus(key);return true}
   const win=document.createElement('section');win.className='nx-desk-window';win.setAttribute('role','region');win.dataset.nxKey=key;
   const maxCount=matchMedia('(max-width:800px)').matches?3:5;
   if(running.size>=maxCount){
     const victim=[...running.values()].find(w=>w.min)||running.values().next().value;
     if(victim){closeWindow(victim.key);toast('Performans için en eski pencere kapatıldı.')}
   }
   const offset=running.size*28,xx=Math.max(8,Math.round((innerWidth-Math.min(innerWidth*.86,1160))/2)+offset),yy=Math.max(8,Math.round(innerHeight*.09)+offset);
   win.style.setProperty('--nx',xx+'px');win.style.setProperty('--ny',yy+'px');
   const head=document.createElement('header');head.className='nx-desk-head';
   const symbol=document.createElement('span');symbol.className='nx-desk-icon';symbol.textContent=icon[url.searchParams.get('app')]||'◈';
   const heading=document.createElement('strong');heading.className='nx-desk-title';heading.textContent=titleFor(url,label);
   const controls=document.createElement('div');controls.className='nx-desk-tools';
   const actions=[['min','−','Pencereyi küçült'],['max','□','Pencereyi büyüt'],['close','×','Pencereyi kapat']];
   for(const [kind,txt,aria] of actions){
     const btn=document.createElement('button');btn.type='button';btn.dataset.action=kind;btn.textContent=txt;btn.title=aria;btn.setAttribute('aria-label',aria);
     btn.addEventListener('click',e=>{e.stopPropagation();if(kind==='min')minimize(key);else if(kind==='max')maximize(key);else closeWindow(key)});
     controls.append(btn)
   }
   head.append(symbol,heading,controls);
   const frame=document.createElement('iframe');frame.className='nx-desk-frame';frame.title=heading.textContent+' · NEXUS';frame.setAttribute('allow','fullscreen; display-capture; microphone; camera; clipboard-read; clipboard-write');frame.referrerPolicy='same-origin';
   win.append(head,frame);$('nx-desktop').append(win);
   const record={el:win,frame,head,key,url,label:heading.textContent,min:false};
   running.set(key,record);attachDrag(record);loadFrame(record);
   win.addEventListener('pointerdown',()=>focus(key));
   frame.src=url.href;focus(key);metrics(url.searchParams.get('app')||url.pathname.split('/').pop());
   return true
 }
 function homeFrom(source){
   for(const w of running.values())if(w.frame.contentWindow===source){closeWindow(w.key);return}
 }
 function projectList(){
   const nodes=[...document.querySelectorAll('#apps > a:not([style*="display: none"])')];
   const items=nodes.map(a=>({name:a.querySelector('h3')?.textContent?.trim()||'Proje',detail:a.querySelector('p')?.textContent||'',url:a.href}));
   items.push({name:'Yönetim Paneli',detail:'Projeler, temalar ve istatistikler',url:new URL('nexus-admin-2027.html',base).href});
   items.push({name:'Klasik Yönetim',detail:'NEXUS 3.3 yönetim araçları',url:new URL('legacy-3.3.html?classic=1&nxembed=1',base).href});
   return items
 }
 function launchProject(item){
   try{const u=new URL(item.url,location.href);
     if(u.origin===location.origin){open(u.href,item.name)}
     else window.open(u.href,'_blank','noopener,noreferrer');
   }catch{}
 }
 function spotlight(){
   const shade=$('nx-spotlight');if(!shade)return;
   $('nx-control').hidden=true;shade.hidden=false;
   const input=$('nx-spot-input');input.value='';spotIndex=0;searchResults();input.focus()
 }
 function searchResults(){
   const term=$('nx-spot-input').value.trim().toLocaleLowerCase('tr-TR'),list=$('nx-spot-results');
   list.replaceChildren();
   const filtered=projectList().filter(x=>(x.name+' '+x.detail).toLocaleLowerCase('tr-TR').includes(term)).slice(0,16);
   filtered.forEach((p,i)=>{
     const b=document.createElement('button');b.type='button';b.className='nx-spot-result';b.setAttribute('role','option');b.setAttribute('aria-selected',String(i===spotIndex));
     const ico=document.createElement('span');ico.textContent=icon[(new URL(p.url,location.href)).searchParams.get('app')]||'◈';ico.style.fontSize='25px';
     const info=document.createElement('span'),strong=document.createElement('strong'),small=document.createElement('small');
     strong.textContent=p.name;small.textContent=p.detail;info.append(strong,small);b.append(ico,info);
     b.addEventListener('click',()=>{$('nx-spotlight').hidden=true;launchProject(p)});
     list.append(b)
   });
   if(!filtered.length){const p=document.createElement('p');p.style.cssText='color:#acbad1;padding:14px';p.textContent='Eşleşen proje bulunamadı.';list.append(p)}
 }
 function highlightIndex(){
   [...document.querySelectorAll('.nx-spot-result')].forEach((b,i)=>b.setAttribute('aria-selected',String(spotIndex===i)));
   document.querySelector('.nx-spot-result[aria-selected=true]')?.scrollIntoView({block:'nearest'})
 }
 function setControlOpen(force){
   const panel=$('nx-control');panel.hidden=typeof force==='boolean'?!force:!panel.hidden;
   if(!panel.hidden){$('nx-spotlight').hidden=true;updateControl()}
 }
 function updateControl(){
   const clock=$('nx-control-clock');if(clock)clock.textContent=new Intl.DateTimeFormat('tr-TR',{hour:'2-digit',minute:'2-digit',timeZone:'Europe/Istanbul'}).format(new Date());
   const date=$('nx-control-date');if(date)date.textContent=new Intl.DateTimeFormat('tr-TR',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'Europe/Istanbul'}).format(new Date());
   const net=$('nx-control-network');if(net)net.textContent=navigator.onLine?'Çevrimiçi':'Çevrimdışı';
   const perf=$('nx-control-perf');if(perf)perf.value=safeLocal('nx27.performance','auto');
   const motion=$('nx-control-motion');if(motion)motion.checked=safeLocal('nx27.motion','on')==='on';
   const windowList=$('nx-control-windows');
   if(windowList){
     windowList.replaceChildren();
     if(!running.size){const label=document.createElement('small');label.textContent='Açık uygulama yok.';windowList.append(label)}
     for(const w of running.values()){
       const button=document.createElement('button');button.className='nx-control-btn';button.type='button';
       button.textContent=(w.min?'◯ ':'● ')+w.label;
       button.setAttribute('aria-label',w.label+' penceresine geç');
       button.addEventListener('click',()=>{focus(w.key);setControlOpen(false)});
       windowList.append(button)
     }
   }
   desktopState()
 }
 function registerInstall(){
   if(!('serviceWorker' in navigator)||!isSecureContext)return;
   navigator.serviceWorker.register('service-worker.js',{scope:'./'}).catch(()=>{});
 }
 function init(){
   if(!$('apps')||!$('nx-workspace'))return;
   const desktop=document.createElement('div');desktop.id='nx-desktop';desktop.className='nx-desktop';document.body.append(desktop);
   const dock=document.createElement('nav');dock.className='nx-dock';dock.id='nx-dock';dock.setAttribute('aria-label','NEXUS Dock');
   function dockButton(id,glyph,label,callback){
     const b=document.createElement('button');b.type='button';b.className='nx-dock-button';b.setAttribute('aria-label',label);b.title=label;b.textContent=glyph;
     if(projects.includes(id))b.dataset.app=id;
     const tip=document.createElement('small');tip.className='nx-dock-tip';tip.textContent=label;b.append(tip);
     b.addEventListener('click',callback);dock.append(b)
   }
   dockButton('home','⌂','Ana sayfa',()=>{if(active)minimize(active);document.querySelector('#apps')?.scrollIntoView({behavior:prefersReduced()?'auto':'smooth',block:'start'});setControlOpen(false)});
   for(const id of projects)dockButton(id,icon[id],labels[id],()=>{
     const u=new URL('2027-app.html?app='+id,base),w=running.get(keyFor(u));
     if(w)toggleWindow(w.key);else open(u.href,labels[id])
   });
   const extra=document.createElement('span');extra.id='nx-running-extras';extra.style.display='contents';dock.append(extra);
   const bar=document.createElement('span');bar.className='nx-dock-break';dock.append(bar);
   dockButton('search','⌕','Spotlight arama · Ctrl+K',spotlight);
   dockButton('control','☷','Control Center',()=>setControlOpen());
   document.body.append(dock);
   const spot=document.createElement('section');spot.id='nx-spotlight';spot.className='nx-spotlight';spot.hidden=true;spot.setAttribute('role','dialog');spot.setAttribute('aria-label','Spotlight arama');
   spot.innerHTML='<div class="nx-spot-panel"><label class="nx-spot-inputrow"><span aria-hidden="true">⌕</span><input id="nx-spot-input" type="search" placeholder="NEXUS uygulama veya proje ara..." autocomplete="off" aria-label="Proje ara"></label><div id="nx-spot-results" class="nx-spot-results" role="listbox"></div><div class="nx-spot-foot"><span>↑ ↓ Seç · Enter Aç</span><span>Esc Kapat</span></div></div>';
   document.body.append(spot);
   spot.addEventListener('pointerdown',e=>{if(e.target===spot)spot.hidden=true});
   $('nx-spot-input').addEventListener('input',()=>{spotIndex=0;searchResults()});
   $('nx-spot-input').addEventListener('keydown',e=>{
     const count=document.querySelectorAll('.nx-spot-result').length;
     if(e.key==='ArrowDown'){e.preventDefault();spotIndex=Math.min(count-1,spotIndex+1);highlightIndex()}
     if(e.key==='ArrowUp'){e.preventDefault();spotIndex=Math.max(0,spotIndex-1);highlightIndex()}
     if(e.key==='Enter'){e.preventDefault();document.querySelector('.nx-spot-result[aria-selected=true]')?.click()}
   });
   const panel=document.createElement('section');panel.id='nx-control';panel.className='nx-control';panel.hidden=true;panel.setAttribute('aria-label','NEXUS Control Center');
   panel.innerHTML='<h2>Control Center</h2><p id="nx-control-date"></p><div class="nx-slab"><div class="nx-clock" id="nx-control-clock"></div><small id="nx-control-network">Durum denetleniyor</small><p style="margin:5px 0" id="nx-open-count">0 açık pencere</p></div><div class="nx-slab"><label for="nx-control-perf">Dünya performansı</label><select id="nx-control-perf"><option value="auto">Otomatik</option><option value="smooth">Akıcı · 30 FPS</option><option value="balanced">Dengeli · 20 FPS</option><option value="eco">Ekonomik · 12 FPS</option></select></div><div class="nx-slab"><label><input type="checkbox" id="nx-control-motion" checked> Animasyonları etkin tut</label><p class="nx-hint">Orijinal giriş ve kart tasarımı korunur.</p></div><div class="nx-slab"><label>Açık pencereler</label><div id="nx-control-windows" class="nx-control-windows"></div></div><div class="nx-slab"><button type="button" class="nx-control-btn" id="nx-control-admin">⚙ Yönetim paneli</button><button type="button" class="nx-control-btn" id="nx-control-classic">▣ Eski panel</button><button type="button" class="nx-control-btn" id="nx-control-install">↓ Uygulamayı yükle</button></div><p class="nx-hint">NEXUS 2027 · Cihazınıza özel yerel ayarlar</p>';
   document.body.append(panel);
   $('nx-control-perf').addEventListener('change',e=>{try{localStorage.setItem('nx27.performance',e.target.value)}catch{}window.dispatchEvent(new Event('nx:performance'));toast('Performans modu: '+e.target.selectedOptions[0].text)});
   $('nx-control-motion').addEventListener('change',e=>{const value=e.target.checked?'on':'off';try{localStorage.setItem('nx27.motion',value)}catch{}document.documentElement.dataset.nxMotion=value;window.dispatchEvent(new Event('nx:performance'))});
   $('nx-control-admin').addEventListener('click',()=>{setControlOpen(false);open('nexus-admin-2027.html','NEXUS Yönetim Merkezi')});
   $('nx-control-classic').addEventListener('click',()=>{setControlOpen(false);open('legacy-3.3.html?classic=1&nxembed=1','NEXUS 3.3 Yönetim')});
   $('nx-control-install').addEventListener('click',async()=>{
     if(installEvent){installEvent.prompt();await installEvent.userChoice;installEvent=null}
     else toast('iPhone: Paylaş → Ana Ekrana Ekle. Bilgisayar: Tarayıcı menüsü → Uygulamayı yükle.')
   });
   document.documentElement.dataset.nxMotion=safeLocal('nx27.motion','on');
   // Capture card links before the old single-iframe fallback handler; external links remain unchanged.
   document.addEventListener('click',e=>{
     if(e.defaultPrevented||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
     const a=e.target.closest?.('#apps a[href],main footer a[href]');
     if(!a||a.hasAttribute('download')||a.target==='_blank')return;
     const u=canonical(a.href);if(!u)return;
     e.preventDefault();
     open(u.href,a.querySelector('h3')?.textContent?.trim()||a.textContent?.trim()||'NEXUS')
   },true);
   window.addEventListener('message',e=>{
     if(e.origin!==location.origin||!e.data||typeof e.data!=='object')return;
     const w=[...running.values()].find(v=>v.frame.contentWindow===e.source);
     if(!w)return;
     if(e.data.type==='nexus:home'){homeFrom(e.source)}
     else if(e.data.type==='nexus:open'&&typeof e.data.href==='string'){open(e.data.href,e.data.title||'NEXUS')}
   });
   document.addEventListener('keydown',e=>{
     if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();spotlight();return}
     if(e.key==='Escape'){
       if(!spot.hidden){e.preventDefault();spot.hidden=true;return}
       if(!panel.hidden){e.preventDefault();setControlOpen(false);return}
     }
     if(e.ctrlKey&&e.key==='\\'){e.preventDefault();const a=[...running.values()].filter(w=>!w.min);if(a.length)focus(a[(a.findIndex(w=>w.key===active)+1)%a.length].key)}
   });
   window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installEvent=e});
   window.addEventListener('online',updateControl);window.addEventListener('offline',updateControl);
   setInterval(()=>{if(!panel.hidden)updateControl()},30000);
   updateControl();registerInstall();
   window.NXDesktop={open,close:closeWindow,minimize,restore:focus,search:spotlight,control:()=>setControlOpen(),count:()=>running.size};
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
})();
