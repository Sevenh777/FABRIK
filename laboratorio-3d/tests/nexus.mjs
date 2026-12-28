import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads,companySites} from '../village-roads-001.js';
import {nexusPose,blocksNexus,nexusFloor,floor,halls,vessels} from '../nexus-site-001.js';
import {companyCatalogs} from '../company-catalogs-001.js';
import {point} from '../vertice-site-001.js';
import {buildRoadSurface} from '../road-surface-001.js';
import {createNexus} from '../nexus-inc-001.js';
import {planBeltRoute} from '../belt-route-001.js';
import {buildSaveFile,parseSaveFile,serializeSaveFile} from '../save-transfer-001.js';

function make(state,override,seed=27){
 const old=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return createFabrik3DCore({progression:false,empty:true,size:192,state,roadPlanner:(w,s)=>createVillageRoads(w,s,[],undefined,undefined,override)});
 }finally{Math.random=old;}
}

function checkAccess(c){
 const {nexus:p,spine,nexusRoad:path,mask,clear,allows}=c.publicRoads;
 const {door,sin,cos}=p;
 assert(path.length,'NEXUS desconectada');
 assert.equal(path[0],c.idx(door.x+sin,door.z+cos));
 assert(spine.includes(path.at(-1)),'ramal isolado da estrada');
 assert.equal(new Set(path).size,path.length);
 let prev=door;
 for(const i of path){
  const {x,z}=c.coords(i);
  assert.equal(Math.abs(x-prev.x)+Math.abs(z-prev.z),1,'descontinuidade no acesso');
  assert(mask[i]&&allows(i)&&clear[i]);
  assert(!c.grid[i]&&c.land[i]==null&&!p.lot.has(i)&&!c.sceneryReserved.has(i));
  assert(!c.fleet.collision.blocked(x,z,.2));
  prev={x,z};
 }
}
const site=s=>s.villageRoads.sites.find(p=>p.id===7);
function legacy(){
 const s=make().exportState();
 delete site(s).nexus;delete site(s).company;delete site(s).transit;
 s.cash=5000;s.kit.belt=100;s.regions[7]=true;
 return s;
}
function reload(core){
 const state={schema:1,savedAt:0,core:core.exportState(),trainingStep:3,trainingPan:true,trainingZoom:true,camera:{position:[45,28,41],target:[96,0,96]}};
 const file=serializeSaveFile(buildSaveFile(state,{labVersion:'0.3.75',now:new Date(0)}));
 const parsed=parseSaveFile(file,{trainingTaskCount:30,createCore:opts=>make(opts.state)});
 assert(parsed.ok,parsed.error);
 const c=make(parsed.file.state.core);
 assert.deepEqual(c.exportState(),state.core);
 return c;
}

test('Petroquímica mantém sede 7, acesso e estado. Região fechada e compra avulsa por esteira',()=>{
 const old=legacy();old.regions[7]=false;
 site(old).flags={prior:true};site(old).stock={plastic:7};
 const c=make(old),s=c.exportState(),v=c.publicRoads.nexus;
 assert.equal(companySites[7][0],'PETROQUÍMICA NEXUS');
 assert.equal(v.lot.size,117);
 assert.equal(s.villageRoads.sites.filter(q=>q.id===7).length,1);
 for(const k of ['x','z','flags','stock'])assert.deepEqual(site(s)[k],site(old)[k]);
 for(const k of ['market','grid','inv','deposits'])assert.deepEqual(s[k],old[k]);
 assert.deepEqual(s.villageRoads.spine,old.villageRoads.spine);
 assert(c.nexusOrder().locked);assert(!c.acceptNexusOrder());
 assert(c.unlockRegion(7).ok);assert.equal(c.nexusOrder().product,'plastic');
 assert(companyCatalogs.nexus.buys.every(k=>c.I[k]&&c.R[k]));
 assert.equal(v.inputs.size,3);
 for(const i of v.lot){
  const {x,z}=c.coords(i);assert(!c.plan('belt',x,z).ok);assert(!c.plan('pipe',x,z).ok);
  assert(!c.grid[i]&&c.land[i]==null&&!c.waterAt(i)&&!c.publicRoads.mask[i]&&c.publicRoads.clear[i]);
  for(let j=0;j<4;j++)assert.equal(c.canConnectInput(i,j),v.inputs.get(i)?.dir===j);
 }
 const p=v.ports[0],{x,z}=p.connect;
 assert(c.build('belt',x,z,p.dir).ok);
 const m=c.grid[c.idx(x,z)];m.item='iron';c.tick();assert.equal(m.item,'iron');
 assert(!c.acceptNexusOrder(-1));assert(c.refuseNexusOrder(c.nexusOrder().serial));c.tick();
 assert.equal(m.item,'iron');assert.equal(c.nexusOrder().delivered,0);assert(!c.acceptNexusOrder());
 const before=c.getCash();m.item='plastic';for(let n=0;n<4;n++)c.tick();
 assert.equal(m.item,null);assert(c.getCash()>before);assert.deepEqual(c.marketSales().plastic.auto,1);
});

