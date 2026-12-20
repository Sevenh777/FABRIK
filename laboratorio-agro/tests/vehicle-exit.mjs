import test from 'node:test';
import assert from 'node:assert/strict';
import {findVehicleExit,vehicleCovers,VEHICLE_BODY} from '../vehicle-exit-001.js';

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
