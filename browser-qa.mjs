import fs from 'node:fs';
import assert from 'node:assert/strict';
const serviceRoutes=JSON.parse(fs.readFileSync('routes.json','utf8')).filter(route=>route.startsWith('solutions/')).map(route=>'/'+route+'/');
const targets=await (await fetch('http://127.0.0.1:9222/json/list')).json();
const target=targets.find(t=>t.type==='page');
const ws=new WebSocket(target.webSocketDebuggerUrl);
await new Promise(resolve=>ws.addEventListener('open',resolve,{once:true}));
let id=0;const waiting=new Map();
ws.addEventListener('message',event=>{const msg=JSON.parse(event.data);if(msg.id){const job=waiting.get(msg.id);waiting.delete(msg.id);msg.error?job.reject(msg.error):job.resolve(msg.result);}});
function send(method,params={}){return new Promise((resolve,reject)=>{const key=++id;waiting.set(key,{resolve,reject});ws.send(JSON.stringify({id:key,method,params}));});}
const evalJs=async expression=>(await send('Runtime.evaluate',{expression,returnByValue:true,awaitPromise:true})).result.value;
await send('Page.enable');
for(const width of [1440,390]){
 await send('Emulation.setDeviceMetricsOverride',{width,height:1050,deviceScaleFactor:1,mobile:width<700});
 for(const route of ['/','/solutions/',...serviceRoutes,'/service-areas/','/service-areas/thiruvananthapuram/','/contact/?interest=ATM%20counter%20security&location=Kollam','/contact/?interest=Swing%20gate%20automation','/contact/?interest=Articulated-arm%20gate%20systems']){
  await send('Page.navigate',{url:'http://127.0.0.1:4173'+route});
  await evalJs(`new Promise(resolve=>{if(document.readyState==='complete')resolve();else window.addEventListener('load',resolve,{once:true})})`);
  await evalJs('document.fonts.ready');
  const imageFailures=await evalJs("Promise.all(Array.from(document.images).map(async img=>{img.loading='eager';try{await img.decode();return null}catch{return img.src}})).then(items=>items.filter(Boolean))");assert.equal(imageFailures.length,0,`Image decode failed: ${imageFailures}`);
  const metrics=await evalJs('({width:innerWidth,scroll:document.documentElement.scrollWidth,title:document.title})');
  const brokenImages=await evalJs('Array.from(document.images).filter(img=>img.complete && img.naturalWidth===0).map(img=>img.src)');assert.equal(brokenImages.length,0,`Broken images: ${brokenImages}`);
  assert(metrics.scroll<=width+1,`Horizontal overflow at ${width} ${route}: ${metrics.scroll}`);
  if(width===390){assert(await evalJs("getComputedStyle(document.querySelector('.menu-toggle')).display!=='none'"));await evalJs("document.querySelector('.menu-toggle').click()");assert(await evalJs("document.querySelector('#main-nav').classList.contains('open')"));await evalJs("document.querySelector('.menu-toggle').click()");}
  if(route==='/solutions/'){
   const count=await evalJs("document.querySelector('#solution-search').value='bank';document.querySelector('#solution-search').dispatchEvent(new Event('input'));document.querySelector('#results-count').textContent");assert.equal(count,'1 solution');
  }
  if(route.startsWith('/contact/')){const params=new URL(route,'http://localhost').searchParams;assert.equal(await evalJs("document.querySelector('#interest').value"),params.get('interest'));if(params.has('location'))assert.equal(await evalJs("document.querySelector('[name=location]').value"),params.get('location'));}
  if(route==='/solutions/gate-automation/'){
   assert.equal(await evalJs("document.querySelectorAll('.gate-system-grid article').length"),3);
   await evalJs("document.querySelector('.gate-systems').scrollIntoView({behavior:'instant',block:'start'})");
   const systems=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(`D:/SECTURE/secture-gate-systems-${width}.png`,Buffer.from(systems.data,'base64'));
   await evalJs("scrollTo({top:0,behavior:'instant'})");
  }
  const filename='D:/SECTURE/secture-'+(route==='/'?'home':route==='/solutions/'?'solutions':route.startsWith('/contact')?'contact':route.split('/').filter(Boolean).join('-'))+'-'+width+'.png';
  const shot=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(filename,Buffer.from(shot.data,'base64'));
  if(route==='/'){
   assert.equal(await evalJs("document.querySelectorAll('.inspiration-card').length"),8);
   await evalJs("document.querySelector('.inspiration').scrollIntoView({behavior:'instant',block:'start'})");
   const gallery=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(`D:/SECTURE/secture-gallery-${width}.png`,Buffer.from(gallery.data,'base64'));
  }
  if(route==='/solutions/emergency-access-control/'){
   await evalJs("document.querySelector('.service-editorial').scrollIntoView({behavior:'instant',block:'start'})");
   const editorial=await send('Page.captureScreenshot',{format:'png',captureBeyondViewport:false});fs.writeFileSync(`D:/SECTURE/secture-editorial-${width}.png`,Buffer.from(editorial.data,'base64'));
  }
  console.log(`Browser passed: ${width}px ${route}`);
 }
}
await send('Browser.close');ws.close();
