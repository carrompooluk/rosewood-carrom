// The game itself: menus, matches, online rooms, rewards and drawing each frame.
import*as E from'./engine.js';
import{MODES,WHO,ARENA,STR,RAR,NEED,COST,PUCK,BOARDS,BOTS,AV,WEEK,WHEEL,BADGES,TRAILS,TIER,SEASON,TAGS}from'./data.js';
import{avatar,cache,puckImg,strImg,FR,MG,TOT,boardImg,backdrop as paintCloth,arenaArt}from'./art.js';
import{S,save,onSave,saveMatch,readMatch,backup,restore}from'./store.js';
import{newLog,logShot,cell,eloGain,league,LEAGUES,pct,pick as pickHist,totals}from'./stats.js';
import{slim,applySlim,cleanStart,cleanCard,cleanShot,cleanResult,cleanCode,newCode,PHRASES}from'./proto.js';
import{hostRoom,joinRoom,findMatch,why}from'./net.js';
import{statsHtml,statsPaint,F}from'./statsview.js';
import{PUZ}from'./puzzles.js';
import{TURN_SECONDS,REJOIN_SECONDS,ONLINE_PRIZE,VERSION}from'./config.js';
const{B,C,R,SR,PR,BY,X0,X1,DT,POCK,disc,rad,toW,fromW,dirW,step,newMatch,resolve,passTurn,points,clearAt,nearestFree,think,vmax,putBack,winChance}=E;

const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const fmt=n=>Math.round(n).toLocaleString('en-GB'),rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),one=a=>a[rnd(0,a.length-1)];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,r4=v=>Math.round(v*1e4)/1e4;

/* ---------- Progress ---------- */
const day=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
const week=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);const k=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();if(S.week.k!==k)S.week={k,pots:0,wins:0,queens:0,got:[]};return S.week};
const need=l=>150+l*90,sdef=id=>STR.find(s=>s.id===id)||STR[0],slv=id=>S.own[id]?.l||0;
const stats=id=>{const s=sdef(id),l=slv(id);return{f:s.f+l*.6,a:s.a+l*.6,t:s.t+l*.6}};
const month=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)};
function season(){const k=month();if(S.season.k!==k)S.season={k,xp:0,got:0};return S.season}
const tierOf=()=>Math.min(SEASON.length,Math.floor(season().xp/TIER));
function addXp(n){season().xp+=n;S.xp+=n;let up=0;while(S.xp>=need(S.lvl)){S.xp-=need(S.lvl);S.lvl++;S.coins+=200;up++}return up}
function giveCard(r){const s=one(STR.filter(s=>s.r===r)),n=r>1?1:rnd(1,3),o=S.own[s.id];if(o){o.c+=n;return{s,n,fresh:false}}S.own[s.id]={l:0,c:n-1};return{s,n,fresh:true}}
const roll=b=>{const x=Math.random()*100;return x<3+b*3?3:x<14+b*6?2:x<45+b*8?1:0};
function badges(){const got=BADGES.filter(b=>!S.badges.includes(b[0])&&b[3](S));for(const b of got){S.badges.push(b[0]);S.coins+=200}return got}
const card=()=>{const t=totals(S.hist);return{name:S.name||'You',av:S.av,st:S.st,tr:S.trail,rt:S.rt,pl:S.stat.played,w:S.stat.won,acc:pct(t.hit,t.sh),best:t.best}};

/* ---------- Sound ---------- */
let AC=null,last=0;
function tone(f,d,v,type='sine',at=0,to=f){if(!AC||S.mute||!S.vol)return;v*=S.vol/80;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}
function snd(k,v=1){if(!AC||S.mute)return;const n=AC.currentTime;
 if(k==='hit'){if(n-last<.012)return;last=n;const a=Math.min(.3,v/5000+.02);tone(2300+Math.random()*500,.045,a,'triangle');tone(950,.03,a*.8,'square')}
 else if(k==='wall')tone(210,.09,Math.min(.35,v/4500),'triangle',0,120);
 else if(k==='pot'){tone(320,.16,.3,'triangle',0,95);tone(140,.22,.25,'sine',.07,70)}
 else if(k==='good')[660,880].forEach((f,i)=>tone(f,.16,.12,'triangle',i*.08));
 else if(k==='bad')tone(240,.35,.14,'sawtooth',0,110);
 else if(k==='win')[523,659,784,1047,1319].forEach((f,i)=>tone(f,.3,.14,'triangle',i*.11));
 else if(k==='turn')tone(740,.12,.12,'triangle');
 else if(k==='tick')tone(1200,.03,.08,'square')}
addEventListener('pointerdown',()=>{if(!AC)try{AC=new AudioContext()}catch{}AC?.resume?.()},true);

/* ---------- Match state ---------- */
let G=null,tab='play',view=0,vt=0,gen=null,plan=null,pt=0,acc=0,fx=[],falls=[],timer=0,tmax=0,wait=0,hist=[],px=0,lastT=performance.now(),me=-1,RP=null,shot=null,lastShot=null,hintGen=null,t0=0,RA=null,aimAt=0,streak=[],rings=[],shake=0,pulses=[];
let N=null; // online room, or null
const H={x:C,a:0,p:0,drag:null,charge:false,mark:0};
const inMatch=()=>!!G&&G.kind!=='demo',net=()=>G?.kind==='net',scored=()=>me>=0&&['bot','team','cup','net'].includes(G.kind);
const cur=()=>G.seats[G.cur],seatOff=i=>!!N?.players.find(p=>p.i===i)?.gone;
const mine=i=>G.seats[i].ai!=null?(!net()||N?.host):(!net()||i===me); // does this computer run seat i?
const human=()=>G&&G.phase==='aim'&&cur().ai==null&&mine(G.cur)&&!wait&&!RP&&!$('dlg').open&&!N?.hostGone;
const forceOf=(s,i)=>net()||G.kind==='trick'?5:i===me?stats(s.st).f:Math.min(9,s.sf||5);
const teamOf=()=>me>=0?G.seats[me].team:0,cloth=()=>paintCloth(inMatch()?G.arena:S.menu.arena);
function localBodies(){const s=cur().seat;return G.bodies.map(b=>{const[x,y]=fromW(s,b.x,b.y);return{k:b.k,x,y}})}
const col=c=>c==='w'?'light':'dark';

function demo(){me=-1;RP=null;G=newMatch({mode:'free',kind:'demo',arena:S.menu.arena,logs:[newLog(),newLog()],seats:[{seat:0,team:0,ai:2,st:'marigold',sf:5},{seat:2,team:1,ai:2,st:'kingfisher',sf:5}]});view=vt=0;beginTurn();ui()}
const meSeat=()=>({seat:0,team:0,ai:null,name:S.name||'You',av:S.av,st:S.st,tr:S.trail});
function begin(){ // common to every new match
 for(const i in said)delete said[i];
 G.logs=G.seats.map(newLog);G.wp=[winChance(G,0)];streak=[];G.shots=0;t0=Date.now();G.t0=t0;hist=[];RP=null;lastShot=null;tab='play';N&&(N.q=[]);
 vt=net()?G.seats[me].seat*Math.PI/2:cur().ai==null?cur().seat*Math.PI/2:0;view=vt;ui();cloth();beginTurn()}
function start(kind,mode,arena,o={}){
 const A=ARENA[arena],bots=[...BOTS].sort(()=>Math.random()-.5);me=0;
 const bot=(seat,team,ai,who)=>{const b=who?[who.n,who.av]:bots.pop(),f=one(STR.filter(s=>s.r<=Math.min(3,ai+1)));return{seat,team,ai,name:b[0],av:b[1],st:f.id,sf:f.f+ai*.5,tr:ai>1?one(TRAILS).id:'none'}};
 let seats;const g={mode,kind,arena,...o};
 if(kind==='bot')seats=[meSeat(),bot(2,1,A.ai)];
 else if(kind==='cup')seats=[meSeat(),bot(2,1,o.foe.ai,o.foe)];
 else if(kind==='team')seats=[meSeat(),bot(1,1,A.ai),bot(2,0,Math.max(1,A.ai)),bot(3,1,A.ai)];
 else if(kind==='local'){me=-1;seats=S.names.slice(0,S.menu.n).map((n,i)=>({seat:S.menu.n===2?i*2:i,team:i%2,ai:null,name:n.trim()||'Player '+(i+1),av:i?i*2:S.av,st:['ivory','kingfisher','marigold','pomegranate'][i],sf:5}))}
 else seats=[meSeat()];
 if(kind==='bot'||kind==='team'){g.fee=S.coins>=A.fee?A.fee:0;g.pro=S.pro;g.prize=Math.round(A.fee*(S.pro?2.5:2));S.coins-=g.fee;save()}
 G=newMatch({...g,seats});
 if(kind==='rush'){G.mode='free';Object.assign(G,{left:90,score:0,chain:1,top:1,potted:0,run:false,first:false})}
 if(kind==='practice')G.mode='free';
 if(kind==='gold'){G.bodies=[disc('g',C+rnd(-150,150),rnd(210,330))];G.first=false}
 else if(kind==='trick'){const z=PUZ[o.puz];G.mode='pool';G.first=false;G.par=z.par;G.used=0;G.bodies=z.b.map(b=>disc(...b))}
 else if(kind!=='practice'&&kind!=='rush'){G.cur=rnd(0,seats.length-1);const t=seats[G.cur].team;G.teams[t].col='w';G.teams[1-t].col='b'}
 begin();
 if(kind==='gold')toast('One shot. Pot the gold puck for 1,000 coins',2600);
 else if(kind==='trick')toast('Pot every light puck. Leave the dark ones',2000);
 else if(kind==='rush')toast('The clock starts with your first shot',2200);
 else if(kind!=='practice')breakToast()}
const breakToast=()=>toast(G.mode==='free'?`${cur().name} to break`:`${cur().name} to break, playing ${col(G.teams[cur().team].col)}`,1900);
function beginTurn(){
 G.phase='aim';G.pots=[];G.foul=false;plan=gen=hintGen=shot=RA=null;pt=0;wait=0;Object.assign(H,{p:0,a:0,drag:null,charge:false,mark:0});
 const s=cur(),run=mine(G.cur);
 if(G.kind==='local'||(G.kind==='demo'))if(s.ai==null)vt=s.seat*Math.PI/2;
 if(s.ai==null){H.x=run?nearestFree(localBodies(),G.kind==='rush'?H.x:C):C;$('slide').value=H.x;tmax=net()?TURN_SECONDS:['bot','team','cup'].includes(G.kind)?16+stats(s.st).t*2:0;timer=tmax;if(run&&net())snd('turn')}
 else{if(run)gen=think(G,forceOf(s,G.cur));tmax=0;timer=0;H.x=C}
 H.t=performance.now();
 if(net()){N.snap=slim(G)}else if(['bot','team','local','cup'].includes(G.kind))saveMatch({G,me,v:2});
 hud()}

/* A shot, from you, the computer or a player far away */
function fire(x,a,p,remote){
 x=r4(x);a=r4(a);p=r4(p);const s=cur(),v=Math.max(.06,p)*vmax(forceOf(s,G.cur));
 if(net()&&!remote)out({t:'shot',i:G.cur,n:G.n,x,a,p});
 if(G.kind==='practice'||G.kind==='trick'){hist.push(JSON.stringify({b:G.bodies,g:G.teams[0].got}));if(hist.length>30)hist.shift()}
 for(const b of G.bodies){b.ox=b.x;b.oy=b.y;b.wl=0}
 shot={x,a,p,ms:performance.now()-H.t,brk:G.first,pots:[],tags:[]};streak=[];if(G.kind==='rush')G.run=true;
 lastShot={tr:s.tr,b:G.bodies.map(b=>[b.k,b.x,b.y]),x,a,v,st:s.st,seat:s.seat};
 const[wx,wy]=toW(s.seat,x,BY),[dx,dy]=dirW(s.seat,Math.sin(a),-Math.cos(a));
 G.bodies.unshift({k:'s',x:wx,y:wy,vx:dx*v,vy:dy*v});G.phase='roll';acc=0;plan=hintGen=null;Object.assign(H,{p:0,drag:null,charge:false,mark:0});
 if(G.kind!=='demo')snd('hit',p*4500);hud()}
function effect(b,p,st){falls.push({b,p,t:0,st});if(G.kind!=='demo')snd('pot');pulses.push({p,t:0,c:b.k==='s'?'#ff5a3a':b.k==='q'?'#ff7a60':'#ffffff'});
 if(!calm&&S.fx&&b.k!=='s')for(let i=0;i<14;i++)fx.push({x:p[0],y:p[1],a:Math.atan2(C-p[1],C-p[0])+(Math.random()-.5)*1.9,v:90+Math.random()*260,t:0,c:one(['#ffffff','#ffd9a0','#ff8a70'])})}
function impact(v,a,b){if(calm||!S.fx||v<700)return;rings.push({x:(a.x+b.x)/2,y:(a.y+b.y)/2,t:0,s:Math.min(1,v/2600)});if(v>1700&&G.kind!=='demo')shake=Math.min(1,v/3200)}
const tag=t=>{if(shot&&!shot.tags.includes(t))shot.tags.push(t)};
function onEv(t,b,p,q){
 if(t==='hit'){if(G.kind!=='demo')snd(t,b);if(p.k==='s'||q.k==='s')shot.met=true;impact(b,p,q);return}
 if(t==='wall'){if(G.kind!=='demo')snd(t,b);p.wl=(p.wl||0)+1;if(p.k==='s'&&!shot.met)shot.rail=true;return}
 if(b.k==='s')G.foul=true;else{G.pots.push(b.k);const s=cur(),T=G.teams[s.team];
  if(b.ox!=null&&(G.mode==='free'||b.k===T.col||b.k==='q')){const[u,z]=fromW(s.seat,b.ox,b.oy),[m,w]=fromW(s.seat,...p);shot.pots.push({c:cell(u,z),p:w<C?(m<C?0:1):(m<C?3:2)});
   if(shot.brk)tag('brk');else{if(b.wl)tag('bank');if(shot.rail)tag('rail');if(Math.hypot(b.ox-p[0],b.oy-p[1])>470)tag('long')}
   if(shot.pots.length===2)tag('two');if(shot.pots.length===3){shot.tags=shot.tags.filter(x=>x!=='two');tag('three')}}}
 effect(b,p,cur().st)}
