import test from 'node:test';
import assert from 'node:assert/strict';
import {findVehicleExit,vehicleCovers,vehicleDistance,nearbyBoardable,VEHICLE_BODY} from '../vehicle-exit-001.js';

test('every vehicle dismounts beside the actual pose, facing roughly toward its front',()=>{
 for(const kind of Object.keys(VEHICLE_BODY))for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2,.85]){
  const p={x:103,z:97,yaw},q=findVehicleExit(kind,p,()=>true);
  assert(q);assert(Math.hypot(q.x-p.x,q.z-p.z)<3.2);
  assert(!vehicleCovers(kind,p,q.x,q.z,.18));
  assert(Math.sin(q.yaw)*Math.sin(yaw)-Math.cos(q.yaw)*Math.cos(yaw)>.99);
 }
});
test('blocked door uses the other side and trapped vehicles cannot teleport the character',()=>{
 const pose={x:30,z:20,yaw:0};
 const q=findVehicleExit('tractor',pose,(x,z)=>x>30&&z>=20);
 assert(q.x>pose.x);assert.equal(findVehicleExit('tractor',pose,()=>false),null);
 assert.equal(findVehicleExit('tractor',{x:NaN,z:0,yaw:0},()=>true),null);
});
test('aircraft exit avoids the wings and not only the fuselage',()=>{
 const p={x:0,z:0,yaw:0};
 assert(vehicleCovers('plane',p,2,.25));
 assert(!vehicleCovers('plane',p,2,1.2));
 const q=findVehicleExit('plane',p,()=>true);
 assert(q.z>1&&!vehicleCovers('plane',p,q.x,q.z,.18));
});

test('boarding uses the actual rotated edge, not centre of a long machine; unavailable vehicles excluded',()=>{
 for(const [id,[w,nose]] of Object.entries(VEHICLE_BODY))for(const yaw of [0,.7,Math.PI/2,Math.PI]){
  const pose={x:30,z:10,yaw},x=pose.x+(w+.5)*Math.cos(yaw)+nose*.15*Math.sin(yaw),z=pose.z-(w+.5)*Math.sin(yaw)+nose*.15*Math.cos(yaw);
  if(id!=='plane')assert(Math.abs(vehicleDistance(id,pose,x,z)-.5)<1e-8,id);
  const v={id,pose,boardable:true};assert.equal(nearbyBoardable([v],x,z),v);
  assert.equal(nearbyBoardable([{...v,boardable:false}],x,z),null);
  assert.equal(nearbyBoardable([v],x+20,z+20),null);
  assert(vehicleCovers(id,pose,pose.x,pose.z,.18));
 }
});

test('broken visible machine offers an opt-in repair interaction, never an ordinary board action',()=>{
 const broken={id:'excavator',pose:{x:30,z:10,yaw:.7},boardable:false,repairable:true};
 const w=VEHICLE_BODY.excavator[0],x=broken.pose.x+(w+.45)*Math.cos(.7),z=broken.pose.z-(w+.45)*Math.sin(.7);
 assert.equal(nearbyBoardable([broken],x,z),null);
 assert.equal(nearbyBoardable([broken],x,z,.85,true),broken);
 assert.equal(nearbyBoardable([{...broken,repairable:false}],x,z,.85,true),null);
 assert.equal(nearbyBoardable([broken],x+20,z+20,.85,true),null);
});
