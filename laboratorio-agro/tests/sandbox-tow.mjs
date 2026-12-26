import test from 'node:test';
import assert from 'node:assert/strict';
import {createTowCable,hitchPoint} from '../sandbox-tow-001.js';
import {createSandboxTrees} from '../sandbox-trees-001.js';
const pose=z=>({x:10,z,yaw:0});
test('a cable only pulls after slack, never pushes, and stops at blocked cargo',()=>{
 const rope=createTowCable(),p=pose(5),q=pose(2);
 let blocked=false;
 const target={anchor:()=>q,move(dx,dz){if(blocked)return false;q.x+=dx;q.z+=dz;return true;}};
 assert.equal(rope.attach(p,pose(7),-1,target),false);
 assert(rope.attach(p,q,-1,target));assert.equal(rope.cable.length,2.22);
 assert(rope.step(p,pose(5.1)));assert.equal(q.z,2);
 assert(rope.step(pose(5.1),pose(5.3)));assert(Math.abs(q.z-2.08)<1e-9);
 assert(rope.step(pose(5.3),pose(5)));assert(Math.abs(q.z-2.08)<1e-9);
 blocked=true;assert.equal(rope.step(pose(5),pose(5.5)),false);
 rope.release();assert(rope.step(pose(5),pose(5.5)));
});
test('towed log updates spatial index and save, and cannot cross a blocked cell',()=>{
 const world={idx:(x,z)=>x>=0&&x<30&&z>=0&&z<30?30*z+x:-1};
 const tree={id:310,i:10,j:10,x:10,z:10,r:.16,sx:1,sy:1,sz:1,type:0,tint:0};
 const trees=createSandboxTrees(world);trees.register(tree);
 assert(trees.hit(10,9,10,10,{force:9}).felled.length);trees.tick(2);
 for(let i=0;i<8;i++)assert(trees.towLog(310,.2,0));
 assert(Math.abs(trees.fallen.get(310).x-11.6)<1e-8);
 assert.equal(trees.towLog(310,.2,0,{free:()=>false}),false);
 const restored=createSandboxTrees(world,trees.snapshot());restored.register(tree);
 assert.equal(restored.fallen.get(310).x,trees.fallen.get(310).x);
 assert(restored.blocks(11.6,11,.2));
});
