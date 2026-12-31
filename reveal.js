// Opening a chest: it shakes, bursts open, and each thing inside flies out one at a time.
import{RAR,RCOL,STR}from'./data.js';
import{KIND,art,animate}from'./shop.js';
import{paint as paintAll}from'./pages.js';
import{CHEST,chestSvg}from'./chests.js';
import{fmt}from'./progress.js';
import{strImg}from'./art.js';
import{snd}from'./sound.js';
const box=document.createElement('dialog');box.id='rv';box.setAttribute('aria-label','Opening a chest');document.body.append(box);
let R=null;
export const itemsOf=c=>[{r:0,c:'#ffd873',t:'Coins',n:'+'+fmt(c.coins),s:'Added to your purse',art:'<span class="coin"></span>'},
 ...[...c.cards].sort((a,b)=>a.s.r-b.s.r).map(x=>({r:x.s.r,c:RCOL[x.s.r],t:RAR[x.s.r],n:x.s.n,s:x.fresh?'New striker!':`${x.n} card${x.n>1?'s':''} to upgrade it`,st:x.s.id,fresh:x.fresh,art:`<canvas data-rv="${x.s.id}"></canvas>`})),
 ...(c.item?[{r:Math.max(2,c.item.x.r||0),c:RCOL[c.item.x.r||0],t:RAR[c.item.x.r||0]+' '+KIND[c.item.ty].n.toLowerCase(),n:c.item.x.n,s:'Find it in the shop to use it',fresh:true,art:art(c.item.ty,c.item.x,140),small:art(c.item.ty,c.item.x,84)}]:[])];
const face=(i,small)=>`<div class="rcard${small?' sm':''}${i.r>=3?' leg':''}" style="--c:${i.c}"><span class="rk">${i.t}</span><div class="art">${small&&i.small||i.art}</div><b>${i.n}</b><small>${i.s}</small>${i.fresh?'<em>New</em>':''}</div>`;
const paint=()=>box.querySelectorAll('canvas[data-rv]').forEach(c=>{const d=Math.min(devicePixelRatio||1,2),z=c.closest('.sm')?84:150;c.width=c.height=z*d;c.style.width=c.style.height=z+'px';const g=c.getContext('2d'),r=z*d*.47;g.drawImage(strImg(STR.find(s=>s.id===c.dataset.rv),r),z*d/2-r-1,z*d/2-r-1,r*2+2,r*2+2)}),paintBox=()=>{paint();paintAll();animate()};
const dust=(n,c)=>Array.from({length:n},()=>{const a=Math.random()*6.28,d=120+Math.random()*260;return`<i style="--x:${Math.round(Math.cos(a)*d)}px;--y:${Math.round(Math.sin(a)*d-60)}px;--s:${4+Math.round(Math.random()*7)}px;background:${c};animation-delay:${(Math.random()*.12).toFixed(2)}s"></i>`}).join('');
export function reveal(t,loot,o){R={t,items:itemsOf(loot),i:-1,o,at:performance.now(),ready:false};
 box.style.setProperty('--c',CHEST[t].g);box.innerHTML=`<div class="rv"><h2>${CHEST[t].n}</h2><div class="rstage"><div class="rays"></div><div class="rslot"></div><div class="rchest shut">${chestSvg(t)}</div></div><p class="rhint">&nbsp;</p></div>`;
 if(!box.open)box.showModal();snd('drum');const mine=R;setTimeout(()=>{if(R!==mine)return;box.querySelector('.rchest').className='rchest open';box.querySelector('.rstage').insertAdjacentHTML('beforeend',`<div class="dust">${dust(34,CHEST[t].g)}</div>`);snd('burst');R.ready=true;next()},900)}
function next(){if(!R?.ready)return;const n=R.items.length;R.i++;if(R.i>=n)return done();const it=R.items[R.i],left=n-R.i-1;R.at=performance.now();
 box.style.setProperty('--c',it.c);const s=box.querySelector('.rslot');s.innerHTML=face(it);s.firstChild.classList.add('fly');box.querySelector('.rays').style.opacity=it.r>=2?1:.45;
 if(it.r>=2)box.querySelector('.rstage').insertAdjacentHTML('beforeend',`<div class="dust">${dust(it.r>=3?70:26,it.c)}</div>`);
 const c=box.querySelector('.rchest');c.classList.remove('kick');void c.offsetWidth;c.classList.add('kick');
 box.querySelector('.rhint').innerHTML=`<b>${R.i+1} of ${n}</b> ${left?'Click for the next one':'Click to finish'}`;paintBox();snd('pot',2+it.r*2);if(it.r>=2)setTimeout(()=>snd(it.r>=3?'win':'good'),240);if(it.r>=3)setTimeout(()=>snd('cheer',1),300)}
function done(){const more=R.o.left();R.over=true;R.ready=false;box.querySelector('.rv').className='rv end';box.querySelector('.rv').innerHTML=`<h2>All yours</h2><div class="rall">${R.items.map(i=>face(i,1)).join('')}</div><div class="btns">${more?`<button class="go" data-rv="more">Open another (${more})</button>`:''}<button class="${more?'alt':'go'}" data-rv="close">Continue</button></div>`;paintBox();snd('good');box.querySelector('button')?.focus()}
const step=()=>{if(R&&!R.over&&R.ready&&performance.now()-R.at>260)next()};
box.addEventListener('click',e=>{const b=e.target.closest('[data-rv]')?.dataset.rv;if(b==='more')return R.o.more();if(b==='close')return shut();step()});
box.addEventListener('keydown',e=>{if((e.key===' '||e.key==='Enter')&&R&&!R.over){e.preventDefault();step()}});
box.addEventListener('cancel',e=>{e.preventDefault();if(R?.over)shut();else if(R?.ready)done()});
function shut(){const o=R?.o;R=null;box.close();box.innerHTML='';o?.close()}
