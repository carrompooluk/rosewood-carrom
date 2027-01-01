// The game server, for Cloudflare Workers.
//   Hub   one of these: accounts, ranks, leaderboards, friends, matchmaking and who is online.
//   Table one per match: the referee from room.js, wired to the players' connections.
import{DurableObject}from'cloudflare:workers';
import{Room}from'../room.js';
import{cleanCard,cleanCode,newCode}from'../proto.js';
import{cleanAv}from'../avatar.js';
import{START,PLACEMENTS,rate,rankOf,seasonKey,newSeason,weekKey}from'../rank.js';
import{cleanName}from'./names.js';
import{shopMode,pack,dress,special,fits,checkout,signed,meaning,next,LIFE}from'./pay.js';

const json=(d,s=200)=>new Response(JSON.stringify(d),{status:s,headers:{'content-type':'application/json','cache-control':'no-store'}});
const fail=(m,s=400)=>json({error:m},s);
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
const random=n=>hex(crypto.getRandomValues(new Uint8Array(n)));
const sha=async s=>hex(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)));
// Passwords are stretched, never stored. Five rounds of 100,000 (the most the platform allows in one go).
async function stretch(pass,salt){let k=new TextEncoder().encode(pass.normalize('NFKC'));for(let i=0;i<5;i++){const key=await crypto.subtle.importKey('raw',k,'PBKDF2',false,['deriveBits']);k=new Uint8Array(await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:new TextEncoder().encode(salt+':'+i),iterations:100000},key,256))}return hex(k)}
const same=(a,b)=>{let d=a.length^b.length;for(let i=0;i<a.length;i++)d|=a.charCodeAt(i)^b.charCodeAt(i%b.length);return d===0};
const int=(v,lo,hi,d=lo)=>Number.isFinite(+v)?Math.min(hi,Math.max(lo,Math.round(+v))):d;

export default{async fetch(req,env){
 const u=new URL(req.url),o=req.headers.get('origin'),allow=(env.ORIGINS||'').split(',').map(x=>x.trim()).filter(Boolean),mine=!o||o===u.origin||allow.includes(o);
 if(!u.pathname.startsWith('/api/'))return env.ASSETS.fetch(req);
 if(!mine)return fail('Not allowed from this site',403);
 const cors=o?{'access-control-allow-origin':o,'access-control-allow-headers':'authorization,content-type','access-control-allow-methods':'GET,POST,DELETE','access-control-max-age':'86400','vary':'origin'}:{};
 if(req.method==='OPTIONS')return new Response(null,{status:204,headers:cors});
 if(+(req.headers.get('content-length')||0)>400000)return fail('Too large',413);
 const m=/^\/api\/room\/(\w+)$/.exec(u.pathname);let r;
 if(m){const code=cleanCode(m[1]);if(!code)return fail('No such room',404);if(req.headers.get('upgrade')!=='websocket')return fail('Expected a websocket',426);r=await env.TABLE.getByName(code).fetch(req)}
 else r=await env.HUB.getByName('hub').fetch(req);
 if(r.webSocket)return r;const h=new Headers(r.headers);for(const k in cors)h.set(k,cors[k]);return new Response(r.body,{status:r.status,headers:h})}};

const PING=new WebSocketRequestResponsePair('{"t":"ping"}','{"t":"pong"}');

