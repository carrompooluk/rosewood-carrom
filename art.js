// All drawing: characters, pucks, strikers, boards and the tablecloth.
import{B,C,PC,PR,BY,X0,X1,POCK}from'./engine.js';
import{ARENA,AV,BOARDS}from'./data.js';

export function avatar(i){const[bg,sk,hr,ty,sh]=AV[i%AV.length],o=[];
 o.push(`<rect width="64" height="64" fill="${bg}"/><rect width="64" height="64" fill="#0b0d10" opacity=".18"/>`);
 if(ty==='long')o.push(`<path d="M14 58V28a18 18 0 0 1 36 0v30z" fill="${hr}"/>`);
 if(ty==='plait')o.push(`<path d="M44 26c8 6 7 16 4 24l5 9-10-2c0-10 0-20-4-28z" fill="${hr}"/>`);
 if(ty==='bun')o.push(`<circle cx="32" cy="9" r="7" fill="${hr}"/>`);
 o.push(`<path d="M8 66c0-15 11-20 24-20s24 5 24 20z" fill="${sh}"/><path d="M26 40h12v9a6 6 0 0 1-12 0z" fill="${sk}"/><path d="M26 44c4 4 8 4 12 0v3c-4 4-8 4-12 0z" fill="#0003"/>`);
 o.push(`<circle cx="18.500" cy="30" r="3" fill="${sk}"/><circle cx="45.500" cy="30" r="3" fill="${sk}"/><path d="M19 27a13 13 0 0 1 26 0c0 11-6 18-13 18s-13-7-13-18z" fill="${sk}"/><path d="M38 15c9 5 8 24-4 30 7 0 11-7 11-18 0-6-3-10-7-12z" fill="#0002"/>`);
 if(ty==='cap')o.push(`<path d="M17 24a15 13 0 0 1 30 0z" fill="${sh}"/><path d="M30 22h22c1 4-2 5-6 4z" fill="${hr}"/>`);
 else if(ty==='turban')o.push(`<path d="M15 25c-2-16 12-20 18-19 10 0 18 7 16 19-10-6-24-6-34 0z" fill="${sh}"/><path d="M17 19c10-4 20-9 24-12M22 23c10-3 18-8 25-10" stroke="#fff5" stroke-width="2" fill="none"/><path d="M20 34c2 14 22 14 24 0-4 4-20 4-24 0z" fill="${hr}"/>`);
 else if(ty==='old')o.push(`<path d="M17 28c-2-8 3-15 8-16-4 4-5 9-6 16zM47 28c2-8-3-15-8-16 4 4 5 9 6 16z" fill="${hr}"/><path d="M23 38c4-4 14-4 18 0-4 2-14 2-18 0z" fill="${hr}"/>`);
 else o.push(`<path d="M17 29c-1-15 7-20 15-20s16 5 15 20c-3-6-6-9-10-11-5 4-14 4-20 11z" fill="${hr}"/>`);
 if(ty==='beard')o.push(`<path d="M19 30c0 13 6 18 13 18s13-5 13-18c-3 5-6 6-13 6s-10-1-13-6z" fill="${hr}"/>`);
 const ey=ty==='turban'?27:29;
 o.push(`<circle cx="26.500" cy="${ey}" r="2" fill="#1a0d0a"/><circle cx="37.500" cy="${ey}" r="2" fill="#1a0d0a"/><path d="M28 38c2.500 2.500 5.500 2.500 8 0" stroke="${ty==='beard'||ty==='turban'?'#fff':'#7a2a1e'}" stroke-width="2" fill="none" stroke-linecap="round"/>`);
 if(ty==='old'||ty==='flat')o.push(`<g fill="#fff3" stroke="#2a1713" stroke-width="1.600"><circle cx="26" cy="${ey}" r="5"/><circle cx="38" cy="${ey}" r="5"/></g>`);
 if(ty==='bun'||ty==='plait')o.push(`<circle cx="32" cy="21.500" r="1.500" fill="#c4162a"/>`);
 return `<svg viewBox="0 0 64 64" aria-hidden="true">${o.join('')}</svg>`}

