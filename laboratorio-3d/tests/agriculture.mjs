import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {createAgriculture,plotRect} from '../agriculture-001.js';
import {createAgricultureVisual} from '../agriculture-visual-001.js';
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

test('Etapa 02: trigo cresce pelo relógio do jogo, não pela câmera; estoque cheio retém a safra',()=>{
 const w=world();let t=100;w.getClock=()=>t;const a=createAgriculture(w);
 const p=a.add({x:20,z:20,width:8,depth:8}).plot;
 assert(a.sow(p.id).ok);assert(!a.sow(p.id).ok);assert(!a.harvest(p.id).ok);
 assert.equal(a.secondsLeft(a.get(p.id)),60);
 t+=49;assert(!a.updateClock());assert.equal(a.stage(a.get(p.id)),'sown');
 t++;assert(a.updateClock());assert.equal(a.stage(a.get(p.id)),'green');
 t+=99;assert(!a.updateClock());assert(!a.harvest(p.id).ok);
 t++;assert(a.updateClock());assert.equal(a.stage(a.get(p.id)),'ripe');
 assert.equal(a.harvest(p.id).quantity,64);assert(!a.harvest(p.id).ok);
 a.sow(p.id);t+=150;assert.equal(a.harvest(p.id).plot.stock,128);
 a.sow(p.id);t+=150;const full=a.snapshot();
 assert(!a.harvest(p.id).ok);assert.equal(a.remove(p.id),null);assert.deepEqual(a.snapshot(),full);
 assert.equal(a.collect(p.id).quantity,128);assert.equal(a.bagged(),128);assert(!a.collect(p.id).ok);
 assert.equal(a.harvest(p.id).quantity,64);assert.equal(a.collect(p.id).quantity,64);assert(a.remove(p.id));
 const restored=createAgriculture(w);restored.load(a.snapshot());assert.equal(restored.bagged(),192);assert.equal(restored.list().length,0);
});
test('reabre com trigo em crescimento e estoque; lê saves v1 e rejeita safra inválida sem carga parcial',()=>{
 const w=world();let t=18;w.getClock=()=>t;const a=createAgriculture(w),r={x:20,z:20,width:8,depth:8};
 a.load({version:1,nextId:2,plots:[{...r,id:1,axis:'x',state:'prepared',area:64}]});
 assert.equal(a.stage(a.get(1)),'prepared');assert.equal(a.get(1).stock,0);assert.equal(a.get(1).axis,'x');
 a.sow(1);t+=150;a.harvest(1);a.sow(1);t+=70;
 const data=JSON.parse(JSON.stringify(a.snapshot()));
 const b=createAgriculture(w);b.load(data);
 assert.deepEqual(b.snapshot(),data);assert.equal(b.stage(b.get(1)),'green');
 t+=80;assert(b.updateClock());assert.equal(b.stage(b.get(1)),'ripe');
 const bad=createAgriculture(w),invalid={...data,nextId:3,plots:[data.plots[0],{...data.plots[0],id:2,x:30,plantedAt:t+1}]};
 assert.throws(()=>bad.load(invalid),/Safra/);assert(!bad.at(20,20));assert(!bad.updateClock());bad.load(data);assert.deepEqual(bad.snapshot(),data);
});
test('estágios do trigo usam instâncias, reaproveitam solo e não duplicam lotes nos ciclos',()=>{
 const w=world();let t=0;w.getClock=()=>t;
 const scene=new T.Scene(),v=createAgricultureVisual(scene),a=createAgriculture(w);
 const {id}=a.add({x:1,z:1,width:32,depth:32},'x').plot;
 const sync=()=>v.sync(a.list(),t);
 sync();const soil=v.root.children[0],bin=soil.children[0];assert.equal(bin.children[1].visible,false);
 for(let j=0;j<4;j++){
  a.sow(id);sync();assert.equal(soil.children.length,1);
  t+=50;sync();const green=soil.children.find(o=>o.isInstancedMesh);assert(green);assert(green.count<=1280);
  t+=100;sync();const gold=soil.children.find(o=>o.isInstancedMesh);assert(gold);assert.notEqual(green.material,gold.material);
  a.harvest(id);sync();assert.equal(soil.children.length,1);assert.equal(bin.children[1].visible,true);
  a.collect(id);sync();assert.equal(bin.children[1].visible,false);assert.equal(v.root.children[0],soil);
 }
 v.dispose();assert.equal(scene.children.length,0);
});
