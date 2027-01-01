// Levels, coins, cards, badges and the season, plus the small helpers that pages share.
import{ARENA,STR,BADGES,TIER,SEASON}from'./data.js';
import{S}from'./store.js';
import{totals,pct}from'./stats.js';
import{settle}from'./weekly.js';

export const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
export const fmt=n=>Math.round(n).toLocaleString('en-GB'),rnd=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),one=a=>a[rnd(0,a.length-1)];
export const day=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()};
export const week=()=>{const d=new Date();d.setDate(d.getDate()-(d.getDay()+6)%7);const k=d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
 if(S.week.k!==k){if(S.week.k&&S.week.pts>0){S.prize=settle(S.week,S.tier,{n:S.name,av:S.av});S.tier=S.prize.next}S.week={k,pots:0,wins:0,queens:0,pts:0,got:[]}}return S.week};
export const addPts=n=>{const w=week();w.pts=Math.max(0,(w.pts||0)+n)};
export const need=l=>150+l*90,sdef=id=>STR.find(s=>s.id===id)||STR[0],slv=id=>S.own[id]?.l||0;
export const stats=id=>{const s=sdef(id),l=slv(id);if(s.buy)return STR.filter(x=>!x.buy&&S.own[x.id]).map(x=>stats(x.id)).sort((a,b)=>b.f+b.a+b.t-a.f-a.a-a.t)[0];return{f:s.f+l*.6,a:s.a+l*.6,t:s.t+l*.6}};
export const month=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)};
export function season(){const k=month();if(S.season.k!==k)S.season={k,xp:0,got:0};return S.season}
export const tierOf=()=>Math.min(SEASON.length,Math.floor(season().xp/TIER));
export function addXp(n){season().xp+=n;S.xp+=n;let up=0;while(S.xp>=need(S.lvl)){S.xp-=need(S.lvl);S.lvl++;const g=levelGift(S.lvl);S.coins+=g.coins;if(g.chest>=0)S.chests.push(g.chest);up++}return up}
// Every level pays coins, every second one a chest, and every tenth a royal chest.
export const levelGift=l=>({coins:100+Math.min(20,l)*20,chest:l%10===0?3:l%5===0?2:l%2===0?1:-1});
export function giveCard(r){const s=one(STR.filter(s=>s.r===r)),n=r>1?1:rnd(1,3),o=S.own[s.id];if(o){o.c+=n;return{s,n,fresh:false}}S.own[s.id]={l:0,c:n-1};return{s,n,fresh:true}}
export const roll=b=>{const x=Math.random()*100;return x<3+b*3?3:x<14+b*6?2:x<45+b*8?1:0};
export function badges(){const got=BADGES.filter(b=>!S.badges.includes(b[0])&&b[3](S));for(const b of got){S.badges.push(b[0]);S.coins+=200}return got}
export const card=()=>{const t=totals(S.hist);return{name:S.name||'You',av:S.av,st:S.st,tr:S.trail,pe:S.pot,rt:S.rt,gm:S.rg,lvl:S.lvl,pl:S.stat.played,w:S.stat.won,acc:pct(t.hit,t.sh),best:t.best}};

export const cupFee=a=>ARENA[a].fee*2,cupPrize=a=>ARENA[a].fee*12;
export const starHtml=n=>`<span class="stars" role="img" aria-label="${n} of 3 stars">${[1,2,3].map(i=>i<=n?'★':'<s>★</s>').join('')}</span>`;
export const cardHtml=(c)=>`<canvas data-st="${c.s.id}" data-z="76"></canvas><b>${c.s.n}</b><br><span class="mini">${c.fresh?'New striker!':'+'+c.n+' card'+(c.n>1?'s':'')}</span>`;
export const coinHtml=n=>`<span class="coin" style="width:52px;height:52px;margin:12px"></span><br><b>+${fmt(n)}</b><br><span class="mini">coins</span>`;
export const trailSvg=t=>`<svg class="trail" viewBox="0 0 78 44" aria-hidden="true">${t.c.length?t.c.map((c,i)=>`<path d="M${4+i*5} ${32-i*3}Q36 ${34-i*5} 60 ${18+i}" stroke="${c}" stroke-width="${Math.max(2,9-i*2.5)}" stroke-linecap="round" fill="none" opacity="${.45+i*.2}"/>`).join(''):''}<circle cx="62" cy="17" r="11" fill="#f5f6f8"/><circle cx="62" cy="17" r="5" fill="none" stroke="#d93416" stroke-width="2.500"/></svg>`;
