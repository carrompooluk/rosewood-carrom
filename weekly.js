// The weekly league: you against 19 computer rivals whose scores build up through the week.
// They are worked out from the week and league name, so they are the same every time you look.
export const TIERS=['Bronze','Silver','Gold','Platinum','Diamond'];
const NAMES=['Meera','Dadu','Iqbal','Zoya','Farhan','Lata','Joseph','Nani','Omar','Priya','Kofi','Elena','Arjun','Sana','Tomasz','Leila','Bilal','Grace','Ravi','Ines','Hamza','Tara','Mateo','Aisha','Viktor','Noor','Dev','Marta','Yusuf','Rosa'];
const LO=[10,60,150,300,500],HI=[380,700,1200,2000,3200];
function rng(s){let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=h+0x6D2B79F5|0;let t=Math.imul(h^h>>>15,1|h);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export function standings(k,tier,me,f){ // f = how much of the week has gone, 0 to 1
 const r=rng(k+'/'+tier),names=[...NAMES];
 const rows=Array.from({length:19},()=>{const n=names.splice(Math.floor(r()*names.length),1)[0],goal=LO[tier]+(HI[tier]-LO[tier])*r()**1.5,days=Array.from({length:7},()=>.3+r()),sum=days.reduce((a,b)=>a+b),av=Math.floor(r()*9);
  const at=Math.min(6.9999,Math.max(0,f)*7),d=Math.floor(at),part=Math.floor((at-d)*6)/6;let done=0;for(let i=0;i<d;i++)done+=days[i];done+=days[d]*(f>=1?1:part);return{n,av,pts:Math.round(goal*done/sum)}});
 rows.push({...me,me:true});return rows.sort((a,b)=>b.pts-a.pts||(b.me?1:0)-(a.me?1:0)).map((x,i)=>({...x,rank:i+1}))}
export const prizeFor=(rank,tier)=>rank===1?{coins:1000*(tier+1),chest:Math.min(3,tier+2)}:rank<=3?{coins:500*(tier+1),chest:Math.min(3,tier+1)}:rank<=8?{coins:250*(tier+1),chest:Math.min(3,tier)}:{coins:0,chest:-1};
export function settle(w,tier,me){const rank=standings(w.k,tier,{...me,pts:w.pts},1).find(x=>x.me).rank;return{rank,tier,...prizeFor(rank,tier),next:rank<=5?Math.min(4,tier+1):rank>15?Math.max(0,tier-1):tier}}
export const weekGone=(now=new Date())=>{const m=new Date(now.getFullYear(),now.getMonth(),now.getDate()-(now.getDay()+6)%7);return Math.min(1,(now-m)/6048e5)};
