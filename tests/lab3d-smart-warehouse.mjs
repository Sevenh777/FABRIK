import assert from 'node:assert/strict';
import {createFabrik3DCore,smartLayout} from '../laboratorio-3d/fabrik-regiao-038.js';
import {createFabrik3DCore as legacy} from '../laboratorio-3d/fabrik-regiao-037.js';
let seed=27613;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const sw='smartwarehouse',dirs=[[1,0],[0,1],[-1,0],[0,-1]];
function world(dir=0,flip=false,sandbox=true,size=64){
 const c=createFabrik3DCore({empty:true,size,sandbox});let x,z;
 outer:for(let b=size===192?69:6;b<size-10;b++)outerX:for(let a=size===192?69:6;a<size-14;a++){
  if(!c.unlocked(c.idx(a,b)))continue;
  for(let t=b-4;t<b+8;t++)for(let r=a-4;r<a+13;r++){
   const i=c.idx(r,t);if(c.grid[i]||c.land[i]!=null||c.waterAt(i))continue outerX;
  }
  x=a;z=b;break outer;
 }
 assert.ok(x);const build=(type,x,z,d=0,flip=false)=>{
  if(!sandbox)c.kit[type]=1;
  const r=c.build(type,x,z,d,flip); assert.ok(r.ok,JSON.stringify({r,type,x,z,d}));return c.grid[r.index];
 };
 const m=build(sw,x,z,dir,flip),root=c.idx(x,z),layout=smartLayout(dir,flip);
 const loc=(q,n=0)=>[x+q.x+n*dirs[q.d][0],z+q.z+n*dirs[q.d][1]];
 const port=(q,n)=>build('belt',...loc(q,n),q.d);
 const set=(j,k='all',on=true)=>assert.ok(c.setSmartOutput(x,z,j,on,k));
 function power(){const g=build('generator',x+5,z+5);g.buf.coal=10;return g}
 return {c,m,x,z,root,loc,build,port,layout,set,power};
}
for(const opposite of [false,true])for(let d=0;d<4;d++){
 const {c,m,x,z,loc,port,layout,root,set,power}=world(d,opposite);
 assert.equal(c.groupCells([root]).length,16);assert.equal(c.selectArea(x+3,z+3,x+3,z+3)[0],root);
 assert.equal(c.plan('belt',x+3,z+3).ok,false);assert.equal(c.plan(sw,c.W-3,0).ok,false);
 assert.equal(c.storageInfo(x+2,z+3).capacity,5000);
 for(let u=0;u<4;u++)for(let v=0;v<4;v++)for(let j=0;j<4;j++){
  const i=c.idx(x+u,z+v),check=q=>q.x===u&&q.z===v&&q.d===j;
  assert.equal(c.canConnectInput(i,j),layout.inputs.some(check));
  assert.equal(c.canConnectOutput(i,j),layout.outputs.some(check));
 }
 const point=(q,n)=>{const [x,z]=loc(q,n);return {x,z}};
 for (const q of layout.inputs)assert.equal(c.previewBeltPath([point(q,-1),point(q,0)]).ok,true);
 for (const q of layout.outputs)assert.equal(c.previewBeltPath([point(q,0),point(q,1)]).ok,true);
 const ins=layout.inputs.map(q=>port(q,-1)),outs=layout.outputs.map(q=>port(q,1));
 const items=['steelsheet','gear','wire'];items.forEach((k,j)=>{ins[j].item=k;set(j,k)});
 c.tick();assert.equal(m.electricOn,false);assert.equal(c.getPowerStatus().demand,4);
 assert.deepEqual(ins.map(o=>o.item),items);assert.equal(c.storageInfo(x,z).used,0);
 c.inv.iron=5;assert.equal(c.transferStorage(x,z,'iron',2),0);
 power();c.tick();assert.equal(m.electricOn,true);assert.equal(c.getPowerStatus().supplied,4);
 assert.deepEqual(ins.map(o=>o.item),[null,null,null]);assert.deepEqual(outs.map(o=>o.item),[null,null,null]);
 assert.equal(c.storageInfo(x,z).used,3);c.tick();assert.deepEqual(outs.map(o=>o.item),items);
 assert.equal(c.storageInfo(x,z).used,0);
 for(const q of layout.outputs)assert.equal(c.getMoves().get(c.idx(...loc(q,1))).from,c.idx(...loc(q)));
 m.stock.steelsheet=3;m.stock.gear=3;m.stock.wire=3;outs[1].item=null;outs[2].item=null;set(2,'wire',false);
 c.tick();assert.equal(m.stock.steelsheet,3);assert.equal(m.stock.gear,2);assert.equal(m.stock.wire,3);
 assert.deepEqual(m.outputState,['blocked','sending','off']);assert.equal(outs[2].item,null);
 const save=c.exportState();const reload=createFabrik3DCore({size:64,state:save});
 assert.deepEqual(reload.grid[root].stock,m.stock);assert.deepEqual(reload.grid[root].outputs,m.outputs);
 assert.equal(reload.grid[root].flip,opposite);assert.equal(reload.grid[root].electricOn,false);
 reload.tick();assert.equal(reload.grid[root].electricOn,true);
 c.removeAt(x+5,z+5);outs[0].item=null;ins[0].item='coal';c.tick();
 assert.equal(outs[0].item,null);assert.equal(ins[0].item,'coal');assert.equal(c.collect(x+3,z+2).ok,false);
 assert.equal(c.transferStorage(x,z,'gear',Infinity,true),0);assert.equal(m.stock.gear,2);
 power();c.tick();assert.equal(outs[0].item,'steelsheet');assert.equal(ins[0].item,null);
}
console.log('PASS · 8 layouts, 16 cells, six port routes, animation origins, blackout, restart, independent lanes, save/load');
{
 const {c,x,z,m,root,layout,port,set,power}=world();power();c.tick();
 c.inv.coal=6000;assert.equal(c.transferStorage(x,z,'coal',Infinity),5000);assert.equal(c.transferStorage(x,z,'coal',1),0);
 const input=port(layout.inputs[0],-1);input.item='coal';c.tick();assert.equal(input.item,'coal');
 assert.equal(c.transferStorage(x,z,'coal',Infinity,true),5000);c.setStorageFilter(x,z,'wood');c.tick();assert.equal(input.item,'coal');
 const outs=layout.outputs.map(q=>port(q,1));for(let j=0;j<3;j++)set(j,'gear');
 for(let j=0;j<6;j++){m.stock.gear=1;c.tick();assert.equal(outs[j%3].item,'gear');outs[j%3].item=null;}
 set(0,'all');set(1,'gear');set(2,'wood');m.stock.gear=1;m.stock.iron=1;c.tick();
 assert.deepEqual(outs.map(o=>o.item),['iron','gear',null]);
 assert.equal(c.setSmartOutput(x,z,3,true,'gear'),false);assert.equal(c.setSmartOutput(x,z,0,true,'?'),false);assert.equal(c.setStorageExport(x,z,true),false);
 const save=c.exportState();for(const mutate of [m=>m.outputs.length=2,m=>m.outputs[2].filter='bad',m=>m.stock.iron=5001,m=>m.flip=null,m=>m.nextOutput=4]){
  const corrupt=structuredClone(save);mutate(corrupt.grid[root]);assert.throws(()=>createFabrik3DCore({size:64,state:corrupt}));
 }
}
console.log('PASS · capacity, filter, round-robin, wildcard priority, invalid save rejection');
{
 const {c,x,z,m,root,layout,port,set,power}=world(0,false,false,192);
 const g=power();c.tick();m.stock.iron=25;set(0,'iron');
 assert.equal(c.flipAt(x,z).ok,true);assert.equal(c.rotateAt(x,z).ok,true);
 const copy=c.copyGroup([root],8,0);assert.ok(copy.ok===false);c.kit[sw]=1;
 const r=c.copyGroup([root],8,0);assert.ok(r.ok);const clone=c.grid[r.indices[0]];
 assert.notEqual(m.outputs,clone.outputs);assert.deepEqual(m.outputs,clone.outputs);assert.deepEqual(clone.stock,{});
 assert.ok(c.moveGroup([root],0,1).ok);assert.ok(c.moveAt(c.idx(x,z+1),x,z).ok);
 assert.equal(c.grid[root].stock.iron,25);assert.equal(c.grid[root].flip,true);
 const s=c.exportState();const next=createFabrik3DCore({size:192,state:s});assert.equal(next.grid[root].stock.iron,25);
 assert.equal(next.removeAt(x+1,z+1).ok,true);assert.equal(next.inv.iron,25);assert.equal(next.kit[sw],1);
 for(let u=0;u<4;u++)for(let v=0;v<4;v++)assert.equal(next.grid[next.idx(x+u,z+v)],null);
 const old=legacy({empty:true,size:192}).exportState();const migrated=createFabrik3DCore({empty:true,size:192,state:old});
 assert.equal(migrated.kit[sw],0);assert.equal(migrated.N.warehouse,'Armazém Industrial');
 for(const [k,n] of Object.entries(migrated.C[sw]))migrated.inv[k]=n;
 assert.equal(migrated.craftCatalog(sw),true);assert.equal(migrated.kit[sw],1);
}
console.log('PASS · group copy/rotation/move, kit and stock recovery, legacy regional save and recipe');
{
 const {c,m,x,z,layout,loc,build,set,power}=world();
 const g=power(),q=layout.outputs[0],target=build('storage',...loc(q,2),q.d);
 const arm=build('inserter',...loc(q,1),q.d);build('pole',x+5,z+3);const battery=build('battery',x+6,z+2);
 battery.charge=10;m.stock.gear=3;m.stock.coal=5;set(0,'gear');c.tick();
 assert.equal(target.stock.gear,1);assert.equal(target.stock.coal,undefined);assert.equal(m.stock.gear,2);
 set(0,'all',false);c.tick();assert.equal(target.stock.gear,1);set(0,'gear');
 g.buf.coal=0;g.heat=0;battery.charge=1;c.tick();assert.equal(m.electricOn,false);assert.equal(target.stock.gear,1);
}
console.log('PASS · powered arm respects ports, filter, disabled lane and insufficient grid supply');
