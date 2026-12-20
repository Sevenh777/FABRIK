import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createAgroWorld} from '../agro-world.js';
import {createAgriculture,harvestTankCapacity} from '../agriculture-001.js';
import {createTractorDrive} from '../tractor-drive-001.js';
import {CART_LIMIT,COMPACT_CUT,createCompactHaul,trailerAfterMove,trailerReceiveStatus,compactClear,findCompactStart} from '../compact-tractor-001.js';
const map=JSON.parse(readFileSync(new URL('../mapa-fabrik.json',import.meta.url),'utf8'));
function flat(){
 const W=64,H=64,idx=(x,z)=>x<0||z<0||x>=W||z>=H?-1:x+z*W;
 return {W,H,idx,grid:Array(W*H).fill(null),land:Array(W*H).fill(null),waterAt:()=>0,protectedCells:new Set(),
  publicRoads:{buildings:[],mask:[]},agroBlockAt:()=>false,unlocked:i=>i>=0,getClock:()=>180};
}
function farmWithTank(w,crop='wheat',tank=24){
 const f=createAgriculture(w),made=f.add({x:22,z:23,width:8,depth:8}).plot;assert(made);
 const saved=f.snapshot(),p=saved.plots[0];
 saved.plots=[{...p,crop,tank}];const actual=createAgriculture(w);actual.load(saved);return actual;
}
function setup(w=flat()){
 const rig=createCompactHaul(w,{version:1,pose:{x:20,z:25.81,yaw:0},trailer:{x:20,z:24,yaw:0},attached:true,cargo:0});
 return {rig,w};
}
const combine={x:22,z:24,yaw:0,speed:0};
test('trator inicial encontra espaço e a carretinha segue o engate nas curvas',()=>{
 const w=createAgroWorld(map),p=findCompactStart(w,map.starter,map.spawn);
 assert(p&&compactClear(w,p));
 const {rig}=setup(),d=createTractorDrive(rig.pose,rig.canDrive,{forward:3.13,wheelbase:.87,steeringLimit:.66,afterMove:rig.moved});
 for(let n=0;n<64;n++)d.update(.05,.66,n<30?.30:0);
 const q=rig.pose,t=rig.trailer;
 const hx=q.x-Math.sin(q.yaw)*.79,hz=q.z-Math.cos(q.yaw)*.79;
 assert(Math.abs(Math.hypot(hx-t.x,hz-t.z)-1.02)<1e-7);
 assert.notDeepEqual(d.pose,{x:20,z:25.81,yaw:0,steer:0,speed:0});
 assert(compactClear(w,p));
});
test('engate só é alterado parado e a carretinha estacionada não acompanha o trator',()=>{
 const {rig}=setup();
 assert(rig.hitch().ok&&!rig.attached);
 const old={...rig.trailer};
 rig.moved({x:20,z:28,yaw:0,speed:0});
 assert.deepEqual(rig.trailer,old);assert(!rig.hitch().ok);
 rig.moved({x:20,z:25.81,yaw:0,speed:1});
 assert(!rig.hitch().ok);
 rig.moved({x:20,z:25.81,yaw:0,speed:0});
 assert(rig.hitch().ok&&rig.attached);
 assert(trailerAfterMove({x:20,z:25.85,yaw:0},rig.trailer));
 assert.equal(trailerAfterMove({x:20,z:25.85,yaw:Math.PI},rig.trailer),null);
});
test('a carretinha só recebe trigo parado no lado do tubo e entrega na moenda sem duplicação',()=>{
 const {rig,w}=setup(),f=farmWithTank(w);
 assert.equal(harvestTankCapacity(f.get(1)),CART_LIMIT);
 assert(!rig.intake(f,1,{...combine,speed:1},0).ok);
 assert(!rig.intake(f,1,{...combine,x:18},0).ok);
 assert(!rig.intake(farmWithTank(w,'canola'),1,combine,0).ok);
 assert(!trailerReceiveStatus(f.get(1),combine,rig.trailer,0,1).ok);
 assert(rig.intake(f,1,combine,0).ok);assert.equal(f.get(1).tank,0);assert.equal(rig.cargo,24);
 assert(!rig.intake(f,1,combine,0).ok);assert(!rig.deposit(f,{x:29,z:26}).ok);
 const resumed=createCompactHaul(w,JSON.parse(JSON.stringify(rig.snapshot())));
 assert.equal(resumed.cargo,24);
 assert(resumed.deposit(f,{x:20,z:22}).ok);assert.equal(f.baggedCrops().wheat,24);assert.equal(resumed.cargo,0);
 assert(!resumed.deposit(f,{x:20,z:22}).ok);
});
test('o implemento estreito trabalha uma faixa e o arado normal não mudou',()=>{
 const w=flat(),f=createAgriculture(w),p=f.add({x:30,z:32,width:8,depth:8}).plot;
 const result=f.work(p.id,'plow',32,34+.82,0,1,COMPACT_CUT);
 assert.equal(result.changed,1);
 assert.equal(f.coverage(f.get(p.id)).tilled,1);
});
