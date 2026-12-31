// The referee. One Room runs one table: who is here, whose turn it is, and what every shot really did.
// Players only send where they aimed and how hard. The Room plays the shot itself, so nobody can invent a result.
// It runs on the game server, and also inside the host's browser when there is no server.
import{newMatch,resolve,passTurn,step,think,vmax,toW,fromW,dirW,BY,DT,clearAt,nearestFree,disc,points}from'./engine.js';
import{slim,cleanCard,cleanShot,PHRASES}from'./proto.js';
import{newLog,logShot}from'./stats.js';
import{BOTS,STR}from'./data.js';
const TURN=25,GRACE=3,BACK=30,INTRO=2.3,MODES=['carrom','free','pool'],r4=v=>Math.round(v*1e4)/1e4;
export class Room{
 constructor(o){Object.assign(this,{mode:'carrom',size:2,quick:false,players:[],state:'lobby',G:null,mix:0,out:[],ready:0,dead:0,bot:null,last:0,made:0,ends:0},o);this.now??=Date.now}
 tell(d,except){for(const p of this.players)if(p.pid&&p.pid!==except)this.send(p.pid,d)}
 lobby(){this.players.forEach((p,i)=>p.pid&&this.send(p.pid,{t:'lobby',mode:this.mode,size:this.size,mix:this.mix,me:i,p:this.players.map(q=>q.c)}))}
 join(pid,tok,card,n=-1,uid=null){
  const old=this.players.find(p=>p.tok===tok);
  if(old){old.pid=pid;old.gone=0;old.quit=false;
   if(this.state==='lobby')this.lobby();
   else{this.send(pid,{...this.opening(old.i),t:'resume',n:this.G.n,left:Math.max(0,Math.round((this.dead-this.now())/1000)-GRACE)});for(const m of this.out)if(m.n>=n&&n>=0)this.send(pid,m);this.tell({t:'back',i:old.i},pid)}
   return true}
  if(this.state!=='lobby'||this.players.length>=(this.quick?2:this.size)||typeof tok!=='string'||tok.length<8){this.send(pid,{t:'full'});return false}
  this.players.push({pid,tok,uid,c:cleanCard(card),i:null,gone:0,quit:false,again:false,said:0});
  if(this.quick&&this.players.length===2)this.start();else this.lobby();return true}
 opening(i){const G=this.G;return{t:'start',mode:G.mode,arena:G.arena,quick:G.quick,seats:G.seats,s:slim(G),me:i}}
 start(){
  const P=this.players.filter(p=>p.pid);if(P.length<2)return;const two=this.size===2,rest=P.slice(1);
  for(let k=0;k<this.mix%Math.max(1,rest.length+(P.length<4?1:0));k++)rest.unshift(rest.pop());
  const slots=two?[0,1]:P.length===2&&this.mix%2?[0,1,2,3]:[0,2,1,3],seats=Array(this.size).fill(null),bots=[...BOTS].sort(()=>Math.random()-.5);
  for(const p of this.players){p.i=null;p.again=false}
  [P[0],...rest].slice(0,this.size).forEach((p,k)=>{p.i=slots[k];seats[p.i]={...p.c,seat:two?p.i*2:p.i,team:p.i%2,ai:null}});
  for(let i=0;i<this.size;i++)seats[i]??={...cleanCard({name:bots[i][0],av:bots[i][1],st:STR[i*2].id,rt:1500}),seat:i,team:i%2,ai:2};
  const G=this.G=newMatch({kind:'net',mode:this.mode,arena:Math.floor(Math.random()*4),quick:this.quick,seats});
  G.cur=Math.floor(Math.random()*this.size);const t=seats[G.cur].team;G.teams[t].col='w';G.teams[1-t].col='b';
  this.logs=seats.map(newLog);this.state='play';this.out=[];this.bot=null;this.made=this.now();this.turn(INTRO);
  for(const p of this.players)if(p.pid&&p.i!=null)this.send(p.pid,this.opening(p.i))}
 turn(wait){this.ready=this.now()+wait*1000;this.dead=this.ready+(TURN+GRACE)*1000;this.bot=null}
 message(pid,d){
  const p=this.players.find(p=>p.pid===pid);if(!p||!d||typeof d.t!=='string')return;const G=this.G;
  if(d.t==='bye'){p.quit=true;return this.leave(pid)}
  if(d.t==='wear'){const pe=p.c.pe=cleanCard({pe:d.pe}).pe;if(p.i!=null&&G?.seats[p.i]?.ai===null){G.seats[p.i].pe=pe;this.tell({t:'wear',i:p.i,pe},pid)}return}
  if(this.state==='lobby'&&!this.quick&&p===this.players[0]){
   if(d.t==='opt'){if(MODES.includes(d.mode))this.mode=d.mode;if((d.size===2||d.size===4)&&this.players.length<=d.size)this.size=d.size;if(d.mix)this.mix=(this.mix+1)%12;return this.lobby()}
   if(d.t==='go')return this.start()}
  if(d.t==='say'){if(p.i==null||!PHRASES[d.k]||this.now()-p.said<900)return;p.said=this.now();return this.tell({t:'say',i:p.i,k:d.k},pid)}
  if(d.t==='again'&&this.state==='over'){p.again=true;this.tell({t:'again',i:p.i},pid);const here=this.players.filter(q=>q.pid);if(here.length>1&&here.every(q=>q.again))this.start();return}
  if(this.state!=='play'||p.i!==G.cur||d.n!==G.n)return;
  const s=cleanShot(d);if(!s)return;
  if(d.t==='aim')this.tell({t:'aim',i:p.i,n:G.n,...s},pid);
  else if(d.t==='shot'&&this.now()>this.ready-2500)this.shoot(s)}
 shoot(s){
  const G=this.G,i=G.cur,S=G.seats[i],bs=G.bodies.map(b=>{const[x,y]=fromW(S.seat,b.x,b.y);return disc(b.k,x,y)});
  let x=r4(s.x);if(!clearAt(bs,x))x=nearestFree(bs,x);const a=r4(s.a),p=r4(s.p),v=Math.max(.06,p)*vmax(5);
  this.push({t:'shot',i,n:G.n,x,a,p});
  const[wx,wy]=toW(S.seat,x,BY),[dx,dy]=dirW(S.seat,Math.sin(a),-Math.cos(a));let n=0;
  G.pots=[];G.foul=false;G.bodies.unshift({k:'s',x:wx,y:wy,vx:dx*v,vy:dy*v});
  while(step(G.bodies,(t,b)=>{if(t==='pot')b.k==='s'?G.foul=true:G.pots.push(b.k)})&&n++<8000);
  G.bodies=G.bodies.filter(b=>b.k!=='s').map(b=>disc(b.k,b.x,b.y));
  const foul=G.foul,q=resolve(G);G.over=q.win;this.result(i,{...q,foul},n*DT+(q.msg?1:.5))}
 push(m){this.out.push(m);if(this.out.length>8)this.out.shift();this.tell(m)}
 result(i,q,wait){
  const G=this.G;logShot(this.logs[i],q,null);G.n++;if(q.win<0&&!q.again)passTurn(G);
  for(const b of G.bodies){b.x=Math.round(b.x*1000)/1000;b.y=Math.round(b.y*1000)/1000}
  this.push({t:'end',i,n:G.n-1,s:slim(G),r:{msg:q.msg,own:q.own,queen:q.queen,win:q.win,again:q.again,foul:!!q.foul,pass:!!q.pass}});
  this.turn(wait);if(G.over>=0)this.end(false)}
 end(early){this.state='over';this.ends++;const G=this.G,sc=t=>G.mode==='free'?points(G.teams[t]):G.teams[t].got.length;
  this.finish?.({mode:G.mode,quick:!!G.quick,early,winner:G.over,score:[sc(0),sc(1)],secs:Math.round((this.now()-this.made)/1000),
   players:this.players.filter(p=>p.i!=null).map(p=>({pid:p.pid,uid:p.uid,team:G.seats[p.i].team,log:{sh:this.logs[p.i].sh,hit:this.logs[p.i].hit,pot:this.logs[p.i].pot,foul:this.logs[p.i].foul,best:this.logs[p.i].best}}))})}
 leave(pid){const p=this.players.find(p=>p.pid===pid);if(!p)return;p.pid=null;
  if(this.state==='play'&&p.i!=null){p.gone=this.now();this.tell({t:'away',i:p.i})}
  else{this.players=this.players.filter(q=>q!==p);if(this.state==='lobby')this.lobby();else this.tell({t:'left',i:p.i})}
  this.tick()}
 // Call often. Handles clocks, computer players and people who have gone.
 tick(){
  const t=this.now(),dt=Math.min(5000,t-(this.last||t));this.last=t;if(this.state!=='play')return;const G=this.G;let away=false;
  for(const p of[...this.players])if(p.gone){
   if(!p.quit&&t-p.gone<BACK*1000){away=true;continue}
   if(G.seats.length===2){if(!this.players.some(q=>q.pid)){G.over=1-G.seats[p.i].team;return this.end(true)}G.over=1-G.seats[p.i].team;this.tell({t:'over',w:G.over,why:p.c.name+(p.quit?' left the match.':' did not come back.')});this.players=this.players.map(q=>q);this.end(true);this.players=this.players.filter(q=>q!==p);return}
   G.seats[p.i].ai=2;this.players=this.players.filter(q=>q!==p);this.tell({t:'bot',i:p.i});if(!this.players.some(q=>q.pid)&&!this.players.some(q=>q.gone)){this.state='over';return}
   if(G.cur===p.i)this.turn(.5)}
  if(away){this.dead+=dt;return}
  if(G.seats[G.cur].ai!=null){
   if(!this.bot){if(t<this.ready+300)return;const g=think({...G,first:G.first},5);let r;while(!(r=g.next()).done);this.bot={at:t,p:r.value,told:0}}
   const b=this.bot,n=G.n,i=G.cur;if(!b.told){b.told=1;this.tell({t:'aim',i,n,x:r4(b.p.x),a:r4(b.p.a),p:0})}
   if(b.told<2&&t-b.at>900){b.told=2;this.tell({t:'aim',i,n,x:r4(b.p.x),a:r4(b.p.a),p:r4(b.p.p)})}
   if(t-b.at>1500)this.shoot(b.p);return}
  if(t>this.dead)this.result(G.cur,{msg:'',own:0,queen:false,win:-1,again:false,pass:true},.8)}
 // when tick is next needed, in milliseconds from now, or null
 next(){if(this.state!=='play')return null;const t=this.now(),G=this.G;if(this.players.some(p=>p.gone))return 1000;if(G.seats[G.cur].ai!=null)return this.bot?250:Math.max(100,this.ready+300-t);return Math.max(100,this.dead-t+50)}
 save(){const{send,finish,now,...o}=this;return JSON.stringify(o)}
}