export const mk=(w,h=w)=>{const c=document.createElement('canvas');c.width=Math.ceil(w);c.height=Math.ceil(h);return c};
export const cache=new Map(),memo=(k,f)=>{if(!cache.has(k)){if(cache.size>90)cache.clear();cache.set(k,f())}return cache.get(k)};
export function puckImg(cols,px){return memo('p'+cols[0]+cols[1]+Math.round(px),()=>{
 const c=mk(px*2+4),g=c.getContext('2d'),m=px+2;g.translate(m,m);
 const f=(r,s)=>{g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=s;g.fill()},l=(a,b,r=px)=>{const q=g.createLinearGradient(-r*.7,-r*.7,r*.7,r*.7);q.addColorStop(0,a);q.addColorStop(1,b);return q};
 f(px,l(cols[0],cols[2]));f(px*.93,l(cols[0],cols[1]));f(px*.7,l(cols[2],cols[0]));f(px*.66,l(cols[1],cols[0]));f(px*.3,l(cols[2],cols[0]));f(px*.26,l(cols[0],cols[1]));
 const q=g.createRadialGradient(-px*.4,-px*.5,0,-px*.3,-px*.4,px*.9);q.addColorStop(0,'#ffffff66');q.addColorStop(1,'#fff0');f(px*.97,q);return c})}
export function strImg(s,px){return memo('s'+s.id+Math.round(px),()=>{
 const c=mk(px*2+4),g=c.getContext('2d'),m=px+2,[a,b,d]=s.c;g.translate(m,m);
 const f=(r,q)=>{g.beginPath();g.arc(0,0,r,0,7);g.fillStyle=q;g.fill()};
 let q=g.createLinearGradient(-px,-px,px,px);q.addColorStop(0,'#fff');q.addColorStop(.4,a);q.addColorStop(1,b);f(px,q);
 q=g.createRadialGradient(-px*.3,-px*.3,0,0,0,px*.9);q.addColorStop(0,a);q.addColorStop(1,b);f(px*.86,q);
 g.save();g.beginPath();g.arc(0,0,px*.8,0,7);g.clip();g.fillStyle=d;g.strokeStyle=d;
 for(let i=0;i<s.k;i++){g.save();g.rotate(i*6.2832/s.k);g.beginPath();
  if(s.p==='petal'){g.ellipse(0,-px*.47,px*1.1/s.k+px*.03,px*.27,0,0,7);g.fill()}
  else if(s.p==='swirl'){g.lineWidth=px*.09;g.moveTo(0,-px*.15);g.quadraticCurveTo(px*.5,-px*.3,px*.25,-px*.8);g.stroke()}
  else if(s.p==='dots'){g.arc(0,-px*.58,px*.09,0,7);g.arc(0,-px*.33,px*.05,0,7);g.fill()}
  else if(s.p==='eye'){g.ellipse(0,-px*.52,px*.15,px*.24,0,0,7);g.fill();g.beginPath();g.fillStyle=b;g.arc(0,-px*.58,px*.08,0,7);g.fill()}
  else if(s.p==='star'){g.moveTo(0,-px*.76);g.lineTo(px*.09,-px*.2);g.lineTo(-px*.09,-px*.2);g.fill()}
  else{g.lineWidth=px*.05;g.arc(0,-px*.5,px*.17,0,7);g.stroke()}
  g.restore()}
 g.restore();f(px*.2,d);f(px*.13,a);g.beginPath();g.arc(0,0,px*.9,3.3,4.7);g.lineWidth=px*.08;g.lineCap='round';g.strokeStyle='#ffffffcc';g.stroke();return c})}
