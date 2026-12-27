/* Runs in a real browser page (the workbench): several copies of the game in iframes, one in-memory relay, real DOM.
   Plays whole phone games and checks sync, scores, reconnects and the face-down rule. */
WB.bus=()=>{const rooms={};let seq=0;return {rooms,join:async name=>{const R=rooms[name]||(rooms[name]={peers:new Map(),last:null});const id='p'+(++seq),me={id,presence:{},at:0,st:[],pe:[]};R.peers.set(id,me);
  const ev=(p,j,l)=>({peers:[...R.peers.values()].map(q=>({peer:q.id,isMe:q.id===p.id,presence:q.presence,updatedAt:q.at})),joined:j,left:l,updated:[]});
  const fire=(j,l)=>{for(const p of R.peers.values())p.pe.forEach(f=>{try{f(ev(p,j,l))}catch(e){WB.err.push(String(e))}})};me.kill=()=>{R.peers.delete(id);fire([],[id])};
  return {name,on:(e,f)=>{if(e==='st'){me.st.push(f);if(R.last)setTimeout(()=>f({data:JSON.parse(R.last)}),5)}},onPeers:f=>{me.pe.push(f);setTimeout(()=>f(ev(me,[],[])),0)},onConnection:f=>f(true),
    emit:async(e,d)=>{if(e!=='st')return;const t=JSON.stringify(d);WB.big=Math.max(WB.big||0,t.length);R.last=t;for(const p of R.peers.values())if(p!==me)p.st.forEach(f=>setTimeout(()=>{if(R.peers.has(p.id))f({data:JSON.parse(t)})},15))},
    presence:async o=>{for(const k in o){if(o[k]===null)delete me.presence[k];else me.presence[k]=JSON.parse(JSON.stringify(o[k]))}me.at=++seq;const j=Object.keys(o).includes('pid')?[id]:[],snap=[...R.peers.values()].map(q=>({peer:q.id,presence:JSON.parse(JSON.stringify(q.presence)),updatedAt:q.at}));setTimeout(()=>{for(const p of [...R.peers.values()])p.pe.forEach(f=>{try{f({peers:snap.map(q=>Object.assign({isMe:q.peer===p.id},q)),joined:j,left:[],updated:[]})}catch(e){WB.err.push(String(e.stack))}})},15)},peers:()=>[],leave:async()=>me.kill()}}}};
