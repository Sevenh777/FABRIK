// Run with node tests/lab3d-training.mjs. No browser, network or inventory injection.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const moduleFromFile=name=>import('data:text/javascript;base64,'+readFileSync(new URL('../laboratorio-3d/'+name,import.meta.url)).toString('base64'));
const {createFabrik3DCore}=await moduleFromFile('fabrik-regiao-040.js');
const {trainingTasks,trainingTarget}=await moduleFromFile('training-002.js');
const options={size:192,empty:true};
const oldRandom=Math.random;
let seed=6,core;
try{
 Math.random=()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
 core=createFabrik3DCore(options);
}finally{Math.random=oldRandom;}
const tick=n=>{while(n--)core.tick();};
const collect=(k,n)=>{
 const {x,z}=trainingTarget(core,k);
 while(n--)assert(core.collect(x,z).ok);
};
const build=(...args)=>{const r=core.build(...args);assert(r.ok,r.reason)};
const belt=(...cells)=>{
 const r=core.buildBeltPath(cells.map(([x,z])=>({x,z})));
 assert(r.ok,r.reason);
};
let step=0;
const pass=()=>{
 const [name,,read,goal=1]=trainingTasks[step];
 assert(read(core,true,true)>=goal,name);
 step++;
};
assert.equal(trainingTasks.length,20);
assert(!trainingTasks[0][2](core,false,false));pass();
assert(!trainingTasks[1][2](core,true,false));pass();
for(const [k,n] of [['wood',10],['stone',10],['iron',25],['coal',20]]){collect(k,n);pass();}
build('furnace',93,104,1);pass();
assert(core.feed(93,104,'iron',10));pass();
assert(core.feed(93,104,'coal',3));pass();
tick(36);pass();assert(core.collect(93,104).ok);pass();
assert(core.sell('plate',1));assert.equal(trainingTasks[step][2](core),5);tick(1);pass();
tick(24);assert(core.collect(93,104).ok);
assert(core.craftCatalog('gear'));pass();
collect('stone',4);pass();
build('mine',95,104,2);pass();
assert(core.feed(95,104,'coal',4));pass();
belt([95,104],[94,104],[93,104]);tick(7);pass();
tick(6);pass();
assert(core.collect(93,104).ok);
assert(core.feed(93,104,'coal',3));
belt([93,104],[93,105],[93,106],[93,107],[92,107]);tick(36);pass();
const ship=core.grid.findIndex((m,i)=>m?.type==="shiplarge"&&core.unlocked(i));
assert(core.setSalesPaused(true,ship));tick(2);
const yard=core.lumberOrder(),region=core.regionAt(yard.index),{x,z}=core.coords(yard.index);
assert(!core.acceptLumberOrder());
collect('stone',2600);assert(core.sell('stone',2600));tick(1);
assert(core.unlockRegion(region.id).ok);
assert(core.acceptLumberOrder());assert(!core.acceptLumberOrder());
assert(!core.canConnectInput(core.idx(x+2,z+4),1));
assert(core.buy('saw',1));assert(core.buy('belt',1));
build('saw',x+2,z+6,3);
belt([x+2,z+6],[x+2,z+5],[x+2,z+4]);
collect('wood',10);collect('coal',5);
assert(core.feed(x+2,z+6,'wood',10));assert(core.feed(x+2,z+6,'coal',5));
tick(21);
const partial=core.lumberOrder().delivered;
assert(partial>0&&partial<20);
const state=core.exportState();
core=createFabrik3DCore({...options,state});
assert.equal(core.lumberOrder().delivered,partial);
const before=core.getCash();
tick(50);
assert.equal(yard.quantity,30); // Seeded offer, not the old fixed lot of 20.
assert.equal(core.lumberOrder().delivered,20);
assert.equal(trainingTasks[step][2](core),0);
assert.equal(core.getCash(),before);
collect('wood',5);
assert(core.feed(x+2,z+6,'wood',5));tick(40);pass();
assert.equal(step,20);
assert.equal(core.lumberOrder().completed,1);
assert.equal(core.getCash()-before,yard.reward);
assert(!core.acceptLumberOrder());
assert(core.canConnectInput(core.idx(x+2,z+4),3));
assert.equal(createFabrik3DCore({...options,state:core.exportState()}).lumberOrder().completed,1);
state.grid[yard.index].company.active.delivered=yard.quantity;
assert.throws(()=>createFabrik3DCore({...options,state}));
console.log('20/20 steps passed. First order resumed at '+partial+'/'+yard.quantity+'. Reward paid once.');
