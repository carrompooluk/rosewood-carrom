// All drawing: characters, pucks, strikers, boards and the tablecloth.
import{B,C,PC,PR,BY,X0,X1,POCK}from'./engine.js';
import{ARENA,AV,BOARDS}from'./data.js';

export function avatar(i){const[bg,sk,hr,ty,sh]=AV[i%AV.length],o=[];
 o.push(`<rect width="64" height="64" fill="${bg}"/>`);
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
 f(px,l(cols[1],cols[2]));f(px*.9,l(cols[0],cols[1]));f(px*.7,l(cols[2],cols[1]));f(px*.64,l(cols[1],cols[0]));f(px*.4,l(cols[2],cols[1]));f(px*.33,l(cols[0],cols[1]));
 g.beginPath();g.arc(0,0,px*.8,3.4,4.6);g.lineWidth=px*.09;g.strokeStyle='#ffffffaa';g.lineCap='round';g.stroke();return c})}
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
export const FR=58,MG=20,TOT=B+2*FR+2*MG; // frame, margin for the shadow
export function boardImg(id,px){return memo('b'+id+px,()=>{
 const T=BOARDS.find(b=>b.id===id),c=mk(px),g=c.getContext('2d'),k=px/TOT;g.scale(k,k);g.translate(MG,MG);
 const O=B+2*FR,rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
 let seed=7;const rn=()=>(seed=(seed*16807)%2147483647)/2147483647;
 let q=g.createLinearGradient(0,0,O,O);q.addColorStop(0,T.w[0]);q.addColorStop(.5,T.w[1]);q.addColorStop(1,T.w[0]);rr(0,0,O,O,34);g.fillStyle=q;g.fill();
 // frame grain, each rail along its own length
 g.save();rr(0,0,O,O,34);g.clip();
 for(let s=0;s<4;s++){g.save();g.translate(O/2,O/2);g.rotate(s*Math.PI/2);g.translate(-O/2,-O/2);g.beginPath();g.moveTo(0,0);g.lineTo(O,0);g.lineTo(O-FR,FR);g.lineTo(FR,FR);g.closePath();g.clip();
  g.fillStyle=s%2?'#0002':'#fff1';g.fillRect(0,0,O,FR);
  for(let i=0;i<34;i++){const y=rn()*FR;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(O*.3,y+rn()*8-4,O*.6,y+rn()*8-4,O,y+rn()*4-2);g.strokeStyle=rn()>.5?T.w[2]+'88':'#ffffff14';g.lineWidth=.6+rn()*1.6;g.stroke()}
  g.restore()}
 g.restore();
 rr(2,2,O-4,O-4,32);g.strokeStyle='#ffffff40';g.lineWidth=2.5;g.stroke();rr(FR-9,FR-9,B+18,B+18,14);g.strokeStyle=T.w[2];g.lineWidth=5;g.stroke();rr(FR-5,FR-5,B+10,B+10,11);g.strokeStyle='#ffffff33';g.lineWidth=2;g.stroke();
 for(const[x,y]of[[27,27],[O-27,27],[27,O-27],[O-27,O-27]]){g.beginPath();g.arc(x,y,9,0,7);q=g.createRadialGradient(x-3,y-3,1,x,y,9);q.addColorStop(0,'#fff0b8');q.addColorStop(1,'#a06a10');g.fillStyle=q;g.fill()}
 // playing surface
 g.translate(FR,FR);g.save();rr(0,0,B,B,8);g.clip();
 q=g.createRadialGradient(C,C,60,C,C,B*.72);q.addColorStop(0,T.f[0]);q.addColorStop(.6,T.f[1]);q.addColorStop(1,T.f[2]);g.fillStyle=q;g.fillRect(0,0,B,B);
 for(let i=0;i<120;i++){const x=rn()*B;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+rn()*26-13,B*.3,x+rn()*26-13,B*.7,x+rn()*10-5,B);g.strokeStyle=rn()>.45?T.f[2]+'55':'#ffffff18';g.lineWidth=.5+rn()*2;g.stroke()}
 g.strokeStyle=T.l;g.fillStyle=T.l;
 for(let s=0;s<4;s++){g.save();g.translate(C,C);g.rotate(s*Math.PI/2);g.translate(-C,-C);
  // base line pair with end circles
  g.lineWidth=5;g.beginPath();g.moveTo(X0+2,BY+22);g.lineTo(X1-2,BY+22);g.stroke();g.lineWidth=2;g.beginPath();g.moveTo(X0+2,BY-22);g.lineTo(X1-2,BY-22);g.stroke();
  for(const x of[X0+2,X1-2]){g.beginPath();g.arc(x,BY,22,0,7);g.fillStyle=T.f[0];g.fill();g.lineWidth=2.5;g.stroke();g.beginPath();g.arc(x,BY,15,0,7);g.fillStyle=T.a;g.fill();g.beginPath();g.arc(x,BY,5,0,7);g.fillStyle=T.f[0];g.fill()}
  // corner arrow with curl
  g.lineWidth=2.2;g.fillStyle=T.l;g.beginPath();g.moveTo(66,66);g.lineTo(226,226);g.stroke();g.beginPath();g.moveTo(58,58);g.lineTo(82,66);g.lineTo(66,82);g.fill();
  g.beginPath();g.arc(214,214,24,Math.PI*.42,Math.PI*2.08);g.stroke();for(const a of[Math.PI*.42,Math.PI*2.08]){g.beginPath();g.arc(214+24*Math.cos(a),214+24*Math.sin(a),4.5,0,7);g.fill()}
  g.restore()}
 // centre rosette
 g.translate(C,C);g.lineWidth=2.4;for(const r of[104,96]){g.beginPath();g.arc(0,0,r,0,7);g.stroke()}
 for(let i=0;i<16;i++){g.save();g.rotate(i*Math.PI/8);g.beginPath();g.moveTo(0,-30);g.quadraticCurveTo(17,-62,0,-93);g.quadraticCurveTo(-17,-62,0,-30);g.fillStyle=i%2?T.a:T.l;g.globalAlpha=i%2?.9:.85;g.fill();g.restore()}
 g.beginPath();g.arc(0,0,27,0,7);g.fillStyle=T.f[0];g.fill();g.stroke();g.beginPath();g.arc(0,0,17,0,7);g.fillStyle=T.a;g.fill();g.translate(-C,-C);
 // shade under the rails
 for(let s=0;s<4;s++){g.save();g.translate(C,C);g.rotate(s*Math.PI/2);g.translate(-C,-C);q=g.createLinearGradient(0,0,0,24);q.addColorStop(0,'#0006');q.addColorStop(1,'#0000');g.fillStyle=q;g.fillRect(0,0,B,24);g.restore()}
 for(const[x,y]of POCK){q=g.createRadialGradient(x,y,4,x,y,PR);q.addColorStop(0,'#1d1210');q.addColorStop(1,'#050202');g.beginPath();g.arc(x,y,PR,0,7);g.fillStyle=q;g.fill();g.save();g.clip();g.strokeStyle='#ffffff20';g.lineWidth=1.4;for(let i=-4;i<5;i++){g.beginPath();g.moveTo(x+i*9-30,y-30);g.lineTo(x+i*9+30,y+30);g.moveTo(x+i*9+30,y-30);g.lineTo(x+i*9-30,y+30);g.stroke()}g.restore();g.beginPath();g.arc(x,y,PR,0,7);g.strokeStyle=T.w[1];g.lineWidth=4;g.stroke()}
 g.restore();return c})}

