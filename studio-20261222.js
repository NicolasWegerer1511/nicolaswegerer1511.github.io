(() => {
  const menu=document.querySelector('.menu-toggle');
  const links=document.querySelector('.nav-links');
  const mobile=matchMedia('(max-width:850px)');
  function close(focus=false){links?.classList.remove('open');menu?.setAttribute('aria-expanded','false');if(links)links.inert=mobile.matches;if(focus)menu?.focus();}
  menu?.addEventListener('click',()=>{const open=menu.getAttribute('aria-expanded')!=='true';links.classList.toggle('open',open);menu.setAttribute('aria-expanded',String(open));links.inert=mobile.matches&&!open;});
  links?.addEventListener('click',e=>{if(e.target.closest('a'))close();});
  document.addEventListener('keydown',e=>{if(e.key==='Escape'&&links?.classList.contains('open'))close(true);});
  document.addEventListener('click',e=>{if(!e.target.closest('.studio-nav'))close();});
  mobile.addEventListener('change',()=>close());close();
  const translated=[...document.querySelectorAll('[data-en]')].map(node=>({node,de:node.innerHTML,en:node.dataset.en}));
  document.querySelectorAll('[data-lang]').forEach(button=>button.addEventListener('click',()=>{const lang=button.dataset.lang;document.documentElement.lang=lang;translated.forEach(({node,de,en})=>node.innerHTML=lang==='en'?en:de);document.querySelectorAll('[data-lang]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));}));
  function filter(value){let count=0;document.querySelectorAll('.app-card').forEach(card=>{card.hidden=value!=='all'&&card.dataset.category!==value;if(!card.hidden)count++;});document.querySelectorAll('[data-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.filter===value)));const result=document.querySelector('#filter-result');if(result)result.textContent=`${count} Apps`;}
  document.querySelectorAll('[data-filter]').forEach(b=>b.addEventListener('click',()=>filter(b.dataset.filter)));
  document.querySelectorAll('.app-rail a, a[href="#trackivo"]').forEach(a=>a.addEventListener('click',()=>{const card=document.getElementById(a.hash.slice(1));if(card?.hidden)filter('all');}));
  document.querySelectorAll('[data-gallery]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-gallery]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));document.querySelectorAll('[data-panel]').forEach(p=>p.hidden=p.dataset.panel!==button.dataset.gallery);}));
})();
