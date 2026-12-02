import fs from 'node:fs';
import path from 'node:path';
import assert from 'node:assert/strict';
import vm from 'node:vm';
const routes=JSON.parse(fs.readFileSync('routes.json','utf8'));
for(const route of routes){
 const html=fs.readFileSync(path.join('dist',route,'index.html'),'utf8');
 assert.equal([...html.matchAll(/<h1[ >]/g)].length,1,`${route}: one primary heading`);
 assert(html.includes('name="description"'),`${route}: page description`);
 assert(html.includes('/assets/logo.svg'),`${route}: logo`);
 for(const m of html.matchAll(/(?:href|src)="(\/[^"?#]*)(?:[?#][^"]*)?"/g)){
  const target=path.join('dist',m[1]);
  assert(fs.existsSync(target),`${route}: missing ${m[1]}`);
 }
 assert(!html.includes('/styles.css')&&!html.includes('/script.js'),'No obsolete assets');
 assert(!/[\u00c2\u00c3]|\u00e2[\u20ac\u20ac\u0080]/u.test(html),`${route}: clean UTF-8 copy`);
}
function node(dataset={}){const events={};return {dataset,events,hidden:false,textContent:'',value:'',attributes:{},style:{},classList:{toggle(){},remove(){}},setAttribute(k,v){this.attributes[k]=v},getAttribute(k){return this.attributes[k]},addEventListener(k,fn){events[k]=fn},querySelectorAll(){return[]},focus(){},append(n){this.link=n}};}
const menu=node(),nav=node();menu.attributes['aria-expanded']='false';
const sceneButtons=['morning','evening','away'].map(scene=>node({scene}));
const filters=['all','0','1','2'].map(filter=>node({filter}));
const cards=[node({group:'0',title:'home automation'}),node({group:'1',title:'wi-fi solutions'}),node({group:'2',title:'banking security systems'})];
const search=node(),form=node(),interest=node();interest.options=[{value:'Banking security systems'}];
const selectors={'.menu-toggle':menu,'#main-nav':nav,'.scene-visual':node(),'#solution-search':search,'#results-count':node(),'#no-results':node(),'#enquiry-form':form,'#interest':interest,'#form-feedback':node()};
const ids=Object.fromEntries(['scene-title','scene-description','scene-details'].map(id=>[id,node()]));let opened;
const ctx={document:{querySelector:s=>selectors[s],querySelectorAll:s=>({'[data-scene]':sceneButtons,'[data-filter]':filters,'[data-service-card]':cards,'[data-year]':[]}[s]||[]),getElementById:id=>ids[id],addEventListener(){},createElement:()=>node()},window:{location:{search:'?interest=Banking%20security%20systems'},open:(url)=>{opened=url}},URLSearchParams,Date,FormData:class{get(k){return {name:'Test Person',phone:'9876543210',location:'Kollam',interest:'Banking security systems',message:'Security project & access review'}[k]}}};
vm.runInNewContext(fs.readFileSync('dist/site.js','utf8'),ctx);
assert.equal(interest.value,'Banking security systems');
menu.events.click();assert.equal(menu.attributes['aria-expanded'],'true');menu.events.click();assert.equal(menu.attributes['aria-expanded'],'false');
sceneButtons[1].events.click();assert.equal(ids['scene-title'].textContent,'Your time to unwind.');assert.equal(sceneButtons[1].attributes['aria-pressed'],'true');
filters[2].events.click();assert.deepEqual(cards.map(c=>c.hidden),[true,false,true]);
search.value='missing';search.events.input();assert.equal(selectors['#no-results'].hidden,false);
filters[0].events.click();search.value='banking';search.events.input();assert.deepEqual(cards.map(c=>c.hidden),[true,true,false]);
form.events.submit({preventDefault(){}});const sent=new URL(opened);assert.equal(sent.pathname,'/918075815183');const message=sent.searchParams.get('text');for(const value of ['Test Person','9876543210','Kollam','Banking security systems','Security project & access review'])assert(message.includes(value));assert(selectors['#form-feedback'].link.href===opened);assert(selectors['#form-feedback'].textContent.includes('Tap Send in WhatsApp'));
console.log(`Passed: ${routes.length} page routes, assets, headings, metadata, mobile menu, scene changes, solution filtering, enquiry preselection and WhatsApp message encoding.`);
