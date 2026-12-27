(()=>{"use strict";
const en=document.documentElement.lang==="en",t=(de,english)=>en?english:de;
const root=document.querySelector("#screenshots"),viewer=root?.querySelector("[data-experience-viewer]"),gallery=root?.querySelector("[data-gallery]"),dialog=document.querySelector("#launch-dialog");
if(!root||!viewer||!gallery)return;
let selected="",modalList=[],modalIndex=0,returnFocus=null;
const figures=()=>[...gallery.querySelectorAll("figure:not([hidden])")].filter(f=>f.querySelector("a[data-screenshot] img"));
const record=f=>{const a=f.querySelector("a[data-screenshot]"),img=a.querySelector("img");return {url:a.href,label:img.alt,kind:f.dataset.kind,device:f.dataset.device,figure:f,anchor:a}};
const make=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt)n.textContent=txt;return n};
const btn=(label,content,action)=>{const b=make("button","",content);b.type="button";b.setAttribute("aria-label",label);b.addEventListener("click",action);return b};
const stage=make("div","experience-screen"),open=btn(t("Bild im Vollbild öffnen","Open image full screen"),"",()=>showModal(current()));const img=make("img");img.alt="";img.decoding="async";open.append(img);stage.append(open);
const info=make("div","experience-info"),kind=make("span","experience-type"),heading=make("h3"),caption=make("p"),controls=make("div","experience-controls");const prev=btn(t("Vorheriges Bild","Previous image"),"←",()=>step(-1)),next=btn(t("Nächstes Bild","Next image"),"→",()=>step(1)),counter=make("output");counter.setAttribute("aria-live","polite");const full=btn(t("Vollbild öffnen","Open full screen"),t("Vollbild ↗","Full screen ↗"),()=>showModal(current()));controls.append(prev,counter,next,full);const orig=make("a","",t("Bilddatei öffnen","Open image file"));orig.target="_blank";orig.rel="noopener";info.append(kind,heading,caption,controls,orig);viewer.replaceChildren(stage,info);
gallery.classList.add("experience-thumbs");
function list(){return figures().map(record)}
function current(){return list().find(x=>x.url===selected)||list()[0]}
function sync(){const items=list();if(!items.length){viewer.hidden=true;return}const item=items.find(x=>x.url===selected)||items[0];selected=item.url;viewer.hidden=false;const index=items.indexOf(item);if(img.src!==item.url)img.src=item.url;img.alt=item.label;const parts=item.label.split(" · ");heading.textContent=parts[0];caption.textContent=parts.slice(1).join(" · ")||item.label;kind.textContent=(item.kind==="original"?t("Originalaufnahme","Original capture"):t("Layoutvorschau","Layout preview"))+(item.device&&item.device!=="App"&&item.device!=="Preview"?" · "+item.device:"");orig.href=item.url;counter.value=(index+1)+" / "+items.length;prev.disabled=index===0;next.disabled=index===items.length-1;gallery.querySelectorAll("a[data-screenshot]").forEach(a=>a.setAttribute("aria-current",String(a.href===selected)));}
function step(delta){const items=list(),i=items.findIndex(x=>x.url===selected),nextItem=items[i+delta];if(nextItem){selected=nextItem.url;sync();nextItem.figure.scrollIntoView({block:"nearest",inline:"nearest",behavior:"instant"})}}
let updatePending=false;new MutationObserver(()=>{if(!updatePending){updatePending=true;requestAnimationFrame(()=>{updatePending=false;sync()})}}).observe(gallery,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden"]});
gallery.addEventListener("click",e=>{const a=e.target.closest("a[data-screenshot]");if(!a||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();e.stopPropagation();selected=a.href;sync()});
if(dialog?.showModal){dialog.classList.add("experience-modal");const bar=make("div","experience-modal-controls"),left=btn(t("Vorheriges Bild","Previous image"),"←",()=>modalStep(-1)),right=btn(t("Nächstes Bild","Next image"),"→",()=>modalStep(1)),out=make("output");out.setAttribute("aria-live","polite");bar.append(left,out,right);dialog.append(bar);
function paint(){const r=modalList[modalIndex];if(!r)return;const dimg=dialog.querySelector("img");dimg.src=r.url;dimg.alt=r.label;dialog.querySelector("p").textContent=r.label;out.value=(modalIndex+1)+" / "+modalList.length;left.disabled=modalIndex===0;right.disabled=modalIndex===modalList.length-1}
function modalStep(d){const n=modalIndex+d;if(n>=0&&n<modalList.length){modalIndex=n;paint()}}
showModal=function(item){if(!item)return;modalList=list();modalIndex=modalList.findIndex(r=>r.url===item.url);if(modalIndex<0){modalList=[item,...modalList];modalIndex=0}returnFocus=document.activeElement;paint();if(!dialog.open)dialog.showModal()};
dialog.addEventListener("keydown",e=>{if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();modalStep(e.key==="ArrowLeft"?-1:1)}});
dialog.addEventListener("close",()=>{if(returnFocus?.isConnected)returnFocus.focus()});
document.addEventListener("click",e=>{const a=e.target.closest("a[data-screenshot]");if(!a||gallery.contains(a)||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;e.preventDefault();e.stopImmediatePropagation();showModal({url:a.href,label:a.querySelector("img")?.alt||""})},true);
}
function showModal(item){if(item)window.open(item.url,"_blank","noopener")}
sync();
})();
