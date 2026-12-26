// Names are public, so tidy them and turn away the worst words, including common tricks for hiding them.
// This is a safety net, not a full moderation system. Add words to these lists as you need to.

// Refused anywhere in a name
const BAD=`
  fuck shit cunt bitch nigg fagg faggot rape rapist hitler nazi kike
  chink spic wank whore slut pussy dick cock penis vagina porn paki
  coon tranny retard pedo paedo incest isis kkk
`.trim().split(/\s+/);

// Refused only as a whole word, because they appear inside ordinary names
const WHOLE=`
  ass arse cum tit tits sex fag gook
`.trim().split(/\s+/);

// Real names and words that happen to contain something from the first list
const OKAY=`
  cockburn hancock peacock dickens dickson scunthorpe raccoon cocktail
  grape drape crisis spice shitake
`.trim().split(/\s+/);

// Numbers and symbols people use in place of letters
const MAP={0:'o',1:'i',3:'e',4:'a',5:'s',7:'t',8:'b','@':'a','$':'s','!':'i','|':'i'};

export function badName(name){
  const text=name.normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[0134578@$!|]/g,c=>MAP[c]);
  const flat=text.replace(/[^a-z]/g,'');            // without spaces and dots
  const single=w=>w.replace(/(.)\1+/g,'$1');        // repeated letters count once
  if(OKAY.some(w=>flat.includes(w)))return false;
  return BAD.some(w=>flat.includes(w)||w.length>4&&single(flat).includes(single(w)))||text.split(/[^a-z]+/).some(w=>WHOLE.includes(w));
}

export function cleanName(name){
  const n=String(name||'').replace(/\s+/g,' ').trim().slice(0,14);
  return !n||badName(n)?'Player '+(1000+Math.floor(Math.random()*9000)):n;
}
