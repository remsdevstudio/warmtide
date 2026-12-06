/* Warmtide — Utilities, sea-wave function and save data */
const $=i=>document.getElementById(i),R=Math.random,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),PI=Math.PI;
const ang=a=>{while(a>PI)a-=2*PI;while(a<-PI)a+=2*PI;return a};
function h(x,y,s){let n=Math.imul(x|0,374761393)^Math.imul(y|0,668265263)^Math.imul((s|0)+1,2147483647);n=Math.imul(n^n>>>13,1274126177);return((n^n>>>16)>>>0)/4294967296}
const T=16;/* tile size used by the shared voxel geometry helpers */
let time=0,st="menu";
const wave=(x,z,t)=>Math.sin(x*.22+t*1.2)*.16+Math.sin(z*.18-t*.9)*.14+Math.sin((x+z)*.1+t*.5)*.12;
/* save: money, owned boats (id -> [speed,hp,stability] points; upgrades are per boat), selected boat, boosts stock, boost armed for the next run, current tasks (see tasks.js) */
const KEY='remsdev-archipel-v1';let G={money:0,boats:{dory:[3,3,3]},sel:'dory',boosts:{},use:'',best:0,tk:null};
try{Object.assign(G,JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(G))}catch(e){}};
