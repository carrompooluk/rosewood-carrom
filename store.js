// Your progress, kept in this browser. Copy the backup code on the Profile page to move it to another one.
import{STR,PUCK,BOARDS,WEEK,TRAILS,SEASON,POTS,WEAR,PACKS,packItems}from'./data.js';
import{cleanAv,randomFace,encode,decode,codeOf}from'./avatar.js';
const KEY='rosewood-carrom-2',MKEY=KEY+'-match';
export const FRESH=()=>({v:2,coins:500,xp:0,lvl:1,name:'You',av:0,own:{ivory:{l:0,c:0}},st:'ivory',pk:['wood'],puck:'wood',bd:['birch'],board:'birch',
 stat:{played:0,won:0,run:0,best:0,pots:0,queens:0,cups:0,gold:0,onw:0,three:0,style:0,rush:0},rt:1500,rg:0,rk:2,sr:'',srp:null,hist:[],badges:[],trick:{},cup:null,live:null,
 day:{},week:{},chests:[],tier:0,prize:null,login:{d:'',n:0},assist:1,mute:false,vol:80,pro:false,cam:true,fx:true,sens:100,tr:['none'],trail:'none',pe:['spark'],pot:'spark',aw:[],season:{k:'',xp:0,got:0},seen:false,menu:{mode:'carrom',who:'bot',arena:0,n:2,om:'carrom'},names:['You','Friend','Third','Fourth']});
export const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
export const write=(k,v)=>{try{v===null?localStorage.removeItem(k):localStorage.setItem(k,JSON.stringify(v))}catch{}};
// Rebuild a save from anything we are given, keeping only values that make sense.
export function repair(d){
 const f=FRESH();if(!d||typeof d!=='object')return f;
 const n=(v,x,lo=0,hi=1e9)=>Number.isFinite(v)?Math.min(hi,Math.max(lo,v)):x,s=(v,x)=>typeof v==='string'?v.slice(0,14):x,ids=(a,l,x)=>Array.isArray(a)?[...new Set([x,...a.filter(i=>l.some(q=>q.id===i))])]:[x];
 for(const k of['coins','xp'])f[k]=Math.round(n(d[k],f[k]));f.lvl=Math.round(n(d.lvl,1,1,999));const up=d.rk===2?0:500;f.rt=Math.round(n(d.rt+up,1500,100,4000));if(typeof d.sr==='string')f.sr=d.sr.slice(0,7);if(d.srp&&typeof d.srp.rank==='string')f.srp={rank:d.srp.rank.slice(0,20),tier:Math.round(n(d.srp.tier,0,0,6))};f.rg=Math.round(n(d.rg,0));f.vol=n(d.vol,80,0,100);
 f.name=s(d.name,'You');f.av=cleanAv(d.av);for(const k of['mute','pro','seen','cam','fx'])if(d[k]!=null)f[k]=!!d[k];f.sens=n(d.sens,100,50,150);f.assist=Math.round(n(d.assist,1,0,2));f.tier=Math.round(n(d.tier,0,0,4));if(typeof d.login?.d==='string')f.login={d:d.login.d.slice(0,10),n:Math.round(n(d.login.n,0))};
 // chests used to be lost if the win screen was closed, so anyone who has won before gets one back
 f.chests=Array.isArray(d.chests)?d.chests.slice(0,99).map(x=>Math.round(n(x,0,0,3))):d.stat?.won>0?[1]:[];if(d.prize&&Number.isFinite(d.prize.rank))f.prize={rank:Math.round(n(d.prize.rank,20,1,20)),tier:Math.round(n(d.prize.tier,0,0,4)),coins:Math.round(n(d.prize.coins,0,0,9999)),chest:Math.round(n(d.prize.chest,-1,-1,3)),next:Math.round(n(d.prize.next,0,0,4))};f.tr=ids(d.tr,TRAILS,'none');f.trail=f.tr.includes(d.trail)?d.trail:'none';f.pe=ids(d.pe,POTS,'spark');f.pot=f.pe.includes(d.pot)?d.pot:'spark';f.aw=ids(d.aw,WEAR,'').slice(1);
 const lk=WEAR.filter(w=>!f.aw.includes(w.id)&&decode(codeOf(f.av))[w.p]===w.i);if(lk.length)f.av=encode({...decode(codeOf(f.av)),...Object.fromEntries(lk.map(w=>[w.p,0]))});if(typeof d.season?.k==='string')f.season={k:d.season.k.slice(0,7),xp:Math.round(n(d.season.xp,0)),got:Math.round(n(d.season.got,0,0,SEASON.length))};
 for(const q of STR){const o=d.own?.[q.id];if(o)f.own[q.id]={l:Math.round(n(o.l,0,0,4)),c:Math.round(n(o.c,0))}}
 f.st=f.own[d.st]?d.st:'ivory';f.pk=ids(d.pk,PUCK,'wood');f.bd=ids(d.bd,BOARDS,'birch');f.puck=f.pk.includes(d.puck)?d.puck:'wood';f.board=f.bd.includes(d.board)?d.board:'birch';
 for(const k in f.stat)f.stat[k]=Math.round(n(d.stat?.[k],0));
 if(Array.isArray(d.names))f.names=f.names.map((x,i)=>s(d.names[i],x));
 if(d.menu&&typeof d.menu==='object'){const m=d.menu,M=['carrom','free','pool'];f.menu={mode:M.includes(m.mode)?m.mode:'carrom',om:M.includes(m.om)?m.om:'carrom',who:['bot','team','local','rush','practice'].includes(m.who)?m.who:'bot',arena:Math.round(n(m.arena,0,0,3)),n:m.n===4?4:2}}
 if(Array.isArray(d.badges))f.badges=d.badges.filter(x=>typeof x==='string'&&/^\w{1,12}$/.test(x));
 if(d.trick)for(let i=0;i<99;i++)if(d.trick[i])f.trick[i]=Math.round(n(d.trick[i],0,0,3));
 for(const k of['box','spin','gold'])if(typeof d.day?.[k]==='string')f.day[k]=d.day[k].slice(0,10);
 if(typeof d.week?.k==='string'&&Array.isArray(d.week.got)){f.week={k:d.week.k.slice(0,10),got:d.week.got.filter(x=>WEEK.some(w=>w[0]===x))};for(const w of WEEK)f.week[w[0]]=Math.round(n(d.week[w[0]],0));f.week.pts=Math.round(n(d.week.pts,0))}
 const p2=(a,l)=>Array.from({length:l},(_,i)=>[0,1].map(j=>Math.round(n(a?.[i]?.[j],0))));
 if(Array.isArray(d.hist))f.hist=d.hist.slice(-400).filter(m=>m&&m.L&&Number.isFinite(m.d)).map(m=>{const L={};for(const k of['sh','hit','pot','foul','best','q','bs','bp','ms','sty'])L[k]=Math.round(n(m.L[k],0));
  L.pk=[0,1,2,3].map(i=>Math.round(n(m.L.pk?.[i],0)));L.pos=p2(m.L.pos,8);L.pow=p2(m.L.pow,5);L.from=(Array.isArray(m.L.from)?m.L.from:[]).slice(0,30).map(c=>Math.round(n(c,0,0,99)));
  return{d:m.d,k:['bot','team','cup','quick','room'].includes(m.k)?m.k:'bot',m:['carrom','free','pool'].includes(m.m)?m.m:'carrom',a:Math.round(n(m.a,0,0,3)),o:s(m.o,'Player'),av:cleanAv(m.av),or:m.or?Math.round(n(m.or+up,0,0,4000)):0,w:m.w?1:0,s:[0,1].map(i=>Math.round(n(m.s?.[i],0))),t:Math.round(n(m.t,0)),rt:m.rt?Math.round(n(m.rt+up,0,0,4000)):0,x:m.x?1:0,L}});
 const c=d.cup;if(c&&Array.isArray(c.p)&&c.p.length===8&&Array.isArray(c.res))f.cup={a:Math.round(n(c.a,0,0,3)),m:['carrom','free','pool'].includes(c.m)?c.m:'carrom',r:Math.round(n(c.r,0,0,3)),out:!!c.out,p:c.p.map(q=>({n:s(q?.n,'Player'),av:cleanAv(q?.av),ai:Math.round(n(q?.ai,0,0,3))})),res:[0,1,2,3].map(i=>(Array.isArray(c.res[i])?c.res[i]:[]).slice(0,8).map(v=>Math.round(n(v,0,0,7))))};
 const l=d.live;if(l&&typeof l==='object')f.live={k:l.k==='quick'?'quick':'room',m:['carrom','free','pool'].includes(l.m)?l.m:'carrom',o:s(l.o,'Player'),av:cleanAv(l.av),or:Math.round(n(l.or,1500,100,4000)),d:n(l.d,0,0,1e14),...(/^\w{5}$/.test(l.code)&&/^\w{16}$/.test(l.tok)?{code:l.code,tok:l.tok}:{})};
 return f}
