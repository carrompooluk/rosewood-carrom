// The shop, the strikers page, and every other place where you look at, buy or put on an item.
import{STR,RAR,RCOL,SPRICE,NEED,COST,PUCK,BOARDS,TRAILS,POTS,WEAR}from'./data.js';
import{S}from'./store.js';
import{avatar,encode,decode,codeOf}from'./avatar.js';
import{strImg,puckImg,boardImg,FR,MG,TOT}from'./art.js';
import{shed,move,paintFx,paintTrail,pot,aura}from'./effects.js';
import{SR,R,POCK}from'./engine.js';
import{fmt,day,stats,sdef}from'./progress.js';
import{premiumPage,premiumActs}from'./premium.js';

export const KIND={st:{n:'Striker',all:STR},bd:{n:'Board',all:BOARDS,on:'board'},pk:{n:'Puck set',all:PUCK,on:'puck'},tr:{n:'Striker trail',all:TRAILS,on:'trail'},pe:{n:'Pot effect',all:POTS,on:'pot'},aw:{n:'Character',all:WEAR}};
export const find=(ty,id)=>KIND[ty]?.all.find(x=>x.id===id);
export const has=(ty,id)=>ty==='st'?!!S.own[id]:S[ty].includes(id);
const base=(ty,x)=>ty==='st'?SPRICE[x.r]:x.$,rar=x=>x.r||0;
const wearing=(ty,x)=>ty==='st'?S.st===x.id:ty==='aw'?decode(codeOf(S.av))[x.p]===x.i:S[KIND[ty].on]===x.id;
// Three things are a quarter off each day, the same for every player
function deals(){let h=7;for(const c of day())h=(h*31+c.charCodeAt(0))%2147483647;const L=Object.keys(KIND).flatMap(ty=>KIND[ty].all.filter(x=>rar(x)>0&&rar(x)<4&&!x.how).map(x=>[ty,x])),o=[];while(o.length<3){h=(h*16807)%2147483647;const q=L[h%L.length];if(!o.some(p=>p[0]===q[0]||p[1]===q[1]))o.push(q)}return o}
const deal=(ty,x)=>deals().some(q=>q[0]===ty&&q[1]===x);
export const priceOf=(ty,x)=>deal(ty,x)?Math.round(base(ty,x)*.75/50)*50:base(ty,x);
const goal=x=>{const[v,m]=x.how[1](S);return[Math.min(v,m),m]};
export const canClaim=()=>Object.keys(KIND).some(ty=>KIND[ty].all.some(x=>x.how&&!has(ty,x.id)&&goal(x)[0]>=goal(x)[1]));

/* ---------- Pictures ---------- */
export function art(ty,x,z){
 if(ty==='aw')return`<div class="avx" style="width:${z}px;height:${z}px">${avatar(encode({...decode(codeOf(S.av)),[x.p]:x.i}))}</div>`;
 if(ty==='tr'||ty==='pe')return`<canvas class="stagec" data-an="${ty}:${x.id}" data-z="${z}"></canvas>`;
 if(ty==='st'&&x.r>=4)return`<canvas data-an="st:${x.id}" data-z="${z}"></canvas>`;
 return`<canvas data-${ty}="${x.id}" data-z="${z}"></canvas>`}
const chip=x=>`<span class="rar">${RAR[rar(x)]}</span>`;
function action(ty,x,big){const a=`data-t="${ty}" data-a="${x.id}"`;
 if(has(ty,x.id)){const on=wearing(ty,x);return`<button class="${on?'alt':'go'}" data-do="use" ${a} ${on?'disabled':''}>${on?'In use':ty==='aw'?'Wear':'Use'}</button>`}
 if(x.how){const[v,m]=goal(x);return v>=m?`<button class="go" data-do="claim" ${a}>Claim it</button>`:`<div class="goal"><span class="bar"><i style="width:${v/m*100}%"></i></span><span class="mini">${x.how[0]}: ${fmt(v)} of ${fmt(m)}</span></div>`}
 if(x.buy)return`<button class="alt" data-do="pack" data-a="${x.buy}">See the set</button>`;
 const p=priceOf(ty,x),b=base(ty,x),low=S.coins<p;return`<button class="${low?'alt':'go'}" data-do="buy" ${a} ${low?'disabled':''}><span class="coin"></span> ${p<b?`<s>${fmt(b)}</s> `:''}${fmt(p)}</button>${low&&big?`<span class="mini">${fmt(p-S.coins)} more coins needed</span>`:''}`}
