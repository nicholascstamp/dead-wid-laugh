/* Paste first in the page at /weh-yuh-seh/test/?seat=z (muted), then eval browser_table.js. */
window.WB={f:{},err:[],SL:ms=>new Promise(r=>setTimeout(r,ms)),
 load:async sha=>{if(WB.sha!==sha){WB.raw=await (await fetch('https://raw.githubusercontent.com/nicholascstamp/dead-wid-laugh/'+sha+'/test/next/index.html')).text();WB.sha=sha}WB.html=WB.raw;return WB.raw.length},
 wipe:()=>{for(const k of Object.keys(localStorage))if(/^[a-y]:/.test(k))localStorage.removeItem(k)},
 q:(s,x)=>WB.f[s].contentDocument.querySelector(x),
 c:(s,x)=>{const e=WB.q(s,x);if(e)e.click();return !!e},
 set:(s,x,v)=>{const e=WB.q(s,x);if(!e)return false;e.value=v;e.dispatchEvent(new (WB.f[s].contentWindow.Event)('input',{bubbles:true}));return true},
 PS:(name,o)=>({'cg-setup':Object.assign({names:[],play:'many',me:name,rounds:6,timer:false},o||{}),'wys-mute':true}),
 open:l=>{document.documentElement.innerHTML='<head><title>wb</title></head><body style="margin:0;background:#333;display:flex;flex-wrap:wrap;gap:4px"></body>';WB.f={};
  for(const x of l){for(const k in x.store)localStorage.setItem(x.seat+':'+k,JSON.stringify(x.store[k]));const n=document.createElement('iframe');n.width=x.w;n.height=x.h;n.style.border=0;document.body.appendChild(n);WB.f[x.seat]=n;WB.boot(x.seat)}},
 one:(seat,w,h,o)=>({seat,w,h,store:{'cg-setup':Object.assign({names:['Ann','Bea','Cy','Dee'],play:'one',rounds:3,timer:false},o||{}),'wys-mute':true}})};1
