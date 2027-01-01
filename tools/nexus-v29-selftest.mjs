/* Run in the source repository: node tools/nexus-v29-selftest.mjs
   Dependency-free structural, JS syntax, icon PNG integrity and PWA checks.
   Not a replacement for a real browser/device acceptance test. */
import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import zlib from 'node:zlib';
import {fileURLToPath} from 'node:url';

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const nx=path.join(root,'web','nexus');
const read=name=>fs.readFileSync(path.join(nx,name),'utf8');
const tests=[];
function check(label,fn){try{fn();tests.push({label,ok:true});console.log('PASS',label)}catch(e){tests.push({label,ok:false});console.error('FAIL',label,e.message)}}
const html=read('index.html'),original=read('nexus-original-2027.html'),gr=read('gradian-2027.html');
check('Three original home pages identical',()=>{assert.equal(html,original);assert.equal(html,gr)});
check('User entrance unchanged and 16 original cards',()=>{
 assert.match(html,/<section id="intro">/);assert.match(html,/>Başla<\/button>/);assert.match(html,/Hoş geldiniz,<br>Ege Bayar\./);
 const nav=html.match(/<nav id="apps"[\s\S]*?<\/nav>/)?.[0]||'';
 assert.equal((nav.match(/<a /g)||[]).length,16);
 assert.equal((nav.match(/class="w"/g)||[]).length,4);
});
check('All six main apps open directly',()=>{
 for(const app of ['os','earth','studio','music','code','connect'])assert.ok(html.includes('2027-app.html?app='+app));
});
check('Dock, search, Control Center and PWA assets included',()=>{
 for(const file of ['nexus-desktop-2027.js','nexus-desktop-2027.css','service-worker.js','manifest.webmanifest','offline.html','assets/nexus-2027-icon.svg'])assert.ok(fs.statSync(path.join(nx,file)).size>0,file);
 assert.match(html,/nexus-desktop-2027.js/);assert.match(html,/rel="manifest"/);
 const desk=read('nexus-desktop-2027.js');for(const keyword of ['openWorkspace','open(','toggleWindow','minimize','spotlight','setControlOpen','beforeinstallprompt'])assert.ok(desk.includes(keyword),keyword);
});
check('Every same-origin main HTML link and script exists',()=>{
 const assets=[...html.matchAll(/(?:href|src)="([^"]+)"/g)].map(m=>m[1]);
 for(const item of assets){
  if(item.startsWith('http')||item.startsWith('#')||item.startsWith('mailto:'))continue;
  const name=item.split('?')[0].split('#')[0];if(!name)continue;
  assert.ok(fs.existsSync(path.join(nx,name)),'Not found: '+name)
 }
});
check('All NEXUS JS syntax passes Node parser',()=>{
 const names=['nexus-original-2027.js','nexus-original-globe-2027.js','nexus-desktop-2027.js','gradian-apps.js','gradian-earth.js','gradian-earth-globe-3d.js','gradian-music.js','gradian-studio.js','gradian-code.js','gradian-os.js','gradian-connect.js','gradian-bank.js','nexus-admin-2027.js','nexus-auth-2027.js','service-worker.js'];
 for(const name of names)new vm.Script(read(name),{filename:name});
});
check('3D Earth and traditional map switch both present',()=>{
 const earth=read('gradian-earth.js');assert.match(earth,/id="globe3d"/);assert.match(earth,/showGlobe/);assert.match(earth,/switchLayer/);
 assert.match(read('gradian-earth-globe-3d.js'),/spherical 3D/);
});
check('Advanced admin system panel and diagnostic handlers',()=>{
 assert.match(read('nexus-admin-2027.html'),/panel-system/);assert.match(read('nexus-admin-2027.js'),/sys-check/);
});
check('PWA manifest scope and icons valid',()=>{
 const m=JSON.parse(read('manifest.webmanifest'));assert.equal(m.start_url,'./index.html');assert.equal(m.scope,'./');
 for(const size of [192,512])assert.ok(m.icons.some(x=>x.sizes===size+'x'+size));
});
check('Both PNG app icons decode and match their dimensions',()=>{
 for(const size of [192,512]){
  const b=fs.readFileSync(path.join(nx,'assets','nexus-2027-'+size+'.png'));
  assert.deepEqual([...b.subarray(0,8)],[137,80,78,71,13,10,26,10]);
  assert.equal(b.readUInt32BE(16),size);assert.equal(b.readUInt32BE(20),size);
  const chunks=[];let pos=8;
  while(pos<b.length){const n=b.readUInt32BE(pos),type=b.toString('ascii',pos+4,pos+8);if(type==='IDAT')chunks.push(b.subarray(pos+8,pos+8+n));pos+=12+n;if(type==='IEND')break}
  const decompressed=zlib.inflateSync(Buffer.concat(chunks));
  assert.equal(decompressed.length,size*(1+size*3));
 }
});
check('Service worker precaches core JS, PWA icons and offline fallback',()=>{
 const sw=read('service-worker.js');for(const f of ['nexus-desktop-2027.js','nexus-2027-192.png','nexus-2027-512.png','offline.html'])assert.ok(sw.includes(f),f);
});
console.log('\nNEXUS 2027 v29.1 self-test:',tests.filter(t=>t.ok).length+'/'+tests.length,'passed');
process.exitCode=tests.some(t=>!t.ok)?1:0;
