import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {initRaptorRigid,createRaptorRigid,RIGID_RAPTOR} from '../raptor-rigidbody-001.js';
import {createRangerRaptor} from '../ranger-raptor-model-001.js';
import {raptorTerrain,METRES_PER_CELL} from '../ranger-raptor-001.js';
import {createAgroWorld} from '../agro-world.js';
import {findRaptorCircuit,circuitToWorld,raptorLoopRunup} from '../raptor-circuit-001.js';
import {addRaptorCircuit,raptorSteelDeck} from '../raptor-circuit-visual-001.js';

await initRaptorRigid();
const flatValue={height:0,blocked:false,depth:0,loose:false,mud:0};
const flat={sample:()=>flatValue};
const map=JSON.parse(readFileSync(new URL('../mapa-fabrik.json',import.meta.url)));
const world=createAgroWorld(map),course=findRaptorCircuit(world,map.spawn);
const terrain=raptorTerrain(world,[],[],()=>false,course),yaw=Math.atan2(course.dx,course.dz),deck=raptorSteelDeck(course,true);
function step(d,n,throttle,turn=0,controls={},frame=.02){for(let i=0;i<n;i++)d.step(frame,throttle,turn,controls);return d.state;}
function using(land,pose,mode,mesh,fn){
 const d=createRaptorRigid(land,pose,mode,mesh);
 try{return fn(d);}finally{d.dispose();}
}
test('massa, gravidade em células, suspensão com quatro cargas, visual recebe a mesma rotação e curso',()=>{
 const start={x:30,z:40,yaw:0};
 using(flat,start,'2H',null,d=>{
  assert.equal(d.body.mass(),RIGID_RAPTOR.mass);
  const s=step(d,70,0);
  assert.equal(s.rigid.tireContacts,4);
  assert(s.rigid.wheels.every(x=>x.load>2000&&x.length>.18&&x.length<.34));
  const total=s.rigid.wheels.reduce((a,b)=>a+b.load,0);
  assert(Math.abs(total-d.body.mass()*9.81/METRES_PER_CELL)<1200,total);
  const r=createRangerRaptor(new T.Scene());
  r.render(s);const q=r.root.quaternion;
  assert(Math.abs(q.w-s.rigid.q.w)<.001);
  assert(Math.abs(r.wheels[0].pivot.position.y+s.rigid.wheels[0].length+.055)<.001);
 });
});
test('direção, ré, freio, giro da roda traseira e proteção de posição em movimento',()=>{
 for(const dir of [-1,1])using(flat,{x:40,z:40,yaw:0},'4H',null,d=>{
  const s=step(d,90,.66,dir*.75);assert((s.x-40)*dir>1.4);
  assert(!d.recover());step(d,100,0,0,{brake:true});assert(Math.abs(s.speed)<.3);
  assert(d.select('2H').ok&&d.select('4H').ok);
 });
 using(flat,{x:40,z:40,yaw:0},'2H',null,d=>{
  const a=step(d,50,1,0,{brake:true});assert(Math.abs(a.z-40)<.05);
  assert(Math.abs(a.wheelRoll[0])<.05&&a.wheelRoll[2]>10);
  const b=step(d,130,-1);assert(b.z<35&&b.reversing);
 });
});
test('compressão de um lado e batida da carroceria num obstáculo sem cruzar a célula',()=>{
 const terrain={sample:(x,z)=>({...flatValue,height:x>30?.18:0,blocked:z>54.5&&z<55.5})};
 using(terrain,{x:30,z:39,yaw:0},'4H',null,d=>{
  const stop=step(d,200,1);
  assert(stop.z<53.1&&stop.z>51&&Math.abs(stop.speed)<.6,JSON.stringify(stop));
  assert(Math.abs(stop.rigid.q.z)>.025);
 });
});
test('rampa renderizada cria um voo físico curto; em baixa os pneus ficam apoiados',()=>{
 const start={...circuitToWorld(course,0,1),yaw};
 function run(gas){return using(terrain,start,'4H',deck,d=>{
  let takeoff=null,distance=0,air=0,landed=false;
  for(let i=0;i<290;i++){
   const s=d.step(.02,gas,0);
   if(s.airborne){takeoff??={x:s.x,z:s.z};air+=.02;}
   if(takeoff&&!s.airborne){distance=Math.hypot(s.x-takeoff.x,s.z-takeoff.z);landed=true;break;}
  }
  return {air,distance,landed};
 });}
 const fast=run(1),slow=run(.18);
 assert(fast.landed&&fast.air>.24&&fast.air<.66&&fast.distance>2&&fast.distance<9,JSON.stringify(fast));
 assert(slow.air<.08,JSON.stringify(slow));
});
test('a malha de aço é idêntica na física e no Three.js; looping completa sem controle automático',()=>{
 const visual=addRaptorCircuit(new T.Scene(),course,true).getObjectByName('Looping de aço').geometry;
 assert.deepEqual(deck.index,visual.index.array);assert.deepEqual(deck.vertices,visual.attributes.position.array);
 function run(gas,dt,braking=false,coasting=false){return using(terrain,{...raptorLoopRunup(course),yaw},'4H',deck,d=>{
  let entered=false,onTop=false,passed=false,drop=false,air=0,highest=0,brake=false,reverse=false;
  for(let t=0;t<7.25;t+=dt){
   const prev=d.state;
   brake||=braking&&prev.bodyY>1.75;
   const s=d.step(dt,coasting&&entered?0:gas,0,{brake});
   highest=Math.max(highest,s.rigid.y);entered||=s.rigid.deckContacts>0;
   reverse||=entered&&s.speed<-.6;
   onTop||=s.rigid.up<-.8&&s.rigid.deckContacts>=2;
   if(entered&&s.airborne){air+=dt;drop||=air>.14&&highest>2;}else air=0;
   if(onTop&&s.rigid.up>.85&&s.rigid.y<1&&Math.hypot(s.x-raptorLoopRunup(course).x,s.z-raptorLoopRunup(course).z)>18.2){passed=true;break;}
  }
  return {entered,onTop,passed,drop,highest,reverse};
 });}
 for(const dt of [.024,.051]){
  const fast=run(1,dt);assert(fast.entered&&fast.onTop&&fast.passed&&!fast.drop,JSON.stringify(fast));
 }
 const slow=run(.21,.024);assert(slow.entered&&!slow.onTop&&!slow.passed&&slow.highest<3.4,JSON.stringify(slow));
 const brake=run(1,.024,true);assert(brake.drop&&!brake.passed,JSON.stringify(brake));
 const coast=run(.65,.024,false,true);assert(coast.drop&&!coast.passed,JSON.stringify(coast));
});
test('capotamento não endireita sozinho; recuperação manual restaura o último apoio seguro',()=>{
 const pose={x:40,z:41,yaw:0};
 using(flat,pose,'4H',null,d=>{
  const snapshot=d.snapshot();
  d.body.setRotation({x:0,y:0,z:1,w:0},true);d.body.setTranslation({x:44,y:2,z:46},true);
  const s=step(d,170,0);
  assert(d.stalled()&&s.rigid.up<-.7,JSON.stringify(s.rigid));
  assert(d.recover());
  assert(Math.hypot(s.x-snapshot.pose.x,s.z-snapshot.pose.z)<.05);
  assert(s.rigid.up>.98&&s.rigid.tireContacts===4);
  assert.equal(d.snapshot().version,1);
 });
});
