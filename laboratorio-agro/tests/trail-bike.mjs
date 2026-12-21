import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {vehicleAxes} from '../vehicle-controls-001.js';
import {createTrailBikeDrive} from '../trail-bike-drive-001.js';
import {createTrailBike} from '../trail-bike-model-001.js';
import {findVehicleExit,vehicleCovers} from '../vehicle-exit-001.js';

test('trail bike turns right with right input, leans into the curve and brakes on release',()=>{
 const bike=createTrailBikeDrive({x:0,z:0,yaw:0},()=>true);
 const right=vehicleAxes(new Set(['up','right']));
 for(let i=0;i<90;i++)bike.update(1/60,right.throttle,right.turn);
 assert(bike.pose.x<0&&bike.pose.yaw<0&&bike.lean>0);
 assert(Math.abs(bike.lean)<.7);
 for(let i=0;i<75;i++)bike.update(1/60,0,0);
 assert.equal(bike.pose.speed,0);assert(Math.abs(bike.lean)<.001);
});
test('the trail bike controller stops at a solid boundary rather than skipping it',()=>{
 const bike=createTrailBikeDrive({x:0,z:0,yaw:0},(x,z)=>z<2);
 for(let i=0;i<200;i++)bike.update(1/59,1,0);
 assert(bike.pose.z>1.7&&bike.pose.z<2);assert.equal(bike.pose.speed,0);
});
test('bike model spins both wheels, steers the fork and keeps first-person hands visible',()=>{
 const scene=new T.Scene(),bike=createTrailBike(scene),pose={x:8,z:11,yaw:0,steer:.37};
 bike.setOccupied(true);bike.render(pose,2,-.29);
 assert(bike.front.rotation.x>0&&bike.rear.rotation.x>0);
 assert.equal(bike.bars.rotation.y,.37);assert.equal(bike.root.rotation.z,-.29);
 assert(bike.root.getObjectByName('Piloto da moto').visible);
 bike.setInterior(true);assert(!bike.root.getObjectByName('Piloto da moto').visible);
 assert(bike.root.getObjectByName('Luvas e braços').visible);
 const step=findVehicleExit('bike',pose,()=>true);
 assert(step&&!vehicleCovers('bike',pose,step.x,step.z,.18));
});

test('reference bodywork has curved red guards, an open spoked wheelbase and a white front plate',()=>{
 const bike=createTrailBike(new T.Scene()),root=bike.root;
 root.updateMatrixWorld(true);
 const box=name=>new T.Box3().setFromObject(root.getObjectByName(name));
 const front=box('Para-lama dianteiro curvo'),rear=box('Banco comprido e rabeta'),
  badge=box('Placa frontal e farol'),wheel=box('Roda dianteira');
 assert(front.min.y> .51&&front.max.z> .94);
 assert(rear.min.z<-.84&&rear.max.y> .88);
 assert(badge.min.y>.64&&badge.max.y>.89);
 assert(wheel.max.y<.63&&wheel.min.y>-.03);
 let triangles=0,draws=0;
 root.traverse(o=>{if(o.isMesh){draws++;triangles+=(o.geometry.index?.count??o.geometry.getAttribute('position').count)/3;}});
 assert(triangles<22000&&draws<96,{triangles,draws});
 assert(root.getObjectByName('Placas brancas e grafismos amarelos').children.length>=4);
});