const tile=(ty,x,z=132)=>`<div class="card item${wearing(ty,x)&&has(ty,x.id)?' on':''}${rar(x)===4?' myth':''}" style="--rc:${RCOL[rar(x)]}"><button class="pic" data-do="peek" data-t="${ty}" data-a="${x.id}" aria-label="Look at ${x.n}">${art(ty,x,z)}</button><div class="row"><h3>${x.n}</h3>${chip(x)}</div>${action(ty,x)}</div>`;
const order=(ty,L)=>L.filter(x=>!x.buy||has(ty,x.id)).sort((a,b)=>rar(a)-rar(b)||(base(ty,a)||1e9)-(base(ty,b)||1e9));
const shelf=(ty,z)=>`<div class="grid shelf">${order(ty,KIND[ty].all).map(x=>tile(ty,x,z)).join('')}</div>`;

/* ---------- Pages ---------- */
let V='top';
const TABS=[['top','Showcase'],['vip','Premium'],['bd','Boards'],['pk','Pucks'],['tr','Trails'],['pe','Pot effects'],['aw','Character']];
export function shopPage(){
 const all=Object.keys(KIND).flatMap(ty=>KIND[ty].all.filter(x=>!x.buy).map(x=>[ty,x])),mine=all.filter(([t,x])=>has(t,x.id)).length;
 const head=`<div class="head row"><div><h2>Shop</h2><p>${V==='vip'?'Special sets, sold for real money. They change how things look, never how you play.':'Everything here is bought with coins you win. Only the sets under Premium cost real money.'}</p></div><div class="coll"><b>${mine} of ${all.length}</b><span class="mini">collected</span></div></div><div class="filters"><div class="seg" role="group">${TABS.map(([i,n])=>`<button data-do="shelf" data-a="${i}" aria-pressed="${V===i}">${n}</button>`).join('')}<button data-do="tab" data-a="strikers">Strikers</button></div></div>`;
 if(V==='vip')return head+premiumPage();
 if(V!=='top')return head+(V==='aw'?'<p class="mini" style="margin-bottom:12px">Other players see these online and on the leaderboards. The pictures show them on your own character.</p>':'')+shelf(V,V==='bd'?190:V==='aw'?120:150);
 const M=all.filter(([,x])=>rar(x)===4&&!x.how),n=Math.floor(Date.now()/864e5),[ty,x]=M[n%M.length],how=all.filter(([,x])=>x.how);
 return head+`<div class="card hero myth" style="--rc:${RCOL[4]}"><button class="pic" data-do="peek" data-t="${ty}" data-a="${x.id}" aria-label="Look at ${x.n}">${art(ty,x,ty==='bd'?300:250)}</button><div><span class="rar">${RAR[4]} ${KIND[ty].n.toLowerCase()}</span><h2>${x.n}</h2><p>${ty==='st'?'The rarest strikers glow as they wait and as they fly. You can also find one in a Royal or Gold chest.':ty==='bd'||ty==='pk'?'One of the rarest things in the game. It changes how every match looks to you.':'One of the rarest things in the game, and everyone you play online sees it.'}</p>${action(ty,x,1)}</div></div>
 <div class="row sub"><h3>Today's offers</h3><span class="mini">A quarter off until midnight</span></div><div class="grid shelf">${deals().map(([t,x])=>tile(t,x,150)).join('')}</div>
 <div class="row sub"><h3>Trophies</h3><span class="mini">Coins cannot buy these. Win them.</span></div><div class="grid shelf">${how.map(([t,x])=>tile(t,x,150)).join('')}</div>
 <div class="row sub"><h3>Every Mythic</h3><span class="mini">The rarest of everything</span></div><div class="grid shelf">${M.map(([t,x])=>tile(t,x,150)).join('')}</div>`}
