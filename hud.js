// The player panels beside the board, and the screens before and after a match.
import{points}from'./engine.js';
import{PUCK,ARENA}from'./data.js';
import{avatar}from'./art.js';
import{S}from'./store.js';
import{pct}from'./stats.js';
import{esc,fmt}from'./progress.js';
import{rankOf,badge,titleOf}from'./rank.js';
const rk=s=>rankOf(s.rt,s.gm);
const discs=()=>{const P=PUCK.find(p=>p.id===S.puck);return k=>`background:radial-gradient(circle at 35% 30%,${P[k][0]},${P[k][1]} 60%,${P[k][2]})`};
export function playerCard(G,i,{me,net,off}){const bg=discs(),K=G.kind,s=G.seats[i],T=G.teams[s.team],on=i===G.cur&&G.phase!=='over'&&G.phase!=='done',run=G.logs?.[i]?.run||0;let a='',b='';
 if(K==='practice'){a='Practice';b=`<span class="pts full">${T.got.length} <small>potted</small></span>`}
 else if(K==='gold')a='Golden shot';
 else if(K==='rush'){a=G.chain>1?`Chain x${G.chain}`:'Rush';b=`<span class="pts full">${fmt(G.score)} <small>points</small></span><span class="full tray" role="img" aria-label="Chain ${G.chain} of 5">${[1,2,3,4,5].map(j=>`<i style="flex:1;height:6px;border-radius:6px${j<=G.chain?';background:#e8563c':''}"></i>`).join('')}</span>`}
 else if(K==='trick'){a='Trick shot';b=`<span class="pts full">${G.used} <small>of ${G.par+2} shots used</small></span>`}
 else if(G.mode==='free'){a='First to 160';b=`<span class="pts full">${points(T)} <small>points</small></span><span class="bar full"><i style="width:${Math.min(100,points(T)/1.6)}%"></i></span>`}
 else{const Q=G.queen;a=T.col==='w'?'Light pucks':'Dark pucks';b=`<span class="tray full" role="img" aria-label="${T.got.length} of 9 potted">${Array.from({length:9},(_,j)=>`<i ${j<T.got.length?`style="${bg(T.col)}"`:''}></i>`).join('')}${G.mode==='carrom'&&Q.t===s.team&&Q.s!=='board'?`<i class="q" style="${bg('q')}${Q.s==='pending'?';opacity:.5':''}" title="Queen"></i>`:''}</span>`}
 const R=net&&s.ai==null?rk(i===me?{rt:S.rt,gm:S.rg}:s):null;if(net&&s.ai!=null)a='Computer, '+a.toLowerCase();
 const info=net&&s.ai==null&&i!==me;
 return`<div class="pl${on?' on':''}${off?' off':''}" data-seat="${i}" ${info?`role="button" tabindex="0" data-do="card" data-a="${i}" title="See their record"`:''}><div class="ring">${avatar(s.av)}</div><div><h3>${esc(s.name)}</h3><span class="mini">${a}</span></div>${R?`<div class="full rkl">${badge(R,24)}<span>${R.name}</span><span class="mini">Level ${i===me?S.lvl:s.lvl||1}</span></div>`:''}${b}${on&&run>1&&K!=='practice'&&K!=='trick'?`<span class="full runs">${run} potted in a row</span>`:''}</div>`}
export function report(G){ // side by side numbers for every player
 const L=G.logs,row=(n,f)=>`<tr><td>${n}</td>${L.map(l=>`<td>${f(l)}</td>`).join('')}</tr>`;
 return`<div class="scroll"><table class="cmp"><thead><tr><th></th>${G.seats.map(s=>`<th>${esc(s.name)}</th>`).join('')}</tr></thead><tbody>${row('Pucks potted',l=>l.pot)}${row('Shots',l=>l.sh)}${row('Accuracy',l=>pct(l.hit,l.sh)+'%')}${row('Best visit',l=>l.best)}${row('Fouls',l=>l.foul)}</tbody></table></div>`}
export function flow(G,t){ // how the match swung, shot by shot
 const v=(G.wp||[]).map(p=>t?1-p:p);if(v.length<4)return'';const W=540,H=96,x=i=>i*W/(v.length-1),y=p=>H-p*H,l=v.map((p,i)=>x(i).toFixed(1)+' '+y(p).toFixed(1)).join('L');
 return`<div><div class="row"><h3>How it swung</h3><span class="mini">Your win chance after each shot</span></div><svg viewBox="0 -4 ${W} ${H+8}" role="img" aria-label="Win chance from ${pct(v[0],1)}% to ${pct(v.at(-1),1)}%" style="width:100%;margin-top:8px"><path d="M0 ${H}L${l}L${W} ${H}z" fill="#e8563c" opacity=".16"/><path d="M0 ${H/2}H${W}" stroke="#ffffff33"/><path d="M${l}" fill="none" stroke="#e8563c" stroke-width="2.500" stroke-linejoin="round"/>${v.map((p,i)=>`<rect x="${x(i)-W/v.length/2}" y="0" width="${W/v.length}" height="${H}" fill="transparent" data-tip="${i?`After shot ${i}`:'Start'}: ${pct(p,1)}%"/>`).join('')}</svg></div>`}
export function versus(G,mt,title){const side=t=>`<div class="vside">${G.seats.filter(s=>s.team===t).map(s=>`<div>${avatar(s.av)}${G.kind==='net'&&s.ai==null?`<i class="vb">${badge(rk(s),58)}</i>`:''}<b>${esc(s.name)}</b><span>${s.ai!=null?ARENA[s.ai].tag+' computer':G.kind==='net'?rk(s).name:`Level ${S.lvl}, ${titleOf(S.lvl)}`}</span></div>`).join('')}</div>`,c=G.seats[G.cur];
 return`<div class="vsin">${side(mt)}<div class="vmid"><i>VS</i><span>${esc(title)}</span></div>${side(1-mt)}</div><p>${esc(c.name)} to break${G.mode==='free'?'':`, playing ${G.teams[c.team].col==='w'?'light':'dark'}`}</p>`}
