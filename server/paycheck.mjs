// Checks buying, against a pretend Stripe that runs here. No account or money needed. Start the server first with:
//   npx wrangler dev --var STRIPE_KEY:sk_test_local --var STRIPE_HOOK:pretend --var STRIPE_API:http://localhost:9099
// Add the word "serve" to leave the pretend payment page running, to try the whole thing in a browser.
import assert from'node:assert/strict';import http from'node:http';import{createHmac}from'node:crypto';
const U='http://localhost:8787',IP='10.2.'+Math.floor(Math.random()*250)+'.'+Math.floor(Math.random()*250),wait=ms=>new Promise(r=>setTimeout(r,ms)),ok=(n,v=true)=>{assert.ok(v,n);console.log('  ok  '+n)};
const api=async(p,b,token,method)=>{const r=await fetch(U+'/api/'+p,{method:method||(b?'POST':'GET'),headers:{'content-type':'application/json','cf-connecting-ip':IP,...(token?{authorization:'Bearer '+token}:{})},body:b?JSON.stringify(b):undefined});return{s:r.status,...await r.json()}};
const made=[];let down=false;
const notice=async(type,object,{key='pretend',live=false,t=Math.floor(Date.now()/1000)}={})=>{const raw=JSON.stringify({type,livemode:live,data:{object}});return(await fetch(U+'/api/pay/hook',{method:'POST',headers:{'stripe-signature':`t=${t},v1=${createHmac('sha256',key).update(t+'.'+raw).digest('hex')}`},body:raw})).status};
const paid=s=>notice('checkout.session.completed',{id:s.id,client_reference_id:s.order,payment_status:'paid',payment_intent:s.pi});
http.createServer(async(q,r)=>{let b='';for await(const c of q)b+=c;const u=new URL(q.url,'http://x');
 if(q.method==='POST'&&u.pathname==='/v1/checkout/sessions'){if(down){r.writeHead(500);return r.end('{}')}const f=Object.fromEntries(new URLSearchParams(b)),s={id:'cs_test_'+made.length+Date.now(),pi:'pi_'+made.length+Date.now(),order:f.client_reference_id,f,auth:q.headers.authorization,idem:q.headers['idempotency-key']};made.push(s);r.end(JSON.stringify({id:s.id,url:'http://localhost:9099/pay/'+(made.length-1)}));return}
 const s=made[+u.pathname.split('/')[2]];if(!s){r.writeHead(404);return r.end()}
 if(u.pathname.startsWith('/done/')){await paid(s);r.writeHead(303,{location:s.f.success_url});return r.end()}
 r.setHeader('content-type','text/html');r.end(`<h1>Pretend payment page</h1><p id="what">${s.f['line_items[0][price_data][product_data][name]']}: ${s.f['line_items[0][price_data][unit_amount]']}p</p><a id="ok" href="/done/${u.pathname.split('/')[2]}">Pay</a> <a id="no" href="${s.f.cancel_url}">Cancel</a>`)}).listen(9099);

const guest=async(name,x={})=>{const r=await api('guest',{name,av:3,...x});assert.equal(r.s,200,JSON.stringify(r));return{token:r.token,...r.me}},yes={adult:true,now:true};
const A=await guest('Asha',{st:'jelly',tr:'sand',av:'faaaaaaaaaoa'});
console.log('Buying');
ok('the shop says it is in test mode',(await api('hello')).shop==='test');
let p=await api('player/'+A.id);ok('wearing a premium item without buying it shows a plain one',p.st==='ivory'&&p.tr==='none'&&p.av[10]==='a');
ok('nobody can buy without signing in',(await api('pay/start',{pack:'ocean',...yes})).s===401);
ok('a password is needed first, so purchases are not lost',/password/.test((await api('pay/start',{pack:'ocean',...yes},A.token)).error));
await api('secure',{user:'buy'+Date.now().toString(36).slice(-8),pass:'correct horse battery'},A.token);
ok('both boxes must be ticked',(await api('pay/start',{pack:'ocean',adult:true},A.token)).s===400&&(await api('pay/start',{pack:'ocean',now:true},A.token)).s===400);
ok('only real sets are for sale',(await api('pay/start',{pack:'phoenix',...yes},A.token)).s===400&&(await api('pay/start',{pack:'__proto__',...yes},A.token)).s===400);
down=true;const e=await api('pay/start',{pack:'ocean',...yes},A.token);down=false;ok('if the payment company is down, the player is told they were not charged',e.s===502&&/not been charged/.test(e.error));
const [r1,r2]=await Promise.all([api('pay/start',{pack:'ocean',price:1,amount:1,...yes},A.token),api('pay/start',{pack:'ocean',...yes},A.token)]);
ok('a double click opens one payment page, not two',made.length===1&&[r1,r2].filter(r=>r.url).length>=1);
const s=made[0],f=s.f;ok('the price comes from the server, with tax inside it',f['line_items[0][price_data][unit_amount]']==='599'&&f['line_items[0][price_data][currency]']==='gbp'&&f['line_items[0][price_data][tax_behavior]']==='inclusive'&&f['managed_payments[enabled]']==='true'&&f.mode==='payment');
ok('nothing personal is sent',!JSON.stringify(f).includes('Asha')&&!JSON.stringify(f).includes(A.id));
ok('asking again gives the same page',(await api('pay/start',{pack:'ocean',...yes},A.token)).url.endsWith('/0')&&made.length===1);

