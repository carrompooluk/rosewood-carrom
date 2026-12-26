// Every sound is made in code, so there are no audio files.
import{S}from'./store.js';

let AC=null,last=0,hiss=null;
export function tone(f,d,v,type='sine',at=0,to=f){if(!AC||S.mute||!S.vol)return;v*=S.vol/80;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}
// filtered noise, for a crowd, a whoosh and a drum
function noise(d,v,f,q,at=0,rise=.02,to=f){if(!AC||S.mute||!S.vol)return;v*=S.vol/80;
 if(!hiss){hiss=AC.createBuffer(1,AC.sampleRate*2,AC.sampleRate);const b=hiss.getChannelData(0);for(let i=0;i<b.length;i++)b[i]=Math.random()*2-1}
 const t=AC.currentTime+at,s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=hiss;s.loop=true;b.type='bandpass';b.Q.value=q;b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+rise);g.gain.exponentialRampToValueAtTime(.0001,t+d);s.connect(b).connect(g).connect(AC.destination);s.start(t,Math.random());s.stop(t+d)}
export function snd(k,v=1){if(!AC||S.mute)return;const n=AC.currentTime;
 if(k==='hit'){if(n-last<.012)return;last=n;const a=Math.min(.3,v/5000+.02);tone(2300+Math.random()*500,.045,a,'triangle');tone(950,.03,a*.8,'square')}
 else if(k==='shoot'){noise(.16,.05+v*.16,900,.8,0,.01,300+v*2200);tone(180,.09,.12+v*.2,'triangle',0,70)}
 else if(k==='wall')tone(210,.09,Math.min(.35,v/4500),'triangle',0,120);
 else if(k==='pot'){const u=2**(Math.min(8,v-1)/12);tone(320*u,.16,.3,'triangle',0,95);tone(140,.22,.25,'sine',.07,70);tone(880*u,.22,.1,'triangle',.05);tone(1320*u,.3,.07,'triangle',.11)}
 else if(k==='good')[660,880].forEach((f,i)=>tone(f,.16,.12,'triangle',i*.08));
 else if(k==='bad')tone(240,.35,.14,'sawtooth',0,110);
 else if(k==='win')[523,659,784,1047,1319].forEach((f,i)=>tone(f,.3,.14,'triangle',i*.11));
 else if(k==='cheer'){noise(1.7,.05+.05*v,1100,.7,0,.25);noise(1.4,.03+.03*v,2300,1.2,.1,.3);for(let i=0;i<14*v;i++)noise(.05,.05,1500+Math.random()*1200,2,.15+Math.random()*1.1,.004)}
 else if(k==='ooh')noise(.8,.06,520,2.5,0,.2,330);
 else if(k==='drum')for(let i=0;i<9;i++){tone(150,.09,.1+i*.02,'sine',i*.075,60);noise(.05,.03+i*.008,1800,1,i*.075,.004)}
 else if(k==='vs'){tone(90,.5,.35,'sine',0,40);noise(.4,.1,300,.7,0,.01,120);tone(392,.4,.09,'sawtooth',.02);tone(587,.4,.07,'sawtooth',.02)}
 else if(k==='burst'){noise(.7,.2,700,.6,0,.01,3200);tone(110,.5,.3,'sine',0,45);[784,988,1175,1568,1976].forEach((f,i)=>tone(f,.45,.07,'triangle',.05+i*.05))}
 else if(k==='turn')tone(740,.12,.12,'triangle');
 else if(k==='tick')tone(1200,.03,.08,'square')}
addEventListener('pointerdown',()=>{if(!AC)try{AC=new AudioContext()}catch{}AC?.resume?.()},true);