function settle(){
 G.bodies=G.bodies.filter(b=>b.k!=='s');
 if(G.kind==='gold')return goldEnd();
 if(!mine(G.cur)){G.phase='sync';return} // the shooter's computer has the final say
 const i=G.cur,foul=G.foul,q=resolve(G);G.over=q.win;finishShot(i,{...q,foul})}
function finishShot(i,q){
 G.n++;if(q.win<0&&!q.again)passTurn(G);
 for(const b of G.bodies){b.x=Math.round(b.x*1000)/1000;b.y=Math.round(b.y*1000)/1000}
 if(net())out({t:'end',i,n:G.n-1,s:slim(G),r:{msg:q.msg,own:q.own,queen:q.queen,win:q.win,again:q.again,foul:!!q.foul,pass:!!q.pass}});
 after(i,q)}
function after(i,q){ // everything every player sees once a shot is over
 const s=G.seats[i],you=i===me;
 if(G.logs?.[i])logShot(G.logs[i],q,you&&!q.pass?shot:null);
 if(!q.pass)G.shots=(G.shots||0)+1;
 if(G.wp){G.wp.push(winChance(G,0));if(G.wp.length>300)G.wp.shift()}
 if(!q.pass&&!q.foul&&q.own&&shot?.tags.length&&G.kind!=='demo'){const o=['three','bank','rail','two','long','brk'].filter(t=>shot.tags.includes(t));callout(o.map(t=>TAGS[t][0]).slice(0,2).join(' + '),you||me<0?TAGS[o[0]][1]:s.name);if(you&&scored())S.stat.style+=o.length}
 if(you&&scored()){S.stat.pots+=q.own;const w=week();if(!net())w.pots+=q.own;if(q.queen){S.stat.queens++;if(!net())w.queens++}save()}
 if(G.kind!=='demo'){
  if(q.pass){toast(you?'Out of time':s.name+' ran out of time');snd('bad')}
  else if(q.msg){toast(you||me<0?q.msg:q.msg.replace(/\byours\b/,'their own').replace(/\byour\b/g,'their'));snd(q.foul?'bad':'good')}
  if(s.ai!=null&&Math.random()<.5){if(q.own>1)say(i,one(['Two for one!','Did you see that?']));else if(q.foul)say(i,one(['Ah, no!','My finger slipped']))}
  else if(you&&q.own>1){const b=G.seats.findIndex(x=>x.ai!=null);if(b>0)say(b,one(['Lovely shot','Okay, that was good']))}}
 if(G.over>=0){G.phase='over';wait=G.kind==='demo'?1:1.2}else{G.phase='wait';wait=G.kind==='rush'?.05:q.msg||q.pass?.8:.25}
 hud()}
function outOfTime(){finishShot(G.cur,{msg:'',own:0,queen:false,win:-1,again:false,pass:true})}

/* ---------- End of a match ---------- */
const names=t=>G.seats.filter(s=>s.team===t).map(s=>s.name).join(' and ');
function report(){ // side by side numbers for every player
 const L=G.logs,row=(n,f)=>`<tr><td>${n}</td>${L.map(l=>`<td>${f(l)}</td>`).join('')}</tr>`;
 return`<div class="scroll"><table class="cmp"><thead><tr><th></th>${G.seats.map(s=>`<th>${esc(s.name)}</th>`).join('')}</tr></thead><tbody>${row('Pucks potted',l=>l.pot)}${row('Shots',l=>l.sh)}${row('Accuracy',l=>pct(l.hit,l.sh)+'%')}${row('Best visit',l=>l.best)}${row('Fouls',l=>l.foul)}</tbody></table></div>`}
function flow(){ // how the match swung, shot by shot
 const t=teamOf(),v=(G.wp||[]).map(p=>t?1-p:p);if(v.length<4)return'';const W=540,H=96,x=i=>i*W/(v.length-1),y=p=>H-p*H,l=v.map((p,i)=>x(i).toFixed(1)+' '+y(p).toFixed(1)).join('L');
 return`<div><div class="row"><h3>How it swung</h3><span class="mini">Your win chance after each shot</span></div><svg viewBox="0 -4 ${W} ${H+8}" role="img" aria-label="Win chance from ${pct(v[0],1)}% to ${pct(v.at(-1),1)}%" style="width:100%;margin-top:8px"><path d="M0 ${H}L${l}L${W} ${H}z" fill="#e8563c" opacity=".16"/><path d="M0 ${H/2}H${W}" stroke="#ffffff33"/><path d="M${l}" fill="none" stroke="#e8563c" stroke-width="2.500" stroke-linejoin="round"/>${v.map((p,i)=>`<rect x="${x(i)-W/v.length/2}" y="0" width="${W/v.length}" height="${H}" fill="transparent" data-tip="${i?`After shot ${i}`:'Start'}: ${pct(p,1)}%"/>`).join('')}</svg></div>`}
function rushEnd(){
 G.phase='done';const best=G.score>S.stat.rush;if(best)S.stat.rush=G.score;const coins=Math.round(G.score/5),xp=Math.round(G.score/8);S.coins+=coins;addXp(xp);const nb=badges();save();snd('win');hud();
 dialog(`<h2>${best&&G.score?'New best!':'Time!'}</h2>${loot([big(fmt(G.score),'points'),big(G.potted,'pucks potted'),big('x'+G.top,'best chain')])}${badgeLine(nb)}<p>You earn ${fmt(coins)} coins and ${xp} experience. Your best is ${fmt(S.stat.rush)}.</p><button class="go" data-do="rush">Go again</button><button class="alt" data-do="home">Back to menu</button>`)}
function record(won,early){ // add this match to your history
 const t=teamOf(),L=G.logs[me],foes=G.seats.filter(s=>s.team!==t),f=foes.find(s=>s.ai==null)||foes[0],k=net()?(G.quick?'quick':'room'):G.kind,sc=x=>G.mode==='free'?points(G.teams[x]):G.teams[x].got.length;
 if(k==='quick'){S.rt=Math.max(100,S.rt+(G.gain=eloGain(S.rt,f.rt||1000,won,S.rg)));S.rg++}
 S.hist.push({d:Date.now(),k,m:G.mode,a:G.arena,o:foes.length>1?f.name+' and '+foes.find(s=>s!==f).name:f.name,av:f.av,or:f.rt||0,w:won?1:0,s:[sc(t),sc(1-t)],t:Math.min(7200,Math.round((Date.now()-(G.t0||Date.now()))/1000)),rt:k==='quick'?S.rt:0,x:early?1:0,L:{sh:L.sh,hit:L.hit,pot:L.pot,foul:L.foul,best:L.best,q:L.q,bs:L.bs,bp:L.bp,ms:Math.round(L.ms),sty:L.sty,pk:L.pk,pos:L.pos,pow:L.pow,from:L.from}});
 if(S.hist.length>400)S.hist.shift();
 const st=S.stat;st.played++;if(won){st.won++;st.run++;st.best=Math.max(st.best,st.run);if(net())st.onw++;else week().wins++}else st.run=0}
const loot=a=>`<div class="loot">${a.map((h,i)=>`<div style="animation-delay:${i*.2}s">${h}</div>`).join('')}</div>`,big=(n,l)=>`<div class="big num">${n}</div>${l}`;
const badgeLine=b=>b.length?`<p>New badge${b.length>1?'s':''}: <b>${b.map(x=>x[1]).join(', ')}</b> (+${b.length*200} coins)</p>`:'';
function finish(whyText){
 if(G.kind==='demo')return demo();
 saveMatch(null);const w=G.over,wn=names(w),many=wn.includes(' and ');G.phase='done';
 const again=`<button class="alt" data-do="lastreplay">Watch the last shot</button>`;
 if(G.kind==='trick')return trickEnd(w===0);
 if(G.kind==='local'){snd('win');return dialog(`<h2>${esc(wn)} ${many?'win':'wins'}!</h2>${report()}<button class="go" data-do="again">Play again</button>${lastShot?again:''}<button class="alt" data-do="home">Back to menu</button>`,1)}
 const won=w===teamOf();record(won,!!whyText);const sty=G.logs[me].sty,xp=(won?100:40)+G.logs[me].pot*4+sty*10;let coins=0;
 if(net()){S.live=null;coins=won?(G.quick?ONLINE_PRIZE:50):0}else if(won)coins=G.prize||0;
 S.coins+=coins;const up=addXp(xp);let cup='';
 if(G.kind==='cup')cup=cupResult(won);
 const nb=badges();save();snd(won?'win':'bad');
 const items=[];if(coins)items.push(`<span class="coin"></span>${big('+'+fmt(coins),'coins')}`);if(G.gain!=null)items.push(big((G.gain>0?'+':'')+G.gain,`rating, now ${S.rt}`));items.push(big('+'+xp,sty?`experience, ${sty} style shot${sty>1?'s':''}`:'experience'));if(up)items.push(big('Level '+S.lvl,`+${up*200} coins`));
 const chest=won&&(G.quick||G.kind==='bot'||G.kind==='team');
 dialog(`<h2>${won?'You win!':esc(wn)+(many?' win':' wins')+' this one'}</h2>${whyText?`<p>${esc(whyText)}</p>`:''}${cup}${loot(items)}${badgeLine(nb)}${flow()}${report()}
 ${chest?'<button class="go" data-do="chest">Open victory chest</button>':''}${net()?(whyText?'':`<button class="${chest?'alt':'go'}" id="rematch" data-do="rematch">Rematch</button>`):G.kind==='cup'?'<button class="go" data-do="tocup">Back to the cup</button>':chest?'':'<button class="go" data-do="again">Rematch</button>'}${lastShot&&!whyText?again:''}<button class="alt" data-do="home">${net()?'Leave room':'Back to menu'}</button>`,1);if(net())again2()}
function goldEnd(){
 const g=G.bodies.find(b=>b.k==='g');let m=1e4;if(g)for(const p of POCK)m=Math.min(m,Math.hypot(g.x-p[0],g.y-p[1]));
 const won=!g&&!G.foul?1000:!g?300:m<130?300:m<240?150:75;S.coins+=won;S.day.gold=day();if(won===1000)S.stat.gold++;const nb=badges();save();snd(won>=300?'win':'good');G.phase='done';hud();
 dialog(`<h2>${won===1000?'Gold!':'Golden shot over'}</h2>${loot([`<span class="coin"></span>${big('+'+fmt(won),'coins')}`])}${badgeLine(nb)}<p>Your next golden shot arrives tomorrow.</p><button class="go" data-do="goto" data-a="rewards">Collect</button>`)}
const starHtml=n=>`<span class="stars" role="img" aria-label="${n} of 3 stars">${[1,2,3].map(i=>i<=n?'★':'<s>★</s>').join('')}</span>`;
function trickEnd(ok){
 const i=G.puz,n=ok?Math.max(1,3-Math.max(0,G.used-G.par)):0,old=S.trick[i]||0,pay=Math.max(0,n-old)*40;if(n>old)S.trick[i]=n;S.coins+=pay;const nb=badges();save();snd(ok?'win':'bad');
 dialog(`<h2>${ok?'Solved!':G.teams[0].got.includes('b')?'A dark puck went in':'Out of shots'}</h2>${ok?`<p style="font-size:30px;line-height:1">${starHtml(n)}</p><p>${G.used} shot${G.used>1?'s':''}. Three stars needs ${G.par}.${pay?` You earn ${pay} coins.`:''}</p>`:`<p>${esc(PUZ[i].n)} can be done in ${G.par} shot${G.par>1?'s':''}.</p>`}${badgeLine(nb)}
 ${ok&&PUZ[i+1]?`<button class="go" data-do="trick" data-a="${i+1}">Next trick shot</button>`:''}<button class="${ok&&PUZ[i+1]?'alt':'go'}" data-do="trick" data-a="${i}">Try again</button><button class="alt" data-do="goto" data-a="challenges">All trick shots</button>`)}

/* ---------- Cups: eight players, three rounds ---------- */
const cupFee=a=>ARENA[a].fee*2,cupPrize=a=>ARENA[a].fee*12;
function newCup(a){if(S.coins<cupFee(a)||S.lvl<ARENA[a].lv)return;S.coins-=cupFee(a);const b=[...BOTS].sort(()=>Math.random()-.5),l=ARENA[a].ai;
 S.cup={a,m:S.menu.mode,r:0,out:false,p:[{n:S.name||'You',av:S.av,ai:0},...b.slice(0,7).map((x,i)=>({n:x[0],av:x[1],ai:Math.min(3,Math.max(0,l+(i%3===2?1:i%3===1?0:-1)))}))],res:[[0,1,2,3,4,5,6,7],[],[],[]]};save();show('challenges')}
