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

test('MECA passa sobre desnível e apoio elevado sem tratar o terreno sob ombros como barreira',()=>{
 const h=(x,z)=>z>=11&&z<12.2?.48:z>=13&&z<15?Math.min(.9,(z-13)*.9):0;
 const d=createMecaDrive({x:10,z:9,yaw:0},p=>mecaFits(p,()=>true,h),h),m=createMeca(new T.Scene());
 let onRaised=false;
 for(let i=0;i<390;i++){d.update(1/60,1,0);const f=d.frame();m.render(d.pose,f);if(f.feet.some(q=>q.y>=.46&&q.z>=11&&q.z<12.2))onRaised=true;
  for(const leg of m.legs){const a=leg.foot.getWorldPosition(new T.Vector3());assert(Number.isFinite(a.y));}}
 assert(onRaised);assert(d.pose.z>18.5);
});
test('cabine MECA: instrumentos físicos no rodapé e nas laterais, raio central livre em retrato e paisagem',()=>{
 const m=createMeca(new T.Scene());
 for(const [fov,aspect,portrait] of [[68,1.66,false],[85,.56,true]]){
  const eye=m.eye(new T.Vector3(),false,portrait),dir=new T.Vector3(0,Math.sin(-.19),Math.cos(-.19)),c=new T.PerspectiveCamera(fov,aspect,.05,650);
  c.position.copy(eye);c.lookAt(eye.clone().add(dir));c.updateMatrixWorld(true);
  const panel=m.body.localToWorld(new T.Vector3(0,1.075,.72)).project(c);
  const left=m.body.localToWorld(new T.Vector3(-.43,1.22,.94)).project(c);
  const right=m.body.localToWorld(new T.Vector3(.43,1.22,.94)).project(c);
  assert(panel.y<-.2&&panel.y>-.9);assert(left.x>.4&&left.x<1);assert(right.x<-.4&&right.x>-1);
  assert.equal(new T.Raycaster(eye,dir).intersectObject(m.cockpit,true).length,0);
 }
});

test('MECA superpulo: flexão dos joelhos, vibração, arco balístico, pouso apoiado e retorno à marcha',()=>{
 const d=createMecaDrive({x:20,z:20,yaw:0},()=>true,flat),m=createMeca(new T.Scene());
 const stand=d.frame().bodyY;let low=Infinity,high=-Infinity,landLow=Infinity,chargeRock=0,airFrames=0,stages=new Set();
 assert(d.requestJump());assert(!d.requestJump());
 for(let i=0;i<250;i++){
  d.update(1/60,0,0);const f=d.frame();m.render(d.pose,f);stages.add(f.jump);
  if(f.jump==='charge'){low=Math.min(low,f.bodyY);chargeRock=Math.max(chargeRock,Math.abs(f.rock));assert.equal(d.pose.z,20);}
  if(f.jump==='air'){high=Math.max(high,Math.min(...f.feet.map(q=>q.y)));airFrames++;assert.deepEqual(d.parkPose(),{x:20,z:20,yaw:0});}
  if(f.jump==='land')landLow=Math.min(landLow,f.bodyY);
  for(let j=0;j<2;j++){const leg=m.legs[j],k=leg.thigh.localToWorld(new T.Vector3(0,-MECA.upper,0));assert(k.distanceTo(leg.shin.getWorldPosition(new T.Vector3()))<1e-6);assert(Math.abs(leg.foot.getWorldPosition(new T.Vector3()).y-f.feet[j].y)<.13);}
 }
 assert.deepEqual([...stages],['charge','air','land',undefined]);assert(low<stand-.5&&chargeRock>.005);assert(high>4.5&&high<5.1);assert(airFrames>100&&airFrames<125);
 assert(landLow<stand-.45);assert(d.pose.z>30&&d.pose.z<31.2);assert(!d.jumping);assert(d.frame().feet.every(f=>f.y===0));
 assert.equal(d.parkPose().z,d.pose.z);const end=d.pose.z;for(let i=0;i<60;i++)d.update(1/60,1,0);assert(d.pose.z>end+.7);
});
test('MECA superpulo respeita limite horizontal, aterra em relevo diferente, recupera e não duplica o salto',()=>{
 const h=(x,z)=>z>22&&z<26?.7:0;
 const d=createMecaDrive({x:20,z:20,yaw:0},()=>true,h,p=>p.z<27);
 assert(d.requestJump());for(let i=0;i<300;i++)d.update(1/60,1,1);
 assert(d.pose.z<29&&d.pose.z>=26.8);assert(!d.jumping);
 d.relocate({x:20,z:20,yaw:Math.PI/2});assert(d.requestJump());for(let i=0;i<95;i++)d.update(1/60,0,0);
 assert.equal(d.frame().jump,'air');assert(d.pose.x>21);d.relocate({x:5,z:5,yaw:0});assert(!d.jumping);assert.equal(d.pose.x,5);assert.equal(d.frame().feet[0].y,0);
});
