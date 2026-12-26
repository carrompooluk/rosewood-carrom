// Aiming: what the shot in front of you would do, and gentle help lining it up.
// Everything is in the shooter's own view, with their line at the bottom.
import{B,R,SR,BY,POCK}from'./engine.js';
export const wrap=a=>{a%=2*Math.PI;return a>Math.PI?a-2*Math.PI:a<-Math.PI?a+2*Math.PI:a};
const toWall=(x,y,dx,dy,r)=>{const f=(p,d)=>d>1e-6?(B-r-p)/d:d<-1e-6?(r-p)/d:1e9,a=f(x,dx),b=f(y,dy);return a<b?[a,0]:[b,1]};
const ray=(bs,x,y,dx,dy,rr,skip)=>{let t=1e9,hit=null;for(const b of bs){if(b===skip)continue;const ox=b.x-x,oy=b.y-y,u=ox*dx+oy*dy,q=ox*ox+oy*oy-u*u;if(u>0&&q<rr*rr){const v=u-Math.sqrt(rr*rr-q);if(v>-1&&v<t){t=v;hit=b}}}return[t,hit]};
export function lineup(bs,x,a){
 const dx=Math.sin(a),dy=-Math.cos(a),[wt,side]=toWall(x,BY,dx,dy,SR),[t,hit]=ray(bs,x,BY,dx,dy,R+SR);
 if(!hit||t>wt){ // cushion first: show the bounce
  const gx=x+dx*wt,gy=BY+dy*wt,rx=side?dx:-dx,ry=side?-dy:dy,[w2]=toWall(gx,gy,rx,ry,SR),[t2]=ray(bs,gx,gy,rx,ry,R+SR),l=Math.min(w2,t2);
  return{gx,gy,hit:null,bx:gx+rx*l,by:gy+ry*l,pot:-1}}
 const gx=x+dx*t,gy=BY+dy*t,m=Math.hypot(hit.x-gx,hit.y-gy)||1,nx=(hit.x-gx)/m,ny=(hit.y-gy)/m;
 let[len]=toWall(hit.x,hit.y,nx,ny,R),pot=-1;const[t2]=ray(bs,hit.x,hit.y,nx,ny,2*R,hit);
 POCK.forEach((p,i)=>{const u=(p[0]-hit.x)*nx+(p[1]-hit.y)*ny,q=Math.abs((p[0]-hit.x)*ny-(p[1]-hit.y)*nx);if(u>0&&q<19&&u<t2){pot=i;len=u}});
 if(t2<len)len=t2;
 const c=dx*nx+dy*ny,sx=dx-c*nx,sy=dy-c*ny,sl=Math.hypot(sx,sy);
 return{gx,gy,hit,tx:nx,ty:ny,len,pot,sx:sl>.05?sx/sl:0,sy:sl>.05?sy/sl:0,cut:sl}}
// If the aim is nearly on a potting line, ease it onto that line. reach is how near counts, in radians.
export function assist(bs,x,a,wanted,reach){
 let best=reach,to=null;
 for(const b of bs){if(!wanted(b.k))continue;
  for(const p of POCK){let dx=p[0]-b.x,dy=p[1]-b.y;const D=Math.hypot(dx,dy)||1;dx/=D;dy/=D;
   const gx=b.x-dx*(R+SR),gy=b.y-dy*(R+SR);if(gx<SR||gx>B-SR||gy<SR||gy>B-SR)continue;
   const ex=gx-x,ey=gy-BY,E=Math.hypot(ex,ey)||1;if((ex*dx+ey*dy)/E<.18)continue;
   const g=Math.atan2(ex,-ey),d=Math.abs(wrap(g-a));if(d>=best)continue;
   if(ray(bs,x,BY,ex/E,ey/E,R+SR-.5)[1]!==b||ray(bs,b.x,b.y,dx,dy,2*R-1,b)[0]<D-R)continue;
   best=d;to=g}}
 return to===null?a:to+wrap(a-to)*.12}