function cupResult(won){const c=S.cup;if(!c)return'';
 const go=r=>{const a=c.res[r],o=[];for(let i=0;i<a.length;i+=2){const[x,y]=[a[i],a[i+1]];o.push((x===0||y===0)&&r===c.r?(won?0:x||y):Math.random()<.5+(c.p[x].ai-c.p[y].ai)*.18?x:y)}c.res[r+1]=o};
 go(c.r);c.r++;if(!won){c.out=true;while(c.r<3){go(c.r);c.r++}}
 if(won&&c.r===3){S.coins+=cupPrize(c.a);S.stat.cups++;const k=giveCard(Math.min(3,1+c.a));return`<p><b>You won the cup!</b> The prize is ${fmt(cupPrize(c.a))} coins and a ${k.s.n} card.</p>`}
 return won?`<p>You are through to the ${c.r===2?'final':'semi-final'}.</p>`:`<p>Your cup ends here. ${esc(c.p[c.res[3][0]].n)} went on to win it.</p>`}

/* ---------- Online: rooms and messages ----------
   The host passes messages between players and runs any computer seats.
   Whoever is shooting decides the result of that shot; everyone else copies it. */
const out=(d,o)=>{if(!N)return;if(d.t==='shot'||d.t==='end'){N.outbox.push(d);if(N.outbox.length>6)N.outbox.shift()}N.link.send(d,o)};
const room=(link,quick,mode)=>{N={link,host:link.host,code:link.code,quick,mode,size:2,state:'lobby',tok:newCode(16),players:[],q:[],outbox:[],again:new Set,hostGone:0,mix:0};link.on.msg=fromNet;link.on.leave=gone;if(link.host)N.players=[{...card(),me:true}];else link.send({t:'hi',tok:N.tok,c:card(),n:-1})};
function endRoom(){if(!N)return;const l=N.link;clearTimeout(N.late);N=null;l.close();banner('')}
const lobbyView=()=>({t:'lobby',mode:N.mode,size:N.size,p:N.players.map(p=>({name:p.name,av:p.av,st:p.st,rt:p.rt,pl:p.pl,w:p.w,acc:p.acc,best:p.best}))});
function sendLobby(){if(!N?.host)return;for(const p of N.players)if(p.cid)N.link.send({...lobbyView(),me:N.players.indexOf(p)},{to:p.cid});if(N.state==='lobby'&&tab==='online'&&!inMatch())show('online')}
function hostStart(){
 if(!N?.host)return;const P=N.players.filter(p=>!p.gone),two=N.size===2;if(P.length<2)return;
 // in 2 v 2 the first guest is your partner; Swap teams rotates the guests
 const guests=P.slice(1);for(let k=0;k<N.mix%Math.max(1,guests.length+(P.length<4?1:0));k++)guests.unshift(guests.pop());
 const slots=two?[0,1]:P.length===2&&N.mix%2?[0,1,2,3]:[0,2,1,3],seats=Array(N.size).fill(null),bots=[...BOTS].sort(()=>Math.random()-.5);
 [P[0],...guests].slice(0,N.size).forEach((p,k)=>{const i=slots[k];p.i=i;seats[i]={...cleanCard(p),seat:two?i*2:i,team:i%2,ai:null}});
 for(let i=0;i<N.size;i++)if(!seats[i]){const b=bots.pop();seats[i]={name:b[0],av:b[1],st:one(STR).id,rt:1000,pl:0,w:0,acc:0,best:0,seat:i,team:i%2,ai:2}}
 const g=newMatch({kind:'net',mode:N.mode,arena:rnd(0,3),quick:N.quick,seats});g.cur=rnd(0,N.size-1);const t=seats[g.cur].team;g.teams[t].col='w';g.teams[1-t].col='b';
 const msg={t:'start',mode:g.mode,arena:g.arena,quick:g.quick,seats,s:slim(g)};for(const p of N.players)if(p.cid&&p.i!=null)N.link.send({...msg,me:p.i},{to:p.cid});
 playNet(g,P[0].i)}
function playNet(g,i){shut();G=g;me=i;Object.assign(N,{state:'play',q:[],outbox:[],again:new Set,asked:false,left:false});
 const f=G.seats.find(s=>s.team!==G.seats[me].team&&s.ai==null)||G.seats.find(s=>s.team!==G.seats[me].team);S.live={k:G.quick?'quick':'room',m:G.mode,o:f.name,av:f.av,or:f.rt,d:Date.now()};save();
 begin();toast(G.quick?`${G.seats[me].name} (${S.rt}) against ${f.name} (${f.rt})`:`${cur().name} to break`,2400);snd('good')}
function fromNet(id,d){
 if(!N||typeof d.t!=='string')return;const p=N.host?N.players.find(p=>p.cid===id):null;
 if(N.host){
  if(d.t==='hi')return hello(id,d);
  if(!p)return;
  if(d.t==='bye'){p.quit=true;return gone(id)}
  if(d.t==='card'&&N.state==='lobby'){Object.assign(p,cleanCard(d.c));return sendLobby()}
  if(d.t==='again'){N.again.add(p);N.link.send({t:'again',i:p.i},{except:id});return again2()}
  if(['aim','shot','end','say'].includes(d.t)){if(p.i==null)return;d.i=p.i;N.link.send(d,{except:id})}else return;
 }else{
  if(d.t==='full'){endRoom();show('online');return dialog('<h2>That room is full</h2><p>The match may already have started.</p><button class="go" data-do="close">Okay</button>')}
  if(d.t==='bye'){N.quit=true;return gone(id)}
  if(d.t==='lobby'){if(!Array.isArray(d.p))return;N.mode=['carrom','free','pool'].includes(d.mode)?d.mode:'carrom';N.size=d.size===4?4:2;N.players=d.p.slice(0,4).map((c,i)=>({...cleanCard(c),me:i===d.me}));if(tab==='online'&&!inMatch())show('online');return}
  if(d.t==='start'){const g=cleanStart(d);if(g&&Number.isInteger(d.me)&&g.seats[d.me]?.ai===null){N.quick=g.quick;N.players=g.seats.map((s,i)=>({...s,i})).filter(s=>s.ai==null);playNet(g,d.me)}return}
  if(d.t==='resume'){N.hostGone=0;for(const q of N.players)q.gone=0;if(net()){if(d.s?.n>G.n){G.bodies=[];applySlim(G,d.s);N.q=[];G.over>=0?(G.phase='over',wait=.3):beginTurn()}for(const m of N.outbox)if(m.n>=d.n)N.link.send(m)}return hud()}
  if(d.t==='away'||d.t==='back'){const q=N.players.find(q=>q.i===d.i);if(q)q.gone=d.t==='away'?Date.now():0;return hud()}
  if(d.t==='bot'){const s=G?.seats[d.i];if(net()&&s){s.ai=2;N.players=N.players.filter(q=>q.i!==d.i);toast(s.name+' left. The computer takes over',2200);if(G.cur===d.i&&G.phase==='aim')tmax=0;hud()}return}
  if(d.t==='again'){N.again.add(N.players.find(q=>q.i===d.i));return again2()}
 }
 if(d.t==='say'){if(net()&&PHRASES[d.k]&&G.seats[d.i])say(d.i,PHRASES[d.k]);return}
 if(!net())return;
 if(d.t==='aim'){const a=cleanShot(d);if(a&&d.i===G.cur&&d.n===G.n&&G.phase==='aim'&&!mine(d.i))RA=a}
 else if((d.t==='shot'||d.t==='end')&&N.q.length<40)N.q.push(d)}
function hello(id,d){
 const tok=String(d.tok||'').slice(0,20),old=N.players.find(p=>p.tok&&p.tok===tok);
 if(old){if(old.cid&&old.cid!==id)N.link.conns.delete(old.cid);old.cid=id;old.gone=0;
  if(net()){N.link.send({t:'resume',s:N.snap,n:G.n},{to:id});const from=Number.isFinite(d.n)?d.n:0;for(const m of N.outbox)if(m.n>=from)N.link.send(m,{to:id});N.link.send({t:'back',i:old.i},{except:id});toast(old.name+' is back')}else sendLobby();return hud()}
 if(N.state!=='lobby'||N.players.length>=(N.quick?2:N.size)||tok.length<8)return N.link.send({t:'full'},{to:id});
 N.players.push({...cleanCard(d.c),cid:id,tok});snd('good');clearTimeout(N.late);
 if(N.quick)hostStart();else sendLobby()}
function gone(id){
 if(!N)return;
 if(N.host){const p=N.players.find(p=>p.cid===id);if(!p)return;p.cid=null;
  if(N.state==='play'&&net()&&G.over<0){p.gone=p.quit?1:Date.now();N.link.send({t:'away',i:p.i})}
  else{N.players=N.players.filter(q=>q!==p);N.again.delete(p);if(net())leftAfter(p.name);else sendLobby()}
  return hud()}
 if(N.state==='play'&&net()&&G.over<0){N.hostGone=N.quit?1:Date.now();if(!N.quit)rejoin();return hud()}
 if(net())return leftAfter('The other player');
 endRoom();show('online');dialog('<h2>The room has closed</h2><p>The host left or lost connection.</p><button class="go" data-do="close">Okay</button>')}
async function rejoin(){const n=N;while(N===n&&n.hostGone&&Date.now()-n.hostGone<REJOIN_SECONDS*1000){try{await n.link.rejoin();if(N!==n)return;n.link.send({t:'hi',tok:n.tok,c:card(),n:G?.n??0});return}catch{}await new Promise(r=>setTimeout(r,1500))}}
function leftAfter(n){N.left=true;const b=$('rematch');if(b){b.disabled=true;b.textContent=n+' has left'}}
function again2(){const b=$('rematch');if(!b||!N)return;if(N.left||(N.host&&N.players.length<2)){b.disabled=true;b.textContent='The other player has left';return}
 const want=[...N.again].filter(p=>p&&!p.me&&p.i!==me);b.textContent=N.asked?'Waiting for the others…':want.length?`${want[0].name} wants a rematch`:'Rematch';b.disabled=!!N.asked;
 if(N.host&&N.asked&&N.players.filter(p=>p.cid).every(p=>N.again.has(p))){N.asked=false;N.again.clear();hostStart()}}
const banner=t=>{const b=$('net');b.hidden=!t;if(b.textContent!==t)b.textContent=t};
function netTick(){ // clocks for dropped players, and playing back what others did
 if(!N||!net())return false;
 const off=N.host?N.players.filter(p=>p.gone):N.hostGone?[{name:N.players.find(p=>p.i!==me&&G.seats.length===2)?.name||'The host',gone:N.hostGone,hostp:1}]:N.players.filter(p=>p.gone);
 if(off.length&&G.over<0){const p=off[0],left=REJOIN_SECONDS-(Date.now()-p.gone)/1000;
  if(left>0){banner(`${p.name} lost connection. Waiting ${Math.ceil(left)}s for them to return`);return true}
  if(G.seats.length===2)netWin(teamOf(),`${p.name} ${N.quit||p.quit?'left the match':'did not come back'}.`);
  else if(N.host){N.players=N.players.filter(q=>q!==p);G.seats[p.i].ai=2;N.link.send({t:'bot',i:p.i});toast(p.name+' left. The computer takes over',2200);if(G.cur===p.i&&(G.phase==='aim'||G.phase==='sync')){if(G.phase==='sync')applySlim(G,N.snap);beginTurn()}hud()}
  else if(p.hostp){banner('');S.live=null;save();endRoom();demo();cloth();show('online');dialog('<h2>Match ended</h2><p>The host left, so this match does not count.</p><button class="go" data-do="close">Okay</button>');return true}
  if(!N||G.over>=0)return true}
 banner('');
 // Each turn has a number. Late copies are dropped, and a result for a turn we missed is taken as it stands.
 while(N.q.length&&(N.q[0].n<G.n||!Number.isInteger(N.q[0].n)||mine(N.q[0].i)))N.q.shift();
 const m=N.q[0];
 if(m&&!wait&&(G.phase==='aim'||G.phase==='sync')){
  if(m.t==='shot'){N.q.shift();const s=cleanShot(m);if(s&&m.n===G.n&&m.i===G.cur&&G.phase==='aim'){H.x=s.x;H.a=s.a;fire(s.x,s.a,s.p,true)}}
  else{N.q.shift();if((m.i===G.cur||m.n>G.n)&&G.seats[m.i]&&applySlim(G,m.s)){G.n=m.n+1;after(m.i,cleanResult(m.r))}}}
 return false}
function netWin(team,text){banner('');G.over=team;wait=0;finish(text)}
let seek=0;
async function quick(mode){const id=++seek;S.menu.om=mode;save();show('online');
 try{const l=await findMatch(mode,()=>id===seek);if(id!==seek){l?.close();return}
  seek=0;room(l,true,mode);if(l.host)N.late=setTimeout(()=>{if(N?.link===l&&N.players.length<2){endRoom();quick(mode)}},15000);else N.late=setTimeout(()=>{if(N?.link===l&&N.state==='lobby'){endRoom();quick(mode)}},15000);show('online')}
 catch(e){if(id===seek){seek=0;show('online');dialog(`<h2>Could not look for a match</h2><p>${why(e)}</p><button class="go" data-do="close">Okay</button>`)}}}
async function openRoom(){busy='Opening your room';show('online');try{const l=await hostRoom();busy='';room(l,false,S.menu.om);show('online')}catch(e){busy='';show('online');dialog(`<h2>Could not open a room</h2><p>${why(e)}</p><button class="go" data-do="close">Okay</button>`)}}
async function enter(code){busy='Joining room '+code;show('online');try{const l=await joinRoom(code);busy='';room(l,false,'carrom');show('online')}catch(e){busy='';show('online');dialog(`<h2>Could not join</h2><p>${why(e)}</p><button class="go" data-do="close">Okay</button>`)}}
let busy='';
addEventListener('pagehide',()=>N?.link.close());

