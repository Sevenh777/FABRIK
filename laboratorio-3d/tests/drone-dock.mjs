import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {createFabrik3DCore as make} from '../fabrik-regiao-043.js';
import {DOCK} from '../drone-dock-state-001.js';
import {makeDR01Visual,makeDroneDock,syncDroneDock} from '../drone-dock-001.js';
import {componentRecipes,dr01} from '../workshop-data-003.js';

const options={size:192,empty:true};
let seed=11869;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
const restore=state=>make({...options,state});
const raw=(g,x,z)=>g.grid[g.idx(x,z)];
function spot(g){
 for(let z=76;z<108;z++)next:for(let x=76;x<108;x++){
  for(let dz=-2;dz<=3;dz++)for(let dx=-3;dx<=9;dx++){
   const i=g.idx(x+dx,z+dz);
   if(g.grid[i]||g.land[i]!=null||g.waterAt(i))continue next;
  }
  return {x,z};
 }
 assert.fail('No free validation plot');
}
function demoFixture(){
 const g=make(options),{x,z}=spot(g);
 g.inv.dr01=1;
 g.kit.generator=1;
 assert(g.build('generator',x-3,z).ok);
 raw(g,x-3,z).buf.coal=4;
 for(const [k,n] of Object.entries(DOCK.cost))g.inv[k]=n*2;
 return {x,z,core:g.exportState()};
}
export {demoFixture};
test('catálogo existente preserva produção e nova estação paga os materiais e reserva 2 × 2',()=>{
 const g=make(options),{x,z}=spot(g);
 for(const [k,n] of Object.entries(DOCK.cost))assert(g.I[k]&&n>0);
 for(const k of Object.keys(dr01.inputs))assert(g.I[k]&&componentRecipes[k]);
 assert.equal(g.buyPrice(DOCK.type)>0,true);
 assert(!g.build(DOCK.type,x,z).ok);
 Object.assign(g.inv,DOCK.cost);
 const a=g.build(DOCK.type,x,z,1);assert(a.ok);const station=raw(g,x,z);
 assert.equal(g.groupCells([a.index]).length,4);
 assert.equal(station.drone,null);
 for(const k of Object.keys(DOCK.cost))assert.equal(g.inv[k],0);
 assert(!g.installDrone(x,z));assert(!g.removeDrone(x,z));
 assert(!g.canConnectInput(a.index,1,'dr01'));assert(!g.canConnectOutput(a.index,1));
 assert(!g.fleet.types.dr01);assert.deepEqual(g.fleet.vehicles,[]);
});
test('instalação, retirada, rotação, deslocamento e cópia não duplicam o drone',()=>{
 const g=make(options),{x,z}=spot(g);
 g.kit[DOCK.type]=2;g.inv.dr01=1;
 const a=g.build(DOCK.type,x,z,0);assert(a.ok);
 assert(g.installDrone(x+1,z+1));assert(!g.installDrone(x,z));assert.equal(g.inv.dr01,0);
 const stationId=raw(g,x,z).id,droneId=raw(g,x,z).drone.id;
 assert(g.rotateAt(x,z).ok);
 assert(g.moveAt(a.index,x+2,z,3).ok);const root=g.idx(x+2,z);
 assert(g.moveGroup([root],1,0).ok);
 const copy=g.copyGroup([g.idx(x+3,z)],3,0);assert(copy.ok);
 assert.equal(raw(g,x+3,z).id,stationId);assert.equal(raw(g,x+3,z).drone.id,droneId);
 assert.notEqual(raw(g,x+6,z).id,stationId);assert.equal(raw(g,x+6,z).drone,null);
 assert(g.removeDrone(x+3,z));assert(!g.removeDrone(x+3,z));assert.equal(g.inv.dr01,1);
 assert(g.installDrone(x+6,z));assert(g.removeAt(x+7,z+1).ok);assert.equal(g.inv.dr01,1);
 assert(g.installDrone(x+3,z));assert(g.removeGroup([g.idx(x+3,z)]).ok);assert.equal(g.inv.dr01,1);
});
test('rede, falta de energia e save: bateria permanece intacta; IDs e orientação persistem',()=>{
 const {x,z,core}=demoFixture(),g=restore(core);
 assert(g.build(DOCK.type,x,z,2).ok);assert(g.installDrone(x,z));
 g.tick();const station=raw(g,x,z);assert.equal(station.electricOn,true);
 assert.equal(g.getPowerStatus().demand,75);assert.equal(station.drone.charge,100);
 const s=g.exportState(),reopened=restore(JSON.parse(JSON.stringify(s)));
 const reread=raw(reopened,x,z);assert.equal(reread.electricOn,false);
 assert.equal(reread.dir,2);assert.equal(reread.id,station.id);assert.deepEqual(reread.drone,station.drone);
 reopened.tick();assert(reread.electricOn);
 assert(reopened.removeAt(x-3,z).ok);reopened.kit.pole=1;assert(reopened.build('pole',x-3,z).ok);reopened.tick();
 assert.equal(reread.status,'Sem energia');assert.equal(reread.drone.charge,100);
 assert(reopened.removeAt(x-3,z).ok);reopened.tick();assert.equal(reread.status,'Sem conexão');
 assert.equal(reopened.inv.dr01,0);
 s.grid[g.idx(x,z)].drone.id=station.id;
 assert.throws(()=>restore(s),/Save da região inválido/);
 const legacy={...core,kit:{...core.kit}};delete legacy.kit[DOCK.type];
 assert.equal(restore(legacy).kit[DOCK.type],0);
});
test('procedural: pivôs separados, contato, âncora à frente, quatro direções e buffers compartilhados',()=>{
 const count=root=>{let meshes=0,triangles=0;root.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3;}});return {meshes,triangles};};
 const a=makeDR01Visual(),b=makeDR01Visual();
 assert.equal(a.rotors.length,4);assert.equal(new Set(a.rotors.map(p=>p.position.toArray().join())).size,4);
 assert.equal(a.rotors[1].children[0].geometry,b.rotors[2].children[0].geometry);
 const p=a.cameraMount.getWorldPosition(new T.Vector3());assert(p.z>.47);assert.equal(a.cameraMount.parent,a.cameraPivot);
 for(let dir=0;dir<4;dir++){
  const view=makeDroneDock(dir);assert.equal(view.drone,null);
  const m={drone:{model:'dr01'},electricOn:true};syncDroneDock(view,m);
  const inf=count(view.root),box=new T.Box3().setFromObject(view.drone.root);
  assert(inf.meshes<=8&&inf.triangles<6500,JSON.stringify(inf));
  assert(Math.abs(box.min.y-DOCK.deck)<1e-6,JSON.stringify(box));
  assert(box.max.x<1&&box.max.z<1&&box.min.x>-1&&box.min.z>-1);
  assert.equal(view.root.rotation.y,(1-dir)*Math.PI/2);
  const before=view.drone;
  syncDroneDock(view,{...m,electricOn:false});assert.equal(view.drone,before);
  syncDroneDock(view,{drone:null,electricOn:false});assert.equal(view.drone,null);
 }
});
