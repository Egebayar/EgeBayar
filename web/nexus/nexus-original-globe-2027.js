/* NEXUS 2027 - Interactive night/day globe.
   Reworked from the Earth-canvas concept in the user-supplied nexus-2027.html.
   Frame pacing, visibility and reduced-motion support keep mobile devices responsive. */
'use strict';
(()=>{
 const canvas=document.getElementById('g');if(!canvas)return;
 const ctx=canvas.getContext('2d',{alpha:false});if(!ctx)return;
 const rad=Math.PI/180, reduced=matchMedia('(prefers-reduced-motion:reduce)').matches, lowPowerDevice=matchMedia('(pointer:coarse)').matches || (navigator.hardwareConcurrency||8)<=4;
 const pt=s=>s.split(' ').map(v=>v.split(',').map(Number));
 const coasts=[
 '-168,66 -140,70 -95,72 -80,73 -60,52 -70,43 -81,31 -80,25 -97,26 -97,18 -83,9 -105,20 -117,32 -124,48 -150,60',
 '-80,8 -60,10 -35,-6 -40,-22 -58,-38 -68,-55 -75,-45 -70,-18 -81,-5',
 '-17,15 -10,30 -6,36 10,37 32,31 43,12 51,11 40,-5 40,-16 27,-34 18,-34 12,-17 9,4 -8,4',
 '-10,36 -9,44 -1,46 -5,48 8,54 5,61 18,70 40,68 70,73 110,76 180,68 160,60 140,54 130,42 122,31 108,20 105,9 98,8 92,22 80,8 72,20 57,25 48,30 57,19 43,13 35,28 36,36 28,37 23,37 19,42 14,45 16,38 8,44 0,39 -5,36',
 '113,-22 130,-12 142,-11 153,-27 147,-38 130,-32 115,-35',
 '-52,60 -20,70 -20,82 -60,82 -55,70','-5,50 1,51 -2,58 -6,58'
 ].map(pt);
 const turkey=pt('26,40.6 27,42 28,42 31,41.2 35,42 38,41 41.5,41.5 43.5,41 44.8,39.7 44.3,37.2 42,37.2 40,36.8 36.7,36.8 36,36 35.6,36.6 34,36.3 32,36.1 30.5,36.3 28,36.7 27,37.5 26.3,39.3');
 const inside=(polygon,lon,lat)=>{let c=false;for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){const[a,b]=polygon[i],[d,e]=polygon[j];if((b>lat)!==(e>lat)&&lon<(d-a)*(lat-b)/(e-b)+a)c=!c}return c};
 const vec=(lon,lat)=>[Math.cos(lat*rad)*Math.sin(lon*rad),Math.sin(lat*rad),Math.cos(lat*rad)*Math.cos(lon*rad)];
 let nodes=[];
 const add=(lon,lat,t)=>nodes.push({v:vec(lon,lat),t,seed:Math.random()});
 for(let lat=-59;lat<81;lat+=2.7){const step=2.7/Math.max(.2,Math.cos(lat*rad));for(let lon=-180;lon<180;lon+=step){if(coasts.some(p=>inside(p,lon,lat)))add(lon,lat,0)}}
 for(let lat=36;lat<42.1;lat+=.7){for(let lon=26;lon<45;lon+=.9){if(inside(turkey,lon,lat))add(lon,lat,1)}}
 const center=vec(32.85,39.93);
 const cities=[[139.7,35.7],[-74,40.7],[-.1,51.5],[77.2,28.6],[36.8,-1.3],[-46.6,-23.5],[116.4,39.9]].map(q=>vec(...q));
 const stars=Array.from({length:165},()=>[Math.random(),Math.random(),Math.random()]);
 let W=0,H=0,DPR=1,drag=0,held=null,lastFrame=0,start=performance.now(),scrollPos=0,shown=true,openAmount=0,sunAt=0,lightCache=null;
 const fit=()=>{DPR=Math.min(devicePixelRatio||1,lowPowerDevice?1.15:1.4);W=innerWidth;H=innerHeight;canvas.width=Math.round(W*DPR);canvas.height=Math.round(H*DPR);ctx.setTransform(DPR,0,0,DPR,0,0)};
 addEventListener('resize',fit,{passive:true});fit();
 addEventListener('scroll',()=>{scrollPos=scrollY},{passive:true});
 document.addEventListener('visibilitychange',()=>{shown=!document.hidden;if(shown)lastFrame=0});
 canvas.addEventListener('pointerdown',e=>{held=e.clientX;canvas.setPointerCapture?.(e.pointerId)});
 canvas.addEventListener('pointermove',e=>{if(held!==null){drag+=(e.clientX-held)*.0055;held=e.clientX}});
 canvas.addEventListener('pointerup',()=>held=null);
 canvas.addEventListener('pointercancel',()=>held=null);
 const sunlight=()=>{
  const d=new Date(),utc=d.getTime(),startYear=Date.UTC(d.getUTCFullYear(),0,0),day=(utc-startYear)/864e5;
  const hour=d.getUTCHours()+d.getUTCMinutes()/60;
  return vec((12-hour)*15,-23.44*Math.cos(2*Math.PI*(day+10)/365));
 };
 let performanceMode='auto',manualMotion='on';
 function readSettings(){try{performanceMode=localStorage.getItem('nx27.performance')||'auto';manualMotion=localStorage.getItem('nx27.motion')||'on'}catch{}}
 readSettings();
 window.addEventListener('storage',e=>{if(e.key==='nx27.performance'||e.key==='nx27.motion')readSettings()});
 window.addEventListener('nx:performance',readSettings);
 function render(now){
  if(!shown||document.body.classList.contains('workspace-open')){setTimeout(()=>requestAnimationFrame(render),350);return}
  // The fixed canvas is behind the project cards. Keep the last frame while scrolling;
  // redrawing thousands of points here caused frame drops and layout jank on phones.
  if(scrollPos>H*.35&&document.body.classList.contains('in')){setTimeout(()=>requestAnimationFrame(render),360);return}
  const cap=manualMotion==='off'&&document.body.classList.contains('in')?250:performanceMode==='eco'?84:performanceMode==='balanced'?50:performanceMode==='smooth'?34:(lowPowerDevice?65:38);
  if(!reduced&&now-lastFrame<cap){requestAnimationFrame(render);return}
  lastFrame=now;
  const elapsed=reduced?20:(now-start)/1000;
  ctx.clearRect(0,0,W,H);ctx.fillStyle='#000';ctx.fillRect(0,0,W,H);
  for(const s of stars){ctx.fillStyle='rgba(255,255,255,'+(.12+s[2]*.40)+')';ctx.fillRect(s[0]*W,s[1]*H,s[2]*1.5,s[2]*1.5)}
  openAmount+=((document.body.classList.contains('in')?1:0)-openAmount)*(reduced?1:.07);
  const r=Math.min(W*.43,H*.31)*(1-openAmount*.3),cx=W*.5,cy=H*(.37-.14*openAmount)-scrollPos*.55;
  const yaw=-34*rad+Math.sin(elapsed*.11)*.5+drag+(Math.max(0,1-elapsed/4)**2)*1.7,pitch=28*rad;
  const cos=Math.cos(yaw),sin=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const rotate=([a,b,c])=>{const X=a*cos+c*sin,Z=c*cos-a*sin;return[X,b*cp-Z*sp,b*sp+Z*cp]};
  if(!lightCache||now>sunAt){lightCache=sunlight();sunAt=now+60000}
  const light=lightCache,born=Math.min(1,elapsed/3.0);
  let glow=ctx.createRadialGradient(cx,cy,r*.6,cx,cy,r*1.48);
  glow.addColorStop(0,'rgba(41,151,255,0)');
  glow.addColorStop(.4,'rgba(41,151,255,'+(born*.25)+')');
  glow.addColorStop(1,'rgba(41,151,255,0)');
  ctx.fillStyle=glow;ctx.beginPath();ctx.arc(cx,cy,r*1.48,0,2*Math.PI);ctx.fill();
  ctx.beginPath();ctx.arc(cx,cy,r,0,2*Math.PI);ctx.fillStyle='rgba(2,6,16,'+born+')';ctx.fill();
  for(const node of nodes){
    const v=rotate(node.v);if(v[2]<0&&elapsed>=3.8)continue;
    let X=cx+v[0]*r,Y=cy-v[1]*r;
    if(elapsed<3.8){const k=Math.min(1,Math.max(0,(elapsed-node.seed)/2.6)),ease=1-(1-k)**4;X=X*ease+(cx+Math.sin(node.seed*63.7)*W*.67)*(1-ease);Y=Y*ease+(cy+Math.cos(node.seed*49.8)*H*.67)*(1-ease)}
    const lit=node.v[0]*light[0]+node.v[1]*light[1]+node.v[2]*light[2];
    const alpha=.30+Math.max(0,v[2])*.6;
    ctx.fillStyle=node.t?'rgba(255,79,88,'+alpha+')':lit>0?'rgba(214,235,255,'+(alpha*(.55+lit*.45))+')':'rgba(254,185,85,'+(alpha*.72)+')';
    const size=(node.t?2.5:1.95)*(.58+.42*v[2])*(r/300);
    ctx.fillRect(X,Y,size,size);
  }
  if(elapsed>2.2&&!reduced){cities.forEach((v,i)=>{
    const a0=center.reduce((acc,x,k)=>acc+x*v[k],0),omega=Math.acos(Math.max(-1,Math.min(1,a0))),sinOmega=Math.sin(omega);
    if(Math.abs(sinOmega)<.001)return;
    const at=f=>{const a=Math.sin((1-f)*omega)/sinOmega,b=Math.sin(f*omega)/sinOmega,k=1+Math.sin(f*Math.PI)*omega*.13;return rotate(center.map((x,j)=>(x*a+v[j]*b)*k))};
    const head=((elapsed-2.2)*.16+i/7)%1.4;
    for(let f=0;f<.98;f+=.04){
      const a=at(f),b=at(f+.04),bright=head>=f&&head-f<.2?1-(head-f)*5:0;
      if(a[2]<0&&Math.hypot(a[0],a[1])<1)continue;
      ctx.strokeStyle='rgba(124,200,255,'+(.08+bright*.62)+')';ctx.lineWidth=.7+bright*1.1;ctx.beginPath();ctx.moveTo(cx+a[0]*r,cy-a[1]*r);ctx.lineTo(cx+b[0]*r,cy-b[1]*r);ctx.stroke();
    }
  })}
  const pos=rotate(center);if(pos[2]>.01){const pulse=(elapsed%2)/2;ctx.strokeStyle='rgba(255,71,85,'+(1-pulse)+')';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(cx+pos[0]*r,cy-pos[1]*r,3+pulse*18,0,2*Math.PI);ctx.stroke()}
  if(!reduced)requestAnimationFrame(render);
 }
 requestAnimationFrame(render);
 if(reduced){setTimeout(()=>document.body.classList.add('ready'),50)}
})();
