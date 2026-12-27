/* The TV beside phones, on a relay in memory that behaves like the real one: a screen that joins as a TV is handed the TV feed only. Load after workbench.js and browser_table.js. */
WB.tvbus=()=>{const rooms={};let seq=0;WB.tvGot=[];return {rooms,join:async(name,o)=>{const tv=!!(o&&o.tv),R=rooms[name]||(rooms[name]={peers:new Map(),last:{}}),id='p'+(++seq),me={id,tv,presence:{},at:0,h:{},pe:[]};R.peers.set(id,me);
  const list=p=>[...R.peers.values()].filter(q=>!p.tv||q===p).map(q=>({peer:q.id,isMe:q===p,presence:JSON.parse(JSON.stringify(q.presence)),updatedAt:q.at}));
  const fire=(j,l)=>{for(const p of R.peers.values()){if(p.tv)continue;const s=list(p);p.pe.forEach(f=>setTimeout(()=>{if(R.peers.has(p.id))try{f({peers:s,joined:j,left:l,updated:[]})}catch(e){WB.err.push('peers '+e)}},8))}};
  const put=(p,e,t)=>{if(p.tv&&e!=='tv')return;if(p.tv)WB.tvGot.push(t);(p.h[e]||[]).forEach(f=>{try{f({data:JSON.parse(t)})}catch(x){WB.err.push(e+' '+x+(x.stack||'').slice(0,200))}})};
  me.kill=()=>{R.peers.delete(id);fire([],[id])};
  return {name,on:(e,f)=>{(me.h[e]=me.h[e]||[]).push(f);if(R.last[e]&&(!tv||e==='tv'))setTimeout(()=>put(me,e,R.last[e]),5)},onPeers:f=>{me.pe.push(f);setTimeout(()=>f({peers:list(me),joined:[],left:[],updated:[]}),0)},onConnection:f=>f(true),
    emit:async(e,d)=>{const t=JSON.stringify(d);WB.big=Math.max(WB.big||0,t.length);if(e==='st'||e==='tv')R.last[e]=t;for(const p of R.peers.values())if(p!==me)setTimeout(()=>{if(R.peers.has(p.id))put(p,e,t)},15)},
    presence:async o=>{for(const k in o){if(o[k]===null)delete me.presence[k];else me.presence[k]=JSON.parse(JSON.stringify(o[k]))}me.at=++seq;fire('pid' in o||'tv' in o?[id]:[],[])},
    peers:()=>list(me),leave:async()=>{me.kill()}}}}};
WB.tvopen=async(sha,o)=>{o=o||{};WB.err=[];WB.out=[];WB.big=0;WB.wipe();sessionStorage.clear();if(sha!=='keep'){WB.raw=await (await fetch(RAW+'editor.html')).text();WB.sha=sha}WB.html=WB.inst(WB.raw);window.__bus=WB.tvbus();
  const n=o.names||['Ann','Bea','Cy'],L=['a','b','c','d','e','f','g','h','i','j'].slice(0,n.length);const S=L.map((s,i)=>({seat:s,w:o.pw||330,h:o.ph||700,store:WB.PS(n[i],{rounds:o.rounds||4,timer:!!o.timer})}));
  S.unshift({seat:'t',w:o.tw||1280,h:o.th||720,store:{'wys-mute':true}});if(o.two)S.push({seat:'u',w:480,h:270,store:{'wys-mute':true}});WB.open(S);await WB.SL(700);
  for(const s of L)WB.c(s,'[data-hs=many]');await WB.SL(100);WB.c('a','#host');await WB.until(()=>WB.t('a').M.st);WB.code=WB.t('a').H.code;WB.L=L;return WB.code};
