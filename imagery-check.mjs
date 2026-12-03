import fs from 'node:fs';
import assert from 'node:assert/strict';
import {serviceImagery,supportingImagery} from './service-imagery.mjs';
import {serviceStories} from './editorial.mjs';
const manifest=JSON.parse(fs.readFileSync('generated-image-manifest.json','utf8').replace(/^\uFEFF/,''));
const semanticChecks={
 'home-automation':['home','panel'],'office-automation':['meeting','controls'],
 'wifi-solutions':['wi-fi','access point'],'wireless-broadcasting':['wireless','radios'],
 'iot-smart-solutions':['iot','controller'],'gate-automation':['gate','motor'],
 'lighting-automation':['lighting','keypad'],'ac-automation':['air conditioner','controller'],
 'smart-switches':['switch','panel'],'smart-curtains':['curtain','motor'],
 'smart-shutters':['shutter','motor'],'laser-fencing':['beam','boundary'],
 'security-sensors':['door contact','motion detector'],'biometric-systems':['fingerprint','reader'],
 'emergency-access-control':['panic','release'],'bank-security':['bank','security'],
 'atm-security':['atm','door contact']
};
const solutions=fs.readFileSync('dist/solutions/index.html','utf8');
for(const [slug,key] of Object.entries(serviceImagery)){
 const ext=manifest[key]?.extension||'webp';
 const expected=`/assets/${key}.${ext}`;
 const html=fs.readFileSync(`dist/solutions/${slug}/index.html`,'utf8');
 const hero=html.match(/<figure class="service-photo">([\s\S]*?)<\/figure>/)?.[1];
 const editorial=html.match(/<section class="section service-editorial">([\s\S]*?)<\/section>/)?.[1];
 assert(hero?.includes(`src="${expected}"`),`${slug}: wrong hero image`);
 assert(editorial?.includes(`src="${expected}"`),`${slug}: wrong supporting image`);
 assert(html.includes(`property="og:image" content="https://secture.in${expected}"`),`${slug}: wrong social preview`);
 const card=solutions.match(new RegExp(`<a class="service-card" href="/solutions/${slug}/"[\\s\\S]*?</a>`))?.[0];
 assert(card?.includes(`src="${expected}"`),`${slug}: wrong solution card image`);
 assert.equal(serviceStories[slug][0],supportingImagery[slug],`${slug}: stale story mapping`);
 for(const keyword of semanticChecks[slug]||[]){assert(manifest[key]?.alt.toLowerCase().includes(keyword),`${slug}: image description does not match ${keyword}`);}
}
assert.equal(Object.keys(serviceImagery).length,20);
assert.equal(Object.keys(manifest).length,19);
for(const [key,data]of Object.entries(manifest)){
 assert(data.generated&&data.prompt&&data.tool==='built-in image_gen');
 for(const suffix of ['','-small'])assert(fs.statSync(`dist/assets/${key}${suffix}.jpg`).size>1000);
}
const gate=fs.readFileSync('dist/solutions/gate-automation/index.html','utf8');
assert(!/src="\/assets\/(lounge|modern-home|living)\./.test(gate),'Gate page must not use unrelated room images');
for(const key of ['service-swing-gate','service-articulated-arm-gate'])assert(gate.includes(`/assets/${key}.jpg`),`Missing gate system image ${key}`);
const contact=fs.readFileSync('dist/contact/index.html','utf8');
for(const name of ['Sliding gate automation','Swing gate automation','Articulated-arm gate systems'])assert(contact.includes(`<option>${name}</option>`));
console.log('Image audit passed: all 20 service heroes, supporting sections, cards and social previews; 19 generated concepts with responsive variants and gate-system enquiries.');
