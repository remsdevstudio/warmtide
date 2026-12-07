/* Warmtide — Gameplay: boat physics, islands + chests, sea creatures, side task (buoys), boosts, particles (sparks, wake), HUD (tasks: see tasks.js) */
const F=[],E=[],ISL=[],BT=[],RK=[],K={},FCAP=900;let run=null,dm=null,TH=null,toastT=0;
const RKt=new THREE.MeshBasicMaterial({color:'#9aa0aa'}),FMt=new THREE.MeshBasicMaterial({color:'#fff',transparent:true}),GMt=new THREE.MeshBasicMaterial({color:'#ffd60a'}),RMt=new THREE.MeshBasicMaterial({color:'#e11d2e'}),BMt=new THREE.MeshBasicMaterial({color:'#38bdf8',transparent:true});
const drop=g=>{if(!g)return;sc.remove(g);g.traverse(o=>{if(o.isMesh&&!o.geometry.keep)o.geometry.dispose()})};
/* particles: burst (opaque / translucent) and wake foam */
function fx(x,y,z,n,mt,sp,l,sz=.5,g=1){for(let i=0;i<n&&F.length<FCAP;i++){const o=PM(pg,mt),a=R()*7,v=sp*(.4+R()*.6);o.position.set(x,y,z);o.scale.setScalar(sz*(.6+R()*.8));F.push({o,vx:Math.cos(a)*v,vy:g?1+R()*sp:0,vz:Math.sin(a)*v,l,l0:l,g,s0:o.scale.x})}}
function stepF(dt){for(let i=F.length-1;i>=0;i--){const f=F[i],o=f.o;f.l-=dt;if(f.l<=0){F.splice(i,1);continue}f.vy-=9*dt*f.g;o.position.x+=f.vx*dt;o.position.y+=f.vy*dt;o.position.z+=f.vz*dt;o.al=Math.min(1,f.l/f.l0*1.5);const q=f.gr?f.s0*(1+f.gr*(1-f.l/f.l0)):f.s0*(o.tr?1:Math.min(1,f.l*3));f.fy?o.scale.set(q,q*f.fy,q):o.scale.setScalar(q);if(f.wv)o.position.y=wave(o.position.x,o.position.z,time)+f.wv}}
/* sparks (boat scraping an island or a rock): bright voxels thrown away from the obstacle, they fall back with gravity */
const SPm=[new THREE.MeshBasicMaterial({color:'#fff6c8'}),GMt,new THREE.MeshBasicMaterial({color:'#ff8a1f'})],WMt=new THREE.MeshBasicMaterial({color:'#ffffff'});
function spark(x,y,z,nx,nz,n,pw){for(let i=0;i<n&&F.length<FCAP;i++){const o=PM(pg,SPm[Math.floor(R()*3)]),a=Math.atan2(nz,nx)+(R()-.5)*2.4,v=(2.5+R()*5)*(.7+pw*.5),s=.9+R()*.8,l=.3+R()*.4;o.position.set(x,y,z);o.scale.setScalar(s);F.push({o,vx:Math.cos(a)*v,vy:2.5+R()*5*(.6+pw*.4),vz:Math.sin(a)*v,l,l0:l,g:1,s0:s})}}
/* contact at (x,z) with outward normal (nx,nz); k = impact (normal speed + part of the sliding speed): a light touch makes nothing, a hard hit or a long scrape makes a shower */
function sparkHit(x,z,nx,nz,k){const r=run;if(k<1.2||r.sk>0)return;r.sk=.05;spark(x,wave(x,z,time)+1.3,z,nx,nz,Math.min(14,3+Math.round(k*1.5)),Math.min(1.5,k/5))}
/* wake: foam trail at the stern + two lines spreading out in a V, a bow wave and spray when fast. Foam is flat, rides the waves and grows while it fades. */
function foam(x,z,vx,vz,s,l,gr){if(F.length>=FCAP)return;const o=PM(pg,FMt);o.position.set(x,wave(x,z,time)+.3,z);o.scale.setScalar(s);F.push({o,vx,vy:0,vz,l,l0:l,g:0,s0:s,gr,fy:.4,wv:.3})}
function wake(r,fx_,fz_,dt){const v=Math.abs(r.v);r.wk-=dt;if(v<1.5||r.wk>0)return;r.wk=cl(.4/v,.03,.09);
const d=r.v<0?-1:1,L=r.mesh.userData.len,hw=BOATS[r.id].W*.25,k=cl(v/(r.spd||8),.25,1.35),sx=-fz_,sz=fx_,ex=r.x-d*fx_*L*.45,ez=r.z-d*fz_*L*.45,bx=r.x+d*fx_*L*.45,bz=r.z+d*fz_*L*.45;
foam(ex+(R()-.5)*hw*.6,ez+(R()-.5)*hw*.6,0,0,1.05+R()*.35+k*.4,1.9,1.3);
for(const s of[-1,1]){const o=hw*(.7+R()*.3);foam(ex+sx*s*o,ez+sz*s*o,sx*s*(.6+k*1.1)-d*fx_*.5,sz*s*(.6+k*1.1)-d*fz_*.5,.75+R()*.25+k*.25,1.5,1.9);
if(k>.55)foam(bx+sx*s*hw*.8,bz+sz*s*hw*.8,sx*s*(.5+k*.8),sz*s*(.5+k*.8),.6+R()*.2,.7,1.2);
if(k>.8&&R()<.6&&F.length<FCAP){const p=PM(pg,WMt),q=.22+R()*.1,l=.4+R()*.2;p.position.set(ex+sx*s*o,wave(ex,ez,time)+.5,ez+sz*s*o);p.scale.setScalar(q);F.push({o:p,vx:sx*s*(1+R()*1.5)-d*fx_*1.5,vy:2+R()*2.5,vz:sz*s*(1+R()*1.5)-d*fz_*1.5,l,l0:l,g:1,s0:q})}}}
/* input */
addEventListener('keydown',e=>{K[e.code]=1;if(e.code=='Escape')pause()});addEventListener('keyup',e=>K[e.code]=0);
const inp=()=>[(K.KeyA||K.KeyQ||K.ArrowLeft?1:0)-(K.KeyD||K.ArrowRight?1:0),(K.KeyW||K.KeyZ||K.ArrowUp?1:0)-(K.KeyS||K.ArrowDown?1:0)];
/* run lifecycle */
function clearRun(keep){for(const c of CN)drop(c.m);CN.length=0;if(run)drop(run.mesh);for(const e of E){drop(e.mesh);drop(e.ring)}for(const i of ISL){drop(i.g);drop(i.chest)}for(const b of BT)drop(b.m);if(!keep)for(const k of RK)drop(k.m);E.length=ISL.length=BT.length=F.length=0;if(!keep)RK.length=0;run=null}
function startRun(){clearRun(!run);drop(dm);dm=null;const id=G.sel,p=G.boats[id];
run={id,x:0,z:0,hd:R()*PI*2,v:0,vx:0,vz:0,w:0,pt:0,cc:0,spd:spdV(p[0]),mx:hpV(p[1]),hp:hpV(p[1]),stb:stbV(p[2]),coins:0,isl:0,t:0,sh:0,tb:0,md:0,lk:0,slow:0,sp:2,tk:0,tkt:0,dead:0,dt:0,wk:0,sk:0,bt:G.use};
if(G.use&&G.boosts[G.use]>0){const b=G.use;G.boosts[b]--;if(!G.boosts[b])G.use='';save();if(b=='shield')run.sh=3;if(b=='turbo')run.tb=90;if(b=='medic')run.md=60;if(b=='lucky')run.lk=1}else run.bt='';
run.mesh=mkBoat(id);sc.add(run.mesh);cx=0;cz=0;nextIsland();seedRocks();st='play';document.body.dataset.s='play';show(null);hudBoost();tkBegin();hud(1)}
function nextIsland(){const r=run,f=ISL.length?ISL[ISL.length-1]:{x:r.x,z:r.z};let x,z,t=0;do{const a=R()*PI*2,d=70+Math.min(r.isl*8,70)+R()*20;x=f.x+Math.cos(a)*d;z=f.z+Math.sin(a)*d}while(Math.hypot(x-r.x,z-r.z)<55&&++t<12);
const Rr=5+Math.floor(R()*3),I=mkIsland(Rr,Math.floor(R()*1e4)),c=mkChest();I.g.position.set(x,0,z);c.position.set(x,I.H,z);for(let q=RK.length-1;q>=0;q--){const k=RK[q];if(Math.hypot(x-k.x,z-k.z)<Rr+k.R+6){drop(k.m);RK.splice(q,1)}}sc.add(I.g,c);ISL.push({x,z,R:Rr,g:I.g,chest:c,done:0,op:0})}
function hit(d){const r=run;if(r.dead)return;if(r.sh>0){r.sh--;fx(r.x,1.5,r.z,10,BMt,5,.6);hudBoost();return}r.hp-=d*(1-.35*r.stb);tkS.nd=0;shake=.7;fx(r.x,1.5,r.z,10,RMt,5,.6);$('hp').classList.remove('hit');void $('hp').offsetWidth;$('hp').classList.add('hit');
if(r.hp<=0){r.hp=0;r.dead=1;r.dt=0}}
function toast(html){const t=$('tt');t.innerHTML=html;t.classList.add('on');toastT=1.8}
function openChest(I){const r=run;I.done=1;I.op=.01;r.isl++;const n=Math.round((45+r.isl*14+R()*40)*(r.lk?2:1));G.money+=n;r.coins+=n;fx(I.x,3.5,I.z,16,GMt,6,.9);
const k=R();let ex='';if(k<.4){r.hp=Math.min(r.mx,r.hp+r.mx*.4);ex=ic('heart')}else if(k<.75){r.mx+=10;r.hp+=10;r.spd*=1.04;ex=ic('plus')}
else{for(let i=0;i<3;i++){const a=R()*PI*2,d=I.R+9+R()*8,m=new THREE.Group(),V=[];for(let y=0;y<4;y++)mv(V,0,y*.5,0,y%2?'#fff':'#e11d2e');m.add(mesh(V,.5));m.position.set(I.x+Math.cos(a)*d,0,I.z+Math.sin(a)*d);sc.add(m);BT.push({m,x:m.position.x,z:m.position.z})}r.tk=0;r.tkt=60;ex=ic('buoy')+'3'}
toast(ic('coin')+'+'+n+' '+ex);banner();flyCoins(I,n);save();nextIsland();hud(1)}
/* reward feedback: banner + voxel coins flying from the chest to the boat (the HUD counter follows each coin) */
const CG=new THREE.BoxGeometry(.5,.5,.12),CN=[],I_H=2.8;CG.keep=1;
function banner(){const b=$('ri');b.classList.remove('on');void b.offsetWidth;b.classList.add('on')}
function flyCoins(I,n){const k=14;run.pend=(run.pend||0)+n;for(let i=0;i<k;i++){const m=new THREE.Mesh(CG,GMt);m.castShadow=true;m.visible=false;sc.add(m);CN.push({m,sx:I.x+(R()-.5)*1.2,sz:I.z+(R()-.5)*1.2,d:i*.07,u:0,v:n/k,ar:3+R()*2})}}
function stepCoins(dt){const r=run;for(let i=CN.length-1;i>=0;i--){const c=CN[i];if(c.d>0){c.d-=dt;continue}c.u+=dt/1.1;const u=Math.min(1,c.u),e=u*u*(3-2*u),tx=r?r.x:c.sx,tz=r?r.z:c.sz;c.m.visible=true;
c.m.position.set(c.sx+(tx-c.sx)*e,I_H+Math.sin(u*PI)*c.ar*(1-u*.4)-u*(I_H-1.4),c.sz+(tz-c.sz)*e);c.m.rotation.y+=dt*12;
if(u>=1){drop(c.m);CN.splice(i,1);if(r){r.pend=Math.max(0,r.pend-c.v);fx(r.x,1.5,r.z,3,GMt,3,.4)}}}}
/* rocks (axis-aligned, boulders or tall spires): solid obstacles scattered around the boat (more of them with each island); they hurt on impact and creatures steer around them */
function addRock(x,z,gap){x=Math.round(x*2)/2;z=Math.round(z*2)/2;const v=R()<.25?3+Math.floor(R()*2):Math.floor(R()*3),Rr=RRAD[v];if(ISL.some(i=>Math.hypot(x-i.x,z-i.z)<i.R+Rr+8)||RK.some(k=>Math.hypot(x-k.x,z-k.z)<k.R+Rr+gap)||Math.hypot(x-(run?run.x:0),z-(run?run.z:0))<16)return 0;
const m=mkRock(v);m.position.set(x,0,z);sc.add(m);RK.push({x,z,R:Rr,m});return 1}
function seedRocks(){for(let i=0;i<40&&RK.length<12;i++){const a=R()*PI*2,d=22+R()*58;addRock(run.x+Math.cos(a)*d,run.z+Math.sin(a)*d,7)}}
function stepR(dt){const r=run;for(let i=RK.length-1;i>=0;i--){const k=RK[i];if(Math.hypot(k.x-r.x,k.z-r.z)>110){drop(k.m);RK.splice(i,1)}}
r.rk=(r.rk||0)-dt;if(r.rk>0)return;r.rk=.4;if(RK.length>=Math.min(12+Math.floor(r.isl*1.5),28))return;const a=R()*PI*2,d=68+R()*16,x=r.x+Math.cos(a)*d,z=r.z+Math.sin(a)*d;
if(addRock(x,z,7)&&R()<.35)for(let j=0;j<1+(R()<.5?1:0);j++){const b=R()*PI*2,q=3+R()*2.5;addRock(x+Math.cos(b)*q,z+Math.sin(b)*q,.6)}}
/* creatures */
function spawnE(dt){const r=run;if(r.t<6)return;r.sp-=dt;if(r.sp>0)return;r.sp=1.1;const ns=E.filter(e=>e.t=='shark').length,nj=E.filter(e=>e.t=='jelly').length,
a=R()*PI*2,d=42+R()*10,x=r.x+Math.cos(a)*d,z=r.z+Math.sin(a)*d;if(ISL.some(i=>Math.hypot(x-i.x,z-i.z)<i.R+3)||RK.some(k=>Math.hypot(x-k.x,z-k.z)<k.R+2))return;
if(ns<Math.min(1+Math.floor(r.isl*.7),7)&&R()<.6){const m=mkShark();m.position.set(x,0,z);sc.add(m);E.push({t:'shark',x,z,a:R()*7,sp:8.5+Math.min(r.isl*.4,5),cd:0,fl:0,ph:R()*7,mesh:m,dmg:12+Math.min(r.isl*.8,14)})}
else if(nj<Math.min(2+r.isl,9)){const m=mkJelly();m.position.set(x,0,z);sc.add(m);E.push({t:'jelly',x,z,a:R()*7,cd:0,ph:R()*7,mesh:m})}}
/* creatures cannot cross islands or rocks: pushed out of the shore, and their desired heading is bent along the coast when it points inland */
function avoid(e,ta){for(const L of[ISL,RK])for(const I of L){const ix=e.x-I.x,iz=e.z-I.z,id=Math.hypot(ix,iz)||.01,lim=I.R+1.3;if(id<lim){e.x=I.x+ix/id*lim;e.z=I.z+iz/id*lim}
if(id<I.R+6){const w=1-cl((id-lim)/(I.R+6-lim),0,1),nx=ix/id,nz=iz/id,dx=Math.cos(ta),dz=-Math.sin(ta);if(nx*dx+nz*dz<0){let tx=-nz,tz=nx;if(tx*dx+tz*dz<0){tx=-tx;tz=-tz}ta=Math.atan2(-(tz*w+dz*(1-w)),tx*w+dx*(1-w))}}}return ta}
function stepE(dt){const r=run;for(let i=E.length-1;i>=0;i--){const e=E[i],dx=r.x-e.x,dz=r.z-e.z,d=Math.hypot(dx,dz),m=e.mesh;e.cd-=dt;
if(e.t=='shark'){let ta=Math.atan2(-dz,dx);if(e.fl>0){ta+=PI;e.fl-=dt}if(r.dead)ta=e.a;ta=avoid(e,ta);e.a+=cl(ang(ta-e.a),-1,1)*dt*2.4;e.x+=Math.cos(e.a)*e.sp*dt;e.z-=Math.sin(e.a)*e.sp*dt;avoid(e,0);
if(d<2.8&&e.cd<=0&&!r.dead){hit(e.dmg);e.cd=1.6;e.fl=1.8;r.vx=r.vx*.5+dx/d*3;r.vz=r.vz*.5+dz/d*3;fx(e.x,.5,e.z,8,FMt,4,.6)}m.position.set(e.x,wave(e.x,e.z,time),e.z);m.rotation.y=e.a+Math.sin(time*6+e.ph)*.12}
else{e.a+=cl(ang(avoid(e,Math.atan2(-dz,dx))-e.a),-1,1)*dt*.5;e.x+=Math.cos(e.a)*1.4*dt;e.z-=Math.sin(e.a)*1.4*dt;avoid(e,0);if(d<2.2&&e.cd<=0&&!r.dead){hit(8);r.slow=2;e.cd=1.2}m.position.set(e.x,wave(e.x,e.z,time)+Math.sin(time*2+e.ph)*.12,e.z);m.scale.y=1+Math.sin(time*3+e.ph)*.1}
if(d>85){drop(m);drop(e.ring);E.splice(i,1)}}}
/* one gameplay frame */
function step(dt){const r=run;r.t+=dt;if(toastT>0&&(toastT-=dt)<=0)$('tt').classList.remove('on');
if(!r.dead){let[s,th]=inp();if(TH){s=cl(ang(TH.a-r.hd)*2,-1,1);th=TH.m}const top=r.spd*(r.tb>0?1.35:1)*(r.slow>0?.5:1);r.tb-=dt;r.slow-=dt;if(r.md>0){r.md-=dt;r.hp=Math.min(r.mx,r.hp+2*dt)}
/* inertial model: velocity split into forward / sideways in the boat frame; thrust vs water drag, keel grip (stability) damps sliding, rudder bites with speed */
const c=.6,fxx=Math.cos(r.hd),fz=-Math.sin(r.hd);let vf=r.vx*fxx+r.vz*fz,vl=-r.vx*fz+r.vz*fxx;const A=(th>0?top*th:th<0?-top*.35:0)*c,dr=(1-r.stb)*1.4;
const af=A-c*vf-vf*Math.abs(r.w)*.15;vf+=af*dt;vl+=(-(2+4*r.stb)*vl)*dt;r.pt+=(cl(af*.012,-.12,.12)-r.pt)*Math.min(1,dt*4);
r.vx=fxx*vf-fz*vl+Math.sin(r.t*.4)*dr*dt;r.vz=fz*vf+fxx*vl+Math.cos(r.t*.33)*dr*dt;
const ru=cl(Math.abs(vf)/(top*.45),0,1),wt=s*(1.6*ru+.3*(1-ru))*(vf<-.3?-1:1);r.w+=(wt-r.w)*Math.min(1,dt*3);r.hd+=r.w*dt;r.x+=r.vx*dt;r.z+=r.vz*dt;r.v=vf;r.cc-=dt;r.sk-=dt;
for(const I of ISL){const dx=r.x-I.x,dz=r.z-I.z,d=Math.hypot(dx,dz),lim=I.R+.7;if(d<lim){const nx=dx/d,nz=dz/d,vn=r.vx*nx+r.vz*nz;r.x=I.x+nx*lim;r.z=I.z+nz*lim;sparkHit(I.x+nx*I.R,I.z+nz*I.R,nx,nz,Math.max(0,-vn)+Math.abs(r.vx*nz-r.vz*nx)*.3);if(vn<0){r.vx-=1.4*vn*nx;r.vz-=1.4*vn*nz;if(-vn>4&&r.cc<=0){hit((-vn-4)*1.5);r.cc=.6}}}if(!I.done&&d<I.R+4)openChest(I)}
for(const k of RK){const dx=r.x-k.x,dz=r.z-k.z,d=Math.hypot(dx,dz)||.01,lim=k.R+.9;if(d<lim){const nx=dx/d,nz=dz/d,vn=r.vx*nx+r.vz*nz;r.x=k.x+nx*lim;r.z=k.z+nz*lim;sparkHit(k.x+nx*k.R,k.z+nz*k.R,nx,nz,Math.max(0,-vn)+Math.abs(r.vx*nz-r.vz*nx)*.3);if(vn<0){r.vx-=1.5*vn*nx;r.vz-=1.5*vn*nz;if(-vn>1.5&&r.cc<=0){hit(4+(-vn)*1.6);r.cc=.6;shake=Math.max(shake,.5);fx(k.x+nx*k.R,.8,k.z+nz*k.R,8,RKt,4,.6)}}}}
wake(r,fxx,fz,dt);
for(let i=BT.length-1;i>=0;i--){const b=BT[i];b.m.position.y=wave(b.x,b.z,time)+.2;if(Math.hypot(r.x-b.x,r.z-b.z)<3){drop(b.m);BT.splice(i,1);r.tk++;tkS.bu++;fx(b.x,1,b.z,6,GMt,4,.6);if(r.tk==3){const n=Math.round(90+r.isl*20);G.money+=n;r.coins+=n;save();toast(ic('coin')+'+'+n)}}}
if(r.tkt>0&&(r.tkt-=dt)<=0){for(const b of BT)drop(b.m);BT.length=0}
spawnE(dt);stepR(dt);tkStep(dt)}else{r.dt+=dt;if(r.dt>2&&st=="play")over()}
stepE(dt);stepCoins(dt);for(let i=ISL.length-1;i>=0;i--){const I=ISL[i];if(I.op>0){I.op=Math.min(1,I.op+dt*2);I.chest.userData.lid.rotation.x=-1.3*I.op}if(I.done&&Math.hypot(r.x-I.x,r.z-I.z)>140){drop(I.g);drop(I.chest);ISL.splice(i,1)}}
const m=r.mesh,y=wave(r.x,r.z,time),kk=1.3-r.stb;m.position.set(r.x,r.dead?y-r.dt*1.4:y,r.z);m.rotation.y=r.hd;const u=m.userData.inn;u.rotation.x=Math.sin(time*1.7)*.07*kk+cl(r.w*r.v*.025,-.3,.3)*(1.2-r.stb*.5)+(r.dead?r.dt*.5:0);u.rotation.z=Math.sin(time*1.3+1)*.04*kk+r.pt+(r.dead?-r.dt*.15:0);
follow(r.x,r.z,dt);hud()}
/* HUD (DOM updated only when the value changes) */
const score=r=>r.isl*100+r.coins,HV={};const set=(k,v,f)=>{if(HV[k]!==v){HV[k]=v;f(v)}};
function hud(f){const r=run;if(f)for(const k in HV)delete HV[k];set('hp',Math.round(r.hp/r.mx*100),v=>$('hb').style.width=v+'%');set('m',Math.round(G.money-(r.pend||0)),v=>$('hm').textContent=v);set('i',r.isl,v=>$('hi').textContent=v);set('s',score(r),v=>$('hsc').textContent=v);
let t=null,b=1e9;for(const I of ISL)if(!I.done){const d=Math.hypot(I.x-r.x,I.z-r.z);if(d<b){b=d;t=I}}if(t){const dx=t.x-r.x,dz=t.z-r.z,sx=(dx-dz)*.7071,sy=-(dx+dz)*.7071*.64;set('c',Math.round(Math.atan2(sx,sy)*57.3),drawCompass);set('d',Math.round(b),v=>$('cd').textContent=v)}
set('k',r.tkt>0?r.tk+'/3':'',v=>$('bf').dataset.k=v)}
function hudBoost(){const r=run,b=r.bt;$('bf').innerHTML=b?ic(BOOSTS[b].ic)+(r.sh>0?'<span>'+r.sh+'</span>':''):''}
/* menu / garage / roulette background: a few rocks around the boat (kept when Play is pressed) */
function menuRocks(){for(let i=0;i<60&&RK.length<9;i++){const a=R()*PI*2,d=17+R()*26;addRock(Math.cos(a)*d,Math.sin(a)*d,7)}}
function menuStep(dt){if(!run&&!RK.length)menuRocks();if(!dm){dm=mkBoat(G.sel);sc.add(dm)}dm.position.y=wave(0,0,time);dm.rotation.y=.9+Math.sin(time*.3)*.35;dm.userData.inn.rotation.z=Math.sin(time*1.3)*.05;follow(0,0,dt)}
function pause(){if(st=='play'){st='pause';document.body.dataset.s='pause';show('ps')}else if(st=='pause'){st='play';document.body.dataset.s='play';show(null)}}
/* pixel compass: 32x32 canvas drawn pixel by pixel (scaled up crisp by CSS), 2x2 pixel needle pointing to the island */
const CC=$('cv').getContext('2d');
function drawCompass(a){const c=CC,m=15.5,q=a*PI/180,sx=Math.sin(q),sy=-Math.cos(q);c.clearRect(0,0,32,32);
for(let y=0;y<32;y++)for(let x=0;x<32;x++){const d=Math.hypot(x-m,y-m);if(d>16)continue;c.fillStyle=d>14.2?'#111':d>12.2?'#fff':'#1b1f2e';c.fillRect(x,y,1,1)}
c.fillStyle='#9aa0b5';for(const[x,y]of[[15,5],[16,5],[15,26],[16,26],[5,15],[5,16],[26,15],[26,16]])c.fillRect(x,y,1,1);
for(let t=-7;t<=11;t+=.5){c.fillStyle=t>=0?'#e11d2e':'#cbd5e1';c.fillRect(Math.round(m+sx*t-.5),Math.round(m+sy*t-.5),2,2)}c.fillStyle='#111';c.fillRect(15,15,2,2)}
