(() => {
  'use strict';
  if (location.origin !== 'https://www.nwvisuals.de' || window.nwConsentLoaded) return;
  window.nwConsentLoaded = true;
  const en = document.documentElement.lang.startsWith('en');
  const t = (de, english) => en ? english : de;
  const routes = new Set(["/", "/en/", "/en/m3-touring-days.html", "/en/mca.html", "/en/motivo.html", "/en/newsroom.html", "/en/releases.html", "/en/serpentivo.html", "/en/status.html", "/en/trackivo.html", "/newsroom.html", "/projects/m3-touring-days/", "/projects/mca/", "/projects/motivo/", "/projects/serpentivo/", "/projects/trackivo/", "/releases.html", "/status.html"]);
  const key = 'nw-analytics-choice-v1';
  const blocked = () => navigator.globalPrivacyControl === true ||
    navigator.doNotTrack === '1' || window.doNotTrack === '1';
  const settings = document.createElement('section');
  settings.id = 'nw-statistics';
  settings.style.cssText = 'display:block;position:relative;margin:20px auto;padding:18px 22px;max-width:760px;font:15px/1.5 system-ui;color:inherit;text-align:left;border:1px solid #8794a666;border-radius:16px';
  const heading = document.createElement('strong');
  heading.textContent = t('Optionale Website-Statistik','Optional website statistics');
  const text = document.createElement('p');
  const link = document.createElement('a');
  link.href = en ? '/en/privacy.html#analytics' : '/privacy.html#analytics';
  link.textContent = t('Datenschutzhinweise','Privacy information');
  link.style.cssText = 'color:inherit;text-decoration:underline';
  const buttons = document.createElement('div');
  buttons.style.cssText = 'display:flex;flex-wrap:wrap;gap:12px;margin:12px 0';
  settings.append(heading,text,link,buttons);
  const footer = document.querySelector('footer');
  if (footer) footer.before(settings); else document.body.append(settings);
  function choice() {
    try {
      const item = JSON.parse(localStorage.getItem(key));
      if (item && Date.now() < item.until && typeof item.yes === 'boolean') return item.yes;
      if (item) localStorage.removeItem(key);
    } catch {}
    return null;
  }
  let last;
  function track(event) {
    if (blocked() || choice() !== true) return;
    const path = location.pathname.replace(/\/index\.html$/, '/');
    if (!routes.has(path) || (event === 'view' && last === path)) return;
    if (event === 'view') last = path;
    fetch('https://monitor.nwvisuals.de/v1/site-events', {
      method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',
      cache:'no-store',keepalive:true,body:JSON.stringify({path,event})
    }).catch(() => {});
  }
  function button(label, yes) {
    const el = document.createElement('button');
    el.type='button';
    el.style.cssText='font:inherit;color:inherit;background:transparent;border:1px solid currentColor;border-radius:10px;padding:8px 14px;cursor:pointer';
    el.textContent=label;
    el.onclick=()=>{
      try {localStorage.setItem(key,JSON.stringify({yes,until:Date.now()+90*86400000}));}
      catch {text.textContent=t('Speicherung nicht möglich. Statistik bleibt aus.','Storage unavailable. Statistics remain off.');return;}
      render();
    };
    buttons.append(el);
  }
  function render() {
    buttons.replaceChildren();
    if (blocked()) {
      text.textContent=t('Ausgeschaltet durch dein Datenschutzsignal.','Disabled by your privacy signal.');
      if (choice() === true) button(t('Einwilligung widerrufen','Withdraw consent'),false);
      return;
    }
    const yes=choice();
    if (yes===true) {
      text.textContent=t('Statistik aktiviert. Du kannst jederzeit widerrufen.','Statistics enabled. You can withdraw at any time.');
      button(t('Einwilligung widerrufen','Withdraw consent'),false);
      track('view');
    } else {
      last=undefined;
      text.textContent=t('Statistik ist aus. Mit deiner Einwilligung zählt unser eigener Umami-Server für 90 Tage Besuche, Seitenaufrufe und App-Store-Klicks. Dabei verarbeiten wir IP-Adresse und Browserdaten. Deine Wahl kannst du hier jederzeit ändern.','Statistics are off. With your consent our own Umami server counts visits, page views and App Store clicks for 90 days. We process your IP address and browser information. Change your choice here at any time.');
      if (yes===null) button(t('Ablehnen','Decline'),false);
      button(t('Zustimmen','Accept'),true);
    }
  }
  function mark(a) {
    try {
      const u=new URL(a.href);
      if (u.origin==='https://apps.apple.com' && /^\/(?:[a-z]{2}\/)?app\/(?:[^/]+\/)?id\d+\/?$/i.test(u.pathname)) {
        a.dataset.umamiEvent='app_store_click';
        return true;
      }
    } catch {}
    return false;
  }
  document.querySelectorAll('a[href]').forEach(mark);
  function click(e) {
    if (!e.isTrusted || e.defaultPrevented || (e.type==='auxclick' && e.button!==1)) return;
    const a=e.target.closest?.('a[href]');
    if (a && mark(a)) track('app_store_click');
  }
  document.addEventListener('click',click);
  document.addEventListener('auxclick',click);
  window.addEventListener('storage',render);
  window.addEventListener('pageshow',render);
  window.addEventListener('popstate',()=>track('view'));
  window.navigation?.addEventListener('navigatesuccess',()=>track('view'));
  render();
})();
