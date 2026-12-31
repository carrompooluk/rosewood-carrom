// Chests: how they look and what is inside.
import{BOARDS,PUCK,TRAILS,POTS,WEAR}from'./data.js';
import{S}from'./store.js';
import{giveCard,roll,rnd}from'./progress.js';
export const CHEST=[{n:'Wooden chest',a:'#a8683c',b:'#5e3219',m:'#d9b27a',g:'#ffcf8a'},{n:'Silver chest',a:'#a9b6c6',b:'#56637a',m:'#f2f6fb',g:'#cfe6ff'},{n:'Gold chest',a:'#ffcb52',b:'#a9670d',m:'#fff0bd',g:'#ffe08a'},{n:'Royal chest',a:'#9b63f0',b:'#45209a',m:'#ffd76a',g:'#d6b3ff'}];
let u=0;
export function chestSvg(t){const c=CHEST[t],i='ch'+u++;return`<svg class="chest" viewBox="0 0 160 140" aria-hidden="true"><defs><linearGradient id="${i}a" x2="0" y2="1"><stop stop-color="${c.a}"/><stop offset="1" stop-color="${c.b}"/></linearGradient><radialGradient id="${i}g"><stop stop-color="#fff"/><stop offset=".4" stop-color="${c.g}"/><stop offset="1" stop-color="${c.g}" stop-opacity="0"/></radialGradient></defs>
 <ellipse cx="80" cy="128" rx="66" ry="9" fill="#0007"/><g class="body"><path d="M18 66h124v50q0 10-10 10H28q-10 0-10-10z" fill="url(#${i}a)"/><path d="M18 66h124v12H18z" fill="#0004"/><path d="M34 66h14v60H34zM112 66h14v60h-14z" fill="${c.m}"/><path d="M18 114h124v3q0 9-10 9H28q-10 0-10-9z" fill="#0002"/></g>
 <ellipse class="glow" cx="80" cy="64" rx="78" ry="58" fill="url(#${i}g)"/><g class="lid"><path d="M18 66V46q0-30 30-30h64q30 0 30 30v20z" fill="url(#${i}a)"/><path d="M34 66V24q5-6 14-8v50zM112 66V16q9 2 14 8v42z" fill="${c.m}"/><path d="M24 44q2-20 24-22h64q22 2 24 22-4-14-24-15H48q-20 1-24 15z" fill="#fff" opacity=".28"/><path d="M18 58h124v8H18z" fill="${c.m}"/><path d="M66 50h28v24q0 8-8 8H74q-8 0-8-8z" fill="${c.m}"/><circle cx="80" cy="62" r="5" fill="${c.b}"/><path d="M78 63h4l2 11h-8z" fill="${c.b}"/></g></svg>`}
const RANGE=[[60,140],[180,360],[500,1000],[1500,3000]];
export function openChest(t){const coins=rnd(RANGE[t][0]/10,RANGE[t][1]/10)*10,cards=Array.from({length:2+t},(_,i)=>giveCard(i===0&&t?Math.max(t===3?2:1,roll(t)):roll(t)));S.coins+=coins;
 // now and then something else is in there too: a board, puck set, trail, pot effect or character part
 if(Math.random()<[0,0,.015,.06][t])cards.push(giveCard(4));let item=null;
 if(Math.random()<[.04,.12,.28,.6][t]){const L=Object.entries({bd:BOARDS,pk:PUCK,tr:TRAILS,pe:POTS,aw:WEAR}).flatMap(([ty,all])=>all.filter(x=>x.$&&x.r<4&&!S[ty].includes(x.id)).map(x=>({ty,x,w:[[8,6,2,0],[8,8,3,1],[2,8,6,2],[0,4,8,5]][t][x.r||0]})));let n=Math.random()*L.reduce((a,q)=>a+q.w,0);item=L.find(q=>(n-=q.w)<0)||null;if(item)S[item.ty].push(item.x.id)}
 return{coins,cards,item}}
