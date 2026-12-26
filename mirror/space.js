const themeKey = 'black-hole-theme';
try {document.documentElement.dataset.theme = localStorage.getItem(themeKey) === 'light' ? 'light' : 'dark'} catch {}
window.addEventListener('storage', event => {
  if (event.key === themeKey) document.documentElement.dataset.theme = event.newValue === 'light' ? 'light' : 'dark';
});
document.addEventListener('DOMContentLoaded', () => {
  const hash = location.hash;
  if (document.querySelector('.hero') && /^#(community|docs|cad|demos|post-\d+)$/.test(hash)) {
    location.replace('./discussions.html' + hash);
    return;
  }
  const shelf = document.querySelector('.project-shelf');
  if (shelf) {
    shelf.id = 'projects';
    if (hash === '#projects') shelf.scrollIntoView();
  }
  document.querySelector('.theme-switch').onclick = () => {
    const root = document.documentElement;
    root.dataset.theme = root.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem(themeKey, root.dataset.theme) } catch {}
  };
  const menu = document.querySelector('.mobile-nav');
  document.addEventListener('click', e => { if (menu && !menu.contains(e.target)) menu.open = false });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && menu) menu.open = false });
  const bar = document.querySelector('.engineering-nav');
  if (!bar) return;
  const links = [...bar.querySelectorAll('div a')];
  function track() {
    const edge = bar.getBoundingClientRect().bottom + 36;
    const current = links.filter(a => document.getElementById(a.hash.slice(1))?.getBoundingClientRect().top <= edge).pop();
    const bottom = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
    const selected = bottom ? links.find(a => a.hash === location.hash) || links.at(-1) : current || links[0];
    for (const link of links) {
      if (link === selected) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  for (const event of ['scroll','resize','hashchange','load']) window.addEventListener(event,track,{passive:true});
  track();
});
