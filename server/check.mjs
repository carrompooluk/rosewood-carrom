// Plays the server like real players would, and like cheats would. Start it first with: npx wrangler dev
import assert from'node:assert/strict';
import{think,fromW,disc}from'../engine.js';import{applySlim,cleanStart}from'../proto.js';
const U=process.argv[2]||'http://localhost:8787',W=U.replace('http','ws'),IP='10.1.'+Math.floor(Math.random()*250)+'.'+Math.floor(Math.random()*250),wait=ms=>new Promise(r=>setTimeout(r,ms)),ok=(n,v=true)=>{assert.ok(v,n);console.log('  ok  '+n)};
const api=async(p,b,token,method)=>{const r=await fetch(U+'/api/'+p,{method:method||(b?'POST':'GET'),headers:{'content-type':'application/json','cf-connecting-ip':IP,...(token?{authorization:'Bearer '+token}:{})},body:b?JSON.stringify(b):undefined});return{s:r.status,...await r.json()}};
const guest=async(name,x={})=>{const r=await api('guest',{name,av:3,...x});assert.equal(r.s,200,JSON.stringify(r));return{token:r.token,...r.me}};
class P{ // a player with a live connection and, when matched, a seat
 constructor(a){this.a=a;this.got=[]}
 live(){return new Promise(ok=>{this.ws=new WebSocket(W+'/api/live');this.ws.onopen=()=>this.ws.send(JSON.stringify({t:'auth',token:this.a.token}));this.ws.onmessage=e=>{const d=JSON.parse(e.data);this.got.push(d);if(d.t==='ready')ok(this);if(d.t==='go')this.sit(d.code)}})}
 sit(code,o={}){this.code=code;this.tok??=Math.random().toString(36).slice(2)+'abcdefgh';return new Promise(ok=>{const r=this.r=new WebSocket(W+'/api/room/'+code);r.onopen=()=>{r.send(JSON.stringify({t:'hi',token:this.a.token,tok:this.tok,n:-1,...o}));ok(this)};r.onmessage=e=>this.on(JSON.parse(e.data));r.onclose=()=>this.closed=true})}
 send(d){this.r.send(JSON.stringify(d))}
 on(d){this.got.push(d);this.last=d;if(d.t==='start'||d.t==='resume'){this.G=cleanStart({...d,t:'start'});this.me=d.me;this.res=null;this.over=null;setTimeout(()=>this.act(),d.t==='start'?50:20)}
  if(d.t==='end'&&this.G){applySlim(this.G,d.s);this.G.n=d.n+1;this.end=d;if(this.G.over>=0)this.over=this.G.over;else setTimeout(()=>this.act(),20)}
  if(d.t==='rated')this.res=d;if(d.t==='over')this.over=d.w}
 async act(){const G=this.G;if(!this.play||!G||G.over>=0||G.cur!==this.me)return;const n=G.n,S={...G,seats:G.seats.map(s=>({...s,ai:3}))},g=think(S,5,true);let r;if(this.soft)r={value:{x:370,a:3,p:.05}};else while(!(r=g.next()).done);
  // the referee will not take a shot before the last one could have finished, so keep asking until it does
  for(let k=0;k<60&&this.G===G&&G.n===n&&this.r.readyState===1;k++){this.send({t:'shot',n,...r.value});await wait(150)}}}
const until=async(f,ms=60000)=>{const t=Date.now();while(!f()){if(Date.now()-t>ms)return false;await wait(40)}return true};

console.log('Accounts');
const A=await guest('Asha'),B=await guest('Ben'),X=await guest('fuck you'),Y=await guest('<b>hi</b>\u202e');
ok('new players get an ID and start unranked',/^[A-Z0-9]{7}$/.test(A.id)&&A.rank==='Unranked'&&A.id!==B.id);ok('rude names are replaced',X.name.startsWith('Player '));ok('hidden characters are stripped',!Y.name.includes('\u202e'));
ok('nothing works without signing in',(await api('me')).s===401&&(await api('me',null,'x'.repeat(48))).s===401);
ok('weak details are refused',(await api('secure',{user:'a',pass:'longenough1'},A.token)).s===400&&(await api('secure',{user:'asha_1',pass:'short'},A.token)).s===400&&(await api('secure',{user:'asha_1',pass:'asha_1asha_1'},A.token)).s===400);
const uname='asha'+Date.now().toString(36).slice(-6);ok('a username and password can be added',(await api('secure',{user:uname,pass:'correct horse battery'},A.token)).me.user===uname);
ok('usernames cannot be taken twice',(await api('secure',{user:uname.toUpperCase(),pass:'something else 9'},B.token)).error==='That username is taken.');
ok('wrong passwords fail',(await api('login',{user:uname,pass:'nope nope nope'})).s===401&&(await api('login',{user:'nobody_here',pass:'nope nope nope'})).s===401);
const L=await api('login',{user:uname,pass:'correct horse battery'});ok('the right password signs in from anywhere',L.me.id===A.id&&L.token!==A.token);
ok('changing a password needs the old one',(await api('secure',{user:uname,pass:'new password 123'},A.token)).s===401);
ok('signing out ends that session',(await api('logout',{},L.token)).ok&&(await api('me',null,L.token)).s===401);
const pub=await api('player/'+A.id);ok('public profiles hide private details',!('user'in pub)&&!('token'in pub)&&!('rt'in pub)&&!JSON.stringify(pub).includes(uname));
ok('progress is saved, and an older copy cannot replace a newer one',(await api('save',{rev:Date.now(),data:{coins:9}},A.token)).ok&&(await api('save',{rev:Date.now()-5000,data:{coins:1}},A.token)).newer&&(await api('save',null,A.token)).data.coins===9);
ok('nobody can set their own rank',(await api('profile',{name:'Asha',av:3,rating:3000,rt:3000,games:99},A.token)).me.rt===1500);

