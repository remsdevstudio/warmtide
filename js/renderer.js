/* Warmtide — Three.js rendering: renderer, scene, isometric orthographic camera following the boat, sun and shadows */
const ren=new THREE.WebGLRenderer({antialias:true});ren.setPixelRatio(Math.min(devicePixelRatio,1.5));ren.shadowMap.enabled=true;ren.shadowMap.type=THREE.PCFSoftShadowMap;document.body.prepend(ren.domElement);
const sc=new THREE.Scene();sc.background=new THREE.Color('#2a7fbf');
const cam=new THREE.OrthographicCamera(),sun=new THREE.DirectionalLight(0xffffff,.85);
sun.castShadow=true;sun.shadow.bias=-.0005;sun.shadow.normalBias=.04;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-45,right:45,top:45,bottom:-45,near:1,far:200});
sc.add(sun,sun.target,new THREE.HemisphereLight(0xffffff,0x4a6a88,.8));
const ZM=22;function rs(){ren.setSize(innerWidth,innerHeight);const a=innerWidth/innerHeight,s=cl(ZM*Math.max(1,1.2/a),ZM,36);Object.assign(cam,{left:-s*a,right:s*a,top:s,bottom:-s,near:.1,far:400});cam.updateProjectionMatrix()}rs();onresize=rs;
let cx=0,cz=0,shake=0;
function follow(x,z,dt){cx+=(x-cx)*Math.min(1,dt*6);cz+=(z-cz)*Math.min(1,dt*6);const a=shake*(R()-.5),b=shake*(R()-.5);cam.position.set(cx+30+a,36+b,cz+30);cam.lookAt(cx+a,0,cz);
const sx=Math.round(cx),sz=Math.round(cz);sun.target.position.set(sx,0,sz);sun.position.set(sx+30,60,sz+15);shake=Math.max(0,shake-dt*2.5)}
