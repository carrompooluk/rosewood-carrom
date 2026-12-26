// Physics, rules and computer players. Nothing in this file touches the page, so it can be tested on its own.
export const B=740,C=B/2,R=16,SR=21,PR=27,PC=24,BY=622,X0=150,X1=590,DT=1/400;
export const POCK=[[PC,PC],[B-PC,PC],[B-PC,B-PC],[PC,B-PC]];
export const FRIC=820,DRAG=.28,EW=.74,EB=.92;
export const VAL={w:20,b:10,q:50};
export const vmax=f=>2350+f*130;
export const disc=(k,x,y)=>({k,x,y,vx:0,vy:0});
export const rad=b=>b.k==='s'?SR:R, mass=b=>b.k==='s'?2.6:1;
// seat s sees the board from its own side: turn a point/direction by quarter turns
export function toW(s,x,y){for(let i=0;i<s;i++)[x,y]=[y,B-x];return[x,y]}
export function fromW(s,x,y){for(let i=0;i<s;i++)[x,y]=[B-y,x];return[x,y]}
export function dirW(s,x,y){for(let i=0;i<s;i++)[x,y]=[y,-x];return[x,y]}

export function step(bs,ev){
  let moving=false;
  for(const b of bs){
    if(!b.vx&&!b.vy)continue;
    b.x+=b.vx*DT;b.y+=b.vy*DT;
    const v=Math.hypot(b.vx,b.vy),n=Math.max(0,v-(FRIC+DRAG*v)*DT);
    if(n<4){b.vx=b.vy=0}else{b.vx*=n/v;b.vy*=n/v;moving=true}
  }
  for(let i=0;i<bs.length;i++){
    const a=bs[i];
    for(let j=i+1;j<bs.length;j++){
      const b=bs[j];
      const dx=b.x-a.x,dy=b.y-a.y,rr=rad(a)+rad(b);
      if(dx>rr||dx<-rr||dy>rr||dy<-rr)continue;
      const d2=dx*dx+dy*dy;
      if(d2>=rr*rr)continue;
      const d=Math.sqrt(d2)||.01,nx=dx/d,ny=dy/d,ma=mass(a),mb=mass(b),t=ma+mb,o=rr-d+.01;
      a.x-=nx*o*mb/t;a.y-=ny*o*mb/t;b.x+=nx*o*ma/t;b.y+=ny*o*ma/t;
      const rv=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
      if(rv<=0)continue;
      const J=(1+EB)*rv/(1/ma+1/mb);
      a.vx-=J/ma*nx;a.vy-=J/ma*ny;b.vx+=J/mb*nx;b.vy+=J/mb*ny;
      moving=true;if(ev&&rv>25)ev('hit',rv,a,b);
    }
  }
  for(let i=bs.length-1;i>=0;i--){
    const b=bs[i],r=rad(b);
    const h=(b.x<r&&b.vx<0)||(b.x>B-r&&b.vx>0),k=(b.y<r&&b.vy<0)||(b.y>B-r&&b.vy>0);
    if(h){if(ev)ev('wall',Math.abs(b.vx),b);b.vx*=-EW;b.vy*=.98}
    if(k){if(ev)ev('wall',Math.abs(b.vy),b);b.vy*=-EW;b.vx*=.98}
    b.x=Math.min(B-r,Math.max(r,b.x));b.y=Math.min(B-r,Math.max(r,b.y));
    if((b.x<70||b.x>B-70)&&(b.y<70||b.y>B-70))for(const p of POCK)
      if(Math.hypot(b.x-p[0],b.y-p[1])<PR*.88){bs.splice(i,1);if(ev)ev('pot',b,p);break}
  }
  return moving;
}
export function rack(q){
  const o=[];if(q)o.push(disc('q',C,C));
  const g=2*R+.4;
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3-Math.PI/2,m=a+Math.PI/6;
    o.push(disc(i%2?'b':'w',C+g*Math.cos(a),C+g*Math.sin(a)));
    o.push(disc('w',C+2*g*Math.cos(a),C+2*g*Math.sin(a)));
    o.push(disc('b',C+g*1.7321*Math.cos(m),C+g*1.7321*Math.sin(m)));
  }
  return o;
}
export function putBack(G,k){
  for(let n=0;n<400;n++){
    const a=n*2.4,r=n?7*Math.sqrt(n):0,x=C+r*Math.cos(a),y=C+r*Math.sin(a);
    if(G.bodies.every(b=>Math.hypot(b.x-x,b.y-y)>rad(b)+R+.3)){G.bodies.push(disc(k,x,y));return}
  }
}
export function newMatch(o){
  return Object.assign({mode:'carrom',kind:'bot',arena:0,cur:0,phase:'aim',pots:[],foul:false,first:true,
    queen:{s:'board',t:-1},teams:[{col:'w',got:[]},{col:'b',got:[]}],bodies:rack(o.mode!=='pool'),over:-1,n:0},o);
}
export const points=T=>T.got.reduce((s,k)=>s+VAL[k],0);
export const cnt=(T,k)=>T.got.filter(x=>x===k).length;
// Decide what a finished shot means. Returns {msg, again, win, own, queen}
export function resolve(G){
  const t=G.seats[G.cur].team,me=G.teams[t],op=G.teams[1-t],P=G.pots,Q=G.queen;
  const back=k=>putBack(G,k),r={msg:'',again:false,win:-1,own:0,queen:false};
  G.first=false;
  if(G.kind==='practice'){
    if(G.foul){P.forEach(back);r.msg='Striker potted. In a match that is a foul.'}
    else{me.got.push(...P);r.own=P.length}
    if(!G.bodies.length){G.bodies=rack(true);me.got=[];r.msg='Board cleared. Fresh rack!'}
    r.again=true;return r;
  }
  if(G.kind==='rush'){ // against the clock: every puck scores, and potting again raises the multiplier
    r.gain=0;r.again=true;
    if(G.foul){P.forEach(back);r.msg='Striker potted. Chain lost';G.chain=1}
    else if(P.length){r.gain=P.reduce((s,k)=>s+VAL[k],0)*G.chain;G.score+=r.gain;G.potted+=P.length;r.own=P.length;r.msg='+'+r.gain;G.chain=Math.min(5,G.chain+1);G.top=Math.max(G.top,G.chain)}
    else G.chain=1;
    if(G.bodies.length<5)G.bodies=rack(true);
    return r;
  }
  if(G.kind==='trick'){
    G.used=(G.used||0)+1;
    if(G.foul){P.forEach(back);r.msg='Striker potted. That shot is wasted'}
    else{me.got.push(...P);r.own=P.filter(k=>k==='w').length;if(P.includes('b'))r.win=1;else if(!G.bodies.some(b=>b.k==='w'))r.win=0}
    if(r.win<0&&G.used>=G.par+2)r.win=1;
    r.again=true;return r;
  }
  if(G.mode==='free'){
    if(G.foul){
      P.forEach(back);const l=me.got.pop();if(l)back(l);
      r.msg=l?`Foul! ${VAL[l]} points go back on the board`:'Foul! Striker potted';
    }else{
      me.got.push(...P);r.own=P.length;r.again=P.length>0;r.queen=P.includes('q');
      if(P.length)r.msg='+'+P.reduce((s,k)=>s+VAL[k],0);
      if(points(me)>=160)r.win=t;
    }
    return r;
  }
  const own=P.filter(k=>k===me.col).length,opp=P.filter(k=>k===op.col).length,q=P.includes('q');
  const pend=Q.s==='pending'&&Q.t===t;
  for(let i=0;i<opp;i++)op.got.push(op.col);
  if(G.foul){
    for(let i=0;i<own;i++)back(me.col);
    if(me.got.length){back(me.got.pop());r.msg='Foul! One of your pucks goes back'}else r.msg='Foul! Striker potted';
    if(q||pend){back('q');Q.s='board';Q.t=-1}
  }else{
    r.own=own;for(let i=0;i<own;i++)me.got.push(me.col);
    r.again=own>0;
    if(q){
      if(own){Q.s='done';Q.t=t;r.msg='Queen potted and covered!';r.queen=true}
      else{Q.s='pending';Q.t=t;r.again=true;r.msg='Queen potted! Now cover it with one of yours'}
    }else if(pend){
      if(own){Q.s='done';r.msg='Queen covered!';r.queen=true}
      else{Q.s='board';Q.t=-1;back('q');r.msg='Not covered. The queen goes back'}
    }
    if(me.got.length>=9){
      if(G.mode==='pool'||Q.s==='done')r.win=t;
      else{me.got.pop();back(me.col);r.again=false;r.msg='The queen must be covered before your last puck'}
    }
  }
  if(r.win<0&&op.got.length>=9){
    if(G.mode==='pool'||Q.s==='done')r.win=1-t;
    else{op.got.pop();back(op.col)}
  }
  return r;
}
export function passTurn(G){
  const Q=G.queen;
  if(Q.s==='pending'){Q.s='board';Q.t=-1;putBack(G,'q')}
  G.cur=(G.cur+1)%G.seats.length;
}
export const clearAt=(bs,x)=>bs.every(b=>Math.hypot(b.x-x,b.y-BY)>rad(b)+SR+.2);
export function nearestFree(bs,x){for(let d=0;d<440;d+=3)for(const s of[1,-1]){const q=x+s*d;if(q>=X0&&q<=X1&&clearAt(bs,q))return q}return x}
export const LV=[{k:5,r:2,n:.055},{k:12,r:8,n:.017},{k:22,r:16,n:.0075},{k:36,r:30,n:.0025}];
export const gauss=()=>Math.sqrt(-2*Math.log(1-Math.random()))*Math.cos(6.2832*Math.random());
export function trial(bs,x,a,v){
  const l=[{k:'s',x,y:BY,vx:Math.sin(a)*v,vy:-Math.cos(a)*v}];for(const b of bs)l.push({k:b.k,x:b.x,y:b.y,vx:0,vy:0});
  const p=[];let n=0;const ev=(t,b)=>{if(t==='pot')p.push(b.k)};
  while(step(l,ev)&&n++<1800);
  return{p,l};
}
// Computer player: line up geometric shots, try the best in the physics, then add human-sized error.
export function*think(G,force,perfect){
  const S=G.seats[G.cur],L=LV[S.ai],me=G.teams[S.team],op=G.teams[1-S.team],free=G.mode==='free'&&G.kind!=='trick';
  const bs=G.bodies.map(b=>{const[x,y]=fromW(S.seat,b.x,b.y);return disc(b.k,x,y)}),V=vmax(force);
  if(G.first)return{x:C+gauss()*30,a:gauss()*.03,p:.93+Math.random()*.07};
  const left=bs.filter(b=>b.k===me.col).length,qd=G.queen.s==='done',cs=[];
  for(const t of bs){
    if(!free&&t.k!==me.col&&t.k!=='q')continue;
    for(const p of POCK){
      let dx=p[0]-t.x,dy=p[1]-t.y;const D=Math.hypot(dx,dy)||1;dx/=D;dy/=D;
      const gx=t.x-dx*(R+SR),gy=t.y-dy*(R+SR);
      if(gx<SR||gx>B-SR||gy<SR||gy>B-SR)continue;
      for(let x=X0;x<=X1;x+=40){
        let ex=gx-x,ey=gy-BY;const E=Math.hypot(ex,ey);if(E<8||ey>-6)continue;ex/=E;ey/=E;
        const cut=ex*dx+ey*dy;if(cut<.2||!clearAt(bs,x))continue;
        let bl=0;
        for(const o of bs){if(o===t)continue;
          let u=(o.x-x)*ex+(o.y-BY)*ey;if(u>0&&u<E&&Math.abs((o.x-x)*ey-(o.y-BY)*ex)<R+SR-1)bl++;
          u=(o.x-t.x)*dx+(o.y-t.y)*dy;if(u>0&&u<D&&Math.abs((o.x-t.x)*dy-(o.y-t.y)*dx)<2*R-1)bl++;}
        cs.push({x,a:Math.atan2(ex,-ey),s:cut*2-bl*1.5-(E+D)/1400+Math.random()*.2,e:(E+D/cut)});
      }
    }
  }
  cs.sort((a,b)=>b.s-a.s);
  const list=[];
  for(const c of cs.slice(0,L.k)){const need=Math.sqrt(2*FRIC*c.e*1.6)/V;for(const m of[1.05,1.6])list.push({x:c.x,a:c.a,p:Math.min(1,Math.max(.22,need*m))})}
  for(let i=0;i<L.r;i++)list.push({x:X0+Math.random()*(X1-X0),a:(Math.random()-.5)*2.7,p:.4+Math.random()*.6});
  let best=null;
  for(const c of list){
    if(!clearAt(bs,c.x))continue;
    const{p,l}=trial(bs,c.x,c.a,c.p*V);let s=0;
    const own=p.filter(k=>k===me.col).length,q=p.includes('q');
    if(free)for(const k of p)s+=k==='s'?0:VAL[k];
    else{
      s+=own*12-p.filter(k=>k===op.col).length*9;
      if(G.mode==='carrom'){
        if(q)s+=own?26:left>1?13:9;
        if(!qd&&!q&&G.queen.s!=='pending'&&own>=left)s-=30;
        if(G.queen.s==='pending'&&own)s+=15;
      }
    }
    if(p.includes('s'))s-=45;
    for(const b of l)if(b.k!=='s'){let m=1e4;for(const k of POCK)m=Math.min(m,Math.hypot(b.x-k[0],b.y-k[1]));const g=Math.max(0,1-m/260);s+=b.k===op.col&&!free?-g*.7:g}
    if(!best||s>best.s)best={...c,s};
    yield;
  }
  if(!best)best={x:nearestFree(bs,C),a:0,p:.7};
  if(perfect)return best;
  return{x:best.x,a:Math.max(-1.45,Math.min(1.45,best.a+gauss()*L.n)),p:Math.min(1,Math.max(.15,best.p*(1+gauss()*L.n*2)))};
}

// How likely a team is to win from here. Fitted to about 780 simulated matches between equal players.
export function winChance(G,team){
  if(G.over>=0)return G.over===team?1:0;
  const free=G.mode==='free',a=G.teams[team],b=G.teams[1-team],mine=G.seats[G.cur].team===team?1:-1;
  const x=free?points(a):a.got.length,y=free?points(b):b.got.length,left=(free?160:9)-Math.max(x,y);
  const v=free?.193*mine+.317*(x-y)/10/Math.sqrt(Math.max(10,left)/18):.06*mine+.345*(x-y)/Math.sqrt(left+1);
  return 1/(1+Math.exp(-v));
}