export const FR=54,MG=20,TOT=B+2*FR+2*MG; // frame, margin for the shadow
export function boardImg(id,px){return memo('b'+id+px,()=>{
 const T=BOARDS.find(b=>b.id===id)||BOARDS[0],c=mk(px),g=c.getContext('2d'),k=px/TOT;g.scale(k,k);g.translate(MG,MG);
 const O=B+2*FR,rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
 let seed=11;const rn=()=>(seed=(seed*16807)%2147483647)/2147483647;
 // frame: one calm piece, soft light from the top left, a fine inlay
 let q=g.createLinearGradient(0,0,O,O);q.addColorStop(0,T.w[0]);q.addColorStop(.45,T.w[1]);q.addColorStop(1,T.w[1]);rr(0,0,O,O,36);g.fillStyle=q;g.fill();
 g.save();g.clip();for(let i=0;i<70;i++){const y=rn()*O;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(O*.3,y+rn()*10-5,O*.6,y+rn()*10-5,O,y+rn()*6-3);g.strokeStyle=rn()>.5?T.w[2]+'30':'#ffffff0a';g.lineWidth=.6+rn()*1.4;g.stroke()}g.restore();
 rr(1.5,1.5,O-3,O-3,34.5);g.strokeStyle='#ffffff38';g.lineWidth=2;g.stroke();
 rr(FR/2,FR/2,O-FR,O-FR,22);g.strokeStyle=T.a+'99';g.lineWidth=1.6;g.stroke();
 rr(FR-6,FR-6,B+12,B+12,13);g.fillStyle=T.w[2];g.fill();
 g.translate(FR,FR);g.save();rr(0,0,B,B,9);g.clip();
 q=g.createRadialGradient(C*.85,C*.75,40,C,C,B*.78);q.addColorStop(0,T.f[0]);q.addColorStop(.6,T.f[1]);q.addColorStop(1,T.f[2]);g.fillStyle=q;g.fillRect(0,0,B,B);
 for(let i=0;i<90;i++){const x=rn()*B;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rn()*20-10,B*.3,x+rn()*20-10,B*.7,x+rn()*8-4,B);g.strokeStyle=rn()>.45?T.f[2]+'3a':'#ffffff14';g.lineWidth=.5+rn()*1.6;g.stroke()}
 g.strokeStyle=T.l;g.fillStyle=T.l;
 for(let s=0;s<4;s++){g.save();g.translate(C,C);g.rotate(s*Math.PI/2);g.translate(-C,-C);
  g.lineWidth=3.6;g.beginPath();g.moveTo(X0+2,BY+22);g.lineTo(X1-2,BY+22);g.stroke();g.lineWidth=1.5;g.beginPath();g.moveTo(X0+2,BY-22);g.lineTo(X1-2,BY-22);g.stroke();
  for(const x of[X0+2,X1-2]){g.beginPath();g.arc(x,BY,22,0,7);g.fillStyle=T.f[0];g.fill();g.lineWidth=2;g.stroke();g.beginPath();g.arc(x,BY,15.5,0,7);g.fillStyle=T.a;g.fill()}
  g.lineWidth=1.6;g.fillStyle=T.l;g.beginPath();g.moveTo(70,70);g.lineTo(232,232);g.stroke();g.beginPath();g.moveTo(60,60);g.lineTo(80,67);g.lineTo(67,80);g.fill();
  g.beginPath();g.arc(217,217,21,Math.PI*.45,Math.PI*2.05);g.stroke();
  g.restore()}
 g.translate(C,C);g.lineWidth=1.8;for(const r of[106,99]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}
 for(let i=0;i<24;i++){g.save();g.rotate(i*Math.PI/12);g.beginPath();g.moveTo(0,-34);g.quadraticCurveTo(i%2?6:11,-64,0,i%2?-84:-94);g.quadraticCurveTo(i%2?-6:-11,-64,0,-34);g.fillStyle=i%2?T.l:T.a;g.globalAlpha=i%2?.8:.95;g.fill();g.restore()}
 g.globalAlpha=1;g.beginPath();g.arc(0,0,26,0,7);g.fillStyle=T.f[0];g.fill();g.stroke();g.beginPath();g.arc(0,0,17,0,7);g.fillStyle=T.a;g.fill();g.translate(-C,-C);
 for(let s=0;s<4;s++){g.save();g.translate(C,C);g.rotate(s*Math.PI/2);g.translate(-C,-C);q=g.createLinearGradient(0,0,0,30);q.addColorStop(0,'#00000059');q.addColorStop(.4,'#0000001f');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,B,30);g.restore()}
 // one soft sweep of light across the lacquer, under the pockets
 q=g.createLinearGradient(0,0,B,B);q.addColorStop(0,'#ffffff30');q.addColorStop(.32,'#ffffff0a');q.addColorStop(.33,'#ffffff00');q.addColorStop(1,'#00000014');g.fillStyle=q;g.fillRect(0,0,B,B);
 for(const[x,y]of POCK){g.beginPath();g.arc(x,y,PR+3.5,0,7);g.fillStyle=T.w[1];g.fill();q=g.createRadialGradient(x,y+5,3,x,y,PR);q.addColorStop(0,'#17181b');q.addColorStop(.75,'#08090a');q.addColorStop(1,'#000');g.beginPath();g.arc(x,y,PR,0,7);g.fillStyle=q;g.fill();g.beginPath();g.arc(x,y,PR+2,.3,2.2);g.strokeStyle='#ffffff30';g.lineWidth=2;g.stroke()}
 g.restore();
 return c})}

