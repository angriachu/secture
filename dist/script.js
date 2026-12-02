const menuButton = document.querySelector('.menu-toggle');
const navigation = document.querySelector('#navigation');
menuButton.addEventListener('click', () => {
  const isOpen = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.textContent = isOpen ? 'Close' : 'Menu';
  navigation.classList.toggle('open', isOpen);
});
navigation.querySelectorAll('a').forEach(link => link.addEventListener('click', () => {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.textContent = 'Menu';
}));
const scenes = {
  morning: { title: 'A brighter beginning.', description: 'Imagine the curtains opening and the room welcoming a new day.', details: ['Natural light', 'A gentle start'], icon: '☀' },
  evening: { title: 'Your time to unwind.', description: 'Picture warm, softened lighting and a relaxed atmosphere for the evening.', details: ['Warm ambience', 'Wind-down mode'], icon: '☾' },
  away: { title: 'Ready when you are.', description: 'Imagine a single leaving-home routine for your connected lights and devices.', details: ['Lights settled', 'Away routine'], icon: '⌂' }
};
document.querySelectorAll('[data-scene]').forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.scene;
  const scene = scenes[key];
  document.querySelectorAll('[data-scene]').forEach(item => {
    item.classList.toggle('active', item === button);
    item.setAttribute('aria-pressed', String(item === button));
  });
  document.querySelector('.scene-visual').dataset.mode = key;
  document.querySelector('#scene-title').textContent = scene.title;
  document.querySelector('#scene-description').textContent = scene.description;
  document.querySelector('#scene-detail-one').textContent = scene.details[0];
  document.querySelector('#scene-detail-two').textContent = scene.details[1];
  document.querySelector('.scene-icon').textContent = scene.icon;
}));
document.querySelectorAll('[data-interest]').forEach(link => link.addEventListener('click', () => {
  document.querySelector('#interest').value = link.dataset.interest;
}));
document.querySelector('#enquiry-form').addEventListener('submit', event => {
  event.preventDefault();
  const fields = new FormData(event.currentTarget);
  const message = `Hello Secture Automations,\n\nMy name is ${fields.get('name').trim()}.\nPhone: ${fields.get('phone').trim()}\nInterested in: ${fields.get('interest')}\n\nProject details:\n${fields.get('message').trim()}`;
  const url = `https://wa.me/919778272227?text=${encodeURIComponent(message)}`;
  const opened = window.open(url, '_blank', 'noopener,noreferrer');
  const feedback = document.querySelector('#form-feedback');
  feedback.textContent = 'Your message is ready. ';
  const link = document.createElement('a');
  link.href = url;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.textContent = 'Open WhatsApp';
  link.style.textDecoration = 'underline';
  feedback.append(link);
});
document.querySelector('#year').textContent = new Date().getFullYear();
