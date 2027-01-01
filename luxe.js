// Artwork for the premium sets. It joins the other special artwork in fancy.js.
import{B,C}from'./engine.js';
import{STRIKE,PIECE,FIELD,RIM,seeded,dot,poly,rad,lin,spin,petal,four}from'./fancy.js';
const T=Math.PI*2;
const ring=(g,x,y,r,w,c)=>{g.beginPath();g.arc(x,y,r,0,T);g.lineWidth=w;g.strokeStyle=c;g.stroke()};
// A cog with n teeth, outer radius r, drawn round 0,0. h is the hole, s the number of spokes
export const cog=(g,r,n,c,h=.3,s=0,line)=>{g.beginPath();const d=T/n;for(let i=0;i<n;i++){const a=i*d;for(const[q,k]of[[-.26,1],[.26,1],[.36,.82],[.64,.82]]){g.lineTo(Math.cos(a+q*d)*r*k,Math.sin(a+q*d)*r*k)}}g.closePath();
 if(s){for(let i=0;i<s;i++){const a=i*T/s,w=T/s*.34;g.moveTo(Math.cos(a+w)*r*.68,Math.sin(a+w)*r*.68);g.arc(0,0,r*.68,a+w,a-w,true);g.lineTo(Math.cos(a-w*.6)*r*.36,Math.sin(a-w*.6)*r*.36);g.arc(0,0,r*.36,a-w*.6,a+w*.6);g.closePath()}}
 g.moveTo(r*h,0);g.arc(0,0,r*h,0,T,true);g.fillStyle=c;g.fill('evenodd');if(line){g.strokeStyle=line;g.lineWidth=r*.035;g.stroke()}};
const bell=(g,s,a,b)=>{ // a jellyfish, s wide, hanging from 0,0
 g.lineCap='round';for(let i=0;i<7;i++){const x=(i-3)*s*.24;g.beginPath();g.moveTo(x,0);g.bezierCurveTo(x+s*.2*(i%2?1:-1),s*.6,x-s*.22*(i%2?1:-1),s*1.05,x+s*.06*(i-3),s*(1.45+.18*(i%3)));g.lineWidth=s*(i%2?.05:.1);g.strokeStyle=(i%2?a:b)+'a0';g.stroke()}
 g.beginPath();g.moveTo(-s,0);g.bezierCurveTo(-s*1.02,-s*1.3,s*1.02,-s*1.3,s,0);for(let i=0;i<5;i++){const x=s-(i+.5)*s*.4;g.quadraticCurveTo(x,s*.22,s-(i+1)*s*.4,0)}g.closePath();g.fillStyle=rad(g,0,-s*.5,0,s*1.15,'#ffffffe8',a+'d0',b+'b0');g.fill();
 g.strokeStyle='#ffffff90';g.lineWidth=s*.035;for(const k of[-.5,0,.5]){g.beginPath();g.moveTo(k*s*.5,-s*.86);g.quadraticCurveTo(k*s*1.3,-s*.5,k*s*1.25,-s*.05);g.stroke()}};
const eye=(g,s,c)=>{g.save();g.scale(s,s);g.strokeStyle=g.fillStyle=c;g.lineCap='round';g.lineJoin='round';g.lineWidth=.17;g.beginPath();g.moveTo(-.95,.02);g.quadraticCurveTo(-.1,-.72,.8,.02);g.quadraticCurveTo(-.1,.5,-.95,.02);g.stroke();g.beginPath();g.moveTo(-.95,-.4);g.quadraticCurveTo(-.1,-1.08,.9,-.36);g.stroke();dot(g,-.08,-.05,.25,c);g.beginPath();g.moveTo(-.2,.36);g.lineTo(-.28,.95);g.moveTo(.12,.34);g.quadraticCurveTo(.3,.95,.72,.86);g.quadraticCurveTo(.9,.7,.72,.6);g.stroke();g.restore()};
const ankh=(g,s,c)=>{g.save();g.scale(s,s);g.strokeStyle=g.fillStyle=c;g.lineWidth=.24;g.beginPath();g.moveTo(0,0);g.bezierCurveTo(-.66,-.42,-.42,-1,0,-1);g.bezierCurveTo(.42,-1,.66,-.42,0,0);g.stroke();poly(g,[[-.12,-.02],[.12,-.02],[.2,1],[-.2,1]],c);poly(g,[[-.7,-.02],[.7,-.02],[.7,.28],[0,.17],[-.7,.28]],c);g.restore()};

