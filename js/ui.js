/* Warmtide — Interface: menu, garage (per-boat upgrades), lucky roulette, game over, boat preview renderer */
const ic=(n,c='')=>`<svg class="ic ${c}"><use href="#i-${n}"/></svg>`;
function show(id){for(const p of document.querySelectorAll('.p'))p.classList.toggle('on',p.id==id)}
function go(s,id){st=s;document.body.dataset.s=s;show(id);btHide()}
/* boat preview: one small renderer (320x208) shared by the big garage preview, the live tiles and the static thumbnails */
const pv={},TM={},BPM={},tl={s:null,m:null},TV=new Set();let tAcc=0;
function boatPv(id){if(!BPM[id]){const m=mkBoat(id);m.scale.setScalar(Math.min(1.3,7/(BOATS[id].L*.5)));BPM[id]=m}return BPM[id]}
function pvInit(){const r=new THREE.WebGLRenderer({canvas:$('gc'),alpha:true,antialias:true});r.setSize(320,208,false);const c=new THREE.OrthographicCamera(-5.2,5.2,3.38,-3.38,.1,100);c.position.set(7,6,7);c.lookAt(0,.8,0);
const mk=()=>{const s=new THREE.Scene(),l=new THREE.DirectionalLight(0xffffff,.8);l.position.set(5,10,4);s.add(l,new THREE.HemisphereLight(0xffffff,0x556677,1));return s};Object.assign(pv,{r,s:mk(),c,m:null});tl.s=mk()}
function pvSet(id){if(!pv.r)pvInit();if(pv.m)pv.s.remove(pv.m);pv.m=boatPv(id).clone();pv.m.rotation.y=.6;pv.s.add(pv.m);pv.r.render(pv.s,pv.c)}
function thumb(id){if(!TM[id]){pvSet(id);TM[id]=pv.r.domElement.toDataURL()}return TM[id]}
/* live tiles (same mechanic as copturbo): each visible tile spins its boat in 3D, drawn from the shared renderer */
const tio='IntersectionObserver'in window?new IntersectionObserver(es=>{for(const e of es)e.isIntersecting?TV.add(e.target):TV.delete(e.target)}):null;
function gTick(dt){if(!pv.r)return;tAcc+=dt;const run30=tAcc>=1/30;
if(run30){const rt=tAcc;tAcc=0;const ts=tio?[...TV]:[...$('gl').children];for(const t of ts){const k=t.dataset.k,cv=t.firstChild;if(!cv)continue;if(!t.ry)t.ry=Math.random()*6;t.ry+=rt*(t.classList.contains('s')?1:.7);
const m=boatPv(k);m.rotation.y=t.ry;tl.s.add(m);pv.r.render(tl.s,pv.c);tl.s.remove(m);{const cx2=cv.getContext('2d');cx2.clearRect(0,0,cv.width,cv.height);cx2.drawImage(pv.r.domElement,0,0,cv.width,cv.height)}}}
if(pv.m){pv.m.rotation.y+=dt*.8;pv.r.render(pv.s,pv.c)}}
/* menu */
function recBest(){if(run){const v=score(run);if(v>G.best){G.best=v;save()}}}
function menu(){recBest();clearRun();go('menu','m');$('mm').innerHTML=ic('coin')+G.money;$('bst').innerHTML=`BEST SCORE <b>${G.best}</b>`}
/* play flow: with boosts in stock, a second screen lets you arm one before sailing; otherwise sail straight away */
function flow(){if(Object.keys(BOOSTS).some(k=>G.boosts[k]>0))prep();else{G.use='';startRun()}}
function prep(){recBest();clearRun();if(G.use&&!(G.boosts[G.use]>0))G.use='';go('prep','pp');boostRow()}
function boostRow(){btHide();const u=BOOSTS[G.use];$('bd').innerHTML=u?ic(u.ic)+`<span><b>${u.n}</b> ${u.d}</span>`:'<span>Pick a boost, or just play</span>';$('bs').innerHTML=Object.keys(BOOSTS).filter(k=>G.boosts[k]>0).map(k=>`<button class="bt${G.use==k?' s':''}" data-k="${k}">${ic(BOOSTS[k].ic)}<span>${G.boosts[k]}</span></button>`).join('')}
/* boost tooltip: short description in a bubble beside the hovered boost */
function btHide(){$('bq').classList.remove('on')}
function btShow(b){const t=$('bq'),d=BOOSTS[b.dataset.k];t.innerHTML=ic(d.ic)+`<div><b>${d.n}</b><br>${d.d}</div>`;t.classList.add('on');const r=b.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight;let x=r.right+16,side='r';if(x+w>innerWidth-8){x=r.left-16-w;side='l'}t.dataset.side=side;t.style.left=cl(x,8,innerWidth-w-8)+'px';t.style.top=cl(r.top+r.height/2-h/2,8,innerHeight-h-8)+'px'}
$('bs').onmouseover=e=>{const b=e.target.closest('.bt');if(b)btShow(b)};
$('bs').onmouseout=e=>{const n=e.relatedTarget;if(!n||!n.closest||!n.closest('.bt'))btHide()};
$('bs').onclick=e=>{const b=e.target.closest('.bt');if(!b)return;const k=b.dataset.k;G.use=G.use==k?'':k;save();boostRow();const nb=$('bs').querySelector(`.bt[data-k="${k}"]`);if(nb)btShow(nb)};
/* garage */
function garage(){go('garage','g');$('gm').innerHTML=ic('coin')+G.money;gRender()}
function gRender(){const id=G.sel,p=G.boats[id],B=BOATS[id],cp=CAP[B.r];pvSet(id);$('gn').innerHTML=`${B.n}<small>${RAR[B.r].n.toUpperCase()}</small>`;$('gr').style.setProperty('--rc',RAR[B.r].c);$('gm').innerHTML=ic('coin')+G.money;
$('gs').innerHTML=[0,1,2].map(i=>{const v=p[i],c=upc(v),cm=Math.max(cp,v);return`<div class="sr">${ic(SPECS[i])}<i>${'<u class="on"></u>'.repeat(v)+'<u></u>'.repeat(cm-v)+'<u class="x"></u>'.repeat(MAXP-cm)}</i>${v<cm?`<button class="up${G.money<c?' no':''}" data-i="${i}">${ic('plus')}${ic('coin')}<span>${c}</span></button>`:''}</div>`}).join('');
$('gl').innerHTML=Object.keys(BOATS).map(k=>`<div class="t${k==id?' s':''}${G.boats[k]?'':' lk'}" data-k="${k}" data-r="${BOATS[k].r}" style="--rc:${RAR[BOATS[k].r].c}"><canvas width="320" height="208"></canvas></div>`).join('');if(tio){TV.clear();tio.disconnect();for(const t of $('gl').children)tio.observe(t)}}
$('gs').onclick=e=>{const b=e.target.closest('.up');if(!b)return;const p=G.boats[G.sel],i=+b.dataset.i,c=upc(p[i]);if(G.money<c||p[i]>=CAP[BOATS[G.sel].r])return;G.money-=c;p[i]++;save();gRender()};
$('gl').onclick=e=>{const t=e.target.closest('.t');if(!t||t.classList.contains('lk'))return;G.sel=t.dataset.k;save();gRender()};
/* roulette: slot size = chance. A "gold" slot (coins), a "bonus" slot (a random boost) and one slot per boat rarity (a new boat of that rarity, sizes differ: the rarer, the thinner).
   A rarity whose boats are all owned has no slot any more: the remaining slots share its place. */