WB.tvjoin=async s=>{if(!WB.q(s,'#jtv'))WB.c(s,'[data-hs=many]');await WB.SL(60);WB.set(s,'#jcode',WB.code);WB.c(s,'#jtv');return WB.until(()=>WB.t(s).M&&WB.t(s).M.role==='tv')};
WB.scan=async s=>{WB.t(s).ev("nearSet('"+WB.code+"',true)");WB.set(s,'#jcode',WB.code);WB.c(s,'#join')};
WB.type=async s=>{WB.set(s,'#jcode',WB.code);WB.c(s,'#join')};
WB.seat=pid=>WB.L.find(s=>WB.t(s).myPid===pid);
WB.throwIn=async(s,k)=>{await WB.until(()=>WB.q(s,'[data-mcard]'));const n=WB.t(s).M.st.n;for(let i=0;i<n;i++){WB.c(s,'[data-mcard="'+((k+i*2)%8)+'"]');await WB.SL(25)}WB.c(s,'#mplay')};
/* what the TV was sent, message by message: no hands, no face-down words, no name on a Reply before the pick */
WB.tvleaks=()=>{const bad=[];for(const t of WB.tvGot){const d=JSON.parse(t);if(d.off)continue;for(const k of ['h','jo','rj','ta','call','re'])if(k in d&&!(k==='h'&&!d[k]))bad.push(k+' in '+d.ph);
  if(d.ph==='judge'){d.sb.forEach((s,k)=>{if(!d.rv.fl.includes(k)&&(s.c.length||s.o))bad.push('face-down words '+k)});if(d.lx.length)bad.push('landing order in judge');const order=d.pl.map(p=>p[0]).filter(p=>d.in.includes(p));if(order.join()!==d.in.join())bad.push('order of play in judge')}
  if(d.ph==='play'&&d.sb.length)bad.push('Replies in play');if(d.ph!=='won'&&(d.au||d.wp))bad.push('names before the pick')}return [...new Set(bad)]};
