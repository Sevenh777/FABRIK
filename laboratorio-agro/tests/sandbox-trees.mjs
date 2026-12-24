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

test('empurrar tronco desloca colisão, não apaga identidade; save legado e posição nova',()=>{
 const p=tree(20,20),s=createSandboxTrees(world,[[p.id,0]]);
 s.register(p);
 assert(s.blocks(20,21));
 for(let i=0;i<12;i++){
  const x=19.6+i*.2;
  const r=s.pushLogs({x,z:21,y:.12},{x:x+.2,z:21,y:.12});
  assert.equal(r.moved,1);assert.equal(r.blocked,false);
 }
 const q=s.fallen.get(p.id);
 assert(q.x>22);assert(!s.blocks(20,21));assert(s.blocks(q.x,21));
 const re=createSandboxTrees(world,s.snapshot());re.register(p);
 assert(re.isFallen(p.id));assert.equal(re.fallen.get(p.id).x,q.x);
 assert(!re.blocks(20,21));assert(re.blocks(q.x,21));
 assert([...re.query(q.x,21,1)].some(t=>t.id===p.id));
 // Raising the implement cannot drag the trunk through the air.
 assert.equal(re.pushLogs({x:q.x-.2,z:21,y:3},{x:q.x+.2,z:21,y:3}).moved,0);
});
test('tronco não atravessa solo reservado ou árvores em pé',()=>{
 const p=tree(40,40),s=createSandboxTrees(world,[[p.id,0]]);
 s.register(p);
 const r=s.pushLogs({x:39.6,z:41,y:.1},{x:39.8,z:41,y:.1},{free:(x,z)=>x<40.03});
 assert(r.blocked);assert.equal(s.fallen.get(p.id).x,40);
 const obstacle=tree(41,41);s.register(obstacle);
 let stopped=false;for(let j=0;j<10;j++){const q=s.fallen.get(p.id);const r=s.pushLogs({x:q.x-.25,z:41,y:.1},{x:q.x-.05,z:41,y:.1});if(r.blocked){stopped=true;break;}}
 assert(stopped);assert(s.fallen.get(p.id).x<40.8);
});

test('máquina pesada derruba desde o primeiro toque, inclusive ré e giro, sem limiar de velocidade',()=>{
 const front=tree(30,33,.22),rear=tree(30,27,.22),side=tree(32,31,.15),s=createSandboxTrees(world);
 for(const t of [front,rear,side])s.register(t);
 const p={x:30,z:30,yaw:0},spec={width:1,nose:2.75,tail:2.73,margin:.20};
 assert.equal(s.hitBody(p,p,spec).length,0,'veículo parado não derruba');
 assert.equal(s.hitBody(p,{...p,z:30.01},spec)[0].id,front.id);
 assert.equal(s.hitBody(p,{...p,z:29.99},spec)[0].id,rear.id);
 assert.equal(s.hitBody(p,{...p,yaw:.65},spec)[0].id,side.id);
 assert.equal(s.fallen.size,3);
 s.tick(2);assert.equal(s.active.size,0);
 const restored=createSandboxTrees(world,s.snapshot());for(const t of [front,rear,side])restored.register(t);
 assert.equal(restored.fallen.size,3);
});

test('vegetação decorativa não registrada não colide; árvores não existentes ou ocultadas pela obra não caem',()=>{
 const s=createSandboxTrees(world),p={x:40,z:40,yaw:0},spec={width:1,nose:2,tail:2};
 assert.deepEqual(s.hitBody(p,{...p,z:40.2},spec),[]);
 assert(!s.blocks(40,41));
 const t=tree(40,42);s.register(t);
 assert.deepEqual(s.hitBody(p,{...p,z:40.2},{...spec,enabled:()=>false}),[]);
 assert.equal(s.fallen.size,0);
});

test('fallen trees expire globally, clear every collision and persist without regrowing',()=>{
 const p=tree(20,20),s=createSandboxTrees(world);s.register(p);
 assert.equal(s.hit(20,19,20,20,{force:9}).felled.length,1);
 s.tick(2);assert(s.blocks(20,20));s.tick(40);
 const saved=s.snapshot(),re=createSandboxTrees(world,saved,()=>0,s.removedSnapshot());re.register(p);
 assert(re.isFallen(p.id));assert(re.blocks(20,20));assert.equal(re.tick(17).length,0);
 assert.deepEqual(re.tick(1.01),[p.id]);assert(re.isFallen(p.id));assert(!re.fallen.has(p.id));
 assert(!re.blocks(20,20));assert(!re.fallingBlocks(20,20));assert.equal(re.query(20,20,4).size,0);assert.equal(re.wheelObstacles(20,20,4,()=>true).length,0);assert(!re.towLog(p.id,.2,0));
 const reopened=createSandboxTrees(world,re.snapshot(),()=>0,re.removedSnapshot());reopened.register(p);
 assert(reopened.isFallen(p.id));assert(!reopened.blocks(20,20));assert.equal(reopened.hit(20,19,20,20,{force:99}).felled.length,0);
});