Object.assign(STRIKE,{
 scarab(g){dot(g,0,0,.88,rad(g,0,-.1,0,1,'#2f6fe0','#173a96','#0a1a4e'));spin(g,24,i=>poly(g,[[-.028,-.74],[.028,-.74],[0,i%2?-.82:-.87]],'#f2c14e'));ring(g,0,0,.72,.03,'#f2c14e');
  for(const s of[-1,1]){g.save();g.scale(s,1);g.translate(.1,.06);for(let r=0;r<3;r++)for(let i=0;i<6-r;i++){g.save();g.rotate(1.02+i*.2-r*.04);petal(g,.1,.6-r*.14-i*.03,.055,[['#ffe39a','#f2c14e'],['#35c8c0','#1f9aa8'],['#ff7a4a','#d8401c']][r][i%2],'#3a2404');g.restore()}g.restore()}
  dot(g,0,-.5,.17,rad(g,-.05,-.56,0,.2,'#ffd9a0','#ff6a2a','#b8240c'));ring(g,0,-.5,.17,.025,'#ffe39a');
  g.fillStyle=lin(g,-.2,-.2,.2,.5,'#fff0b8','#f2b632','#a8690a');g.strokeStyle='#4a2c04';g.lineWidth=.022;g.beginPath();g.ellipse(0,.22,.24,.32,0,0,T);g.fill();g.stroke();g.beginPath();g.ellipse(0,-.1,.2,.13,0,0,T);g.fill();g.stroke();g.beginPath();g.ellipse(0,-.24,.12,.08,0,0,T);g.fill();g.stroke();g.beginPath();g.moveTo(0,-.02);g.lineTo(0,.53);g.moveTo(-.2,.06);g.quadraticCurveTo(0,-.02,.2,.06);g.stroke();
  for(const s of[-1,1]){g.beginPath();g.moveTo(s*.2,.36);g.quadraticCurveTo(s*.42,.4,s*.34,.64);g.strokeStyle='#f2b632';g.lineWidth=.05;g.stroke();dot(g,s*.07,-.26,.022,'#1a1004')}},
 cog(g){dot(g,0,0,.88,rad(g,-.2,-.3,0,1.1,'#5a3a1e','#2e1a0c','#140a04'));const G=(x,y,r,n,a,c,h,s)=>{g.save();g.translate(x,y);g.rotate(a);g.save();g.translate(.02,.03);cog(g,r,n,'#0008',h,s);g.restore();cog(g,r,n,lin(g,-r,-r,r,r,...c),h,s,'#2a1404');g.restore()};
  const br=['#fff0b0','#e0a437','#8a5210'],cu=['#ffd2b0','#d9733a','#7a2c0c'],st=['#ffffff','#a9b6c4','#4e5a68'];
  G(-.42,.4,.44,14,.1,cu,.16,5);G(.5,.34,.36,12,.2,st,.18,4);G(-.5,-.42,.33,11,.3,st,.2,0);G(.44,-.46,.38,12,0,cu,.18,5);G(0,-.02,.5,16,.06,br,.2,6);
  dot(g,0,-.02,.17,'#2a1404');dot(g,0,-.02,.145,rad(g,-.05,-.08,0,.18,'#ffb0a0','#e0201c','#6a0408'));dot(g,-.05,-.08,.035,'#ffffffd0');spin(g,8,()=>{dot(g,0,-.79,.05,'#1a0c04');dot(g,-.008,-.798,.038,'#f2c86a')});ring(g,0,0,.7,.018,'#f2c86a90')},
 jelly(g){dot(g,0,0,.88,rad(g,0,-.3,0,1.1,'#1c6aa8','#0a2a66','#040c2a'));const r=seeded(19);for(let i=0;i<46;i++){const a=r()*T,d=Math.sqrt(r())*.8;dot(g,Math.cos(a)*d,Math.sin(a)*d,.006+r()*.014,['#8ff6ff','#ffffff','#c79bff'][i%3]+'b0')}
  dot(g,0,-.16,.66,rad(g,0,-.16,0,.66,'#6af0ffa0','#4a7dff38','#4a7dff00'));g.save();g.translate(.5,.34);g.rotate(.25);bell(g,.15,'#ff9af0','#a04dff');g.restore();g.save();g.translate(-.54,.2);g.rotate(-.2);bell(g,.12,'#9affd8','#1fb0a0');g.restore();g.save();g.translate(0,-.05);bell(g,.4,'#7ff0ff','#7a5cff');g.restore();
  for(const[x,y]of[[-.16,-.24],[.05,-.34],[.2,-.2],[-.02,-.14]])dot(g,x,y,.03,'#ffffffd0')}
});

