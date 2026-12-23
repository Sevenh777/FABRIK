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

import {createSandboxTrees} from '../sandbox-trees-001.js';
const treeWorld={idx:(x,z)=>x<0||z<0||x>=192||z>=192?-1:z*192+x};
test('UTV realmente sobe um tronco caído: ambos os eixos recebem contato físico, não uma parede invisível',()=>{
 const tree={id:treeWorld.idx(28,35),i:28,j:35,x:27.7,z:35,r:.15,sx:1.14,sy:2.5,sz:1.14,type:0};
 const trees=createSandboxTrees(treeWorld,[[tree.id,Math.PI/2]],()=>0);trees.register(tree);
 assert(trees.blocks(30,35));assert(!trees.blocks(30,35,.22,()=>true,false));
 const land={sample,wheelObstacles:trees.wheelObstacles,obstacleRevision:()=>trees.revision};
 const d=createRaptorRigid(land,start,'4H',null,UTV);
 try{
  const model=createUTV(new T.Scene()),contacts=new Set();let min=1,maxHeight=0;
  for(let i=0;i<260;i++){
   const p=d.step(.02,.4,0);model.render(p);
   p.rigid.wheels.forEach((w,j)=>{if(w.obstacle){contacts.add(j);min=Math.min(min,w.length);}});
   maxHeight=Math.max(maxHeight,p.rigid.y);
  }
  assert(d.state.z>39,d.state.z);assert.equal(contacts.size,4);assert(min<.16,min);
  assert(maxHeight>.68,maxHeight);assert(d.state.rigid.up>.95);
 }finally{d.dispose();}
});
test('UTV articula somente o lado atingido e atualiza o tronco deslocado pelo mapa',()=>{
 const tree={id:treeWorld.idx(30,35),i:30,j:35,x:30.4,z:35,r:.15,sx:1.14,sy:1.2,sz:1.14,type:0};
 const trees=createSandboxTrees(treeWorld,[[tree.id,Math.PI/2]],()=>0);trees.register(tree);
 const land={sample,wheelObstacles:trees.wheelObstacles,obstacleRevision:()=>trees.revision};
 const d=createRaptorRigid(land,start,'4H',null,UTV);
 try{
  const contacts=new Set();let diff=0,roll=0;
  for(let i=0;i<255;i++){
   const p=d.step(.02,.4,0);p.rigid.wheels.forEach((w,j)=>{if(w.obstacle)contacts.add(j);});
   diff=Math.max(diff,Math.abs(p.rigid.wheels[0].length-p.rigid.wheels[1].length));roll=Math.max(roll,Math.abs(p.rigid.q.z));
  }
  assert(d.state.z>39);assert(contacts.has(1)&&contacts.has(3)&&!contacts.has(0)&&!contacts.has(2),[...contacts]);
  assert(diff>.08&&roll>.01);
  // The obstacle moves in the tree index and must not leave its former collider.
  for(let i=0;i<20;i++)assert(trees.towLog(tree.id,.25,0));
  d.body.setTranslation({x:30,y:.7,z:30},true);d.body.setRotation({x:0,y:0,z:0,w:1},true);d.body.setLinvel({x:0,y:0,z:0},true);d.body.setAngvel({x:0,y:0,z:0},true);
  for(let i=0;i<260;i++){const p=d.step(.02,.4,0);assert(!p.rigid.wheels.some(w=>w.obstacle));}
  assert(d.state.z>39);
 }finally{d.dispose();}
});

test('UTV novo tem vão livre físico maior, também estacionado, e tração nas quatro rodas',()=>{
 const low={...UTV,rest:.29,rideHeight:.67,travel:.25,allTerrainDrive:false};
 const old=createRaptorRigid({sample},start,'4H',null,low),d=createRaptorRigid({sample},start,'4H',null,UTV);
 try{
  step(old,100);step(d,100);
  const clearance=d.state.rigid.y-.065-.23;
  assert(clearance>.45&&d.state.rigid.y-old.state.rigid.y>.14,clearance);
  const model=createUTV(new T.Scene());model.render({...start,ground:0});
  for(const w of model.wheels)assert(Math.abs(model.root.position.y+w.pivot.position.y-UTV.tire)<1e-6);
  model.render(d.state);
  assert(model.root.position.y>.75);
  step(d,30,.85);
  assert(d.state.rigid.wheels.every(w=>w.drive>0),'quatro rodas motrizes');
 }finally{old.dispose();d.dispose();}
});
test('árvore em pé resiste ao impacto, quatro rodas recebem força, ré desengata e recuperação é manual',()=>{
 const land={sample,wheelObstacles:()=>[{a:{x:30,y:-.1,z:35},b:{x:30,y:3,z:35},radius:.16,hullOnly:true}]};
 for(const recover of [false,true]){
  const d=createRaptorRigid(land,start,'4H',null,UTV);
  try{
   step(d,450,.9);const end=d.state.z;
   assert(d.state.stuck&&end>32&&end<34.6);assert(d.state.rigid.wheels.every(w=>w.drive>100));
   if(recover){assert(d.recover());assert(d.state.z<end-1.65&&!d.state.stuck);}
   else{step(d,120,-.7);assert(d.state.z<end-2&&d.state.speed<0&&!d.state.stuck);assert(d.state.rigid.wheels.every(w=>w.drive<0));}
  }finally{d.dispose();}
 }
});
