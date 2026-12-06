/* Warmtide — Startup: requestAnimationFrame loop, intro screen (studio logo) and menu */
let last=0;function loop(t){const dt=Math.min(.05,(t-last)/1000||0);last=t;time+=dt;
if(st=='play')step(dt);else if(st=='pause'){}else if(run&&st=='over')step(dt);else menuStep(dt);
sea(cx,cz,time);stepF(dt);flushP();ren.render(sc,cam);if(st=='garage')gTick(dt);requestAnimationFrame(loop)}
/* intro screen: starts once the font is ready (no text jump), fades out smoothly after a few seconds, or on any click / key press */
const intro=$('intro');let introDone=0;
const introEnd=()=>{if(introDone)return;introDone=1;intro.classList.add('out');setTimeout(()=>intro.remove(),1000)};
intro.onclick=introEnd;addEventListener('keydown',introEnd,{once:true});
const introGo=()=>requestAnimationFrame(()=>requestAnimationFrame(()=>{intro.classList.add('go');setTimeout(introEnd,3600)}));
Promise.race([document.fonts?document.fonts.load('12px "Press Start 2P"','remsdev studio'):0,new Promise(r=>setTimeout(r,1200))]).catch(()=>{}).then(introGo);
/* heavy setup runs after the intro has been painted */
requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{document.body.dataset.s='menu';menu();requestAnimationFrame(loop)},60)));