/* ---------- Messages on the board ---------- */
let toastT=0;function toast(m,ms=1500){const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),ms)}
function callout(a,b){const e=$('call');e.innerHTML=`<b>${esc(a)}</b><span>${esc(b)}</span>`;clearTimeout(callout.t);callout.t=setTimeout(()=>{e.innerHTML=''},1500);if(b)snd('good')}
const said={}; // speech bubbles, kept here so a redraw of the panels does not wipe them
function say(i,m){const e=document.querySelector(`[data-seat="${i}"]`);if(!e)return;said[i]={m,until:Date.now()+2500};bubble(i,e);setTimeout(()=>{if(said[i]?.until<=Date.now()+20){delete said[i];document.querySelector(`[data-seat="${i}"] .say`)?.remove()}},2520)}
function bubble(i,e){e.querySelector('.say')?.remove();const b=document.createElement('div');b.className='say';b.textContent=said[i].m;e.append(b)}

/* ---------- Match panels ---------- */
function hud(){
 if(!inMatch())return;const P=PUCK.find(p=>p.id===S.puck),bg=k=>`background:radial-gradient(circle at 35% 30%,${P[k][0]},${P[k][1]} 60%,${P[k][2]})`,K=G.kind;
 const cardOf=i=>{const s=G.seats[i],T=G.teams[s.team],on=i===G.cur&&G.phase!=='over'&&G.phase!=='done';let a='',b='';
  if(K==='practice'){a='Practice';b=`<span class="pts full">${T.got.length} <small>potted</small></span>`}
  else if(K==='gold')a='Golden shot';
  else if(K==='rush'){a=G.chain>1?`Chain x${G.chain}`:'Rush';b=`<span class="pts full">${fmt(G.score)} <small>points</small></span><span class="full tray" role="img" aria-label="Chain ${G.chain} of 5">${[1,2,3,4,5].map(j=>`<i style="flex:1;height:6px;border-radius:6px${j<=G.chain?';background:#e8563c':''}"></i>`).join('')}</span>`}
  else if(K==='trick'){a='Trick shot';b=`<span class="pts full">${G.used} <small>of ${G.par+2} shots used</small></span>`}
  else if(G.mode==='free'){a='First to 160';b=`<span class="pts full">${points(T)} <small>points</small></span><span class="bar full"><i style="width:${Math.min(100,points(T)/1.6)}%"></i></span>`}
  else{const Q=G.queen;a=col(T.col)==='light'?'Light pucks':'Dark pucks';b=`<span class="tray full" role="img" aria-label="${T.got.length} of 9 potted">${Array.from({length:9},(_,j)=>`<i ${j<T.got.length?`style="${bg(T.col)}"`:''}></i>`).join('')}${G.mode==='carrom'&&Q.t===s.team&&Q.s!=='board'?`<i class="q" style="${bg('q')}${Q.s==='pending'?';opacity:.5':''}" title="Queen"></i>`:''}</span>`}
  if(G.quick)a+=`, rated ${i===me?S.rt:s.rt}`;else if(net()&&s.ai!=null)a='Computer, '+a.toLowerCase();
  const info=net()&&s.ai==null&&i!==me;
  return`<div class="pl${on?' on':''}${seatOff(i)?' off':''}" data-seat="${i}" ${info?`role="button" tabindex="0" data-do="card" data-a="${i}" title="See their record"`:''}><div class="ring">${avatar(s.av)}</div><div><h3>${esc(s.name)}</h3><span class="mini">${a}</span></div>${b}</div>`};
 const mt=teamOf(),side=t=>G.seats.map((s,i)=>s.team===t?cardOf(i):'').join(''),chat=net()?PHRASES.slice(0,6):['Nice shot','Unlucky','Good game'];
 $('sideA').innerHTML=side(mt)+(scored()?`<div class="chat">${chat.map((c,k)=>`<button data-do="chat" data-a="${k}">${c}</button>`).join('')}</div>`:'');
 const tip=(h,t)=>`<div class="pl on"><div class="full"><h3>${h}</h3><p class="mini" style="margin-top:6px">${t}</p></div></div>`;
 $('sideB').innerHTML=side(1-mt)+(K==='practice'?tip('Free practice','Shoot as often as you like. Undo puts everything back, and the computer can suggest a shot.'):K==='gold'?tip('Prizes','Potted: 1,000<br>Inner ring: 300<br>Outer ring: 150<br>Anywhere else: 75'):K==='trick'?tip(PUZ[G.puz].n,`Pot every light puck without potting a dark one.<br><br>Three stars: ${G.par} shot${G.par>1?'s':''}<br>Two stars: ${G.par+1}<br>One star: ${G.par+2}`)+'<div class="chat"><button data-do="trick" data-a="'+G.puz+'">Start again</button></div>':K==='rush'?`<div class="pl on"><div class="full"><span class="mini">Time left</span><div id="clock">${Math.ceil(G.left)}</div><p class="mini" style="margin-top:12px">Best: ${fmt(S.stat.rush)}. Keep potting to raise your chain to x5.</p></div></div>`:'');
 const wp=G.wp&&(me<0||scored())&&G.kind!=='rush'&&!['practice','trick','gold'].includes(K);$('wp').hidden=!wp;if(wp){const v=Math.round((mt?1-G.wp.at(-1):G.wp.at(-1))*100);$('wpa').textContent=v+'%';$('wpb').textContent=100-v+'%';$('wpi').style.width=v+'%'}
 for(const x of['sideA','sideB'])$(x).classList.toggle('two',G.seats.length===4);
 for(const i in said){const e=document.querySelector(`[data-seat="${i}"]`);if(e&&said[i].until>Date.now())bubble(i,e)}
 $('slide').disabled=cur().ai!=null||G.phase!=='aim'||!mine(G.cur);
 $('replay').hidden=!lastShot||K==='gold';$('replay').disabled=G.phase!=='aim'||!!RP;$('undo').disabled=!hist.length||G.phase!=='aim'}
function bar(){
 $('coins').textContent=fmt(S.coins);$('cam').innerHTML=`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round">${S.cam?'<path d="M7 6h10l4 12H3z"/>':'<path d="M5 5h14v14H5z"/>'}</svg>`;$('lv').textContent='Level '+S.lvl;$('lvb').style.width=S.xp/need(S.lvl)*100+'%';if($('chipav').dataset.i!=S.av){$('chipav').innerHTML=avatar(S.av);$('chipav').dataset.i=S.av}
 $('mute').innerHTML=`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z" fill="currentColor"/>${S.mute?'<path d="M16 9.500l5 5m0-5l-5 5"/>':'<path d="M15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>'}</svg>`;$('mute').setAttribute('aria-pressed',S.mute);
 const w=week(),d=day();document.querySelector('[data-a=rewards]').classList.toggle('dot',S.day.box!==d||S.day.spin!==d||S.day.gold!==d||WEEK.some(q=>w[q[0]]>=q[2]&&!w.got.includes(q[0])));document.querySelector('[data-a=season]').classList.toggle('dot',tierOf()>season().got)}
onSave(bar);
function ui(){
 const m=inMatch();document.body.classList.toggle('inmatch',m);$('nav').hidden=m;$('chip').disabled=m;$('leave').hidden=!m;$('leave').textContent=G?.kind==='practice'?'End practice':G?.kind==='rush'?'End run':G?.kind==='trick'?'Trick shots':'Leave match';
 $('cam').hidden=!m;if(!m)$('wp').hidden=true;
 $('pot').hidden=!(m&&(G.prize||G.quick||G.kind==='cup'));if(m&&G.prize)$('pot').innerHTML=`${ARENA[G.arena].n}: win <span class="coin"></span> ${fmt(G.prize)}`;else if(m&&G.quick)$('pot').textContent='Ranked match';else if(m&&G.kind==='cup')$('pot').textContent=['Quarter-final','Semi-final','Final'][S.cup?.r]||'Cup';
 $('play').hidden=!m&&tab!=='play';$('page').hidden=m||tab==='play';$('ctl').hidden=!m;$('undo').hidden=$('hint').hidden=G?.kind!=='practice';$('ping').hidden=!net();
 for(const b of $('nav').querySelectorAll('button'))b.setAttribute('aria-current',b.dataset.a===tab);bar();size()}
function menu(){
 const M=S.menu;
 $('mModes').innerHTML=MODES.map(m=>`<button data-do="mode" data-a="${m[0]}" aria-pressed="${M.mode===m[0]}"><span class="dd">${{carrom:['#f0dcb4','#e0381a','#33373f'],free:['#33373f','#f0dcb4','#e0381a'],pool:['#f0dcb4','#33373f']}[m[0]].map(c=>`<i style="background:${c}"></i>`).join('')}</span>${m[1]}<small>${m[2]}</small></button>`).join('');
 $('mWho').innerHTML=WHO.map(m=>`<button data-do="who" data-a="${m[0]}" aria-pressed="${M.who===m[0]}">${m[1]}<small>${m[2]}</small></button>`).join('');
 $('mArena').innerHTML=ARENA.map((a,i)=>{const l=S.lvl<a.lv;return`<button data-do="arena" data-a="${i}" aria-pressed="${M.arena===i}" ${l?'disabled':''}>${arenaArt(i)}${a.n}<small>${l?'Level '+a.lv:a.tag+', '+fmt(a.fee)}</small></button>`}).join('');
 const L=M.who==='local',R9=M.who==='rush',P=M.who==='practice'||R9,A=ARENA[M.arena];$('fRush').hidden=!R9;$('fRush').textContent=`Ninety seconds, any puck counts. Pot shot after shot to multiply your points by up to five. Your best: ${fmt(S.stat.rush)}.`;$('fArena').hidden=P;$('fNames').hidden=!L;$('fPro').hidden=L||P;$('pro').checked=S.pro;
 $('mModes').parentNode.hidden=P;$('count').textContent=M.n===2?'Make it 4 players':'Make it 2 players';
 if($('names').children.length!==M.n)$('names').innerHTML=S.names.slice(0,M.n).map((n,i)=>`<input type="text" id="nm${i}" maxlength="14" aria-label="Player ${i+1} name" value="${esc(n)}">`).join('');
 $('start').textContent=R9?'Start Rush':P?'Start practice':L?'Start match':S.coins<A.fee&&!M.arena?'Play free, on the house':S.coins<A.fee?`Needs ${fmt(A.fee)} coins`:`Play for ${fmt(A.fee)} coins`;
 $('start').disabled=!P&&!L&&S.coins<A.fee&&M.arena>0}

/* ---------- Other pages ---------- */
function paint(){document.querySelectorAll('canvas[data-st],canvas[data-pk],canvas[data-bd],canvas[data-pz]').forEach(c=>{const d=Math.min(devicePixelRatio||1,2),z=+c.dataset.z||110;c.width=c.height=z*d;c.style.width=c.style.height=z+'px';const g=c.getContext('2d');g.scale(d,d);
 const dr=(im,x,y,r)=>{g.beginPath();g.arc(x+r*.12,y+r*.16,r,0,7);g.fillStyle='#0006';g.fill();g.drawImage(im,x-r-1,y-r-1,r*2+2,r*2+2)};
 if(c.dataset.st)dr(strImg(sdef(c.dataset.st),z*d*.42),z/2,z/2,z*.42);
 if(c.dataset.pk){const P=PUCK.find(p=>p.id===c.dataset.pk),r=z*.23;dr(puckImg(P.w,r*d),z*.27,z*.36,r);dr(puckImg(P.b,r*d),z*.73,z*.36,r);dr(puckImg(P.q,r*d),z*.5,z*.74,r)}
 if(c.dataset.bd)g.drawImage(boardImg(c.dataset.bd,Math.round(z*d)),0,0,z,z);
 if(c.dataset.pz){g.drawImage(boardImg(S.board,200),0,0,z,z);const k=z/TOT,P=PUCK.find(p=>p.id===S.puck);for(const[q,x,y]of PUZ[c.dataset.pz].b)dr(puckImg(P[q],8*d),(x+MG+FR)*k,(y+MG+FR)*k,R*k*1.25)}})}