for(const id of [1,2,3])test('Doca '+id+' · rota, direção, item alheio e chegada real',()=>{
 const c=make(legacy()),v=c.publicRoads.nexus,p=v.ports[id-1],o=c.nexusOrder();
 assert(c.acceptNexusOrder(o.serial));
 const start=point(v,p.local.x,2),route=planBeltRoute(c,[start],p.cell);
 assert.deepEqual(route,[start,p.connect,p.cell]);
 assert(c.previewBeltPath(route).connectedTarget);assert(c.buildBeltPath(route).ok);
 const i=c.idx(p.connect.x,p.connect.z),j=c.idx(start.x,start.z);
 assert.equal(c.grid[i].dir,p.dir);assert.equal(c.grid[p.index],null);
 for(const bad of ['iron','gear']){
  c.grid[i].item=bad;c.tick();c.tick();
  assert.equal(c.grid[i].item,bad);assert.equal(c.nexusOrder().delivered,0);
 }
 c.grid[i].item=null;c.grid[j].item=o.product;
 c.tick();assert.equal(c.grid[i].item,o.product);assert.equal(c.nexusOrder().delivered,0);
 c.tick();assert.equal(c.grid[i].item,null);assert.equal(c.nexusOrder().delivered,0);
 assert.deepEqual(c.getMoves().get(p.index),{from:i,item:o.product});
 c.tick();assert.equal(c.nexusOrder().delivered,1);
 assert.equal(c.marketSales().plastic.auto,1);
});

test('Três esteiras, save em trânsito e parcial, excedente, pagamento e reputação únicos',()=>{
 let c=make(legacy());const o=c.nexusOrder(),cash=c.getCash(),timber=c.lumberOrder(),vertice=c.verticeOrder();
 assert(c.acceptNexusOrder(o.serial));
 const lanes=c.publicRoads.nexus.ports.map(({connect:{x,z},dir})=>{
  assert(c.build('belt',x,z,dir).ok);
  const i=c.idx(x,z);c.grid[i].item=o.product;return i;
 });
 c.tick();assert.equal(c.nexusOrder().delivered,0);
 c=reload(c);assert.equal(c.getMoves().size,3);
 c.tick();assert.equal(c.nexusOrder().delivered,3);
 const corrupt=c.exportState();site(corrupt).transit=[1,1];
 assert.throws(()=>make(corrupt),/NEXUS/);
 c=reload(c);assert.equal(c.nexusOrder().delivered,3);assert.equal(c.nexusOrder().serial,o.serial);
 for(let j=3;j<o.quantity-1;j++){c.grid[lanes[j%3]].item=o.product;c.tick();}
 for(const i of lanes)c.grid[i].item=o.product;
 c.tick();assert.equal(c.nexusOrder().delivered,o.quantity-1);
 assert.equal(c.getCash(),cash+c.nexusOrder().paid);assert.equal(lanes.filter(i=>c.grid[i].item===o.product).length,0);
 // Uma unidade fecha o contrato; as outras duas são vendidas.
 c=reload(c);c.tick();assert.equal(c.getCash(),cash+o.reward+o.bonus);c.tick();
 assert(c.getCash()>cash+o.reward+o.bonus);assert.equal(c.marketSales().plastic.auto,o.quantity+2);
 assert.equal(c.nexusOrder().completed,1);assert.equal(c.nexusOrder().rep,o.gain);
 assert.deepEqual(c.lumberOrder(),timber);assert.deepEqual(c.verticeOrder(),vertice);
 reload(c);
});