console.log('Payment notices');
const have=async()=>(await api('me',null,A.token)).me.packs.join();
const cheat={id:s.id,client_reference_id:s.order,payment_status:'paid',payment_intent:s.pi};
ok('a forged notice is refused',await notice('checkout.session.completed',cheat,{key:'guess'})===400&&await notice('checkout.session.completed',cheat,{t:1})===400&&(await have())==='');
await notice('checkout.session.completed',cheat,{live:true});await notice('checkout.session.completed',{...cheat,payment_status:'unpaid'});await notice('checkout.session.completed',{...cheat,id:'cs_test_other'});ok('so are ones that do not match the order',(await have())==='');
ok('coming back from the page without paying gives nothing',(await api('pay/order',{id:s.order},A.token)).status==='open');
const ws=new WebSocket(U.replace('http','ws')+'/api/live'),got=[];ws.onmessage=e=>got.push(JSON.parse(e.data).t);await new Promise(r=>ws.onopen=r);ws.send(JSON.stringify({t:'auth',token:A.token}));await wait(300);
ok('a real one is accepted',await paid(s)===200);await wait(200);ok('the items arrive at once',(await have())==='ocean'&&got.includes('packs'));
await paid(s);const me=(await api('me',null,A.token)).me;ok('hearing twice changes nothing',me.buys.length===1&&me.buys[0].amount===599&&me.buys[0].status==='paid');
const b=await guest('Ben');ok('other players cannot look at the order',(await api('pay/order',{id:s.order},b.token)).s===404);const pub=await api('player/'+A.id);ok('or at what someone has spent',!('packs'in pub)&&!('buys'in pub));
await api('profile',{name:'Asha',st:'jelly',tr:'sand',av:'faaaaaaaaaoa'},A.token);p=await api('player/'+A.id);ok('everyone now sees what was bought, and only that',p.st==='jelly'&&p.tr==='none'&&p.av[10]==='o');
ok('the same set cannot be bought twice',/already/.test((await api('pay/start',{pack:'ocean',...yes},A.token)).error));

console.log('In a match');
const sit=(tok,c)=>new Promise(ok=>{const w=new WebSocket(U.replace('http','ws')+'/api/room/'+c.code),q={w,got:[]};w.onmessage=e=>q.got.push(JSON.parse(e.data));w.onopen=()=>{w.send(JSON.stringify({t:'hi',token:tok,tok:Math.random().toString(36).slice(2)+'abcdefgh',n:-1,c:{name:'x',st:'scarab',tr:'hearts',pe:'sunrise'},...c.x}));ok(q)}});
const code='PAYS'+'EFGHJKMNPQ'[Date.now()%10],a=await sit(A.token,{code,x:{make:1}});await wait(300);const c=await sit(undefined,{code});await wait(500);const L=a.got.findLast(d=>d.t==='lobby').p;ok('premium items are checked at the table too',L[0].st==='jelly'&&L[1].st==='ivory'&&L[1].tr==='none'&&L[1].pe==='spark');
a.w.send('{"t":"go"}');await wait(600);c.w.send('{"t":"wear","pe":"bloom"}');await wait(300);ok('a pot effect that was not bought is not shown',!a.got.some(d=>d.t==='wear'));a.w.send('{"t":"wear","pe":"bloom"}');await wait(300);ok('one that was bought is',c.got.some(d=>d.t==='wear'&&d.pe==='bloom'));a.w.close();c.w.close();

console.log('Refunds');
await notice('charge.refunded',{id:'ch_1',payment_intent:s.pi,refunded:false});ok('a part refund keeps the items',(await have())==='ocean');
await notice('charge.dispute.created',{id:'dp_1',payment_intent:s.pi});ok('a disputed payment puts them on hold',(await have())==='');await notice('charge.dispute.closed',{id:'dp_1',payment_intent:s.pi,status:'won'});ok('and back if it is settled',(await have())==='ocean');
await notice('charge.refunded',{id:'ch_1',payment_intent:s.pi,refunded:true});ok('a full refund takes them back',(await have())===''&&(await api('player/'+A.id)).st==='ivory');await paid(s);ok('a late notice cannot bring them back',(await have())==='');
await api('pay/start',{pack:'ocean',...yes},A.token);ok('it can be bought again after a refund',made.length===2);await paid(made[1]);ok('and arrives again',(await have())==='ocean');
const w1=await api('me',null,A.token,'DELETE');ok('deleting an account with purchases warns first',w1.s===409&&/real money/.test(w1.error)&&(await have())==='ocean');await api('me',null,A.token,'DELETE');ok('deleting the account still works',(await api('me',null,A.token)).s===401);ws.close();
console.log('\nAll good.');if(process.argv[2]!=='serve')process.exit(0);console.log('The pretend payment page is running.');