export function cloth(i){
 const A=ARENA[i]||ARENA[0],c=document.getElementById('cloth'),w=innerWidth,h=innerHeight,d=Math.min(devicePixelRatio||1,1.5);
 document.documentElement.style.setProperty('--g',A.g);document.documentElement.style.setProperty('--d',A.d);
 c.width=w*d;c.height=h*d;const g=c.getContext('2d');g.scale(d,d);g.fillStyle=A.g;g.fillRect(0,0,w,h);
 // block-printed flowers in a half drop
 const st=mk(120*d),t=st.getContext('2d');t.scale(d,d);
 const fl=(x,y)=>{t.save();t.translate(x,y);t.fillStyle=A.m;for(let i=0;i<8;i++){t.rotate(Math.PI/4);t.beginPath();t.ellipse(0,-15,5.5,10,0,0,7);t.fill()}t.beginPath();t.arc(0,0,4.5,0,7);t.fillStyle=A.m2;t.globalAlpha=.6;t.fill();t.globalAlpha=1;t.fillStyle=A.m;for(let i=0;i<4;i++){t.rotate(Math.PI/2);t.beginPath();t.arc(0,-34,2.6,0,7);t.fill()}t.restore()};
 fl(30,30);fl(90,90);t.fillStyle=A.m;for(const[x,y]of[[90,30],[30,90]]){t.beginPath();t.moveTo(x,y-9);t.lineTo(x+6,y);t.lineTo(x,y+9);t.lineTo(x-6,y);t.fill()}
 const p=g.createPattern(st,'repeat');p.setTransform?.(new DOMMatrix().scale(1/d));g.fillStyle=p;g.fillRect(0,0,w,h);
 let q=g.createRadialGradient(w*.45,h*.4,h*.1,w*.5,h*.5,Math.max(w,h)*.75);q.addColorStop(0,'#fff2c826');q.addColorStop(.45,'#0000');q.addColorStop(1,'#000000a0');g.fillStyle=q;g.fillRect(0,0,w,h);
 const sh=(x,y,r)=>{g.beginPath();g.ellipse(x+r*.22,y+r*.26,r*1.03,r*1.03,0,0,7);g.fillStyle='#0005';g.fill()},ci=(x,y,r,f)=>{g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=f;g.fill()};
 const lin=(x,y,r,a,b)=>{const l=g.createLinearGradient(x-r,y-r,x+r,y+r);l.addColorStop(0,a);l.addColorStop(1,b);return l};
 const mari=(x,y,r)=>{sh(x,y,r);[[1,'#c95a00'],[.82,'#f08a12'],[.6,'#ffad24'],[.36,'#ffd050']].forEach(([s,f],j)=>{g.fillStyle=f;for(let i=0;i<14;i++){const a=i*.4488+j*.2;g.beginPath();g.ellipse(x+Math.cos(a)*r*s*.72,y+Math.sin(a)*r*s*.72,r*s*.3,r*s*.22,a,0,7);g.fill()}ci(x,y,r*s*.7,f)})};
 const tea=(x,y,r)=>{sh(x,y,r*1.5);ci(x,y,r*1.5,lin(x,y,r*1.5,'#fff','#c9bfae'));ci(x,y,r*1.2,lin(x,y,r*1.2,'#d8cdbb','#fff'));sh(x,y,r);ci(x,y,r,lin(x,y,r,'#fff','#d2dde0'));ci(x,y,r*.86,lin(x,y,r,'#a35c25','#d08d4c'));g.beginPath();g.arc(x,y,r*.7,3.4,4.8);g.strokeStyle='#ffe3b8aa';g.lineWidth=r*.09;g.lineCap='round';g.stroke()};
 const bowl=(x,y,r)=>{sh(x,y,r);ci(x,y,r,lin(x,y,r,'#ffe59a','#8a5a10'));ci(x,y,r*.88,lin(x,y,r,'#8a5a10','#f0c050'));ci(x,y,r*.7,lin(x,y,r*.7,'#fffdf6','#d9cdb4'));ci(x-r*.15,y-r*.12,r*.35,'#fff')};
 const kite=(x,y,r,a)=>{for(const[o,f]of[[r*.12,'#0005'],[0,0]]){g.save();g.translate(x+o,y+o);g.rotate(a);g.beginPath();g.moveTo(0,-r);g.lineTo(r*.85,0);g.lineTo(0,r);g.lineTo(-r*.85,0);g.closePath();g.fillStyle=f||'#f0533c';g.fill();if(!f){g.beginPath();g.moveTo(0,-r);g.lineTo(r*.85,0);g.lineTo(0,0);g.fillStyle='#ffc93c';g.fill();g.beginPath();g.moveTo(0,r);g.lineTo(-r*.85,0);g.lineTo(0,0);g.fillStyle='#fff4e0';g.fill();g.strokeStyle='#5a2a10';g.lineWidth=2;g.beginPath();g.moveTo(0,-r);g.lineTo(0,r);g.moveTo(-r*.85,0);g.quadraticCurveTo(0,-r*.5,r*.85,0);g.stroke()}g.restore()}};
 const lamp=(x,y,r)=>{const l=g.createRadialGradient(x,y,0,x,y,r*5);l.addColorStop(0,'#ffb84a88');l.addColorStop(1,'#ffb84a00');g.fillStyle=l;g.fillRect(x-r*5,y-r*5,r*10,r*10);sh(x,y,r);ci(x,y,r,lin(x,y,r,'#e08a4a','#8a3a16'));ci(x,y,r*.75,'#5a2208');g.beginPath();g.ellipse(x,y,r*.2,r*.42,.6,0,7);g.fillStyle='#fff2b0';g.fill()};
 const u=Math.max(26,Math.min(w,h)*.062);
 const L=[[.02,.93],[.975,.14],[.985,.9],[.5,1.0],[.015,.16]].map(([x,y])=>[x*w,y*h]);
 if(i===0){tea(...L[1],u);mari(...L[0],u*1.2);mari(L[0][0]+u*2,h-u*.1,u*.8);bowl(...L[2],u*1.5)}
 if(i===1){kite(...L[0],u*2.3,.5);kite(...L[1],u*1.9,-.4);tea(...L[2],u)}
 if(i===2){lamp(...L[0],u*.9);lamp(...L[1],u*.8);mari(...L[2],u*1.2);mari(L[2][0]-u*1.9,h,u*.8);lamp(...L[4],u*.6)}
 if(i===3){bowl(...L[0],u*1.8);mari(...L[1],u);lamp(...L[2],u);mari(...L[4],u*.8)}
}
