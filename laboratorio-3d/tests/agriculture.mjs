import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {createAgriculture,plotRect,harvestTankCapacity} from '../agriculture-001.js';
import {createAgricultureVisual} from '../agriculture-visual-001.js';
import {createFarmDrive,chooseFarmDock,atFarmDock} from '../agriculture-drive-001.js';
import {createFarmVehicle} from '../agriculture-vehicle-001.js';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';

function world(w=192,h=192){
 const grid=Array(w*h).fill(null),land=Array(w*h).fill(null),wet=new Set(),locked=new Set(),vehicles=new Set();
 const mask=new Uint8Array(w*h),buildings=new Uint8Array(w*h);
 return {W:w,H:h,idx:(x,z)=>x<0||z<0||x>=w||z>=h?-1:x+z*w,grid,land,wet,locked,vehicles,waterAt:i=>wet.has(i),unlocked:i=>!locked.has(i),
  fleet:{collision:{occupied:i=>vehicles.has(i)}},publicRoads:{mask,buildings,timber:{clear:new Set()}}};
}
test('agricultura: 8×8, 16×16 e 32×32, orientação, persistência e IDs sem reutilização',()=>{
 const w=world(),a=createAgriculture(w);
 for(const [k,n] of [8,16,32].entries()){
  const x=k*42,r=plotRect({x:x+n-1,z:n-1},{x,z:0}),axis=k===1?'x':'z';
  const p=a.add(r,axis).plot;
  assert.equal(p.area,n*n);assert.equal(p.state,'prepared');assert.equal(p.axis,axis);
  assert.equal(a.at(x+n-1,n-1),p);assert.equal(a.at(x+n,n),null);assert(!a.add(r).ok);
 }
 const payload=JSON.parse(JSON.stringify(a.snapshot())),b=createAgriculture(w);b.load(payload);
 assert.deepEqual(b.snapshot(),payload);
 b.remove(2);assert.equal(b.at(42,0),null);
 const p=b.add({x:42,z:0,width:16,depth:16}).plot;assert.equal(p.id,4);
 const old=createAgriculture(w);old.load(undefined);assert.equal(old.list().length,0);
 const extended=createAgriculture(world(384,384));extended.load(payload);
 assert.deepEqual(extended.snapshot(),payload);
});
test('demarcação rejeita estrutura, margem, estrada, jazida, empresa, região bloqueada, veículo e campos malformados',()=>{
 const w=world(),a=createAgriculture(w,{protectedCell:i=>i===8});const r=i=>({x:i,z:0,width:1,depth:1});
 w.grid[1]={type:'part'};w.wet.add(2);w.publicRoads.mask[3]=1;w.land[4]=0;
 w.publicRoads.buildings[5]=1;w.locked.add(6);w.vehicles.add(7);w.publicRoads.timber.clear.add(9);
 for(let i=1;i<=9;i++)assert(!a.add(r(i)).ok,'blocked '+i);
 assert(!a.add(r(-1)).ok);assert(!a.add(r(200)).ok);assert(!a.add(r(.3)).ok);assert(!a.add({...r(10),width:2**32}).ok);
 const good=a.add(r(10)).plot,clash={...good,id:2};
 const copy=createAgriculture(w);
 assert.throws(()=>copy.load({version:1,nextId:3,plots:[good,clash]}));assert.equal(copy.list().length,0);assert.equal(copy.at(10,0),null);
 w.vehicles.add(10);copy.load(a.snapshot());assert.equal(copy.at(10,0).id,1); // parked after creation
});
test('núcleo: reserva não altera grid, estado industrial, inventário ou montagem fora da área',()=>{
 let a;
 const core=createFabrik3DCore({size:192,sandbox:true,agricultureReserved:i=>a?.contains(i)});
 a=createAgriculture(core);
 let p;
 for(let z=70;z<121&&!p;z++)for(let x=70;x<121&&!p;x++)if(a.check({x,z,width:8,depth:8}).ok)p={x,z,width:8,depth:8};
 assert(p);
 const before=core.exportState();
 const result=a.add(p);assert(result.ok);assert.deepEqual(core.exportState(),before);
 assert(!core.build('belt',p.x,p.z).ok);
 assert(!core.previewPipePath([{x:p.x,z:p.z},{x:p.x+1,z:p.z}]).ok);
 assert(!core.planTunnel({x:p.x,z:p.z},{x:p.x+2,z:p.z}).ok);
 a.remove(result.plot.id);assert(core.build('belt',p.x,p.z).ok);
});
test('uma malha de dois triângulos por terreno, textura comum e descarte localizado',()=>{
 const scene=new T.Scene(),v=createAgricultureVisual(scene),a=createAgriculture(world());
 const plots=[8,16,32].map((n,i)=>a.add({x:40*i,z:0,width:n,depth:n},i%2?'x':'z').plot);
 v.sync(plots);assert.equal(v.root.children.length,3);
 for(const m of v.root.children){assert.equal(m.geometry.index.count/3,2);assert.equal(m.position.y,.026);assert.equal(m.material,v.root.children[0].material);}
 const [first,second,third]=v.root.children;let freed=0;second.geometry.addEventListener('dispose',()=>freed++);
 v.sync([plots[0],plots[2]]);assert.equal(freed,1);assert.deepEqual(v.root.children,[first,third]);v.dispose();assert.equal(scene.children.length,0);
});


