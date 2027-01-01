// The premium sets: things sold for real money. Looks only, always at a plain price, and never a surprise.
// The server decides who owns what (server/pay.js). This page only shows it and sends people to the payment page.
import{PACKS,packItems}from'./data.js';
import{S,trial}from'./store.js';
import{srv,api,signedIn}from'./online.js';
import{art,KIND}from'./shop.js';
import{esc}from'./progress.js';
export const money=p=>'£'+(p/100).toFixed(2);
const mine=id=>!!srv.me?.packs?.includes(id),get=id=>PACKS.find(p=>p.id===id),open=()=>srv.url&&srv.shop&&srv.shop!=='off';
const LOOKS='Looks only. Premium strikers play exactly as well as the best striker you already have, so nobody can pay to win.';

function buyButton(p){
 if(mine(p.id))return'<button class="alt" disabled>Yours</button>';
 if(!open())return'<button class="alt" disabled>Not on sale yet</button>';
 if(!signedIn())return'<button class="go" data-do="tab" data-a="online">Create a player to buy</button>';
 if(!srv.me.user)return'<button class="go" data-do="securebox">Add a password to buy</button><span class="mini">Your purchases are kept on your account, so you need a way to sign back in.</span>';
 return`<button class="go" data-do="checkout" data-a="${p.id}">Buy for ${money(p.p)}</button>`}
function picture(p){const I=packItems(p.id),of=t=>I.find(q=>q[0]===t)?.[1],b=of('bd');
 return b?`<span class="setpic">${art('bd',b,250)}<i>${art('st',of('st'),118)}</i><em>${art('pk',of('pk'),92)}</em></span>`:`<span class="setpic two">${art('aw',of('aw'),118)}<i>${art('pe',of('pe'),118)}</i></span>`}

