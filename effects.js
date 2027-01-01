// Things that move: trails behind the striker, bursts at the pocket, and the glow round a Mythic striker.
// Everything is in board units. `w` turns a point on the board into a point on the canvas.
import{C,SR}from'./engine.js';
import{TRAILS}from'./data.js';
import{memo,mk}from'./art.js';
import{cog}from'./luxe.js';
const T=Math.PI*2,R=(a,b)=>a+Math.random()*(b-a),any=a=>a[Math.floor(Math.random()*a.length)],MAX=380;
const put=(L,o)=>{if(L.length<MAX)L.push({t:0,l:.8,s:5,r:R(0,T),w:R(-7,7),vx:0,vy:0,z:0,vz:0,g:0,...o})};
const fan=(L,n,x,y,v0,v1,o,wide=1.9)=>{const a=Math.atan2(C-y,C-x);for(let i=0;i<n;i++){const b=a+R(-.5,.5)*wide,v=R(v0,v1);put(L,{x,y,vx:Math.cos(b)*v,vy:Math.sin(b)*v,...o(i)})}};
// the light of a burst, moved in from the corner so it never meets the edge of the picture
const flash=(L,x,y,c,s,l)=>{const a=Math.atan2(C-y,C-x),d=Math.max(0,s*1.2-94)*1.42;put(L,{k:'flash',x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,c,s,l})};
const GOLD=['#ffd24a','#ffe89a','#f0a51c'],PARTY=['#ff4b5c','#ffd23f','#3fd08a','#4aa8ff','#b86bff','#ffffff'];

