// Connects players' browsers directly to each other (WebRTC, through the PeerJS library).
// Used when there is no game server. One player hosts the room, and the referee (room.js) runs in their browser.
import{BROKER}from'./config.js';
import{newCode}from'./proto.js';
import{Room}from'./room.js';
const PRE='rosewood-carrom-4-',wait=ms=>new Promise(r=>setTimeout(r,ms));

function open(id){return new Promise((ok,no)=>{
 if(!globalThis.Peer||!globalThis.RTCPeerConnection)return no('browser-incompatible');
 const p=new Peer(id,{...BROKER,debug:0}),t=setTimeout(()=>{p.destroy();no('network')},12000);
 const bad=e=>{clearTimeout(t);p.destroy();no(e.type||'network')};
 p.once('error',bad);p.once('open',()=>{clearTimeout(t);p.off('error',bad);p.on('error',()=>{});ok(p)})})}
const guestId=()=>PRE+'g-'+newCode(12);
function dial(p,id,ms=12000){return new Promise((ok,no)=>{
 const c=p.connect(id,{serialization:'json',reliable:true}),end=(f,v)=>{clearTimeout(t);p.off('error',bad);f(v)};
 const bad=e=>end(no,e.type||'network'),t=setTimeout(()=>{c.close();end(no,'timeout')},ms);
 p.on('error',bad);c.once('open',()=>end(ok,c))})}

export class Link{
 constructor(peer,host,code){Object.assign(this,{peer,host,code,conns:new Map(),on:{},dead:false});
  this.beat=setInterval(()=>this.pulse(),2500);
  if(host)peer.on('connection',c=>c.once('open',()=>{if(this.conns.size>7)c.close();else this.add(c)}));
  peer.on('disconnected',()=>{if(!this.dead)setTimeout(()=>{try{if(!this.dead&&!peer.destroyed&&peer.disconnected)peer.reconnect()}catch{}},2000)})}
 add(c){const id=c.connectionId,o={c,seen:Date.now(),rtt:0};this.conns.set(id,o);
  c.on('data',d=>{o.seen=Date.now();if(!d||typeof d!=='object')return;
   if(d.t==='ping')c.send({t:'pong',s:d.s});else if(d.t==='pong')o.rtt=Math.max(1,Math.min(9999,Date.now()-d.s||0));else this.on.msg?.(id,d)});
  c.on('close',()=>this.drop(id));c.on('error',()=>{});c.on('iceStateChanged',s=>{if(s==='failed'||s==='closed')this.drop(id)});this.on.join?.(id);return id}
 drop(id){const o=this.conns.get(id);if(!o)return;this.conns.delete(id);try{o.c.close()}catch{}if(!this.dead)this.on.leave?.(id)}
 pulse(){for(const[id,o]of this.conns){if(Date.now()-o.seen>11000)this.drop(id);else try{o.c.send({t:'ping',s:Date.now()})}catch{}}}
 send(d,{to,except}={}){for(const[id,o]of this.conns)if((to==null||id===to)&&id!==except&&o.c.open)try{o.c.send(d)}catch{}}
 get rtt(){return Math.max(0,...[...this.conns.values()].map(o=>o.rtt))}
 async rejoin(){if(this.peer.destroyed)this.peer=await open(guestId());return this.add(await dial(this.peer,PRE+this.code,6000))}
 close(){if(this.dead)return;this.send({t:'bye'});this.dead=true;clearInterval(this.beat);setTimeout(()=>this.peer.destroy(),350)}
}
export async function hostRoom(code=newCode()){for(let i=0;;i++)try{return new Link(await open(PRE+code),true,code)}catch(e){if(e!=='unavailable-id'||i>3)throw e;code=newCode()}}
export async function joinRoom(code){const p=await open(guestId());try{const c=await dial(p,PRE+code),l=new Link(p,false,code);l.add(c);return l}catch(e){p.destroy();throw e}}

/* Matchmaking without a server: the first player to look waits at an agreed address,
   the next one finds that address taken, knocks, and is handed a private room code. */
export async function findMatch(mode,alive){
 while(alive()){
  for(let s=1;s<=3&&alive();s++){
   const id=PRE+'lobby-'+mode+'-'+s;let p;
   try{p=await open(id)}catch(e){if(e!=='unavailable-id')throw e;const code=await knock(id);if(!alive())return null;if(code)try{return await joinRoom(code)}catch{}continue}
   const link=await greet(p,alive,s===1?Infinity:9000+Math.random()*6000);
   if(link||!alive())return link;break;
  }
  await wait(500+Math.random()*900)}
 return null}
async function knock(id){let p;try{p=await open(guestId());const c=await dial(p,id,7000);
  return await new Promise(ok=>{const t=setTimeout(()=>ok(null),8000),f=v=>{clearTimeout(t);ok(v)};c.on('data',d=>f(typeof d?.go==='string'?d.go.slice(0,5):null));c.on('close',()=>f(null))})}
 catch{return null}finally{const q=p;setTimeout(()=>q?.destroy(),300)}}
function greet(p,alive,ms){return new Promise(ok=>{const t0=Date.now();let busy=false,fin=false;
 const done=v=>{if(fin)return;fin=true;clearInterval(t);ok(v);setTimeout(()=>p.destroy(),v?900:0)};
 const t=setInterval(()=>{if(busy)return;if(!alive()||p.destroyed||Date.now()-t0>ms)done(null);else if(p.disconnected)done(null)},300);
 p.on('connection',c=>c.once('open',async()=>{if(busy)return c.close();busy=true;try{const l=await hostRoom();if(!alive()){l.close();done(null);return}c.send({go:l.code});done(l)}catch{busy=false;c.close()}}))})}
export const WHY={'peer-unavailable':'No room has that code. Check it and try again.','browser-incompatible':'This browser cannot play online. Try the latest Chrome, Edge, Firefox or Safari.',timeout:'Found the room but could not connect. A strict office or school network can cause this.'};
export const why=e=>WHY[e]||'Could not reach the online service. Check your internet and try again.';

/* Both ends look the same to the game: send(message), on.msg(message), on.leave() */
export function guest(l){const W={kind:'guest',code:l.code,on:{},send:d=>l.send(d),get rtt(){return l.rtt},rejoin:()=>l.rejoin(),close:()=>l.close()};l.on.msg=(id,d)=>W.on.msg?.(d);l.on.leave=()=>W.on.leave?.();return W}
export function host(l,o){
 const copy=d=>JSON.parse(JSON.stringify(d)),W={kind:'host',code:l.code,on:{},get rtt(){return l.rtt},close(){clearInterval(t);l.close()},send(d){d=copy(d);d.t==='hi'?R.join('me',d.tok,d.c,d.n):R.message('me',d)}};
 const R=W.room=new Room({...o,send:(id,d)=>id==='me'?queueMicrotask(()=>W.on.msg?.(copy(d))):l.send(d,{to:id})});
 l.on.msg=(id,d)=>d.t==='hi'?R.join(id,d.tok,d.c,Number.isInteger(d.n)?d.n:-1):R.message(id,d);l.on.leave=id=>R.leave(id);
 const t=setInterval(()=>R.tick(),200);return W}
export const wrapLink=(l,o)=>l.host?host(l,o):guest(l);