const cardHtml=(c)=>`<canvas data-st="${c.s.id}" data-z="76"></canvas><b>${c.s.n}</b><br><span class="mini">${c.fresh?'New striker!':'+'+c.n+' card'+(c.n>1?'s':'')}</span>`;
const coinHtml=n=>`<span class="coin" style="width:52px;height:52px;margin:12px"></span><br><b>+${fmt(n)}</b><br><span class="mini">coins</span>`;
function onlinePage(){
 const mode=N?.mode||S.menu.om,lg=league(S.rt),pickM=(act,dis)=>`<div class="pick">${MODES.map(m=>`<button data-do="${act}" data-a="${m[0]}" aria-pressed="${mode===m[0]}" ${dis?'disabled':''}>${m[1]}<small>${m[2]}</small></button>`).join('')}</div>`;
 const privacy='<p class="mini" style="margin-top:4px">Online matches link your computers directly, so another player\'s computer can see your internet address. Chat is set phrases only.</p>';
 if(busy)return`<div class="head"><h2>Online</h2></div><div class="card" style="padding:26px"><div class="look"><i></i><h3>${esc(busy)}…</h3></div></div>`;
 if(seek||(N?.quick&&N.state==='lobby'))return`<div class="head"><h2>Online</h2></div><div class="card" style="padding:26px"><div class="look"><i></i><div><h3>${N?'Found someone. Setting up the board…':'Looking for a player'}</h3><span class="mini">${MODES.find(m=>m[0]===mode)[1]}, ranked. You will hear a sound when it starts. If it is quiet, invite a friend instead.</span></div></div><button class="alt" data-do="stop">Stop looking</button></div>`;
 if(N){const url=location.href.split('#')[0]+'#join-'+N.code;
  return`<div class="head"><h2>${N.host?'Your room':'In the room'}</h2><p>${N.host?'Send the link or the code to your friends. Start when everyone is here.':'Waiting for the host to start the match.'}</p></div><div class="duo"><div class="card"><h3>Room code</h3><div class="code">${N.code}</div>${N.host?`<button class="go" data-do="copy" data-a="${esc(url)}">Copy invite link</button><h3 style="margin-top:6px">Game</h3>${pickM('rmode')}<div class="pick" style="--n:2">${[[2,'1 v 1','Two players'],[4,'2 v 2','Computers fill empty seats']].map(([v,a,b])=>`<button data-do="rsize" data-a="${v}" aria-pressed="${N.size===v}" ${N.players.length>v?'disabled':''}>${a}<small>${b}</small></button>`).join('')}</div>`:`<p>${MODES.find(m=>m[0]===mode)[1]}, ${N.size===4?'2 v 2':'1 v 1'}</p>`}</div>
  <div class="card"><h3>Players</h3><div class="seatrow">${Array.from({length:N.size},(_,i)=>{const p=N.players[i];return p?`<div>${avatar(p.av)}<span><b>${esc(p.name)}${p.me?' (you)':''}</b><small>${i===0?'Host, r':'R'}ated ${p.rt}, ${p.w} won of ${p.pl}</small></span></div>`:`<div><span class="mini">${N.size===4&&N.players.length>1?'Empty: the computer will play':'Waiting for a player…'}</span></div>`}).join('')}</div>${N.host?`${N.size===4&&N.players.length>1?`<button class="alt" data-do="mix">Swap teams</button><span class="mini">${mixText()}</span>`:''}<button class="go" data-do="hoststart" ${N.players.length<2?'disabled':''}>${N.players.length<2?'Waiting for a friend':'Start match'}</button>`:''}<button class="alt" data-do="leaveroom">Leave room</button></div></div>${privacy}`}
 return`<div class="head"><h2>Online</h2><p>Everyone's striker is equally strong online, so only your aim counts.</p></div><div class="duo">
 <div class="card"><div class="row"><h3>Ranked match</h3><span><b>${S.rt}</b> <span class="mini">${lg.n} league</span></span></div><p>You are matched with the next player looking. Winning raises your rating and pays ${ONLINE_PRIZE} coins and a chest.</p>${pickM('om')}<button class="go" data-do="quick">Find a match</button></div>
 <div class="card"><h3>Play with friends</h3><p>Open a private room for 2 to 4 players and share the code.</p><button class="go" data-do="open">Open a room</button><h3 style="margin-top:8px"><label for="code">Have a code?</label></h3><div class="join"><input type="text" id="code" maxlength="5" autocomplete="off" spellcheck="false" placeholder="ABCDE"><button class="alt" data-do="join">Join</button></div></div></div><div class="card"><div class="row"><h3>League ladder</h3><span class="mini">${lg.to?`${lg.to-S.rt} points to ${LEAGUES[lg.i+1][1]}`:'You are in the top league'}</span></div><div class="ladder">${LEAGUES.map(([v,n],i)=>`<div class="${i<lg.i?'past':i===lg.i?'now':''}"><i><u style="width:${i<lg.i?100:i===lg.i&&lg.to?Math.max(6,pct(S.rt-lg.from,lg.to-lg.from)):i===lg.i?100:0}%"></u></i><b>${n}</b><span class="mini">${v?'From '+v:'Up to 950'}</span></div>`).join('')}</div></div>${privacy}`}
function mixText(){const g=N.players.slice(1),P=N.players.length;for(let k=0;k<N.mix%Math.max(1,g.length+(P<4?1:0));k++)g.unshift(g.pop());return P===2&&N.mix%2?`You and ${g[0].name} play against each other.`:`Your partner is ${g[0].name}.`}
function challengePage(){
 const done=Object.values(S.trick).filter(Boolean).length,c=S.cup,a=S.menu.arena,over=c&&(c.out||c.r>=3),foe=c&&!over?(()=>{const r=c.res[c.r],i=r.indexOf(0);return c.p[r[i^1]]})():null;
 const br=c?`<div class="scroll"><div class="brk">${['Quarter-finals','Semi-finals','Final','Winner'].map((n,r)=>`<div><h4>${n}</h4>${Array.from({length:[8,4,2,1][r]},(_,i)=>{const q=c.res[r][i];if(q==null)return'<p></p>';const lost=c.res[r+1]?.length&&!c.res[r+1].includes(q);return`<p class="${q===0?'me':''}${lost?' gone':''}">${avatar(c.p[q].av)}${esc(c.p[q].n)}</p>`}).join('')}</div>`).join('')}</div></div>`:'';
 return`<div class="head"><h2>Challenges</h2><p>Win a knockout cup, or solve trick shots at your own pace.</p></div>
 <div class="card" style="margin-bottom:14px"><div class="row"><h3>${c?ARENA[c.a].n+' cup':'Knockout cup'}</h3><span class="mini">${c?MODES.find(m=>m[0]===c.m)[1]:''}</span></div>${br}
 ${foe?`<div class="row"><span>${['Quarter-final','Semi-final','Final'][c.r]} against <b>${esc(foe.n)}</b>, ${ARENA[foe.ai].tag.toLowerCase()} player</span><button class="go" data-do="cupplay">Play the match</button></div>`:`<p>${c?(c.out?'You were knocked out. ':'You are the champion! '):'Eight players, three rounds. '}Enter a new cup in any arena you have reached. The game is the one chosen on the Play page: ${MODES.find(m=>m[0]===S.menu.mode)[1]}.</p><div class="pick" style="--n:4">${ARENA.map((x,i)=>`<button data-do="cup" data-a="${i}" ${S.lvl<x.lv||S.coins<cupFee(i)?'disabled':''}>${x.n}<small>${S.lvl<x.lv?'Level '+x.lv:`Enter for ${fmt(cupFee(i))}<br>Win ${fmt(cupPrize(i))}`}</small></button>`).join('')}</div>`}</div>
 <div class="card" style="margin-bottom:12px"><div class="row"><div><h3>Rush</h3><span class="mini">Ninety seconds, any puck, chains up to x5. Best: ${fmt(S.stat.rush)}</span></div><button class="go" data-do="rush">Start a run</button></div></div>
 <div class="card"><div class="row"><h3>Trick shots</h3><span class="mini">${done} of ${PUZ.length} solved, 40 coins a star</span></div><div class="tricks">${PUZ.map((z,i)=>{const open=i<done+3||S.trick[i];return`<button data-do="trick" data-a="${i}" ${open?'':'disabled'}><canvas data-pz="${i}" data-z="96"></canvas>${z.n}<br>${starHtml(S.trick[i]||0)}</button>`}).join('')}</div></div>`}
const trailSvg=t=>`<svg class="trail" viewBox="0 0 78 44" aria-hidden="true">${t.c.length?t.c.map((c,i)=>`<path d="M${4+i*5} ${32-i*3}Q36 ${34-i*5} 60 ${18+i}" stroke="${c}" stroke-width="${9-i*2.5}" stroke-linecap="round" fill="none" opacity="${.45+i*.2}"/>`).join(''):''}<circle cx="62" cy="17" r="11" fill="#f5f6f8"/><circle cx="62" cy="17" r="5" fill="none" stroke="#d93416" stroke-width="2.500"/></svg>`;
function seasonPage(){const s=season(),t=tierOf(),d=new Date(),end=new Date(d.getFullYear(),d.getMonth()+1,1),days=Math.ceil((end-d)/864e5),full=t>=SEASON.length;
 return`<div class="card pageband"><div><span class="mini">Tier</span><div class="big">${t}</div></div><div style="display:grid;gap:10px"><h2>${d.toLocaleDateString('en-GB',{month:'long'})} season</h2><span class="bar" style="height:10px"><i style="width:${full?100:s.xp%TIER/TIER*100}%"></i></span><span class="mini">${full?'Every tier reached':`${TIER-s.xp%TIER} experience to tier ${t+1}`}. New season in ${days} day${days>1?'s':''}.</span></div><button class="go" data-do="collect" ${t>s.got?'':'disabled'}>${t>s.got?`Collect ${t-s.got} reward${t-s.got>1?'s':''}`:'Nothing to collect'}</button></div>
 <div class="card"><div class="row"><h3>Rewards</h3><span class="mini">Free for everyone. Every match, Rush run and style shot earns experience.</span></div><div class="track">${SEASON.map((q,i)=>`<div class="${i<s.got?'got':i<t?'open':i===t?'next':''}"><span>Tier ${i+1}</span>${q.b?`<canvas data-bd="${q.b}" data-z="60"></canvas><b>${BOARDS.find(b=>b.id===q.b).n}</b>`:q.t?`${trailSvg(TRAILS.find(x=>x.id===q.t))}<b>${TRAILS.find(x=>x.id===q.t).n}</b>`:q.c!=null?`<svg class="trail" viewBox="0 0 78 44" aria-hidden="true"><rect x="26" y="2" width="28" height="40" rx="6" fill="${['#5d6673','#2f86d8','#8a5be0','#e0a52a'][q.c]}"/><circle cx="40" cy="22" r="8" fill="none" stroke="#fff" stroke-width="3"/></svg><b>${RAR[q.c]} card</b>`:`<span class="coin" style="width:34px;height:34px;margin:5px"></span><b>${fmt(q.n)}</b>`}<span>${i<s.got?'Collected':i<t?'Ready':''}</span></div>`).join('')}</div></div>`}
