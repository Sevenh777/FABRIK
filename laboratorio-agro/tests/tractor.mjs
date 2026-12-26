import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAgroTractor} from '../tractor-model-001.js';
import {createTractorDrive,angleDelta} from '../tractor-drive-001.js';

test('trator: malha low poly, quatro rodas, direção dianteira, volante, caçamba e âncora da cabine',()=>{
 const scene=new T.Scene(),t=createAgroTractor(scene);
 const front=[],back=[],roll=[];
 t.root.traverse(o=>{if(o.name==='front_steering')front.push(o);if(o.name==='rear_axle')back.push(o);if(o.name==='wheel_roll')roll.push(o);});
 assert.equal(front.length,2);assert.equal(back.length,2);assert.equal(roll.length,4);
 const wheel=t.root.getObjectByName('steering_wheel');
 t.render({x:1,z:2,yaw:0,steer:.39,travel:.23});
 assert(front.every(o=>o.rotation.y>.25));assert(back.every(o=>o.rotation.y===0));assert(roll.every(o=>o.rotation.x>0));assert(wheel.rotation.y<-1);
 t.render({x:1,z:2,yaw:Math.PI/2,steer:-.39,travel:-.23});
 assert(front.every(o=>o.rotation.y<-.25));assert(roll.every(o=>Math.abs(o.rotation.x)<1e-8));assert(wheel.rotation.y>1);
 const eye=t.eye(new T.Vector3());assert(eye.y>1.2&&eye.y<1.5&&eye.x<1);
 assert(t.stats.triangles<7000);assert(t.stats.drawCalls<=15);assert(!t.root.getObjectByName('Pá carregadeira removível'));t.setLoader(true,{x:4,z:5,yaw:0},0);assert.equal(t.toggleBucket(),false);assert.equal(t.toggleBucket(),true);
 console.log('Trator isolado:',t.stats);
 t.dispose();assert.equal(scene.children.length,0);
});
test('direção progressiva com avanço, ré, curva e colisão sem atravessar a borda',()=>{
 const d=createTractorDrive({x:0,z:0,yaw:0},(x,z)=>Math.abs(x)<8&&Math.abs(z)<8);
 for(let i=0;i<24;i++)d.update(.04,1,0);
 assert(d.pose.z>1.3);const before={...d.pose};
 for(let i=0;i<20;i++)d.update(.04,1,1);
 assert(angleDelta(before.yaw,d.pose.yaw)>.2&&d.pose.x>.2&&d.pose.steer>0);
 for(let i=0;i<80;i++)d.update(.04,1,0);
 assert(Math.abs(d.pose.x)<8&&Math.abs(d.pose.z)<8&&d.pose.speed===0);
 const stopped={...d.pose};let travel=0;for(let i=0;i<20;i++)travel+=d.update(.04,-1,0);
 assert(travel<-.5&&Math.hypot(d.pose.x-stopped.x,d.pose.z-stopped.z)>.5);
});

test('SET7 pá frontal: 50° de recolhimento, 64° de descarga e cilindros unidos aos pinos',()=>{
 for(const opts of [{},{accent:0x445566,scale:1.12},{tracked:true,scale:1.24}]){
  const m=createAgroTractor(new T.Scene(),opts),p={x:10,z:12,yaw:0,dt:1/60};
  m.setLoader(true,{x:10,z:12,yaw:0});m.configureLoader({arm:-.53,tilt:0});
  const angle=()=>{const axis=m.bucketFrame.getWorldDirection(new T.Vector3());return Math.atan2(-axis.y,axis.z)*180/Math.PI;};
  for(let i=0;i<150;i++){m.controlLoader(0,-1,1/60);m.render(p);}
  assert(angle()<-50&&angle()>-51);
  for(let i=0;i<150;i++){
   m.controlLoader(0,1,1/60);m.render(p);
   const {barrelMesh,rodMesh}=m.loaderHydraulics;
   const matrix=new T.Matrix4();rodMesh.getMatrixAt(2,matrix);
   const end=new T.Vector3(0,.5,0).applyMatrix4(matrix);
   const actual=m.loaderRoot.worldToLocal(m.bucketFrame.localToWorld(new T.Vector3(-.46,.18,-.105)));
   assert(end.distanceTo(actual)<2e-6,'haste ligada ao pino da concha');
   barrelMesh.getMatrixAt(2,matrix);
   const base=new T.Vector3(0,-.5,0).applyMatrix4(matrix);
   assert(base.distanceTo(m.loaderRoot.worldToLocal(m.loaderJoint.localToWorld(new T.Vector3(-.46,.04,.79))))<2e-6);
  }
  assert(angle()>64&&angle()<65);
  const save=m.loaderPose;m.configureLoader(JSON.parse(JSON.stringify(save)));assert.deepEqual(m.loaderPose,save);
  m.dispose();
 }
});