WB.inst=h=>{let c=h.replace(/const getRoom=\(\)=>roomP\|\|\(roomP=Promise\.resolve\([^;]*\);/,'const getRoom=()=>Promise.resolve(parent.__bus);');const i=c.lastIndexOf('}\n</script>');return c.slice(0,i)+'\nwindow.__T={ev:c=>eval(c),get scn(){return SCN},get S(){return S},get H(){return H},get M(){return M},get ui(){return ui},store,selRev,myPid,hNewSel,render,FX,SCN,TURN(v){TURN_MS=v}};window.addEventListener("error",e=>parent.WB.err.push(e.message+" "+e.lineno));const _w=console.warn;console.warn=(...a)=>{parent.WB.err.push(a.join(" "));_w(...a)};\n'+c.slice(i)};
WB.boot=(s,q)=>{const f=WB.f[s];history.replaceState(null,'','/weh-yuh-seh/test/next/?seat='+s+(q||''));const d=f.contentDocument;d.open();d.write(WB.html);d.close()};
WB.reload=async s=>{const pid=JSON.parse(localStorage.getItem(s+':cg-pid'));for(const r of Object.values(window.__bus.rooms))for(const p of [...r.peers.values()])if(p.presence.pid===pid)p.kill();
  const o=WB.f[s],n=document.createElement('iframe');n.width=o.width;n.height=o.height;o.replaceWith(n);WB.f[s]=n;WB.boot(s);await WB.SL(250)};
WB.t=s=>WB.f[s].contentWindow.__T;
WB.until=async(f,ms)=>{const t=Date.now();while(Date.now()-t<(ms||6000)){try{if(f())return true}catch(e){}await WB.SL(25)}return false};
WB.suite=async(sha,seats)=>{WB.err=[];WB.out=[];WB.big=0;const ok=(c,m)=>{WB.out.push((c?'ok ':'FAIL ')+m);return c};WB.wipe();await WB.load(sha);WB.html=WB.inst(WB.html);window.__bus=WB.bus();
  const L=seats||['a','b','c','d'],names=['Ann','Bea','Cy','Dee','Eve','Fay'];WB.open(L.map((s,i)=>({seat:s,w:330,h:700,store:WB.PS(names[i],{rounds:6,timer:false})})));await WB.SL(500);
  for(const s of L)WB.c(s,'[data-hs=many]');await WB.SL(100);WB.c('a','#host');await WB.until(()=>WB.t('a').M.st);const code=WB.t('a').H.code;
  for(const s of L.slice(1)){WB.set(s,'#jcode',code.toUpperCase());WB.c(s,'#join')}ok(await WB.until(()=>WB.t('a').H.players.length===L.length),'all '+L.length+' joined');
  ok(WB.q('a','.qr svg'),'host lobby shows the scan square');const seat=pid=>L.find(s=>WB.t(s).myPid===pid);
  await WB.until(()=>WB.q('a','#hstart:not(:disabled)'));WB.c('a','#hstart');const sync=async ph=>WB.until(()=>L.every(s=>WB.t(s).M&&WB.t(s).M.st&&WB.t(s).M.st.ph===ph&&(ph==='end'||WB.t(s).M.st.r===WB.t('a').H.round)),8000);
  const play=async(s,k)=>{await WB.until(()=>WB.q(s,'[data-mcard]'));const n=WB.t(s).M.st.n;for(let i=0;i<n;i++){WB.c(s,'[data-mcard="'+((k+i*2)%10)+'"]');await WB.SL(20)}WB.c(s,'#mplay')};
  for(let r=0;r<6;r++){ok(await sync('play'),'round '+(r+1)+' dealt to every phone');const H=()=>WB.t('a').H,sel=seat(H().sel),ot=L.filter(s=>s!==sel);ok(await WB.until(()=>!WB.q(sel,'#app .hand')),'  the Selecta has no hand to play');
    if(r===1){await play(ot[0],3);await WB.until(()=>H().subs.length===1);const g=ot.find(s=>s!=='a');await WB.reload(g);WB.c(g,'[data-hs=many]');WB.set(g,'#jcode',code);WB.c(g,'#join');ok(await WB.until(()=>WB.t(g).M&&WB.t(g).M.st&&WB.t(g).M.st.ph==='play'),'  player reload mid-round gets back in');ok(H().players.length===L.length,'  still the same seats, no double');ok(H().subs.length===1,'  the play already in is kept')}
    if(r===3){await play(ot[0],1);await WB.until(()=>H().subs.length===1);await WB.reload('a');WB.c('a','[data-hs=many]');await WB.SL(60);ok(WB.q('a','#resume'),'  host reload offers Resume');WB.c('a','#resume');ok(await WB.until(()=>WB.t('a').H&&WB.t('a').M&&WB.t('a').M.st&&H().round===3&&H().subs.length===1),'  host resumes the same round with the play kept')}
    for(const s of ot)if(!H().subs.some(x=>x.pid===WB.t(s).myPid)){await play(s,r+2);await WB.SL(60)}
    if(!ok(await sync('judge'),'  everyone in, all phones on the reveal')){WB.out.push(JSON.stringify([H().phase,H().subs.length]));break}
    const n=H().subs.length;ok(await WB.until(()=>L.every(s=>WB.f[s].contentDocument.querySelectorAll('.jcard.down').length===n&&WB.f[s].contentDocument.querySelectorAll('.jcard .jsent').length===0)),'  all '+n+' Replies face down everywhere, no words in the page');
    ok(!WB.q(sel,'[data-pickbtn]'),'  no Pick while cards are face down');
    for(let k=0;k<n;k++){await WB.until(()=>WB.q(sel,'[data-flipbtn]'));for(let t=0;t<40&&WB.t(sel).M.ui.fl.length<=k;t++){WB.c(sel,'[data-flipbtn]');await WB.SL(120)}
      ok(await WB.until(()=>L.every(s=>WB.f[s].contentDocument.querySelectorAll('.jcard .jsent').length===k+1)),'  card '+(k+1)+' turned on every phone');
      if(r===2&&k===0&&sel!=='a'){await WB.reload(sel);WB.c(sel,'[data-hs=many]');WB.set(sel,'#jcode',code);WB.c(sel,'#join');ok(await WB.until(()=>WB.t(sel).M&&WB.t(sel).M.ui&&WB.t(sel).M.ui.fl&&WB.t(sel).M.ui.fl.length===1),'  Selecta reload keeps the card that was turned');await WB.SL(200)}
      await WB.SL(720)}
    ok(await WB.until(()=>WB.q(sel,'[data-pickbtn]')),'  Pick appears once all are up');const was=H().players.map(p=>p.score);WB.c(sel,'[data-pickbtn]');ok(await sync('won'),'  every phone lands on the winner');await WB.SL(60);
    const now=H().players.map(p=>p.score);ok(now.reduce((a,b)=>a+b)-was.reduce((a,b)=>a+b)===1&&H().players.find(p=>p.pid===H().subs[H().order[H().win]].pid).score===was[H().players.findIndex(p=>p.pid===H().subs[H().order[H().win]].pid)]+1,'  exactly one point, to the writer of that Reply');
    if(r===0)ok(await WB.until(()=>L.every(s=>[...WB.f[s].contentDocument.querySelectorAll('.rail .pts')].map(x=>+x.textContent).join()===now.join())),'  the rail shows the new score on every phone');
    if(r===4){const g=L.find(s=>s!=='a'&&s!==seat(H().sel));WB.c('a','#hnext');await sync('play');WB.c(g,'#mleave');await WB.SL(60);const b=[...WB.f[g].contentDocument.querySelectorAll('[data-ls]')][0];b&&b.click();ok(await WB.until(()=>H().players.length===L.length-1),'  a player leaves mid-game, the table plays on');L.splice(L.indexOf(g),1);continue}
    WB.c('a','#hnext')}
  ok(await sync('end'),'final screen on every phone');await WB.SL(200);ok(L.every(s=>WB.q(s,'.pod')),'podium on every phone');ok(WB.t('a').H.log.length===6,'six rounds logged');
  WB.c('a','#hagain');ok(await WB.until(()=>L.every(s=>WB.t(s).M.st.ph==='play'&&WB.t(s).M.st.r===0&&WB.t(s).M.st.pl.every(p=>p[2]===0))),'rematch deals everyone back in at zero');
  const rs=WB.t('a').H.sel,o=WB.t('a').H.players.find(p=>p.pid!==rs).pid;WB.t('a').hNewSel(o);ok(await WB.until(()=>L.every(s=>WB.t(s).M.st.sel===o)),'handing the reading over reaches every phone');
  return [WB.out.filter(x=>x[0]==='F'),WB.out.length+' checks',WB.err.slice(0,8),'biggest message '+WB.big]};
'suite ready'
