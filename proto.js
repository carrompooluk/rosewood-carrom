// The messages players' browsers send each other. Everything that arrives is checked here before the game uses it.
import{B,R,rack,newMatch,disc}from'./engine.js';
import{STR,TRAILS,POTS}from'./data.js';
import{cleanAv}from'./avatar.js';

const num=(v,lo,hi,d=lo)=>Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):d;
const int=(v,lo,hi,d=lo)=>Math.round(num(v,lo,hi,d));
const txt=(v,n)=>String(v??'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,n);
export const r3=v=>Math.round(v*1000)/1000;
const LET='ABCDEFGHJKMNPQRSTUVWXYZ23456789';
export const newCode=(n=5)=>Array.from(crypto.getRandomValues(new Uint32Array(n)),v=>LET[v%LET.length]).join('');
export const cleanCode=v=>{const c=String(v??'').toUpperCase().replace(/[^A-Z0-9]/g,'');return (c.length===5)&&[...c].every(x=>LET.includes(x))?c:null};
export const PHRASES=['Nice shot','Unlucky','Good game','Thanks','Wow','Your turn','Rematch?','Well played'];

/* What other players see about you */
export function cleanCard(d){d=d&&typeof d==='object'?d:{};
 return{name:txt(d.name,14)||'Player',av:cleanAv(d.av),st:STR.some(s=>s.id===d.st)?d.st:'ivory',tr:TRAILS.some(s=>s.id===d.tr)?d.tr:'none',pe:POTS.some(s=>s.id===d.pe)?d.pe:'spark',
  rt:int(d.rt,100,4000,1500),gm:int(d.gm,0,1e6),lvl:int(d.lvl,1,999,1),id:/^[A-Z0-9]{7}$/.test(d.id)?d.id:'',pl:int(d.pl,0,1e6),w:int(d.w,0,1e6),acc:int(d.acc,0,100),best:int(d.best,0,99)}}
export function cleanSeat(d){const c=cleanCard(d);c.seat=int(d?.seat,0,3);c.team=int(d?.team,0,1);c.ai=d?.ai==null?null:int(d.ai,0,3);return c}

/* Small form of the board: what both sides must agree on */
export const slim=G=>({b:G.bodies.filter(b=>b.k!=='s').map(b=>[b.k,r3(b.x),r3(b.y)]),t:G.teams.map(t=>t.col+t.got.join('')),q:[G.queen.s,G.queen.t],c:G.cur,f:!!G.first,o:G.over,n:G.n});
export function applySlim(G,d){
 if(!d||!Array.isArray(d.b)||d.b.length>19||!Array.isArray(d.t)||d.t.length!==2||!Array.isArray(d.q))return false;
 const bodies=[];
 for(const p of d.b){if(!Array.isArray(p)||!['w','b','q'].includes(p[0])||!Number.isFinite(p[1])||!Number.isFinite(p[2]))return false;bodies.push(disc(p[0],num(p[1],R,B-R),num(p[2],R,B-R)))}
 const teams=d.t.map(t=>({col:String(t)[0]==='b'?'b':'w',got:[...String(t).slice(1,20)].filter(k=>'wbq'.includes(k))}));
 G.bodies=bodies;G.teams=teams;G.queen={s:['board','pending','done'].includes(d.q[0])?d.q[0]:'board',t:int(d.q[1],-1,1)};
 G.cur=int(d.c,0,G.seats.length-1);G.first=!!d.f;G.over=int(d.o,-1,1,-1);G.n=int(d.n,0,1e5);return true}
export function cleanStart(d){
 if(!d||!Array.isArray(d.seats)||![2,4].includes(d.seats.length))return null;
 const G=newMatch({kind:'net',mode:['carrom','free','pool'].includes(d.mode)?d.mode:'carrom',arena:int(d.arena,0,3),quick:!!d.quick,seats:d.seats.map(cleanSeat)});
 return applySlim(G,d.s)?G:null}
export function cleanShot(d){return[d?.x,d?.a,d?.p].every(Number.isFinite)?{x:num(d.x,150,590),a:num(d.a,-3.1416,3.1416),p:num(d.p,0,1)}:null}
export function cleanResult(d){d=d||{};return{msg:txt(d.msg,70),own:int(d.own,0,19),queen:!!d.queen,win:int(d.win,-1,1,-1),again:!!d.again,foul:!!d.foul,pass:!!d.pass}}
