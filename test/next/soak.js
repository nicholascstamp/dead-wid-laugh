/* Whole games played by themselves with trouble mixed in: reloads (host too), dropped links, people leaving and coming back, screens changing size.
   Reports anything stuck, out of step, spilling, covered or thrown as an error. */
WB.soak=async(url,o)=>{o=Object.assign({n:4,rounds:4,chaos:1,sizes:[[390,760],[360,640],[430,860],[1280,720]],ms:38000,duo:0},o);const NM=['Ann','Bea','Cy','Dee','Marlon','Shannaka','Terrence','Christopher','Jo','Kerry-Ann'],L='abcdefghij'.slice(0,o.n).split('');
  WB.err=[];WB.off={};WB.wipe();try{sessionStorage.clear()}catch(e){}WB.html=WB.inst(await (await fetch(url)).text());window.__bus=WB.tvbus();
  const R={log:[],bad:{},n:{},games:0,rounds:0,taps:0},bad=(k,x)=>{R.bad[k]=R.bad[k]||[0,x];R.bad[k][0]++},rnd=n=>Math.floor(Math.random()*n),T=s=>WB.t(s),H=()=>T('a')&&T('a').H,busy=new Set(),until=Date.now()+o.ms;
  WB.open(L.map((s,i)=>({seat:s,w:o.sizes[i%o.sizes.length][0],h:o.sizes[i%o.sizes.length][1],store:WB.PS(NM[i],{rounds:o.rounds,timer:false})})));await WB.SL(500);
  for(const s of L)WB.c(s,'[data-hs=many]');await WB.SL(80);WB.c('a','#host');await WB.until(()=>T('a').M.st);const code=H().code;for(const s of L.slice(1)){WB.set(s,'#jcode',code);WB.c(s,'#join')}
  await WB.until(()=>H().players.length===L.length);WB.c('a','#hstart');let stop=false;
  const back=async s=>{for(let k=0;k<30&&!stop;k++){if(T(s)&&T(s).M&&T(s).M.st)return true;if(!(WB.c(s,'#rejoin')||(s==='a'&&WB.c(s,'#resume')))){if(!WB.q(s,'#jcode'))WB.c(s,'[data-hs=many]');else if(s!=='a'){WB.set(s,'#jcode',code);WB.c(s,'#join')}}await WB.SL(300)}return false};
  const agent=async s=>{while(!stop){await WB.SL(120+rnd(260));if(busy.has(s))continue;try{const t=T(s),d=t&&t.M&&t.M.st;if(!d){await back(s);continue}
    if(d.ph==='play'){const c=[...WB.f[s].contentDocument.querySelectorAll('#app [data-mcard]')];if(c.length&&!t.M.ui.sent&&!(d.in||[]).includes(t.myPid)&&Math.random()<.5){if(t.M.ui.sel.length<d.n){c[rnd(c.length)].click()}else WB.c(s,'#mplay')}}
    else if(d.ph==='judge'&&d.sel===t.myPid){WB.c(s,'[data-pickbtn]')||WB.c(s,'[data-flipbtn]')}
    else if(d.ph==='won'&&s==='a'&&Math.random()<.18){R.rounds++;WB.c('a','#hnext')}
    else if(d.ph==='end'&&s==='a'&&Math.random()<.1){R.games++;WB.c('a','#hagain')||WB.c('a','#hstart')}
    else if(d.ph==='lobby'&&s==='a')WB.c('a','#hstart')}catch(e){bad('agent',String(e).slice(0,120))}}};
  const count=k=>R.n[k]=(R.n[k]||0)+1;
  const chaos=async()=>{while(!stop){await WB.SL(1100+rnd(2200));if(!o.chaos)continue;const s=L[rnd(L.length)],r=Math.random();if(busy.has(s))continue;busy.add(s);try{
    if(r<.34){count(s==='a'?'host reload':'reload');await WB.reload(s);await back(s)}
    else if(r<.6){count(s==='a'?'host link drop':'link drop');WB.off[s]=1;await WB.SL(700+rnd(1800));delete WB.off[s]}
    else if(r<.75&&s!=='a'&&L.length>3&&H()&&H().phase!=='end'&&H().phase!=='lobby'){count('leave');if(WB.c(s,'#mleave')){await WB.SL(80);const b=WB.f[s].contentDocument.querySelector('[data-ls]');if(b)b.click();await WB.SL(900+rnd(900))}await back(s)}
    else{count('resize');const z=o.sizes[rnd(o.sizes.length)];WB.f[s].width=z[0];WB.f[s].height=z[1]}}catch(e){bad('chaos',String(e).slice(0,140))}busy.delete(s)}};
  let last='',lt=Date.now();const since={};
  const watch=async()=>{while(!stop){await WB.SL(300);const h=H();if(!h)continue;const w=T('a').M&&T('a').M.st,k=[h.round,h.phase,h.subs.length,w&&JSON.stringify(w.fl||0),h.ep].join();if(k!==last){last=k;lt=Date.now()}else if(Date.now()-lt>9000){bad('STUCK '+h.phase,k+' sel '+L.find(s=>T(s)&&T(s).myPid===h.sel)+' '+JSON.stringify(L.map(s=>{try{const m=T(s).M;return [s,m&&m.st?m.st.ph:0,WB.f[s].contentDocument.body.dataset.ph,[...WB.f[s].contentDocument.querySelectorAll('#app button')].filter(b=>b.offsetWidth).map(b=>b.id||b.textContent.slice(0,14)).slice(-5).join('|')]}catch(e){return s}})));lt=Date.now()}
    for(const s of L){if(busy.has(s)){since[s]=0;continue}try{const t=T(s),d=t.M&&t.M.st,D=WB.f[s].contentDocument;if(!d)continue;const shown=D.body.dataset.ph;if(d.ph!==h.phase||shown!==d.ph){since[s]=since[s]||Date.now();if(Date.now()-since[s]>3500){bad('OUT OF STEP',s+' host '+h.phase+' state '+d.ph+' shows '+shown);since[s]=Date.now()}}else since[s]=0;
      const v=D.scrollingElement;if(v.scrollWidth>WB.f[s].contentWindow.innerWidth+1)bad('sideways scroll '+d.ph,s+' '+v.scrollWidth);
      if(Math.random()<.3&&!D.documentElement.classList.contains('sliding')){const W=WB.f[s].contentWindow;for(const b of D.querySelectorAll('#app .bar button:not([disabled]),#app .top button,#app [data-flipbtn],#app [data-pickbtn]')){const r=b.getBoundingClientRect();if(!r.width||W.getComputedStyle(b).visibility==='hidden')continue;R.taps++;const e=D.elementFromPoint(r.left+r.width/2,r.top+r.height/2);if(!e||!(b===e||b.contains(e))){const nm=(b.id||b.className||b.textContent).toString().slice(0,20);b._c=(b._c||0)+1;if(b._c>1)bad('covered '+nm+' '+d.ph,s+' '+W.innerWidth+'x'+W.innerHeight+' by '+(e?e.tagName+'.'+String(e.className).slice(0,30):'nothing')+' at '+Math.round(r.top))}else b._c=0}}
      if(Math.random()<.2&&window.spillN&&d.ph!=='end'&&!D.documentElement.classList.contains('sliding')){const p=spillN(s).filter(x=>x>2);if(p.length&&!t.ev('dragRM&&typeof tossN!=="undefined"&&tossN'))bad('words spill '+d.ph,s+' '+WB.f[s].contentWindow.innerWidth+'x'+WB.f[s].contentWindow.innerHeight+' '+p)}
      const ids=Object.values(d.h||{}).flat().filter(x=>x>=0);if(new Set(ids).size!==ids.length)bad('same card in two hands',s)}catch(e){if(!/null|undefined/.test(String(e)))bad('watch',String(e).slice(0,140))}}}};
  L.forEach(agent);chaos();watch();while(Date.now()<until)await WB.SL(200);stop=true;R.err=[...new Set(WB.err)].slice(0,6);R.at=H()&&[H().round,H().phase,H().players.length];return R};1
