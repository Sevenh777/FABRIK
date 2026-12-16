import assert from 'node:assert/strict';
import {createFabrik3DCore as create} from '../laboratorio-3d/fabrik-regiao-043.js';
import {createFabrik3DCore as old} from '../laboratorio-3d/fabrik-regiao-042.js';
import {motorcycle,workshopPoint} from '../laboratorio-3d/workshop-data-003.js';
const opts={size:192,empty:true};
const state=old(opts).exportState();
state.cash=100000;
const base=create({...opts,state});
assert.equal(base.inv.gasoline,0);
assert.equal(base.fleet.spawnTest(90,90,0),null);
let x,z;
outer:for(z=67;z<116;z++)for(x=67;x<116;x++){
 const cells=Array.from({length:144},(_,i)=>base.idx(x-2+i%12,z-2+Math.floor(i/12)));
 if(cells.every(i=>!base.grid[i]&&!base.waterAt(i)&&base.land[i]==null))break outer;
}
assert(x<116&&z<116);
function tick(c,n){while(n--)c.tick();}
const reload=c=>create({...opts,state:c.exportState()});
for(const [dir,[dx,dz]] of [[1,0],[0,1],[-1,0],[0,-1]].entries()){
 let c=create({...opts,state});
 const build=(type,x,z)=>{c.kit[type]=1;const r=c.build(type,x,z,dir);assert(r.ok,r.reason);return r.index;};
 const i=build('workshop',x,z);
 const start=()=>c.fleet.start(i,motorcycle.id);
 const parts=()=>{for(const [k,n] of Object.entries(motorcycle.inputs)){c.inv[k]=n;assert.equal(c.transferStorage(x,z,k,n),n);}};
 parts();c.tick();assert(!start());
 const tx=x+3.5+4.5*dx+.5*dz,tz=z+3.5+4.5*dz+.5*dx;
 build('solar',x-1,z-1);build('storage',tx,tz);
 c.tick();assert(start());assert(!start());assert.deepEqual(c.grid[i].stock,{});
 assert(!c.removeAt(x,z).ok);assert(!c.removeGroup([i]).ok);
 tick(c,60);c.setWorkshopLights(x,z,false);tick(c,20);
 c=reload(c);assert.equal(c.grid[i].assembly.remaining,90);
 c.setWorkshopLights(x,z,true);tick(c,89);assert.equal(c.grid[i].assembly.remaining,1);
 tick(c,5);assert.equal(c.grid[i].assembly.remaining,0);assert.equal(c.fleet.vehicles.length,0);
 c=reload(c);assert(c.removeAt(tx,tz).ok);tick(c,10);
 assert.equal(c.fleet.vehicles.length,1);assert(!c.grid[i].assembly);assert(!start());
 const v=c.fleet.vehicles[0],exit=workshopPoint({x,z,dir},'exit');
 assert.equal(v.x,exit.x);assert.equal(v.z,exit.z);
 assert(!c.fleet.refuel(v).ok);
 assert(c.buy('gasoline',1));assert(c.fleet.refuel(v).ok);assert.equal(c.inv.gasoline,0);
 parts();assert(start());tick(c,150);assert.equal(c.grid[i].assembly.remaining,0);
 assert(c.fleet.mount(v));assert(c.fleet.collision.beside(v));
 for(let n=0;n<15;n++){c.fleet.update({gas:1},.05);if(n%8===0)c.tick();}
 assert(v.distance>1.5&&v.fuel<1&&v.fuel>0);assert((v.x-exit.x)*dx+(v.z-exit.z)*dz>1.5);
 assert(Math.abs(v.distance-300*(1-v.fuel))<1e-8);
 assert(!c.fleet.refuel(v).ok);
 tick(c,5);assert.equal(c.fleet.vehicles.length,2);
 const d=reload(c);
 assert.deepEqual(d.fleet.snapshot(),c.fleet.snapshot());assert(!d.fleet.rider);
 assert.equal(d.fleet.vehicles[0].speed,0);assert(!d.grid[i].assembly);
 const bad=d.exportState();bad.vehicles.push(bad.vehicles[0]);
 assert.throws(()=>create({...opts,state:bad}));
}
const c=create({...opts,state,sandbox:true}),f=c.fleet;
const v=f.spawnTest(x+3,z+6,0);assert(v);assert.equal(v.fuel,8);
assert(!c.plan('storage',v.x,v.z).ok);
assert(!c.buildBeltPath([{x:v.x,z:v.z}]).ok);
assert(!c.buildPipePath([{x:v.x,z:v.z}]).ok);
assert(!c.planTunnel({x:v.x,z:v.z},{x:v.x+2,z:v.z}).ok);
const z0=v.z;
assert(f.mount(v));assert(!f.mount(v));
const drive=(input,n)=>{while(n--)f.update(input,.05)};
drive({gas:1},16);assert(v.speed>5.4);
drive({gas:1,turn:1},2);assert(v.yaw<0&&v.lean<0&&v.roll!==0);
drive({brake:1,stop:true},25);assert.equal(v.speed,0);assert(v.braking);
drive({brake:1},16);assert(v.speed<0);f.park();assert(!v.speed);
Object.assign(v,{x:x+3,z:z0,yaw:0,fuel:1});f.mount(v);
for(const obstacle of ['machine','water','resource','tree','bike']){
 const a=x+3,b=z0-3,k=c.idx(a,b);
 if(obstacle==='machine')assert(c.build('storage',a,b,0).ok);
 if(obstacle==='water')c.water[k]=1;
 if(obstacle==='resource')c.land[k]=0;
 if(obstacle==='tree')f.collision.setScenery((u,w,r)=>Math.hypot(u-a,w-b)<.2+r);
 if(obstacle==='bike')assert(f.spawnTest(a,b,0));
 drive({gas:1},40);assert(v.z>b+.55&&v.z<z0-1,obstacle);assert.equal(v.speed,0);
 const fuel=v.fuel;drive({gas:1},20);assert.equal(v.fuel,fuel);
 Object.assign(v,{z:z0});c.water[k]=0;c.land[k]=null;f.collision.setScenery(null);
 if(obstacle==='machine')assert(c.removeAt(a,b).ok);
}
v.fuel=.0004;drive({gas:1},12);assert.equal(v.fuel,0);assert.equal(v.speed,0);
assert(Math.abs(v.z-z0+.12)<1e-7);assert(f.refuel(v).ok);
assert(!f.collision.fits(v,-.45,5));assert(!f.collision.fits(v,c.W,5));
console.log('PASS vehicles: legacy save, 4 exits, 60 s, power loss, blocked queue, trade, tank, movement, parking, obstacles and persistence');

// Keep an independent industrial line working while advancing a ridden bike.
const factory=create({...opts,state,sandbox:true});
const rider=factory.fleet.spawnTest(x+3,z+5,0);
assert(factory.fleet.mount(rider));
assert(factory.build('electricassembler',x,z,0).ok);
assert(factory.build('solar',x,z+1,0).ok);
assert(factory.build('belt',x+1,z,0).ok);
assert(factory.build('storage',x+2,z,0).ok);
assert(factory.setRecipe(x,z,'tire'));assert(factory.feed(x,z,'rubber',3));
for(let i=0;i<24;i++){
 for(let j=0;j<8;j++)factory.fleet.update({gas:.3,turn:.95},.05);
 factory.tick();
}
assert(rider.distance>1);assert.equal(factory.storageInfo(x+2,z).stock.tire,1);
console.log('PASS powered assembler, belt and storage continue while riding');
