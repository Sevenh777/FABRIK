import test from 'node:test';
import assert from 'node:assert/strict';
import {createSandboxTrees} from '../sandbox-trees-001.js';
import {createTractorDrive} from '../tractor-drive-001.js';
const world={idx:(x,z)=>x<0||z<0||x>=192||z>=192?-1:z*192+x};
const tree=(x,z,r=.12)=>({id:world.idx(x,z),x,z,i:x,j:z,r,sx:1,sy:1.3,sz:1,type:0});
test('árvore resiste ao toque lento, aceita impacto e permanece no chão',()=>{
 const s=createSandboxTrees(world);const p=tree(10,10);s.register(p);
 assert.equal(s.hit(10,9,10,9.9,{force:.4}).blocked,true);
 assert.equal(s.fallen.size,0);
 assert.equal(s.hit(10,9.6,10,10.1,{force:2}).felled.length,1);
 s.tick(2);assert.equal(s.active.size,0);assert(s.blocks(10,11));
 const b=createSandboxTrees(world,s.snapshot());b.register(p);
 assert.deepEqual(b.snapshot(),s.snapshot());assert.equal(b.active.size,0);
});
test('altura, árvore grossa, afastamento e clareira protegida',()=>{
 const s=createSandboxTrees(world);s.register(tree(30,30,.28));
 assert.equal(s.hit(30,29,30,29.9,{force:1.8}).blocked,true);
 assert.equal(s.hit(30,29,30,29.9,{force:9,minY:4}).felled.length,0);
 assert.equal(s.hit(30,29.9,30,29.4,{force:9}).blocked,false);
 assert.equal(s.hit(30,29,30,29.9,{force:9,enabled:()=>false}).felled.length,0);
 assert.equal(s.hit(30,29,30,29.9,{force:3}).felled.length,1);
});
test('gancho de movimento não modifica controles legados; bloqueia avanço antes da posição',()=>{
 const base=createTractorDrive({x:0,z:0,yaw:0},()=>true);
 const stopped=createTractorDrive({x:0,z:0,yaw:0},()=>true,{beforeMove:()=>false});
 base.update(.1,1,0);stopped.update(.1,1,0);assert(base.pose.z>0);assert.equal(stopped.pose.z,0);
});