/* A strip of light in the frame and round the pockets */
export function ledImg(col,px){return memo('led'+col+px,()=>{const c=mk(px),g=c.getContext('2d'),k=px/TOT,O=B+2*FR;g.scale(k,k);g.translate(MG,MG);
 const lit=(path,w)=>{g.shadowColor=col;g.shadowBlur=26*k;g.strokeStyle=col;g.lineWidth=w*2.2;g.globalAlpha=.55;path();g.stroke();g.stroke();g.shadowBlur=8*k;g.globalAlpha=1;g.strokeStyle='#fff';g.lineWidth=w*.55;path();g.stroke()};
 lit(()=>{g.beginPath();g.roundRect(FR/2,FR/2,O-FR,O-FR,22)},3);for(const[x,y]of POCK)lit(()=>{g.beginPath();g.arc(x+FR,y+FR,PR+2,0,7)},2.4);return c})}

/* The room behind the board: near-black, lit in the arena's colour */
export function backdrop(i){
 const A=ARENA[i]||ARENA[0],c=document.getElementById('cloth'),w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,1.5);
 document.documentElement.style.setProperty('--g',A.g);
 c.width=w*d;c.height=h*d;const g=c.getContext('2d');g.scale(d,d);
 const hz=h*.36,cx=w*.56;let q=g.createLinearGradient(0,0,0,hz);q.addColorStop(0,'#07080a');q.addColorStop(1,'#15171c');g.fillStyle=q;g.fillRect(0,0,w,hz);
 const glow=(x,y,r,col,a)=>{const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,col+a);v.addColorStop(1,col+'00');g.fillStyle=v;g.fillRect(x-r,y-r,r*2,r*2)};
 glow(cx,hz,w*.55,A.g,'80');
 // far wall, by arena
 g.fillStyle='#0a0b0eb8';const u=Math.max(70,w/14);
 const arch=(x,y,W,H,p)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x,y-H*.55);p?(g.quadraticCurveTo(x,y-H*.8,x+W/2,y-H),g.quadraticCurveTo(x+W,y-H*.8,x+W,y-H*.55)):g.arc(x+W/2,y-H*.55,W/2,Math.PI,0);g.lineTo(x+W,y);g.closePath()};
 if(i===1){let x=0,n=3;const rn=()=>(n=(n*16807)%2147483647)/2147483647;while(x<w){const W=u*(.5+rn()*.7),H=hz*(.18+rn()*.42);g.fillStyle='#0a0b0ed0';g.fillRect(x,hz-H,W-3,H);for(let a=8;a<W-12;a+=13)for(let b=10;b<H-8;b+=15)if(rn()>.62){g.fillStyle='#ffd99a';g.globalAlpha=.25+rn()*.5;g.fillRect(x+a,hz-H+b,5,6);g.globalAlpha=1}x+=W}
  for(const[kx,ky,z]of[[.14,.13,26],[.33,.07,16],[.9,.1,22]]){g.save();g.translate(w*kx,h*ky);g.rotate(.4);g.globalAlpha=.8;g.fillStyle=A.m2;g.beginPath();g.moveTo(0,-z);g.lineTo(z*.8,0);g.lineTo(0,z);g.lineTo(-z*.8,0);g.fill();g.strokeStyle='#fff6';g.beginPath();g.moveTo(0,z);g.quadraticCurveTo(z,z*3,-z,z*5);g.stroke();g.restore();g.globalAlpha=1}}
 else{for(let x=-u*.2;x<w;x+=u*1.35){g.fillStyle='#07080bd8';arch(x,hz,u*1.1,hz*(i===3?.86:.7),i!==0);g.fill();q=g.createLinearGradient(0,hz*.3,0,hz);q.addColorStop(0,A.g+'08');q.addColorStop(1,A.g+'70');g.fillStyle=q;arch(x+u*.16,hz,u*.78,hz*(i===3?.7:.55),i!==0);g.fill()}}
 // hanging lights
 const lamp=(x,y,r)=>{g.strokeStyle='#ffffff26';g.lineWidth=1;g.beginPath();g.moveTo(x,0);g.lineTo(x,y);g.stroke();glow(x,y,r*9,i===3?'#dfe8ff':'#ffc27a','66');g.fillStyle='#fff4dc';g.beginPath();i===2?g.ellipse(x,y,r*.8,r*1.15,0,0,7):g.arc(x,y,r*.7,0,7);g.fill()};
 for(let k=0;k<9;k++)lamp(w*(.06+k*.11),h*(.05+.075*Math.abs(Math.sin(k*2.1+i))),i===2?11:7);
 // floor, with the light pooling under the table
 q=g.createLinearGradient(0,hz,0,h);q.addColorStop(0,'#1a1c22');q.addColorStop(1,'#08090b');g.fillStyle=q;g.fillRect(0,hz,w,h-hz);
 g.save();g.beginPath();g.rect(0,hz,w,h-hz);g.clip();g.strokeStyle='#ffffff0b';g.lineWidth=1;for(let k=-16;k<=16;k++){g.beginPath();g.moveTo(cx+k*w*.045,hz);g.lineTo(cx+k*w*.22,h);g.stroke()}for(let k=1;k<9;k++){const y=hz+(h-hz)*(k/8.5)**2;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
 g.translate(cx,h*.72);g.scale(1,.5);glow(0,0,w*.52,A.g,'73');g.restore();
 q=g.createLinearGradient(0,hz-26,0,hz+26);q.addColorStop(0,'#0000');q.addColorStop(.5,A.g+'59');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,hz-26,w,52);
 const v=g.createRadialGradient(w/2,h/2,h*.4,w/2,h/2,Math.max(w,h)*.78);v.addColorStop(0,'#0000');v.addColorStop(1,'#000000c8');g.fillStyle=v;g.fillRect(0,0,w,h);
 const n=g.getImageData(0,0,c.width,c.height),p=n.data;for(let k=0;k<p.length;k+=4){const r=(Math.random()-.5)*5;p[k]+=r;p[k+1]+=r;p[k+2]+=r}g.putImageData(n,0,0)} // fine grain stops the gradients banding

