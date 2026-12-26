// Everything you can win, buy or choose in the game.
export const MODES=[['carrom','Carrom','Pot your nine and cover the queen'],['free','Freestyle','Any puck scores. First to 160'],['pool','Disc pool','No queen. Pot your nine first']];
export const WHO=[['bot','Computer','1 v 1'],['team','Team','2 v 2'],['local','Friends','This PC'],['practice','Practice','No stake']];
export const ARENA=[
 {n:'Chai stall',lv:1,fee:50,ai:0,tag:'Relaxed',g:'#9b2230',d:'#33091a',m:'#b5363c',m2:'#d98a3a'},
 {n:'Kite roof',lv:2,fee:200,ai:1,tag:'Steady',g:'#0e6d83',d:'#052837',m:'#1d8699',m2:'#f0b54a'},
 {n:'Night bazaar',lv:4,fee:1000,ai:2,tag:'Sharp',g:'#642a70',d:'#230a30',m:'#7d3d88',m2:'#e88a5a'},
 {n:'Palace hall',lv:7,fee:5000,ai:3,tag:'Master',g:'#23398c',d:'#0a1238',m:'#3650a8',m2:'#e6c46a'}];
export const STR=[ // id, name, rarity, force, aim, time, colours, pattern, petals
 ['ivory','Ivory',0,3,3,3,['#fff8e6','#e3cfa0','#a5352f'],'ring',6],
 ['marigold','Marigold',0,4,3,3,['#ffd75e','#f08a12','#8c2f06'],'petal',12],
 ['tamarind','Tamarind',0,3,5,3,['#d59a63','#7c3f1d','#ffe0b0'],'swirl',5],
 ['kingfisher','Kingfisher',1,4,5,4,['#5fd4f0','#0f6fb0','#ff9a3d'],'petal',7],
 ['pomegranate','Pomegranate',1,6,3,4,['#ff7d86','#a80f34','#ffe3d6'],'dots',10],
 ['monsoon','Monsoon',1,4,4,6,['#c7d6e6','#48607f','#ffffff'],'swirl',9],
 ['peacock','Peacock',2,6,6,4,['#2fd0b0','#0b4f86','#ffcf4a'],'eye',9],
 ['tiger','Tiger eye',2,8,4,5,['#ffb84a','#6b2c05','#1c0c04'],'star',8],
 ['moonstone','Moonstone',3,7,7,7,['#ffffff','#8f9be0','#4b3fa0'],'star',12]].map(a=>({id:a[0],n:a[1],r:a[2],f:a[3],a:a[4],t:a[5],c:a[6],p:a[7],k:a[8]}));
export const RAR=['Common','Rare','Epic','Legendary'],NEED=[2,4,8,14],COST=[150,450,1200,3000];
export const PUCK=[
 {id:'wood',n:'Boxwood and ebony',$:0,w:['#f8e6bd','#d9b472','#a87b3c'],b:['#5c4a42','#2b201d','#0d0807'],q:['#ff6a62','#cf1f2c','#7a0b17']},
 {id:'shell',n:'Shell and ink',$:900,w:['#ffffff','#e4dff0','#a79fc0'],b:['#5a6fb8','#1c2c6b','#0a123a'],q:['#ffd35a','#ee8f0c','#8f4a00']},
 {id:'sweet',n:'Sweet shop',$:2200,w:['#ffe0ea','#ff9dbb','#c9507a'],b:['#7a4bb8','#43207c','#1e0a40'],q:['#fff3a0','#ffcc1f','#a87300']},
 {id:'metal',n:'Brass and iron',$:4500,w:['#ffe9a6','#d9a436','#85570c'],b:['#8b939c','#3f464e','#171b20'],q:['#ff8a5c','#c23c12','#6b1a02']}];
export const BOARDS=[
 {id:'birch',n:'Birch and rosewood',$:0,f:['#f6dca6','#e8c383','#cf9f58'],w:['#8a3a24','#5a1d12','#32100a'],l:'#241109',a:'#b3202c'},
 {id:'walnut',n:'Walnut and maple',$:1200,f:['#c98f5c','#a96e3e','#85502a'],w:['#e9c68c','#c69a58','#8a6129'],l:'#fff0cf',a:'#ffcf5a'},
 {id:'lagoon',n:'Lagoon lacquer',$:2800,f:['#59c3c4','#2d9fa8','#177786'],w:['#f0e3c4','#cdb583','#8f7644'],l:'#052f3a',a:'#ffdf70'},
 {id:'slate',n:'Slate and brass',$:6000,f:['#5d6473','#434956','#2f343f'],w:['#e9c262','#b98a2a','#6e4b0c'],l:'#f5dfa3',a:'#ff7a5c'}];
export const BOTS=[['Meera',1],['Dadu',2],['Iqbal',3],['Zoya',4],['Farhan',5],['Lata',6],['Joseph',7],['Nani',8]];
export const AV=[['#ffcf7a','#c98a5b','#2a1713','cap','#0e6d83'],['#f7a6b4','#b9774c','#1d100c','bun','#ffb322'],['#9fd6cf','#d3a27c','#e9e4dc','old','#642a70'],['#ffe08a','#8d5636','#120a08','turban','#d2432f'],['#c9b6f2','#e0ab82','#4a2417','long','#0f8f7b'],['#a9d48f','#a4683f','#17100d','beard','#23398c'],['#ffb98a','#c68a60','#33201a','plait','#c02a56'],['#a8d0f5','#6f4229','#0f0a09','flat','#f08a12'],['#f5c1dc','#cf9d78','#f2efe9','bun','#1c7a4d']];
export const WEEK=[['pots','Pot 40 pucks',40,400],['wins','Win 5 matches',5,600],['queens','Pot the queen 3 times',3,500]];
export const WHEEL=[100,'card',250,50,'rare',150,500,75];
export const BADGES=[ // id, name, how, test(S)
 ['first','First win','Win a match',s=>s.stat.won>=1],['ten','Regular','Win 10 matches',s=>s.stat.won>=10],['fifty','House champion','Win 50 matches',s=>s.stat.won>=50],
 ['run5','On a roll','Win 5 in a row',s=>s.stat.best>=5],['clean','Clean hands','Win without a foul',s=>s.hist.some(m=>m.w&&!m.x&&!m.L.foul)],['five','High five','Pot 5 in one visit',s=>s.hist.some(m=>m.L.best>=5)],
 ['queen10','Royal guard','Pot and cover 10 queens',s=>s.stat.queens>=10],['pots100','Century','Pot 100 pucks',s=>s.stat.pots>=100],['pots1k','Collector','Pot 1,000 pucks',s=>s.stat.pots>=1000],
 ['online','Hello, world','Win an online match',s=>s.stat.onw>=1],['online10','Well travelled','Win 10 online matches',s=>s.stat.onw>=10],['county','Rising star','Reach the County league',s=>s.rt>=1100],
 ['cup','Cup winner','Win a cup',s=>s.stat.cups>=1],['gold','Golden touch','Pot the golden shot',s=>s.stat.gold>=1],['trick','Trickster','Solve 12 trick shots',s=>Object.values(s.trick).filter(Boolean).length>=12],
 ['palace','Palace guest','Win in the Palace hall',s=>s.hist.some(m=>m.w&&!m.x&&m.a===3&&['bot','team','cup'].includes(m.k))]];
