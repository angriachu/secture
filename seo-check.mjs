import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import {newPhotos} from './editorial.mjs';
const routes=JSON.parse(fs.readFileSync('routes.json','utf8'));
const sitemap=fs.readFileSync('dist/sitemap.xml','utf8');
const titles=new Set(),canonicals=new Set();
for(const route of routes){
 const html=fs.readFileSync(path.join('dist',route,'index.html'),'utf8');
 const title=html.match(/<title>(.*?)<\/title>/s)[1];
 assert(!titles.has(title),`Duplicate title ${route}`);titles.add(title);
 const canonical=html.match(/rel="canonical" href="([^"]+)"/)?.[1];
 assert(canonical?.startsWith('https://secture.in/'),`Missing canonical ${route}`);
 assert(!canonicals.has(canonical),`Duplicate canonical ${route}`);canonicals.add(canonical);
 assert(sitemap.includes('<loc>'+canonical+'</loc>'),`Missing sitemap URL ${route}`);
 const schema=JSON.parse(html.match(/<script type="application\/ld\+json">(.*?)<\/script>/s)?.[1]);
 const graph=schema['@graph'];assert(graph.some(n=>n['@type']==='LocalBusiness'));assert(graph.some(n=>n['@type']==='BreadcrumbList'));
 const business=graph.find(n=>n['@type']==='LocalBusiness');assert.equal(business.areaServed.length,6);assert.equal(business.address.addressLocality,'Karunagapally');
 assert(business.contactPoint.some(n=>n.telephone==='+918075815183'));
 if(route.startsWith('solutions/'))assert(graph.some(n=>n['@type']==='Service'));
 if(route.startsWith('solutions/'))assert(html.includes('class="section service-editorial"'),`${route}: service planning content`);
 const details=[...html.matchAll(/<details><summary>(.*?)<\/summary><p>(.*?)<\/p><\/details>/gs)];
 const faq=graph.find(n=>n['@type']==='FAQPage');if(details.length)assert.equal(faq.mainEntity.length,details.length);
 for(const m of html.matchAll(/<img\b([^>]+)>/g)){
  assert(/\balt="/.test(m[1]),`${route}: image alt`);
  assert(/\bwidth="/.test(m[1])&&/\bheight="/.test(m[1]),`${route}: reserved image size`);
 }
 assert(html.includes('name="robots" content="index,follow,max-image-preview:large"'));
 assert(html.includes('<link rel="sitemap" type="application/xml" href="/sitemap.xml">'));
 assert(html.includes('/premium.css'));
}
assert(!fs.existsSync('dist/robots.txt'),'The site must not publish robots.txt');
assert(fs.readFileSync('dist/404.html','utf8').includes('noindex,follow'));
const media=fs.readdirSync('dist/assets').filter(n=>n.endsWith('.webp'));
const home=fs.readFileSync('dist/index.html','utf8');
for(const name of Object.keys(newPhotos)){
 assert(home.includes('/assets/'+name+'.webp'),`New homepage image missing: ${name}`);
 assert(fs.existsSync('dist/assets/'+name+'-small.webp'),`Responsive image missing: ${name}`);
}
assert.equal(Object.keys(newPhotos).length,12);
assert(media.length>=5);for(const name of media)assert(fs.statSync('dist/assets/'+name).size>1000);
console.log(`SEO checks passed: ${routes.length} unique titles/canonicals, complete sitemap, JSON-LD, six service areas, FAQ parity, image dimensions and indexing directives.`);
