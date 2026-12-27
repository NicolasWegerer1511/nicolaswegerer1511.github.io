const vm=require('vm'),fs=require('fs'),assert=require('node:assert/strict');
const script=fs.readFileSync(__dirname+'/../nw-analytics.js','utf8');
const calls=[],handlers={},store=new Map();
class El {
  style={};children=[];dataset={};
  append(...els){this.children.push(...els)}
  replaceChildren(){this.children=[]}
  closest(){return this}
}
const body=new El(),a=new El();
const ctx={location:{origin:'https://www.nwvisuals.de',pathname:'/index.html',search:'?email=private',hash:'#private'},URL,
 document:{body,documentElement:{lang:'de'},createElement:()=>new El(),querySelector:()=>null,querySelectorAll:()=>[a],addEventListener:(k,v)=>handlers[k]=v},
 window:{addEventListener:(k,v)=>handlers[k]=v},navigator:{},localStorage:{getItem:k=>store.get(k),setItem:(k,v)=>store.set(k,v)},
 fetch:async(url,o)=>{assert.equal(o.referrerPolicy,'no-referrer');assert.equal(o.credentials,'omit');calls.push(JSON.parse(o.body))}};
vm.runInNewContext(script,ctx);
const buttons=body.children[0].children[3];
assert.equal(calls.length,0);
buttons.children[0].onclick();
assert.equal(calls.length,0);
buttons.children[0].onclick();
handlers.pageshow();
assert.equal(calls.length,1);
const click=()=>handlers.click({isTrusted:true,target:a,type:'click'});
a.href='https://apps.apple.com/account/subscriptions';click();
a.href='https://apps.apple.com.evil.example/de/app/example/id123';click();
a.href='https://apps.apple.com/de/app/example/id123456789?private=1';click();click();
assert.equal(calls.length,3);
ctx.navigator.globalPrivacyControl=true;click();
ctx.navigator.globalPrivacyControl=false;ctx.navigator.doNotTrack='1';click();
ctx.navigator.doNotTrack='0';buttons.children[0].onclick();click();
assert.equal(calls.length,3);
assert.equal(JSON.stringify(calls).includes('private'),false);
console.log(JSON.stringify(calls));