console.log('Friends');
await api('friend',{id:B.id},A.token);let f=(await api('friends',null,B.token)).friends;ok('a request arrives',f[0].state==='wants'&&f[0].id===A.id);await api('friend',{id:A.id},B.token);f=(await api('friends',null,A.token)).friends;ok('and can be accepted',f[0].state==='friend');

console.log('Ranked');
const a=await new P(A).live(),b=await new P(B).live();ok('friends show as online',(await api('friends',null,A.token)).friends[0].online);
const M='pool';for(const p of[a,b]){p.play=true;p.ws.send(JSON.stringify({t:'queue',mode:M}))}
ok('two players are matched',await until(()=>a.G&&b.G,8000)&&a.code===b.code&&a.me!==b.me);
// cheating
const turn=()=>a.G.cur===a.me?a:b;a.play=b.play=false;await wait(300);const idle=turn()===a?b:a,n0=a.G.n;
idle.send({t:'shot',n:a.G.n,x:370,a:0,p:1});idle.send({t:'end',n:a.G.n,i:a.G.cur,s:{},r:{win:idle.me}});idle.send({t:'over',w:idle.me});await wait(700);ok('playing out of turn, or claiming a win, is ignored',a.G.n===n0&&b.over===null&&a.over===null);
const S3=await new P(X).live();await S3.sit(a.code);await wait(500);ok('strangers cannot join a ranked table',S3.got.some(d=>d.t==='full'));
await wait(2200);const t=turn();t.send({t:'shot',n:t.G.n,x:-500,a:99,p:40});await until(()=>a.G.n>n0,5000);const sh=a.got.findLast(d=>d.t==='shot');ok('impossible shots are pulled back to what is allowed',sh&&sh.x>=150&&sh.x<=590&&sh.p<=1&&Math.abs(sh.a)<=3.15);
ok('both players always see the same board',JSON.stringify(a.end.s)===JSON.stringify(b.end.s));
a.play=b.play=true;a.act();b.act();ok('the match finishes',await until(()=>a.over!==null&&b.over!==null,240000)&&a.over===b.over);
ok('ranks change for both, fairly',await until(()=>a.res&&b.res,3000)&&(a.res.to-a.res.from)*(b.res.to-b.res.from)<0&&a.res.games===1);
const w=a.over===a.G.seats[a.me].team?a:b,l=w===a?b:a;const pw=await api('player/'+w.a.id),pl=await api('player/'+l.a.id);ok('records are kept',pw.won===1&&pl.played===1&&pl.won===0&&pw.form[0].won===true&&pw.pts>pl.pts);
const wk=await api('board/week',null,w.a.token);ok('the weekly board shows them',wk.rows.some(r=>r.id===w.a.id)&&wk.me.n>=1);ok('the rank board waits for five placement matches',!(await api('board/rank')).rows.some(r=>r.id===w.a.id));
a.G=b.G=null;a.send({t:'again'});await wait(150);b.send({t:'again'});ok('a rematch starts',await until(()=>a.G&&b.G,4000));

console.log('Dropped connections');
b.got=[];a.got=[];a.r.close();ok('the other player is told',await until(()=>b.got.some(d=>d.t==='away'),3000));await a.sit(a.code);ok('and can come back to the same match',await until(()=>a.got.some(d=>d.t==='resume')&&b.got.some(d=>d.t==='back'),4000));
b.res=null;a.send({t:'bye'});ok('leaving gives the other player the win',await until(()=>b.over===b.G.seats[b.me].team&&b.res,4000));

console.log('Private rooms');
const c=await new P(await guest('Chloe')).live(),d=await new P(await guest('Dev')).live(),code='ABCD'+'EFGHJKMNPQ'[Date.now()%10];
await c.sit(code,{make:1});c.send({t:'opt',mode:'free'});ok('settings sent straight after opening a room are kept',await until(()=>c.got.some(x=>x.t==='lobby'&&x.mode==='free'),3000));await d.sit(code);ok('friends can join by code',await until(()=>c.got.some(x=>x.p?.length===2),3000));
const z=await new P(X).sit('ZZZZZ');ok('a room that does not exist says so',await until(()=>z.got.some(x=>x.t==='none'),3000));
d.send({t:'go'});await wait(300);ok('only the owner can start',!c.G);c.send({t:'opt',size:4,mode:'carrom'});await wait(200);c.send({t:'go'});ok('computers fill empty seats',await until(()=>c.G?.seats.filter(s=>s.ai!=null).length===2,3000));
c.play=d.play=c.soft=d.soft=true;c.act();d.act();ok('computers take their turns',await until(()=>c.got.some(x=>x.t==='end'&&c.G.seats[x.i].ai!=null),40000));
d.r.close();d.play=false;ok('a computer takes over from someone who never returns',await until(()=>c.got.some(x=>x.t==='bot'),45000));
c.send({t:'bye'});

console.log('Leaving for good');
ok('an account can be deleted',(await api('me',null,Y.token,'DELETE')).ok&&(await api('player/'+Y.id)).s===404&&(await api('me',null,Y.token)).s===401);
let hits=0;for(let i=0;i<14;i++)hits+=(await api('login',{user:uname,pass:'guess number '+i})).s===429;ok('password guessing is stopped',hits>0);
const h=await fetch(U+'/api/hello',{headers:{origin:'https://evil.example'}});ok('other websites cannot use the server',h.status===403);
console.log('\nEverything passed.');process.exit(0);