test('Quatro rotações · superfície, vão, corredor de manutenção, colisões e descarte',()=>{
 for(let turn=0;turn<4;turn++){
  const pose=nexusPose({x:150,z:92,turn},(x,z)=>x+192*z);
  const scene=new T.Scene(),model=createNexus(scene,pose);scene.updateMatrixWorld(true);
  for(const p of pose.ports){
   const center=model.root.localToWorld(new T.Vector3(p.local.x,p.height,p.local.z));
   assert.equal(center.x,p.cell.x);assert.equal(center.z,p.cell.z);
   const down=new T.Raycaster(center.clone().add(new T.Vector3(0,.4,0)),new T.Vector3(0,-1,0));
   assert(Math.abs(down.intersectObject(model.root,true)[0].point.y-p.height)<.002);
   for(const u of [-.25,0,.25])for(const y of [.3,.43,.6]){
    const a=point(pose,p.local.x+u,1);
    const ray=new T.Raycaster(new T.Vector3(a.x,y,a.z),new T.Vector3(-pose.sin,0,-pose.cos),0,1.28);
    assert.equal(ray.intersectObject(model.root,true).length,0);
   }
   assert(!blocksNexus(pose,p.connect.x,p.connect.z,.17));
   assert(blocksNexus(pose,p.cell.x,p.cell.z,.17));
  }
  // Acesso contínuo pelo lado direito até a plaqueta nos fundos.
  for(let j=0;j<=80;j++){
   const p=point(pose,6.15,-j*.1);
   assert(!blocksNexus(pose,p.x,p.z,.17));assert.equal(nexusFloor(pose,p.x,p.z),floor);
  }
  for(let j=0;j<=31;j++){
   const p=point(pose,6.15-j*.1,-8.1);assert(!blocksNexus(pose,p.x,p.z,.17));
  }
  assert(!blocksNexus(pose,pose.door.x,pose.door.z,.17));
  for(const [x,z] of [...halls.map(([l,h,b,f])=>[(l+h)/2,(b+f)/2]),...vessels]){
   const q=point(pose,x,z);assert(blocksNexus(pose,q.x,q.z,.17));
  }
  const camera=new T.PerspectiveCamera();camera.position.set(150,2,92);
  model.update(camera,null,{night:1,dt:.2});assert(model.root.visible);
  const flame=model.root.getObjectByName('chama'),h=flame.scale.y;
  model.update(camera,null,{dt:0});assert.equal(flame.scale.y,h);
  model.update(camera,null,{dt:.2});assert.notEqual(flame.scale.y,h);
  camera.position.set(150,2,32);model.update(camera,null,{});
  assert(!model.root.getObjectByName('manutencao').visible);
  camera.position.set(0,1,0);model.update(camera,null,{});assert(!model.root.visible);
  model.dispose();assert.equal(scene.children.length,0);
 }
});
test('Realocar a sede com contrato em curso troca os destinos sem trocar a empresa',()=>{
 const c=make(legacy()),v=c.publicRoads.nexus,p=v.ports[0],o=c.nexusOrder(),r=c.regions[7];
 assert(c.acceptNexusOrder(o.serial));assert(c.build('belt',p.connect.x,p.connect.z,p.dir).ok);
 c.grid[c.idx(p.connect.x,p.connect.z)].item=o.product;c.tick();c.tick();
 const s=c.exportState();
 for(let turn=0;turn<4;turn++){
  let next;
  search:for(let x=r.x+12;x<r.x+52;x++)for(let z=r.z+12;z<r.z+52;z++){
   const pose=nexusPose({x,z,turn},c.idx);
   if([...pose.lot,...Array.from({length:13},(_,j)=>point(pose,j-6,1)).map(p=>c.idx(p.x,p.z)),...pose.ports.map(p=>point(pose,p.local.x,2)).map(p=>c.idx(p.x,p.z))].every(i=>
    !c.grid[i]&&!c.waterAt(i)&&c.land[i]==null&&!c.publicRoads.mask[i]&&!v.lot.has(i))){
    next={x,z,turn};break search;
   }
  }
  assert(next);const m=make(s,next);checkAccess(m);
  assert.equal(m.nexusOrder().delivered,1);assert.equal(m.nexusOrder().serial,o.serial);
  assert(!m.canConnectInput(p.index,p.dir));
  for(const {connect,cell,index,dir} of m.publicRoads.nexus.ports){
   assert(m.canConnectInput(index,dir,o.product));assert(m.buildBeltPath([connect,cell]).ok);
   m.grid[m.idx(connect.x,connect.z)].item=o.product;
  }
  m.tick();m.tick();assert.equal(m.nexusOrder().delivered,4);
  assert.deepEqual(site(reload(m).exportState()).nexus,next);
 }
});

