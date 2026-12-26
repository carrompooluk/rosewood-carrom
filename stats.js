// Match records and the sums behind the Stats page. No page access here, so it can be tested on its own.
import{X0,X1}from'./engine.js';
export const newLog=()=>({sh:0,hit:0,pot:0,foul:0,run:0,best:0,q:0,bs:0,bp:0,ms:0,sty:0,pk:[0,0,0,0],pos:Array(8).fill(0).map(()=>[0,0]),pow:Array(5).fill(0).map(()=>[0,0]),from:[]});
// one finished shot: r = result, d = details of the shot (only known in full for your own)
export function logShot(L,r,d){
 if(r.pass){L.run=0;return}
 L.sh++;if(r.foul)L.foul++;if(r.queen)L.q++;
 const own=r.foul?0:r.own;if(own){L.hit++;L.pot+=own;L.run+=own;L.best=Math.max(L.best,L.run)}
 if(!r.again)L.run=0;
 if(!d)return;
 if(d.brk){L.bs++;L.bp+=own}
 L.ms+=d.ms||0;if(own)L.sty+=d.tags?.length||0;
 const i=Math.min(7,Math.max(0,Math.floor((d.x-X0)/(X1-X0)*8))),j=Math.min(4,Math.floor(d.p*5));
 L.pos[i][0]++;L.pow[j][0]++;if(own){L.pos[i][1]++;L.pow[j][1]++}
 if(own)for(const h of d.pots||[]){L.pk[h.p]++;L.from.push(h.c)}
}
export const cell=(x,y)=>Math.min(9,Math.max(0,Math.floor(x/74)))+10*Math.min(9,Math.max(0,Math.floor(y/74)));
export const ONLINE=['quick','room'];
export function pick(h,{who='all',mode='all',last=0}={}){
 let a=h.filter(m=>(who==='all'||(who==='online')===ONLINE.includes(m.k))&&(mode==='all'||m.m===mode));return last?a.slice(-last):a}
export function totals(h){
 const t={...newLog(),n:h.length,won:0,dur:0,streak:0,longest:0,quickest:0,clean:0};t.from=Array(100).fill(0);let run=0;
 for(const m of h){const L=m.L;
  for(const k of['sh','hit','pot','foul','q','bs','bp','ms','sty'])t[k]+=L[k]||0;
  t.best=Math.max(t.best,L.best);t.dur+=m.t||0;
  L.pk.forEach((v,i)=>t.pk[i]+=v);for(const k of['pos','pow'])L[k].forEach((v,i)=>{t[k][i][0]+=v[0];t[k][i][1]+=v[1]});L.from.forEach(c=>{if(t.from[c]!=null)t.from[c]++});
  if(m.w){t.won++;run++;t.longest=Math.max(t.longest,run);if(!L.foul)t.clean++;if(L.sh&&!m.x&&(!t.quickest||L.sh<t.quickest))t.quickest=L.sh}else run=0}
 t.streak=run;return t}
export const pct=(a,b)=>b?Math.round(a/b*100):0;
// six skills, 0 to 100, for the player card
export function skills(h){const t=totals(h),lim=v=>Math.round(Math.min(100,Math.max(0,v))),qs=h.filter(m=>m.m!=='pool'),pots=t.pk.reduce((a,b)=>a+b,0);
 const even=pots?1-t.pk.reduce((a,v)=>a+Math.abs(v/pots-.25),0)/1.5:0;
 return[['Accuracy',lim(pct(t.hit,t.sh)*1.35),'Shots that pot a puck'],['Control',t.sh?lim(100-pct(t.foul,t.sh)*4):0,'Avoiding fouls'],['Runs',h.length?lim(h.reduce((a,m)=>a+m.L.best,0)/h.length/5*100):0,'Pucks in one visit'],
  ['Queen',lim(pct(qs.reduce((a,m)=>a+Math.min(1,m.L.q),0),qs.length)*1.4),'Winning the queen'],['Range',lim(even*100),'Using all four pockets'],['Winning',lim(pct(t.won,t.n)),'Matches won']]}
export function rivals(h){const m=new Map();for(const g of h){if(!ONLINE.includes(g.k))continue;const r=m.get(g.o)||{o:g.o,av:g.av,w:0,l:0,rt:g.or,d:0};g.w?r.w++:r.l++;r.rt=g.or;r.av=g.av;r.d=g.d;m.set(g.o,r)}return[...m.values()].sort((a,b)=>b.w+b.l-a.w-a.l||b.d-a.d)}
/* Ranked rating: the Elo system, moving faster in your first ten matches */
export const eloGain=(me,op,won,games)=>Math.round((games<10?48:28)*((won?1:0)-1/(1+10**((op-me)/400))));
export const LEAGUES=[[0,'Novice'],[950,'Club'],[1100,'County'],[1250,'National'],[1400,'Master'],[1600,'Grandmaster']];
export const league=r=>{let i=0;while(LEAGUES[i+1]&&r>=LEAGUES[i+1][0])i++;return{i,n:LEAGUES[i][1],from:LEAGUES[i][0],to:LEAGUES[i+1]?.[0]}};
