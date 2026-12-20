import test from 'node:test';
import assert from 'node:assert/strict';
import {createCampaign,handJob,campaignSites,FIRST_TRACTOR_PRICE} from '../campaign-001.js';
import {createAgriculture} from '../agriculture-001.js';

test('manual harvest puts wheat in bags, never the combine tank; flour and money are conserved',()=>{
 let time=0;
 const w={W:10,H:10,idx:(x,z)=>z*10+x,unlocked:()=>true,grid:[],land:[],waterAt:()=>false,getClock:()=>time};
 const f=createAgriculture(w);
 const game=createCampaign();
 const {plot:{id}}=f.add({x:2,z:2,width:4,depth:6});
 for(let n=0;n<2;n++){
  for(const task of ['plow','seed','harvest']){
   if(task==='harvest'){assert.equal(handJob(f,f.get(id)),null);time+=150;}
   assert.equal(handJob(f,f.get(id)),task);
   for(let z=2;z<8;z++)for(let x=2;x<6;x++)assert.equal(f.work(id,task,x,z,0,1,{hand:true}).changed,1);
  }
  assert.equal(f.get(id).tank,0);
  for(let i=0;i<4;i++)assert.equal(game.grind(f),6);
  assert.equal(game.grind(f),0);assert.equal(game.sell(),192);assert.equal(game.sell(),0);
 }
 assert.equal(game.state().cash,384);
 assert.equal(game.buy(()=>false),false);
 assert.equal(game.state().cash,384);
 assert.equal(game.buy(()=>true),true);
 assert.equal(game.buy(()=>true),false);
 assert.equal(game.state().cash,384-FIRST_TRACTOR_PRICE);
 assert.deepEqual(createCampaign(game.state()).state(),game.state());
});
test('campaign counters choose reachable spots off the field',()=>{
 const p={x:10,z:6,width:4,depth:6};
 const out=campaignSites({x:10,z:14},p,x=>x>=4&&x<=30&&x!==18,(x,z)=>!(x>=10&&x<14&&z>=6&&z<12));
 assert(out?.mill.x<18&&out?.shop.x<18);
 assert(Math.hypot(out.shop.x-out.mill.x,out.shop.z-out.mill.z)>7);
});