Object.assign(PIECE,{
 egypt(g,p,c,k){dot(g,0,0,p,'#8a5a10');dot(g,0,0,p*.95,'#ffdf8a');dot(g,0,0,p*.84,rad(g,-p*.25,-p*.3,0,p*1.2,c[0],c[1],c[2]));const q=k==='w'?'#7a4406':'#ffe08a';g.save();g.scale(p,p);if(k==='w')eye(g,.5,q);else if(k==='b'){g.translate(0,.02);ankh(g,.56,q)}else{spin(g,12,i=>poly(g,[[-.09,-.36],[.09,-.36],[0,i%2?-.58:-.72]],q));dot(g,0,0,.3,q);dot(g,0,0,.2,c[1])}g.restore()},
 gear(g,p,c,k){g.save();g.rotate(.1);cog(g,p,16,c[2],0);g.restore();dot(g,0,0,p*.82,lin(g,-p,-p,p,p,c[0],c[1],c[2]));dot(g,0,0,p*.68,c[2]);g.save();cog(g,p*.64,12,lin(g,-p*.6,-p*.6,p*.6,p*.6,c[0],c[1],c[2]),.3,k==='b'?4:k==='q'?0:5);g.restore();dot(g,0,0,p*.15,k==='q'?'#fff3c4':c[0]);for(let i=0;i<8;i++){const a=i*T/8+.2;dot(g,Math.cos(a)*p*.755,Math.sin(a)*p*.755,p*.035,c[2])}},
 pearl(g,p,c){dot(g,0,0,p,c[2]);dot(g,0,0,p*.97,rad(g,-p*.32,-p*.38,0,p*1.45,'#ffffff',c[0],c[1],c[2]));g.save();g.beginPath();g.arc(0,0,p*.95,0,T);g.clip();for(const[x,y,r,q]of[[.4,.42,.6,'#ff9ae855'],[-.45,.4,.55,'#7ff6ff55'],[.45,-.4,.5,'#a9b0ff50']])dot(g,x*p,y*p,r*p,rad(g,x*p,y*p,0,r*p,q,q.slice(0,7)+'00'));g.restore();g.beginPath();g.arc(0,0,p*.8,.5,2);g.lineWidth=p*.07;g.strokeStyle='#ffffff60';g.lineCap='round';g.stroke();g.beginPath();g.ellipse(-p*.34,-p*.42,p*.25,p*.15,-.7,0,T);g.fillStyle='#ffffffe8';g.fill()}
});

