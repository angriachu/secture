const menu=document.querySelector('.menu-toggle'),nav=document.querySelector('#main-nav');
function closeMenu(){nav?.classList.remove('open');menu?.setAttribute('aria-expanded','false');if(menu)menu.textContent='Menu';}
menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';menu.setAttribute('aria-expanded',String(open));menu.textContent=open?'Close':'Menu';nav.classList.toggle('open',open);});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&menu?.getAttribute('aria-expanded')==='true'){closeMenu();menu.focus();}});
nav?.querySelectorAll('a').forEach(link=>link.addEventListener('click',closeMenu));
const scenes={morning:['A brighter beginning.','Imagine curtains opening and your space welcoming a new day.','Curtains open · Morning comfort'],evening:['Your time to unwind.','Picture softened lighting and curtains closing for a relaxed evening.','Soft lighting · Curtains closed'],away:['Ready when you are.','Imagine a leaving-home routine for selected lights and compatible AC controls.','Lights settled · AC routine']};
document.querySelectorAll('[data-scene]').forEach(button=>button.addEventListener('click',()=>{const mode=button.dataset.scene;document.querySelectorAll('[data-scene]').forEach(item=>{item.classList.toggle('active',item===button);item.setAttribute('aria-pressed',String(item===button));});document.querySelector('.scene-visual').dataset.mode=mode;['scene-title','scene-description','scene-details'].forEach((id,i)=>document.getElementById(id).textContent=scenes[mode][i]);}));
let selectedFilter='all';const search=document.querySelector('#solution-search');
function filterSolutions(){const query=search?.value.trim().toLowerCase()||'';let visible=0;document.querySelectorAll('[data-service-card]').forEach(card=>{const matches=(selectedFilter==='all'||card.dataset.group===selectedFilter)&&card.dataset.title.includes(query);card.hidden=!matches;if(matches)visible++;});const count=document.querySelector('#results-count');if(count)count.textContent=`${visible} solution${visible===1?'':'s'}`;const empty=document.querySelector('#no-results');if(empty)empty.hidden=visible!==0;}
document.querySelectorAll('[data-filter]').forEach(button=>button.addEventListener('click',()=>{selectedFilter=button.dataset.filter;document.querySelectorAll('[data-filter]').forEach(item=>{item.classList.toggle('active',item===button);item.setAttribute('aria-pressed',String(item===button));});filterSolutions();}));search?.addEventListener('input',filterSolutions);
const form = document.querySelector('#enquiry-form');
if (form) {
  const interest = new URLSearchParams(window.location.search).get('interest');
  const select = document.querySelector('#interest');
  const location = new URLSearchParams(window.location.search).get('location');
  const locationField = form.querySelector?.('[name="location"]');
  if (location && locationField) locationField.value = location.slice(0, 150);
  if (interest && [...select.options].some(option => option.value === interest)) select.value = interest;
  form.addEventListener('submit', event => {
    event.preventDefault();
    const fields = new FormData(form);
    const message = `*New website enquiry — Secture Automations*\n\n*Name:* ${fields.get('name').trim()}\n*Phone:* ${fields.get('phone').trim()}\n*Location:* ${fields.get('location').trim()}\n*Interested in:* ${fields.get('interest')}\n\n*Project details:*\n${fields.get('message').trim()}`;
    const url = `https://wa.me/918075815183?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
    const feedback = document.querySelector('#form-feedback');
    feedback.textContent = 'Enquiry prepared successfully. Tap Send in WhatsApp to deliver your details to Secture Automations on +91 80758 15183. ';
    const link = document.createElement('a');
    link.href = url;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.textContent = 'Open WhatsApp again';
    link.style.textDecoration = 'underline';
    feedback.append(link);
  });
}
document.querySelectorAll('[data-year]').forEach(node => node.textContent = new Date().getFullYear());
