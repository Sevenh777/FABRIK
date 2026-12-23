import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {UTV} from '../utv-001.js';
import {createUTV} from '../utv-model-001.js';
import {createRaptorRigid,initRaptorRigid} from '../raptor-rigidbody-001.js';
await initRaptorRigid();
const sample=(x,z)=>({height:0,blocked:false,loose:false,depth:0,mud:0});
const start={x:30,z:30,yaw:0};
const step=(d,n,gas=0,turn=0,brake=false)=>{for(let i=0;i<n;i++)d.step(.02,gas,turn,{brake});return d.state;};
test('UTV uses four individual contact forces, coils and wheel pivots',()=>{
 const d=createRaptorRigid({sample},start,'4H',null,UTV);
 try{
  assert(Math.abs(d.body.mass()-UTV.mass)<.01);const p=step(d,90);assert.equal(p.rigid.tireContacts,4);
  assert(p.rigid.wheels.every(w=>w.load>300&&w.length>0&&w.length<.5));
  const model=createUTV(new T.Scene());model.render(p);
  for(let i=0;i<4;i++)assert(Math.abs(model.wheels[i].pivot.position.y-UTV.mount+p.rigid.wheels[i].length)<1e-5);
  assert(model.eye(new T.Vector3()).y>1);
  for(let i=0;i<4;i++)assert(model.wheels[i].shock.scale.y>.1);
  assert(model.root.quaternion.angleTo(new T.Quaternion().copy(p.rigid.q))<1e-5);
  step(d,80,.7,-.65);assert(p.x<29&&p.z>31);assert(p.wheelRoll.some(w=>Math.abs(w)>2));step(d,120,0,0,true);assert(Math.abs(p.speed)<.24);
  const z=p.z,x=p.x;step(d,80,-.8);assert(Math.hypot(p.x-x,p.z-z)>1&&p.speed<0);
 }finally{d.dispose();}
});
test('UTV suspension responds independently on a one-sided bump and follows the chassis',()=>{
 const land={sample:(x,z)=>({...sample(x,z),height:x>30?.16*Math.max(0,1-Math.abs(z-34)/2):0})};
 const d=createRaptorRigid(land,start,'4H',null,UTV);
 try{const model=createUTV(new T.Scene());let difference=0,roll=0;for(let i=0;i<170;i++){const p=d.step(.02,.5,0);model.render(p);difference=Math.max(difference,Math.abs(p.rigid.wheels[0].length-p.rigid.wheels[1].length));roll=Math.max(roll,Math.abs(p.rigid.q.z));}assert(difference>.04,difference);assert(roll>.01,roll);}finally{d.dispose();}
});