function show(t,keep){
 tab=t;ui();if(t==='play'){menu();return}
 const p=$('page'),w=week(),d=day(),y=p.scrollTop,code=$('code')?.value;
 if(t==='online')p.innerHTML=onlinePage();
 if(t==='season')p.innerHTML=seasonPage();
 if(t==='challenges')p.innerHTML=challengePage();
 if(t==='stats')p.innerHTML=statsHtml(S);
 if(t==='strikers')p.innerHTML=`<div class="head"><h2>Strikers</h2><p>Force hits harder, aim shows a longer guide line, time gives you longer to shoot. Cards come from chests and rewards. Online, every striker plays the same.</p></div><div class="grid">${STR.map(s=>{const o=S.own[s.id],q=stats(s.id),l=o?.l||0,max=l>=4;
  return`<div class="card${S.st===s.id?' on':''}${o?'':' lock'}"><canvas data-st="${s.id}" data-z="120"></canvas><div class="row"><h3>${s.n}</h3><span class="mini">${RAR[s.r]}${o?', level '+(l+1):''}</span></div>${[['Force',q.f],['Aim',q.a],['Time',q.t]].map(([n,v])=>`<div class="stat">${n}<span class="bar"><i style="width:${v*10}%"></i></span><b>${Math.round(v*10)}</b></div>`).join('')}
  ${o?`<div class="row"><button class="${S.st===s.id?'alt':'go'}" data-do="equip" data-a="${s.id}" ${S.st===s.id?'disabled':''}>${S.st===s.id?'In use':'Use'}</button>${max?'<span class="mini">Fully upgraded</span>':`<button class="alt" data-do="up" data-a="${s.id}" ${o.c<NEED[l]||S.coins<COST[l]?'disabled':''}>Upgrade, ${fmt(COST[l])}</button>`}</div>${max?'':`<span class="mini">${o.c} of ${NEED[l]} cards for the next level</span>`}`:'<span class="mini">Not found yet. Win a match to open a chest.</span>'}</div>`}).join('')}</div>`;
 if(t==='shop'){const item=(x,ty,own,use)=>`<div class="card${use?' on':''}">${ty==='tr'?`<div style="display:grid;place-items:center;height:110px;zoom:1.5">${trailSvg(x)}</div>`:`<canvas data-${ty}="${x.id}" data-z="${ty==='bd'?170:130}"></canvas>`}<h3>${x.n}</h3>${own?`<button class="${use?'alt':'go'}" data-do="use" data-t="${ty}" data-a="${x.id}" ${use?'disabled':''}>${use?'In use':'Use'}</button>`:`<button class="alt" data-do="buy" data-t="${ty}" data-a="${x.id}" ${S.coins<x.$?'disabled':''}>Buy for ${fmt(x.$)}</button>`}</div>`;
  p.innerHTML=`<div class="head"><h2>Shop</h2><p>Everything is bought with coins you win. There is no real money in this game.</p></div><h3 style="margin-bottom:10px">Boards</h3><div class="grid">${BOARDS.map(x=>item(x,'bd',S.bd.includes(x.id),S.board===x.id)).join('')}</div><h3 style="margin-bottom:10px">Pucks</h3><div class="grid">${PUCK.map(x=>item(x,'pk',S.pk.includes(x.id),S.puck===x.id)).join('')}</div><h3 style="margin-bottom:10px">Striker trails</h3><div class="grid">${TRAILS.map(x=>item(x,'tr',S.tr.includes(x.id),S.trail===x.id)).join('')}</div>`}
 if(t==='rewards'){
  const box=i=>`<button data-do="box" data-a="${i}" aria-label="Box ${i+1}" ${S.day.box===d?'disabled':''}><svg viewBox="0 0 100 100"><ellipse cx="54" cy="90" rx="42" ry="7" fill="#0006"/><rect x="12" y="44" width="76" height="44" rx="6" fill="${['#c8323c','#1b8a96','#7d3d98'][i]}"/><path d="M62 44h26v44H62z" fill="#0002"/><rect x="7" y="28" width="86" height="19" rx="5" fill="${['#e04c50','#2aa8b2','#9854b4'][i]}"/><path d="M44 28h12v60H44z" fill="#ffb322"/><path d="M50 28C30 26 26 8 38 8c8 0 12 12 12 20zm0 0c20-2 24-20 12-20-8 0-12 12-12 20z" fill="#ffd050"/></svg></button>`;
  p.innerHTML=`<div class="head"><h2>Rewards</h2><p>Three free prizes every day, and three goals every week.</p></div><div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,290px),1fr))">
  <div class="card"><h3>Prize wheel</h3><div id="wheelbox"><canvas id="wheel" width="540" height="540"></canvas></div><button class="go" data-do="spin" id="spin" ${S.day.spin===d?'disabled':''}>${S.day.spin===d?'Back tomorrow':'Spin for free'}</button></div>
  <div class="card"><h3>Lucky box</h3><p>${S.day.box===d?'Opened today. New boxes tomorrow.':'Pick one of the three.'}</p><div class="boxes">${[0,1,2].map(box).join('')}</div><h3 style="margin-top:14px">Golden shot</h3><p>One shot, one gold puck. Pot it for 1,000 coins, and near misses pay too.</p><button class="go" data-do="gold" ${S.day.gold===d?'disabled':''}>${S.day.gold===d?'Back tomorrow':'Take the shot'}</button></div>
  <div class="card"><h3>This week</h3>${WEEK.map(q=>{const v=Math.min(w[q[0]],q[2]),got=w.got.includes(q[0]);return`<div style="display:grid;gap:6px;padding:6px 0"><div class="row"><span>${q[1]}</span><b>${v} / ${q[2]}</b></div><span class="bar"><i style="width:${v/q[2]*100}%"></i></span><button class="${v>=q[2]&&!got?'go':'alt'}" data-do="week" data-a="${q[0]}" ${v<q[2]||got?'disabled':''}>${got?'Collected':'Collect '+q[3]+' coins'}</button></div>`}).join('')}<span class="mini">Goals count in matches against the computer and reset on Monday.</span></div></div>`;wheel()}
 if(t==='profile')p.innerHTML=`<div class="head"><h2>Profile and settings</h2></div><div class="duo"><div class="card"><label for="myname"><h3>Name</h3></label><input type="text" id="myname" maxlength="14" value="${esc(S.name)}"><span class="mini">Other players see this online, so use a nickname.</span><h3>Character</h3><div class="avs">${AV.map((_,i)=>`<button data-do="av" data-a="${i}" aria-label="Character ${i+1}" aria-pressed="${S.av===i}">${avatar(i)}</button>`).join('')}</div></div>
  <div class="card"><h3>Settings</h3><div class="set"><label><span>3D camera<small>Off shows the board from straight above. Press C in a match</small></span><input type="checkbox" id="scam" ${S.cam?'checked':''}></label><label><span>Impact effects<small>Flashes, sparks and shake</small></span><input type="checkbox" id="sfx" ${S.fx?'checked':''}></label><label><span>Pull strength<small>Higher needs less mouse movement</small></span><input type="range" id="sens" min="50" max="150" value="${S.sens}"></label><label><span>Sound volume</span><input type="range" class="vol" id="vol" min="0" max="100" value="${S.vol}"></label></div></div>
  <div class="card"><h3>Move your progress</h3><p>Progress is kept in this browser only. Copy your backup code to keep it safe, or to carry on from another computer or web address.</p><button class="go" data-do="copy" data-a="backup">Copy backup code</button><h3 style="margin-top:8px"><label for="back">Restore from a code</label></h3><textarea id="back" spellcheck="false" placeholder="RC2:…"></textarea><button class="alt" data-do="restore">Restore</button><span class="mini">Version ${VERSION}</span></div></div>`;
 paint();if(t==='stats')statsPaint(S);if(code&&$('code'))$('code').value=code;p.scrollTop=keep?y:0}
function wheel(){const g=$('wheel').getContext('2d'),c=['#2b3038','#d93416','#1f2329','#f5f6f8','#6a43c4','#2b3038','#ffc145','#1f2329'];g.translate(270,270);
 WHEEL.forEach((v,i)=>{g.save();g.rotate(i*Math.PI/4);g.beginPath();g.moveTo(0,0);g.arc(0,0,250,-Math.PI/2-Math.PI/8,-Math.PI/2+Math.PI/8);g.closePath();g.fillStyle=c[i];g.fill();g.fillStyle=[3,6].includes(i)?'#101215':'#fff';g.textAlign='center';g.font='700 44px Geist,sans-serif';g.fillText(v==='card'?'Card':v==='rare'?'Rare':v,0,-172);if(typeof v==='string'){g.font='500 25px Geist,sans-serif';g.fillText(v==='card'?'1 striker':'card',0,-140)}g.restore()});
 g.beginPath();g.arc(0,0,256,0,7);g.lineWidth=20;g.strokeStyle='#3a404a';g.stroke();for(let i=0;i<16;i++){g.beginPath();g.arc(256*Math.cos(i*.3927),256*Math.sin(i*.3927),5,0,7);g.fillStyle='#ffffff';g.fill()}
 g.beginPath();g.arc(0,0,44,0,7);g.fillStyle='#3a404a';g.fill();g.beginPath();g.arc(0,0,32,0,7);g.fillStyle='#f5f6f8';g.fill()}
let dlgLast='';
function dialog(h,wide){const d=$('dlg');d.classList.toggle('wide',!!wide);$('dlgb').innerHTML=h;dlgLast=[h,wide];paint();if(!d.open)d.showModal();d.scrollTop=0}
const shut=()=>$('dlg').open&&$('dlg').close();
$('dlg').addEventListener('cancel',e=>{if(G&&(G.phase==='over'||G.phase==='done'))e.preventDefault()});
function help(){dialog(`<h2>How to play</h2><ul><li>Slide the striker along your line with the slider, mouse wheel, or <kbd>A</kbd> <kbd>D</kbd>.</li><li>Press on the board, pull back away from your target, and let go. A longer pull hits harder. Hold <kbd>Shift</kbd> for fine aim. Press <kbd>Esc</kbd> to cancel.</li><li>Keyboard only: aim with <kbd>←</kbd> <kbd>→</kbd>, then hold <kbd>Space</kbd> for power.</li><li>Pot one of your pucks and you shoot again.</li><li>Pot the striker and it is a foul: a puck goes back and your turn ends.</li></ul>
<h3>Style shots</h3><p>Banks, doubles, long pots and rail-first shots are called out and earn extra experience.</p><h3>Carrom</h3><p>Pot all nine of your colour. The red queen must be potted too, and covered by potting one of yours in the same shot or the next.</p><h3>Freestyle</h3><p>Hit anything. Dark is 10, light is 20, the queen is 50. First to 160 wins.</p><h3>Disc pool</h3><p>No queen. First to pot all nine of their colour wins.</p><button class="go" data-do="close">Got it</button>`)}

/* ---------- Buttons ---------- */
const DO={
 tab:a=>show(a),goto(a){shut();endRoom();demo();cloth();show(a)},
 mode:a=>{S.menu.mode=a;save();menu()},who:a=>{S.menu.who=a;save();menu()},arena:a=>{S.menu.arena=+a;save();menu();cloth()},
 count(){S.menu.n=S.menu.n===2?4:2;save();menu()},
 start(){const M=S.menu;if(ARENA[M.arena].lv>S.lvl)M.arena=0;start(M.who,M.mode,M.arena);if(!S.seen){S.seen=true;save();help()}},
 leave(){if(G.kind==='practice')return DO.home();if(G.kind==='trick')return DO.goto('challenges');if(G.phase==='over'||G.phase==='done')return;dialog(`<h2>Leave this match?</h2><p>${G.kind==='gold'?'Your golden shot will still be here.':net()?'It counts as a loss, and the other player wins.':G.kind==='cup'?'You will be knocked out of the cup.':G.fee?'You lose your '+fmt(G.fee)+' coin entry.':'The match will not be saved.'}</p><button class="go" data-do="close">Keep playing</button><button class="alt" data-do="quit">Leave</button>`)},
 quit(){if(scored()&&G.over<0){G.over=1-teamOf();record(false,true);S.live=null;if(G.kind==='cup')cupResult(false);save()}const c=G.kind==='cup'?'challenges':net()?'online':'play';DO.home();if(c!=='play')show(c)},
 home(){const o=net();shut();RP=null;saveMatch(null);S.live=null;endRoom();G=null;demo();show(o?'online':'play');cloth()},
 again(){shut();const g=G,A=ARENA[g.arena];if(g.kind!=='local'&&S.coins<A.fee&&g.arena>0)return DO.home();start(g.kind,g.mode,g.arena)},
 rematch(){if(!N)return;N.asked=true;if(!N.host)N.link.send({t:'again'});else N.link.send({t:'again',i:me});again2()},
 close:shut,help,mute(){S.mute=!S.mute;save()},
 undo(){if(G.phase!=='aim'||!hist.length)return;const o=JSON.parse(hist.pop());G.bodies=o.b;G.teams[0].got=o.g;lastShot=null;beginTurn()},
 hint(){if(human()&&!hintGen){hintGen=think({...G,first:G.first,mode:'free',seats:[{...cur(),ai:3}]},forceOf(cur(),G.cur),true);toast('Thinking…',900)}},
 replay(){if(lastShot&&G.phase==='aim'&&!RP)playback()},
 lastreplay(){if(!lastShot)return;const d=dlgLast;shut();playback(()=>{dialog(...d);if(net())again2()})},
 chat(a){const i=me;if(net()){if(Date.now()-(N.said||0)<1200)return;N.said=Date.now();say(i,PHRASES[a]);N.link.send({t:'say',i,k:+a});return}
  const w=['Nice shot','Unlucky','Good game'][a];say(i,w);const b=G.seats.findIndex(s=>s.ai!=null&&s.team);setTimeout(()=>inMatch()&&say(b,one(a==1?['Next time','Hmm!']:a==2?['Good game!','You too']:['Thank you','Ha, luck!'])),1100)},
 chest(){const i=G.quick?1:G.arena,c=Math.round(ARENA[i].fee*(.3+Math.random()*.7)+30),k=[roll(i),roll(i)].map(giveCard);S.coins+=c;save();snd('win');dialog(`<h2>Victory chest</h2>${loot([coinHtml(c),...k.map(cardHtml)])}${net()?'<button class="go" id="rematch" data-do="rematch">Rematch</button>':'<button class="go" data-do="again">Play again</button>'}<button class="alt" data-do="home">${net()?'Leave room':'Back to menu'}</button>`);if(net())again2()},
 card(a){const s=G.seats[a],m=pickHist(S.hist,{who:'online'}).filter(h=>h.o===s.name);toastCard(s,m)},
 equip(a){S.st=a;save();show('strikers',1)},
 up(a){const o=S.own[a],l=o.l;if(o.c<NEED[l]||S.coins<COST[l])return;o.c-=NEED[l];S.coins-=COST[l];o.l++;save();snd('win');show('strikers',1)},
 buy(a,t){const x={bd:BOARDS,pk:PUCK,tr:TRAILS}[t].find(i=>i.id===a);if(!x||S[t].includes(a)||S.coins<x.$)return;S.coins-=x.$;S[t].push(a);snd('win');DO.use(a,t)},
 use(a,t){if(t==='bd')S.board=a;else if(t==='tr')S.trail=a;else S.puck=a;save();show('shop',1)},
 av(a){S.av=+a;save();show('profile',1)},
 box(){if(S.day.box===day())return;S.day.box=day();const c=rnd(8,25)*10,k=giveCard(roll(1));S.coins+=c;save();snd('win');show('rewards',1);dialog(`<h2>Lucky box</h2>${loot([coinHtml(c),cardHtml(k)])}<button class="go" data-do="close">Collect</button>`)},
 spin(){if(S.day.spin===day())return;S.day.spin=day();const i=rnd(0,7),v=WHEEL[i];let h;if(typeof v==='number'){S.coins+=v;h=coinHtml(v)}else h=cardHtml(giveCard(v==='rare'?rnd(1,2):0));
  save();$('spin').disabled=true;$('wheel').style.transform=`rotate(${360*6-i*45+(Math.random()-.5)*30}deg)`;for(let n=0;n<16;n++)setTimeout(()=>snd('tick'),n*n*14);
  setTimeout(()=>{snd('win');if(tab==='rewards'&&!inMatch())show('rewards',1);dialog(`<h2>You won</h2>${loot([h])}<button class="go" data-do="close">Collect</button>`)},calm?200:4200)},
 cam(){S.cam=!S.cam;pace.n=0;pace.t=performance.now()+4000;save();size()},rush(){shut();start('rush','free',S.menu.arena)},
 collect(){const s=season(),t=tierOf(),got=[];let coins=0;while(s.got<t){const q=SEASON[s.got++];if(q.c!=null)got.push(cardHtml(giveCard(q.c)));else if(q.t&&!S.tr.includes(q.t)){S.tr.push(q.t);const x=TRAILS.find(x=>x.id===q.t);got.push(`${trailSvg(x)}<br><b>${x.n}</b><br>new trail`)}else if(q.b&&!S.bd.includes(q.b)){S.bd.push(q.b);got.push(`<canvas data-bd="${q.b}" data-z="76"></canvas><b>${BOARDS.find(b=>b.id===q.b).n}</b><br>new board`)}else coins+=q.n}if(coins){S.coins+=coins;got.unshift(coinHtml(coins))}if(!got.length)return;save();snd('win');show('season',1);dialog(`<h2>Season rewards</h2>${loot(got)}<button class="go" data-do="close">Collect</button>`,1)},
 gold(){if(S.day.gold!==day())start('gold','free',S.menu.arena)},
 week(a){const q=WEEK.find(x=>x[0]===a),w=week();if(w[a]<q[2]||w.got.includes(a))return;w.got.push(a);S.coins+=q[3];save();snd('win');show('rewards',1)},
 trick(a){shut();start('trick','pool',S.menu.arena,{puz:+a})},cup:a=>newCup(+a),cupplay(){const c=S.cup,r=c.res[c.r],foe=c.p[r[r.indexOf(0)^1]];start('cup',c.m,c.a,{foe})},tocup(){DO.goto('challenges')},
 sf(a,t){F[t]=t==='last'?+a:a;F.more=12;show('stats',1)},more(){F.more+=24;show('stats',1)},
 om(a){S.menu.om=a;save();show('online',1)},quick(){quick(S.menu.om)},stop(){seek=0;endRoom();show('online')},open:openRoom,
 join(){const c=cleanCode($('code').value);if(c)enter(c);else dialog('<h2>Check the code</h2><p>Room codes have five letters and numbers, with no O, 0, 1 or I.</p><button class="go" data-do="close">Okay</button>')},
 leaveroom(){endRoom();show('online')},rmode(a){N.mode=a;S.menu.om=a;save();sendLobby()},rsize(a){if(N.players.length<=+a)N.size=+a;sendLobby()},mix(){N.mix++;show('online',1)},hoststart:hostStart,
 async copy(a){const t=a==='backup'?backup():a,b=document.querySelector('[data-do=copy]'),o=b.textContent;try{await navigator.clipboard.writeText(t);b.textContent='Copied'}catch{dialog(`<h2>Copy this</h2><textarea readonly>${esc(t)}</textarea><button class="go" data-do="close">Done</button>`);$('dlgb').querySelector('textarea').select()}setTimeout(()=>{if(b.isConnected)b.textContent=o},1600)},
 restore(){if(restore($('back').value)){show('profile');cloth();dialog(`<h2>Welcome back, ${esc(S.name)}</h2><p>Level ${S.lvl}, with ${S.hist.length} saved matches.</p><button class="go" data-do="close">Continue</button>`)}else dialog('<h2>That code did not work</h2><p>Copy the whole code, starting with RC2, and try again. Nothing was changed.</p><button class="go" data-do="close">Okay</button>')}
};
function toastCard(s,m){toast(`${s.name}: rated ${s.rt}, ${s.w} won of ${s.pl}, ${s.acc}% accuracy.${m.length?` You are ${m.filter(h=>h.w).length} - ${m.filter(h=>!h.w).length} against them.`:' First time you have met.'}`,3600)}
document.addEventListener('click',e=>{const b=e.target.closest('[data-do]');if(b&&!b.disabled)DO[b.dataset.do]?.(b.dataset.a,b.dataset.t)});
document.addEventListener('input',e=>{const i=e.target.id;
 if(i==='slide'){if(human())H.x=+e.target.value}else if(/^nm\d$/.test(i)){S.names[+i[2]]=e.target.value;save()}
 else if(i==='myname'){S.name=e.target.value;S.names[0]=e.target.value;save();$('names').innerHTML=''}else if(i==='vol'){S.vol=+e.target.value;S.mute=false;save();snd('hit',2500)}else if(i==='pro'){S.pro=e.target.checked;save()}else if(i==='scam'||i==='sfx'){S[i==='scam'?'cam':'fx']=e.target.checked;save()}else if(i==='sens'){S.sens=+e.target.value;save()}});