/* What each pot effect throws out */
const BURST={
 spark(L,x,y){fan(L,14,x,y,90,350,()=>({k:'chip',c:any(['#ffffff','#ffd9a0','#ff8a70']),s:6}))},
 confetti(L,x,y){fan(L,46,x,y,60,420,()=>({k:'paper',c:any(PARTY),s:R(6,10),l:R(1,1.7),vz:R(120,360),g:520}),2.6)},
 splash(L,x,y){for(let i=0;i<3;i++)put(L,{k:'ring',x,y,c:'#9feaff',s:26,e:70+i*38,l:.6+i*.16});fan(L,34,x,y,50,330,()=>({k:'drop',c:any(['#c9f6ff','#6fd6f5','#2ea3dc']),s:R(4,9),l:R(.7,1.1),vz:R(140,360),g:760}),3)},
 petals(L,x,y){fan(L,44,x,y,40,330,()=>({k:'petal',c:any(['#ff8fb8','#ffc0d8','#ffe3ee','#f05a92']),s:R(7,12),l:R(1.1,1.9),vz:R(40,160),g:90}),2.8);flash(L,x,y,'#ff9fc8',120,.4)},
 coins(L,x,y){fan(L,34,x,y,40,310,()=>({k:'coin',c:'#ffcb3a',s:R(8,12),l:R(1,1.5),vz:R(240,520),g:900}),2.4);flash(L,x,y,'#ffd24a',130,.35)},
 firework(L,x,y){const d=Math.hypot(C-x,C-y)||1;[[90,0,['#ff5a7a','#ffd0dc']],[190,.22,['#5ad1ff','#e2f7ff']],[140,.44,['#ffd23f','#fff6cf']]].forEach(([q,w,c],j)=>{const X=x+(C-x)/d*q+R(-60,60),Y=y+(C-y)/d*q+R(-60,60);put(L,{k:'flash',x:X,y:Y,c:c[0],s:130,l:.4,t:-w});for(let i=0;i<30;i++){const a=i/30*T,v=(i%2?250:165)+j*12;put(L,{k:'spark',x:X,y:Y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:c[i%2],s:4.5,l:R(.7,1.05),t:-w})}})},
 thunder(L,x,y){flash(L,x,y,'#a9e4ff',240,.35);const d=Math.atan2(C-y,C-x);for(let i=0;i<6;i++){const a=d+(i-2.5)*.36,p=[[0,0]];let n=R(150,300),b=a;for(let s=0;s<n;s+=24){b=a+R(-.9,.9);const q=p.at(-1);p.push([q[0]+Math.cos(b)*24,q[1]+Math.sin(b)*24])}put(L,{k:'bolt',x,y,p,c:'#8fdcff',s:5,l:R(.3,.6),t:-R(0,.18),w:0})}fan(L,18,x,y,140,480,()=>({k:'spark',c:'#e6f8ff',s:3.5,l:.5}))},
 flame(L,x,y){flash(L,x,y,'#ff7a1c',170,.5);fan(L,56,x,y,20,300,()=>({k:'fire',s:R(14,30),l:R(.5,1.05),vz:R(20,150)}),2.2);fan(L,18,x,y,120,420,()=>({k:'spark',c:any(['#ffd23f','#ff8a1c']),s:4,l:R(.6,1.1),vz:R(60,240),g:200}))},
 hole(L,x,y){put(L,{k:'hole',x,y,s:54,l:1.25,c:'#b06bff'});for(let i=0;i<60;i++){const a=R(0,T),d=R(90,230);put(L,{k:'suck',x,y,a,d,c:any(['#c99bff','#7fd8ff','#ff8ad8','#ffffff']),s:R(2.5,5),l:R(.6,1.1)})}},
 crown(L,x,y){flash(L,x,y,'#ffd24a',190,.5);put(L,{k:'crown',x,y,s:54,l:1.35,vz:78,w:0,r:0});for(let i=0;i<26;i++){const a=i/26*T;put(L,{k:'star',x,y,vx:Math.cos(a)*R(120,260),vy:Math.sin(a)*R(120,260),c:any(GOLD),s:R(6,11),l:R(.8,1.3)})}put(L,{k:'ring',x,y,c:'#ffd24a',s:26,e:130,l:.7})},
 sunrise(L,x,y){flash(L,x,y,'#ffb02e',210,.6);put(L,{k:'sun',x,y,s:50,l:1.5,vz:70,w:.9,r:0});fan(L,46,x,y,60,390,()=>({k:'spark',c:any(['#ffe39a','#f2b632','#d8862a']),s:R(2,4.5),l:R(.7,1.4),vz:R(40,220),g:260}),2.6)},
 spring(L,x,y){flash(L,x,y,'#ffb870',130,.35);fan(L,22,x,y,70,360,i=>({k:'cog',c:any(['#f2c14e','#d9733a','#a9b6c4']),s:R(10,20),n:8+i%4*2,l:R(1,1.6),vz:R(160,420),g:700,w:R(-9,9)}),2.5);fan(L,16,x,y,10,90,()=>({k:'puff',c:'#e8e4dc',s:R(18,36),l:R(.8,1.5),vz:R(40,130)}),3);put(L,{k:'ring',x,y,c:'#ffd98a',s:20,e:110,l:.5})},
 bloom(L,x,y){flash(L,x,y,'#4ae8ff',190,.7);for(let i=0;i<9;i++){const a=Math.atan2(C-y,C-x)+R(-1,1),v=R(40,210);put(L,{k:'jelly',x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,c:any(['#7ff0ff','#ff9af0','#9affd8','#c79bff']),s:R(13,25),l:R(1.3,2),vz:R(50,110),w:R(-.5,.5),r:R(-.4,.4),t:-i*.05})}fan(L,34,x,y,20,260,()=>({k:'spark',c:any(['#8ff6ff','#ffffff','#c79bff']),s:R(2,4),l:R(.8,1.6),vz:R(10,90)}),3)},
 love(L,x,y){flash(L,x,y,'#ff8ab0',150,.45);fan(L,30,x,y,40,330,()=>({k:'heart',c:any(['#ff4f86','#ff8ab0','#ffd0df','#e02a5e']),s:R(8,17),l:R(1,1.7),vz:R(60,200),g:120,w:R(-2,2),r:R(-.5,.5)}),2.6)}
};
export const pot=(L,id,x,y)=>(BURST[id]||BURST.spark)(L,x,y);

/* What each trail leaves behind, between the last point and this one */
const SHED={petal:['petal',26,p=>({c:any(['#ff9fc2','#ffd0e0','#f0709f']),s:R(6,10),l:R(.7,1.2)})],bubble:['bubble',24,()=>({c:'#c8f4ff',s:R(4,11),l:R(.6,1.1),vz:R(5,30)})],star:['star',17,()=>({c:any(['#ffffff','#d6c4ff','#9fd8ff','#ffe6a0']),s:R(4,10),l:R(.5,1)})],
 fire:['fire',13,()=>({s:R(12,24),l:R(.3,.62),vz:R(5,50)})],coin:['coin',34,()=>({c:'#ffcb3a',s:R(7,10),l:R(.7,1.1),vz:R(60,200),g:560})],bolt:['spark',40,()=>({c:'#dff6ff',s:3,l:.35})],
 sand:['spark',9,()=>({c:any(['#ffe39a','#f2b632','#d8862a']),s:R(1.5,3.6),l:R(.5,1),vz:R(0,60),g:120})],cog:['cog',36,()=>({c:any(['#f2c14e','#d9733a','#a9b6c4']),s:R(8,15),n:8,l:R(.7,1.1),vz:R(50,170),g:480})],glow:['spark',11,()=>({c:any(['#7ff6ff','#c79bff','#9affd8']),s:R(2,4.5),l:R(.6,1.2),vz:R(0,30)})],heart:['heart',30,()=>({c:any(['#ff4f86','#ff8ab0','#ffd0df']),s:R(7,13),l:R(.7,1.2),vz:R(20,80),w:R(-2,2),r:R(-.5,.5)})]};
