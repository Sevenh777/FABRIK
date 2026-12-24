import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {MECA,mecaFits,createMecaDrive,solveMecaLeg} from '../meca-001.js';
import {createMeca} from '../meca-model-001.js';
import {vehicleCovers,findVehicleExit} from '../vehicle-exit-001.js';
const flat=()=>0;
test('MECA marcha, pé de apoio fixo, oscilação de cabine e giro no sentido certo',()=>{
 const d=createMecaDrive({x:10,z:10,yaw:0},()=>true,flat),m=createMeca(new T.Scene());
 let lo=Infinity,hi=-Infinity,planted=0,prev=d.frame().feet.map(f=>({...f})),worst=0;
 for(let i=0;i<360;i++){
  d.update(1/60,1,i>240?.6:0);const f=d.frame();m.render(d.pose,f);
  const eye=m.eye(new T.Vector3());lo=Math.min(lo,eye.y);hi=Math.max(hi,eye.y);
  assert(f.feet.every(q=>q.y>=-1e-8));
  if(f.feet.some((q,j)=>Math.hypot(q.x-prev[j].x,q.z-prev[j].z)<1e-7&&q.y===0))planted++;
  prev=f.feet.map(q=>({...q}));
  for(let j=0;j<2;j++){
   const leg=m.legs[j],ankle=leg.foot.getWorldPosition(new T.Vector3());
   worst=Math.max(worst,Math.abs(ankle.y-f.feet[j].y));
   const pin=leg.thigh.localToWorld(new T.Vector3(0,-MECA.upper,0));
   assert(pin.distanceTo(leg.shin.getWorldPosition(new T.Vector3()))<1e-6);
  }
 }
 assert(d.pose.z>16&&d.pose.yaw>0&&d.pose.x>10);assert(planted>340);assert(hi-lo>.07);assert(worst<.06,'sola não deve flutuar: '+worst);
 for(let i=0;i<75;i++)d.update(1/60,0,0);
 assert.equal(d.pose.speed,0);assert.equal(d.pose.turn,0);
 const frozen=d.parkPose(),reloaded=createMecaDrive(JSON.parse(JSON.stringify(frozen)),()=>true,flat);assert.deepEqual(reloaded.parkPose(),frozen);
});
test('MECA terreno, bloqueio, ré e desmontagem',()=>{
 const height=(x,z)=>z*.035;
 const d=createMecaDrive({x:8,z:8,yaw:0},p=>mecaFits(p,(x,z)=>z<10&&x>1,height),height);
 for(let i=0;i<180;i++)d.update(1/60,1,0);
 assert(d.pose.z<8.81&&d.pose.speed===0);for(let i=0;i<120;i++)d.update(1/60,-1,0);
 assert(d.pose.z<8);assert(vehicleCovers('meca',d.pose,d.pose.x+1.4,d.pose.z));assert(findVehicleExit('meca',d.pose,()=>true));
 const hip={x:0,y:2,z:0},ankle={x:0,y:.28,z:.7},q=solveMecaLeg(hip,ankle);
 assert(Math.abs(Math.hypot(q.knee.x-hip.x,q.knee.y-hip.y,q.knee.z-hip.z)-MECA.upper)<1e-7);
 assert(Math.abs(Math.hypot(q.knee.x-q.foot.x,q.knee.y-q.foot.y,q.knee.z-q.foot.z)-MECA.lower)<1e-7);
});
test('MECA estrutura detalhada, cabine vazia, engates independentes sem implementos',()=>{
 const m=createMeca(new T.Scene());let triangles=0,calls=0;m.root.traverse(o=>{if(o.isMesh){calls++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}});
 assert.equal(m.root.userData.brand,'SET7');assert.equal(m.arms.length,2);assert.equal(m.legs.length,2);assert.equal(m.connections.length,2);
 assert(m.connections.every(o=>o.userData.implements.length===0));assert(!m.root.getObjectByName('piloto'));
 const box=new T.Box3().setFromObject(m.root);assert(box.max.y>4.4&&box.max.y<5.1);assert(box.min.y>-.06);
 assert(triangles<18000&&calls<130);console.log('MECA isolado:',{triangles,calls,height:box.max.y-box.min.y});
});
