// Real-money purchases. The price list is in data.js; the payment page is Stripe's own, so card details never come here.
// Nothing is handed over because a browser says so: only a notice signed by Stripe marks an order as paid.
import{PACKS,packItems}from'../data.js';
import{encode,decode,codeOf}from'../avatar.js';

// off: nothing for sale. test: pretend money. live: real money, which also needs a secure address and a way to reach you.
export function shopMode(env){const k=env.STRIPE_KEY||'',m=/^(sk|rk)_live_/.test(k)?'live':/^(sk|rk)_test_/.test(k)?'test':'';
 return m&&env.STRIPE_HOOK&&(m==='test'||(env.CONTACT&&/^https:\/\//.test(env.SITE||'')))?m:'off'}
export const pack=id=>PACKS.find(p=>p.id===id);

/* Premium things a player has not bought are quietly swapped for plain ones before anyone else sees them */
const VIP={};for(const p of PACKS)for(const[ty,x]of packItems(p.id))(VIP[ty]??={})[x.id]={pack:p.id,x};
export const fits=(ty,id,owned)=>!VIP[ty]?.[id]||owned.includes(VIP[ty][id].pack);
export function dress(c,owned){const o={...c};if(!fits('st',o.st,owned))o.st='ivory';if(!fits('tr',o.tr,owned))o.tr='none';if(!fits('pe',o.pe,owned))o.pe='spark';
 const f=decode(codeOf(o.av));let n=0;for(const k in VIP.aw){const{x}=VIP.aw[k];if(f[x.p]===x.i&&!fits('aw',k,owned)){f[x.p]=0;n++}}if(n)o.av=encode(f);return o}
export const special=c=>!!(VIP.st[c.st]||VIP.tr[c.tr]||VIP.pe[c.pe]||Object.values(VIP.aw).some(({x})=>decode(codeOf(c.av))[x.p]===x.i));

/* Ask Stripe for a payment page */
export async function checkout(env,{order,p,site}){
 const q={mode:'payment',client_reference_id:order,'metadata[order]':order,'payment_intent_data[metadata][order]':order,
  'line_items[0][quantity]':1,'line_items[0][price_data][currency]':'gbp','line_items[0][price_data][unit_amount]':p.p,'line_items[0][price_data][tax_behavior]':'inclusive',
  'line_items[0][price_data][product_data][name]':'Rosewood Carrom: '+p.n,'line_items[0][price_data][product_data][description]':packItems(p.id).map(i=>i[1].n).join(', '),'line_items[0][price_data][product_data][tax_code]':env.PAY_TAX_CODE||'txcd_10201000',
  success_url:`${site}/?paid=${order}`,cancel_url:`${site}/?paid=no`,expires_at:Math.floor(Date.now()/1000)+LIFE/1000};
 if(env.PAY_MANAGED!=='off')q['managed_payments[enabled]']='true'; // Stripe is the seller on paper, and sorts out VAT, receipts and disputes
 const base=shopMode(env)==='test'&&/^http:\/\/(localhost|127\.0\.0\.1):\d+$/.test(env.STRIPE_API||'')?env.STRIPE_API:'https://api.stripe.com';
 const r=await fetch(base+'/v1/checkout/sessions',{method:'POST',signal:AbortSignal.timeout(15000),headers:{authorization:'Bearer '+env.STRIPE_KEY,'content-type':'application/x-www-form-urlencoded','stripe-version':'2025-03-31.basil','idempotency-key':order},body:new URLSearchParams(q)}),d=await r.json().catch(()=>({}));
 if(!r.ok||!d.id||!d.url){console.error('Stripe refused the order:',d.error?.message||r.status);throw Error('refused')}
 return{id:d.id,url:d.url}}
export const LIFE=32*60000; // how long a payment page stays open

/* Check that a notice really came from Stripe, and recently */
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
export async function signed(raw,header,key,now=Date.now()){
 const P=String(header||'').split(',').map(x=>x.split('=')),t=P.find(p=>p[0]==='t')?.[1];if(!key||!/^\d+$/.test(t||'')||Math.abs(now/1000-t)>300)return false;
 const e=new TextEncoder(),k=await crypto.subtle.importKey('raw',e.encode(key),{name:'HMAC',hash:'SHA-256'},false,['sign']),want=hex(await crypto.subtle.sign('HMAC',k,e.encode(t+'.'+raw)));
 return P.some(([n,v])=>{if(n!=='v1'||v?.length!==want.length)return false;let d=0;for(let i=0;i<want.length;i++)d|=want.charCodeAt(i)^v.charCodeAt(i);return d===0})}

/* What a notice means for an order: [how to find it, its new state] */
export function meaning(ev){const o=ev?.data?.object||{},by={order:o.client_reference_id||o.metadata?.order||'',session:/^cs_/.test(o.id||'')?o.id:'',pi:typeof o.payment_intent==='string'?o.payment_intent:o.payment_intent?.id||''};
 switch(ev?.type){
  case'checkout.session.completed':return o.payment_status==='paid'?[by,'paid']:null;
  case'checkout.session.async_payment_succeeded':return[by,'paid'];
  case'checkout.session.async_payment_failed':return[by,'failed'];
  case'checkout.session.expired':return[by,'expired'];
  case'charge.refunded':return o.refunded===true?[by,'refunded']:null; // part refunds keep the items
  case'charge.dispute.created':return[by,'disputed'];
  case'charge.dispute.closed':return[by,o.status==='won'?'undisputed':'refunded']}
 return null}
// Which changes are allowed, so that repeated or late notices cannot undo newer ones
export const next=(was,to)=>to==='paid'?['making','open','expired','failed'].includes(was)?'paid':was:to==='expired'||to==='failed'?['making','open'].includes(was)?to:was:to==='undisputed'?was==='disputed'?'paid':was:to==='disputed'?was==='refunded'?was:to:to;
