import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createSandboxFleet} from '../sandbox-fleet-001.js';
import {vehicleCovers} from '../vehicle-exit-001.js';
import {initialPlane,stepAgroPlane,restorePlane,planeSnapshot,canApplyFertilizer} from '../plane-flight-001.js';
test('only incoming actual contact damages a vehicle; wreck, save, repair preserve model scale',()=>{
 const scene=new T.Scene(),f=createSandboxFleet([],scene),root=new T.Group();root.scale.setScalar(1.4);scene.add(root);
 const mesh=new T.Mesh(new T.BoxGeometry(.5,.6,1.8,3,3,3),new T.MeshStandardMaterial());mesh.position.y=.5;root.add(mesh);const base=mesh.geometry;root.position.set(12,0,12);
 const p={x:12,z:12,yaw:0},target={id:'bike',pose:p,root,contains:(x,z)=>vehicleCovers('bike',p,x,z)};
 f.impact({x:0,z:0},{x:1,z:1},9,[target]);assert(!f.hasDamage('bike'));
 f.impact({x:12,z:12},{x:12,z:12},9,[target]);assert(!f.hasDamage('bike'));
 f.impact({x:12,z:12},{x:12,z:12.2},9,[target]);assert(!f.hasDamage('bike'));
 for(let n=0;n<5;n++)f.impact({x:12,z:10},{x:12,z:11.3},4,[target]);
 assert(f.broken('bike'));f.visual('bike',root);assert.equal(root.scale.y,1.4);assert.notEqual(mesh.geometry,base);assert.notDeepEqual([...mesh.geometry.attributes.position.array],[...base.attributes.position.array]);
 const save=f.snapshot(),g=createSandboxFleet(JSON.parse(JSON.stringify(save)));assert(g.broken('bike'));assert(g.repair('bike'));assert(!g.broken('bike'));
 f.repair('bike');f.visual('bike',root);assert.equal(root.scale.y,1.4);assert.equal(mesh.geometry,base);assert(!f.shards.has('bike'));
});
test('damage follows a relocated machine and does not block its former position',()=>{
 const f=createSandboxFleet(),p={x:8,z:8,yaw:0},t={id:'tracked',pose:p,contains:(x,z)=>vehicleCovers('tracked',p,x,z)};
 p.x=14;
 assert(!f.impact({x:8,z:5},{x:8,z:7},4,[t]).blocked);
 assert(f.impact({x:14,z:5},{x:14,z:7},4,[t]).blocked);
 assert(f.hasDamage('tracked'));
});
test('plane stands on edited elevation, keeps terrain-relative spray height, reopens and lifts above terrain',()=>{
 const r={x:8,z:8,width:25,depth:5,axis:'x'},w={W:192,H:192},h=()=>2.4;
 const p=initialPlane(r,h);assert.equal(p.y,2.4);
 for(let i=0;i<160;i++)stepAgroPlane(p,.05,{power:1,lift:1},w,r,()=>true,h);
 assert(!p.ground&&p.y>2.4);
 p.y=3.8;p.speed=5;p.bank=0;assert(canApplyFertilizer(p,h));
 const q=restorePlane(planeSnapshot(initialPlane(r,h),true),r,w,()=>true,h);
 assert(q.ground);assert.equal(q.y,2.4);
});
