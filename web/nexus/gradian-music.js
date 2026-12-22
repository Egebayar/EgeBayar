'use strict';(()=>{const N=window.NX27,{app,$,html,store,save,notice,hhmm}=N;
 let tracks=[],locals=[],favs=store('music.favs',[]),lists=store('music.lists',{'Beğenilenler':[]}),queue=[],idx=-1,now=null,random=false,repeat=0,view='discover',listName='',searched='Türkçe Pop',searchNum=0;
 const sound=new Audio();sound.preload='none';document.body.append(sound);sound.volume=.8;
 const proStyle=document.createElement('link');proStyle.rel='stylesheet';proStyle.href='gradian-music-classic-2027.css?v=28.1';document.head.append(proStyle);
 app.innerHTML='<div class="musiclayout"><aside class="musicside"><div class="between"><b style="font-size:19px">E-MUSIC</b><span class="chip">2027</span></div><div class="hr"></div><button class="navitem on" data-nav="discover">⌂ &nbsp; Keşfet</button><button class="navitem" data-nav="favs">♥ &nbsp; Beğenilenler</button><button class="navitem" data-nav="locals">▣ &nbsp; Yerel müzik</button><button class="navitem" data-nav="queue">≡ &nbsp; Çalma sırası</button><div class="hr"></div><div class="between"><h3 style="font-size:11px;letter-spacing:1px;margin:0">ÇALMA LİSTELERİN</h3><button id="addlist" class="btnsm">＋</button></div><div class="list" id="playlists"></div><div class="hr"></div><label class="primary" style="display:block;text-align:center;cursor:pointer;padding:10px;border-radius:10px">＋ Yerel müzik ekle<input id="localpick" type="file" accept="audio/*" multiple hidden></label><div class="mutedbox" style="margin-top:17px;font-size:11px">Arama sonuçları iTunes tarafından sunulan kısa, lisanslı önizlemelerdir. Tam uzunluk için kendi ses dosyalarını kullan. Korunan müziklerin indirilmesi sağlanmaz.</div><a href="https://ornate-liger-36d47e.netlify.app/" target="_blank" rel="noopener" class="navitem" style="margin-top:12px">↗ ETUBE platformu</a></aside><section class="musicmain"><div class="row"><input id="musicquery" class="grow" style="max-width:510px;background:#ffffff15" placeholder="Şarkı, sanatçı veya albüm arayın"><button id="searchmusic" class="primary">⌕ Ara</button></div><div class="musicbanner" style="margin-top:22px"><small style="letter-spacing:2px">YOUR SOUND • YOUR SPACE</small><h1>Müziğin ritmi<br>seninle.</h1><p style="margin:4px 0 0;color:#fff9">Keşfet · Kaydet · Çal</p></div><div class="row" id="genres" style="margin:20px 0">'+['Türkçe Pop','Rock','Lo-fi','Rap','Jazz','Elektronik','Klasik','Film Müzikleri'].map(t=>'<button class="chip" data-term="'+html(t)+'">'+html(t)+'</button>').join('')+'</div><div class="between"><div><h2 id="musictitle" style="margin:10px 0 0;font-size:25px;letter-spacing:-.04em">Keşfet</h2><p class="muted" id="musicdesc" style="margin:4px 0">Parçaları ara</p></div><button id="playall" class="btnsm">▶ Hepsini çal</button></div><div id="songs" class="songs"></div></section></div><div class="musicplayer"><div class="row nowplaying" style="min-width:0"><img id="cover" class="thumb" style="width:48px;height:48px" alt=""><div class="grow truncate"><b id="trackname" class="truncate" style="display:block">Parça seç</b><small id="artistname" class="muted truncate">Hazır</small></div><button id="likeNow" class="ghost">♡</button></div><div class="playercontrols"><div class="row" style="justify-content:center"><button id="shuffle" title="Karıştır">⇄</button><button id="backward" title="Önceki">⏮</button><button id="play" class="play">▶</button><button id="forward" title="Sonraki">⏭</button><button id="repeat" title="Tekrar">↻</button></div><div class="progress"><span id="startat">0:00</span><input id="seek" type="range" min="0" max="1" value="0" step=".01"><span id="endat">0:00</span></div></div><div class="row volume" style="justify-content:end"><span>♫</span><input id="volume" type="range" min="0" max="100" value="80" style="max-width:150px"><button class="btnsm" id="queuebtn">Sıra ≡</button></div></div>';
 const isFav=t=>favs.some(x=>x.id===t.id);
 const serial=t=>({id:t.id,name:t.name,artist:t.artist,album:t.album||'',cover:t.cover||'',url:t.url,store:t.store||'',type:t.type});
 function showPlaylists(){$('playlists').innerHTML=Object.keys(lists).map(k=>'<div class="between"><button class="navitem grow" data-list="'+html(k)+'">♫ '+html(k)+' <small class="muted">'+lists[k].length+'</small></button>'+(k!=='Beğenilenler'?'<button class="ghost btnsm" data-rmlist="'+html(k)+'">×</button>':'')+'</div>').join('');$('playlists').querySelectorAll('[data-list]').forEach(b=>b.onclick=()=>{listName=b.dataset.list;setView('list')});$('playlists').querySelectorAll('[data-rmlist]').forEach(b=>b.onclick=()=>{if(confirm('Liste silinsin mi?')){delete lists[b.dataset.rmlist];save('music.lists',lists);showPlaylists();setView('discover')}})}
 $('addlist').onclick=()=>{let n=prompt('Liste adı:');if(!n?.trim())return;n=n.trim().slice(0,50);if(lists[n])return notice('Bu ad zaten kullanılıyor.');lists[n]=[];save('music.lists',lists);showPlaylists();listName=n;setView('list')};showPlaylists();
 function getList(){return {discover:tracks,favs,locals,queue,list:lists[listName]||[]}[view]||[]}
 function setView(v){view=v;document.querySelectorAll('[data-nav]').forEach(b=>b.classList.toggle('on',b.dataset.nav===v));showSongs()}
 document.querySelectorAll('[data-nav]').forEach(b=>b.onclick=()=>setView(b.dataset.nav));$('queuebtn').onclick=()=>setView('queue');
 function showSongs(){const names={discover:'Keşfet · '+searched,favs:'Beğenilenler',locals:'Yerel müzikler',queue:'Çalma sırası',list:listName};$('musictitle').textContent=names[view];$('musicdesc').textContent=view==='discover'?'iTunes önizlemeleri · yaklaşık 30 saniye':getList().length+' parça';const t=getList();$('songs').innerHTML=t.map((x,i)=>'<div class="song '+(now?.id===x.id?'active':'')+'"><img class="cover" src="'+html(x.cover)+'" alt="" loading="lazy"><button class="texts" data-track="'+i+'" style="text-align:left;background:none;border:0;padding:0"><b>'+html(x.name)+'</b><small>'+html(x.artist)+(x.album?' · '+html(x.album):'')+'</small></button><button data-fav="'+i+'" title="Beğen">'+(isFav(x)?'♥':'♡')+'</button><button data-queue="'+i+'" title="Sıraya ekle">＋</button><button data-add="'+i+'" title="Listeye ekle">⋮</button>'+(x.store?'<a href="'+html(x.store)+'" target="_blank" rel="noopener" title="Resmi şarkı sayfası">↗</a>':'')+'</div>').join('')||'<div class="mutedbox">Burada henüz şarkı yok. Arama yapabilir veya ses dosyası yükleyebilirsin.</div>';
 $('songs').querySelectorAll('[data-track]').forEach(b=>b.onclick=()=>playFrom(t,+b.dataset.track));$('songs').querySelectorAll('[data-fav]').forEach(b=>b.onclick=()=>like(t[+b.dataset.fav]));$('songs').querySelectorAll('[data-queue]').forEach(b=>b.onclick=()=>{queue.push(t[+b.dataset.queue]);notice('Sıraya eklendi.');if(view==='queue')showSongs()});$('songs').querySelectorAll('[data-add]').forEach(b=>b.onclick=()=>addList(t[+b.dataset.add]))}
 function like(t){if(!t)return;let i=favs.findIndex(x=>x.id===t.id);if(i>=0)favs.splice(i,1);else if(t.type==='local')return notice('Yerel dosyalar yalnızca bu oturumda kullanılabilir.');else favs.unshift(serial(t));save('music.favs',favs);$('likeNow').textContent=now&&isFav(now)?'♥':'♡';showSongs()}
 $('likeNow').onclick=()=>like(now);
 function addList(t){let n=prompt('Çalma listesi adı:\n'+Object.keys(lists).join(' • '),Object.keys(lists)[0]);if(!n)return;if(!lists[n])return notice('Liste bulunamadı.');if(!lists[n].some(x=>x.id===t.id))lists[n].push(serial(t));save('music.lists',lists);showPlaylists();notice('Listeye eklendi.')}
 async function playFrom(a,i){if(!a.length)return;queue=[...a];idx=i;await playThis()}
 async function playThis(){now=queue[idx];if(!now)return;sound.src=now.url;sound.load();$('trackname').textContent=now.name;$('artistname').textContent=now.artist;$('cover').src=now.cover;$('likeNow').textContent=isFav(now)?'♥':'♡';try{await sound.play()}catch{notice('Oynatma engellendi. ▶ düğmesine bas.','error')}refresh();showSongs()}
 function refresh(){$('play').textContent=sound.paused?'▶':'❚❚';$('startat').textContent=hhmm(sound.currentTime);$('endat').textContent=hhmm(sound.duration);$('seek').max=Number.isFinite(sound.duration)?sound.duration:1;$('seek').value=sound.currentTime||0}
 function next(d){if(!queue.length)return;idx=random?Math.floor(Math.random()*queue.length):(idx+d+queue.length)%queue.length;playThis()}
 $('play').onclick=()=>{if(!now){if(getList().length)playFrom(getList(),0)}else if(sound.paused)sound.play().catch(()=>{});else sound.pause()};$('backward').onclick=()=>{if(sound.currentTime>3)sound.currentTime=0;else next(-1)};$('forward').onclick=()=>next(1);$('shuffle').onclick=()=>{random=!random;$('shuffle').style.color=random?'var(--accent)':''};$('repeat').onclick=()=>{repeat=(repeat+1)%3;$('repeat').textContent=['↻','↻','↻¹'][repeat];$('repeat').style.color=repeat?'var(--accent)':''};sound.onended=()=>{if(repeat===2){sound.currentTime=0;sound.play()}else if(idx<queue.length-1||repeat===1)next(1);else refresh()};sound.ontimeupdate=refresh;sound.onpause=refresh;sound.onplay=refresh;sound.onerror=()=>notice('Önizleme kaynağı açılamadı. Farklı bir parça deneyin.','error');sound.onstalled=()=>{if(!sound.paused)notice('Ağ yavaş. Müzik yükleniyor…')};$('seek').oninput=e=>sound.currentTime=+e.target.value;$('volume').oninput=e=>sound.volume=e.target.value/100;$('playall').onclick=()=>playFrom(getList(),0);
 $('localpick').onchange=e=>{for(let f of [...e.target.files])if(f.type.startsWith('audio/'))locals.push({id:'local-'+Date.now()+Math.random(),name:f.name.replace(/\.[^.]+$/,''),artist:'Kendi dosyam',album:'Yerel',cover:'',url:URL.createObjectURL(f),store:'',type:'local'});setView('locals');notice(locals.length+' parça yüklendi.')};
 $('musicquery').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search()}};$('searchmusic').onclick=search;document.querySelectorAll('[data-term]').forEach(b=>b.onclick=()=>{$('musicquery').value=b.dataset.term;search()});

 const service=document.createElement('div');service.className='music-service';service.setAttribute('role','status');
 service.innerHTML='<span>●</span><span id="musicServiceStatus">Katalog bağlantısı hazırlanıyor…</span><button id="musicRetry" type="button" hidden>Yeniden dene ↻</button>';
 $('songs').before(service);
 const statusText=document.getElementById('musicServiceStatus'),retryBtn=document.getElementById('musicRetry');
 retryBtn.onclick=()=>search();
 let searchCache=store('music.searchCache.v2',{})||{},searchAbort=null;
 function normalizeResults(data){
   return (Array.isArray(data?.results)?data.results:[]).filter(t=>t.previewUrl&&t.trackName).slice(0,45).map(t=>({
     id:'itunes-'+(t.trackId||t.previewUrl),name:t.trackName,artist:t.artistName||'Bilinmeyen sanatçı',
     album:t.collectionName||'',cover:(t.artworkUrl100||'').replace(/100x100/,'300x300').replace(/^http:/,'https:'),
     url:String(t.previewUrl).replace(/^http:/,'https:'),store:t.trackViewUrl||'',type:'preview'
   }));
 }
 function viaJSONP(q,ms=9500){
   return new Promise((resolve,reject)=>{
     const cb='nxMusic'+Date.now().toString(36)+Math.random().toString(36).slice(2);
     let done=false;const script=document.createElement('script');
     const cleanup=()=>{if(done)return;done=true;clearTimeout(timer);script.onerror=null;script.remove();try{delete window[cb]}catch{window[cb]=undefined}};
     const timer=setTimeout(()=>{cleanup();reject(new Error('Müzik servisi yanıt vermedi.'))},ms);
     window[cb]=data=>{cleanup();resolve(data)};
     script.async=true;script.referrerPolicy='no-referrer';
     script.src='https://itunes.apple.com/search?media=music&entity=song&limit=45&country=TR&callback='+encodeURIComponent(cb)+'&term='+encodeURIComponent(q);
     script.onerror=()=>{cleanup();reject(new Error('Müzik arama servisine ulaşılamadı.'))};
     document.head.append(script);
   })
 }
 async function askCatalog(q){
   if(searchAbort)searchAbort.abort();
   searchAbort=new AbortController();
   const ctrl=searchAbort;
   // Native JSON first; JSONP is an officially supported iTunes fallback for cross-origin browsers.
   const url='https://itunes.apple.com/search?media=music&entity=song&limit=45&country=TR&term='+encodeURIComponent(q);
   try{
     const timer=setTimeout(()=>ctrl.abort(),6500);
     try{const res=await fetch(url,{mode:'cors',credentials:'omit',signal:ctrl.signal,cache:'default'});
       if(!res.ok)throw Error('HTTP '+res.status);
       return await res.json();
     }finally{clearTimeout(timer)}
   }catch(e){
     if(e.name==='AbortError'&&ctrl.signal.reason!=='timeout'){}
     return await viaJSONP(q);
   }
 }
 async function search(){
   const q=$('musicquery').value.trim()||'Türkçe Pop';searched=q;view='discover';const id=++searchNum;
   const cached=searchCache[q.toLocaleLowerCase('tr')];
   retryBtn.hidden=true;statusText.textContent='Katalog aranıyor…';
   if(cached&&Array.isArray(cached.results)){
     tracks=normalizeResults(cached);showSongs();statusText.textContent='Kayıtlı arama sonuçları gösteriliyor; güncelleniyor…';
   }else $('songs').innerHTML='<div class="mutedbox">Parçalar aranıyor…</div>';
   try{
     const data=await askCatalog(q);if(id!==searchNum)return;
     const found=normalizeResults(data);
     if(!found.length){if(cached?.results?.length){statusText.textContent='Güncel sonuç bulunamadı. Önceki sonuçlar gösteriliyor.';retryBtn.hidden=false;return}
       tracks=[];showSongs();statusText.textContent='Bu aramayla eşleşen oynatılabilir önizleme yok.';return}
     tracks=found;showSongs();statusText.textContent=found.length+' parça · iTunes müzik önizlemeleri';
     searchCache[q.toLocaleLowerCase('tr')]={results:(data.results||[]).slice(0,45),date:Date.now()};
     const keys=Object.keys(searchCache);if(keys.length>6){keys.sort((a,b)=>searchCache[b].date-searchCache[a].date);keys.slice(6).forEach(k=>delete searchCache[k])}
     save('music.searchCache.v2',searchCache);
   }catch(e){
     if(id!==searchNum)return;
     if(cached?.results?.length){tracks=normalizeResults(cached);showSongs();statusText.textContent='Bağlantı kurulamadı; daha önce bulunan parçalar gösteriliyor.'}
     else{$('songs').innerHTML='<div class="mutedbox">Müzik kataloğuna ulaşılamadı. İnternetini kontrol edip yeniden dene veya kendi müzik dosyanı aç.</div>';statusText.textContent='Katalog geçici olarak erişilemiyor.'}
     retryBtn.hidden=false;notice('Müzik servisi geçici olarak yanıt vermiyor.','error');
   }
 }
 $('musicquery').value='Türkçe Pop';search();document.addEventListener('keydown',e=>{if(e.target.closest('input,textarea'))return;if(e.code==='Space'){e.preventDefault();$('play').click()}});
})();