import test from 'node:test';
import assert from 'node:assert/strict';
import {arrivalFrame,freshArrival,localPoint,worldPoint,houseBlocks,insideHouse,doorstep} from '../campaign-arrival-001.js';

test('arrival starts on the road and sheds the parts in order, after the player steps out',()=>{
 assert.equal(arrivalFrame(0).z,6);
 assert(arrivalFrame(0).x<arrivalFrame(4.2).x);
 assert.equal(arrivalFrame(4.2).x,arrivalFrame(10).x);
 assert.equal(arrivalFrame(4.2).z,arrivalFrame(10).z);
 assert(arrivalFrame(5.5).door>.8);
 assert.equal(arrivalFrame(6.6).step,1);assert.equal(arrivalFrame(6.6).bumper,0);
 assert(arrivalFrame(6.98).bumper>0);assert.equal(arrivalFrame(6.98).hood,0);
 assert(arrivalFrame(7.27).hood>0);assert.equal(arrivalFrame(7.27).cap,0);
 assert(arrivalFrame(7.8).cap>0);
 const end=arrivalFrame(10);
 assert.deepEqual([end.bumper,end.hood,end.cap,end.person,end.done],[1,1,1,false,true]);
});
test('door remains walkable and walls and wreck rotate their collision along with the model',()=>{
 for(const [c,s] of [[1,0],[0,1],[-1,0],[0,-1]]){
  const site={x:20,z:29,c,s},blocked=(x,z,v=false)=>{const q=localPoint(site,x,z);return houseBlocks(site,q.x,q.z,v);};
  assert(!blocked(doorstep.x,doorstep.z));assert(!blocked(.05,1.7));assert(blocked(.05,1.7,true));assert(blocked(1,1.7));assert(blocked(-2.7,2.65));
  const center=localPoint(site,.2,0);assert(insideHouse(site,center.x,center.z));assert(Math.abs(worldPoint(site,center.x,center.z).x-.2)<1e-9);
 }
});
test('only new games start the cutscene and existing arrival stages resume independently',()=>{
 assert.equal(freshArrival(null),'cinematic');
 assert.equal(freshArrival(null,true),null);
 assert.equal(freshArrival({campaign:{cash:100}}),null);
 for(const stage of ['cinematic','house','farm'])assert.equal(freshArrival({arrival:stage}),stage);
});
