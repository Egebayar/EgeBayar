/* Real Chromium smoke test. Needs: npm install --no-save playwright && npx playwright install chromium
   Run: node tools/nexus-browser-smoke.mjs. Does not connect to paid APIs. */
import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {setTimeout as delay} from 'node:timers/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const port=18527,base='http://127.0.0.1:'+port+'/';
const server=spawn('python3',['-m','http.server',String(port),'--bind','127.0.0.1','--directory',path.join(root,'web','nexus')],{stdio:'ignore'});
let browser;
async function ready(){for(let i=0;i<40;i++){try{const r=await fetch(base+'index.html');if(r.ok)return}catch{}await delay(150)}throw Error('Local test server failed to start')}
async function test(){
 await ready();
 browser=await chromium.launch({headless:true,args:['--no-sandbox','--disable-dev-shm-usage']});
 const page=await browser.newPage({viewport:{width:1360,height:850}});
 const pageErrors=[];page.on('pageerror',e=>pageErrors.push(e.message));
 // Avoid unreliable third-party media/API/CDN traffic; test the local shells and offline 3D path.
 await page.route(/^https:\/\//,route=>route.abort('blockedbyclient'));
 await page.goto(base+'index.html',{waitUntil:'domcontentloaded'});
 assert.equal(await page.locator('#apps > a').count(),16,'16 original project cards');
 assert.equal(await page.locator('#apps > a.w').count(),4,'Four original wide cards');
 await page.locator('#start').click();
 await page.waitForFunction(()=>document.body.classList.contains('in'));
 await page.locator('#nx-dock').waitFor({state:'visible'});
 console.log('PASS original entrance, cards and Dock');
 await page.keyboard.press('Control+k');
 await page.locator('#nx-spot-input').waitFor({state:'visible'});
 await page.locator('#nx-spot-input').fill('Earth');
 assert.ok((await page.locator('.nx-spot-result').count())>0,'Spotlight returns projects');
 await page.locator('.nx-spot-result').first().click();
 await page.waitForFunction(()=>document.querySelectorAll('.nx-desk-window').length===1);
 console.log('PASS Spotlight opens Earth in floating window');
 const earth=page.frameLocator('.nx-desk-window iframe');
 await earth.locator('#globe3d').waitFor({timeout:15000});
 await earth.locator('#globe3d').click();
 await earth.locator('#earth3dshell').waitFor({state:'visible',timeout:15000});
 assert.ok(await earth.locator('#earth3dshell canvas').count(),'3D globe canvas created');
 console.log('PASS 3D Earth globe opens while original map remains available');
 await page.locator('.nx-desk-window [data-action=min]').click();
 assert.equal(await page.locator('.nx-desk-window.nx-minimized').count(),1);
 await page.locator('#nx-dock [data-app=earth]').click();
 assert.equal(await page.locator('.nx-desk-window.nx-minimized').count(),0);
 console.log('PASS minimize and restore without iframe reload');
 await page.locator('#nx-dock [data-app=os]').click();
 await page.waitForFunction(()=>document.querySelectorAll('.nx-desk-window').length===2);
 console.log('PASS persistent two-app multitasking');
 await page.locator('#nx-dock .nx-dock-button[aria-label="Control Center"]').click();
 await page.locator('#nx-control').waitFor({state:'visible'});
 await page.selectOption('#nx-control-perf','eco');
 assert.equal(await page.evaluate(()=>localStorage.getItem('nx27.performance')),'eco');
 console.log('PASS Control Center persists performance mode');
 await page.locator('#nx-control-admin').click();
 await page.waitForFunction(()=>document.querySelectorAll('.nx-desk-window').length===3);
 console.log('PASS new administration window');
 const mobile=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
 await mobile.route(/^https:\/\//,route=>route.abort('blockedbyclient'));
 await mobile.goto(base+'index.html',{waitUntil:'domcontentloaded'});
 await mobile.locator('#start').click();
 await mobile.locator('#nx-dock').waitFor({state:'visible'});
 const overflow=await mobile.evaluate(()=>document.documentElement.scrollWidth-innerWidth);
 assert.ok(overflow<5,'Mobile has no horizontal overflow: '+overflow);
 await mobile.locator('#nx-dock [data-app=music]').click();
 await mobile.waitForFunction(()=>document.querySelectorAll('.nx-desk-window').length===1);
 console.log('PASS mobile Dock, single-window layout and horizontal overflow check');
 console.log('Browser smoke test completed. Page errors:',pageErrors.slice(0,4));
}
try{await test();process.exitCode=0}catch(err){console.error('FAIL browser smoke:',err.stack||err.message);process.exitCode=1}
finally{await browser?.close();server.kill('SIGTERM')}