Object.assign(FIELD,{
 egypt(g){const r=seeded(14);for(let i=0;i<700;i++)dot(g,r()*B,r()*B,.5+r()*1.1,r()>.5?'#8a541422':'#ffffff30');
  // a great sun behind the centre, and the pyramids along each side
  g.save();g.translate(C,C);spin(g,32,i=>poly(g,[[-9,-124],[9,-124],[0,i%2?-176:-226]],i%2?'#1c4fae70':'#d8902a90'));ring(g,0,0,236,2.5,'#1c4fae90');ring(g,0,0,244,1.4,'#b06a1490');spin(g,32,()=>dot(g,0,-252,3.2,'#c2451c90'));g.restore();
  four(g,s=>{const P=(x,w,h)=>{poly(g,[[x-w,B],[x,B-h],[x+w*.24,B]],'#d9983c');poly(g,[[x,B-h],[x+w,B],[x+w*.24,B]],'#9c5c1c');g.strokeStyle='#7a441040';g.lineWidth=1;for(let y=10;y<h;y+=9){const q=1-y/h;g.beginPath();g.moveTo(x-w*q,B-y);g.lineTo(x+w*q,B-y);g.stroke()}};g.globalAlpha=.8;P(270,66,58);P(460,80,72);P(366,96,90);g.globalAlpha=1;
   g.save();g.translate(C,46);for(const x of[-246,-196,196,246]){g.save();g.translate(x,0);g.globalAlpha=.85;if(Math.abs(x)<200)ankh(g,16,'#1c4fae');else eye(g,17,'#b04a16');g.restore()}g.restore()})},
 clock(g){const r=seeded(33),G=(x,y,R,n,a,c,s)=>{g.save();g.translate(x,y);g.rotate(a);cog(g,R,n,c,.16,s,'#1a0c0470');g.restore()};
  g.globalAlpha=.6;for(const[x,y,R,n,c,s]of[[120,330,104,22,'#a8743a',6],[226,470,74,16,'#7c5530',5],[620,410,104,22,'#a8743a',6],[514,270,74,16,'#7c5530',5],[330,620,92,20,'#8d6434',6],[410,120,92,20,'#8d6434',6],[472,662,62,14,'#a8743a',5],[268,78,62,14,'#a8743a',5],[60,486,52,12,'#7c5530',4],[680,254,52,12,'#7c5530',4],[560,560,58,13,'#8d6434',5],[180,180,58,13,'#8d6434',5]])G(x,y,R,n,r(),c,s);g.globalAlpha=1;
  g.save();g.translate(C,C);dot(g,0,0,196,'#f2dcae');ring(g,0,0,196,7,'#b8802c');dot(g,0,0,114,'#b8802c');dot(g,0,0,110,rad(g,0,0,0,110,'#7a4c26','#4a2c14'));ring(g,0,0,188,1.6,'#5a3410');for(let i=0;i<60;i++){g.save();g.rotate(i*T/60);g.fillStyle='#4a2a10';g.fillRect(-(i%5?.8:2.4),-182,i%5?1.6:4.8,i%5?8:16);g.restore()}
  g.fillStyle='#4a2a10';g.font='700 27px Georgia,serif';g.textAlign='center';g.textBaseline='middle';['XII','I','II','III','IIII','V','VI','VII','VIII','IX','X','XI'].forEach((t,i)=>{g.save();g.rotate(i*T/12);g.translate(0,-146);g.fillText(t,0,0);g.restore()});g.restore();
  four(g,()=>{for(let x=110;x<B-90;x+=52){dot(g,x+1,B-15,5.500,'#1a0c0480');dot(g,x,B-16,5,'#e0a437');dot(g,x-1.300,B-17.300,1.700,'#fff3c4')}})},
 deep(g){const r=seeded(52);g.save();g.globalCompositeOperation='screen';for(let i=0;i<7;i++){const x=-60+i*130;poly(g,[[x,0],[x+46,0],[x+210+i*12,B],[x+60,B]],'#3aa8e01c')}for(let i=0;i<12;i++){const x=r()*B,y=r()*B,z=80+r()*130,c=['#1a7fd0','#6a3ae0','#12a8a0'][i%3];dot(g,x,y,z,rad(g,x,y,0,z,c+'50',c+'00'))}g.restore();
  // a whale passing below
  g.save();g.translate(366,566);g.rotate(-.16);g.scale(1.25,1.25);g.globalAlpha=.55;g.beginPath();g.moveTo(-170,4);g.bezierCurveTo(-166,-44,-60,-58,40,-34);g.bezierCurveTo(90,-22,120,-16,150,-34);g.quadraticCurveTo(150,-60,186,-72);g.quadraticCurveTo(180,-44,164,-26);g.quadraticCurveTo(190,-20,204,2);g.quadraticCurveTo(170,2,150,-12);g.bezierCurveTo(100,20,20,46,-70,42);g.bezierCurveTo(-130,40,-168,30,-170,4);g.fillStyle='#4a86c8';g.fill();g.beginPath();g.moveTo(-168,10);g.bezierCurveTo(-120,20,-60,22,-10,38);g.bezierCurveTo(-70,46,-160,42,-168,10);g.fillStyle='#a8d4f0';g.fill();g.beginPath();g.moveTo(-60,26);g.quadraticCurveTo(-40,70,-6,78);g.quadraticCurveTo(-14,50,-22,26);g.fillStyle='#3a70b0';g.fill();dot(g,-122,0,4,'#06122e');g.restore();
  for(const[x,y,s,a,b,q]of[[170,250,44,'#7ff0ff','#7a5cff',-.12],[586,210,36,'#ff9af0','#a04dff',.16],[612,452,27,'#9affd8','#1fb0a0',.1],[120,440,24,'#ffd0a0','#ff6a8a',-.1],[330,96,24,'#9affd8','#1fb0a0',.05],[470,600,20,'#7ff0ff','#7a5cff',.1]]){dot(g,x,y,s*2,rad(g,x,y,0,s*2,a+'48',a+'00'));g.save();g.translate(x,y);g.rotate(q);g.globalAlpha=.86;bell(g,s,a,b);g.restore()}
  for(let i=0;i<170;i++){const x=r()*B,y=r()*B;dot(g,x,y,.6+r()*1.800,['#8ff6ff','#ffffff','#c79bff'][i%3]+'a8')}for(let i=0;i<30;i++)ring(g,r()*B,r()*B,2.500+r()*5,1.200,'#c8f4ff60')}
});
