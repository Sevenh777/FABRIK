import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {companySites,createVillageRoads} from '../village-roads-001.js';
import {planBeltRoute} from '../belt-route-001.js';
import {createVertice} from '../vertice-inc-001.js';
import {blocksVertice,verticeFloor,point,local,verticePose,deck,stair} from '../vertice-site-001.js';
import {buildSaveFile,parseSaveFile,serializeSaveFile} from '../save-transfer-001.js';

const make=(state,seed=27)=>{const random=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return createFabrik3DCore({size:192,empty:true,state,roadPlanner:createVillageRoads});
 }finally{Math.random=random;}
};
const site=s=>s.villageRoads.sites.find(p=>p.id===8);
function legacy(){
 const s=make().exportState();
 delete site(s).company;delete site(s).vertice;
 s.regions[8]=true;s.kit.belt=100;
 return s;
}
function roundtrip(core){
 const state={schema:1,savedAt:0,core:core.exportState(),trainingStep:3,trainingPan:true,trainingZoom:true,camera:{position:[45,28,41],target:[96,0,96]}};
 const data=serializeSaveFile(buildSaveFile(state,{labVersion:'0.3.70',now:new Date(0)}));
 const parsed=parseSaveFile(data,{trainingTaskCount:30,createCore:opts=>make(opts.state)});
 assert(parsed.ok,parsed.error);
 const loaded=make(parsed.file.state.core);
 assert.deepEqual(loaded.exportState(),state.core);
 return loaded;
}
test('Robótica mantém ID, estrada e progresso. Nenhum recebimento fora de contrato',()=>{
 const old=legacy(),c=make(old),s=c.exportState(),v=c.publicRoads.vertice;
 assert.equal(companySites[8][0],'VÉRTICE');
 assert.equal(s.villageRoads.sites.filter(p=>p.id===8).length,1);
 assert.deepEqual(s.villageRoads.spine,old.villageRoads.spine);
 assert.equal(site(s).x,site(old).x);assert.equal(site(s).z,site(old).z);
 assert.deepEqual(s.grid,old.grid);assert.deepEqual(s.market,old.market);
 assert.equal(v.inputs.size,3);assert.equal(v.lot.size,135);
 for(const i of v.lot){
  const {x,z}=c.coords(i);assert(!c.plan('belt',x,z).ok);
  assert(!c.waterAt(i)&&!c.grid[i]&&c.land[i]==null&&!c.publicRoads.mask[i]);
  for(let d=0;d<4;d++)assert.equal(c.canConnectInput(i,d),v.inputs.get(i)?.dir===d);
 }
 const p=v.ports[0],i=c.idx(p.connect.x,p.connect.z);
 assert(c.build('belt',p.connect.x,p.connect.z,p.dir).ok);
 c.grid[i].item=c.verticeOrder().product;c.tick();assert(c.grid[i].item);
 assert(!c.acceptVerticeOrder(-1));assert(c.refuseVerticeOrder(c.verticeOrder().serial));
 assert(!c.acceptVerticeOrder());assert.equal(c.verticeOrder().delivered,0);
});
for(const id of [1,2,3])test('Entrada '+id+' · rota, item inválido e entrega válida',()=>{
 const c=make(legacy()),p=c.publicRoads.vertice.ports[id-1],o=c.verticeOrder(),cash=c.getCash();
 assert(c.acceptVerticeOrder(o.serial));
 const start=point(c.publicRoads.vertice,p.local.x,2);
 const route=planBeltRoute(c,[start],p.cell);
 assert.deepEqual(route,[start,p.connect,p.cell]);
 assert(c.previewBeltPath(route).connectedTarget);
 assert(c.buildBeltPath(route).ok);assert.equal(c.grid[p.index],null);
 const i=c.idx(p.connect.x,p.connect.z),j=c.idx(start.x,start.z);
 assert.equal(c.grid[i].dir,p.dir);
 for(const k of ['iron','motor']){
  c.grid[i].item=k;c.tick();
  assert.equal(c.grid[i].item,k);assert.equal(c.verticeOrder().delivered,0);
 }
 c.grid[i].item=null;c.grid[j].item=o.product;
 c.tick();assert.equal(c.grid[i].item,o.product);c.tick();
 assert.equal(c.grid[i].item,null);assert.equal(c.verticeOrder().delivered,1);
 assert.deepEqual(c.getMoves().get(p.index),{from:i,item:o.product});
 assert.equal(c.getCash(),cash+c.verticeOrder().paid);
});
test('Save parcial, três linhas simultâneas e pagamento único com excedentes retidos',()=>{
 const c=make(legacy()),o=c.verticeOrder(),cash=c.getCash(),timber=c.lumberOrder();
 assert(c.acceptVerticeOrder(o.serial));
 const lanes=c.publicRoads.vertice.ports.map(({connect:{x,z},dir})=>{
  assert(c.build('belt',x,z,dir).ok);const i=c.idx(x,z);c.grid[i].item=o.product;return i;
 });
 c.tick();assert.equal(c.verticeOrder().delivered,3);
 const r=roundtrip(c);
 assert.deepEqual(r.publicRoads.vertice.ports,c.publicRoads.vertice.ports);
 assert.equal(r.verticeOrder().delivered,3);assert.equal(r.verticeOrder().serial,o.serial);
 for(let i=3;i<o.quantity-1;i++){r.grid[lanes[i%3]].item=o.product;r.tick();}
 for(const i of lanes)r.grid[i].item=o.product;
 r.tick();r.tick();
 assert.equal(lanes.filter(i=>r.grid[i].item===o.product).length,2);
 assert.equal(r.getCash(),cash+o.reward+o.bonus);assert.equal(r.marketSales()[o.product].auto,o.quantity);
 assert.equal(r.verticeOrder().completed,1);assert.equal(r.verticeOrder().rep,o.gain);
 assert.deepEqual(r.lumberOrder(),timber);roundtrip(r);
 const corrupt=c.exportState();site(corrupt).company.contracts[0].delivered=o.quantity;
 assert.throws(()=>make(corrupt),/VÉRTICE/);
});
test('Quatro orientações · leitos, vãos livres, circulação e subida contínua',()=>{
 for(let turn=0;turn<4;turn++){
  const v=verticePose({x:148,z:149,turn},(x,z)=>x+192*z);
  const scene=new T.Scene(),model=createVertice(scene,v);scene.updateMatrixWorld(true);
  for(const p of v.ports){
   const world=model.root.localToWorld(new T.Vector3(p.local.x,p.height,p.local.z));
   assert.equal(world.x,p.cell.x);assert.equal(world.z,p.cell.z);
   const ray=new T.Raycaster(world.clone().add(new T.Vector3(0,.36,0)),new T.Vector3(0,-1,0));
   const hit=ray.intersectObject(model.root,true)[0];assert(Math.abs(hit.point.y-p.height)<.002);
   const path=new T.Raycaster(new T.Vector3(p.connect.x,.43,p.connect.z),new T.Vector3(-v.sin,0,-v.cos),0,1.21);
   assert.equal(path.intersectObject(model.root,true).length,0);
   assert(!blocksVertice(v,p.connect.x,p.connect.z,.17));
   assert(blocksVertice(v,p.cell.x,p.cell.z,.17));
  }
  let last=0;
  for(let j=0;j<=80;j++){
   const p=point(v,stair.x,.25-j*.05);
   assert(!blocksVertice(v,p.x,p.z,.17));
   const y=verticeFloor(v,p.x,p.z);
   assert(y>=last&&y-last<.07);last=y;
  }
  assert.equal(last,deck.y);
  for(let i=0;i<40;i++){
   const p=point(v,stair.x-i*.1,-3.75);
   assert(!blocksVertice(v,p.x,p.z,.17));
   assert.equal(verticeFloor(v,p.x,p.z),deck.y);
   assert(Math.abs(local(v,p.x,p.z).x-(stair.x-i*.1))<1e-7);
  }
  model.dispose();assert.equal(scene.children.length,0);
 }
});
test('Realocar com um pedido em curso preserva a empresa e substitui os três destinos',()=>{
 const c=make(legacy()),o=c.verticeOrder(),before=c.publicRoads.vertice;
 assert(c.acceptVerticeOrder(o.serial));
 const p=before.ports[0];
 assert(c.build('belt',p.connect.x,p.connect.z,p.dir).ok);
 c.grid[c.idx(p.connect.x,p.connect.z)].item=o.product;c.tick();
 const saved=c.exportState(),region=c.regions[8];
 for(let turn=0;turn<4;turn++){
  let next;
  search:for(let x=region.x+9;x<region.x+55;x++)for(let z=region.z+9;z<region.z+55;z++){
   const pose=verticePose({x,z,turn},c.idx);
   if([...pose.lot,...pose.ports.map(p=>c.idx(p.connect.x,p.connect.z))].every(i=>
    !c.grid[i]&&!c.waterAt(i)&&c.land[i]==null&&!c.publicRoads.mask[i]&&!before.lot.has(i))){
    next={x,z,turn};break search;
   }
  }
  assert(next);
  const moved=createFabrik3DCore({size:192,empty:true,state:saved,roadPlanner:(world,roads)=>createVillageRoads(world,roads,[],next)});
  assert.equal(moved.verticeOrder().delivered,1);
  assert.equal(moved.verticeOrder().serial,o.serial);
  assert(!moved.canConnectInput(p.index,p.dir));
  for(const {connect,cell,index,dir} of moved.publicRoads.vertice.ports){
   assert(moved.canConnectInput(index,dir,o.product));
   assert(moved.buildBeltPath([connect,cell]).ok);
   moved.grid[moved.idx(connect.x,connect.z)].item=o.product;
  }
  moved.tick();assert.equal(moved.verticeOrder().delivered,4);
  assert.deepEqual(site(roundtrip(moved).exportState()).vertice,next);
 }
});
