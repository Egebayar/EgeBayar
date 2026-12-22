'use strict';
(async()=>{
 const auth=window.NXAuth,$=id=>document.getElementById(id),STORE='nx27.admin.cards.v1',PERF='nx27.performance';
 const requestedMono=new URLSearchParams(location.search).get('view')==='mono';
 await auth.requireAccess({force:requestedMono,reason:requestedMono?'Mono temaya geçmek için yönetici parolanı doğrula.':'NEXUS 2027 yönetimine erişmek için parolanı gir.'});
 const safeParse=(s,d)=>{try{return JSON.parse(s)||d}catch{return d}};
 let data=safeParse(localStorage.getItem(STORE),{overrides:{},custom:[]});
 if(!data||typeof data!=='object')data={overrides:{},custom:[]};
 if(!data.overrides||typeof data.overrides!=='object')data.overrides={};
 if(!Array.isArray(data.custom))data.custom=[];
 let originals=[];
 try{
   const response=await fetch('index.html',{cache:'no-store'});
   if(!response.ok)throw Error('Proje listesi yüklenemedi');
   const doc=new DOMParser().parseFromString(await response.text(),'text/html');
   originals=[...doc.querySelectorAll('#apps > a')].map((a,i)=>({name:a.querySelector('h3')?.textContent?.trim()||'Proje',href:a.getAttribute('href')||'',description:a.querySelector('p')?.textContent||'',id:String(i)}));
 }catch(e){$('projectList').innerHTML='<p class="muted">Proje kartları şu anda okunamadı. Ana sayfayı yenileyerek tekrar dene.</p>'}
 function persist(){localStorage.setItem(STORE,JSON.stringify(data))}
 function isSafeUrl(text){try{const u=new URL(text,location.href);return ['http:','https:'].includes(u.protocol)}catch{return false}}
 function notify(message){const el=$('editError');el.textContent=message}
 function all(){const fixed=originals.map((a,i)=>({...a,...(data.overrides[String(i)]||{}),id:String(i),custom:false}));return [...fixed,...data.custom.map((a,i)=>({...a,id:'custom-'+i,custom:true}))]}
 function render(){
   const items=all(),visible=items.filter(x=>!x.hidden);
   $('totalProjects').textContent=visible.length;
   $('projectList').innerHTML='';
   for(const item of items){
     const row=document.createElement('article');row.className='project';
     const left=document.createElement('div');left.style.minWidth='0';
     const title=document.createElement('strong');title.textContent=item.name+(item.hidden?' · Gizli':'');
     const small=document.createElement('small');small.textContent=item.description||item.href;
     left.append(title,small);
     const box=document.createElement('div');box.style.cssText='display:flex;gap:5px;flex-shrink:0;flex-wrap:wrap';
     const edit=document.createElement('button');edit.textContent='Düzenle';edit.onclick=()=>openEdit(item);
     const show=document.createElement('button');show.textContent=item.hidden?'Göster':'Gizle';show.onclick=()=>{updateItem(item,{hidden:!item.hidden});render()};
     box.append(edit,show);
     if(item.custom){const del=document.createElement('button');del.textContent='Sil';del.onclick=()=>{if(!confirm('Bu özel proje silinsin mi?'))return;data.custom.splice(Number(item.id.slice(7)),1);persist();render()};box.append(del)}
     row.append(left,box);$('projectList').append(row)
   }
 }
 function updateItem(item,values){
   if(item.custom){const id=Number(item.id.slice(7));data.custom[id]={...data.custom[id],...values}}
   else data.overrides[item.id]={...data.overrides[item.id],...values};
   persist();
 }
 function openEdit(item=null){
   editTarget=item;
   $('editTitle').textContent=item?'Projeyi düzenle':'Yeni proje ekle';
   $('editName').value=item?.name||'';$('editHref').value=item?.href||'';$('editDescription').value=item?.description||'';
   notify('');$('editDialog').showModal();
 }
 let editTarget=null;
 $('cancelEdit').onclick=()=>$('editDialog').close();
 $('editForm').onsubmit=e=>{
   e.preventDefault();
   const name=$('editName').value.trim(),href=$('editHref').value.trim(),description=$('editDescription').value.trim();
   if(!name||!isSafeUrl(href)){notify('Proje adı ve geçerli bir http(s) bağlantısı ya da HTML yolu gir.');return}
   if(editTarget)updateItem(editTarget,{name,href,description});
   else {if(data.custom.length>=30){notify('En fazla 30 özel proje eklenebilir.');return}data.custom.push({name,href,description,hidden:false});persist()}
   $('editDialog').close();render()
 };
 $('addProject').onclick=()=>openEdit();
 $('resetProjects').onclick=()=>{if(confirm('Kart adları, URL ve gizleme düzenlemeleri silinsin mi?')){data={overrides:{},custom:[]};persist();render()}};
 function section(which){
   document.querySelectorAll('[data-panel]').forEach(b=>b.classList.toggle('on',b.dataset.panel===which));
   document.querySelectorAll('.section').forEach(p=>p.classList.toggle('on',p.id==='panel-'+which));
   const headings={overview:['Genel bakış','Projelerinizi ve görünüm ayarlarınızı yönetin.'],projects:['Proje yönetimi','Kartların görünürlük, ad ve bağlantı ayarları.'],themes:['Tema galerisi','NEXUS 2027 ve alternatif tasarımlar.'],settings:['Performans ve güvenlik','Cihazınıza uygun görünüm tercihleri.'],backup:['Yedekleme','Yerel proje düzenlemelerini saklayın.']};
   $('panelTitle').textContent=headings[which][0];$('panelSub').textContent=headings[which][1]
 }
 document.querySelectorAll('[data-panel]').forEach(b=>b.onclick=()=>section(b.dataset.panel));
 document.querySelectorAll('[data-show]').forEach(b=>b.onclick=()=>section(b.dataset.show));
 const perf=$('perfMode');perf.value=localStorage.getItem(PERF)||'auto';perf.onchange=()=>{localStorage.setItem(PERF,perf.value)};
 function lock(){auth.lock();location.reload()}
 $('adminLock').onclick=lock;$('lockHere').onclick=lock;
 function openInParent(href,title){
   if(window.parent!==window){window.parent.postMessage({type:'nexus:open',href:new URL(href,location.href).href,title},location.origin)}
   else location.href=href
 }
 async function mono(verified=false){
   if(!verified)await auth.requireAccess({force:true,reason:'Gradian Mono temasına geçişi yönetici parolanla onayla.'});
   sessionStorage.setItem('nx27.mono.oneTimeAccess','1');
   openInParent('gradian-mono-2027.html','Gradian Mono 2027')
 }
 $('monoOpen').onclick=()=>mono();
 function home(){if(window.parent!==window)window.parent.postMessage({type:'nexus:home'},location.origin);else location.href='index.html'}
 document.addEventListener('click',e=>{
   const a=e.target.closest?.('[data-nx-home]');if(a){e.preventDefault();home();return}
   const open=e.target.closest?.('[data-open]');if(open){e.preventDefault();openInParent(open.dataset.open,open.textContent.trim());return}
   const legacy=e.target.closest?.('#legacyPanel');if(legacy){e.preventDefault();openInParent(legacy.href,'Klasik yönetim paneli')}
 });
 $('exportBackup').onclick=()=>{
   const dump=JSON.stringify({format:'nx27-admin-v1',cards:data,performance:perf.value,exported:new Date().toISOString()},null,2);
   const blob=new Blob([dump],{type:'application/json'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='NEXUS-2027-ayar-yedegi.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)
 };
 $('importBackup').onclick=()=>$('adminFile').click();
 $('adminFile').onchange=async e=>{
   const file=e.target.files?.[0];if(!file||file.size>2e6)return alert('Geçerli bir küçük JSON yedeği seç.');
   try{const obj=JSON.parse(await file.text());if(obj.format!=='nx27-admin-v1'||!obj.cards||!Array.isArray(obj.cards.custom))throw Error('Uyumsuz yedek');if(!confirm('Mevcut proje düzenlemelerin yedek ile değiştirilsin mi?'))return;
     data={overrides:obj.cards.overrides||{},custom:obj.cards.custom.slice(0,30)};persist();if(['auto','smooth','balanced','eco'].includes(obj.performance)){perf.value=obj.performance;perf.onchange()}render();alert('Yedek içe aktarıldı.')
   }catch(err){alert('Yedek okunamadı: '+err.message)}
   finally{e.target.value=''}
 };
 render();
 if(requestedMono)await mono(true);
})();