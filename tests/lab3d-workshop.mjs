// node tests/lab3d-workshop.mjs
import assert from 'node:assert/strict';
import {createFabrik3DCore as create} from '../laboratorio-3d/fabrik-regiao-041.js';
import {createFabrik3DCore as previous} from '../laboratorio-3d/fabrik-regiao-040.js';
import {workshopBlocked,workshopCatalog,workshopPoint} from '../laboratorio-3d/workshop-data-001.js';

const opts={size:192,empty:true};
let seed=427;
const random=Math.random;
Math.random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
let state;
try{state=previous(opts).exportState();}finally{Math.random=random;}
const c=create({...opts,state});
assert.equal(c.kit.workshop,0);
assert(Number.isFinite(c.buyPrice('workshop'))&&c.buyPrice('workshop')>0);
assert.deepEqual(workshopCatalog,[{id:'motorcycles',name:'Motocicletas',models:[]}]);
const sandbox=create({...opts,state,sandbox:true});
function lot(core){
 for(let z=66;z<117;z++)for(let x=66;x<109;x++)
  if(core.plan('workshop',x,z).ok&&core.plan('workshop',x+9,z).ok&&core.plan('solar',x+8,z+7).ok)return {x,z};
 throw Error('No lot');
}
const p=lot(sandbox),{x,z}=p;
assert.equal(c.plan('workshop',x,z).ok,false);
assert.equal(sandbox.plan('workshop',190,190).ok,false);
assert.match(c.plan('workshop',3,3).reason,/bloqueada/);
assert(sandbox.build('workshop',x,z,1).ok);
const root=c.idx(x,z);
assert(sandbox.copyGroup([root],9,0).ok);
assert.equal(sandbox.inspectAt(x+16,z+7).type,'workshop');
assert(sandbox.removeGroup([root]).ok);
assert(sandbox.moveGroup([sandbox.idx(x+9,z)],-9,0).ok);
assert.equal(sandbox.groupCells([root]).length,64);
for(const [k,n] of Object.entries(c.C.workshop))c.inv[k]=n;
assert(c.build('workshop',x,z,0).ok);
for(const k of Object.keys(c.C.workshop))assert.equal(c.inv[k],0);
const at=()=>c.inspectAt(x+7,z+7);
assert.deepEqual(c.selectArea(x+3,z+4,x+6,z+7),[root]);
assert.equal(c.groupCells([root]).length,64);
for(const i of c.groupCells([root])){
 const q=c.coords(i);
 assert.equal(c.inspectAt(q.x,q.z).index,root);
 assert(!sandbox.plan('belt',q.x,q.z).ok);
 for(let d=0;d<4;d++)assert(!c.canConnectInput(i,d)&&!c.canConnectOutput(i,d));
}
for(let dir=0;dir<4;dir++){
 assert.equal(at().dir,dir);
 const [dx,dz]=[[1,0],[0,1],[-1,0],[0,-1]][dir];
 const blocked=(u,v)=>workshopBlocked(p,dir,x+3.5+u*dz+v*dx,z+3.5-u*dx+v*dz,.165);
 for(let i=-25;i<=44;i++)assert(!blocked(0,i/10));
 for(const u of [-1,1]){
  assert(blocked(u*3.82,0)&&blocked(u*2.15,2.2)&&blocked(u*3.2,-2));
  assert(!blocked(u*2.2,3));
 }
 assert(blocked(0,-3.24));
 for(const key of ['exit','assembly','storage']){
  const q=workshopPoint({...p,dir},key);
  assert(!workshopBlocked(p,dir,q.x,q.z,.165));
  if(key==='exit')assert.deepEqual(q,{x:x+3.5+3.25*dx,z:z+3.5+3.25*dz});
 }
 assert(c.rotateAt(x+4,z+3).ok);
}
c.tick();assert.equal(at().status,'Sem conexão');
c.kit.solar=1;assert(c.build('solar',x+8,z+7).ok);
c.tick();assert(at().electricOn);assert.equal(c.getPowerStatus().supplied,1);
assert(c.setWorkshopLights(x+5,z+2,false));
assert(c.rotateAt(x,z).ok);
c.tick();assert.equal(c.getPowerStatus().demand,0);
const saved=JSON.parse(JSON.stringify(c.exportState()));
const restored=create({...opts,state:saved});
const m=restored.inspectAt(x+5,z+2);
assert.equal(m.dir,1);assert.equal(m.lights,false);assert.equal(m.status,'Desligada');
assert(restored.setWorkshopLights(x,z,true));
restored.tick();assert(restored.grid[root].electricOn);
assert(restored.moveAt(root,x+9,z,2).ok);
assert(!restored.grid[root]);assert(!restored.inspectAt(x+9,z).electricOn);
assert(restored.removeAt(x+16,z+7).ok);assert.equal(restored.kit.workshop,1);
assert(restored.build('workshop',x,z,3).ok);
saved.grid[root].lights=1;assert.throws(()=>create({...opts,state:saved}));
saved.grid[root].lights=false;saved.grid[root+2]=null;assert.throws(()=>create({...opts,state:saved}));
console.log('Workshop passed: 4 orientations, 64 cells, access, power, build/move/copy, previous and current saves.');
