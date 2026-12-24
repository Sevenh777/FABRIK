import assert from 'node:assert/strict';
import {createFabrik3DCore as create} from '../laboratorio-3d/fabrik-regiao-043.js';
import {createFabrik3DCore as old} from '../laboratorio-3d/fabrik-regiao-041.js';
import {motorcycle,workshopInputs} from '../laboratorio-3d/workshop-data-003.js';
const opts={size:192,empty:true};
const before=old(opts);
let x,z;
outer:for(z=66;z<117;z++)for(x=66;x<117;x++){
 const cells=Array.from({length:100},(_,i)=>before.idx(x-1+i%10,z-1+Math.floor(i/10)));
 if(cells.every(i=>!before.grid[i]&&!before.waterAt(i)&&before.land[i]==null))break outer;
}
assert(x<117&&z<117);
const state=before.exportState();
state.cash=100000;
const run=(c,n)=>{for(let j=0;j<n;j++)c.tick()};
const times={motoFrame:20,compactEngine:30,tire:8,wheel:10,suspension:12,gearbox:15,fuelTank:10,wiringKit:12,compactBattery:8};
for(const [key,seconds] of Object.entries(times)){
 for(const electric of [false,true]){
  const c=create({...opts,state}),type=electric?'electricassembler':'assembler';
  assert.equal(c.recipes[type].filter(k=>k===key).length,1);
  const [inputs,out]=c.R[key];assert.equal(out,1);
  for(const [k,n] of Object.entries(inputs))c.inv[k]=n*2;
  assert.equal(c.craftCatalog(key),false);c.inv[key]=1; // só na montadora
  assert(c.buyPrice(key)>Math.round(c.sellPrice(key)*1.6));
  const cost=Object.entries(inputs).reduce((t,[k,n])=>t+c.sellPrice(k)*n,0);
  assert(c.sellPrice(key)>cost);
  assert(c.sell(key,1));c.tick();assert(c.getCash()>state.cash);
  assert(c.buy(key,1));assert(c.getCash()<state.cash);
  function build(t,a,b){c.kit[t]=1;assert(c.build(t,a,b,0).ok)}
  build(type,x,z);build('belt',x+1,z);build('storage',x+2,z);
  assert(c.setRecipe(x,z,key));
  if(electric)build('solar',x,z+1);
  else{c.inv.coal=1;assert(c.feed(x,z,'coal',1))}
  for(const [k,n] of Object.entries(inputs))assert(c.feed(x,z,k,n));
  const ticks=Math.ceil(seconds*(electric?.75:1)/.4);
  run(c,ticks-1);assert(!c.grid[c.idx(x+1,z)].item);
  c.tick();assert.equal(c.grid[c.idx(x+1,z)].item,key);
  const loaded=create({...opts,state:c.exportState()});
  loaded.tick();assert.equal(loaded.storageInfo(x+2,z).stock[key],1);
 }
}
before.kit.workshop=1;assert(before.build('workshop',x,z,1).ok);
assert.equal(create({...opts,state:before.exportState()}).storageInfo(x,z).used,0);
assert.equal(motorcycle.enabled,true);assert.equal(motorcycle.seconds,60);
for(let dir=0;dir<4;dir++){
 const c=create({...opts,state});c.kit.workshop=1;assert(c.build('workshop',x,z,dir).ok);
 const [dx,dz]=[[1,0],[0,1],[-1,0],[0,-1]][dir];
 const ports=workshopInputs[dir].map(p=>{
  const i=c.idx(x+p.x,z+p.z);
  assert(c.canConnectInput(i,dir));c.kit.belt=1;
  const result=c.buildBeltPath([{x:x+p.x-dx,z:z+p.z-dz},{x:x+p.x,z:z+p.z}]);assert(result.ok);
  return c.grid[c.idx(x+p.x-dx,z+p.z-dz)];
 });
 let count=0;
 for(const i of c.groupCells([c.idx(x,z)]))for(let d=0;d<4;d++)if(c.canConnectInput(i,d))count++;
 assert.equal(count,2);
 for(const [k,n] of Object.entries(motorcycle.inputs)){
  ports[0].item=k;ports[1].item=k;c.tick();
  assert.equal(c.storageInfo(x,z).stock[k],2);
  assert.equal(c.transferStorage(x,z,k,2,true),2);
  assert.equal(c.transferStorage(x+3,z+3,k,n),n);
 }
 ports[0].item='coal';run(c,155);assert.equal(ports[0].item,'coal');
 assert.deepEqual(c.storageInfo(x,z).stock,motorcycle.inputs);
 assert(c.rotateAt(x,z).ok);assert(c.moveAt(c.idx(x,z),x,z,dir).ok);
 const loaded=create({...opts,state:c.exportState()});
 assert.deepEqual(loaded.storageInfo(x,z).stock,motorcycle.inputs);
 loaded.inv.tire=100;assert.equal(loaded.transferStorage(x,z,'tire',Infinity),89);
 loaded.inv.coal=1;assert.equal(loaded.transferStorage(x,z,'coal',1),0);
 assert(loaded.removeAt(x,z).ok);assert.equal(loaded.inv.tire,102);
}
console.log('PASS 18 production runs, catalog, trade, belts, storage, 4 port orientations, workshop supply and saves');
