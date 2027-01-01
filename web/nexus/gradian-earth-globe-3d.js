/* NEXUS Earth 3D: offline-capable perspective globe and navigable coordinates.
   Uses real spherical 3D projection and daylight shading; not a photorealistic satellite map. */
'use strict';
window.NXEarth3D=(function(){
 const RAD=Math.PI/180;
 const polygons=[
 '-168,66 -140,70 -95,72 -80,73 -60,52 -70,43 -81,31 -80,25 -97,26 -97,18 -83,9 -105,20 -117,32 -124,48 -150,60',
 '-80,8 -60,10 -35,-6 -40,-22 -58,-38 -68,-55 -75,-45 -70,-18 -81,-5',
 '-17,15 -10,30 -6,36 10,37 32,31 43,12 51,11 40,-5 40,-16 27,-34 18,-34 12,-17 9,4 -8,4',
 '-10,36 -9,44 -1,46 -5,48 8,54 5,61 18,70 40,68 70,73 110,76 180,68 160,60 140,54 130,42 122,31 108,20 105,9 98,8 92,22 80,8 72,20 57,25 48,30 57,19 43,13 35,28 36,36 28,37 23,37 19,42 14,45 16,38 8,44 0,39 -5,36',
 '113,-22 130,-12 142,-11 153,-27 147,-38 130,-32 115,-35',
 '-52,60 -20,70 -20,82 -60,82 -55,70','-5,50 1,51 -2,58 -6,58'
 ].map(text=>text.split(' ').map(item=>item.split(',').map(Number)));
 const cities=[
 {name:'İstanbul',lat:41.0082,lon:28.9784},
 {name:'Ankara',lat:39.9334,lon:32.8597},
 {name:'Aydın',lat:37.845,lon:27.8396},
 {name:'Londra',lat:51.5072,lon:-.1276},
 {name:'New York',lat:40.7128,lon:-74.006},
 {name:'Tokyo',lat:35.6762,lon:139.6503},
 {name:'Sidney',lat:-33.8688,lon:151.2093},
 {name:'Paris',lat:48.8566,lon:2.3522},
 {name:'Kahire',lat:30.0444,lon:31.2357}
 ];
 function inside(poly,x,y){let state=false;for(let i=0,j=poly.length-1;i<poly.length;j=i++){
  const a=poly[i],b=poly[j];
  if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])state=!state
 }return state}
 function xyz(lat,lon){return[Math.cos(lat*RAD)*Math.sin(lon*RAD),Math.sin(lat*RAD),Math.cos(lat*RAD)*Math.cos(lon*RAD)]}
 const land=[];
 for(let lat=-58;lat<80;lat+=2.35){
   for(let lon=-179;lon<=179;lon+=2.35/Math.max(.32,Math.cos(lat*RAD))){
     if(polygons.some(p=>inside(p,lon,lat)))land.push({v:xyz(lat,lon),h:lat,lon})
   }
 }
 const stars=Array.from({length:170},(_,i)=>[(Math.sin(i*72.13)*4231%1+1)%1,(Math.cos(i*19.21)*4123%1+1)%1,i%5/5]);
 function mount(container,opts={}){
  const canvas=document.createElement('canvas');canvas.className='nx-earth3d-canvas';canvas.setAttribute('role','img');canvas.setAttribute('aria-label','Sürüklenebilir, matematiksel olarak üç boyutlu dünya küresi; şehir noktaları ve gece gündüz aydınlatması');
  const note=document.createElement('div');note.className='nx-earth3d-note';note.textContent='3B küre · Sürükle: döndür · Tekerlek: yakınlaştır';
  const badge=document.createElement('div');badge.className='nx-earth3d-badge';badge.textContent='NEXUS EARTH · 3D';
  const coord=document.createElement('div');coord.className='nx-earth3d-coord';
  const back=document.createElement('button');back.type='button';back.className='nx-earth3d-back';back.textContent='▤ 2D haritaya dön';back.addEventListener('click',()=>opts.onClose?.());
  container.append(canvas,badge,note,coord,back);
  const ctx=canvas.getContext('2d',{alpha:false});if(!ctx){note.textContent='3B küre için Canvas desteği gerekli.';return{go:()=>{},destroy:()=>{container.replaceChildren()}}}
  let w=0,h=0,dpr=1,raf=0,alive=true,visible=true,zoom=1,lat=37.85,lon=27.84,dragging=false,lastX=0,lastY=0,hasMoved=false,lastTime=0,selected=null;
  function resize(){const box=container.getBoundingClientRect();w=Math.max(1,box.width);h=Math.max(1,box.height);dpr=Math.min(devicePixelRatio||1,matchMedia('(pointer:coarse)').matches?1.2:1.5);
    canvas.width=Math.ceil(w*dpr);canvas.height=Math.ceil(h*dpr);canvas.style.width=w+'px';canvas.style.height=h+'px';ctx.setTransform(dpr,0,0,dpr,0,0);render(performance.now(),true)
  }
  function projection(v){
    const yaw=-lon*RAD,co=Math.cos(yaw),si=Math.sin(yaw),pitch=lat*RAD,cp=Math.cos(pitch),sp=Math.sin(pitch);
    const x=v[0]*co+v[2]*si,z=v[2]*co-v[0]*si;
    return [x,v[1]*cp-z*sp,v[1]*sp+z*cp]
  }
  function markerPosition(p,r,cx,cy){
    const v=projection(xyz(p.lat,p.lon));return{v,x:cx+v[0]*r,y:cy-v[1]*r,z:v[2]}
  }
  function sunlight(now){
    const date=new Date(),t=date.getTime(),year=Date.UTC(date.getUTCFullYear(),0,0),day=(t-year)/864e5,hour=date.getUTCHours()+date.getUTCMinutes()/60;
    return xyz(-23.44*Math.cos(2*Math.PI*(day+10)/365),(12-hour)*15)
  }
  let sun=sunlight(),sunUpdated=0;
  function render(time,immediate){
    if(!alive||!visible)return;
    if(!immediate&&time-lastTime<42)return;
    lastTime=time;
    const r=Math.min(w*.36,h*.40,310)*zoom,cx=w*.5,cy=h*.53;
    ctx.fillStyle='#050b17';ctx.fillRect(0,0,w,h);
    for(const s of stars){ctx.fillStyle='rgba(175,214,255,'+(.19+s[2]*.53)+')';ctx.fillRect(s[0]*w,s[1]*h,1.2,1.2)}
    let halo=ctx.createRadialGradient(cx,cy,r*.58,cx,cy,r*1.38);
    halo.addColorStop(0,'rgba(45,137,255,0)');halo.addColorStop(.65,'rgba(43,155,255,.19)');halo.addColorStop(1,'rgba(45,160,255,0)');
    ctx.fillStyle=halo;ctx.beginPath();ctx.arc(cx,cy,r*1.38,0,Math.PI*2);ctx.fill();
    let sphere=ctx.createRadialGradient(cx-r*.38,cy-r*.42,r*.05,cx,cy,r*1.05);
    sphere.addColorStop(0,'#1e6287');sphere.addColorStop(.44,'#0b416e');sphere.addColorStop(.74,'#082b53');sphere.addColorStop(.95,'#031026');sphere.addColorStop(1,'#01050f');
    ctx.fillStyle=sphere;ctx.beginPath();ctx.arc(cx,cy,r,0,Math.PI*2);ctx.fill();
    if(time-sunUpdated>60000){sun=sunlight();sunUpdated=time}
    const pitch=Math.cos(lat*RAD);
    for(const p of land){
      const v=projection(p.v);if(v[2]<=.015)continue;
      const light=Math.max(0,p.v[0]*sun[0]+p.v[1]*sun[1]+p.v[2]*sun[2]);
      const alpha=.22+.57*v[2],size=1.2+1.1*v[2];
      ctx.fillStyle=light>.05?'rgba(160,233,192,'+(alpha*(.55+light*.38))+')':'rgba(206,163,102,'+alpha*.6+')';
      ctx.fillRect(cx+v[0]*r,cy-v[1]*r,size,size)
    }
    // Latitude and longitude reference circles are projected on the visible hemisphere.
    ctx.strokeStyle='rgba(162,211,250,.22)';ctx.lineWidth=.75;
    for(let mer=-150;mer<181;mer+=30){ctx.beginPath();let started=false;
      for(let a=-90;a<=90;a+=4){const p=projection(xyz(a,mer));if(p[2]<=0){started=false;continue}
        const x=cx+p[0]*r,y=cy-p[1]*r;if(!started){ctx.moveTo(x,y);started=true}else ctx.lineTo(x,y)}
      ctx.stroke()
    }
    for(let parallel=-60;parallel<=60;parallel+=30){ctx.beginPath();let started=false;
      for(let mer=-180;mer<=180;mer+=3){const p=projection(xyz(parallel,mer));if(p[2]<=0){started=false;continue}
        const x=cx+p[0]*r,y=cy-p[1]*r;if(!started){ctx.moveTo(x,y);started=true}else ctx.lineTo(x,y)}
      ctx.stroke()
    }
    const marks=[];
    for(const p of cities.concat(selected&&!cities.some(c=>c.name===selected.name)?[selected]:[])){
      const m=markerPosition(p,r,cx,cy);if(m.z<=0)continue;marks.push({p,...m});
      const big=selected?.name===p.name||p.name==='Aydın';
      ctx.beginPath();ctx.arc(m.x,m.y,big?5:3.5,0,Math.PI*2);ctx.fillStyle=big?'#ff846c':'#c1f9f0';ctx.fill();
      ctx.strokeStyle='rgba(255,255,255,.72)';ctx.lineWidth=1;ctx.stroke();
      if(big||r>205){ctx.fillStyle='#e9f4ff';ctx.font='11px system-ui';ctx.fillText(p.name,m.x+8,m.y-7)}
    }
    coord.textContent=lat.toFixed(2)+'° · '+lon.toFixed(2)+'° · '+Math.round(zoom*100)+'%';
    canvas._marks=marks
  }
  let idleTimer=0;
  function loop(now){
    if(!alive)return;
    if(!visible||document.visibilityState!=='visible'){
      idleTimer=setTimeout(()=>{if(alive)raf=requestAnimationFrame(loop)},280);
      return
    }
    render(now,false);raf=requestAnimationFrame(loop)
  }
  canvas.addEventListener('pointerdown',e=>{dragging=true;hasMoved=false;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId)});
  canvas.addEventListener('pointermove',e=>{if(!dragging)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>1)hasMoved=true;
    lon=((lon-dx*.35+540)%360)-180;lat=Math.max(-83,Math.min(83,lat+dy*.3));lastX=e.clientX;lastY=e.clientY;render(performance.now(),true)});
  canvas.addEventListener('pointerup',e=>{
    dragging=false;if(hasMoved)return;
    const rect=canvas.getBoundingClientRect(),x=e.clientX-rect.left,y=e.clientY-rect.top;
    const mark=(canvas._marks||[]).find(m=>Math.hypot(m.x-x,m.y-y)<20);
    if(mark){selected=mark.p;note.textContent=mark.p.name+' · '+mark.p.lat.toFixed(4)+', '+mark.p.lon.toFixed(4);render(performance.now(),true)}
  });
  canvas.addEventListener('pointercancel',()=>dragging=false);
  canvas.addEventListener('wheel',e=>{e.preventDefault();zoom=Math.min(1.6,Math.max(.65,zoom*(e.deltaY>0?.92:1.08)));render(performance.now(),true)},{passive:false});
  let observer=null;if(typeof ResizeObserver==='function'){observer=new ResizeObserver(()=>resize());observer.observe(container)}
  document.addEventListener('visibilitychange',visibility);
  function visibility(){visible=!container.hidden&&document.visibilityState==='visible';if(visible)render(performance.now(),true)}
  resize();raf=requestAnimationFrame(loop);
  return {
   go(p){if(!Number.isFinite(+p.lat)||!Number.isFinite(+p.lon))return;
      lat=Math.max(-83,Math.min(83,+p.lat));lon=((+p.lon+540)%360)-180;selected={lat:+p.lat,lon:+p.lon,name:p.label||'Seçilen konum'};note.textContent=selected.name+' · '+lat.toFixed(3)+', '+lon.toFixed(3);render(performance.now(),true)},
   setVisible(v){visible=Boolean(v);if(visible)render(performance.now(),true)},
   destroy(){alive=false;cancelAnimationFrame(raf);clearTimeout(idleTimer);observer?.disconnect();document.removeEventListener('visibilitychange',visibility);container.replaceChildren()}
  }
 }
 return{mount}
})();
