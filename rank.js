// The ranking system. Skill is measured with Glicko-2, which also tracks how sure it is about you,
// so new players move quickly and settled players move gently. Ranks are a readable view of that number.
export const TIERS=[['Bronze','#c98a5a','#6f4122'],['Silver','#c3cedb','#5f6f84'],['Gold','#ffcf5c','#a36a0d'],['Platinum','#7fe3dc','#1d7c86'],['Diamond','#8fb4ff','#3a4fd0'],['Master','#d79bff','#6d28b8'],['Grandmaster','#ff8a6b','#b3160a']];
export const PLACEMENTS=5,START={rating:1500,rd:300,vol:.06};
const BASE=1140,STEP=60,DIV=['III','II','I'];
export function rankOf(rating,games=PLACEMENTS){
 if(games<PLACEMENTS)return{tier:-1,div:0,name:'Unranked',pts:0,left:PLACEMENTS-games,index:-1,next:null};
 if(rating>=2220)return{tier:6,div:0,name:'Grandmaster',pts:Math.round(rating-2220),index:16,next:null};
 if(rating>=2040)return{tier:5,div:0,name:'Master',pts:Math.round((rating-2040)/1.8),index:15,next:'Grandmaster'};
 const i=Math.max(0,Math.min(14,Math.floor((rating-BASE)/STEP))),tier=Math.floor(i/3),div=i%3,lo=BASE+i*STEP;
 return{tier,div:div+1,name:TIERS[tier][0]+' '+DIV[div],pts:Math.max(0,Math.min(99,Math.floor((rating-lo)/STEP*100))),index:i,next:i===14?'Master':TIERS[Math.floor((i+1)/3)][0]+' '+DIV[(i+1)%3]}}
/* One match, for one player. won is 1 or 0. Glicko-2, Glickman 2013. */
export function rate(me,op,won){
 const S=173.7178,mu=(me.rating-1500)/S,ph=me.rd/S,mo=(op.rating-1500)/S,po=op.rd/S,tau=.5,g=1/Math.sqrt(1+3*po*po/Math.PI**2),E=1/(1+Math.exp(-g*(mu-mo))),v=1/(g*g*E*(1-E)),d=v*g*(won-E);
 const a=Math.log(me.vol**2),f=x=>{const e=Math.exp(x),q=ph*ph+v+e;return e*(d*d-q)/(2*q*q)-(x-a)/(tau*tau)};
 let A=a,B;if(d*d>ph*ph+v)B=Math.log(d*d-ph*ph-v);else{let k=1;while(f(a-k*tau)<0)k++;B=a-k*tau}
 let fa=f(A),fb=f(B);for(let i=0;Math.abs(B-A)>1e-6&&i<100;i++){const C=A+(A-B)*fa/(fb-fa),fc=f(C);if(fc*fb<=0){A=B;fa=fb}else fa/=2;B=C;fb=fc}
 const vol=Math.exp(A/2),ps=Math.sqrt(ph*ph+vol*vol),p2=1/Math.sqrt(1/(ps*ps)+1/v);
 return{rating:Math.max(400,Math.min(3200,mu*S+1500+S*p2*p2*g*(won-E))),rd:Math.max(55,Math.min(350,p2*S)),vol:Math.min(.1,vol)}}
export const seasonKey=(d=new Date())=>d.getUTCFullYear()+'-'+String(d.getUTCMonth()+1).padStart(2,'0');
export const newSeason=r=>({rating:1500+(r.rating-1500)*.75,rd:Math.min(300,Math.hypot(r.rd,110)),vol:r.vol});
export const weekKey=(d=new Date())=>{const x=new Date(Date.UTC(d.getUTCFullYear(),d.getUTCMonth(),d.getUTCDate()-(d.getUTCDay()+6)%7));return x.toISOString().slice(0,10)};
export const TITLES=[[1,'Rookie'],[5,'Regular'],[10,'Sharpshooter'],[18,'Expert'],[28,'Veteran'],[40,'Virtuoso'],[60,'Legend']];
export const titleOf=l=>TITLES.filter(t=>l>=t[0]).at(-1)?.[1]||'Rookie';
let u=0;
export function badge(r,size=44){const id='rk'+u++;if(r.tier<0)return`<svg width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="Unranked"><path d="M32 4l24 9v18c0 15-10 25-24 30C18 56 8 46 8 31V13z" fill="#ffffff14" stroke="#ffffff40" stroke-width="2" stroke-dasharray="5 4"/><text x="32" y="41" text-anchor="middle" font-size="26" font-weight="700" fill="#ffffff80" font-family="Geist,sans-serif">?</text></svg>`;
 const[n,a,b]=TIERS[r.tier],t=r.tier;
 return`<svg width="${size}" height="${size}" viewBox="0 0 64 64" role="img" aria-label="${r.name}"><defs><linearGradient id="${id}" x2=".7" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs>
 ${t>=4?`<path d="M10 20C2 22 0 32 6 40l8-4zM54 20c8 2 10 12 4 20l-8-4z" fill="${b}"/><path d="M10 20C2 22 0 32 6 40" fill="none" stroke="${a}" stroke-width="2"/><path d="M54 20c8 2 10 12 4 20" fill="none" stroke="${a}" stroke-width="2"/>`:''}
 <path d="M32 4l22 8v18c0 14-9 23-22 28C19 53 10 44 10 30V12z" fill="url(#${id})"/><path d="M32 4l22 8v18c0 14-9 23-22 28z" fill="#0002"/><path d="M32 9l17 6v15c0 11-7 18-17 22-10-4-17-11-17-22V15z" fill="none" stroke="#fff" stroke-opacity=".45" stroke-width="1.600"/>
 ${t>=5?`<path d="M20 36V22l7 6 5-9 5 9 7-6v14z" fill="#fff"/>`:`<circle cx="32" cy="26" r="${8+t}" fill="#fff" fill-opacity=".95"/><circle cx="32" cy="26" r="${4+t*.7}" fill="none" stroke="${b}" stroke-width="2.600"/>`}
 ${r.div?Array.from({length:r.div},(_,i)=>`<path d="M${32+(i-(r.div-1)/2)*9} 40l3.600 3.600-3.600 3.600-3.600-3.600z" fill="#fff"/>`).join(''):''}</svg>`}
