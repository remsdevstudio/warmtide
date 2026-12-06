/* Warmtide — Boats, boosts and spec formulas. s = base points [speed, hp, stability], r = rarity tier 0-4 (see RAR), L/W = hull voxels */
const BOATS={
dory:{n:'Doris',s:[3,3,3],r:0,L:10,W:4,hull:'#a0663a',deck:'#d2a066',sail:'#f1f1e6',m:[0]},
skiff:{n:'Flèche',s:[7,3,4],r:1,L:12,W:3,hull:'#e63946',deck:'#f4a261',sail:'#ffffff',m:[0]},
sloop:{n:'Sloop',s:[5,5,5],r:1,L:14,W:5,hull:'#457b9d',deck:'#d9b673',sail:'#ffffff',m:[0]},
cat:{n:'Cata',s:[6,4,9],r:2,L:14,W:7,hull:'#2a9d8f',deck:'#e9d58a',sail:'#ffd60a',m:[0],cat:1},
trawler:{n:'Chalut',s:[3,7,4],r:1,L:16,W:6,hull:'#f4a261',deck:'#8a6a45',m:[],cab:1},
galleon:{n:'Galion',s:[5,10,6],r:3,L:20,W:8,hull:'#5b3a29',deck:'#a67c52',sail:'#e8e2a0',m:[-.2,.2],castle:1},
kayak:{n:'Kayak',s:[6,1,2],r:0,L:10,W:2,hull:'#ffd60a',deck:'#e63946',m:[]},
barge:{n:'Barge',s:[2,9,8],r:2,L:16,W:8,hull:'#7d8570',deck:'#8a6a45',m:[],cab:1},
ketch:{n:'Ketch',s:[6,6,5],r:2,L:16,W:5,hull:'#264653',deck:'#d9b673',sail:'#f1f1e6',m:[-.18,.18]},
yacht:{n:'Yacht',s:[8,5,4],r:2,L:18,W:5,hull:'#f1f1f1',deck:'#d9b673',sail:'#ffffff',m:[-.18,.18]},
tug:{n:'Remorq',s:[3,8,8],r:2,L:14,W:6,hull:'#c1121f',deck:'#3a3d46',m:[],cab:1},
catmax:{n:'CataMax',s:[8,6,9],r:3,L:18,W:9,hull:'#1d4ed8',deck:'#e9d58a',sail:'#e11d2e',m:[0],cat:1},
frigate:{n:'Frégate',s:[6,9,7],r:3,L:22,W:8,hull:'#2b2d42',deck:'#a67c52',sail:'#e8e2a0',m:[-.25,0,.25],castle:1},
pirate:{n:'Pirate',s:[7,8,6],r:3,L:20,W:7,hull:'#16161d',deck:'#5b3a29',sail:'#3a3a44',m:[-.2,.2],castle:1},
canoe:{n:'Canoë',s:[5,2,3],r:0,L:10,W:3,hull:'#b5651d',deck:'#e9c46a',m:[]},
raft:{n:'Radeau',s:[1,6,3],r:0,L:10,W:6,hull:'#8a6a45',deck:'#c9a66b',sail:'#e8e2a0',m:[0]},
gondola:{n:'Gondole',s:[4,5,5],r:1,L:14,W:3,hull:'#111111',deck:'#c1121f',m:[]},
speed:{n:'Vedette',s:[10,3,4],r:2,L:14,W:5,hull:'#ffffff',deck:'#1d4ed8',m:[],cab:1},
schooner:{n:'Goélette',s:[7,6,6],r:2,L:18,W:5,hull:'#2a6f97',deck:'#d9b673',sail:'#f1f1e6',m:[-.18,.18]},
junk:{n:'Jonque',s:[4,7,8],r:2,L:16,W:6,hull:'#7b2d26',deck:'#c9a66b',sail:'#c1121f',m:[-.15,.15]},
viking:{n:'Drakkar',s:[8,7,6],r:3,L:18,W:4,hull:'#6b4423',deck:'#a67c52',sail:'#e63946',m:[0]},
ferry:{n:'Ferry',s:[4,10,9],r:3,L:22,W:9,hull:'#0b7285',deck:'#ece6d2',m:[],cab:1},
clipper:{n:'Clipper',s:[12,7,9],r:4,L:24,W:5,hull:'#14213d',deck:'#d9b673',sail:'#ffffff',m:[-.25,0,.25]},
dread:{n:'Cuirassé',s:[7,12,11],r:4,L:26,W:9,hull:'#6c757d',deck:'#343a40',m:[],castle:1}};
const BOOSTS={shield:{ic:'shield',n:'Shield',d:'Blocks the first 3 hits.'},turbo:{ic:'bolt',n:'Turbo',d:'Your boat is faster for 90 s.'},medic:{ic:'cross',n:'Medic',d:'Heals you over 60 s.'},lucky:{ic:'star',n:'Lucky',d:'Chests give double coins.'}};
/* spec icons, max points, and what a point is worth */
const SPECS=['bolt','heart','anchor'],MAXP=15,spdV=p=>5+p*.75,hpV=p=>40+p*12,stbV=p=>p/MAXP,upc=p=>Math.round(25+p*p*4);

/* rarity tiers: name, colour (tile outline, spec bars), upgrade cap per spec (roulette slot sizes: see ui.js) */
const RAR=[{n:'Common',c:'#9aa0b5'},{n:'Uncommon',c:'#4ade80'},{n:'Rare',c:'#38bdf8'},{n:'Epic',c:'#c77dff'},{n:'Legendary',c:'#ffd60a'}],CAP=[10,11,13,14,15];
