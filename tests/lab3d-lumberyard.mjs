// node tests/lab3d-lumberyard.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const load=name=>import('data:text/javascript;base64,'+readFileSync(new URL('../laboratorio-3d/'+name,import.meta.url)).toString('base64'));
const {createFabrik3DCore:start}=await load('fabrik-regiao-040.js');
const {createFabrik3DCore:legacy}=await load('fabrik-regiao-039.js');
const {trainingTasks}=await load('training-002.js');
const settings={size:192,empty:true};
const random=Math.random;
let seed=6;
Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
try{
 let core=legacy(settings);
 const initial=core.exportState(),index=core.lumberOrder().index;
 const restore=state=>start({...settings,state});
 const tick=n=>{assert(n>=0);while(n-->0)core.tick()};
 const order=()=>core.lumberOrder();
 const snapshot=()=>core.exportState();
 const region=core.regionAt(index).id;
 const {x,z}=core.coords(index);
 initial.cash=1000000;
 core=restore(initial);
 assert(order().locked);assert.equal(order().product,'plank');
 tick(1400);
 assert.equal(order().end,null);assert.equal(order().serial,1);
 assert(!core.refuseLumberOrder());assert(!core.acceptLumberOrder());
 assert(!core.canConnectInput(core.idx(x+2,z+4),3));
 assert(core.unlockRegion(region).ok);
 assert(!order().locked);
 const duration=order().end-core.getClock();
 assert(duration>=450&&duration<=1350);
 const original=order();
 core=restore(snapshot());assert.deepEqual(order(),original);
 tick(duration-1);assert(order().product);
 tick(1);assert(!order().product);
 const wait=()=>{
  const n=order().next-core.getClock();
  assert(n>=75&&n<=600);tick(n-1);assert(!order().product);tick(1);assert(order().product);
 };
 wait();assert.equal(order().product,'crate');
 assert(!core.acceptLumberOrder(original.serial));assert(!core.refuseLumberOrder(original.serial));
 assert(core.refuseLumberOrder(order().serial));assert(!order().product);
 wait();assert.equal(order().product,'plank');
 for(let dx=0;dx<5;dx++)for(let dir=0;dir<4;dir++)
  assert.equal(core.canConnectInput(core.idx(x+dx,z+4),dir),dir===3&&dx>0&&dx<4);
 assert(core.buy('belt',1));
 assert(core.build('belt',x+2,z+5,3).ok);
 const belt=core.idx(x+2,z+5);
 const send=k=>{
  assert(!core.grid[belt].item);
  core.grid[belt].item=k;core.tick();
  assert(!core.grid[belt].item,k);
 };
 core.grid[belt].item='iron';tick(1);assert.equal(core.grid[belt].item,'iron');core.grid[belt].item=null;
 assert.equal(order().buys.length,9);
 for(const k of order().buys){
  const before=core.getCash();
  send(k);assert.equal(core.getCash(),before);
  if(k==='wood')core=restore(snapshot());
  tick(1);assert.equal(core.marketSales()[k].auto,1);
  assert.equal(core.getCash(),before+core.marketSales()[k].revenue);
 }
 assert.equal(order().delivered,0);assert.equal(order().completed,0);
 assert(core.refuseLumberOrder());wait();
 assert.equal(order().product,'crate');
 const products=new Set();
 for(let n=0;n<20;n++){
  const o=order(),k=o.product;
  products.add(k);
  assert.equal(o.tier,Math.floor(o.rep/25));
  assert(o.quantity>=20+o.tier*20&&o.quantity<=100+o.tier*20&&o.quantity%5===0);
  assert.equal(o.reward,Math.ceil(core.I[k][2]*o.quantity*1.8));
  assert(core.acceptLumberOrder(o.serial));assert(!core.refuseLumberOrder(o.serial));
  assert.equal(order().end,null);
  if(!n){
   tick(1351);assert(order().accepted);
   send('wood');tick(1);assert.equal(core.marketSales().wood.auto,2);assert.equal(order().delivered,0);
  }
  const cash=core.getCash(),sales=core.marketSales()[k].auto;
  for(let i=1;i<o.quantity;i++)send(k);
  assert.equal(core.getCash(),cash);assert.equal(order().delivered,o.quantity-1);
  if(!n){assert.equal(trainingTasks.at(-1)[2](core),0);core=restore(snapshot());}
  send(k);assert.equal(core.getCash(),cash+o.reward);
  assert.equal(core.marketSales()[k].auto,sales+o.quantity);
  assert.equal(order().completed,n+1);assert.equal(order().rep,o.rep+o.gain);
  assert.equal(trainingTasks.at(-1)[2](core),1);
  if(!n){
   const completed=snapshot();
   core=restore(completed);send(k);tick(1);
   assert.equal(core.marketSales()[k].auto,sales+o.quantity+1);
   assert.equal(order().completed,1);
   core=restore(completed);assert.equal(core.getCash(),cash+o.reward);
  }
  wait();assert.notEqual(order().product,k);
 }
 assert.equal(products.size,8);assert.equal(order().rep,100);assert.equal(order().tier,4);
 for(const delivered of [0,7,20]){
  core=legacy({...settings,state:initial});
  assert(core.unlockRegion(region).ok);assert(core.acceptLumberOrder());
  const state=snapshot();state.grid[index].trainingPlanks=delivered;
  core=restore(state);assert.equal(core.getCash(),state.cash);
  assert.equal(order().completed,Number(delivered===20));
  if(delivered<20){
   assert(order().accepted);assert.equal(order().delivered,delivered);
   assert.equal(order().quantity,20);assert.equal(order().reward,108);
  }
  const migrated=snapshot();
  assert(!('trainingPlanks' in migrated.grid[index]));
  core=restore(migrated);assert.equal(core.getCash(),state.cash);
 }
 initial.grid[index].trainingPlanks=21;assert.throws(()=>restore(initial));
 assert.equal(start({...settings,sandbox:true}).lumberOrder(),null);
 assert.equal(start({...settings,decorativeCompanies:false}).lumberOrder(),null);
 console.log('Lumberyard OK · 9 market goods · 8 contract products · 20 orders · legacy saves');
}finally{Math.random=random;}
