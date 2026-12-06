/* Warmtide — Tasks: 3 side objectives tracked during a run (HUD tracker + popup from the menu / pause screen).
   Progress counts from the start of a run (or from the moment a task is assigned). A finished task pays its coins at once and is replaced by a new one; the current tasks are kept in the save (G.tk = pool index per slot).
   Slots 0-1 are easy, slot 2 is hard; the three tasks always have different types. */
const TKS=[0,0,1],TKR=[60,60,150],
TKP=[[{k:'isl',n:3},{k:'cn',n:250},{k:'bu',n:3},{k:'tm',n:90},{k:'nd',n:30}],
     [{k:'isl',n:7},{k:'cn',n:700},{k:'bu',n:6},{k:'tm',n:240},{k:'nd',n:75}]],
TKI={isl:'star',cn:'coin',bu:'buoy',tm:'clock',nd:'shield'},
TKD={isl:n=>`Reach ${n} islands`,cn:n=>`Earn ${n} coins`,bu:n=>`Collect ${n} buoys`,tm:n=>`Survive ${n} s`,nd:n=>`Sail ${n} s without damage`};
/* run stats not stored elsewhere: buoys picked up, seconds alive, current no-damage streak (seconds); tkB = value of each task's counter when it was assigned; tkD = tasks finished in this run; tkQ = toasts waiting for the current one to end */
let tkS={bu:0,tm:0,nd:0},tkB=[0,0,0],tkD=[],tkQ=[],tkH='';
const tkSlot=j=>TKP[TKS[j]][G.tk[j]];
function tkInit(){const ok=Array.isArray(G.tk)&&G.tk.length==3&&G.tk.every((v,j)=>Number.isInteger(v)&&v>=0&&v<TKP[TKS[j]].length)&&new Set(G.tk).size==3;
if(!ok){const a=[0,1,2,3,4];for(let i=4;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]]}G.tk=a.slice(0,3);save()}}
tkInit();
/* current value of a counter for the running game */
function tkVal(k){const r=run;if(!r)return 0;return k=='isl'?r.isl:k=='cn'?r.coins:k=='bu'?tkS.bu:k=='tm'?Math.floor(tkS.tm):Math.floor(tkS.nd)}
const tkPr=j=>{const m=tkSlot(j);return cl(tkVal(m.k)-tkB[j],0,m.n)};
function tkBegin(){tkS={bu:0,tm:0,nd:0};tkB=[0,0,0];tkD=[];tkQ=[];tkH=''}
/* a task is done: reward, toast, then the slot gets a new task of the same difficulty (a type not already used) */
function tkDone(j){const m=tkSlot(j),rw=TKR[j];G.money+=rw;tkD.push({k:m.k,r:rw});
const msg=ic('check')+' '+TKD[m.k](m.n)+' '+ic('coin')+'+'+rw;if(toastT>0)tkQ.push(msg);else toast(msg);fx(run.x,1.8,run.z,10,GMt,5,.8);
const other=G.tk.filter((_,i)=>i!=j),c=[0,1,2,3,4].filter(i=>i!=G.tk[j]&&!other.includes(i)),ni=c[Math.floor(R()*c.length)];G.tk[j]=ni;
const nk=TKP[TKS[j]][ni].k;if(nk=='nd')tkS.nd=0;tkB[j]=nk=='nd'?0:tkVal(nk);save()}
/* called every frame while the boat is alive */
function tkStep(dt){tkS.tm+=dt;tkS.nd+=dt;for(let j=0;j<3;j++){const m=tkSlot(j);if(tkVal(m.k)-tkB[j]>=m.n)tkDone(j)}
if(tkQ.length&&toastT<=0)toast(tkQ.shift());tkDraw()}
/* HUD tracker (DOM touched only when the text changes) */
function tkDraw(){const h=[0,1,2].map(j=>{const m=tkSlot(j);return`<b>${ic(TKI[m.k])}<span>${tkPr(j)}/${m.n}</span><i>+${TKR[j]}</i></b>`}).join('');
if(h!==tkH){tkH=h;$('mi').innerHTML=h;if($('tk').classList.contains('on'))tkRender()}}
/* popup: description of each task, progress bar while a run is going */
function tkRender(){const live=!!run&&(st=='play'||st=='pause');
$('tkl').innerHTML=[0,1,2].map(j=>{const m=tkSlot(j),v=live?tkPr(j):0;
return`<li><i>${ic(TKI[m.k])}</i><span>${TKD[m.k](m.n)}${live?`<u><s style="width:${v/m.n*100}%"></s></u>`:''}</span><b>${ic('coin')}${TKR[j]}</b></li>`}).join('')}
function openTk(){if(st!='menu'&&st!='pause')return;tkRender();$('tk').classList.add('on')}
function closeTk(){$('tk').classList.remove('on');document.activeElement&&document.activeElement.blur()}
/* game over screen: tasks finished during the run */
const tkOver=()=>tkD.length?`<div class="td">${ic('task')}${tkD.map(d=>`<span>${ic(TKI[d.k])}+${d.r}</span>`).join('')}</div>`:'';
$('tkb').onclick=$('tkp').onclick=openTk;$('tkx').onclick=closeTk;$('tk').onclick=e=>{if(e.target===$('tk'))closeTk()};
/* Escape closes the popup first (capture phase: before the pause toggle of the keyboard handler) */
addEventListener('keydown',e=>{if(e.code=='Escape'&&$('tk').classList.contains('on')){closeTk();e.stopImmediatePropagation();e.preventDefault()}},true);
