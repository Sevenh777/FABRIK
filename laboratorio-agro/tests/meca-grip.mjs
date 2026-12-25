import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createMecaArms,closestGrip,nearestSegmentPoint} from '../meca-grip-001.js';
import {createMecaDrive} from '../meca-001.js';
import {createMeca} from '../meca-model-001.js';
import {createSandboxTrees,TREE_LIFETIME} from '../sandbox-trees-001.js';
test('dois analógicos independentes, engate modular, abertura hidráulica e ciclos de pegar/soltar',()=>{
 const g=createMecaArms(),m=createMeca(new T.Scene()),p={x:0,z:0,yaw:0},d=createMecaDrive(p,()=>true,()=>0);
 assert(!g.equipped);assert(g.equip(true));g.update(.1,[{forward:1,x:1},{forward:-1,x:-1}]);assert(g.arms[0].lift>g.arms[1].lift);assert(g.arms[0].yaw<g.arms[1].yaw);
 m.render(p,d.frame(),g);assert(m.claw.root.visible);assert(m.connections[0].userData.implements.includes('grapple'));assert.equal(m.connections[1].userData.implements.length,0);
 const open=m.claw.fingers.map(f=>f.pivot.rotation.z);g.toggle();for(let i=0;i<25;i++)g.update(.03,[]);m.render(p,d.frame(),g);
 assert(open.every((a,i)=>Math.abs(a-m.claw.fingers[i].pivot.rotation.z)>.5));
 const cargo={id:'bike',aperture:.36};assert(g.capture(cargo));assert(!g.capture({id:'tree'}));assert(!g.equip(false));g.toggle();assert.equal(g.release(),cargo);assert(g.equip(false));assert.equal(g.snapshot().equipped,false);
});
test('garra seleciona contato tridimensional próximo, não apenas a célula',()=>{
 const p={x:0,y:1,z:0},a={id:'far above',point:{x:0,y:5,z:0}},b={id:'near',point:{x:.2,y:1,z:0}};assert.equal(closestGrip(p,[a,b]),b);assert.equal(closestGrip(p,[a]),null);assert.deepEqual(nearestSegmentPoint(p,{x:0,y:0,z:0},{x:0,y:2,z:0}),p);
});
test('árvore agarrada deixa índice de chão, mantém identidade e não expira; depósito e save',()=>{
 const w={W:32,H:32,idx:(x,z)=>x>=0&&z>=0&&x<32&&z<32?z*32+x:-1},trees=createSandboxTrees(w);
 const q={id:w.idx(5,5),x:5,z:5,i:5,j:5,r:.16,sx:1,sy:1,sz:1,type:0,tint:1};trees.register(q);
 const carry=trees.take(q.id,0);assert(carry.upright);assert(trees.isFallen(q.id));assert(!trees.blocks(5,5));assert(!trees.take(q.id));trees.tick(TREE_LIFETIME+5);assert(trees.fallen.has(q.id));assert(Number.isFinite(trees.snapshot()[0][4]));assert(trees.drop(q.id,8,8,1,false));assert(trees.blocks(8,8));assert(!trees.blocks(5,5));const saved=trees.snapshot(),reloaded=createSandboxTrees(w,saved);reloaded.register(q);assert(reloaded.blocks(8,8));assert(!reloaded.blocks(5,5));reloaded.tick(TREE_LIFETIME+1);assert(!reloaded.blocks(8,8));
});

test('mandíbulas curvas mantêm o vão central, abrem de forma simétrica e não cruzam entre si',()=>{
 const m=createMeca(new T.Scene()),p={x:0,z:0,yaw:0},d=createMecaDrive(p,()=>true,()=>0);
 const arms=[{active:false},{active:true,lift:.75,yaw:-.5}];
 let closedGap=0,last=-Infinity;
 for(let i=0;i<=20;i++){
  const opening=i/20;m.render(p,d.frame(),{equipped:true,opening,arms});
  const [left,right]=m.claw.fingers.map(f=>{
   const box=new T.Box3(),tips=new T.Box3();f.pivot.traverse(o=>{
    if(o.isMesh){const pos=o.geometry.attributes.position;
     for(let k=0;k<pos.count;k++){const world=new T.Vector3().fromBufferAttribute(pos,k).applyMatrix4(o.matrixWorld),local=m.claw.root.worldToLocal(world.clone());box.expandByPoint(local);if(f.pivot.worldToLocal(world).y<-.85)tips.expandByPoint(local); }
    }
   });assert(!box.isEmpty()&&!tips.isEmpty());return {box,tips};
  });
  assert(right.box.min.x>left.box.max.x);
  const gap=right.tips.min.x-left.tips.max.x;
  assert(gap>0,`jaw overlap at ${opening}: ${gap}`);
  assert(Math.abs(left.tips.max.x+right.tips.min.x)<1e-5);
  assert(gap>=last-1e-5);last=gap;
  if(i===0)closedGap=gap;
 }
 assert(last>closedGap+.3);
});

test('alcance baixo flexiona os joelhos sem mover os pés; punho gira e inclina de forma independente',()=>{
 const g=createMecaArms(),m=createMeca(new T.Scene()),p={x:0,z:0,yaw:0},d=createMecaDrive(p,()=>true,()=>0);g.equip(true);
 g.arms[1].lift=1;m.render(p,d.frame(),g,()=>0);
 const height=m.body.position.y,feet=m.legs.map(l=>l.foot.position.clone()),knee=m.legs[0].shin.position.clone(),raised=m.claw.grip.getWorldPosition(new T.Vector3());
 g.arms[1].lift=0;m.render(p,d.frame(),g,()=>0);
 const low=m.claw.grip.getWorldPosition(new T.Vector3());
 assert(height-m.body.position.y>.35);assert(m.legs[0].shin.position.distanceTo(knee)>.2);
 assert(m.legs.every((l,i)=>l.foot.position.distanceTo(feet[i])<1e-5));assert(low.y<.45&&raised.y-low.y>1.4);assert(low.z>.8);
 const before={...g.arms[1]},q=m.claw.root.getWorldQuaternion(new T.Quaternion());
 assert(g.toggleWrist());for(let i=0;i<10;i++)g.update(.05,[{}, {forward:1,x:1}]);
 assert.deepEqual(g.arms[1],before);assert(g.wrist.pitch>.5&&Math.abs(g.wrist.roll)>.5);
 m.render(p,d.frame(),g,()=>0);assert(q.angleTo(m.claw.root.getWorldQuaternion(new T.Quaternion()))>.4);
 assert(g.toggleWrist());g.update(.1,[{}, {forward:1}]);assert(g.arms[1].lift>before.lift);
 for(const pitch of [-.95,0,.95])for(const roll of [0,Math.PI/2,Math.PI])for(const opening of [0,1]){
  g.wrist.pitch=pitch;g.wrist.roll=roll;g.arms[1].lift=0;
  m.render(p,d.frame(),{...g,equipped:true,opening},()=>0);
  const box=new T.Box3().setFromObject(m.claw.root,true);assert(box.min.y>=-.025,`floor penetration ${pitch},${roll},${opening}: ${box.min.y}`);
 }
});