const COST=500,WT={g:38,b:32,r0:11,r1:8,r2:5.5,r3:3.5,r4:2},WO=['g','r2','b','r3','r0','r4','r1'],GOLD=[60,60,120,120,250];let rot=0,spin=0,wSl=[],wSg='';
const unowned=t=>Object.keys(BOATS).filter(k=>BOATS[k].r==t&&!G.boats[k]),wKs=()=>WO.filter(k=>k[0]!='r'||unowned(+k[1]).length),wCol=k=>k=='g'?'#8a6a00':k=='b'?'#173a5e':RAR[+k[1]].c;
function wBuild(){const ks=wKs(),tot=ks.reduce((a,k)=>a+WT[k],0);let a=0;wSl=ks.map(k=>{const d=WT[k]/tot*360,s={k,a0:a,a1:a+d,w:WT[k]};a+=d;return s});wSg=ks.join();
$('wc').style.background='conic-gradient('+wSl.map(s=>{const e=Math.max(s.a0,s.a1-1.2);return`${wCol(s.k)} ${s.a0}deg ${e}deg,#000 ${e}deg ${s.a1}deg`}).join(',')+')';
$('wc').innerHTML=wSl.map(s=>`<div class="sg" style="--a:${(s.a0+s.a1)/2}deg;--k:${(1.709*(s.a1-s.a0)/360).toFixed(3)}">${ic(s.k=='g'?'coin':s.k=='b'?'gift':'boat')}</div>`).join('')}
/* the layout changed (a rarity is complete): rebuild the wheel and put it back at 0 without animation */
function wSnap(){const c=$('wc');c.style.transition='none';rot=0;c.style.transform='rotate(0deg)';wBuild();void c.offsetWidth;c.style.transition=''}
function wUpd(){$('wm').innerHTML=ic('coin')+G.money;$('wb').innerHTML=ic('coin')+COST;$('wb').classList.toggle('no',G.money<COST)}
function wheel(){go('wheel','w');$('wl').innerHTML='';$('wc').style.removeProperty('--rc');if(wKs().join()!==wSg)wSnap();wUpd()}
function draw(){const pick=a=>a[Math.floor(R()*a.length)];let x=R()*wSl.reduce((a,s)=>a+s.w,0),s=wSl[wSl.length-1];for(const q of wSl){if((x-=q.w)<0){s=q;break}}
return s.k=='g'?{s,n:pick(GOLD)}:s.k=='b'?{s,b:pick(Object.keys(BOOSTS))}:{s,id:pick(unowned(+s.k[1]))}}
$('wb').onclick=()=>{const b=$('wb');if(spin)return;if(G.money<COST){b.classList.remove('sh');void b.offsetWidth;b.classList.add('sh');return}G.money-=COST;save();spin=1;wUpd();$('wl').innerHTML='';$('wc').style.removeProperty('--rc');
const w=draw(),s=w.s,j=(R()-.5)*(s.a1-s.a0)*.7,tg=((360-((s.a0+s.a1)/2+j))%360+360)%360,d=((tg-rot%360)%360+360)%360;rot+=1800+d;$('wc').style.transform=`rotate(${rot}deg)`;
setTimeout(()=>{let o;if(w.n){G.money+=w.n;o=ic('coin')+'+'+w.n}else if(w.b){G.boosts[w.b]=(G.boosts[w.b]||0)+1;o=ic(BOOSTS[w.b].ic)+'+1'}
else{G.boats[w.id]=[...BOATS[w.id].s];const rr=RAR[BOATS[w.id].r];o=`<div class="rv" style="--rc:${rr.c}"><img src="${thumb(w.id)}"><span>${BOATS[w.id].n}<b>${rr.n.toUpperCase()}</b></span></div>`;$('wc').style.setProperty('--rc',rr.c)}
save();$('wl').innerHTML=o;spin=0;wUpd();if(wKs().join()!==wSg)wSnap()},4100)};
$('wx').onclick=()=>{if(!spin)menu()};
/* game over */
function over(){go('over','o');const v=score(run),nb=v>G.best;if(nb)G.best=v;$('od').innerHTML=`<span>${ic('coin')}${run.coins}</span><span>${ic('star')}${run.isl}</span><div class="sc">SCORE <b>${v}</b></div><div class="${nb?'nb':'bs2'}">${nb?'NEW BEST !':'BEST '+G.best}</div>${tkOver()}`;save()}
/* buttons */
$('play').onclick=flow;$('pg').onclick=startRun;$('pb').onclick=menu;$('gar').onclick=garage;$('rol').onclick=wheel;$('gx').onclick=menu;$('re').onclick=flow;$('ho').onclick=menu;$('pz').onclick=pause;$('so').onclick=pause;$('sq').onclick=menu;
/* tutorial: 4 slides (controls, mechanics, objective) */
const kc=t=>`<b class="kc">${t}</b>`,rw=(l,t)=>`<div class="hr"><div>${l}</div><span>${t}</span></div>`;let hi=0;
const SL=[['CONTROLS',[rw(kc('↑ W Z'),'Throttle'),rw(kc('← →')+kc('A D Q'),'Steer'),rw(kc('↓ S'),'Brake / reverse'),rw(kc('Esc'),'Pause'),rw(ic('boat'),'Touch: joystick to steer')]],
['MECHANICS',[rw(ic('coin'),'Chests give coins and a bonus'),rw(ic('heart'),'Sharks and jellyfish damage your boat'),rw(ic('anchor'),'Rocks block you and hurt on impact'),rw(ic('anchor'),'Stability limits drift and damage'),rw(ic('plus'),'Upgrade each boat in the garage'),rw(ic('wheel'),'Wheel (500): gold, bonus or a boat. Bigger slot = better odds')]],
['START BONUSES',[rw(ic('wheel'),'Boosts are won on the wheel, one use each'),rw(ic('shield'),'Shield: blocks the first 3 hits'),rw(ic('bolt'),'Turbo: faster for 90 s'),rw(ic('cross'),'Medic: heals you for 60 s'),rw(ic('star'),'Lucky: chests give double'),rw(ic('play'),'Pick one on the screen after Play')]],
['OBJECTIVE',[rw(ic('boat'),'Follow the compass to the next island'),rw(ic('star'),'Open its chest, collect the reward'),rw(ic('heart'),'Survive: each island makes the sea deadlier'),rw(ic('task'),'Finish tasks (menu or pause) for coins')]]];
function hwR(){const s=SL[hi];$('hs').innerHTML='<h2>'+s[0]+'</h2>'+s[1].join('');$('hdots').innerHTML=SL.map((_,i)=>`<i${i==hi?' class="on"':''}></i>`).join('');$('hv').classList.toggle('no',hi==0);$('hn').classList.toggle('no',hi==SL.length-1)}
$('how').onclick=()=>{hi=0;go('how','hw');hwR()};$('hv').onclick=()=>{if(hi>0){hi--;hwR()}};$('hn').onclick=()=>{if(hi<SL.length-1){hi++;hwR()}};$('hq').onclick=menu;
