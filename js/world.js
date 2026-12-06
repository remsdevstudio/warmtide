/* Warmtide — World: voxel sea made of instanced wave tiles that follow the camera (colours are tied to world cells, so they never swim) */
const NW=61,TW=2,WI=new THREE.InstancedMesh(new THREE.BoxGeometry(TW,1.2,TW),new THREE.MeshLambertMaterial(),NW*NW),WC=['#2a7fbf','#2f87c9','#2673b0','#3590d4'];
WI.receiveShadow=true;WI.frustumCulled=false;sc.add(WI);{const a=WI.instanceMatrix.array;for(let n=0;n<NW*NW;n++)a[n*16]=a[n*16+5]=a[n*16+10]=a[n*16+15]=1}
let wgx=1e9,wgz=1e9;
function sea(px,pz,t){const gx=Math.floor(px/TW)-30,gz=Math.floor(pz/TW)-30,a=WI.instanceMatrix.array,rc=gx!=wgx||gz!=wgz;wgx=gx;wgz=gz;let n=0;
for(let i=0;i<NW;i++)for(let j=0;j<NW;j++,n++){const x=(gx+i)*TW,z=(gz+j)*TW;a[n*16+12]=x;a[n*16+13]=wave(x,z,t)-.6;a[n*16+14]=z;if(rc)WI.setColorAt(n,tc.set(WC[Math.floor(h(gx+i,gz+j,7)*4)]))}
WI.instanceMatrix.needsUpdate=true;if(rc&&WI.instanceColor)WI.instanceColor.needsUpdate=true}