/* ================= Hub ================= */
export class Hub extends DurableObject{
 constructor(ctx,env){super(ctx,env);this.sql=ctx.storage.sql;this.hits=new Map();this.warned=new Map();this.cache=new Map();ctx.setWebSocketAutoResponse(PING);
  this.sql.exec(`create table if not exists accounts(id text primary key,code text unique,name text,av text,st text,tr text,uname text unique,pass text,salt text,made int,seen int,lvl int default 1,
    rating real,rd real,vol real,sea text,games int default 0,peak real default 0,played int default 0,won int default 0,run int default 0,best int default 0,sh int default 0,hit int default 0,pot int default 0,wk text default '',pts int default 0);
   create index if not exists by_rating on accounts(sea,rating desc);create index if not exists by_week on accounts(wk,pts desc);create index if not exists by_wins on accounts(won desc);
   create table if not exists sessions(hash text primary key,id text,made int);create index if not exists by_owner on sessions(id);
   create table if not exists matches(n integer primary key autoincrement,at int,mode text,ranked int,a text,b text,won text,sa int,sb int,da int,db int);
   create index if not exists by_a on matches(a,at);create index if not exists by_b on matches(b,at);
   create table if not exists friends(a text,b text,ok int,primary key(a,b));
   create table if not exists saves(id text primary key,rev int,data text,at int);
   create table if not exists orders(id text primary key,acc text,pack text,amount int,status text,session text,url text,pi text,live int,made int,done int);
   create index if not exists by_buyer on orders(acc);
   create table if not exists seasons(id text,sea text,rating real,games int,primary key(id,sea));`)}
 one(q,...a){return this.sql.exec(q,...a).toArray()[0]}
 limit(key,max,ms){const t=Date.now(),h=(this.hits.get(key)||[]).filter(x=>t-x<ms);if(h.length>=max)return true;h.push(t);this.hits.set(key,h);if(this.hits.size>5000)this.hits.clear();return false}
 async session(id){const token=random(24);this.sql.exec('insert into sessions values(?,?,?)',await sha(token),id,Date.now());this.sql.exec('delete from sessions where id=? and hash not in(select hash from sessions where id=? order by made desc limit 12)',id,id);return token}
 async owner(token){if(typeof token!=='string'||token.length!==48)return null;const s=this.one('select id from sessions where hash=?',await sha(token));return s?this.fresh(s.id):null}
 // Load an account, moving it into the new season or week if one has started since it was last seen.
 fresh(id){const a=this.one('select * from accounts where id=?',id);if(!a)return null;const sea=seasonKey(),wk=weekKey();
  if(a.sea!==sea){if(a.games)this.sql.exec('insert or replace into seasons values(?,?,?,?)',id,a.sea,a.rating,a.games);const n=newSeason(a);Object.assign(a,n,{sea,games:0,peak:0});this.sql.exec('update accounts set rating=?,rd=?,vol=?,sea=?,games=0,peak=0 where id=?',n.rating,n.rd,n.vol,sea,id)}
  if(a.wk!==wk){a.wk=wk;a.pts=0;this.sql.exec('update accounts set wk=?,pts=0 where id=?',wk,id)}return a}
 av=a=>{const n=Number(a.av);return cleanAv(Number.isInteger(n)&&a.av!==''?n:a.av)};
 // What a player has bought. Pretend purchases only count while the shop is in test mode.
 packs(id){return this.sql.exec("select distinct pack from orders where acc=? and status='paid' and live=?",id,shopMode(this.env)==='test'?0:1).toArray().map(x=>x.pack)}
 look(a){const c={av:this.av(a),st:a.st,tr:a.tr};return special(c)?dress(c,this.packs(a.id)):c}
 // What anyone may see about a player
 pub(a){const r=rankOf(a.rating,a.games),c=this.look(a);return{id:a.code,name:a.name,av:c.av,st:c.st,tr:c.tr,lvl:a.lvl,rating:a.games>=PLACEMENTS?Math.round(a.rating):null,games:a.games,rank:r.name,peak:a.peak?rankOf(a.peak).name:null,played:a.played,won:a.won,run:a.run,best:a.best,acc:a.sh?Math.round(a.hit/a.sh*100):0,pot:a.pot,pts:a.wk===weekKey()?a.pts:0}}
 me(a){return{...this.pub(a),rt:Math.round(a.rating),user:a.uname||null,made:a.made,packs:this.packs(a.id),buys:this.sql.exec("select pack,amount,status,made at from orders where acc=? and live=? and status in('paid','refunded','disputed') order by made desc limit 50",a.id,shopMode(this.env)==='test'?0:1).toArray(),seasons:this.sql.exec('select sea,rating,games from seasons where id=? order by sea desc limit 6',a.id).toArray().map(s=>{const r=rankOf(s.rating,s.games);return{sea:s.sea,rank:r.name,tier:r.tier}})}}
 card(a){return cleanCard({name:a.name,...this.look(a),rt:Math.round(a.rating),gm:a.games,pl:a.played,w:a.won,acc:a.sh?a.hit/a.sh*100:0,best:a.best,id:a.code,lvl:a.lvl})}
 online(){const s=new Set();for(const w of this.ctx.getWebSockets()){const a=w.deserializeAttachment();if(a?.id)s.add(a.id)}return s}
 async fetch(req){
  const u=new URL(req.url),p=u.pathname.slice(5),ip=req.headers.get('cf-connecting-ip')||'local',post=req.method==='POST';
  if(p==='live'){if(req.headers.get('upgrade')!=='websocket')return fail('Expected a websocket',426);const pair=new WebSocketPair();this.ctx.acceptWebSocket(pair[1]);pair[1].serializeAttachment({});return new Response(null,{status:101,webSocket:pair[0]})}
  if(p==='hello')return json({ok:1,v:1,shop:shopMode(this.env),contact:this.env.CONTACT||'',online:this.online().size,players:this.one('select count(*) n from accounts').n});
  if(p==='pay/hook'&&post)return this.notice(req);
  if(this.limit('all:'+ip,240,60000))return fail('Too many requests. Wait a moment.',429);
  let b={};if(post)try{b=await req.json()}catch{return fail('Bad request')}if(!b||typeof b!=='object')b={};
  if(p==='guest'&&post){if(this.limit('new:'+ip,20,3600000))return fail('Too many new players from here. Try again later.',429);
   const c=cleanCard(b),id=random(12);let code;do code=newCode(7);while(this.one('select 1 x from accounts where code=?',code));const t=Date.now();
   this.sql.exec('insert into accounts(id,code,name,av,st,tr,made,seen,rating,rd,vol,sea,wk) values(?,?,?,?,?,?,?,?,?,?,?,?,?)',id,code,cleanName(c.name),String(c.av),c.st,c.tr,t,t,START.rating,START.rd,START.vol,seasonKey(),weekKey());
   return json({token:await this.session(id),me:this.me(this.fresh(id))})}
  if(p==='login'&&post){const user=String(b.user||'').trim().toLowerCase();if(this.limit('in:'+ip,12,900000)||this.limit('u:'+user,12,900000))return fail('Too many tries. Wait 15 minutes.',429);
   const a=this.one('select id,pass,salt from accounts where uname=?',user),h=await stretch(String(b.pass||'').slice(0,200),a?.salt||'none');if(!a||!same(h,a.pass))return fail('That username and password do not match.',401);
   return json({token:await this.session(a.id),me:this.me(this.fresh(a.id))})}
  let m;
  if(m=/^board\/(rank|week|wins)$/.exec(p)){const me=await this.owner(this.bearer(req));return json(this.board(m[1],me))}
  if(m=/^player\/(\w{7})$/.exec(p)){const a=this.one('select id from accounts where code=?',m[1]);if(!a)return fail('No such player',404);const f=this.fresh(a.id),me=await this.owner(this.bearer(req));return json({...this.pub(f),online:this.online().has(a.id),form:this.recent(a.id,10),friend:me?this.tie(me.id,a.id):null,you:me?.id===a.id})}
  const a=await this.owner(this.bearer(req));if(!a)return fail('Please sign in again.',401);
  if(p==='me'&&!post&&req.method==='GET'){this.sql.exec('update accounts set seen=? where id=?',Date.now(),a.id);return json({me:this.me(a),recent:this.recent(a.id,20)})}
  if(p==='me'&&req.method==='DELETE'){
   // deleting an account also loses anything bought, so say so once before doing it
   const own=this.packs(a.id).length,t=Date.now();if(own&&!(t-this.warned.get(a.id)<300000)){this.warned.set(a.id,t);return fail(`This also deletes the ${own===1?'set':own+' sets'} you bought with real money, and that cannot be undone. Press again if you are sure.`,409)}
   for(const w of this.socketsOf(a.id))w.close(1000,'deleted');for(const q of['delete from sessions where id=?','delete from saves where id=?','delete from seasons where id=?','delete from accounts where id=?'])this.sql.exec(q,a.id);this.sql.exec('delete from friends where a=? or b=?',a.id,a.id);this.sql.exec("update orders set acc='' where acc=?",a.id);this.sql.exec("update matches set a='' where a=?",a.id);this.sql.exec("update matches set b='' where b=?",a.id);this.cache.clear();return json({ok:1})}
  if(p==='profile'&&post){const c=cleanCard({...b,name:b.name||a.name});this.sql.exec('update accounts set name=?,av=?,st=?,tr=?,lvl=? where id=?',cleanName(c.name),String(c.av),c.st,c.tr,Math.max(1,int(b.lvl,1,999,a.lvl)),a.id);return json({me:this.me(this.fresh(a.id))})}
  if(p==='secure'&&post){const user=String(b.user||'').trim().toLowerCase(),pass=String(b.pass||'');if(!/^[a-z0-9_]{3,16}$/.test(user))return fail('Usernames are 3 to 16 letters, numbers or underscores.');if(pass.length<8||pass.length>200)return fail('Use a password of at least 8 characters.');if(pass.toLowerCase().includes(user))return fail('Your password should not contain your username.');
   if(this.limit('sec:'+a.id,8,3600000))return fail('Too many tries. Wait an hour.',429);if(a.uname&&!same(await stretch(String(b.old||''),a.salt),a.pass))return fail('Your current password is not right.',401);
   const salt=random(16),h=await stretch(pass,salt);const taken=this.one('select id from accounts where uname=?',user);if(taken&&taken.id!==a.id)return fail('That username is taken.');this.sql.exec('update accounts set uname=?,pass=?,salt=? where id=?',user,h,salt,a.id);return json({me:this.me(this.fresh(a.id))})}
  if(p==='logout'&&post){this.sql.exec('delete from sessions where hash=?',await sha(this.bearer(req)));return json({ok:1})}
  if(p==='save'&&post){const d=JSON.stringify(b.data||{});if(d.length>300000)return fail('Too large',413);const old=this.one('select rev from saves where id=?',a.id),rev=int(b.rev,0,1e15);if(old&&old.rev>rev&&!b.force)return json({newer:1});this.sql.exec('insert or replace into saves values(?,?,?,?)',a.id,rev,d,Date.now());return json({ok:1})}
  if(p==='save'){const s=this.one('select rev,data from saves where id=?',a.id);return json(s?{rev:s.rev,data:JSON.parse(s.data)}:{rev:-1})}
  if(p==='pay/start'&&post)return this.buy(a,b,this.env.SITE||u.origin);
  if(p==='pay/order'&&post){const o=this.one('select pack,status from orders where id=? and acc=?',String(b.id||''),a.id);if(!o)return fail('No such order',404);return json({pack:o.pack,status:o.status==='making'?'open':o.status,me:this.me(a)})}
  if(p==='friends'){return json({friends:this.friends(a.id)})}
  if(p==='friend'&&post){if(this.limit('fr:'+a.id,60,3600000))return fail('Too many requests. Try again later.',429);const o=this.one('select id,name from accounts where code=?',String(b.id||'').toUpperCase().replace(/[^A-Z0-9]/g,''));if(!o)return fail('No player has that ID.',404);if(o.id===a.id)return fail('That is your own ID.');
   if(b.drop)this.sql.exec('delete from friends where (a=? and b=?) or (a=? and b=?)',a.id,o.id,o.id,a.id);
   else{if(this.one('select count(*) n from friends where a=?',a.id).n>=200)return fail('Your friends list is full.');const back=this.one('select 1 x from friends where a=? and b=?',o.id,a.id);this.sql.exec('insert or replace into friends values(?,?,?)',a.id,o.id,back?1:0);if(back)this.sql.exec('update friends set ok=1 where a=? and b=?',o.id,a.id);this.tell(o.id,{t:'friends',from:a.name,ok:!!back})}
   return json({friends:this.friends(a.id)})}
  return fail('Not found',404)}
 /* Purchases. See pay.js */
 async buy(a,b,site){
  const mode=shopMode(this.env),p=pack(b.pack);if(mode==='off')return fail('Nothing is on sale at the moment.');if(!p)return fail('That is not for sale.');
  if(b.adult!==true||b.now!==true)return fail('Please tick both boxes first.');if(!a.uname)return fail('Add a username and password first, so you cannot lose what you buy.');
  if(this.packs(a.id).includes(p.id))return fail('You already have this.');
  // one payment page at a time for each set, so nobody can pay twice
  const t=Date.now(),live=mode==='live'?1:0,o=this.one("select * from orders where acc=? and pack=? and live=? and status in('making','open') order by made desc limit 1",a.id,p.id,live),age=o?t-o.made:0;
  if(o&&age<LIFE+60000){if(o.url&&age<LIFE-180000)return json({url:o.url});return fail(o.url?'Your last payment page is about to close. Try again in a few minutes.':'One moment. Try again in a few seconds.',429)}
  if(this.limit('buy:'+a.id,10,3600000))return fail('Too many tries. Wait an hour.',429);
  const id=random(12);this.sql.exec('insert into orders values(?,?,?,?,?,?,?,?,?,?,?)',id,a.id,p.id,p.p,'making','','','',live,t,0);
  try{const s=await checkout(this.env,{order:id,p,site});this.sql.exec("update orders set session=?,url=?,status=case when status='making' then 'open' else status end where id=?",s.id,s.url,id);return json({url:s.url})}
  catch{this.sql.exec("delete from orders where id=? and status='making'",id);return fail('The payment page could not be opened. You have not been charged. Try again soon.',502)}}
 // Stripe tells us about payments here. Anything not signed by them is refused.
 async notice(req){const raw=await req.text();if(!(await signed(raw,req.headers.get('stripe-signature'),this.env.STRIPE_HOOK)))return fail('Not signed',400);
  let ev;try{ev=JSON.parse(raw)}catch{return fail('Bad request')}const m=meaning(ev),live=shopMode(this.env)==='live'?1:0;if(!m||(ev.livemode?1:0)!==live)return json({ok:1});
  const[by,to]=m,o=this.one('select * from orders where id=? and live=?',by.order,live)||(by.pi?this.one('select * from orders where pi=? and live=?',by.pi,live):null);if(!o||(by.session&&o.session&&by.session!==o.session))return json({ok:1});
  const s=next(o.status,to);this.sql.exec("update orders set status=?,pi=case when ?<>'' then ? else pi end,done=? where id=?",s,by.pi,by.pi,Date.now(),o.id);if(s!==o.status&&o.acc){this.cache.clear();this.tell(o.acc,{t:'packs'})}return json({ok:1})}
 bearer(req){return(req.headers.get('authorization')||'').replace(/^Bearer /,'')}
 tie(a,b){const x=this.one('select ok from friends where a=? and b=?',a,b),y=this.one('select 1 x from friends where a=? and b=?',b,a);return x?.ok?'friend':x?'sent':y?'wants':'none'}
 friends(id){const on=this.online(),row=(o,s)=>{const f=this.fresh(o);return f?{...this.pub(f),online:on.has(o),state:s}:null};
  return[...this.sql.exec('select b,ok from friends where a=?',id).toArray().map(x=>row(x.b,x.ok?'friend':'sent')),...this.sql.exec('select a from friends where b=? and ok=0 and a not in(select b from friends where a=?)',id,id).toArray().map(x=>row(x.a,'wants'))].filter(Boolean).sort((a,b)=>b.online-a.online||a.name.localeCompare(b.name))}
 recent(id,n){return this.sql.exec('select * from matches where a=? or b=? order by at desc limit ?',id,id,n).toArray().map(m=>{const A=m.a===id,o=this.one('select code,name,av from accounts where id=?',A?m.b:m.a);return{at:m.at,mode:m.mode,ranked:!!m.ranked,won:m.won===id,me:A?m.sa:m.sb,them:A?m.sb:m.sa,delta:A?m.da:m.db,vs:o?{id:o.code,name:o.name,av:this.av(o)}:null}})}
 board(kind,me){const sea=seasonKey(),wk=weekKey();let c=this.cache.get(kind);
  if(!c||Date.now()-c.at>15000){const q={rank:['select * from accounts where sea=? and games>=? order by rating desc limit 100',sea,PLACEMENTS],week:['select * from accounts where wk=? and pts>? order by pts desc limit 100',wk,0],wins:['select * from accounts where won>? and played>=? order by won desc,played limit 100',0,1]}[kind];c={at:Date.now(),rows:this.sql.exec(...q).toArray().map((a,i)=>({...this.pub(a),n:i+1}))};this.cache.set(kind,c)}
  let mine=null;if(me){const n=kind==='rank'?me.games>=PLACEMENTS?this.one('select count(*) n from accounts where sea=? and games>=? and rating>?',sea,PLACEMENTS,me.rating).n+1:null:kind==='week'?me.pts?this.one('select count(*) n from accounts where wk=? and pts>?',wk,me.pts).n+1:null:me.won?this.one('select count(*) n from accounts where won>?',me.won).n+1:null;mine={...this.pub(me),n}}
  return{kind,rows:c.rows,me:mine,season:sea,week:wk}}
 tell(id,d){for(const w of this.socketsOf(id))try{w.send(JSON.stringify(d))}catch{}}
 /* live connection: online status, matchmaking, invitations */
 async webSocketMessage(ws,raw){
  let d;try{if(raw.length>2000)return;d=JSON.parse(raw)}catch{return}const at=ws.deserializeAttachment()||{};
  if(d.t==='auth'){const a=await this.owner(d.token);if(!a){ws.send('{"t":"signin"}');return ws.close(4001,'sign in')}
   // the tag lets us find a player's connections again after the server has slept
   const pair=at.id;if(!pair){ws.serializeAttachment({id:a.id,name:a.name})}ws.send(JSON.stringify({t:'ready',online:this.online().size}));return}
  if(!at.id)return;
  if(d.t==='queue'&&['carrom','free','pool'].includes(d.mode)){const a=this.fresh(at.id);ws.serializeAttachment({...at,q:{mode:d.mode,at:Date.now(),r:a.rating}});this.pair();await this.wake()}
  else if(d.t==='cancel')ws.serializeAttachment({...at,q:null});
  else if(d.t==='invite'){const o=this.one('select id from accounts where code=?',String(d.to||''));if(!o||this.tie(at.id,o.id)!=='friend'||!cleanCode(d.code)||this.limit('inv:'+at.id,20,60000))return;const a=this.fresh(at.id);this.tell(o.id,{t:'invite',code:cleanCode(d.code),from:this.pub(a)})}}
 socketsOf(id){return this.ctx.getWebSockets().filter(w=>w.deserializeAttachment()?.id===id&&w.readyState===1)}
 webSocketClose(ws,c){try{ws.close(c===1005?1000:c)}catch{}}
 webSocketError(){}
 waiting(){return this.ctx.getWebSockets().map(w=>({w,a:w.deserializeAttachment()})).filter(x=>x.a?.q&&x.w.readyState===1).sort((x,y)=>x.a.q.at-y.a.q.at)}
 // Match the longest-waiting player with the closest rating. The gap allowed grows the longer they wait.
 pair(){const t=Date.now(),L=this.waiting();const used=new Set();
  for(const x of L){if(used.has(x.a.id))continue;const q=x.a.q;let best=null,gap=1e9;
   for(const y of L){if(y.a.id===x.a.id||used.has(y.a.id)||y.a.q.mode!==q.mode)continue;const g=Math.abs(y.a.q.r-q.r),w=Math.max(t-q.at,t-y.a.q.at)/1000;if(g<150+w*45&&g<gap){gap=g;best=y}}
   if(!best)continue;used.add(x.a.id).add(best.a.id);this.ctx.waitUntil(this.seat(x,best,q.mode))}}
 async seat(x,y,mode){for(const z of[x,y])z.w.serializeAttachment({...z.a,q:null});const code=newCode();await this.env.TABLE.getByName(code).prepare({quick:true,mode,uids:[x.a.id,y.a.id]});for(const z of[x,y])try{z.w.send(JSON.stringify({t:'go',code}))}catch{}}
 async wake(){if(this.waiting().length>1&&!(await this.ctx.storage.getAlarm()))await this.ctx.storage.setAlarm(Date.now()+2000)}
 async alarm(){this.pair();await this.wake()}
 /* called by tables */
 async who(token){const a=await this.owner(token);return a?{id:a.id,card:this.card(a),packs:this.packs(a.id)}:null}
 report(r){ // a finished match between real players: records, and ranks if it was a ranked one
  const P=r.players.map(p=>({...p,a:p.uid?this.fresh(p.uid):null})),out={};const A=P.find(p=>p.team===0&&p.a),B=P.find(p=>p.team===1&&p.a),t=Date.now();
  if(!A||!B||A.a.id===B.a.id)return out;
  // the same two people can only move each other's rank a few times a day, which stops rank farming
  const lately=this.one('select count(*) n from matches where ranked=1 and at>? and ((a=? and b=?) or (a=? and b=?))',t-864e5,A.a.id,B.a.id,B.a.id,A.a.id).n,ranked=r.quick&&r.players.length===2&&lately<6;
  const res=new Map();if(ranked){res.set(A,rate(A.a,B.a,r.winner===0?1:0));res.set(B,rate(B.a,A.a,r.winner===1?1:0))}
  const d=p=>ranked?Math.round(res.get(p).rating)-Math.round(p.a.rating):0;
  this.sql.exec('insert into matches(at,mode,ranked,a,b,won,sa,sb,da,db) values(?,?,?,?,?,?,?,?,?,?)',t,r.mode,ranked?1:0,A.a.id,B.a.id,(r.winner===0?A:B).a.id,r.score[0],r.score[1],d(A),d(B));
  for(const p of P){if(!p.a)continue;const w=p.team===r.winner?1:0,a=p.a,L=p.log,run=w?a.run+1:0,before=rankOf(a.rating,a.games),pts=(r.quick?w?30:10:w?10:3)+(ranked&&w?Math.max(0,Math.min(20,Math.round((P.find(q=>q!==p).a.rating-a.rating)/20))):0);
   this.sql.exec('update accounts set played=played+1,won=won+?,run=?,best=max(best,?),sh=sh+?,hit=hit+?,pot=pot+?,pts=pts+?,seen=? where id=?',w,run,run,L.sh,L.hit,L.pot,pts,t,a.id);
   if(ranked){const n=res.get(p),g=a.games+1;this.sql.exec('update accounts set rating=?,rd=?,vol=?,games=?,peak=case when ?>=? then max(peak,?) else peak end where id=?',n.rating,n.rd,n.vol,g,g,PLACEMENTS,n.rating,a.id);out[a.id]={from:Math.round(a.rating),to:Math.round(n.rating),games:g,was:before.name,now:rankOf(n.rating,g).name,pts}}
   else out[a.id]={pts}}
  this.cache.clear();return out}
}