/* Small scenes for the arena cards */
export function arenaArt(i){const A=ARENA[i],id='ag'+i+Math.random().toString(36).slice(2,6),s=[
 `<circle cx="118" cy="26" r="13" fill="${A.m2}" opacity=".9"/><path d="M0 84h160v16H0z" fill="#0004"/><path d="M58 40h38l-5 44H63z" fill="#fff" opacity=".28"/><path d="M60.500 54h33l-3.500 30H64z" fill="${A.m2}"/><path d="M95 48c14-2 15 20-2 20" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="4"/><path d="M70 34c-5-7 5-9 0-17M83 34c-5-7 5-9 0-17" fill="none" stroke="#fff" stroke-opacity=".55" stroke-width="3" stroke-linecap="round"/>`,
 `<path d="M104 14l20 22-20 24-18-26z" fill="#fff"/><path d="M104 14l20 22-20 24z" fill="${A.m2}"/><path d="M104 60c-8 12 6 14-6 28" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.600"/><path d="M42 24l13 13-12 16-12-14z" fill="${A.m2}" opacity=".75"/><path d="M0 100V78h24v-9h22v14h30V72h26v11h24v-7h34v24z" fill="#0006"/>`,
 `<path d="M0 100V52q20-32 40 0v48zM40 100V52q20-32 40 0v48zM80 100V52q20-32 40 0v48zM120 100V52q20-32 40 0v48z" fill="#0004"/><path d="M8 100V58q12-20 24 0v42zM88 100V58q12-20 24 0v42z" fill="${A.m2}" opacity=".22"/><g fill="${A.m2}"><path d="M60 0v16" stroke="${A.m2}"/><ellipse cx="60" cy="25" rx="8" ry="10"/><path d="M122 0v28" stroke="${A.m2}"/><ellipse cx="122" cy="36" rx="7" ry="9"/><path d="M22 0v8" stroke="${A.m2}"/><ellipse cx="22" cy="15" rx="6" ry="8"/></g>`,
 `<circle cx="126" cy="24" r="11" fill="${A.m2}"/><circle cx="131" cy="21" r="10" fill="${A.g}"/><path d="M80 14v8M56 100V60q2-24 24-36 22 12 24 36v40z" stroke="${A.m2}" stroke-width="2" fill="${A.m2}"/><path d="M18 100V70q1-14 13-22 12 8 13 22v30zM116 100V70q1-14 13-22 12 8 13 22v30z" fill="#fff" opacity=".35"/><path d="M71 100V78q9-14 18 0v22z" fill="${A.m}"/><path d="M0 92h160v8H0z" fill="#0004"/>`][i];
 return`<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><linearGradient id="${id}" x2=".6" y2="1"><stop stop-color="${A.g}"/><stop offset="1" stop-color="${A.m}"/></linearGradient></defs><path fill="url(#${id})" d="M0 0h160v100H0z"/>${s}</svg>`}