export function shed(L,id,a,b){const k=TRAILS.find(t=>t.id===id)?.k,q=SHED[k];if(!q||!a)return;const d=Math.hypot(b[0]-a[0],b[1]-a[1]),n=d/q[1];for(let i=0;i<Math.floor(n)+(Math.random()<n%1);i++){const u=Math.random();put(L,{k:q[0],x:a[0]+(b[0]-a[0])*u+R(-12,12),y:a[1]+(b[1]-a[1])*u+R(-12,12),vx:R(-34,34),vy:R(-34,34),...q[2]()})}}

export function move(L,dt){for(let i=L.length-1;i>=0;i--){const p=L[i];p.t+=dt;if(p.t>p.l){L[i]=L.at(-1);L.pop();continue}if(p.t<0)continue;const f=Math.exp(-dt*2.2);p.x+=p.vx*dt;p.y+=p.vy*dt;p.vx*=f;p.vy*=f;p.r+=p.w*dt;p.z+=p.vz*dt;p.vz-=p.g*dt;if(p.z<0&&p.g){p.z=0;p.vz*=-.4}}}
const star=(c,s,n=5,q=.42)=>{c.beginPath();for(let i=0;i<n*2;i++){const a=i*Math.PI/n,r=i%2?s*q:s;c.lineTo(Math.sin(a)*r,-Math.cos(a)*r)}c.closePath();c.fill()};
const glow=(c,x,y,r,col,a)=>{const i=memo('gl'+col,()=>{const m=mk(64),g=m.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);q.addColorStop(0,'#fff');q.addColorStop(.25,col);q.addColorStop(1,col+'00');g.fillStyle=q;g.fillRect(0,0,64,64);return m});c.globalAlpha=a;c.drawImage(i,x-r,y-r,r*2,r*2)};
export function paintFx(c,L,w){c.save();for(const p of L){if(p.t<0)continue;const u=p.t/p.l,o=1-u;let[x,y]=w(p.x,p.y);y-=p.z*.8;c.globalAlpha=Math.min(1,o*1.8);c.fillStyle=c.strokeStyle=p.c||'#fff';
  if(p.k==='ring'){c.globalAlpha=o;c.lineWidth=7*o+1;c.beginPath();c.arc(x,y,p.s+(p.e-p.s)*(1-o*o),0,T);c.stroke();continue}
  if(p.k==='flash'){c.globalCompositeOperation='lighter';glow(c,x,y,p.s*(.6+u*.6),p.c,o*.85);c.globalCompositeOperation='source-over';continue}
  if(p.k==='fire'){c.globalCompositeOperation='lighter';glow(c,x,y,p.s*(1.1-u*.6),u<.35?'#ffc93c':u<.7?'#ff6a14':'#b01c08',o*.8);c.globalCompositeOperation='source-over';continue}
  if(p.k==='bolt'){const[a0,b0]=w(p.x,p.y),q=p.p.map(([a,b])=>{const[m,n]=w(p.x+a,p.y+b);return[m,n]});c.lineJoin='round';for(const[W,s]of[[p.s*2.6,p.c+'60'],[p.s,'#ffffff']]){c.lineWidth=W*o;c.strokeStyle=s;c.beginPath();c.moveTo(a0,b0);q.forEach(z=>c.lineTo(...z));c.stroke()}continue}
  if(p.k==='puff'){c.globalAlpha=o*.3;c.beginPath();c.arc(x,y,p.s*(.5+u),0,T);c.fill();continue}
  if(p.k==='suck'){const d=p.d*(1-u*u),a=p.a+u*u*5,[m,n]=w(p.x+Math.cos(a)*d,p.y+Math.sin(a)*d);c.globalAlpha=Math.min(1,u*4);c.beginPath();c.arc(m,n,p.s*(1-u*.5),0,T);c.fill();continue}
  if(p.k==='hole'){const s=p.s*Math.sin(Math.min(1,u*1.15)*Math.PI);if(s<=0)continue;c.globalCompositeOperation='lighter';glow(c,x,y,s*1.7,'#8a3dff',.75);c.globalCompositeOperation='source-over';c.globalAlpha=1;c.save();c.translate(x,y);c.rotate(p.t*5);c.scale(1,.86);for(let i=0;i<3;i++){c.rotate(2.1);c.beginPath();c.arc(0,0,s*(.62+i*.13),0,2.6);c.lineWidth=5-i;c.strokeStyle=['#ffd9ff','#b06bff','#6ac8ff'][i];c.stroke()}c.restore();c.beginPath();c.arc(x,y,s*.52,0,T);c.fillStyle='#05010c';c.fill();continue}
  c.save();c.translate(x,y);
  if(p.k==='bubble'){c.lineWidth=1.8;c.beginPath();c.arc(0,0,p.s,0,T);c.globalAlpha*=.25;c.fill();c.globalAlpha=Math.min(1,o*1.6);c.stroke();c.beginPath();c.arc(-p.s*.35,-p.s*.35,p.s*.22,0,T);c.fill()}
  else if(p.k==='drop'||p.k==='spark'){c.beginPath();c.arc(0,0,p.s*(.4+o*.6),0,T);c.fill();if(p.k==='spark'){c.globalAlpha*=.35;c.beginPath();c.arc(0,0,p.s*2.3*o,0,T);c.fill()}}
  else if(p.k==='star'){c.rotate(p.r);star(c,p.s*(.5+o*.5),4,.3)}
  else if(p.k==='cog'){c.rotate(p.r);c.save();c.translate(1.5,2);cog(c,p.s,p.n,'#0006',.3);c.restore();cog(c,p.s,p.n,p.c,.3,0,'#2a140490')}
  else if(p.k==='heart'){const s=p.s*(.7+.3*Math.min(1,u*8));c.rotate(p.r);c.beginPath();c.moveTo(0,s*.8);c.bezierCurveTo(-s*1.5,-s*.15,-s*.8,-s*1.15,0,-s*.42);c.bezierCurveTo(s*.8,-s*1.15,s*1.5,-s*.15,0,s*.8);c.fill();c.fillStyle='#ffffff90';c.beginPath();c.ellipse(-s*.42,-s*.38,s*.17,s*.1,-.7,0,T);c.fill()}
  else if(p.k==='jelly'){const q=1+.14*Math.sin(p.t*8+p.s),s=p.s*Math.min(1,u*6);c.rotate(p.r);c.globalAlpha*=.9;c.lineWidth=s*.1;c.lineCap='round';for(let i=-2;i<3;i++){c.beginPath();c.moveTo(i*s*.34,0);c.quadraticCurveTo(i*s*.34+Math.sin(p.t*6+i)*s*.4,s*.8,i*s*.3+Math.sin(p.t*6+i+1)*s*.3,s*1.5);c.stroke()}c.beginPath();c.moveTo(-s*q,0);c.bezierCurveTo(-s*q,-s*1.35/q,s*q,-s*1.35/q,s*q,0);c.quadraticCurveTo(0,s*.3,-s*q,0);c.fill();c.fillStyle='#ffffff70';c.beginPath();c.ellipse(-s*.3,-s*.55,s*.3,s*.17,-.6,0,T);c.fill()}
  else if(p.k==='sun'){const s=p.s*Math.min(1,u*4);c.rotate(p.r);for(const[n,z,q]of[[16,1.9,'#ff8a1c'],[16,1.55,'#ffd24a']]){c.fillStyle=q;for(let i=0;i<n;i++){c.rotate(T/n/2);c.beginPath();c.moveTo(-s*.16,-s*.9);c.lineTo(0,-s*(i%2?z:z*.82));c.lineTo(s*.16,-s*.9);c.fill();c.rotate(T/n/2)}c.rotate(T/n/2)}c.fillStyle='#c2451c';c.beginPath();c.arc(0,0,s,0,T);c.fill();c.fillStyle='#ffc93c';c.beginPath();c.arc(0,0,s*.9,0,T);c.fill();c.fillStyle='#fff3b8';c.beginPath();c.arc(-s*.2,-s*.2,s*.5,0,T);c.fill()}
  else if(p.k==='coin'){c.scale(Math.max(.18,Math.abs(Math.cos(p.r*1.6))),1);c.fillStyle='#a86a0c';c.beginPath();c.arc(1.5,1.5,p.s,0,T);c.fill();c.fillStyle=p.c;c.beginPath();c.arc(0,0,p.s,0,T);c.fill();c.fillStyle='#fff0b0';star(c,p.s*.6)}
  else if(p.k==='crown'){const s=p.s*Math.min(1,u*5)*(1+.05*Math.sin(p.t*9));c.shadowColor='#ffb91c';c.shadowBlur=24;c.fillStyle='#ffc93c';c.beginPath();[[-.8,.45],[-1,-.45],[-.45,.02],[0,-.75],[.45,.02],[1,-.45],[.8,.45]].forEach(([a,b])=>c.lineTo(a*s,b*s));c.closePath();c.fill();c.shadowBlur=0;c.fillStyle='#d98f12';c.fillRect(-.8*s,.3*s,1.6*s,.2*s);for(const[a,b,q]of[[0,.02,'#e0143c'],[-.5,.16,'#2a6be0'],[.5,.16,'#2a6be0']]){c.fillStyle=q;c.beginPath();c.arc(a*s,b*s,s*.1,0,T);c.fill()}}
  else{c.rotate(p.r);if(p.k==='paper'){c.scale(1,Math.cos(p.r*2.2));c.fillRect(-p.s*.6,-p.s*.35,p.s*1.2,p.s*.7)}else if(p.k==='petal'){c.beginPath();c.moveTo(0,-p.s);c.bezierCurveTo(p.s*.9,-p.s*.5,p.s*.6,p.s*.7,0,p.s*.8);c.bezierCurveTo(-p.s*.6,p.s*.7,-p.s*.9,-p.s*.5,0,-p.s);c.fill()}else{c.beginPath();c.ellipse(0,0,p.s,p.s*.58,0,0,T);c.fill()}}
  c.restore()}c.restore()}

