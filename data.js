// Everything you can win, buy or choose in the game.
export const MODES=[['carrom','Carrom','Pot your nine and cover the queen'],['free','Freestyle','Any puck scores. First to 160'],['pool','Disc pool','No queen. Pot your nine first']];
export const WHO=[['bot','Computer','1 v 1'],['team','Team','2 v 2'],['local','Friends','This PC'],['rush','Rush','90 seconds'],['practice','Practice','No stake']];
export const ARENA=[
 {n:'Chai stall',lv:1,fee:50,ai:0,tag:'Relaxed',g:'#c8402c',m:'#7d2318',m2:'#ffb199'},
 {n:'Kite roof',lv:2,fee:200,ai:1,tag:'Steady',g:'#12939a',m:'#0c5b63',m2:'#a5ece6'},
 {n:'Night bazaar',lv:4,fee:1000,ai:2,tag:'Sharp',g:'#7c4fd0',m:'#45297d',m2:'#d8c4ff'},
 {n:'Palace hall',lv:7,fee:5000,ai:3,tag:'Master',g:'#3a6be0',m:'#213f8c',m2:'#c3d5ff'}];
export const STR=[ // id, name, rarity, force, aim, time, colours, pattern, petals
 ['ivory','Ivory',0,3,3,3,['#fff8e6','#e3cfa0','#a5352f'],'ring',6],
 ['marigold','Marigold',0,4,3,3,['#ffd75e','#f08a12','#8c2f06'],'petal',12],
 ['tamarind','Tamarind',0,3,5,3,['#d59a63','#7c3f1d','#ffe0b0'],'swirl',5],
 ['kingfisher','Kingfisher',1,4,5,4,['#5fd4f0','#0f6fb0','#ff9a3d'],'petal',7],
 ['pomegranate','Pomegranate',1,6,3,4,['#ff7d86','#a80f34','#ffe3d6'],'dots',10],
 ['monsoon','Monsoon',1,4,4,6,['#c7d6e6','#48607f','#ffffff'],'swirl',9],
 ['peacock','Peacock',2,6,6,4,['#2fd0b0','#0b4f86','#ffcf4a'],'eye',9],
 ['tiger','Tiger eye',2,8,4,5,['#ffb84a','#6b2c05','#1c0c04'],'star',8],
 ['moonstone','Moonstone',3,7,7,7,['#ffffff','#8f9be0','#4b3fa0'],'star',12],
 // these have their own artwork in fancy.js
 ['lotus','Night lotus',1,4,6,4,['#f27ab4','#6b1f5c','#ffc93c']],['honey','Honeycomb',1,5,5,4,['#ffd75c','#a85c04','#7a3c00']],
 ['koi','Twin koi',2,5,7,5,['#6fe0e6','#0a3560','#ff8a2a']],['storm','Thunderhead',2,8,5,5,['#a9b9e6','#1a2350','#fff7b0']],['snow','Snow queen',2,5,6,7,['#ffffff','#3f86d6','#bfe4ff']],
 ['dragon','Dragon\'s eye',3,8,7,6,['#35b06f','#0c2a1c','#ffb91c']],['lion','Sun lion',3,8,6,7,['#ffce54','#8e2a08','#ffb52e']],['galaxy','Spiral galaxy',3,6,8,7,['#b27cff','#1b0f45','#8fd0ff']],['rose','Midnight rose',3,7,8,6,['#ff4a66','#3a0a16','#ff9aab']],
 ['phoenix','Phoenix',4,8,8,8,['#ffd23f','#8a1206','#ff8a1c']],['eclipse','Eclipse',4,8,8,8,['#fff3c4','#1a0f0a','#ffae3a']],['diamond','Royal diamond',4,8,8,8,['#ffffff','#5a9fd0','#bfe6ff']],['opal','Aurora opal',4,8,8,8,['#c8fff0','#3a4aa8','#ff8ad0']],
 // premium ones play exactly as well as the best striker you already own (see stats in progress.js)
 ['scarab','Winged scarab',5,3,3,3,['#ffe39a','#8a5a10','#ffc93c'],,,'pharaoh'],['cog','Master clock',5,3,3,3,['#fff0b0','#7a4a10','#ff9a3a'],,,'clock'],['jelly','Moon jelly',5,3,3,3,['#c8f8ff','#2a4ab0','#6af0ff'],,,'ocean']].map(a=>({id:a[0],n:a[1],r:a[2],f:a[3],a:a[4],t:a[5],c:a[6],p:a[7],k:a[8],...a[9]?{buy:a[9]}:{}}));
