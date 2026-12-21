import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createVillageRoads,companySites} from '../village-roads-001.js';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageScenery} from '../village-scenery-001.js';
import {auroraPose,blocksAurora,pumps,shop,tank,sign,auroraFloor,floor} from '../aurora-site-001.js';
import {point} from '../vertice-site-001.js';
function make(state,override){
 let seed=27;
 const saved=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return createFabrik3DCore({empty:true,size:192,state,roadPlanner:(w,s)=>createVillageRoads(w,s,[],undefined,undefined,undefined,undefined,override)});
 }finally{Math.random=saved;}
}
const station=s=>s.villageRoads.sites.find(q=>q.id===6);
function oldSave(){
 const s=make().exportState();
 delete station(s).aurora;delete station(s).auroraFuel;
 s.regions[6]=true;s.kit.tank=2;s.inv.gasoline=4;
 return s;
}
test('Aurora substitui apenas a sede 6, libera o pátio para a moto e conserva o traçado',()=>{
 const old=oldSave(),c=make(old),p=c.publicRoads.aurora;
 assert.equal(companySites[6][0],'POSTO AURORA');
 assert.equal(c.publicRoads.sites.filter(s=>s.id===6).length,1);
 assert.deepEqual(c.publicRoads.spine,old.villageRoads.spine);
 assert.deepEqual(c.exportState().grid,old.grid);
 assert.equal(station(c.exportState()).x,station(old).x);
 const gate=point(p,p.gate,p.gap+1);assert(c.publicRoads.mask[c.idx(gate.x,gate.z)]);
 for(const i of p.lot){
  const {x,z}=c.coords(i);
  assert(!c.publicRoads.buildings[i]&&c.publicRoads.allows(i)&&c.publicRoads.clear[i]);
  assert(!c.plan('belt',x,z).ok);assert(!c.plan('pipe',x,z).ok);
 }
 const scene=new T.Scene(),v=createVillageScenery(scene);
 v.sync(c);v.sync(c);
 assert.equal(scene.children.filter(m=>m.name===companySites[6][0]).length,1);
 c.fleet.collision.setScenery((x,z,r)=>v.blocks(x,z,r,true));
 for(const stop of p.stops)assert(c.fleet.collision.fits({type:'trail',...stop,yaw:p.yaw}));
 const m=scene.getObjectByName('POSTO AURORA');
 const cam=new T.PerspectiveCamera();cam.position.set(p.x,3,p.z);
 v.update(cam,null,{dt:.1,night:1,settings:{detail:'basic'}});
 assert(m.visible);assert(m.children.length<=5);
 cam.position.set(190,1,0);v.update(cam,null,{dt:.1,night:0,settings:{}});assert(!m.visible);
});
test('Quatro orientações, acesso às bombas, obstáculos e área de descarga',()=>{
 for(let turn=0;turn<4;turn++){
  const p=auroraPose({x:32,z:160,turn},(x,z)=>x+z*192);
  for(const [x,z] of [shop,tank,sign,...pumps.map(q=>[q.x,q.z])]){
   const a=point(p,x,z);assert(blocksAurora(p,a.x,a.z,.17));
  }
  assert(!blocksAurora(p,p.inlet.x,p.inlet.z,.2));
  for(const q of pumps)for(let z=.45;z>=q.z-.48;z-=.1){
   const a=point(p,q.lane,z);assert(!blocksAurora(p,a.x,a.z,.2));assert.equal(auroraFloor(p,a.x,a.z),floor);
  }
 }
});
test('Transferências conservam litros, recusam misturas e sobrevivem à recarga',()=>{
 const s=oldSave();s.regions[6]=false;
 assert.equal(make(s).auroraTransfer('gasoline',true),false);
 s.regions[6]=true;
 const c=make(s),p=c.publicRoads.aurora,{x,z}=p.inlet;
 assert(!c.auroraTransfer('diesel',true));assert(!c.auroraTransfer('oil',true));
 assert(c.auroraTransfer('gasoline',true));assert.equal(c.inv.gasoline,3);
 assert(c.build('tank',x,z,0).ok);
 const m=c.grid[c.idx(x,z)];m.fluids={water:5};
 assert(!c.auroraTransfer('diesel',true));assert.deepEqual(m.fluids,{water:5});
 m.fluids={diesel:3};assert(c.auroraTransfer('diesel',true));
 const state=c.exportState();assert.deepEqual(station(state).auroraFuel,{gasoline:1,diesel:1});
 const restored=make(state);
 assert.deepEqual(restored.exportState(),state);
 assert(restored.auroraTransfer('gasoline',false));assert.equal(restored.inv.gasoline,4);
 assert(!restored.auroraTransfer('gasoline',false));
 assert(restored.auroraTransfer('diesel',false));assert.equal(restored.grid[c.idx(x,z)].fluids.diesel,3);
 const full=restored.exportState();station(full).auroraFuel.gasoline=100;
 const limit=make(full);assert(!limit.auroraTransfer('gasoline',true));assert.equal(limit.inv.gasoline,4);
 station(full).auroraFuel.gasoline=101;assert.throws(()=>make(full),/Aurora/);
});
test('Realocação conserva o estoque e o acesso original e rejeita posições fora do mapa',()=>{
 const old=oldSave(),c=make(old);assert(c.auroraTransfer('gasoline',true));
 const saved=c.exportState();
 assert.throws(()=>make(saved,{x:0,z:0,turn:1}),/Aurora/);
 const p=c.publicRoads.aurora;
 let candidate;
 outer:for(let x=7;x<57;x++)for(let z=136;z<184;z++){
  const q=auroraPose({x,z,turn:1},c.idx);
  if([...q.lot,c.idx(q.inlet.x,q.inlet.z)].every(i=>
   !c.grid[i]&&c.land[i]==null&&!c.waterAt(i)&&!c.publicRoads.mask[i]&&!p.lot.has(i))){
   candidate=q;break outer;
  }
 }
 assert(candidate);
 const next=make(saved,candidate),after=next.exportState();
 assert.notEqual(next.publicRoads.aurora.turn,p.turn);
 assert.deepEqual(next.publicRoads.aurora.stops,candidate.stops);
 assert.deepEqual(station(after).auroraFuel,{gasoline:1,diesel:0});
 assert.equal(station(after).x,station(saved).x);assert.equal(station(after).z,station(saved).z);
 assert.deepEqual(make(after).exportState(),after);
});
