import test from'node:test';import assert from'node:assert/strict';
import*as E from'../js/engine.js';import{PUZ}from'../js/puzzles.js';
const aim=(G,perfect)=>{const g=E.think(G,5,perfect);let r;while(!(r=g.next()).done);return r.value};
function shoot(G,p,v=E.vmax(5)){const s=G.seats[G.cur],[x,y]=E.toW(s.seat,p.x,E.BY),[dx,dy]=E.dirW(s.seat,Math.sin(p.a),-Math.cos(p.a));
 G.pots=[];G.foul=false;G.bodies.unshift({k:'s',x,y,vx:dx*p.p*v,vy:dy*p.p*v});let n=0;while(E.step(G.bodies,(t,b)=>{if(t==='pot')b.k==='s'?G.foul=true:G.pots.push(b.k)}))assert.ok(n++<6000,'shot never stops');
 G.bodies=G.bodies.filter(b=>b.k!=='s')}
for(const[mode,size]of[['carrom',2],['free',2],['pool',2],['carrom',4]])test(`full ${mode} matches finish with every puck accounted for (${size} players)`,()=>{
 for(let k=0;k<6;k++){const G=E.newMatch({mode,kind:'bot',seats:size===4?[0,1,2,3].map(i=>({seat:i,team:i%2,ai:2})):[{seat:0,team:0,ai:1},{seat:2,team:1,ai:2}]});let w=-1,n=0;
  while(w<0){assert.ok(n++<400,'match never ends');shoot(G,aim(G));const r=E.resolve(G),held=mode==='carrom'&&G.queen.s!=='board'?1:0;
   assert.equal(G.bodies.length+G.teams[0].got.length+G.teams[1].got.length+held,mode==='pool'?18:19);w=r.win;if(!r.again)E.passTurn(G)}}});
const base=o=>({...E.newMatch({mode:'carrom',kind:'bot',seats:[{seat:0,team:0},{seat:2,team:1}]}),first:false,...o});
test('a queen that is not covered goes back',()=>{const G=base({pots:['q']});G.bodies=G.bodies.filter(b=>b.k!=='q');assert.equal(E.resolve(G).again,true);assert.equal(G.queen.s,'pending');G.pots=[];const r=E.resolve(G);assert.equal(r.again,false);assert.equal(G.queen.s,'board');assert.ok(G.bodies.some(b=>b.k==='q'))});
test('potting the striker returns a puck and ends the turn',()=>{const G=base({foul:true,pots:['w']});G.teams[0].got=['w','w'];G.bodies=G.bodies.filter(b=>b.k!=='w');const r=E.resolve(G);assert.equal(r.again,false);assert.equal(G.teams[0].got.length,1);assert.equal(G.bodies.filter(b=>b.k==='w').length,2)});
test('you cannot win Carrom while the queen is on the board',()=>{const G=base({pots:['w']});G.teams[0].got=Array(8).fill('w');assert.equal(E.resolve(G).win,-1);assert.equal(G.teams[0].got.length,8)});
test('every trick shot can be solved within its par',()=>{PUZ.forEach((z,i)=>{let ok=false;for(let t=0;t<40&&!ok;t++){const G=E.newMatch({mode:'pool',kind:'trick',par:z.par,first:false,seats:[{seat:0,team:0,ai:3}]});G.bodies=z.b.map(b=>E.disc(...b));let r={win:-1};while(r.win<0){shoot(G,aim(G,true));r=E.resolve(G)}ok=r.win===0&&G.used<=z.par}assert.ok(ok,`${i+1} ${z.n}`)})});
