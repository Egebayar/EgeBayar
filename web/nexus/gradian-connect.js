'use strict';(()=>{const N=window.NX27,{app,$,html,store,save,notice,load,hhmm}=N;
 const PREFIX='nxc27-',LIMIT=128*1024*1024,CHUNK=16384;let peer=null,conn=null,call=null,stream=null,remoteStream=null,authed=false,pending=null,pw='',id='',transfers=[],inbound=null,transferActive=false,queue=Promise.resolve(),failures=0,security='—',invite=new URLSearchParams(location.hash.slice(1));history.replaceState(null,'',location.pathname+location.search);
 const digit=n=>Array.from(crypto.getRandomValues(new Uint32Array(n)),x=>String(x%10)).join('');
 const fmt=x=>String(x).replace(/(\d{3})(?=\d)/g,'$1 ');
 try{id=store('connect.id','')}catch{}if(!/^\d{9}$/.test(id))id=''+(1+Number(digit(1))%9)+digit(8);
 app.innerHTML='<div class="connlayout"><aside class="connside"><div class="between"><b>CİHAZIM</b><span class="badge" id="connstate">Bağlanıyor</span></div><div class="connqr" id="connqr"></div><div class="connid" id="myid">--- --- ---</div><div class="connpw" id="mypw">------</div><div class="row" style="justify-content:center"><button id="copyid" class="btnsm">▢ Kopyala</button><button id="renewpw" class="btnsm">↻ Yeni parola</button></div><p class="hint" style="text-align:center">QR yalnızca güvenilir kişiyle paylaşılmalıdır. Her oturum için karşı tarafın onayı gerekir.</p><div class="hr"></div><h3>GÜVENLİK</h3><div class="mutedbox" style="font-size:12px">✓ WebRTC şifreli taşıma<br>✓ Oturum şifresi + manuel onay<br>✓ Ekran paylaşımı ayrıca izin ister<br>✓ Tek oturum · anında sonlandırma</div><p class="hint" style="margin-top:13px">Bu uygulama bir web tarayıcısı içinden Windows veya macOS ekranını uzaktan kontrol edemez. Karşılıklı onaylı ekran izleme ve dosya transferi sunar.</p><div class="hr"></div><a href="gradian-2027.html" class="navitem">⌂ Ana merkeze dön</a></aside><div class="connmain"><section class="connhero"><div class="row between"><span class="badge">DIRECT CONNECTION</span><span class="hint">NEXUS CONNECT · 2027</span></div><h1>Mesafe yok.<br>Bağlantı var.</h1><p>Uzaktaki bir cihazın ekranını izinle görüntüle, dosya aktar, birlikte çalış.</p></section><div id="connectLobby"><div class="panel panelpad" style="max-width:690px;margin:auto"><div class="between"><div><h2 style="margin:0 0 5px">Başka cihaza bağlan</h2><p class="muted" style="margin:0 0 18px">Karşı tarafın 9 haneli cihaz kodunu ve 6 haneli parolasını gir.</p></div><span class="badge">VERIFIED</span></div><form id="connectForm" class="col"><label class="field">Cihaz kimliği<input id="remoteid" inputmode="numeric" maxlength="11" placeholder="123 456 789" autocomplete="off"></label><label class="field">Oturum parolası<input id="remotepw" type="password" inputmode="numeric" maxlength="6" placeholder="••••••" autocomplete="off"></label><button class="primary" id="connectbtn" disabled>⇄ Güvenli bağlantı iste</button></form><p id="connectHint" class="hint">Cihazın çevrimiçi olması ve isteği onaylaması gerekir.</p></div></div><div id="connected" hidden><section class="panel panelpad" style="margin-bottom:16px"><div class="between"><div><b>● Aktif oturum</b><p class="muted" style="margin:3px 0 0">Cihaz: <strong id="connectedid"></strong> · Güvenlik kodu <b id="safetycode">—</b></p></div><button class="danger" id="disconnect">Oturumu bitir</button></div></section><div class="row" style="margin-bottom:14px"><button id="share" class="primary">▣ Ekranımı paylaş</button><button id="fullscreen" disabled>⛶ Tam ekran</button><span id="sharedStatus" class="muted">Ekran paylaşımı başlatılmadı</span></div><div class="connscreen" id="screenbox"><div id="emptyScreen" class="muted" style="text-align:center;padding:30px"><div style="font-size:44px">◉</div><b>Paylaşım bekleniyor</b><p>Karşı tarafın ekran paylaşımını başlatmasını bekle.</p></div><video id="connvideo" autoplay playsinline muted hidden></video></div><div class="row" style="gap:15px;align-items:start;margin-top:18px"><div class="panel panelpad grow"><div class="between"><h3>Dosya aktarımı</h3><small class="hint">128 MB / dosya</small></div><div id="filedrop" class="filedrop" tabindex="0" role="button">☁<br><b>Dosyaları buraya sürükle</b><br><small class="muted">veya seçmek için tıkla</small></div><input type="file" id="connectFiles" multiple hidden><div id="transferlist"></div></div><div class="panel panelpad grow"><h3>Oturum mesajları</h3><div id="chatMessages" style="height:190px;overflow:auto;border:1px solid var(--line);border-radius:10px;padding:9px"></div><form id="chatForm" class="row" style="margin-top:10px"><input id="chatInput" class="grow" placeholder="Mesaj yaz…" maxlength="2000"><button class="primary">Gönder</button></form></div></div></div></div></div>';

 // GRADIAN CONNECT 2027 · Optional remote mouse. Existing screen, file and chat flows remain unchanged.
 const mouseStyle=document.createElement('style');
 mouseStyle.textContent=`
 .nxMousePanel{margin-top:18px;border:1px solid var(--line);border-radius:18px;overflow:hidden;background:var(--panel)}
 .nxMousePanel .nxMouseHead{padding:16px 19px;border-bottom:1px solid var(--line);display:flex;gap:13px;align-items:center}
 .nxMousePanel .nxMouseHead b{font-size:16px}.nxMousePanel .nxMouseHead p{font-size:12px;color:var(--muted);margin:5px 0 0}
 .nxMousePanel .nxMouseSections{padding:18px;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:17px}
 .nxMousePanel .nxMouseSections>div{min-width:0;padding:15px;border:1px solid var(--line);border-radius:14px;background:var(--raised)}
 .nxMousePanel h4{font-size:13px;margin:0 0 8px}.nxMousePanel .nxMouseHelp{font-size:11px;color:var(--muted);line-height:1.6}
 .nxMousePanel input{max-width:135px}.nxMousePanel .nxMouseRow{display:flex;gap:8px;flex-wrap:wrap;margin:10px 0}
 .nxTouchpad{touch-action:none;user-select:none;-webkit-user-select:none;border:1px solid #9caee5aa;border-radius:15px;min-height:170px;background:radial-gradient(at 50% 40%,#8b9edc33,transparent 72%),repeating-linear-gradient(0deg,transparent,transparent 24px,#8c9dc61f 25px),repeating-linear-gradient(90deg,transparent,transparent 24px,#8c9dc61f 25px),var(--panel);display:grid;place-items:center;cursor:crosshair;margin-top:12px}
 .nxTouchpad span{pointer-events:none;display:block;text-align:center;color:var(--muted);font-size:11px;line-height:1.8}
 .nxMousePanel .nxMouseBtn{padding:9px 12px;border-radius:9px}
 .nxMousePanel .nxMouseBadge{font-size:11px;font-weight:700;color:var(--muted);margin-left:auto}
 .nxMousePanel .nxMouseBadge.on{color:var(--success)}.nxMousePanel .nxMouseBadge.off{color:var(--danger)}
 @media(max-width:850px){.nxMousePanel .nxMouseSections{grid-template-columns:1fr}}
 `;
 document.head.append(mouseStyle);
 $('connected').insertAdjacentHTML('beforeend',`
 <section class="nxMousePanel" id="mousePanel"><div class="nxMouseHead"><div style="font-size:25px">🖱</div>
 <div><b>Telefondan bilgisayar faresini kontrol et</b><p>İsteğe bağlı · Windows yardımcısı + bilgisayar sahibinin açık onayı gerekir.</p></div><span class="nxMouseBadge" id="mouseState">PASİF</span></div>
 <div class="nxMouseSections"><div><h4>1 · Bilgisayarın başında</h4><p class="nxMouseHelp">Windows'ta yerel fare yardımcısını başlat. Ekranda gördüğün 6 haneli kodu sadece bilgisayardaki bu alana gir. Bağlantı ve ekran paylaşımı izinleri ayrıca geçerlidir.</p>
 <div class="nxMouseRow"><a class="btnsm" style="display:inline-block;border:1px solid var(--line);border-radius:9px;padding:9px" href="NEXUS-Fare-Yardimcisi.ps1" download="NEXUS-Fare-Yardimcisi.ps1">↓ Windows yardımcı dosyası</a></div>
 <div class="nxMouseRow"><input type="password" inputmode="numeric" autocomplete="off" maxlength="6" id="mouseAgentPin" placeholder="Yerel kod" aria-label="Fare yardımcısının yerel kodu"><button class="primary nxMouseBtn" id="mouseAgentConnect">Yerel yardımcıya bağlan</button></div>
 <div class="nxMouseHelp" id="mouseHelperState">Yardımcı bağlı değil. Program sadece 127.0.0.1 üzerinden çalışır ve bilgisayarında açıkça başlatılmalıdır.</div>
 <p class="nxMouseHelp" style="margin:9px 0 0">Yardımcıyı çalıştırmak için indirilen dosyaya sağ tıkla → PowerShell ile çalıştır. Engellenirse PowerShell'de güvenilir dosya yoluyla çalıştır. İstediğin an pencereyi kapat.</p></div>
 <div><h4>2 · Telefonundan bağlantıyı kontrol et</h4><p class="nxMouseHelp">Cihazlar mevcut NEXUS Connect oturumunda eşleşmiş olmalı. Bilgisayardaki kullanıcı fare erişimini ayrıca onaylar.</p>
 <div class="nxMouseRow"><button class="primary nxMouseBtn" id="requestMouse">✋ Fare kontrolü iste</button><button class="danger nxMouseBtn" id="stopMouse">■ Kontrolü durdur</button></div>
 <div id="nxTouchpad" class="nxTouchpad" tabindex="0" role="group" aria-label="Uzaktan fare dokunmatik alanı"><span>⇄ Parmağını sürükle<br>Bilgisayar faresini hareket ettir</span></div>
 <div class="nxMouseRow"><button class="nxMouseBtn" id="mouseLeft">Sol tık</button><button class="nxMouseBtn" id="mouseDouble">Çift tık</button><button class="nxMouseBtn" id="mouseRight">Sağ tık</button><button class="nxMouseBtn" id="mouseScrollUp">Yukarı ↑</button><button class="nxMouseBtn" id="mouseScrollDown">Aşağı ↓</button></div>
 <div class="nxMouseHelp" id="mousePhoneState">Uzak kontrol kapalı.</div></div></div></section>`);
 const mouseConsent=document.createElement('dialog');mouseConsent.innerHTML='<h3>Fare kontrolü onayı</h3><p>Karşı cihaz bilgisayarının faresini kullanmak istiyor. Bu kişi senin kontrolün olmadan fareyi yönetemez. Yalnızca tanıdığın kişiye izin ver.</p><div class="row"><button class="primary" id="grantMouse">İzin ver</button><button class="danger" id="denyMouse">Reddet</button></div>';document.body.append(mouseConsent);
 let mouseAgent=null,mouseHelperReady=false,mousePermission=false,mouseActive=false,mouseLast=0;
 function mouseRefresh(){
   const on=mousePermission||mouseActive;
   $('mouseState').textContent=on?'FARE KONTROLÜ AÇIK':'PASİF';$('mouseState').classList.toggle('on',on);
   $('mousePhoneState').textContent=mouseActive?'✓ Bilgisayar onayladı. Dokunmatik alan ve tıklama tuşlarını kullan.':'Bilgisayarın izni bekleniyor veya kontrol kapalı.';
   $('mouseHelperState').textContent=mouseHelperReady?'✓ Yerel Windows fare yardımcısı bağlı. Onaylanmış istekleri kabul edebilir.':'Yardımcı bağlı değil. Programı bilgisayarında çalıştır, kodunu gir.';
   $('requestMouse').disabled=!authed||mouseActive;
 }
 function mouseStop(broadcast=true,closeHelper=false){
   if(broadcast&&authed&&conn?.open)send({t:'mouse-stop'});
   mousePermission=false;mouseActive=false;mouseConsent.open&&mouseConsent.close();
   if(closeHelper&&mouseAgent){const w=mouseAgent;mouseAgent=null;mouseHelperReady=false;try{w.onclose=null;w.close()}catch{}}
   mouseRefresh();
 }
 function mouseSend(mode,dx=0,dy=0){
   if(!authed||!mouseActive||!conn?.open)return;
   if(!['move','left','right','down','up','scroll'].includes(mode))return;
   send({t:'mouse',mode,dx:Math.max(-75,Math.min(75,Number(dx)||0)),dy:Math.max(-360,Math.min(360,Number(dy)||0))});
 }
 $('mouseAgentConnect').onclick=()=>{
   const pin=$('mouseAgentPin').value.trim();
   if(!/^\d{6}$/.test(pin))return notice('Windows yardımcı kodunu 6 haneli gir.','error');
   if(mouseAgent){try{mouseAgent.close()}catch{}}
   let w;try{w=new WebSocket('ws://127.0.0.1:8765/')}catch{return notice('Yerel yardımcıya bağlantı başlatılamadı.','error')}
   mouseAgent=w;mouseHelperReady=false;$('mouseHelperState').textContent='Yerel fare yardımcısına bağlanılıyor…';
   w.onopen=()=>{w.send(JSON.stringify({type:'auth',pin}));$('mouseAgentPin').value=''};
   w.onmessage=e=>{let data;try{data=JSON.parse(e.data)}catch{return}
     if(data.type==='auth-ok'){mouseHelperReady=true;notice('Bilgisayardaki yerel fare yardımcısı hazır.');mouseRefresh()}
     if(data.type==='auth-fail'){mouseHelperReady=false;notice('Yerel yardımcı kodu hatalı.','error');mouseRefresh()}
   };
   w.onerror=()=>notice('Yardımcıya bağlanılamadı. Program açık mı?','error');
   w.onclose=()=>{if(mouseAgent===w){mouseAgent=null;mouseHelperReady=false;mouseStop(true,false)}};
 };
 $('requestMouse').onclick=()=>{if(!authed)return notice('Önce normal Connect bağlantısı kur.');if(!send({t:'mouse-request'}))notice('İstek gönderilemedi.','error');else notice('Fare kontrol izni isteniyor.')};
 $('stopMouse').onclick=()=>{mouseStop(true,false);notice('Fare kontrolü durduruldu.')};
 $('grantMouse').onclick=()=>{mouseConsent.close();if(!mouseHelperReady||!authed)return notice('Yerel yardımcı bağlı olmalı.','error');mousePermission=true;send({t:'mouse-granted'});mouseRefresh();notice('Karşı cihaza fare izni verildi.')};
 $('denyMouse').onclick=()=>{mouseConsent.close();send({t:'mouse-denied'});mouseStop(false,false)};
 mouseConsent.oncancel=e=>{e.preventDefault();$('denyMouse').click()};
 const pad=$('nxTouchpad');let pointer=null;
 pad.onpointerdown=e=>{if(!mouseActive)return;pointer={id:e.pointerId,x:e.clientX,y:e.clientY};pad.setPointerCapture?.(e.pointerId);e.preventDefault()};
 pad.onpointermove=e=>{if(!pointer||pointer.id!==e.pointerId||!mouseActive)return;e.preventDefault();const now=performance.now();const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y;pointer.x=e.clientX;pointer.y=e.clientY;if(now-mouseLast<25)return;mouseLast=now;mouseSend('move',dx*2.2,dy*2.2)};
 pad.onpointerup=pad.onpointercancel=()=>pointer=null;
 pad.onwheel=e=>{if(!mouseActive)return;e.preventDefault();mouseSend('scroll',0,e.deltaY>0?-120:120)};
 $('mouseLeft').onclick=()=>mouseSend('left');
 $('mouseDouble').onclick=()=>{mouseSend('left');setTimeout(()=>mouseSend('left'),145)};
 $('mouseRight').onclick=()=>mouseSend('right');
 $('mouseScrollUp').onclick=()=>mouseSend('scroll',0,120);
 $('mouseScrollDown').onclick=()=>mouseSend('scroll',0,-120);
 function handleMousePacket(d){
   if(d.t==='mouse-request'){if(!mouseHelperReady||mouseAgent?.readyState!==WebSocket.OPEN){send({t:'mouse-denied'});notice('Telefon fare istiyor; önce Windows yardımcısını başlat.','error')}else mouseConsent.showModal();return true}
   if(d.t==='mouse-granted'){mouseActive=true;mouseRefresh();notice('Bilgisayar fare kontrolüne izin verdi.');return true}
   if(d.t==='mouse-denied'){mouseActive=false;mouseRefresh();notice('Fare kontrol izni reddedildi.');return true}
   if(d.t==='mouse-stop'){mouseStop(false,false);notice('Fare kontrolü karşı tarafça durduruldu.');return true}
   if(d.t==='mouse'){if(!mousePermission||!mouseHelperReady||mouseAgent?.readyState!==WebSocket.OPEN)return true;
    if(!['move','left','right','down','up','scroll'].includes(d.mode))return true;
    const dx=Math.max(-75,Math.min(75,Number(d.dx)||0)),dy=Math.max(-360,Math.min(360,Number(d.dy)||0));
    try{mouseAgent.send(JSON.stringify({type:'mouse',mode:d.mode,dx,dy}))}catch{mouseStop(true,false)}
    return true}
   return false;
 }
 setInterval(()=>{if(mouseHelperReady&&mouseAgent?.readyState===WebSocket.OPEN)try{mouseAgent.send(JSON.stringify({type:'ping'}))}catch{}},20000);
 mouseRefresh();
 const ask=document.createElement('dialog');ask.innerHTML='<h3>Bağlantı isteği</h3><p><b id="requestid"></b> cihazı bağlanmak istiyor.</p><p>Güvenlik doğrulaması: <b id="requestcode"></b>. Bu kişiyi tanımıyorsan reddet.</p><div class="row"><button class="primary" id="acceptConn">✓ Onayla</button><button id="denyConn">Reddet</button></div>';document.body.append(ask);
 const offer=document.createElement('dialog');offer.innerHTML='<h3>Dosya alma izni</h3><p id="offerdetails"></p><div class="row"><button class="primary" id="allowFile">Dosyayı al</button><button id="denyFile">Reddet</button></div>';document.body.append(offer);
 function status(t,error=false){$('connstate').textContent=t;$('connstate').style.color=error?'var(--danger)':'var(--success)';$('connectHint').textContent=t}
 function renew(){pw=digit(6);failures=0;$('mypw').textContent=pw;drawQR()}$('renewpw').onclick=renew;
 function drawQR(){let root=$('connqr');root.textContent='';const inviteURL=location.href.split('#')[0].replace(/\?.*$/,'')+'?app=connect#id='+id+'&pw='+pw;if(!window.QRCode){root.textContent='QR kod hazırlanıyor';return}new QRCode(root,{text:inviteURL,width:152,height:152,correctLevel:QRCode.CorrectLevel.M})}
 $('copyid').onclick=async()=>{try{await navigator.clipboard.writeText('NEXUS Connect\nKimlik: '+fmt(id)+'\nParola: '+pw);notice('Cihaz kimliği ve parolası kopyalandı.')}catch{notice('Kopyalama engellendi. Kodları elle seçebilirsin.','error')}};
 async function fingerprints(){try{const pc=conn?.peerConnection,a=[pc?.localDescription?.sdp,pc?.remoteDescription?.sdp].map(x=>x?.match(/a=fingerprint:\S+ (\S+)/)?.[1]);if(!a[0]||!a[1])return '—';const txt=a.sort().join(':'),digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(txt));const data=new DataView(digest);return String(data.getUint32(0)%1000000).padStart(6,'0')}catch{return '—'}}
 function send(message,c=conn){if(!c?.open)return false;try{c.send(message);return true}catch{return false}}
 function clearPeerSession(){mouseStop(false,true);const c=conn;conn=null;authed=false;pending=null;inbound=null;queue=Promise.resolve();transferActive=false;if(stream){stream.getTracks().forEach(t=>t.stop());stream=null}if(call){call.close();call=null}$('connvideo').srcObject=null;$('connvideo').hidden=true;$('emptyScreen').hidden=false;$('connected').hidden=true;$('connectLobby').hidden=false;$('transferlist').textContent='';$('chatMessages').textContent='';$('share').textContent='▣ Ekranımı paylaş';$('fullscreen').disabled=true;ask.open&&ask.close();offer.open&&offer.close();try{c?.close()}catch{}renew()}
 function wire(c,outgoing,password){if(conn){c.on('open',()=>{send({t:'deny',reason:'Cihaz meşgul'},c);c.close()});return}conn=c;let authTimer=setTimeout(()=>{if(!authed&&conn===c){clearPeerSession();status('Onay süresi doldu',true)}},65000);c.on('open',async()=>{if(outgoing){security=await fingerprints();send({t:'auth',pass:password});status('Cihazın onayı bekleniyor…')}});c.on('data',async d=>{if(d instanceof Blob||d instanceof ArrayBuffer||ArrayBuffer.isView(d)){if(authed&&inbound?.allowed)receiveChunk(d);return}if(!d||typeof d!=='object')return;
 if(d.t==='auth'&&!outgoing&&!authed){if(String(d.pass)!==pw){if(++failures>=5)renew();send({t:'deny',reason:'Yanlış oturum parolası'});setTimeout(()=>{if(conn===c)clearPeerSession()},600);return}pending=c;security=await fingerprints();$('requestid').textContent=fmt(c.peer.slice(PREFIX.length));$('requestcode').textContent=security;ask.showModal();return}
 if(d.t==='accept'&&outgoing){clearTimeout(authTimer);openSession();return}
 if(d.t==='deny'&&outgoing){clearTimeout(authTimer);clearPeerSession();status(d.reason||'İstek reddedildi',true);return}
 if(!authed)return;
 if(handleMousePacket(d))return;
 if(d.t==='end'){clearPeerSession();status('Oturum kapatıldı');return}
 if(d.t==='chat'){chatMessage(d.text,'Karşı taraf');return}
 if(d.t==='screen-stop'){hideVideo();return}
 if(d.t==='file-offer'){fileOffer(d);return}
 if(d.t==='file-ok'){if(activeTransfer?.id===d.id)activeTransfer.resolve(true);return}
 if(d.t==='file-no'){if(activeTransfer?.id===d.id)activeTransfer.resolve(false);return}
 if(d.t==='file-done'){if(inbound&&inbound.id===d.id)finishFile()}
 });c.on('close',()=>{clearTimeout(authTimer);if(conn===c){clearPeerSession();status('Bağlantı sona erdi')}});c.on('error',()=>{clearTimeout(authTimer);if(conn===c){clearPeerSession();status('Oturum hatası',true)}})}
 function openSession(){authed=true;security=security||'—';$('connectLobby').hidden=true;$('connected').hidden=false;$('connectedid').textContent=fmt(conn.peer.slice(PREFIX.length));$('safetycode').textContent=security;status('Oturum bağlı');$('chatMessages').textContent='';chatMessage('Oturum güvenli bağlantı ile açıldı.','Sistem');mouseRefresh()}
 $('acceptConn').onclick=()=>{ask.close();send({t:'accept'});openSession()};$('denyConn').onclick=()=>{ask.close();send({t:'deny',reason:'İstek reddedildi'});setTimeout(clearPeerSession,500)};ask.oncancel=e=>e.preventDefault();
 $('connectForm').onsubmit=e=>{e.preventDefault();if(!peer?.open)return;let remote=$('remoteid').value.replace(/\D/g,''),password=$('remotepw').value.replace(/\D/g,'');if(remote.length!==9||password.length!==6)return notice('9 haneli kimlik ve 6 haneli parola gir.','error');if(remote===id)return notice('Kendi cihazına bağlanamazsın.','error');if(conn)return notice('Önce mevcut oturumu kapat.');status('Cihaz aranıyor…');wire(peer.connect(PREFIX+remote,{reliable:true,serialization:'binary'}),true,password)};
 $('disconnect').onclick=()=>{send({t:'end'});clearPeerSession();status('Oturum sonlandırıldı.')};
 function hideVideo(){$('connvideo').srcObject=null;$('connvideo').hidden=true;$('emptyScreen').hidden=false;$('fullscreen').disabled=true;$('sharedStatus').textContent='Ekran paylaşımı durdu'}
 function showVideo(s,label){$('connvideo').srcObject=s;$('connvideo').hidden=false;$('emptyScreen').hidden=true;$('fullscreen').disabled=false;$('sharedStatus').textContent=label}
 function stopShare(){if(!stream)return;stream.getTracks().forEach(t=>t.stop());stream=null;send({t:'screen-stop'});if(call){call.close();call=null}hideVideo();$('share').textContent='▣ Ekranımı paylaş'}
 $('share').onclick=async()=>{if(stream)return stopShare();if(!navigator.mediaDevices?.getDisplayMedia)return notice('Bu tarayıcı ekran paylaşımını desteklemiyor. HTTPS + masaüstü tarayıcı gerekir.','error');let c=conn;try{let s=await navigator.mediaDevices.getDisplayMedia({video:{frameRate:24},audio:false});if(conn!==c||!authed)return s.getTracks().forEach(t=>t.stop());stream=s;call=peer.call(conn.peer,s);showVideo(s,'Kendi ekranın karşı tarafa gösteriliyor');$('share').textContent='■ Paylaşımı durdur';s.getVideoTracks()[0].onended=stopShare}catch{notice('Ekran paylaşımı başlatılmadı.','error')}};
 $('fullscreen').onclick=()=>$('screenbox').requestFullscreen?.();
 function chatMessage(msg,by){const div=document.createElement('div');div.style.cssText='padding:7px 9px;border-bottom:1px solid var(--line);overflow-wrap:anywhere';const b=document.createElement('b');b.textContent=by+': ';const text=document.createTextNode(String(msg));div.append(b,text);$('chatMessages').append(div);$('chatMessages').scrollTop=$('chatMessages').scrollHeight}
 $('chatForm').onsubmit=e=>{e.preventDefault();const msg=$('chatInput').value.trim();if(!msg)return;if(send({t:'chat',text:msg.slice(0,2000)})){chatMessage(msg,'Ben');$('chatInput').value=''}};
 let activeTransfer=null;
 function progressUI(label){const div=document.createElement('div');div.className='fileentry';const container=document.createElement('div');container.style.flex='1';const name=document.createElement('div');name.textContent=label;const p=document.createElement('progress');p.max=1;p.value=0;container.append(name,p);div.append(container);$('transferlist').prepend(div);return{name,p,div}}
 function sendFiles(list){for(const f of [...list]){if(f.size>LIMIT){notice(f.name+' · 128 MB sınırı aşıldı.','error');continue}queue=queue.then(()=>transferFile(f)).catch(()=>notice('Dosya gönderimi başarısız.','error'))}}
 async function transferFile(file){if(!conn?.open||!authed)return;const c=conn,id='f'+Date.now()+Math.random().toString(36).slice(2),ui=progressUI('İzin bekleniyor · '+file.name);let accepted=await new Promise(resolve=>{activeTransfer={id,resolve};send({t:'file-offer',id,name:file.name.slice(0,180),size:file.size,type:file.type});setTimeout(()=>{if(activeTransfer?.id===id){activeTransfer=null;resolve(false)}},30000)});if(conn!==c||!accepted){ui.name.textContent='Reddedildi: '+file.name;return}activeTransfer=null;ui.name.textContent='Gönderiliyor · '+file.name;for(let offset=0;offset<file.size;offset+=CHUNK){if(conn!==c)return;const buffer=await file.slice(offset,offset+CHUNK).arrayBuffer();while(conn===c&&c.dataChannel?.bufferedAmount>1024*1024)await new Promise(r=>setTimeout(r,30));if(conn!==c)return;c.send(buffer);ui.p.value=(offset+buffer.byteLength)/Math.max(1,file.size)}send({t:'file-done',id});ui.p.value=1;ui.name.textContent='Gönderildi ✓ '+file.name}
 function fileOffer(d){if(!authed||inbound)return send({t:'file-no',id:d.id});if(!Number.isFinite(d.size)||d.size<0||d.size>LIMIT||!/^f[a-zA-Z0-9.]+$/.test(String(d.id)))return send({t:'file-no',id:d.id});inbound={id:d.id,name:String(d.name||'dosya').slice(0,180),size:d.size,got:0,parts:[],allowed:false,ui:null};$('offerdetails').textContent=inbound.name+' · '+(d.size/1024/1024).toFixed(2)+' MB · Almak istiyor musun?';offer.showModal()}
 $('allowFile').onclick=()=>{offer.close();if(!inbound)return;inbound.allowed=true;inbound.ui=progressUI('Alınıyor · '+inbound.name);send({t:'file-ok',id:inbound.id});if(inbound.size===0)finishFile()};$('denyFile').onclick=()=>{offer.close();if(inbound)send({t:'file-no',id:inbound.id});inbound=null};offer.oncancel=e=>e.preventDefault();
 async function receiveChunk(data){const f=inbound;if(!f||!f.allowed)return;const buf=data instanceof Blob?await data.arrayBuffer():data instanceof ArrayBuffer?data:data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength);if(f.got+buf.byteLength>f.size){inbound=null;return notice('Gelen dosyanın boyutu beklenenden farklı.','error')}f.parts.push(buf);f.got+=buf.byteLength;f.ui.p.value=f.got/Math.max(1,f.size);if(f.got===f.size)finishFile()}
 function finishFile(){const f=inbound;if(!f||!f.allowed)return;inbound=null;if(f.got!==f.size)return notice('Aktarım eksik.','error');const blob=new Blob(f.parts,{type:'application/octet-stream'}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=f.name;a.textContent='↓ İndir · '+f.name;a.className='btnsm';f.ui.name.replaceWith(a);f.ui.p.value=1;setTimeout(()=>URL.revokeObjectURL(url),180000);notice('Dosya alındı: '+f.name)}
 $('filedrop').onclick=()=>$('connectFiles').click();$('filedrop').onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();$('connectFiles').click()}};$('connectFiles').onchange=e=>{sendFiles(e.target.files);e.target.value=''};$('filedrop').ondragover=e=>{e.preventDefault();$('filedrop').classList.add('over')};$('filedrop').ondragleave=()=>$('filedrop').classList.remove('over');$('filedrop').ondrop=e=>{e.preventDefault();$('filedrop').classList.remove('over');sendFiles(e.dataTransfer.files)};
 async function init(){try{await load('https://cdnjs.cloudflare.com/ajax/libs/peerjs/1.5.4/peerjs.min.js');await load('https://cdnjs.cloudflare.com/ajax/libs/qrcodejs/1.0.0/qrcode.min.js');if(!window.Peer)throw Error('P2P kütüphanesi erişilemedi');peer=new Peer(PREFIX+id);peer.on('open',()=>{save('connect.id',id);$('myid').textContent=fmt(id);$('connectbtn').disabled=false;status('Bağlantıya hazır');drawQR();if(invite.get('id')){$('remoteid').value=fmt(invite.get('id'));$('remotepw').value=invite.get('pw')||'';notice('Davet kodları dolduruldu. Bağlanmak için onay ver.') }});peer.on('connection',c=>wire(c,false));peer.on('call',c=>{if(!authed||!conn||c.peer!==conn.peer)return c.close();call=c;c.answer();c.on('stream',s=>showVideo(s,'Karşı cihazın ekranı gösteriliyor'));c.on('close',hideVideo)});peer.on('disconnected',()=>{status('Sinyal bağlantısı koptu, yeniden deneniyor',true);setTimeout(()=>{try{peer.reconnect()}catch{}},2500)});peer.on('error',e=>{if(e.type==='unavailable-id'){id=''+(1+Number(digit(1))%9)+digit(8);peer.destroy();return init()}if(e.type==='peer-unavailable'){clearPeerSession();return status('Uzak cihaz bulunamadı',true)}status('Bağlantı hatası: '+e.type,true)})}catch(e){status('Bağlantı kütüphanesi yüklenemedi',true);$('connqr').textContent='Bağlantı çevrimdışı';notice('İnternet gerekli.','error')}}
 renew();init();window.addEventListener('beforeunload',()=>{stream?.getTracks().forEach(t=>t.stop());try{peer?.destroy()}catch{}});
})();