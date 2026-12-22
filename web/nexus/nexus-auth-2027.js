'use strict';
(function(){
const KEY='nx27.admin.local.verifier',UNLOCK='nx27.admin.session';
const enc=new TextEncoder();
const hex=u=>Array.from(u,x=>x.toString(16).padStart(2,'0')).join('');
const bytes=s=>Uint8Array.from(s.match(/.{2}/g)||[],x=>parseInt(x,16));
async function keyHash(password,salt){
 if(!crypto?.subtle)throw Error('HTTPS veya localhost bağlantısı gerekiyor.');
 const key=await crypto.subtle.importKey('raw',enc.encode(password),'PBKDF2',false,['deriveBits']);
 return hex(new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',salt,iterations:150000,hash:'SHA-256'},key,256)));
}
function record(){try{return JSON.parse(localStorage.getItem(KEY)||'null')}catch{return null}}
function show(){
 let dialog=document.getElementById('nx-auth-screen');if(dialog)return dialog;
 const style=document.createElement('style');
 style.textContent=`
 .nx-auth-locked body>*:not(#nx-auth-screen){visibility:hidden!important}
 #nx-auth-screen{position:fixed;inset:0;z-index:99999;background:radial-gradient(circle at 50% 28%,#273e60,#05070e 75%);display:grid;place-items:center;padding:20px;color:#edf2ff;font:14px/1.5 system-ui,Arial;visibility:visible!important}
 #nx-auth-screen form{width:min(430px,100%);display:grid;gap:12px;padding:clamp(22px,4vw,36px);background:linear-gradient(145deg,#1c263c,#111722);border:1px solid #ffffff30;border-radius:25px;box-shadow:0 25px 75px #000a}
 #nx-auth-screen h2{margin:0;font-size:27px;letter-spacing:-1px;color:#fff}
 #nx-auth-screen p{color:#acbad0;font-size:13px;line-height:1.7;margin:0}
 #nx-auth-screen label{font-size:12px;color:#ccd6e5;font-weight:700}
 #nx-auth-screen input{color:#fff;width:100%;background:#090e1b;border:1px solid #ffffff38;border-radius:11px;padding:13px;font:16px system-ui}
 #nx-auth-screen button{background:linear-gradient(120deg,#e3f4ff,#b8c9ff);color:#13203d;border:0;border-radius:12px;padding:13px;font-weight:750;cursor:pointer}
 #nx-auth-screen button:disabled{opacity:.55;cursor:wait}
 #nx-auth-screen a{color:#b8d8ff;text-align:center;text-decoration:none;font-size:12px}
 #nx-auth-screen small{font-size:10px;line-height:1.6;color:#8898b1}
 #nx-auth-error{font-size:12px;color:#ff9eaf;min-height:15px}
 `;
 document.head.append(style);
 dialog=document.createElement('div');dialog.id='nx-auth-screen';
 dialog.innerHTML='<form id="nx-auth-form"><span style="font-size:30px;color:#afd9ff">◈ NEXUS 2027</span><h2 id="nx-auth-title">Yönetici doğrulaması</h2><p id="nx-auth-desc"></p><label for="nx-password">Yönetici parolası</label><input id="nx-password" type="password" autocomplete="current-password" required minlength="6" placeholder="En az 6 karakter"><label id="nx-confirm-label" for="nx-confirm" hidden>Parolayı tekrar yaz</label><input id="nx-confirm" type="password" autocomplete="new-password" placeholder="Parolayı doğrula" hidden><span id="nx-auth-error" role="alert"></span><button id="nx-auth-submit" type="submit">Devam et</button><a href="index.html">← NEXUS ana sayfa</a><small>Bu parola yalnızca yerel tarayıcı arayüzünü korur; sunucu tarafı erişim kontrolü değildir.</small></form>';
 document.body.append(dialog);return dialog;
}
async function requireAccess({force=false,reason='NEXUS yönetimine erişim için parolanı gir.'}={}){
 if(!force&&sessionStorage.getItem(UNLOCK)==='1')return true;
 const saved=record(),first=!saved,screen=show(),form=document.getElementById('nx-auth-form'),pass=document.getElementById('nx-password'),confirm=document.getElementById('nx-confirm'),error=document.getElementById('nx-auth-error'),submit=document.getElementById('nx-auth-submit');
 document.documentElement.classList.add('nx-auth-locked');
 document.getElementById('nx-auth-title').textContent=first?'Yönetici parolası oluştur':'Yönetici doğrulaması';
 document.getElementById('nx-auth-desc').textContent=first?'Bu tarayıcı için yönetici ve Mono tema parolası belirle. En az 6 karakter.':reason;
 document.getElementById('nx-confirm-label').hidden=!first;confirm.hidden=!first;confirm.required=first;pass.value='';confirm.value='';error.textContent='';
 return new Promise(resolve=>{
  form.onsubmit=async e=>{
   e.preventDefault();if(submit.disabled)return;
   if(pass.value.length<6){error.textContent='Parola en az 6 karakter olmalı.';return}
   if(first&&pass.value!==confirm.value){error.textContent='Parolalar eşleşmiyor.';return}
   submit.disabled=true;error.textContent='';
   try{
    if(first){const salt=crypto.getRandomValues(new Uint8Array(16)),hash=await keyHash(pass.value,salt);localStorage.setItem(KEY,JSON.stringify({salt:hex(salt),hash}));}
    else if((await keyHash(pass.value,bytes(saved.salt)))!==saved.hash){error.textContent='Parola yanlış.';submit.disabled=false;pass.value='';pass.focus();return}
    sessionStorage.setItem(UNLOCK,'1');screen.remove();document.documentElement.classList.remove('nx-auth-locked');resolve(true);
   }catch(err){error.textContent=err.message||'Doğrulama hatası';submit.disabled=false}
  }
  pass.focus();
 })
}
window.NXAuth={requireAccess,isUnlocked:()=>sessionStorage.getItem(UNLOCK)==='1',lock:()=>sessionStorage.removeItem(UNLOCK),hasPassword:()=>!!record()};
})();