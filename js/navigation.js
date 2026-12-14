const toggle = document.querySelector('.mobile-toggle');
const nav = document.querySelector('#site-nav');
if (toggle && nav) {
  const close = () => { nav.classList.remove('is-open'); toggle.setAttribute('aria-expanded','false'); toggle.setAttribute('aria-label','Open menu'); };
  toggle.addEventListener('click', () => {
    const opened = nav.classList.toggle('is-open');
    toggle.setAttribute('aria-expanded',String(opened));
    toggle.setAttribute('aria-label', opened ? 'Close menu' : 'Open menu');
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click',close));
  document.addEventListener('keydown',event => {if(event.key==='Escape'){close();}});
}

// Preserve the previous research bookmark after moving the section to its own page.
if (document.getElementById('home') && window.location.hash === '#research') {
  window.location.replace('research.html');
}