export const RAR=['Common','Rare','Epic','Legendary','Mythic','Premium'],RCOL=['#aeb9c7','#4aa8ff','#b07cff','#ffc145','#ff4f7b','#3fe0c0'],SPRICE=[300,2000,8000,30000,85000],NEED=[2,4,8,14],COST=[150,450,1200,3000];
export const PUCK=[
 {id:'wood',n:'Boxwood and ebony',$:0,w:['#f8e6bd','#d9b472','#a87b3c'],b:['#5c4a42','#2b201d','#0d0807'],q:['#ff6a62','#cf1f2c','#7a0b17']},
 {id:'shell',n:'Shell and ink',r:0,$:900,w:['#ffffff','#e4dff0','#a79fc0'],b:['#5a6fb8','#1c2c6b','#0a123a'],q:['#ffd35a','#ee8f0c','#8f4a00']},
 {id:'sweet',n:'Sweet shop',r:1,$:2200,w:['#ffe0ea','#ff9dbb','#c9507a'],b:['#7a4bb8','#43207c','#1e0a40'],q:['#fff3a0','#ffcc1f','#a87300']},
 {id:'metal',n:'Brass and iron',r:1,$:4500,w:['#ffe9a6','#d9a436','#85570c'],b:['#8b939c','#3f464e','#171b20'],q:['#ff8a5c','#c23c12','#6b1a02']},
 {id:'glass',n:'Glass marbles',r:1,$:7000,s:'glass',w:['#eafcff','#8fe0ea','#3a9fb5'],b:['#8a6bd8','#3b1f86','#160840'],q:['#ffb0a0','#f0402c','#8a1008']},
 {id:'lotusp',n:'Carved lotus',r:2,$:13000,s:'lotus',w:['#fffdf5','#f0dcbc','#b08a5a'],b:['#3f8f7c','#14504a','#062a28'],q:['#ff9fc2','#e0357a','#7a0a3c']},
 {id:'gems',n:'Crown jewels',r:2,$:18000,s:'gem',w:['#ffffff','#c8f0e4','#5fc4a8'],b:['#4f7dff','#1a34b0','#0a145a'],q:['#ff8aa0','#e0143c','#6a0318']},
 {id:'neonp',n:'Neon rings',r:3,$:32000,s:'neon',w:['#22e6ff','#3aeaff','#f0feff'],b:['#ff2fa8','#e0208c','#ffb8e2'],q:['#ffd23f','#ffc21a','#fffbe0']},
 {id:'royalp',n:'Gold and onyx',r:3,$:38000,s:'royal',w:['#fff3c4','#f2bf45','#a86a0c'],b:['#4a4e5c','#16181f','#050608'],q:['#ff6a7a','#c4122e','#5a0312']},
 {id:'astral',n:'Sun and moon',r:4,$:80000,s:'astral',w:['#fff1c0','#ffc52e','#a85a08'],b:['#8f9be0','#26307a','#0c1038'],q:['#ffcf6a','#f03a34','#1c0414']},
 {id:'master',n:'Master\'s set',r:3,s:'master',w:['#fffaf0','#f4dfae','#b98a3c'],b:['#7a2036','#3a0816','#160207'],q:['#ff8a5c','#e0381a','#7a1204'],how:['Reach Gold rank online',s=>[s.rg>=5?Math.min(1500,s.rt):0,1500]]},
 {id:'pharaohp',n:'Gold and lapis',r:5,buy:'pharaoh',s:'egypt',w:['#fff3c4','#f2c14e','#c8862a'],b:['#4a86f0','#1c4bb0','#0a1f5e'],q:['#ff9a6a','#d83c18','#7a1404']},
 {id:'clockp',n:'Brass and steel',r:5,buy:'clock',s:'gear',w:['#fff3c0','#e6ad40','#8a5614'],b:['#9aa6b4','#4a5562','#161c24'],q:['#ff9a70','#d0401c','#6a1404']},
 {id:'oceanp',n:'Ocean pearls',r:5,buy:'ocean',s:'pearl',w:['#fffdfb','#e6e2f0','#9a93b8'],b:['#6a7390','#2b3050','#0b0e20'],q:['#ffc0d0','#f0587e','#8a1238']}];
