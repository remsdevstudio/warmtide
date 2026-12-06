/* Warmtide — Voxel models: boats, shark, jellyfish, rocks, chest, islands (all merged into single geometries) */
const mv=(L,x,y,z,c)=>L.push([x,y,z,0,0,0,jit(c,.05)]),GC={};
const mesh=(V,sz)=>{const P=[],N=[],C=[];vox(V,sz,P,N,C);const o=new THREE.Mesh(mkGeo(P,N,C),VM);o.castShadow=o.receiveShadow=true;return o};
const cached=(k,f)=>{if(!GC[k]){GC[k]=f();GC[k].geometry.keep=1}return GC[k].clone()};
/* boat: bow on +x, voxels of .5; keel / hull / gunwale layers, deck inside, masts + triangular sails (luff on the mast, sail pointing toward the bow, clipped before the next mast / the bow), extras per type */
function mkBoat(id){const b=BOATS[id],V=[],q=.5,nL=b.L,dk=c=>{tc.set(c);tc.offsetHSL(0,0,-.1);return tc.getHex()},lt=c=>{tc.set(c);tc.offsetHSL(0,0,.08);return tc.getHex()},
hw=(i,W)=>{const t=i/(nL-1);return Math.max(1,Math.round(W*(t>.65?1-(t-.65)*2.6:t<.12?.7+t*2.5:1)))},
hull=(zo,W)=>{for(let i=0;i<nL;i++){const x=(i-(nL-1)/2)*q,w=hw(i,W);for(let j=0;j<w;j++){const z=zo+(j-(w-1)/2)*q,e=j==0||j==w-1||i==0||i==nL-1;
if(w<3||(j>0&&j<w-1))mv(V,x,0,z,dk(b.hull));mv(V,x,q,z,e?b.hull:b.deck);if(e)mv(V,x,2*q,z,lt(b.hull))}}};
if(b.cat){hull(-1.5,2);hull(1.5,2);for(let i=3;i<nL-3;i++)for(let j=-5;j<=5;j++)mv(V,(i-(nL-1)/2)*q,2*q,j*q*.6,b.deck)}else hull(0,b.W);
for(const f of b.m){const mx=f*nL*q,hm=Math.round(nL*.75);for(let k=2;k<2+hm;k++)mv(V,mx,k*q,0,'#6b4a2b');const hs=hm-3,nx=b.m.map(g=>g*nL*q).filter(g=>g>mx+.01).sort((a,c)=>a-c)[0],lim=Math.min(nx!==undefined?nx-q:1e9,(nL-1)*q/2-q),fit=Math.min(1,Math.max(1,Math.floor((lim-mx)/q))/(hs*.8));
for(let r=0;r<hs;r++)for(let u=1;u<=Math.max(1,Math.round((hs-r)*.8*fit));u++)mv(V,mx+u*q,(3+r)*q,0,b.sail)}
if(b.cab)for(let i=1;i<7;i++)for(let j=-2;j<=2;j++)for(let k=2;k<5;k++)mv(V,(i-(nL-1)/2)*q,k*q,j*q,k==4?'#c1121f':(k==3&&j%2==0)?'#26324a':'#ece6d2');
if(b.castle)for(let i=0;i<5;i++)for(let j=-2;j<=2;j++)for(let k=2;k<4;k++)mv(V,(i-(nL-1)/2)*q,k*q,j*q,k==3?lt(b.hull):b.hull);
const g=new THREE.Group(),inn=new THREE.Group();inn.add(mesh(V,q));g.add(inn);g.userData={inn,len:nL*q};return g}
function mkShark(){return cached('shark',()=>{const V=[],pr=[1,2,3,3,3,3,2,2,1,1];pr.forEach((w,i)=>{for(let j=0;j<w;j++)for(let y=0;y<2;y++)mv(V,(i-4.5)*.5,y*.5,(j-(w-1)/2)*.5,y?'#7a8aa0':'#e8edf2')});
for(let y=2;y<4;y++)mv(V,-.25,y*.5,0,'#6b7b90');mv(V,-.25,2,0,'#6b7b90');for(let y=1;y<5;y++)mv(V,-2.5-(y>2?.5:0),y*.5,0,'#6b7b90');mv(V,1.75,.5,.5,'#111');mv(V,1.75,.5,-.5,'#111');const o=mesh(V,.5);o.position.y=-.1;return o})}
function mkJelly(){return cached('jelly',()=>{const V=[];for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++){if(Math.abs(x)+Math.abs(z)<2)mv(V,x*.5,.5,z*.5,'#f0a6ca');mv(V,x*.5,0,z*.5,'#f7c6dd')}mv(V,0,1,0,'#f0a6ca');for(const[x,z]of[[-.5,-.5],[.5,-.5],[-.5,.5],[.5,.5],[0,0]])for(let y=-1;y>=-3;y--)mv(V,x,y*.5,z,'#c77dff');return mesh(V,.5)})}
/* rock: grey voxel blob with its base under the waves, always aligned on the world axes. Variants 0-2: tall boulders, 3-4: rocky spires (pointed, much taller). RRAD = collision radius */
const RRAD=[1.5,2,2.5,1.5,2];
function mkRock(v){return cached('rock'+v,()=>{const V=[],rv=[3,4,5,3,4][v],H=[6,7,7,11,10][v],pw=v>2?1.6:1,q=.5;for(let x=-rv;x<=rv;x++)for(let z=-rv;z<=rv;z++){const d=Math.hypot(x,z)+(h(x,z,v*17+3)-.5)*1.8;if(d>rv)continue;const t=Math.max(1,Math.floor(Math.pow((rv-d)/rv,pw)*H)+1+(h(x,z,v*31+9)>.78?1:0));for(let y=-2;y<t;y++)mv(V,x*q,y*q,z*q,y>=t-1?'#b8b8b8':y<=1?'#6a6a6a':'#8c8c8c')}return mesh(V,q)})}
/* chest: base + lid hinged at the back (lid.rotation.x opens it) */
function mkChest(){const g=new THREE.Group(),B=[],L=[];for(let x=-1;x<=1;x++)for(let z=0;z<2;z++)for(let y=0;y<2;y++)mv(B,x*.5,y*.5,z*.5,(x==0||y==0)&&0?'#ffd60a':y?'#8b5a2b':'#6b4423');
for(let x=-1;x<=1;x++)for(let z=0;z<2;z++)mv(L,x*.5,0,z*.5,x==0?'#d9a441':'#b4783c');mv(B,0,.5,.5,'#ffd60a');
const b=mesh(B,.5),lid=new THREE.Group(),lm=mesh(L,.5);b.position.set(0,.25,-.25);lm.position.set(0,0,.25);lid.position.set(0,1.25,-.25);lid.add(lm);g.add(b,lid);g.userData.lid=lid;return g}
/* island: noisy disc, height by distance (sand / grass / hill), palms and rocks, chest on the top cell. Returns {g,H} */
function mkIsland(Rr,seed){const V=[],hh={};for(let x=-Rr-1;x<=Rr+1;x++)for(let z=-Rr-1;z<=Rr+1;z++){const d=Math.hypot(x,z)+(h(x,z,seed)-.5)*2.4;if(d>Rr)continue;const t=d<Rr*.4?3:d<Rr*.68?2:1;hh[x+','+z]=t;mv(V,x,-1,z,'#7d7565');
for(let y=0;y<t;y++)mv(V,x,y,z,y<t-1?'#8d7a5a':t==1?'#e8d08a':t==2?'#6fa05a':'#4f8a43')}
for(const k in hh){const[x,z]=k.split(',').map(Number),t=hh[k];if(t>=2&&h(x,z,seed+5)<.12&&Math.hypot(x,z)>2){const n=3+Math.floor(h(x,z,seed+6)*2);for(let y=0;y<n;y++)mv(V,x+(y>1?.0:0),t+y,z,'#8b5a2b');for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[0,0]])mv(V,x+a,t+n-1+(a||b?0:1),z+b,'#2f8f3a')}
else if(t==1&&h(x,z,seed+9)>.93)mv(V,x,1,z,'#8d8f98')}
const g=new THREE.Group();g.add(mesh(V,1));return{g,H:2.5}}
