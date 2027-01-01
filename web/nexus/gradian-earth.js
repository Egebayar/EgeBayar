'use strict';(()=>{const N=window.NX27,{app,$,html,store,save,notice,load,hhmm,download}=N;
 let places=store('earth.places',[]),searches=store('earth.recent',[]),map,tile,placeMarker=null,measure=[],routeLine=null,layer='satellite',searchCtrl=null;
 if(!Array.isArray(places))places=[];if(!Array.isArray(searches))searches=[];
 const earthCSS=document.createElement('link');earthCSS.rel='stylesheet';earthCSS.href='gradian-earth-pro.css?v=28.0';document.head.append(earthCSS);
 app.innerHTML='<div class="maplayout"><aside class="mapaside"><div class="between"><b>NEXUS Earth</b><span class="badge">LIVE MAP</span></div><p class="muted" style="margin:8px 0 20px">Dünyayı keşfet, konumları kaydet.</p><form id="geosearch" class="row" style="flex-wrap:nowrap"><input id="geoquery" class="grow" placeholder="Şehir, adres, koordinat..." aria-label="Konum ara"><button class="primary">⌕</button></form><div id="georesults" class="list" style="margin:10px 0"></div><div class="hr"></div><h3>GÖRÜNÜM</h3><div class="col"><button class="navitem on" data-layer="satellite">◉ Uydu görünümü</button><button class="navitem" data-layer="streets">▤ Sokak haritası</button><button class="navitem" data-layer="dark">◐ Gece haritası</button><button class="navitem" data-layer="topo">▱ Topografya</button></div><div class="hr"></div><div class="between"><h3 style="margin:0">KAYITLI KONUM</h3><button id="addplace" class="btnsm" title="Harita merkezini kaydet">＋</button></div><div class="list" id="placelist"></div><div class="hr"></div><h3>ÖLÇÜM</h3><div class="col"><button id="measure" class="navitem">⌖ Mesafe ölç</button><button id="clearMeasure" class="navitem">✕ Ölçümü temizle</button><p class="hint" id="measureInfo">İki veya daha fazla noktayı seçerek kuş uçuşu mesafeyi ölç.</p></div><div class="hr"></div><h3>SON ARAMALAR</h3><div class="list" id="recentlist"></div><p class="hint">Harita verileri © OpenStreetMap, Esri, CARTO ve OpenTopoMap. Uydu görüntüleri gerçek kaynak katmanlardan gelir; canlı yayın değildir.</p></aside><div class="mapview"><div id="earthmap"><div class="placeholder">Harita katmanı yükleniyor…</div></div><div class="maptools"><button id="locate" title="Konumum">⌾</button><button id="zoomIn" title="Yakınlaştır">＋</button><button id="zoomOut" title="Uzaklaştır">－</button><button id="fullEarth" title="Tam ekran">⛶</button><button id="copyEarth" title="Koordinat kopyala">▢</button><button id="globe3d" title="3B Dünya küresi" aria-pressed="false">◉ 3D</button></div><div id="earth3dshell" class="nx-earth3d-shell" hidden></div><div class="mapcoord" id="coordinates">39.00000° N, 35.00000° E · 6×</div></div></div>';

 const leafletCDNs=[
  ['https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.css','https://cdn.jsdelivr.net/npm/leaflet@1.9.4/dist/leaflet.js'],
  ['https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.css','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.js'],
  ['https://unpkg.com/leaflet@1.9.4/dist/leaflet.css','https://unpkg.com/leaflet@1.9.4/dist/leaflet.js']
 ];
 async function bootLeaflet(){
  if(window.L)return;
  for(const [style,script] of leafletCDNs){
   try{
    const css=document.createElement('link');css.rel='stylesheet';css.href=style;document.head.append(css);
    await Promise.race([load(script),new Promise((_,reject)=>setTimeout(()=>reject(Error('Harita CDN zaman aşımı')),9000))]);
    if(window.L)return;
   }catch{}
  }
  throw Error('Harita kütüphanesine erişilemiyor. CDN engeli veya internet kesintisi olabilir.')
 }
 function recent(){const row=$('recentlist');row.innerHTML=searches.length?searches.slice(0,5).map((s,i)=>'<button class="navitem" data-recent="'+i+'">⌕ '+html(s.label)+'</button>').join(''):'<small class="muted">Henüz arama yok</small>';row.querySelectorAll('[data-recent]').forEach(b=>b.onclick=()=>go(searches[+b.dataset.recent]))}
 function bookmarks(){const row=$('placelist');row.innerHTML=places.length?places.map((p,i)=>'<div class="between"><button class="navitem grow" data-go="'+i+'">★ <span class="truncate">'+html(p.label)+'</span></button><button class="ghost btnsm" data-del="'+i+'" title="Kaldır">×</button></div>').join(''):'<small class="muted">Henüz yer imi yok.</small>';row.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>go(places[+b.dataset.go]));row.querySelectorAll('[data-del]').forEach(b=>b.onclick=()=>{places.splice(+b.dataset.del,1);save('earth.places',places);bookmarks()})}bookmarks();recent();

 let loadingMap=false,resizeObserver=null;
 async function init(){
   if(loadingMap)return;loadingMap=true;
   $('earthmap').innerHTML='<div class="placeholder">Harita başlatılıyor…</div>';
   try{
     await bootLeaflet();
     $('earthmap').replaceChildren(); // Placeholder otherwise sits on top of map tiles.
     map=L.map('earthmap',{zoomControl:false,worldCopyJump:true,preferCanvas:true,zoomSnap:.5}).setView([37.8444,27.8442],9);
     map.attributionControl.setPrefix('Leaflet');
     map.on('moveend zoomend',coords);map.on('click',onClick);
     switchLayer('satellite');coords();
     if(typeof ResizeObserver==='function'){resizeObserver=new ResizeObserver(()=>map?.invalidateSize({animate:false}));resizeObserver.observe($('earthmap'))}
     setTimeout(()=>map?.invalidateSize({animate:false}),250);
     setTimeout(()=>map?.invalidateSize({animate:false}),1200);
     N.notice('Harita hazır.');
   }catch(e){
     $('earthmap').innerHTML='<div class="placeholder"><div>Harita yüklenemedi.<br><small>'+html(e.message||'Bağlantıyı kontrol et.')+'</small><p><button class="primary" id="retryMap">Tekrar dene ↻</button></p></div></div>';
     $('retryMap').onclick=()=>{if(map){map.remove();map=null}init()};
     notice('Harita başlatılamadı. Alternatif bağlantı denenebilir.','error')
   }finally{loadingMap=false}
 }
 const configs={
 satellite:['https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',19,'Tiles © Esri — Sources: Esri, Maxar, Earthstar Geographics, USDA, USGS'],
 streets:['https://tile.openstreetmap.org/{z}/{x}/{y}.png',19,'© OpenStreetMap contributors'],
 dark:['https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',20,'© OpenStreetMap contributors © CARTO'],
 topo:['https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',17,'© OpenTopoMap (CC-BY-SA) contributors']
 };
 function switchLayer(k){if(!map||!configs[k])return;let [u,maxZoom,attribution]=configs[k];if(tile)tile.remove();let errors=0;tile=L.tileLayer(u,{maxZoom,attribution,subdomains:k==='satellite'||k==='streets'?undefined:'abc',crossOrigin:true,keepBuffer:2,updateWhenIdle:true});tile.on('tileerror',()=>{errors++;if(errors===5){if(k!=='streets'){notice('Bu harita katmanı yanıt vermiyor. Sokak görünümüne geçiliyor.','error');switchLayer('streets')}else notice('Harita sunucusuna ulaşılamıyor. İnternet bağlantını kontrol et.','error')}});tile.addTo(map);layer=k;document.querySelectorAll('[data-layer]').forEach(b=>b.classList.toggle('on',b.dataset.layer===k));coords();setTimeout(()=>map?.invalidateSize({animate:false}),140)}
 document.querySelectorAll('[data-layer]').forEach(b=>b.onclick=()=>{hideGlobe();switchLayer(b.dataset.layer)});
 let globeView=null,globeVisible=false,globeLoading=false;
 function hideGlobe(){
   globeVisible=false;const shell=$('earth3dshell');shell.hidden=true;
   globeView?.setVisible(false);$('globe3d').setAttribute('aria-pressed','false');
   setTimeout(()=>map?.invalidateSize({animate:false}),90);
 }
 async function showGlobe(){
   if(globeLoading)return;
   if(globeVisible){hideGlobe();return}
   globeLoading=true;
   const b=$('globe3d');b.textContent='◌ 3D';
   try{
     if(!window.NXEarth3D)await N.load('gradian-earth-globe-3d.js?v=29.0');
     const shell=$('earth3dshell');shell.hidden=false;globeVisible=true;
     if(!globeView)globeView=window.NXEarth3D.mount(shell,{
       onClose:hideGlobe
     });
     else globeView.setVisible(true);
     b.setAttribute('aria-pressed','true');notice('3B küre açıldı. Sürükleyerek döndür, tekerlekle yakınlaştır.');
   }catch(err){hideGlobe();notice('3B küre yüklenemedi: '+err.message,'error')}
   finally{globeLoading=false;b.textContent='◉ 3D'}
 }
 $('globe3d').onclick=showGlobe;
 window.addEventListener('message',e=>{if(e.origin!==location.origin||e.data?.type!=='nx:window-state')return;globeView?.setVisible(Boolean(e.data.visible)&&globeVisible)});
 function coords(){if(!map)return;const p=map.getCenter();$('coordinates').textContent=p.lat.toFixed(5)+'°, '+p.lng.toFixed(5)+'° · '+map.getZoom()+'×'}
 function go(p){if(globeVisible){globeView?.go(p);return}if(!map)return;map.flyTo([+p.lat,+p.lon],Math.max(12,map.getZoom()),{duration:.7});if(placeMarker)placeMarker.remove();placeMarker=L.marker([p.lat,p.lon]).addTo(map).bindPopup(html(p.label)).openPopup();$('geoquery').value=p.label;$('georesults').textContent=''}
 function onClick(e){if(!map)return;if(measuring){measure.push(L.latLng(e.latlng));drawMeasure();return}if(placeMarker)placeMarker.remove();placeMarker=L.marker(e.latlng).addTo(map).bindPopup('Koordinat: '+e.latlng.lat.toFixed(5)+', '+e.latlng.lng.toFixed(5)).openPopup()}
 function km(a,b){let R=6371,dlat=(b.lat-a.lat)*Math.PI/180,dlon=(b.lng-a.lng)*Math.PI/180,c=2*Math.asin(Math.sqrt(Math.sin(dlat/2)**2+Math.cos(a.lat*Math.PI/180)*Math.cos(b.lat*Math.PI/180)*Math.sin(dlon/2)**2));return R*c}
 let measuring=false,measurePolyline=null;function drawMeasure(){if(measurePolyline)measurePolyline.remove();if(measure.length>1)measurePolyline=L.polyline(measure,{color:'#f2b8ff',dashArray:'9,7',weight:4}).addTo(map);let total=0;for(let i=1;i<measure.length;i++)total+=km(measure[i-1],measure[i]);$('measureInfo').textContent=measure.length+' nokta · '+total.toFixed(2)+' km kuş uçuşu'}
 $('measure').onclick=()=>{measuring=!measuring;$('measure').classList.toggle('on',measuring);$('measure').textContent=measuring?'✓ Ölçüm açık — haritaya tıkla':'⌖ Mesafe ölç';notice(measuring?'Haritaya tıklayarak nokta ekle.':'Ölçüm durduruldu.')};$('clearMeasure').onclick=()=>{measure=[];if(measurePolyline)measurePolyline.remove();drawMeasure()};
 let lastSearch=0,abort=null;
 $('geosearch').onsubmit=async e=>{
 e.preventDefault();const text=$('geoquery').value.trim();if(!text)return;
 if(!map)return notice('Harita hazır değil. Yeniden dene.','error');
 const coordinate=text.match(/^\s*(-?\d{1,3}(?:\.\d+)?)\s*[,; ]\s*(-?\d{1,3}(?:\.\d+)?)\s*$/);
 if(coordinate){const lat=Number(coordinate[1]),lon=Number(coordinate[2]);if(Math.abs(lat)>90||Math.abs(lon)>180)return notice('Geçerli enlem ve boylam gir.','error');go({lat,lon,label:'Koordinat '+lat+', '+lon});return}
 if(Date.now()-lastSearch<1000)return notice('Aramalar arasında bir saniye bırak.');
 lastSearch=Date.now();if(abort)abort.abort();abort=new AbortController();const signal=abort.signal;
 $('georesults').textContent='Konum aranıyor…';
 const timer=setTimeout(()=>abort.abort(),12000);
 try{
  let data=[];
  try{
   const r=await fetch('https://nominatim.openstreetmap.org/search?format=json&addressdetails=1&limit=6&q='+encodeURIComponent(text),{signal,headers:{'Accept-Language':'tr'}});
   if(!r.ok)throw Error('Nominatim '+r.status);
   data=(await r.json()).map(p=>({lat:Number(p.lat),lon:Number(p.lon),display_name:p.display_name}));
  }catch(err){
   if(signal.aborted)throw err;
   const fallback=await fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(text)+'&count=6&language=tr&format=json',{signal});
   if(!fallback.ok)throw Error('Yer arama servisleri cevap vermiyor');
   const result=await fallback.json();
   data=(result.results||[]).map(p=>({lat:p.latitude,lon:p.longitude,display_name:[p.name,p.admin1,p.country].filter(Boolean).join(', ')}));
  }
  if(signal.aborted)return;
  $('georesults').innerHTML=data.length?data.map((p,i)=>'<button class="navitem" data-search="'+i+'">⌖ '+html(p.display_name)+'</button>').join(''):'<div class="mutedbox">Konum bulunamadı. Daha kısa şehir adı veya koordinat dene.</div>';
  $('georesults').querySelectorAll('[data-search]').forEach(b=>b.onclick=()=>{
   const p=data[Number(b.dataset.search)],item={lat:p.lat,lon:p.lon,label:p.display_name};go(item);
   searches=[item,...searches.filter(v=>v.label!==item.label)].slice(0,15);save('earth.recent',searches);recent()
  });
 }catch(err){if(err.name!=='AbortError')$('georesults').textContent='Konum servisine ulaşılamadı. Koordinat gir veya tekrar dene.'}
 finally{clearTimeout(timer)}
 };
 $('addplace').onclick=()=>{if(!map)return;let p=map.getCenter(),name=prompt('Konuma isim ver:',($('geoquery').value||'Yeni konum').slice(0,70));if(!name)return;places.unshift({lat:p.lat,lon:p.lng,label:name.slice(0,90)});save('earth.places',places);bookmarks();notice('Konum kaydedildi.')};
 $('locate').onclick=()=>{if(!navigator.geolocation){notice('Cihaz konum paylaşımını desteklemiyor.','error');return}navigator.geolocation.getCurrentPosition(p=>{go({lat:p.coords.latitude,lon:p.coords.longitude,label:'Konumum'});notice('Konum bulundu.')},()=>notice('Konum izni verilmedi.','error'),{enableHighAccuracy:false,timeout:14000})};
 $('zoomIn').onclick=()=>map?.zoomIn();$('zoomOut').onclick=()=>map?.zoomOut();$('fullEarth').onclick=()=>document.querySelector('.mapview').requestFullscreen?.();$('copyEarth').onclick=async()=>{if(!map)return;const p=map.getCenter();try{await navigator.clipboard.writeText(p.lat.toFixed(6)+', '+p.lng.toFixed(6));notice('Koordinat kopyalandı.')}catch{notice('Kopyalanamadı.','error')}};
 window.addEventListener('pagehide',()=>{globeView?.destroy();resizeObserver?.disconnect()},{once:true});
 init();
})();