export const S=repair(read(KEY));if(!read(KEY))S.av=randomFace();
const subs=[];export const onSave=f=>subs.push(f);
// While a premium set is being tried on, `was` holds what you were really wearing, and that is what gets saved.
export const trial={was:null},real=()=>({...S,...trial.was});
export function save(){write(KEY,trial.was?real():S);subs.forEach(f=>f())}
export const saveMatch=v=>write(MKEY,v),readMatch=()=>read(MKEY);
export const backup=()=>{const u=new TextEncoder().encode(JSON.stringify({...real(),live:null}));let o='';for(let i=0;i<u.length;i+=6000)o+=String.fromCharCode(...u.subarray(i,i+6000));return'RC2:'+btoa(o)};
export function restore(code){try{code=code.replace(/\s/g,'');if(!code.startsWith('RC2:'))return false;const d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(code.slice(4)),c=>c.charCodeAt(0))));if(d.v!==2)return false;Object.assign(S,repair(d));save();return true}catch{return false}}
// Premium things come and go with what the server says you have bought.
const PLAIN={bd:['board','birch'],pk:['puck','wood'],tr:['trail','none'],pe:['pot','spark']};
export function syncPacks(owned){if(trial.was)return;for(const p of PACKS){const yes=owned.includes(p.id);for(const[ty,x]of packItems(p.id)){
 if(ty==='st'){if(yes)S.own[x.id]??={l:0,c:0};else{delete S.own[x.id];if(S.st===x.id)S.st='ivory'}continue}
 const has=S[ty].includes(x.id);if(yes){if(!has)S[ty].push(x.id);continue}if(has)S[ty]=S[ty].filter(i=>i!==x.id);
 if(ty==='aw'){const f=decode(codeOf(S.av));if(f[x.p]===x.i)S.av=encode({...f,[x.p]:0})}else if(S[PLAIN[ty][0]]===x.id)S[PLAIN[ty][0]]=PLAIN[ty][1]}}}