/* ================= Table ================= */
export class Table extends DurableObject{
 constructor(ctx,env){super(ctx,env);ctx.setWebSocketAutoResponse(PING);this.room=null;ctx.blockConcurrencyWhile(async()=>{const s=await ctx.storage.get('room');this.uids=await ctx.storage.get('uids')||null;if(s)this.open(JSON.parse(s))})}
 open(o={}){this.room=new Room({...o,send:(pid,d)=>{for(const w of this.ctx.getWebSockets())if(w.deserializeAttachment()?.pid===pid)try{w.send(JSON.stringify(d))}catch{}},finish:r=>this.ctx.waitUntil(this.finish(r))});return this.room}
 async prepare(o){this.uids=o.uids;await this.ctx.storage.put('uids',o.uids);this.open({quick:o.quick,mode:o.mode});await this.keep()}
 async fetch(){const pair=new WebSocketPair();if(this.ctx.getWebSockets().length>12)return fail('Room is full',429);this.ctx.acceptWebSocket(pair[1]);pair[1].serializeAttachment({pid:random(6)});return new Response(null,{status:101,webSocket:pair[0]})}
 // One thing at a time: joining asks the Hub who you are, and nothing else may happen to the table meanwhile.
 line(f){return this.busy=(this.busy||Promise.resolve()).then(f).catch(e=>console.error(e))}
 webSocketMessage(ws,raw){return this.line(()=>this.hear(ws,raw))}
 webSocketClose(ws,c){return this.line(()=>this.shut(ws,c))}
 webSocketError(ws){return this.line(()=>this.shut(ws,1011))}
 alarm(){return this.line(()=>this.ring())}
 async hear(ws,raw){
  let d;try{if(typeof raw!=='string'||raw.length>4000)return;d=JSON.parse(raw)}catch{return}if(!d||typeof d!=='object')return;const at=ws.deserializeAttachment();
  if(d.t==='hi'){if(at.in)return;
   if(!this.room){if(!d.make){ws.send('{"t":"none"}');return ws.close(4004,'no room')}this.open()}
   const w=d.token?await this.env.HUB.getByName('hub').who(d.token):null;
   if(this.uids&&(!w||!this.uids.includes(w.id))){ws.send('{"t":"full"}');return}
   // one account cannot sit twice at a table, except to come back
   if(w&&this.room.players.some(p=>p.uid===w.id&&p.tok!==d.tok)){const p=this.room.players.find(p=>p.uid===w.id);if(p.pid){ws.send('{"t":"full"}');return}p.tok=d.tok}
   at.in=true;at.packs=w?.packs||[];ws.serializeAttachment(at);if(!this.room.join(at.pid,String(d.tok||'').slice(0,40),dress(w?w.card:cleanCard(d.c),at.packs),Number.isInteger(d.n)?d.n:-1,w?.id||null)){at.in=false;ws.serializeAttachment(at)}}
  else if(this.room&&at.in){if(d.t==='wear'&&!fits('pe',d.pe,at.packs||[]))return;this.room.message(at.pid,d);if(d.t==='aim')return}
  await this.keep()}
 async shut(ws,c){const at=ws.deserializeAttachment();try{ws.close(c===1005||c===1006?1000:c)}catch{}if(at?.in&&this.room){this.room.leave(at.pid);await this.keep()}}
 async keep(){if(!this.room)return;const n=this.room.next();if(n===null&&!this.room.players.some(p=>p.pid)&&!this.uids?.length){clearTimeout(this.timer);await this.ctx.storage.deleteAll();this.room=this.key=null;return}
  // short waits use a timer; the alarm is there in case the server is restarted. Only write when something changed.
  clearTimeout(this.timer);if(n!==null&&n<3000)this.timer=setTimeout(()=>this.ctx.waitUntil(this.line(()=>{this.room?.tick();return this.keep()})),n);
  const R=this.room,key=[R.state,R.G?.n,R.mode,R.size,R.mix,R.ends,...R.players.map(p=>[p.tok,p.pid,p.gone,p.quit,p.again,p.i])].join();if(key===this.key)return;this.key=key;
  await this.ctx.storage.put('room',R.save());await this.ctx.storage.setAlarm(Date.now()+(n===null?1800000:n<3000?n+4000:n))}
 async ring(){if(!this.room)return;if(this.room.next()===null){if(!this.room.players.some(p=>p.pid)){clearTimeout(this.timer);await this.ctx.storage.deleteAll();this.room=this.key=null;this.uids=null}return}this.key=null;this.room.tick();await this.keep()}
 async finish(r){const res=await this.env.HUB.getByName('hub').report(r);for(const p of r.players)if(p.uid&&p.pid)this.room.send(p.pid,{t:'rated',...(res[p.uid]||{})})}
}