export function strikersPage(){const n=STR.filter(s=>!s.buy&&S.own[s.id]).length;
 return`<div class="head row"><div><h2>Strikers</h2><p>Force hits harder, aim shows a longer guide line, time gives you longer to shoot. Online, every striker plays the same.</p></div><div class="coll"><b>${n} of ${STR.filter(s=>!s.buy).length}</b><span class="mini">collected</span></div></div><div class="grid">${order('st',STR).map(s=>{const o=S.own[s.id],q=stats(s.id),l=o?.l||0,max=l>=4||s.buy;
  return`<div class="card item${S.st===s.id?' on':''}${s.r===4?' myth':''}${o?'':' unowned'}" style="--rc:${RCOL[s.r]}"><button class="pic" data-do="peek" data-t="st" data-a="${s.id}" aria-label="Look at ${s.n}">${art('st',s,132)}</button><div class="row"><h3>${s.n}</h3>${chip(s)}</div>${[['Force',q.f],['Aim',q.a],['Time',q.t]].map(([n,v])=>`<div class="stat">${n}<span class="bar"><i style="width:${Math.min(100,v*9.5)}%"></i></span><b>${Math.round(v*10)}</b></div>`).join('')}
  ${o?`<div class="row">${action('st',s)}${max?`<span class="mini">${s.buy?'Matches your best striker':'Fully upgraded'}</span>`:`<button class="alt" data-do="up" data-a="${s.id}" ${o.c<NEED[l]||S.coins<COST[l]?'disabled':''}>Upgrade, ${fmt(COST[l])}</button>`}</div>${max?'':`<span class="mini">Level ${l+1}, ${o.c} of ${NEED[l]} cards for the next</span>`}`:`${action('st',s)}<span class="mini">Or find it in a chest</span>`}</div>`}).join('')}</div>`}

/* ---------- Moving previews ---------- */
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches,demo=new WeakMap();let going=false,last=0;
export function animate(){if(!going&&document.querySelector('canvas[data-an]')){going=true;last=performance.now();requestAnimationFrame(loop)}}
function loop(now){const L=document.querySelectorAll('canvas[data-an]');if(!L.length){going=false;return}const dt=Math.min(.05,(now-last)/1000);last=now;for(const c of L){const b=c.getBoundingClientRect();if(b.bottom>0&&b.top<innerHeight&&b.width)frame(c,dt,now)}if(calm){going=false;return}requestAnimationFrame(loop)}
function frame(c,dt,now){const d=Math.min(devicePixelRatio||1,2),z=+c.dataset.z,[ty,id]=c.dataset.an.split(':');let q=demo.get(c);if(!q){c.width=c.height=z*d;c.style.width=c.style.height=z+'px';q={L:[],S:[],t:Math.random()*3,g:c.getContext('2d')};demo.set(c,q)}
 const g=q.g;g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,z,z);
 if(ty==='st'){const s=sdef(id),r=z*.32;aura(g,s,z/2,z/2,z*.24,now);g.drawImage(strImg(s,r*d),z/2-r-1,z/2-r-1,r*2+2,r*2+2);return}
 const k=z/(ty==='tr'?190:250),P=PUCK.find(p=>p.id===S.puck),b=Math.round(TOT*k*d),off=ty==='pe'?[MG+FR-62,MG+FR-62]:[245,245];g.save();g.beginPath();g.roundRect(0,0,z,z,16);g.clip();g.scale(k,k);g.drawImage(boardImg(S.board,b),-off[0],-off[1],TOT,TOT);const w=(x,y)=>[x+MG+FR-off[0],y+MG+FR-off[1]];
 const disc=(im,x,y,r)=>{const[a,e]=w(x,y);g.beginPath();g.arc(a+3,e+4,r,0,7);g.fillStyle='#0004';g.fill();g.drawImage(im,a-r,e-r,r*2,r*2)};
 for(let i=0;i<(calm?22:1);i++){const D=calm?.025:dt;q.t+=D;
  if(ty==='tr'){const a=q.t*2.9,p=[C0+Math.sin(a)*66,C0+Math.sin(a*2)*40,calm?now-(21-i)*25:now];shed(q.L,id,q.S.at(-1),p);q.S.push(p);q.S=q.S.filter(s=>now-s[2]<320)}
  else{const T=2.6,o=q.t%T,was=(q.t-D)%T;q.o=o;if(was<.62&&o>=.62||calm&&i===8)pot(q.L,id,...POCK[0])}
  move(q.L,D)}
 if(ty==='tr'){paintTrail(g,id,q.S,w,now);const p=q.S.at(-1);disc(strImg(sdef(S.st),SR*k*d*1.2),p[0],p[1],SR);paintFx(g,q.L,w)}
 else{if(q.o<.62&&!calm){const u=q.o/.62,[x,y]=POCK[0];disc(puckImg(P.w,R*k*d*1.2,P.s,'w'),x+(1-u)*150,y+(1-u)*118,R*(u>.86?(1-u)/.14:1)+.1)}paintFx(g,q.L,w)}
 g.restore()}
