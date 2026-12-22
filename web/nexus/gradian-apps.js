'use strict';
(function(){
 const config={
 os:{name:'NEXUS OS',icon:'◈',color:'#a58aff'},
 earth:{name:'NEXUS Earth',icon:'◎',color:'#64d1df'},
 studio:{name:'NEXUS Studio',icon:'✳',color:'#e695e1'},
 music:{name:'E-Music',icon:'♫',color:'#f3a0bc'},
 code:{name:'NEXUS Code',icon:'⌘',color:'#82b5ff'},
 connect:{name:'NEXUS Connect',icon:'⇄',color:'#76e8b8'},
 bank:{name:'EBANK 2027',icon:'▣',color:'#9eefd0'}
 };
 let route=new URLSearchParams(location.search).get('app')||'os';if(!config[route])route='os';
 const $=id=>document.getElementById(id),app=$('app'),toast=$('toast');
 const html=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const attr=html;
 const store=(key,def)=>{try{const v=localStorage.getItem('nx27.'+key);return v===null?def:JSON.parse(v)}catch{return def}};
 const save=(key,value)=>{try{localStorage.setItem('nx27.'+key,JSON.stringify(value));return true}catch{notice('Tarayıcı depolama alanı dolu.','error');return false}};
 let lastTimer;function notice(s,type){toast.textContent=s;toast.style.background=type==='error'?'#ffd0d6':'#e9f1ff';toast.hidden=false;clearTimeout(lastTimer);lastTimer=setTimeout(()=>toast.hidden=true,3400)}
 function download(name,contents,type='text/plain;charset=utf-8'){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([contents],{type}));a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
 function fileURL(f){return URL.createObjectURL(f)}
 function load(src){return new Promise((resolve,reject)=>{let e=document.createElement('script');e.src=src;e.onload=resolve;e.onerror=()=>reject(new Error(src+' yüklenemedi'));document.head.append(e)})}
 function clamp(n,a,b){return Math.min(b,Math.max(a,n))}
 function hhmm(seconds){if(!Number.isFinite(seconds))return '0:00';let m=Math.floor(seconds/60),s=Math.floor(seconds%60);return m+':'+String(s).padStart(2,'0')}
 const meta=config[route];document.title=meta.name+' · 2027 Gradian';document.documentElement.style.setProperty('--accent',meta.color);$('brand-icon').textContent=meta.icon;$('brand-name').textContent=meta.name;
 window.NX27={app,$,html,attr,store,save,notice,download,fileURL,load,clamp,hhmm,route,meta};
 const src='gradian-'+route+'.js';load(src).catch(err=>{app.innerHTML='<section class="mainpane"><h1>Uygulama açılamadı</h1><p class="muted">'+html(err.message)+'</p><button onclick="window.NXHome?.()">Ana sayfaya dön</button></section>';notice('Modül yüklenemedi','error')});
})();