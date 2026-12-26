import test from 'node:test';
import assert from 'node:assert/strict';
import {recoveryPose} from '../vehicle-recovery-001.js';
import {createCompactHaul,parkedTrailerBehind} from '../compact-tractor-001.js';
import {createCombineDrive} from '../combine-drive-001.js';
const w={W:64,H:64,idx:(x,z)=>x<0||z<0||x>=64||z>=64?-1:z*64+x,waterAt:()=>false,publicRoads:{mask:[]},agroBlockAt:()=>false};
test('recovery selects nearest valid position and orientation, with no side effects when no safe slot',()=>{
 const p={x:20,z:20,yaw:0},pose=recoveryPose(p,q=>q.x===21&&q.z===20&&Math.abs(q.yaw-Math.PI/2)<.01);
 assert.deepEqual(pose,{x:21,z:20,yaw:Math.PI/2});assert.deepEqual(p,{x:20,z:20,yaw:0});
 assert.equal(recoveryPose(p,()=>false,{radius:2}),null);
});
test('compact recovery moves trailer together with its load; failed destination leaves state unchanged',()=>{
 const p={x:20,z:20,yaw:0},c=createCompactHaul(w,{version:1,pose:p,trailer:parkedTrailerBehind(p),attached:true,cargo:12});
 assert(c.attached);const next={x:23,z:21,yaw:Math.PI/2,speed:0};
 assert(c.relocate(next));assert.equal(c.cargo,12);assert.deepEqual(c.trailer,parkedTrailerBehind(next));
 const snapshot=c.snapshot();assert(!c.relocate({x:-1,z:0,yaw:0}));assert.deepEqual(c.snapshot(),snapshot);
});
test('combine repositioning preserves work handler and stops the machine',()=>{
 const d=createCombineDrive({x:20,z:20,yaw:0},()=>true,()=>({changed:1}),null);d.toggle();d.update(.1,1,0);
 d.relocate({x:25,z:25,yaw:1});assert.equal(d.x,25);assert.equal(d.z,25);assert.equal(d.speed,0);assert(!d.down);
});
