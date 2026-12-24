import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createTrailBikeRigid,initTrailBikeRigid} from '../trail-bike-rigid-001.js';
import {createTrailBike} from '../trail-bike-model-001.js';
await initTrailBikeRigid();

const start={x:0,z:0,yaw:0}, ground=(height=()=>0,blocked=()=>false)=>({sample(x,z){return {height:height(x,z),blocked:blocked(x,z),depth:0,loose:false,mud:0};}});
const steps=(v,n,gas=0,turn=0)=>{for(let i=0;i<n;i++)v.update(1/60,gas,turn);};

test('Serra 250: suspensões no solo, aceleração, curva direita, frenagem, ré e rodas no modelo',()=>{
 const v=createTrailBikeRigid(ground(),start);
 try{
  const front=v.pose.wheelRoll[0];
  assert.equal(v.pose.contacts,2);
  steps(v,110,1,-.64);
  assert(v.pose.x<-2&&v.pose.yaw<-.5&&v.pose.q.z>.03);
  assert(v.pose.wheelRoll[0]>front+2&&v.pose.wheelRoll[1]>2);
  assert(!v.pose.fallen);
  const m=createTrailBike(new T.Scene());m.setOccupied(true);m.render(v.pose,0);
  assert.equal(m.root.position.y,v.pose.bodyY);assert.equal(m.root.quaternion.z,v.pose.q.z);
  assert.equal(m.front.rotation.x,v.pose.wheelRoll[0]);assert.equal(m.rear.rotation.x,v.pose.wheelRoll[1]);
  steps(v,180);assert(Math.abs(v.pose.speed)<.14&&!v.pose.fallen);
  const p={...v.pose};steps(v,70,-1);
  assert(v.pose.speed<-.35);
  assert((v.pose.x-p.x)*Math.sin(p.yaw)+(v.pose.z-p.z)*Math.cos(p.yaw)<-.3);
 }finally{v.dispose();}
});

test('Serra 250: rampa dá salto balístico curto, com extensão e compressão ao pousar',()=>{
 const land=ground((x,z)=>z<11?Math.max(0,Math.min(1,(z-7)/4))*.96:0);
 const v=createTrailBikeRigid(land,start);let takeoff=null,landing=null,min=1;
 try{
  for(let i=0;i<260;i++){
   v.update(1/60,1,0);
   const p=v.pose;
   if(p.airborne&&!takeoff){takeoff={at:i,z:p.z,y:p.bodyY};assert(p.wheelOffset[0]<0&&p.wheelOffset[1]<0);}
   if(takeoff&&!p.airborne&&!landing)landing={at:i,z:p.z};
   if(landing&&i<landing.at+12)min=Math.min(min,p.bodyY);
  }
  assert(takeoff&&landing&&!v.pose.fallen);
  assert(takeoff.z>10&&takeoff.y>.65);
  assert(landing.at-takeoff.at>=12&&landing.at-takeoff.at<75);
  assert(landing.z-takeoff.z<8&&min<-.075);
  assert.equal(v.pose.contacts,2);
  assert(v.pose.z>18);
 }finally{v.dispose();}
});

test('Serra 250: não atravessa muro nem veículo parado e pode voltar após uma queda',()=>{
 const wall=createTrailBikeRigid(ground(()=>0,(x,z)=>z>=5&&z<=5.5),start);
 try{steps(wall,160,1);assert(wall.pose.z<4.4);}
 finally{wall.dispose();}
 const traffic=createTrailBikeRigid(ground(),start,{traffic:(x,z)=>z>3.1&&Math.abs(x)<1});
 try{
  steps(traffic,120,1);assert(traffic.pose.z<=3.1);
  const safe=traffic.parkPose();traffic.body.setRotation({x:0,y:0,z:Math.SQRT1_2,w:Math.SQRT1_2},true);
  steps(traffic,75);assert(traffic.pose.fallen);assert(traffic.recover());
  assert(!traffic.pose.fallen&&traffic.pose.contacts===2);
  const p=traffic.parkPose();assert(Math.hypot(p.x-safe.x,p.z-safe.z)<2);
 }finally{traffic.dispose();}
});

test('Serra 250: relocation returns upright at validated nearby pose and persists it',()=>{
 const v=createTrailBikeRigid(ground(),start);
 try{steps(v,80,1);assert(v.relocate({x:7,z:9,yaw:Math.PI/2}));
 assert(Math.hypot(v.pose.x-7,v.pose.z-9)<.10);assert(!v.pose.fallen);assert(Math.abs(v.pose.speed)<.2);
 const saved=v.parkPose();assert(Math.hypot(saved.x-7,saved.z-9)<.1);
 }finally{v.dispose();}
});