/* The ribbon of light behind the striker. S is a list of [x, y, time] */
const LIFE=320;
export function paintTrail(c,id,S,w,now=performance.now()){
 if(S.length<3)return;const t=TRAILS.find(t=>t.id===id)||TRAILS[0],P=S.map(([x,y,q])=>[...w(x,y),1-(now-q)/LIFE]).filter(p=>p[2]>0);if(P.length<2)return;c.save();c.lineCap='round';
 const nrm=i=>{const a=P[Math.max(0,i-1)],b=P[Math.min(P.length-1,i+1)],dx=b[0]-a[0],dy=b[1]-a[1],d=Math.hypot(dx,dy)||1;return[-dy/d,dx/d]};
 const strand=(col,wide,al,off)=>{c.strokeStyle=col;for(let i=1;i<P.length;i++){const u=P[i][2];let a=P[i-1],b=P[i];if(off){const m=nrm(i-1),n=nrm(i),p=off(i-1,P[i-1][2]),q=off(i,u);a=[a[0]+m[0]*p,a[1]+m[1]*p];b=[b[0]+n[0]*q,b[1]+n[1]*q]}c.globalAlpha=u*al;c.lineWidth=wide*u+.5;c.beginPath();c.moveTo(a[0],a[1]);c.lineTo(b[0],b[1]);c.stroke()}};
 if(!t.c.length)strand('#ffffff',SR*1.7,.1);
 else if(t.k==='bow')t.c.forEach((q,j)=>strand(q,SR*.36,.95,()=>(j-2.5)*SR*.29));
 else if(t.k==='ribbon'){for(const s of[0,Math.PI])strand(t.c[s?1:0],9,.95,(i,u)=>Math.sin(now/70-u*13+s)*SR*.72)}
 else if(t.k==='bolt'){strand(t.c[0],SR*1.5,.28);for(const s of[1,2.3,3.7])strand(s===1?'#ffffff':t.c[0],s===1?5:3.4,.95,i=>Math.sin(i*s*2.9+Math.floor(now/45)*s*5)*SR*.62)}
 else t.c.forEach((q,j)=>strand(q,SR*1.7*(1-j*.3),t.k?.4:j?.75:.54));
 c.restore()}

/* Mythic strikers glow, with slow turning rays */
export function aura(c,s,x,y,r,now=performance.now()){const col=s.c[2],i=memo('au'+col,()=>{const m=mk(200),g=m.getContext('2d');g.translate(100,100);const q=g.createRadialGradient(0,0,38,0,0,98);q.addColorStop(0,col+'d8');q.addColorStop(.45,col+'60');q.addColorStop(1,col+'00');for(let i=0;i<10;i++){g.rotate(T/10);g.beginPath();g.moveTo(0,0);g.arc(0,0,98,-.15,.15);g.fillStyle=q;g.fill()}g.globalAlpha=.6;g.beginPath();g.arc(0,0,80,0,T);g.fillStyle=q;g.fill();return m});
 c.save();c.globalCompositeOperation='lighter';c.globalAlpha=.75+.25*Math.sin(now/420);c.translate(x,y);c.rotate(now/2600);const z=r*2.05;c.drawImage(i,-z,-z,z*2,z*2);c.restore()}