const C0=266;

/* ---------- Buttons ---------- */
export function shopActs(h){const{show,dialog,shut,toast,save,snd,tab}=h,again=()=>{if(!h.busy())show(tab(),1)};
 const give=(ty,id)=>{ty==='st'?S.own[id]={l:0,c:0}:S[ty].push(id)},put=(ty,x)=>{if(ty==='st')S.st=x.id;else if(ty==='aw')S.av=encode({...decode(codeOf(S.av)),[x.p]:x.i});else S[KIND[ty].on]=x.id};
 const yours=(ty,x)=>{snd('win');again();dialog(`<div class="vic won"><h2>It's yours!</h2><p>${x.n} is ready to use</p></div><div class="got${rar(x)===4?' myth':''}" style="--rc:${RCOL[rar(x)]}">${art(ty,x,ty==='bd'?280:200)}</div><div class="btns"><button class="go" data-do="close">Lovely</button></div>`)};
 const ACT={
 shelf(a){V=a;show('shop')},
 buy(a,ty){const x=find(ty,a);if(!x||has(ty,a)||x.how||!Number.isFinite(base(ty,x))||S.coins<priceOf(ty,x))return;S.coins-=priceOf(ty,x);give(ty,a);put(ty,x);save();yours(ty,x)},
 claim(a,ty){const x=find(ty,a);if(!x?.how||has(ty,a)||goal(x)[0]<goal(x)[1])return;give(ty,a);put(ty,x);save();yours(ty,x)},
 use(a,ty){const x=find(ty,a);if(!x||!has(ty,a))return;put(ty,x);save();snd('good');shut();again();toast(`${x.n} is on`)},
 peek(a,ty){const x=find(ty,a);if(!x)return;const z=Math.min(ty==='bd'?430:260,innerWidth-110,innerHeight-330);dialog(`<div class="peek${rar(x)===4?' myth':''}" style="--rc:${RCOL[rar(x)]}">${art(ty,x,z)}</div><div class="row"><div><h2>${x.n}</h2><span class="rar">${RAR[rar(x)]} ${KIND[ty].n.toLowerCase()}</span></div></div>${action(ty,x,1)}<button class="alt" data-do="close">Close</button>`,1);
  if(ty==='bd'){const c=document.querySelector('#dlg canvas[data-bd]');if(c)pucks(c,z,x)}}
 };return{...ACT,...premiumActs({...h,shelf:ACT.shelf,wear:x=>x&&put('aw',x)})}}
// A few pucks on the board in the close-up, so you can see how they stand out on it
function pucks(c,z,b){const g=c.getContext('2d'),P=PUCK.find(p=>p.id===S.puck),k=z/TOT,d=Math.min(devicePixelRatio||1,2);for(const[q,x,y]of[['q',370,370],['w',370,336],['b',400,353],['w',400,387],['b',370,404],['w',341,387],['b',341,353],['b',215,250],['w',560,470],['b',470,590],['w',160,430]]){const X=(x+MG+FR)*k,Y=(y+MG+FR)*k,r=R*k;g.beginPath();g.arc(X+1,Y+1.5,r,0,7);g.fillStyle='#0005';g.fill();g.drawImage(puckImg(P[q],r*d*1.5,P.s,q),X-r,Y-r,r*2,r*2);if(b.dk&&q==='b'){g.beginPath();g.arc(X,Y,r,0,7);g.lineWidth=1.2;g.strokeStyle='#ffffff90';g.stroke()}}}
