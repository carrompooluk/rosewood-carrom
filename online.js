// Talks to the game server: accounts, ranks, friends, matchmaking and tables.
// If there is no server at this address, the game falls back to linking browsers directly (net.js).
import{SERVER}from'./config.js';
import{S,read,write,repair,real,syncPacks}from'./store.js';
const KEY='rosewood-carrom-account';
export const srv={url:null,me:null,friends:[],recent:[],online:0,ready:false,on:{},...read(KEY)&&{token:read(KEY).token,rev:read(KEY).rev||0}};
const keep=()=>write(KEY,srv.token?{token:srv.token,rev:srv.rev}:null);
export const signedIn=()=>!!(srv.url&&srv.me);

export async function api(path,body,method){
 const c=new AbortController(),t=setTimeout(()=>c.abort(),12000);let r,d;
 try{r=await fetch(srv.url+'/api/'+path,{method:method||(body?'POST':'GET'),signal:c.signal,headers:{'content-type':'application/json',...(srv.token?{authorization:'Bearer '+srv.token}:{})},body:body?JSON.stringify(body):undefined});d=await r.json()}
 catch{throw Error('Could not reach the game server. Check your internet and try again.')}finally{clearTimeout(t)}
 if(!r.ok){if(r.status===401&&srv.me&&path!=='login'&&path!=='secure')drop();throw Error(d?.error||'Something went wrong. Try again.')}
 if(d.me&&!path.startsWith('board'))setMe(d.me);if(d.friends)srv.friends=d.friends;return d}
function setMe(m){srv.me=m;S.rt=m.rt;S.rg=m.games;const l=m.seasons?.[0];if(l&&l.tier>=0&&S.sr!==l.sea){S.sr=l.sea;S.srp={rank:l.rank,tier:l.tier}}if(m.packs)syncPacks(m.packs)}
function drop(){srv.token=srv.me=null;srv.friends=[];srv.rev=0;keep();syncPacks([]);const l=srv.live;srv.live=null;l?.close();srv.on.change?.()}

// Is there a server here? Same address as the page, or the one named in config.js.
export async function connect(){
 const base=SERVER||(/\.github\.io$/.test(location.hostname)?'':location.origin);
 if(base)try{const c=new AbortController(),t=setTimeout(()=>c.abort(),7000),r=await fetch(base+'/api/hello',{signal:c.signal}),d=await r.json();clearTimeout(t);if(d.ok){srv.url=base;srv.online=d.online;srv.players=d.players;srv.shop=d.shop;srv.contact=d.contact}}catch{}
 if(srv.url&&srv.token)try{const r=await api('me');srv.recent=r.recent;await pull();api('friends').then(()=>srv.on.change?.()).catch(()=>{});dial()}catch{}
 if(srv.url&&!srv.token)syncPacks([]);srv.ready=true;return!!srv.url}
export async function refresh(){if(!signedIn())return;const r=await api('me');srv.recent=r.recent;await api('friends');srv.on.change?.()}

/* Account */
async function begin(r){srv.token=r.token;srv.me=r.me;keep();dial();await api('friends').catch(()=>{});srv.on.change?.()}
export const face=()=>{const s=real();return{name:s.name,av:s.av,st:s.st,tr:s.trail,lvl:s.lvl}};
export async function signUp(){srv.rev=0;await begin(await api('guest',face()));setMe(srv.me);touch(true)}
export async function signIn(user,pass){const r=await api('login',{user,pass});srv.rev=-1;await begin(r);const got=await pull();S.name=srv.me.name;S.av=srv.me.av;setMe(srv.me);return got}
export async function signOut(){try{await push();await api('logout',{})}catch{}drop()}
export async function erase(){await api('me',undefined,'DELETE');drop()}

/* Progress, kept on the server for signed-in players so it follows them between computers. Newest copy wins. */
let timer=0,busy=false,dirty=false,sent='';
export function touch(soon){if(!srv.token||!srv.url||busy)return;srv.rev=Date.now();keep();dirty=true;if(soon)clearTimeout(timer),timer=0;timer||=setTimeout(()=>{timer=0;push().catch(()=>{})},soon?1500:45000)}
async function push(){if(!signedIn()||!dirty)return;dirty=false;const f=face(),k=JSON.stringify(f);
 if(k!==sent){sent=k;const r=await api('profile',f);if(r.me.name!==S.name){S.name=r.me.name;srv.on.renamed?.()}}
 const r=await api('save',{rev:srv.rev,data:{...real(),live:null}});if(r.newer)await pull()}
async function pull(){const r=await api('save');if(!(r.rev>srv.rev)||!r.data)return false;busy=true;Object.assign(S,repair({...r.data,live:S.live}));setMe(srv.me);srv.rev=r.rev;keep();srv.on.loaded?.();busy=false;return true}
addEventListener('visibilitychange',()=>{if(document.hidden)push().catch(()=>{})});

/* The live line: who is online, matchmaking and invitations */
let tries=0;
function dial(){if(srv.live||!srv.token)return;const w=srv.live=new WebSocket(srv.url.replace(/^http/,'ws')+'/api/live');let beat;
 w.onopen=()=>{w.send(JSON.stringify({t:'auth',token:srv.token}));beat=setInterval(()=>w.readyState===1&&w.send('{"t":"ping"}'),25000)};
 w.onmessage=e=>{let d;try{d=JSON.parse(e.data)}catch{return}if(d.t==='ready'){tries=0;srv.online=d.online;srv.line=true;srv.on.line?.()}else if(d.t==='friends')api('friends').then(()=>{srv.on.friends?.(d);srv.on.change?.()}).catch(()=>{});else srv.on[d.t]?.(d)};
 w.onclose=e=>{clearInterval(beat);srv.line=false;if(srv.live===w){srv.live=null;if(e.code!==4001)setTimeout(dial,Math.min(60000,2000*2**tries++));srv.on.down?.()}}}
export const tellHub=d=>{if(srv.live?.readyState!==1)return false;srv.live.send(JSON.stringify(d));return true};

/* A seat at a table */
export function sit(code){return new Promise((ok,no)=>{const L={kind:'table',code,on:{},rtt:0};let w,beat,seen,dead=false;
 const open=()=>new Promise((ok,no)=>{const s=new WebSocket(srv.url.replace(/^http/,'ws')+'/api/room/'+code),t=setTimeout(()=>{s.close();no(Error('timeout'))},8000);let at=0;
  s.onopen=()=>{clearTimeout(t);w=s;seen=Date.now();clearInterval(beat);beat=setInterval(()=>{if(Date.now()-seen>13000)return gone();at=performance.now();try{s.send('{"t":"ping"}')}catch{}},4000);ok()};
  const gone=()=>{if(w!==s)return;w=null;clearInterval(beat);try{s.close()}catch{}if(!dead)L.on.leave?.()};
  s.onmessage=e=>{seen=Date.now();let d;try{d=JSON.parse(e.data)}catch{return}if(d.t==='pong')L.rtt=Math.max(1,Math.round(performance.now()-at));else if(!dead)L.on.msg?.(d)};
  s.onclose=()=>{clearTimeout(t);no(Error('closed'));gone()}});
 L.send=d=>{if(w?.readyState===1)w.send(JSON.stringify(d.t==='hi'?{...d,token:srv.token||undefined}:d))};L.rejoin=open;
 L.close=bye=>{if(dead)return;if(bye!==false)L.send({t:'bye'});dead=true;clearInterval(beat);const s=w;setTimeout(()=>s?.close(),200)};
 open().then(()=>ok(L),no)})}
