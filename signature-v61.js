(()=>{"use strict";
const en=document.documentElement.lang==="en",buttons=[...document.querySelectorAll("[data-select-app]")],hero=document.querySelector("#hero-product");
if(!hero||!buttons.length)return;
const el=id=>document.getElementById(id), modes=[...document.querySelectorAll("[data-device-mode]")];
let selected=hero.dataset.selected,mode="app",apps=[];
const safe=s=>typeof s?.path==="string"&&/^\/projects\/[a-z0-9-]+\/screenshots\/[a-zA-Z0-9_.-]+\.(webp|png|jpe?g)$/.test(s.path)&&s.kind==="original";
const isDuo=s=>/\bduo\b/i.test(s.device||"");
function show(id){
 const app=apps.find(x=>x.id===id);if(!app)return;
 const originals=(app.screenshots||[]).filter(safe);if(!originals.length)return;
 selected=id;const mobile=originals.filter(s=>! /carplay/i.test(s.device||""));
 const canDuo=mobile.length>0;
 el("device-switch").hidden=!canDuo;
 const duo=mode==="duo"&&canDuo;
 const verified=duo&&mobile.find(isDuo);
 const picks=duo?[verified||mobile[0]]:originals.slice(0,["trackivo","mca"].includes(id)?1:2);
 const stage=el("hero-shots");
 stage.replaceChildren(...picks.map(s=>{const frame=document.createElement("figure"),img=new Image();frame.className="screen-frame";img.src=s.path;img.alt=en?s.label_en||s.label:s.label;frame.append(img);return frame}));
 stage.classList.toggle("single",picks.length===1);stage.classList.toggle("duo",duo);
 hero.dataset.selected=id;hero.style.setProperty("--product-accent",app.accent);
 el("hero-icon").src=app.icon;el("hero-name").textContent=app.name;el("hero-category").textContent=en?app.category_en:app.category;el("hero-headline").textContent=en?app.headline_en:app.headline;el("hero-product-link").href=en?app.english:app.url;
 el("hero-caption").textContent=duo&&!verified?(en?"Original capture in an illustrative Duo frame; capture device unconfirmed.":"Originalaufnahme im illustrativen Duo-Rahmen; Aufnahmegerät nicht bestätigt."):picks.length===1?(en?picks[0].label_en||picks[0].label:picks[0].label):(en?"Original app captures":"Originalaufnahmen der App");
 el("hero-counter").textContent=(apps.indexOf(app)+1)+" / "+apps.length;
 buttons.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.selectApp===id)));modes.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.deviceMode===(duo?"duo":"app"))));
}
fetch("/app-catalog.json",{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(c=>{if(!Array.isArray(c.apps))return;apps=c.apps;show(selected);buttons.forEach(b=>b.addEventListener("click",()=>show(b.dataset.selectApp)));modes.forEach(b=>b.addEventListener("click",()=>{mode=b.dataset.deviceMode;show(selected)}));}).catch(()=>{el("device-switch").hidden=true;});
})();
