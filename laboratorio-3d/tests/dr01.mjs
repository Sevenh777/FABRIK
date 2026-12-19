import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore as make} from '../fabrik-regiao-043.js';
import {createItemCatalog} from '../industrial-items-024.js';
import {componentRecipes,dr01,workshopInputs,workshopOutput,motorcycle} from '../workshop-data-003.js';
const expected={
 dronePropeller:[8,{plastic:2}],
 droneMotor:[15,{coil:2,bearing:1,bar:1}],
 droneFrame:[15,{steelpipe:2,steelsheet:2}],
 circuitBoard:[12,{plastic:2,wire:2}],
 controlModule:[20,{circuitBoard:2,wire:2}],
 cameraModule:[15,{circuitBoard:1,glass:1,plastic:1}]
};
let seed=3200;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
const tick=(c,n)=>{for(let i=0;i<n;i++)c.tick();};
const model=(c,x,z)=>c.grid[c.idx(x,z)];
function put(c,t,x,z,d=0){c.kit[t]=1;const r=c.build(t,x,z,d);assert(r.ok,JSON.stringify({t,x,z,r}));return c.grid[r.index];}
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
function lot(dir=1){
 const options={empty:true,size:192},a=make(options),save=a.exportState();
 save.regions[8]=true;
 let x,z;
 find:for(let b=135;b<175;b++) each:for(let a0=135;a0<175;a0++){
  for(let j=-4;j<13;j++)for(let i=-4;i<13;i++){
   const k=a.idx(a0+i,b+j);
   if(a.land[k]!=null||a.grid[k]||a.waterAt(k))continue each;
  }
  x=a0;z=b;break find;
 }
 assert(x!==undefined);save.cash=20000;
 const c=make({...options,state:save});
 const w=put(c,'workshop',x,z,dir),i=c.idx(x,z);
 for(const [u,v] of [[-1,-1],[-2,-1],[0,-2]]){
  const g=put(c,'generator',x+u,z+v);g.buf.coal=20;
 }
 return {c,x,z,w,i,options};
}
function inspectorFixture() {
 const o=lot(),{c,w}=o;
 for(const [k,n] of Object.entries(dr01.inputs))w.stock[k]=n;
 tick(c,1);
 return {x:o.x,z:o.z,core:c.exportState()};
}
export {inspectorFixture};