const tip=e=>{const t=e.target.closest?.('[data-tip]'),b=$('tip');b.hidden=!t;if(!t)return;b.textContent=t.dataset.tip;const r=t.getBoundingClientRect(),x=e.type==='pointermove'?e.clientX:r.left+r.width/2,y=e.type==='pointermove'?e.clientY:r.top;b.style.left=Math.max(8,Math.min(innerWidth-b.offsetWidth-8,x-b.offsetWidth/2))+'px';b.style.top=(y-b.offsetHeight-14<4?y+22:y-b.offsetHeight-14)+'px'};
document.addEventListener('pointermove',tip);document.addEventListener('focusin',tip);

/* ---------- Aiming ---------- */
const cv=$('board'),cx=cv.getContext('2d');
const cam={th:0,t:0,s:1,d:1700}; // tilt, vertical shift, board size on screen, viewing distance
function loc(e){const r=$('wrap').getBoundingClientRect(),X=e.clientX-r.left-r.width/2,Y=e.clientY-r.top-r.height/2,c=Math.cos(cam.th),n=Math.sin(cam.th),y=cam.d*(Y-cam.t)/(c*cam.d+Y*n),x=X*(cam.d-y*n)/cam.d,k=TOT/cam.s;return[x*k+C,y*k+C]}
cv.addEventListener('pointerdown',e=>{if(RP){RP.stop=true;return}if(!human()||e.button)return;const[x,y]=loc(e);cv.setPointerCapture(e.pointerId);H.mark=0;
 if(Math.abs(y-BY)<30&&Math.abs(x-H.x)>40)H.drag={slide:true};else H.drag={x,y};move(e)});
function move(e){if(!H.drag||!human())return;const[x,y]=loc(e);if(H.drag.slide){setX(x);return}
 const dx=H.drag.x-x,dy=H.drag.y-y,l=Math.hypot(dx,dy);H.p=l<12?0:Math.min(1,(l-12)/165*S.sens/100);if(l<12)return;
 const a=Math.atan2(dx,-dy),f=H.drag;if(e.shiftKey){f.f??={a:H.a,r:a};H.a=f.f.a+(a-f.f.r)*.2}else{f.f=null;H.a=a}H.a=Math.max(-1.5,Math.min(1.5,H.a))}
cv.addEventListener('pointermove',move);
cv.addEventListener('pointerup',()=>{const d=H.drag;H.drag=null;if(d&&!d.slide&&H.p>.02&&human())tryFire();H.p=0});cv.addEventListener('pointercancel',()=>{H.drag=null;H.p=0});
cv.addEventListener('wheel',e=>{if(human()){e.preventDefault();setX(H.x+Math.sign(e.deltaY||e.deltaX)*8)}},{passive:false});
function setX(x){H.x=Math.max(X0,Math.min(X1,x));$('slide').value=H.x}
function tryFire(){if(!clearAt(localBodies(),H.x)){toast('A puck is in the way. Move the striker');H.p=0;return}fire(H.x,H.a,H.p)}
const keys={};
addEventListener('keydown',e=>{if(e.key==='Enter'){if(e.target.id==='code')return DO.join();if(e.target.matches?.('[role=button][data-do]'))return e.target.click()}
 if(!inMatch()||e.target.type==='text')return;const k=e.key.toLowerCase();if(k==='c'&&!e.repeat)return DO.cam();if(k==='r'&&!e.repeat)return DO.replay();if(k==='shift')keys.shift=true;
 if(k==='escape'){H.drag=null;H.p=0;H.charge=false;return}
 if($('dlg').open||e.target.closest?.('button'))return;if(['a','d','arrowleft','arrowright',' '].includes(k)){e.preventDefault();keys[k]=true;if(k===' '&&human()&&!e.repeat){H.charge=true;H.ct=0}}});
addEventListener('keyup',e=>{const k=e.key.toLowerCase();keys[k]=false;if(k===' '&&H.charge){H.charge=false;if(human()&&H.p>.05)tryFire();H.p=0}});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;H.charge=false});

/* ---------- Replays ---------- */
function playback(done){const L=lastShot,[x,y]=toW(L.seat,L.x,BY),[dx,dy]=dirW(L.seat,Math.sin(L.a),-Math.cos(L.a));H.drag=null;H.p=0;
 streak=[];RP={tr:L.tr,bs:[{k:'s',x,y,vx:dx*L.v,vy:dy*L.v},...L.b.map(b=>disc(...b))],st:L.st,acc:0,hold:.45,done};$('replaytag').hidden=false;hud()}
function replayTick(dt){if(RP.hold>0){RP.hold-=dt;return}
 let m=true;if(!RP.end){RP.acc+=dt*.45;while(RP.acc>=DT&&m){RP.acc-=DT;m=step(RP.bs,(t,b,p)=>t==='pot'?effect(b,p,RP.st):snd(t,b*.6));const z=RP.bs.find(b=>b.k==='s');if(z)streak.push([z.x,z.y,performance.now()])}if(!m)RP.end=.5}else RP.end-=dt;
 if(RP.stop||RP.end<0){const d=RP.done;RP=null;$('replaytag').hidden=true;hud();d?.()}}

/* ---------- Frame ---------- */
function size(){
 const w=$('wrap').clientWidth,h=$('wrap').clientHeight;if(Math.min(w,h)<40)return;const el=$('tilt'),m=inMatch(),d=cam.d;let s;
 if(!m){s=Math.min(w*1.02,h*1.12);cam.th=cam.t=0;el.style.transform=innerWidth>980?'translate3d(7%,3%,0) rotateX(48deg) rotateZ(-28deg)':'rotateX(38deg) rotateZ(-18deg)'}
 else if(S.cam&&!calm){const th=cam.th=.46,c=Math.cos(th),n=Math.sin(th);for(s=Math.min(w,h*1.4);s>80;s-=4){const f1=d/(d+s/2*n),f2=d/(d-s/2*n),a=s/2*c;cam.t=a*(f1-f2)/(f1+f2);if((a+cam.t)*f2+(a-cam.t)*f1<=h+s*.02&&s*f2<=w+s*.03)break}cam.t-=6;el.style.transform=`translateY(${cam.t}px) rotateX(${th}rad)`}
 else{s=Math.floor(Math.min(w,h));cam.th=cam.t=0;el.style.transform='none'}
 cam.s=s;el.style.width=el.style.height=s+'px';const r=Math.min(devicePixelRatio||1,2),q=Math.round(s*r);if(q!==px){px=q;cv.width=cv.height=q;cache.clear()}
 const e=(BOARDS.find(b=>b.id===S.board)||BOARDS[0]).e,flat=m&&!cam.th,key=e+flat+lite;if(slabKey!==key){slabKey=key;$('slabs').innerHTML=flat?'':`<i style="transform:translateZ(-52px)"></i>`+Array.from({length:lite?2:5},(_,i)=>`<i style="background:${shade(e,1-i*.13)};transform:translateZ(${-2-i*(lite?12:7)}px)"></i>`).join('')}}
let slabKey='',lite=false;
const shade=(h,k)=>'#'+[1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)*k).toString(16).padStart(2,'0')).join('');
// Watch the frame rate. On a slow computer, simplify the board first, then fall back to the top view.
const pace={n:0,t:0};
function watch(){const t=performance.now();if(t-lastSeen>400||document.hidden||!inMatch()||!cam.th){pace.n=0;pace.t=t}lastSeen=t;pace.n++;if(t-pace.t<3000)return;const f=pace.n/(t-pace.t)*1000;pace.n=0;pace.t=t;if(f>34)return;if(!lite){lite=true;size()}else{S.cam=false;save();size();toast('Switched to the top view to keep things smooth. Press C for 3D',3200)}}
let lastSeen=0;
const rz=new ResizeObserver(size);rz.observe($('wrap'));let rt=0;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{cloth();if(tab==='stats'&&!inMatch())statsPaint(S)},120)});
function tick(dt){
 if(!G)return;
 const dv=((vt-view+Math.PI)%(2*Math.PI)+2*Math.PI)%(2*Math.PI)-Math.PI;if(calm||Math.abs(dv)<.004)view=vt;else view+=dv*Math.min(1,dt*6);
 for(const f of falls)f.t+=dt;falls=falls.filter(f=>f.t<.35);for(const f of fx)f.t+=dt;fx=fx.filter(f=>f.t<.8);for(const f of rings)f.t+=dt;rings=rings.filter(f=>f.t<.35);for(const f of pulses)f.t+=dt;pulses=pulses.filter(f=>f.t<.6);shake=Math.max(0,shake-dt*4);{const n=performance.now();streak=streak.filter(q=>n-q[2]<320)}
 if(RP){replayTick(dt);if(!net())return}
 const held=netTick();if(!G)return;
 if(G.kind==='rush'&&G.run&&G.phase!=='done'&&!$('dlg').open){const o=G.left;G.left=Math.max(0,G.left-dt);const c=$('clock');if(c){c.textContent=Math.ceil(G.left);if(G.left<10)c.style.color='#ff7a5f'}if(G.left<10&&Math.ceil(o)!==Math.ceil(G.left))snd('tick');if(!G.left&&G.phase==='aim')return rushEnd()}
 if(wait>0){wait-=dt;if(wait<=0){wait=0;if(G.phase==='over')finish();else if(G.phase==='wait')beginTurn()}return}
 if(G.phase==='roll'){acc+=Math.min(dt,.05);let m=true;while(acc>=DT&&m){acc-=DT;m=step(G.bodies,onEv)}const z=G.bodies[0];if(z?.k==='s')streak.push([z.x,z.y,performance.now()]);if(!m)settle();return}
 if(held||(G.phase!=='aim'&&G.phase!=='sync'))return;
 if($('dlg').open&&G.kind!=='demo'&&!net())return;
 const run=mine(G.cur);
 if(!run){ // somebody else's turn, far away
  if(RA&&G.phase==='aim'){const k=Math.min(1,dt*14);H.x+=(RA.x-H.x)*k;H.a+=(RA.a-H.a)*k;H.p+=(RA.p-H.p)*k}
  if(tmax||G.phase==='sync'){timer-=dt;ring();if(timer<-20){const p=N.players.find(p=>p.i===G.cur);timer=0;if(N.host&&p){p.gone=1;p.quit=true}else if(!N.host&&!N.hostGone&&G.seats.length===2)N.hostGone=1}}
  return}
 if(G.phase==='sync')return;
 if(cur().ai!=null){
  if(gen){const t=performance.now();while(performance.now()-t<7){const r=gen.next();if(r.done){plan=r.value;gen=null;pt=0;break}}}
  else if(plan){pt+=dt;const e=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};H.x=C+(plan.x-C)*e(pt/.55);H.a=plan.a*e((pt-.4)/.4);H.p=plan.p*e((pt-.7)/.45);tellAim();if(pt>1.25)fire(plan.x,plan.a,plan.p)}
  return}
 if(hintGen){const t=performance.now();while(performance.now()-t<7){const r=hintGen.next();if(r.done){hintGen=null;setX(r.value.x);H.a=r.value.a;H.mark=r.value.p;toast(`Try this line at ${Math.round(r.value.p*100)}% power`,2200);break}}}
 const v=(keys.d?1:0)-(keys.a?1:0);if(v)setX(H.x+v*dt*240);const a=(keys.arrowright?1:0)-(keys.arrowleft?1:0);if(a)H.a=Math.max(-1.5,Math.min(1.5,H.a+a*dt*(keys.shift?.12:.7)));
 if(H.charge){H.ct+=dt;H.p=.5-.5*Math.cos(Math.min(H.ct*2,1e3))}
 tellAim();
 if(tmax){const o=timer;timer-=dt;ring();if(timer<5&&Math.ceil(o)!==Math.ceil(timer))snd('tick');if(timer<=0){Object.assign(H,{p:0,drag:null,charge:false});outOfTime()}}}
