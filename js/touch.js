/* Warmtide — Touch controls (joystick taken from Copturbo): pixel joystick bottom-left; the boat steers toward the screen direction pushed, throttle = stick amplitude */
(()=>{
const jz=$('jz'),jw=$('jw'),jk=$('jk'),DZ=.12;
let touch=matchMedia('(pointer:coarse)').matches||(navigator.maxTouchPoints>0&&!matchMedia('(hover:hover)').matches),pid=null,cx=0,cy=0;
const vis=()=>document.body.classList.toggle('touch',touch),
rel=()=>{pid=null;TH=null;jw.classList.remove('dn');jk.style.transform=''};
/* analog stick -> TH = {a: target heading in the world, m: throttle}; the knob is snapped to the 16-px art grid. Screen up = world (-1,-1) in the isometric view */
const mv=e=>{const w=jw.offsetWidth,q=w/16,r=w*.27;let dx=e.clientX-cx,dy=e.clientY-cy;const d=Math.hypot(dx,dy);if(d>r){dx*=r/d;dy*=r/d}
const nx=dx/r,ny=dy/r,g=Math.hypot(nx,ny);jk.style.transform='translate('+Math.round(dx/q)*q+'px,'+Math.round(dy/q)*q+'px)';
if(g<DZ){TH={a:run?run.hd:0,m:0};return}
const u=-ny/.64,wx=(nx-u)*.7071,wz=(-nx-u)*.7071;TH={a:Math.atan2(-wz,wx),m:Math.max(.5,(g-DZ)/(1-DZ))}};
jz.addEventListener('pointerdown',e=>{if(pid!==null||st!='play')return;e.preventDefault();pid=e.pointerId;const b=jw.getBoundingClientRect();cx=b.left+b.width/2;cy=b.top+b.height/2;try{jz.setPointerCapture(pid)}catch(_){}jw.classList.add('dn');mv(e)});
jz.addEventListener('pointermove',e=>{if(e.pointerId===pid){e.preventDefault();mv(e)}});
const up=e=>{if(e.pointerId===pid)rel()};
for(const t of['pointerup','pointercancel','lostpointercapture'])jz.addEventListener(t,up);
/* zoom lock (iOS pinch), no context menu, stick released when the game is paused / over / hidden */
for(const t of['gesturestart','gesturechange','gestureend'])document.addEventListener(t,e=>e.preventDefault());
$('tc').addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('blur',rel);document.addEventListener('visibilitychange',()=>{if(document.hidden)rel()});
new MutationObserver(()=>{if(document.body.dataset.s!='play')rel()}).observe(document.body,{attributes:true,attributeFilter:['data-s']});
/* hybrid devices: controls appear on the first touch */
addEventListener('touchstart',()=>{if(!touch){touch=true;vis()}},{passive:true});
vis();
})();
