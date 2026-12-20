(() => {
  const menu = document.querySelector('.menu-toggle');
  const links = document.querySelector('.nav-links');
  const mobile = matchMedia('(max-width: 850px)');
  function closeMenu(focus = false) {
    links?.classList.remove('open');
    menu?.setAttribute('aria-expanded', 'false');
    menu?.setAttribute('aria-label', 'Menü öffnen');
    if (links) links.inert = mobile.matches;
    if (focus) menu?.focus();
  }
  menu?.addEventListener('click', () => {
    const open = menu.getAttribute('aria-expanded') !== 'true';
    links.classList.toggle('open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Menü schließen' : 'Menü öffnen');
    links.inert = mobile.matches && !open;
  });
  links?.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
  document.addEventListener('click', event => { if (!event.target.closest('.glass-nav')) closeMenu(); });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && links?.classList.contains('open')) closeMenu(true); });
  mobile.addEventListener('change', () => closeMenu());
  closeMenu();
  document.querySelectorAll('.app-dock a').forEach(link => link.addEventListener('click', () => {
    const card = document.getElementById(link.hash.slice(1));
    if (card?.hidden) document.querySelector('[data-filter="all"]')?.click();
  }));
  const translated = [...document.querySelectorAll('[data-en]')].map(node => ({node,de:node.innerHTML,en:node.dataset.en}));
  function language(lang) {
    document.documentElement.lang = lang;
    for (const {node,de,en} of translated) node.innerHTML = lang === 'en' ? en : de;
    document.querySelectorAll('[data-lang]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.lang === lang)));
  }
  document.querySelectorAll('[data-lang]').forEach(button => button.addEventListener('click', () => language(button.dataset.lang)));
  document.querySelectorAll('[data-filter]').forEach(button => button.addEventListener('click', () => {
    const filter = button.dataset.filter;
    document.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    let count = 0;
    document.querySelectorAll('.app-card').forEach(card => {
      card.hidden = filter !== 'all' && card.dataset.category !== filter;
      if (!card.hidden) count++;
    });
    document.querySelector('#filter-result').textContent = document.documentElement.lang === 'en' ? `${count} apps shown` : `${count} Apps angezeigt`;
  }));
})();