export const BOARDS=[ // f field, w frame, l lines, a accent, e edge of the board seen from the side
 {id:'birch',n:'Maple and walnut',$:0,f:['#f4e2c0','#ecd3a5','#dcbb85'],w:['#4a3029','#2f1e19','#170d0a'],l:'#2a1a14',a:'#d6382a',e:'#6b4537'},
 {id:'walnut',n:'Smoked oak',r:0,$:1200,f:['#c79a6c','#b08257','#8f6540'],w:['#e6d2b0','#cbb088','#94784f'],l:'#fff3dc',a:'#ffd27a',e:'#b2935f'},
 {id:'lagoon',n:'Lagoon',r:1,$:2800,f:['#7fd0cd','#55b5b7','#37969c'],w:['#17363c','#0f262b','#061114'],l:'#06323a',a:'#fff1b8',e:'#2b5058'},
 {id:'slate',n:'Slate and brass',r:1,$:6000,f:['#6b7280','#565d6a','#434954'],w:['#d8b768','#b08f3f','#6f5620'],l:'#f3e6c0',a:'#ff8a70',e:'#9c7c3a'},
 {id:'frost',n:'Frost',r:1,$:9000,f:['#f7f9fb','#e6ebf0','#cfd7df'],w:['#ffffff','#dfe4ea','#a9b2bd'],l:'#3a4657',a:'#3a6be0',e:'#c3ccd6'},
 {id:'jade',n:'Jade court',r:2,$:12000,f:['#a9d6bf','#86c0a4','#649f84'],w:['#1d2b27','#121c19','#070c0b'],l:'#0e3a2c',a:'#fff2cf',e:'#34504a'},
 // art and rim are drawn in fancy.js. dk marks a dark board, where pucks get a light edge so they stand out
 {id:'sakura',n:'Cherry blossom',r:2,$:20000,f:['#fff3ee','#fbdcdc','#eebfc6'],w:['#6a2a3c','#43172a','#200a14'],l:'#5a1c34',a:'#e8487f',e:'#7a3a4c',art:'sakura',rim:'vine',rc:['#ffb3cc','#ff7fab']},
 {id:'reef',n:'Coral reef',r:2,$:22000,f:['#8fe6e0','#4cc3cc','#1f93b0'],w:['#0f4560','#0a2f45','#051a28'],l:'#07394f',a:'#ffd25e',e:'#1b5570',art:'reef',rim:'wave',rc:['#8ff0ea']},
 {id:'marble',n:'White marble',r:2,$:26000,f:['#ffffff','#f1efec','#dcd8d2'],w:['#d8b768','#a97f2f','#5f4413'],l:'#4a3a20',a:'#c8962e',e:'#a88438',art:'marble',v:['#8d93a016','#7f869450','#c8962e90'],rim:'gold',rc:['#fff3cf','#8a5a10']},
 {id:'raja',n:'Maharaja\'s court',r:3,$:45000,f:['#fff2d2','#f6dba4','#e2b66c'],w:['#8e1030','#5c0820','#2a020e'],l:'#6e0c26',a:'#c4122e',e:'#7a1230',art:'raja',rim:'jewel',rc:['#ffd976','#d4143c','#1f8a55']},
 {id:'dragonb',n:'Golden dragon',r:3,$:50000,f:['#ffeec2','#f6d48a','#dda84a'],w:['#2a0c0a','#170504','#070101'],l:'#5a1206',a:'#d0280f',e:'#3a1410',art:'dragon',rim:'gold',rc:['#ffc93c','#b3200c']},
 {id:'neonb',n:'Neon city',r:3,$:55000,dk:1,f:['#343a78','#20244f','#111430'],w:['#14162c','#0b0c1c','#04050c'],l:'#7fe9ff',a:'#ff3fb4',e:'#1c1f40',art:'neon',rim:'tube',rc:['#22e6ff','#ff3fb4']},
 {id:'galaxyb',n:'Milky Way',r:4,$:95000,dk:1,f:['#4a3a9a','#2a1f6a','#120c3a'],w:['#221a4a','#130d30','#070416'],l:'#d8ccff',a:'#ff8ad8',e:'#2f2560',art:'galaxy',rim:'jewel',rc:['#c9b8ff','#ff6ac0','#4ad8ff']},
 {id:'peacockb',n:'Peacock throne',r:4,$:110000,f:['#d8fbee','#9ae6d2','#4fbfae'],w:['#0c5a5e','#06383e','#021a1e'],l:'#0a3a4a',a:'#1b2fa8',e:'#0f5a60',art:'peacock',rim:'jewel',rc:['#ffdb7a','#1ec7c0','#3a4ad8']},
 {id:'champ',n:'Champion\'s hall',r:4,dk:1,f:['#4a4650','#2c2a32','#17161b'],w:['#ffd976','#b98420','#6a460a'],l:'#ffe3a0',a:'#e0381a',e:'#a87a20',art:'champ',v:['#ffffff0c','#f2c14e58','#ffffff30'],rim:'gold',rc:['#fffbe0','#7a4a08'],how:['Win 3 knockout cups',s=>[s.stat.cups,3]]},
 {id:'pharaohb',n:'Valley of the kings',r:5,buy:'pharaoh',f:['#fbe6b4','#f0cd88','#d6a150'],w:['#1c3f9a','#122a6c','#081338'],l:'#4a2608',a:'#c2451c',e:'#1a3a8a',art:'egypt',rim:'jewel',rc:['#ffe08a','#e0481c','#1fb0a8']},
 {id:'clockb',n:'Clockmaker\'s bench',r:5,buy:'clock',f:['#8a6238','#684624','#452c14'],w:['#c8903a','#8d5e1e','#4e300c'],l:'#ffe2a0',a:'#e0481c',e:'#8a5a1e',art:'clock',rim:'gold',rc:['#fff0c0','#5a3408']},
 {id:'oceanb',n:'Midnight ocean',r:5,buy:'ocean',dk:1,f:['#1f5a98','#123a76','#081c48'],w:['#123a5a','#0a2440','#040e20'],l:'#a8f0ff',a:'#ff7ac8',e:'#123450',art:'deep',rim:'wave',rc:['#7ff0ff']}];
