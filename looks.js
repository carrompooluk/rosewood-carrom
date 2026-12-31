// The character builder on the Profile page.
import{S}from'./store.js';
import{avatar,PARTS,FREE,isFree,encode,decode,codeOf,randomFace}from'./avatar.js';
import{RAR,RCOL,WEAR}from'./data.js';
let part='hair';
export function builder(){const o=decode(codeOf(S.av)),p=PARTS.find(x=>x.k===part);
 return`<div class="card looks"><div class="lookside"><div class="lookbig">${avatar(S.av)}</div><button class="alt" data-do="surprise">Surprise me</button></div><div><h3>Your character</h3><div class="parts">${PARTS.map(x=>`<button data-do="part" data-a="${x.k}" aria-pressed="${x.k===p.k}">${x.n}</button>`).join('')}</div><div class="opts${p.colour?' sw':''}">${p.v.map((v,i)=>{const w=WEAR.find(w=>w.p===p.k&&w.i===i),shut=w&&!S.aw.includes(w.id);
  return`<button ${shut?`data-do="peek" data-t="aw" data-a="${w.id}"`:`data-do="look" data-a="${i}"`} aria-pressed="${o[p.k]===i}" aria-label="${w?w.n+(shut?', locked':''):p.n+' '+(i+1)}" ${w?`class="rare${shut?' shut':''}" style="--rc:${RCOL[w.r]}" title="${w.n}, ${RAR[w.r]}"`:''}>${p.colour?`<i style="background:${v}"></i>`:avatar(encode({...o,[p.k]:i}))}</button>`}).join('')}</div>${FREE[p.k]?'<p class="mini" style="margin-top:12px">Click a locked one to see how to get it.</p>':''}</div></div>`}
export const lookActs=({show,save})=>({part(a){part=a;show('profile',1)},
 look(a){if(!isFree(part,+a)&&!S.aw.includes(part+a))return;S.av=encode({...decode(codeOf(S.av)),[part]:+a});save();show('profile',1)},
 surprise(){S.av=encode({...decode(randomFace()),frame:decode(codeOf(S.av)).frame});save();show('profile',1)}});