WB.tvsuite=async(sha,o)=>{o=Object.assign({two:1,rounds:4},o||{});const ok=(c,m)=>{WB.out.push((c?'ok ':'FAIL ')+m);return c},T=s=>WB.t(s),st=s=>T(s).M&&T(s).M.st;await WB.tvopen(sha,o);const H=()=>T('a').H;
  ok(H().tv===undefined&&!('tv' in JSON.parse(Object.values(window.__bus.rooms)[0].last.st)),'the TV switch starts off, nothing about it is sent');
  await WB.type('c');ok(await WB.until(()=>H().players.length===2),'a phone joins by typed code');ok(!!WB.q('a','.tvrow [data-tvtog]'),'the host sees the TV switch in the lobby');
  ok(await WB.tvjoin('t'),'a screen joins as a TV');await WB.SL(200);ok(!st('t'),'with the switch off the TV waits');ok(H().players.length===2,'the TV is not a player');
  WB.c('a','.tvrow [data-tvtog]');ok(await WB.until(()=>st('t')&&st('t').ph==='lobby'),'switch on: the TV shows the lobby');ok(await WB.until(()=>st('c').tv===1),'phones know a TV is there');
  ok(!!WB.q('t','.qr svg'),'the TV shows the square to scan');await WB.scan('b');ok(await WB.until(()=>H().players.length===3&&st('b')),'a phone joins by the square on the TV');
  const near=s=>T(s).ev('honly()');ok(near('a')&&near('b')&&!near('c'),'host and scanned phone go hand only, typed code keeps the table');
  await WB.tvjoin('u');ok(await WB.until(()=>st('u')&&st('c').tv===2),'a second TV watches the same room');
  await WB.until(()=>WB.q('a','#hstart:not(:disabled)'));WB.c('a','#hstart');const all=['a','b','c','t','u'],sync=ph=>WB.until(()=>all.filter(s=>WB.f[s]&&!WB.off[s]).every(s=>st(s)&&st(s).ph===ph&&(ph==='end'||st(s).r===H().round)),9000);WB.off={};
  for(let r=0;r<o.rounds;r++){ok(await sync('play'),'round '+(r+1)+' on every phone and both TVs');const sel=WB.seat(H().sel),ot=WB.L.filter(s=>s!==sel);
    ok(!!WB.q('t','.card.hero')&&WB.f.t.contentDocument.querySelectorAll('#app .rail .seatc').length===3&&!WB.q('t','#app .hand,#app [data-mcard],#app .bar button'),'  TV: the Chat, three faces, no hand and nothing to press');
    const nr=ot.find(near),fu=ot.find(s=>!near(s));if(nr){const tb=WB.q(nr,'.handstage>.table');ok(tb&&!tb.offsetWidth&&WB.q(nr,'.hand').offsetWidth>0,'  hand-only phone: just the hand')}if(fu)ok(WB.q(fu,'.handstage>.table').offsetWidth>0,'  full phone: table and hand');
    if(r===0)ok(T('b').ev('fx()')===null&&T('b').ev('musicPhase()')===null&&T('t').ev('musicPhase()')==='play','  the hand-only phone is quiet, the TV carries the music');
    await WB.throwIn(ot[0],1);ok(await WB.until(()=>st('t').in.length===1&&WB.f.t.contentDocument.querySelectorAll('.pile .pcard').length===1),'  a thrown card lands on the TV');
    if(r===1){/* pull the TV mid-round */const before=JSON.stringify([H().round,H().hands,H().subs.map(s=>s.pid)]);for(const R of Object.values(window.__bus.rooms))for(const p of [...R.peers.values()])if(p.tv)p.kill();WB.off={t:1,u:1};
      ok(await WB.until(()=>st('b').tv===0,9000),'  TVs pulled: phones notice');await WB.SL(80);ok(!near('a')&&!near('b'),'  every phone has its table back');ok(JSON.stringify([H().round,H().hands,H().subs.map(s=>s.pid)])===before,'  same round, same hands, the thrown card still in');
      await WB.throwIn(ot[1],2);ok(await WB.until(()=>H().phase==='judge'),'  the round goes on with no TV');await WB.reload('t');WB.f.t.width=o.tw||1280;ok(await WB.until(()=>st('t')&&st('t').ph==='judge',7000),'  the TV comes back mid-round by itself');delete WB.off.t;ok(await WB.until(()=>near('b')),'  hand-only phones go back to the hand')}
    else await WB.throwIn(ot[1],2);
    if(!ok(await sync('judge'),'  the reveal on all screens'))break;const n=H().subs.length,td=()=>WB.f.t.contentDocument;ok(await WB.until(()=>td().querySelectorAll('.jcard.down').length===n&&!td().querySelector('.jsent')),'  TV: all face down');
    if(!near(sel))ok(!!WB.q(sel,'.jcard'),'  the Selecta has the Replies on the phone');
    for(let k=0;k<n;k++){for(let t=0;t<50&&T(sel).M.ui.fl.length<=k;t++){WB.c(sel,'[data-flipbtn]');await WB.SL(110)}ok(await WB.until(()=>td().querySelectorAll('.jcard .jsent').length===k+1),'  Reply '+(k+1)+' turns on the TV');await WB.SL(640)}
    if(r===2){WB.c('a','[data-tvmenu]');await WB.SL(40);WB.c('a','.tvpop [data-tvtog]');ok(await WB.until(()=>!st('t')&&st('b').tv==null),'  host turns the TV off mid-round: the TV waits, phones go back');ok(!near('b')&&!!WB.q(sel,'[data-pickbtn]'),'  the game carries on');WB.c('a','[data-tvmenu]');await WB.SL(40);if(!WB.q('a','.tvpop:not([hidden])'))WB.c('a','[data-tvmenu]');WB.c('a','.tvpop [data-tvtog]');ok(await WB.until(()=>st('t')&&st('t').ph==='judge'&&near('b')),'  back on, mid-round')}
    await WB.until(()=>WB.q(sel,'[data-pickbtn]'));WB.c(sel,'[data-pickbtn]');ok(await sync('won'),'  the winner on all screens');await WB.SL(80);ok(td().querySelector('[data-stamp]').textContent===H().players.find(p=>p.pid===H().subs[H().order[H().win]].pid).name,'  TV: the right name');
    if(r===0){/* the reel finishes its slide first, about a third of a second */await WB.until(()=>WB.q('c','#app [data-wincard]'));WB.c('c','[data-near]');await WB.SL(60);ok(near('c')&&!!WB.q('c','.stage.honly'),'  the icon folds a full phone down to the hand');WB.c('c','[data-near]');await WB.SL(60);ok(!near('c')&&!!WB.q('c','[data-wincard]'),'  and back')}
    WB.c('a','#hnext')}
  ok(await sync('end'),'final screen everywhere');ok(!!WB.q('t','.pod'),'TV: the podium');WB.c('a','#hagain');ok(await WB.until(()=>st('t').ph==='play'&&st('t').r===0),'rematch starts on the TV by itself');
  const lk=WB.tvleaks();ok(!lk.length,'nothing secret in '+WB.tvGot.length+' messages to the TV '+lk.join(', '));ok(H().players.length===3,'still three players');
  return [WB.out.filter(x=>x[0]==='F'),WB.out.length+' checks',WB.err.slice(0,8),'biggest message '+WB.big]};'tv ready'
