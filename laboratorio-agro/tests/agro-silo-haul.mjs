import assert from 'node:assert/strict';
import test from 'node:test';
import {createCompactHaul} from '../compact-tractor-001.js';
import {createAgroLogistics} from '../agro-logistics-001.js';
const world=()=>({W:30,H:30,idx:(x,z)=>x>=0&&z>=0&&x<30&&z<30?z*30+x:-1,coords:i=>({x:i%30,z:Math.floor(i/30)}),agroSolids:new Set()});
test('loaded trailer unloads into silo only at physical receiving point, capacity failure retains entire load',()=>{
 const w=world(),network=createAgroLogistics(w),haul=createCompactHaul(w,{version:1,pose:{x:10,z:10,yaw:0},trailer:{x:10,z:8.19,yaw:0},attached:true,cargo:12});
 const silo={x:12,z:8},index=w.idx(silo.x,silo.z);assert(network.build('silo',[silo],0).ok);assert(network.setStorageExport(index,'all',false));
 const receive={receiveWheatAtMill:n=>network.store(index,'wheat',n,(_,q)=>q===n)===n};
 assert(!haul.deposit(receive,{x:25,z:25}).ok);assert.equal(haul.cargo,12);
 assert.equal(network.store(index,'wheat',505,()=>true),505);
 assert(!haul.deposit(receive,silo).ok);assert.equal(haul.cargo,12);assert.equal(network.storageInfo(index).total,505);
 assert.equal(network.withdraw(index,'wheat',20,()=>true),20);
 assert(haul.deposit(receive,silo).ok);assert.equal(haul.cargo,0);assert.equal(network.storageInfo(index).total,497);
});