function workAll(a,p,tool){
 const travel=tool==='harvest'?.62:-.48;
 let count=0;
 for(let x=p.x;x<p.x+p.width;x++)for(let z=p.z;z<p.z+p.depth;z++)
  count+=a.work(p.id,tool,x,z-travel,0,1).changed??0;
 return count;
}
test('máquinas: arado e semeadura por faixa; colheita parcial, estoque e persistência',()=>{
 const w=world();let t=100;w.getClock=()=>t;const a=createAgriculture(w);
 const p=a.add({x:20,z:20,width:8,depth:8}).plot;
 assert.equal(a.stage(p),'raw');assert(!a.work(p.id,'seed',20,20,0,1).ok);
 assert.equal(a.work(p.id,'plow',21,20.48,0,1).changed,3);
 assert.equal(a.work(p.id,'plow',21,20.48,0,1).changed,0);
 assert.equal(workAll(a,p,'plow'),61);assert.equal(a.stage(a.get(p.id)),'prepared');
 assert.equal(a.work(p.id,'seed',21,20.48,0,1).changed,3);assert.equal(a.stage(a.get(p.id)),'planting');
 t+=150;assert(!a.updateClock());assert(!a.work(p.id,'harvest',20,20,0,1).ok);
 assert.equal(workAll(a,p,'seed'),61);assert.equal(a.secondsLeft(a.get(p.id)),60);
 t+=50;assert(a.updateClock());assert.equal(a.stage(a.get(p.id)),'green');
 const resume=createAgriculture(w);resume.load(a.snapshot());assert.deepEqual(resume.snapshot(),a.snapshot());
 t+=100;assert(a.updateClock());assert.equal(a.stage(a.get(p.id)),'ripe');
 assert.equal(a.work(p.id,'harvest',21,19.38,0,1).changed,3);
 assert.equal(a.get(p.id).tank,3);assert.equal(a.get(p.id).stock,0);
 assert.equal(a.coverage(a.get(p.id)).seeded,61);
 assert.equal(workAll(a,p,'harvest'),21);assert.equal(a.get(p.id).tank,24);assert.equal(a.get(p.id).stock,0);
 assert.equal(workAll(a,p,'harvest'),0);assert.equal(a.coverage(a.get(p.id)).seeded,40);
 assert.equal(a.remove(p.id),null);
 const reloaded=createAgriculture(w);reloaded.load(a.snapshot());assert.equal(reloaded.get(p.id).tank,24);
 assert.equal(a.unload(p.id).quantity,24);assert.equal(a.get(p.id).tank,0);
 assert.equal(workAll(a,p,'harvest'),24);assert.equal(a.unload(p.id).quantity,24);
 assert.equal(workAll(a,p,'harvest'),16);assert.equal(a.unload(p.id).quantity,16);
 assert.equal(a.get(p.id).stock,64);assert.equal(a.stage(a.get(p.id)),'raw');
 assert.equal(a.collect(p.id).quantity,64);assert.equal(a.bagged(),64);assert(a.remove(p.id));
});
test('migra versões 1 e 2 com safra, estoque e sacos; rejeita cobertura corrupta',()=>{
 const w=world();w.getClock=()=>150;
 const r={id:1,x:10,z:10,width:8,depth:8,area:64,state:'prepared',axis:'x'};
 const legacy=createAgriculture(w);legacy.load({version:1,nextId:2,plots:[r]});
 assert.equal(legacy.stage(legacy.get(1)),'prepared');assert.equal(legacy.coverage(legacy.get(1)).tilled,64);
 const b=createAgriculture(w);b.load({version:2,nextId:2,bagged:17,plots:[{...r,plantedAt:0,stock:64}]});
 assert.equal(b.stage(b.get(1)),'ripe');assert.equal(b.coverage(b.get(1)).seeded,64);assert.equal(b.get(1).stock,64);assert.equal(b.bagged(),17);
 const data=JSON.parse(JSON.stringify(b.snapshot()));const c=createAgriculture(w);c.load(data);assert.deepEqual(c.snapshot(),data);
 const bad=createAgriculture(w);assert.throws(()=>bad.load({...data,plots:[r]}),/Safra/);assert.equal(bad.list().length,0);
});
test('dirigir não trabalha com implemento alto; barrado pela borda e faz amostragem contínua',()=>{
 const w=world();const a=createAgriculture(w),p=a.add({x:10,z:10,width:8,depth:8}).plot;
 const d=createFarmDrive(p,'plow',(...args)=>a.work(p.id,'plow',...args));
 const push=(dir,n)=>{for(let i=0;i<n;i++)d.update(.1,dir);};
 push('down',30);assert.equal(a.coverage(a.get(p.id)).tilled,0);
 assert(d.z<18);assert.equal(d.x,10);
 d.toggle();for(let i=0;i<8;i++){
  push('up',25);push('down',25);if(i<7)push('right',i===6?5:3);
 }
 assert.equal(a.coverage(a.get(p.id)).raw,0);
 push('right',100);assert(d.x<18);
 const scene=new T.Scene(),v=createFarmVehicle(scene,'harvest');v.render(d,.2);assert.equal(scene.children.length,1);v.dispose();assert.equal(scene.children.length,0);
});
test('arado e trigo atualizam lote instanciado mantendo o terreno original e liberam a malha colhida',()=>{
 const w=world();let t=0;w.getClock=()=>t;const a=createAgriculture(w),p=a.add({x:1,z:1,width:8,depth:8}).plot;
 const scene=new T.Scene(),v=createAgricultureVisual(scene),sync=()=>v.sync(a.list(),t);
 sync();const soil=v.root.children[0];assert.equal(soil.children.length,1);
 workAll(a,p,'plow');workAll(a,p,'seed');sync();assert.equal(soil.children.filter(o=>o.isInstancedMesh).length,1);
 t=50;sync();assert.equal(soil.children.filter(o=>o.isInstancedMesh).length,2);
 t=150;sync();for(let i=0;i<3;i++){workAll(a,p,'harvest');a.unload(p.id);}sync();assert.equal(soil.children.filter(o=>o.isInstancedMesh).length,0);
 assert.equal(v.root.children.length,1);assert.equal(v.root.children[0],soil);
 v.dispose();assert.equal(scene.children.length,0);
});