export const TRAILS=[
 {id:'none',n:'No trail',$:0,c:[]},{id:'light',n:'Soft light',r:0,$:600,c:['#ffffff']},{id:'ember',n:'Ember',r:1,$:2500,c:['#ff7a4a','#ffd08a']},
 {id:'tide',n:'Tide',r:1,$:2500,c:['#4fd3e8','#d2fbff']},{id:'royal',n:'Royal',r:1,$:5000,c:['#a987ff','#f0d9ff']},{id:'comet',n:'Comet',r:2,$:12000,c:['#ffe08a','#ff6a5c','#a987ff']},
 // k: the little things that scatter behind the striker, drawn in effects.js
 {id:'petals',n:'Falling petals',r:2,$:14000,c:['#ffb3cf'],k:'petal'},{id:'bubble',n:'Bubbles',r:1,$:6000,c:['#8fe6ff'],k:'bubble'},{id:'bolt',n:'Lightning',r:2,$:18000,c:['#7fd8ff'],k:'bolt'},
 {id:'rainbow',n:'Rainbow',r:3,$:30000,c:['#ff4b5c','#ff9a2e','#ffe14a','#4fe08a','#4aa8ff','#a86bff'],k:'bow'},{id:'stars',n:'Stardust',r:3,$:34000,c:['#b9a0ff'],k:'star'},{id:'fire',n:'Dragon fire',r:3,$:40000,c:['#ff5a1a','#ffc93c'],k:'fire'},
 {id:'gold',n:'Gold rush',r:4,$:75000,c:['#ffd24a','#fff3b8'],k:'coin'},{id:'ribbon',n:'Trickster\'s ribbon',r:3,c:['#ff3fb4','#22e6ff'],k:'ribbon',how:['Solve 20 trick shots',s=>[Object.values(s.trick).filter(Boolean).length,20]]},
 {id:'sand',n:'Golden sand',r:5,buy:'pharaoh',c:['#ffd976','#c8862a'],k:'sand'},{id:'cogs',n:'Loose cogs',r:5,buy:'clock',c:['#e0a437'],k:'cog'},{id:'tidal',n:'Living light',r:5,buy:'ocean',c:['#4ae8ff','#9a6aff'],k:'glow'},{id:'hearts',n:'Trail of hearts',r:5,buy:'support',c:['#ff8ab0'],k:'heart'}];