test('seis receitas na montadora: ingredientes e tempos; nada produzido antes da hora',()=>{
 const {c,x,z}=lot();
 const a=put(c,'assembler',x+10,z+2,0);
 put(c,'crusher',x+4,z+6);
 put(c,'belt',x+5,z+6);
 put(c,'furnace',x+6,z+6);
 assert(c.setRecipe(x+4,z+6,'sand'));assert(c.setRecipe(x+6,z+6,'glass'));
 c.inv.stone=1;c.inv.coal=2;
 assert(c.feed(x+4,z+6,'stone',1));assert(c.feed(x+4,z+6,'coal',1));assert(c.feed(x+6,z+6,'coal',1));
 tick(c,24);
 assert(c.collect(x+6,z+6).ok);assert.equal(c.inv.glass,1);
 for(const [k,[seconds,needs]] of Object.entries(expected)){
  assert(c.recipes.assembler.includes(k));assert(c.recipes.electricassembler.includes(k));
  assert.deepEqual(c.R[k],[needs,1]);assert.equal(c.componentTimes[k],seconds);
  assert(c.setRecipe(x+10,z+2,k));c.inv.coal=8;
  assert(c.feed(x+10,z+2,'coal',4));
  for(const [f,n] of Object.entries(needs)){
   if(f==='glass'){assert.equal(c.inv.glass,1);assert(!c.craftCatalog('glass'));}
   else c.inv[f]=(c.inv[f]||0)+n;
   assert(c.feed(x+10,z+2,f,n));
  }
  const duration=Math.ceil(seconds/.4);
  tick(c,duration-1);assert.equal(a.out[k]||0,0,k);
  tick(c,1);assert.equal(a.out[k],1,k);
  for(const f of Object.keys(needs))assert.equal(a.buf[f],0);
 }
 assert.equal(c.craftCatalog('dr01'),false);assert.equal(c.fleet.types.dr01,undefined);
});
test('peças entram por esteira; montagem remota de 60 s, reabertura e saída comercial',()=>{
 const {c,x,z,w,i,options}=lot();
 const q=workshopInputs[1][0],belt=put(c,'belt',x+q.x,z-1,1);
 const p=workshopOutput[1],front=put(c,'belt',x+p.x,z+8,1);
 put(c,'belt',x+p.x,z+9,1);
 const d=put(c,'storage',x+p.x,z+10,1);
 assert(!c.canConnectOutput(c.idx(x+p.x,z+7),1));
 assert(c.setStorageExport(x,z,true));
 assert(c.canConnectOutput(c.idx(x+p.x,z+7),1));
 assert(!c.canConnectOutput(c.idx(x+p.x+1,z+7),1));
 assert(!c.canConnectInput(c.idx(x+q.x,z),1,'glass'));
 for(const [k,n] of Object.entries(dr01.inputs)){
  for(let u=0;u<n;u++){belt.item=k;tick(c,1);assert.equal(belt.item,null);}
 }
 assert.equal(c.fleet.availability(i,'dr01'),'');
 assert(c.fleet.start(i,'dr01'));assert.equal(w.assembly.remaining,150);
 assert(!c.fleet.start(i,'trail'));assert(!c.removeAt(x,z).ok);
 assert.deepEqual(w.stock,{});
 tick(c,73);
 c.setWorkshopLights(x,z,false);tick(c,4);assert.equal(w.assembly.remaining,77);
 const resumed=make({...options,state:c.exportState()}),m=model(resumed,x,z);
 resumed.setWorkshopLights(x,z,true);
 tick(resumed,76);assert.equal(m.assembly.remaining,1);assert.equal(resumed.exportState().produced.dr01,undefined);
 tick(resumed,1);assert.equal(m.assembly,undefined);assert.equal(resumed.exportState().produced.dr01,1);
 const re=make({...options,state:resumed.exportState()});
 tick(re,5);
 const out=model(re,x+p.x,z+10);
 assert.deepEqual(out.stock,{dr01:1});assert.equal(re.fleet.vehicles.length,0);
 assert.equal(re.transferStorage(x+p.x,z+10,'dr01',1,true),1);
 const cash=re.getCash();assert(re.sell('dr01',1));tick(re,45);
 assert.equal(re.marketSales().dr01.quantity,1);assert(re.getCash()>cash);
 assert.equal(front.item,null);assert.deepEqual(d.stock,{});
});
test('sem saída, DR-01 aguarda estoque, pode ser recolhido ou retirado por braço',()=>{
 for(const dir of [0,1,2,3]){
  const {c,x,z,w,i}=lot(dir);
  for(const [k,n] of Object.entries(dr01.inputs))w.stock[k]=n;
  tick(c,1);assert(c.fleet.start(i,'dr01'));
  w.stock.dronePropeller=100;
  tick(c,150);assert.equal(w.assembly.remaining,0);assert.equal(w.status,'Estoque cheio');
  assert.equal(c.transferStorage(x,z,'dronePropeller',1,true),1);
  tick(c,1);assert.equal(w.stock.dr01,1);assert.equal(w.assembly,undefined);
  const p=workshopOutput[dir],[dx,dz]=dirs[dir],u=x+p.x,v=z+p.z;
  put(c,'inserter',u+dx,v+dz,dir);
  const g=put(c,'generator',u+dx-dz,v+dz+dx);g.buf.coal=5;
  const store=put(c,'storage',u+2*dx,v+2*dz,dir);
  tick(c,6);
  assert.equal(store.stock.dr01,1);
  assert.equal(w.stock.dronePropeller,99);assert.equal(c.fleet.vehicles.length,0);
 }
});
test('saves antigos da oficina e da moto mantêm dados; estoque do DR-01 é recuperável',()=>{
 const {c,x,z,w,options}=lot(),s=c.exportState();
 for(const k of ['glass','dr01',...Object.keys(expected)])delete s.inv[k];
 const m=s.grid[c.idx(x,z)];m.stock={motoFrame:1};m.assembly={type:'trail',remaining:3};
 const old=make({...options,state:s});const a=model(old,x,z);
 assert.deepEqual(a.stock,{motoFrame:1});assert.deepEqual(a.assembly,{type:'trail',remaining:3});
 tick(old,3);assert.equal(old.fleet.vehicles.length,1);assert.equal(old.fleet.vehicles[0].type,motorcycle.id);
 w.stock.dr01=1;
 const reopened=make({...options,state:c.exportState()});
 assert.equal(reopened.transferStorage(x,z,'dr01',1,true),1);
 assert.equal(reopened.inv.dr01,1);assert.equal(reopened.fleet.vehicles.length,0);
});
test('sete modelos industriais e vidro têm geometrias válidas e compactas',()=>{
 const c=make(),model=createItemCatalog(c.I);
 for(const key of [...Object.keys(expected),'dr01','glass'])for(const lod of [1,2]){
  const g=model.get(key,lod);
  assert(g.attributes.position.count>0);assert(g.attributes.color.array.every(Number.isFinite));
  g.computeBoundingBox();const b=g.boundingBox;
  assert(b.max.x-b.min.x<.55&&b.max.z-b.min.z<.55,key);
 }
});