const ring=()=>{const r=document.querySelector('.pl.on .ring');if(r){r.style.setProperty('--t',Math.max(0,tmax?timer/tmax*100:100)+'%');r.parentNode.classList.toggle('low',tmax>0&&timer<6)}};
function tellAim(){if(!net())return;const t=performance.now(),k=[r4(H.x),r4(H.a),r4(H.p)].join();if(t-aimAt<80||k===N.aimed)return;aimAt=t;N.aimed=k;N.link.send({t:'aim',i:G.cur,n:G.n,x:r4(H.x),a:r4(H.a),p:r4(H.p)})}
function draw(){
 if(!px||!G||$('play').hidden)return;const k=px/TOT,c=cx,turn=Math.abs(Math.sin(2*view)),sc=1-.27*turn,P=PUCK.find(p=>p.id===S.puck)||PUCK[0],bodies=RP?RP.bs:G.bodies,deep=!inMatch()||cam.th>0,up=deep?5:0;
 $('slabs').style.opacity=turn>.02?0:1;
 c.setTransform(1,0,0,1,0,0);c.clearRect(0,0,px,px);c.translate(px/2+(shake?(Math.random()-.5)*shake*9*k:0),px/2+(shake?(Math.random()-.5)*shake*9*k:0));c.scale(sc,sc);
 const o=(B/2+FR)*k;c.save();c.rotate(view);c.fillStyle='#0004';if(!deep)for(let i=1;i<4;i++){c.beginPath();const a=-view,s=i*5*k,sx=Math.cos(a)*s-Math.sin(a)*s,sy=Math.sin(a)*s+Math.cos(a)*s;c.roundRect(-o+sx,-o+sy,o*2,o*2,34*k);c.fill()}
 c.drawImage(boardImg(S.board,px),-px/2,-px/2);c.restore();
 c.scale(k,k);const cs=Math.cos(view),sn=Math.sin(view),w=(x,y)=>[(x-C)*cs-(y-C)*sn,(x-C)*sn+(y-C)*cs];
 const im=(i,x,y,r,z=1)=>c.drawImage(i,x-r*z-1/k,y-r*z-1/k,r*2*z+2/k,r*2*z+2/k),shd=(x,y,r)=>{c.beginPath();c.arc(x+3.5,y+4.5,r,0,7);c.fillStyle='#0000004d';c.fill()};
 const GOLD=['#fff3b0','#ffc02e','#a86500'],sst=RP?RP.st:cur().st,img=(b,st)=>b.k==='s'?strImg(sdef(st),SR*k):puckImg(b.k==='g'?GOLD:P[b.k],R*k);
 if(G.kind==='gold')for(const p of POCK)for(const r of[130,240]){const[x,y]=w(...p);c.save();c.beginPath();c.rect(-C,-C,B,B);c.clip();c.beginPath();c.arc(x,y,r,0,7);c.strokeStyle='#c4162a';c.lineWidth=3;c.setLineDash([12,9]);c.stroke();c.restore()}
 for(const f of falls){const u=f.t/.35,[x,y]=w(f.b.x+(f.p[0]-f.b.x)*Math.min(1,u*2),f.b.y+(f.p[1]-f.b.y)*Math.min(1,u*2));c.globalAlpha=1-u;im(img(f.b,f.st),x,y,rad(f.b),1-u*.5);c.globalAlpha=1}
 for(const b of bodies){const[x,y]=w(b.x,b.y);shd(x,y,rad(b))}
 for(const f of pulses){const[x,y]=w(...f.p),u=f.t/.6;c.globalAlpha=(1-u)*.8;c.beginPath();c.arc(x,y,PR+4+u*26,0,7);c.lineWidth=5*(1-u)+1;c.strokeStyle=f.c;c.stroke();c.globalAlpha=1}
 const TR=TRAILS.find(t=>t.id===((RP?RP.tr:cur().tr)||'none'))||TRAILS[0];
 if(streak.length>2&&S.fx){const n=performance.now(),cl=TR.c.length?TR.c:['#ffffff'],al=TR.c.length?.75:.14;c.lineCap='round';for(let j=0;j<cl.length;j++)for(let i=1;i<streak.length;i++){const[a,b]=w(streak[i-1][0],streak[i-1][1]),[d,e]=w(streak[i][0],streak[i][1]),u=1-(n-streak[i][2])/320;if(u<=0)continue;c.globalAlpha=u*al/(j?1:1.4);c.beginPath();c.moveTo(a,b);c.lineTo(d,e);c.strokeStyle=cl[j];c.lineWidth=SR*1.7*u*(1-j*.3);c.stroke()}c.globalAlpha=1}
 // pucks have height in the 3D view: a dark side, then the face
 const side=(b,st)=>b.k==='s'?sdef(st).c[1]:b.k==='g'?GOLD[2]:P[b.k][2],solid=(b,x,y,st)=>{const r=rad(b);if(up){c.fillStyle=side(b,st);c.beginPath();c.arc(x,y,r,0,Math.PI);c.arc(x,y-up,r,Math.PI,0);c.fill();c.fillStyle='#0003';c.fill()}im(img(b,st),x,y-up,r)};
 for(const b of[...bodies].sort((a,b)=>w(a.x,a.y)[1]-w(b.x,b.y)[1])){const[x,y]=w(b.x,b.y);solid(b,x,y,sst)}
 for(const f of rings){const[x,y]=w(f.x,f.y),u=f.t/.35;c.globalAlpha=(1-u)*f.s;c.beginPath();c.arc(x,y-up,8+u*46*f.s,0,7);c.lineWidth=4*(1-u)+.5;c.strokeStyle='#fff';c.stroke();c.globalAlpha=1}
 if(!RP&&G.phase==='aim'){
  const s=cur(),[X,Y]=toW(s.seat,H.x,BY),[x,y]=w(X,Y),[DX,DY]=dirW(s.seat,Math.sin(H.a),-Math.cos(H.a)),dx=DX*cs-DY*sn,dy=DX*sn+DY*cs,hu=s.ai==null&&mine(G.cur),ok=!hu||clearAt(localBodies(),H.x);
  if(H.p>.02||(hu&&(H.a!==0||H.charge))){
   let best=1e9,hit=null;for(const b of G.bodies){const ox=b.x-X,oy=b.y-Y,u=ox*DX+oy*DY,q=ox*ox+oy*oy-u*u,rr=(R+SR)**2;if(u>0&&q<rr){const t=u-Math.sqrt(rr-q);if(t>0&&t<best){best=t;hit=b}}}
   const tw=(p,d)=>d>1e-6?(B-SR-p)/d:d<-1e-6?(SR-p)/d:1e9,wt=Math.min(tw(X,DX),tw(Y,DY));if(wt<best){best=wt;hit=null}
   const pro=G.pro&&hu;if(pro){best=Math.min(best,90);hit=null}
   c.lineCap='round';c.lineWidth=3;c.strokeStyle='#ffffffe6';c.shadowColor='#000a';c.shadowBlur=4*k;c.setLineDash([9,9]);c.beginPath();c.moveTo(x+dx*SR,y+dy*SR);c.lineTo(x+dx*best,y+dy*best);c.stroke();c.setLineDash([]);
   const gx=x+dx*best,gy=y+dy*best;if(!pro){c.beginPath();c.arc(gx,gy,SR,0,7);c.stroke()}
   const len=!net()&&G.cur===me?40+stats(s.st).a*20:130;
   if(hit&&hu){const[bx,by]=w(hit.x,hit.y);let nx=bx-gx,ny=by-gy;const m=Math.hypot(nx,ny);nx/=m;ny/=m;c.strokeStyle='#ff8a70';c.lineWidth=4;c.beginPath();c.moveTo(bx,by);c.lineTo(bx+nx*len,by+ny*len);c.stroke()}
   c.shadowBlur=0;
   if(H.p>.02){const L=36+H.p*110;c.beginPath();c.moveTo(x-dx*SR,y-dy*SR);c.lineTo(x-dx*L,y-dy*L);c.lineWidth=9;c.strokeStyle=`hsl(${40-H.p*32} 95% ${70-H.p*14}%)`;c.stroke();c.beginPath();c.arc(x,y,SR+9,-Math.PI/2,-Math.PI/2+H.p*6.283);c.lineWidth=6;c.stroke()}
   if(H.mark&&hu){const a=-Math.PI/2+H.mark*6.283;c.beginPath();c.moveTo(x+Math.cos(a)*(SR+3),y+Math.sin(a)*(SR+3));c.lineTo(x+Math.cos(a)*(SR+18),y+Math.sin(a)*(SR+18));c.lineWidth=5;c.strokeStyle='#fff';c.stroke()}
  }else if(hu){c.beginPath();c.arc(x,y,SR+8+(calm?0:2*Math.sin(performance.now()/250)),0,7);c.lineWidth=3;c.strokeStyle='#fff';c.stroke()}
  shd(x,y,SR);solid({k:'s'},x,y,s.st);
  if(!ok){c.beginPath();c.arc(x,y,SR,0,7);c.fillStyle='#e0142cb0';c.fill();c.lineWidth=5;c.strokeStyle='#fff';c.beginPath();c.moveTo(x-8,y-8);c.lineTo(x+8,y+8);c.moveTo(x+8,y-8);c.lineTo(x-8,y+8);c.stroke()}
 }
 for(const f of fx){const d=f.v*f.t*(1-f.t*.45),[x,y]=w(f.x+Math.cos(f.a)*d,f.y+Math.sin(f.a)*d);c.globalAlpha=1-f.t/.8;c.fillStyle=f.c;c.beginPath();c.ellipse(x,y,6,3.5,f.a+f.t*6,0,7);c.fill()}c.globalAlpha=1}
function advance(max){const t=performance.now();let e=Math.min(max,(t-lastT)/1000);lastT=t;while(e>0){const d=Math.min(.05,e);tick(d);e-=d}}
function frame(){advance(net()?1:.05);draw();watch();requestAnimationFrame(frame)}
setInterval(()=>{if(document.hidden&&net())advance(30);if(net()&&N){$('ping').textContent=N.link.rtt?`Connection ${N.link.rtt} ms`:'';}},250); // keep online matches going in a background tab

/* ---------- Boot ---------- */
if(S.live){ // closed the page during an online match: that is a loss
 const l=S.live;S.live=null;if(l.k==='quick'){S.rt=Math.max(100,S.rt+eloGain(S.rt,l.or,false,S.rg));S.rg++}
 S.hist.push({d:l.d,k:l.k,m:l.m,a:0,o:l.o,av:l.av,or:l.or,w:0,s:[0,0],t:0,rt:l.k==='quick'?S.rt:0,x:1,L:newLog()});S.stat.played++;S.stat.run=0;save()}
const invited=()=>/^#join-(\w{5})$/i.exec(location.hash);
function invite(){const m=invited(),c=m&&cleanCode(m[1]);if(!m)return;history.replaceState(null,'',location.pathname+location.search);if(!c||N||inMatch())return;enter(c)}
const sv=readMatch(),inv=invited();
if(sv?.v===2&&sv.G?.seats&&!inv){G=sv.G;me=sv.me;view=vt=cur().ai==null&&G.kind==='local'?cur().seat*Math.PI/2:0;ui();cloth();beginTurn();toast('Welcome back. Match resumed')}
else{demo();show('play');cloth();invite()}
addEventListener('hashchange',invite);
bar();requestAnimationFrame(frame);document.fonts?.ready.then(()=>{if(tab==='rewards')show('rewards')});
if(/^(localhost|127\.0\.0\.1)$/.test(location.hostname))window.game={cam,get G(){return G},get N(){return N},get me(){return me},get S(){return S},H,DO,fire,think,save};