// What happens when you sink a puck. Everyone at the table sees it.
export const POTS=[{id:'spark',n:'Sparks',$:0},{id:'confetti',n:'Confetti',r:1,$:4000},{id:'splash',n:'Splash',r:1,$:6000},{id:'petals',n:'Blossom burst',r:2,$:12000},{id:'coins',n:'Coin fountain',r:2,$:16000},
 {id:'firework',n:'Fireworks',r:3,$:35000},{id:'thunder',n:'Thunderclap',r:3,$:38000},{id:'flame',n:'Phoenix flame',r:3,$:42000},{id:'hole',n:'Black hole',r:4,$:80000},{id:'crown',n:'Coronation',r:4,how:['Win 50 matches',s=>[s.stat.won,50]]},
 {id:'sunrise',n:'Rising sun',r:5,buy:'pharaoh'},{id:'spring',n:'Mainspring',r:5,buy:'clock'},{id:'bloom',n:'Jellyfish bloom',r:5,buy:'ocean'},{id:'love',n:'Heart burst',r:5,buy:'support'}];
// Character parts to unlock: part and number, as listed in avatar.js
export const WEAR=[['hair',18,'Cat ears',1,3000],['hair',19,'Wizard hat',2,9000],['hair',20,'Viking helm',2,11000],['hair',21,'Halo',3,26000],['hair',22,'Hair of fire',3,32000],['hair',23,'Maharaja turban',4,65000],
 ['extra',8,'Gold shades',1,4000],['extra',9,'Monocle',1,3500],['extra',10,'War paint',2,8000],['extra',11,'Masquerade mask',2,12000],['extra',12,'Neon visor',3,24000],
 ['top',6,'Space suit',2,14000],['top',7,'Knight\'s armour',3,28000],['top',8,'Royal robe',4,60000],
 ['bg',10,'Sunburst',1,3000],['bg',11,'Starry night',2,9000],['bg',12,'Flames',3,20000],['bg',13,'Peacock feathers',3,24000],
 ['frame',1,'Silver frame',1,5000],['frame',2,'Gold frame',2,15000],['frame',3,'Neon frame',3,30000],['frame',4,'Fire frame',3,36000],['frame',5,'Jewelled frame',4,70000],
 ['frame',6,'Laurel frame',3,0,['Win 25 online matches',s=>[s.stat.onw,25]]],
 ['hair',24,'Pharaoh\'s headdress',5,,,'pharaoh'],['extra',13,'Inventor\'s goggles',5,,,'clock'],['bg',14,'Under the sea',5,,,'ocean'],['frame',7,'Supporter\'s frame',5,,,'support']].map(([p,i,n,r,$,how,buy])=>({id:p+i,p,i,n,r,$,how,...buy?{buy}:{}}));