export function premiumPage(){const B=srv.me?.buys||[];
 return`${srv.shop==='test'?'<p class="testshop"><b>Test shop.</b> No real money is taken. Pay with the card number 4242 4242 4242 4242, any future date and any three digits.</p>':''}
 <div class="sets">${PACKS.map(p=>{const n=packItems(p.id).length;return`<div class="card pset" style="--rc:${p.c}"><button class="pic" data-do="pack" data-a="${p.id}" aria-label="Look inside ${p.n}">${picture(p)}</button><div class="row"><h3>${p.n}</h3><b class="cash">${mine(p.id)?'Yours':money(p.p)}</b></div><p>${p.t}. ${n} items.</p><button class="alt" data-do="pack" data-a="${p.id}">See what's inside</button></div>`}).join('')}</div>
 <div class="card"><h3>How buying works</h3><p>${LOOKS} You see exactly what you get and what it costs before you pay. Coins and chests are never sold for money.</p>${open()?srv.contact?`<p class="mini">Problem with a purchase? Write to ${esc(srv.contact)}.</p>`:'':'<p class="mini">These sets are not on sale yet. You can try them in a practice game.</p>'}</div>
 ${B.length?`<div class="card"><h3>Your purchases</h3><div class="scroll"><table class="board"><thead><tr><th>Date</th><th>Set</th><th>Price</th><th>Status</th></tr></thead><tbody>${B.map(b=>`<tr><td style="white-space:nowrap">${new Date(b.at).toLocaleDateString('en-GB')}</td><td>${esc(get(b.pack)?.n||b.pack)}</td><td>${money(b.amount)}</td><td>${{paid:'Paid',refunded:'Refunded',disputed:'On hold'}[b.status]||''}</td></tr>`).join('')}</tbody></table></div></div>`:''}`}

/* Trying a set: worn in memory only, in practice only, and put back afterwards */
const ON={bd:'board',pk:'puck',tr:'trail',pe:'pot',st:'st'};
export function endTry(){const w=trial.was;if(!w)return false;trial.was=null;Object.assign(S,w);return true}

const inside=p=>`<div class="inside">${packItems(p.id).map(([ty,x])=>`<div>${art(ty,x,ty==='bd'?150:132)}<b>${x.n}</b><small>${KIND[ty].n}</small></div>`).join('')}</div>`;
const wait=ms=>new Promise(r=>setTimeout(r,ms));
document.addEventListener('change',e=>{if(e.target.closest('#agree'))document.getElementById('paygo').disabled=[...document.querySelectorAll('#agree input')].some(i=>!i.checked)});

export function premiumActs(h){const{show,dialog,shut,toast,save,snd,practice}=h;
 const sorry=m=>dialog(`<h2>That did not work</h2><p>${esc(m)}</p><button class="go" data-do="close">Okay</button>`);
 const arrived=p=>{snd('win');dialog(`<div class="vic won"><h2>${p.n}</h2><p>It's all yours. Thank you for supporting the game!</p></div>${inside(p)}<div class="btns"><button class="go" data-do="wearset" data-a="${p.id}">Put it all on</button><button class="alt" data-do="close">Later</button></div>`,1)};
 const ACT={
 pack(a){const p=get(a);if(!p)return;dialog(`<div class="row"><div><h2>${p.n}</h2><p>${p.t}</p></div><b class="cash big">${mine(a)?'Yours':money(p.p)}</b></div>${inside(p)}<p class="mini">${LOOKS}</p><p class="err" id="err" role="alert"></p><div class="btns">${mine(a)?`<button class="go" data-do="wearset" data-a="${a}">Put it all on</button>`:buyButton(p)+`<button class="alt" data-do="tryset" data-a="${a}">Try it in practice</button>`}<button class="alt" data-do="close">Close</button></div>`,1)},
 tryset(a){const p=get(a);if(!p)return;endTry();const o={};for(const[ty,x]of packItems(a))if(ON[ty])o[ON[ty]]=x.id;trial.was=Object.fromEntries(Object.keys(o).map(k=>[k,S[k]]));Object.assign(S,o);shut();practice();toast(`Trying ${p.n}. Press End practice to put your own things back`,3600)},
 wearset(a){if(!mine(a))return;for(const[ty,x]of packItems(a))if(ON[ty])S[ON[ty]]=x.id;h.wear(packItems(a).find(q=>q[0]==='aw')?.[1]);save();shut();show('shop',1);toast(`${get(a).n} is on`)},
 checkout(a){const p=get(a);if(!p||!open())return;dialog(`<h2>Buy ${p.n}</h2><p>${packItems(a).map(q=>q[1].n).join(', ')}.</p><div class="total"><span>Total, tax included</span><b>${money(p.p)}</b></div><p class="mini">One payment. This is not a subscription.</p><div id="agree"><label class="chk"><input type="checkbox"><span>I am 18 or over, or the person paying has said yes</span></label><label class="chk"><input type="checkbox"><span>Give me the items straight away. I understand that I then lose my 14-day right to cancel</span></label></div><p class="err" id="err" role="alert"></p><button class="go" id="paygo" data-do="pay" data-a="${a}" disabled>Go to payment</button><button class="alt" data-do="pack" data-a="${a}">Back</button><p class="mini">You pay on a secure page run by Stripe. Your card details never reach this game.</p>`)},
 async pay(a){const b=document.getElementById('paygo'),e=document.getElementById('err');if(!b||b.disabled)return;b.disabled=true;b.textContent='One moment…';
  try{const r=await api('pay/start',{pack:a,adult:true,now:true});if(!/^https:\/\/|^http:\/\/localhost[:/]/.test(r.url))throw Error('The payment page did not open. Try again.');location.assign(r.url)}catch(x){if(b.isConnected){b.disabled=false;b.textContent='Go to payment'}if(e?.isConnected)e.textContent=x.message}},
 // back from the payment page
 async paidback(){const u=new URL(location.href),id=u.searchParams.get('paid');if(!id)return;u.searchParams.delete('paid');history.replaceState(null,'',u.pathname+u.search+u.hash);h.shelf('vip');
  if(id==='no')return toast('Nothing was paid',2400);if(!signedIn())return sorry('Sign in again to see your purchase.');
  dialog('<div class="look"><i></i><h3>Checking your payment…</h3></div>');
  for(let i=0;i<14;i++){let r;try{r=await api('pay/order',{id})}catch(x){if(i>3)return sorry(x.message);await wait(1500);continue}
   if(r.status==='paid'){show('shop',1);return arrived(get(r.pack))}if(r.status!=='open')break;await wait(i<5?900:2500)}
  dialog('<h2>Your payment is still going through</h2><p>Some banks take a little while. Your items will appear by themselves as soon as it is confirmed, and you will not be charged twice.</p><button class="go" data-do="close">Okay</button>')}
 };return ACT}