test('estoque cheio não apaga o conteúdo do tanque; descarga pode ser parcial; migra v3',()=>{
 const w=world();w.getClock=()=>150;
 const a=createAgriculture(w),slot={id:1,x:20,z:20,width:8,depth:8,area:64,state:'prepared',axis:'z',plantedAt:0,stock:127,cover:'2'.repeat(64)};
 a.load({version:3,nextId:2,bagged:0,plots:[slot]});assert.equal(a.get(1).tank,0);
 assert.equal(harvestTankCapacity(slot),24);
 assert.equal(workAll(a,slot,'harvest'),24);
 assert.equal(a.unload(1).quantity,1);assert.equal(a.get(1).tank,23);
 const before=a.snapshot();assert(!a.unload(1).ok);assert.deepEqual(a.snapshot(),before);
 assert.equal(a.collect(1).quantity,128);assert.equal(a.unload(1).quantity,23);assert.equal(a.get(1).stock,23);
});
test('acesso à descarga só pelo corredor livre; sem área externa usa o canto',()=>{
 const p={x:10,z:10,width:8,depth:8,area:64};
 const d=chooseFarmDock(p,r=>r.x>=18),fallback=chooseFarmDock(p,()=>false);
 assert(d.external);assert(!fallback.external);assert(atFarmDock(fallback,17,17));
 const machine=createFarmDrive(p,'harvest',()=>({}),d);
 const hold=(dir,n)=>{for(let i=0;i<n;i++)machine.update(.1,dir);};
 hold('right',50);assert(machine.x<18);assert(!machine.docked);
 hold('down',50);hold('right',50);assert(machine.x>18);
 assert(!atFarmDock(d,16,17));assert(machine.docked);
 const z=machine.z;hold('up',50);assert(machine.z<z&&machine.z>=15.7);
 const a=createFarmDrive(p,'plow',()=>({}),d);for(let i=0;i<80;i++)a.update(.1,'right');assert(a.x<18);
});