// Sold for real money, in pence with tax included. Looks only: nothing here may ever help anyone win, hold coins or chests, or be random.
export const PACKS=[
 {id:'pharaoh',n:'Valley of the kings',p:599,t:'Lapis, gold and a desert sun',c:'#ffc93c'},
 {id:'clock',n:'The clockmaker',p:599,t:'Brass cogs, ticking away',c:'#ff9a3a'},
 {id:'ocean',n:'Midnight ocean',p:599,t:'Pearls and living light',c:'#6af0ff'},
 {id:'support',n:'Supporter pack',p:199,t:'A small thank you for helping the game grow',c:'#ff8ab0'}];
export const packItems=id=>[['bd',BOARDS],['st',STR],['pk',PUCK],['tr',TRAILS],['pe',POTS],['aw',WEAR]].flatMap(([ty,all])=>all.filter(x=>x.buy===id).map(x=>[ty,x]));
export const BOTS=[['Meera',1],['Dadu',2],['Iqbal',3],['Zoya',4],['Farhan',5],['Lata',6],['Joseph',7],['Nani',8]];
export const WEEK=[['pots','Pot 40 pucks',40,400],['wins','Win 5 matches',5,600],['queens','Pot the queen 3 times',3,500]];
// Season track: free for everyone, restarts each month. n = coins, c = striker card of that rarity, t = trail, b = board
export const TIER=250,SEASON=[{n:100},{c:0},{n:150},{c:1},{t:'light',n:600},{n:200},{c:1},{n:250},{c:0},{t:'ember',n:1500},{n:300},{c:2},{n:350},{c:1},{t:'tide',n:1500},{n:450},{c:2},{n:600},{c:3},{b:'jade',n:4000}];
export const TAGS={bank:['Bank shot','Off the cushion'],rail:['Rail first','Striker hit the cushion first'],two:['Double','Two in one shot'],three:['Triple','Three or more in one shot'],long:['Long pot','Across the board'],brk:['Off the break','Potted from the break']};
export const WHEEL=[100,'card',250,50,'rare',150,500,75];
export const BADGES=[ // id, name, how, test(S)
 ['first','First win','Win a match',s=>s.stat.won>=1],['ten','Regular','Win 10 matches',s=>s.stat.won>=10],['fifty','House champion','Win 50 matches',s=>s.stat.won>=50],
 ['run5','On a roll','Win 5 in a row',s=>s.stat.best>=5],['clean','Clean hands','Win without a foul',s=>s.hist.some(m=>m.w&&!m.x&&!m.L.foul)],['five','High five','Pot 5 in one visit',s=>s.hist.some(m=>m.L.best>=5)],
 ['queen10','Royal guard','Pot and cover 10 queens',s=>s.stat.queens>=10],['pots100','Century','Pot 100 pucks',s=>s.stat.pots>=100],['pots1k','Collector','Pot 1,000 pucks',s=>s.stat.pots>=1000],
 ['online','Hello, world','Win an online match',s=>s.stat.onw>=1],['online10','Well travelled','Win 10 online matches',s=>s.stat.onw>=10],['county','Rising star','Reach Silver rank or better',s=>s.rg>=5&&s.rt>=1320],
 ['cup','Cup winner','Win a cup',s=>s.stat.cups>=1],['gold','Golden touch','Pot the golden shot',s=>s.stat.gold>=1],['trick','Trickster','Solve 12 trick shots',s=>Object.values(s.trick).filter(Boolean).length>=12],
 ['style','Showman','Earn 50 style shots',s=>s.stat.style>=50],['rush','Quick hands','Score 600 in Rush',s=>s.stat.rush>=600],
 ['palace','Palace guest','Win in the Palace hall',s=>s.hist.some(m=>m.w&&!m.x&&m.a===3&&['bot','team','cup'].includes(m.k))]];
export const LOGIN=[{n:100},{n:150},{c:1},{n:250},{k:0},{n:400},{k:2}]; // seven days of rewards; k = chest