test('Campanha com estação de lançamento e save antigo sem sede 7 mantêm as três docas utilizáveis',()=>{
 const station={x:96,z:158,r:26,kind:'launch-station'};
 const reserved=new Set();
 for(let x=78;x<=114;x++)for(let z=140;z<=176;z++)reserved.add(z*192+x);
 const campaign=state=>createFabrik3DCore({progression:false,size:192,empty:true,state,sceneryReserved:reserved,
  roadPlanner:(w,s)=>createVillageRoads(w,s,[station])});
 const random=Math.random;
 let seed=0;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  const first=campaign(),old=first.exportState();
  assert(first.publicRoads.nexus);assert(site(old).standalone);
  checkAccess(first);
  const {nexusRoad:path,nexus:{door,sin,cos,yaw}}=first.publicRoads;
  const x=door.x+sin,z=door.z+cos;
  assert(first.fleet.collision.fits({type:'trail',x,z,yaw}));
  const touches=buildRoadSurface(first).some(({points})=>{
   for(let j=0;j<points.length;j+=3){
    if(Math.hypot(points[j]-door.x-.5*sin,points[j+2]-door.z-.5*cos)<.25)return true;
   }
   return false;
  });
  assert(touches,'o cascalho termina antes da laje');
  // Um veículo parado na via pública deve continuar válido mesmo em região fechada.
  const parked=structuredClone(old);
  parked.vehicles.push({id:1,type:'trail',x,z,yaw,fuel:6,distance:2});
  const resumed=campaign(parked);
  assert.deepEqual(resumed.publicRoads.nexusRoad,path);
  assert.deepEqual(resumed.fleet.snapshot(),parked.vehicles);
  old.villageRoads.sites=old.villageRoads.sites.filter(s=>s.id!==7);
  old.regions[7]=true;old.kit.belt=12;
  const c=campaign(old),pose=c.publicRoads.nexus;
  checkAccess(c);
  assert.deepEqual(c.publicRoads.nexusRoad,path);
  assert.deepEqual(c.publicRoads.spine,old.villageRoads.spine);
  assert.equal(c.publicRoads.sites.filter(s=>s.id===7).length,1);
  for(const i of pose.lot)assert(!reserved.has(i));
  assert(c.acceptNexusOrder());
  for(const p of pose.ports){
   assert(c.buildBeltPath([point(pose,p.local.x,2),p.connect,p.cell]).ok);
   c.grid[c.idx(p.connect.x,p.connect.z)].item='plastic';
  }
  c.tick();
  const restored=campaign(c.exportState());
  restored.tick();assert.equal(restored.nexusOrder().delivered,3);
  assert.deepEqual(restored.publicRoads.nexus.ports,pose.ports);
  assert.deepEqual(restored.publicRoads.nexusRoad,path);
  // Contornar a fábrica de um save anterior sem tocar na malha salva.
  const obstacle=path.slice(3,-3).find(i=>restored.regionAt(i)?.id===7&&!restored.waterAt(i));
  assert(obstacle!==undefined);
  const b=restored.coords(obstacle);assert(restored.build('belt',b.x,b.z,0).ok);
  const built=restored.exportState(),detour=campaign(built);
  checkAccess(detour);
  assert(!detour.publicRoads.mask[obstacle]);
  assert.deepEqual(detour.exportState(),built);
 }finally{Math.random=random;}
});
