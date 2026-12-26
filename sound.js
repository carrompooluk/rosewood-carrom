// Every sound is made in code, so there are no audio files.
import{S}from'./store.js';

let AC=null,last=0;
export function tone(f,d,v,type='sine',at=0,to=f){if(!AC||S.mute||!S.vol)return;v*=S.vol/80;const t=AC.currentTime+at,o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+d);g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+d)}
export function snd(k,v=1){if(!AC||S.mute)return;const n=AC.currentTime;
 if(k==='hit'){if(n-last<.012)return;last=n;const a=Math.min(.3,v/5000+.02);tone(2300+Math.random()*500,.045,a,'triangle');tone(950,.03,a*.8,'square')}
 else if(k==='wall')tone(210,.09,Math.min(.35,v/4500),'triangle',0,120);
 else if(k==='pot'){tone(320,.16,.3,'triangle',0,95);tone(140,.22,.25,'sine',.07,70)}
 else if(k==='good')[660,880].forEach((f,i)=>tone(f,.16,.12,'triangle',i*.08));
 else if(k==='bad')tone(240,.35,.14,'sawtooth',0,110);
 else if(k==='win')[523,659,784,1047,1319].forEach((f,i)=>tone(f,.3,.14,'triangle',i*.11));
 else if(k==='turn')tone(740,.12,.12,'triangle');
 else if(k==='tick')tone(1200,.03,.08,'square')}
addEventListener('pointerdown',()=>{if(!AC)try{AC=new AudioContext()}catch{}AC?.resume?.()},true);

