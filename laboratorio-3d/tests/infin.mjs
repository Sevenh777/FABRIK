import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads,companySites} from '../village-roads-001.js';
import {infinPose,blocksInfin,infinFloor,stair,halls,banks} from '../infin-site-001.js';
import {companyCatalogs} from '../company-catalogs-001.js';
import {point} from '../vertice-site-001.js';
import {createInfin,tankGlow} from '../infin-inc-001.js';
import {planBeltRoute} from '../belt-route-001.js';
import {buildSaveFile,parseSaveFile,serializeSaveFile} from '../save-transfer-001.js';

function make(state,override,seed=27){
 const old=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return createFabrik3DCore({progression:false,empty:true,size:192,state,roadPlanner:(w,s)=>createVillageRoads(w,s,[],undefined,override)});
 }finally{Math.random=old;}
}
const site=s=>s.villageRoads.sites.find(p=>p.id===5);
function legacy(){
 const s=make().exportState();
 delete site(s).infin;delete site(s).company;delete site(s).transit;
 s.cash=5000;s.kit.belt=100;s.regions[5]=true;
 return s;
}
function reload(core){
 const state={schema:1,savedAt:0,core:core.exportState(),trainingStep:3,trainingPan:true,trainingZoom:true,camera:{position:[45,28,41],target:[96,0,96]}};
 const file=serializeSaveFile(buildSaveFile(state,{labVersion:'0.3.71',now:new Date(0)}));
 const parsed=parseSaveFile(file,{trainingTaskCount:30,createCore:opts=>make(opts.state)});
 assert(parsed.ok,parsed.error);
 const c=make(parsed.file.state.core);
 assert.deepEqual(c.exportState(),state.core);
 return c;
}

test('Horizonte Energia mantém sede 5, acesso e estado. Região fechada e compra avulsa por esteira',()=>{
 const old=legacy();old.regions[5]=false;
 site(old).flags={prior:true};site(old).stock={wire:7};
 const c=make(old),s=c.exportState(),v=c.publicRoads.infin;
 assert.equal(companySites[5][0],'INFIN ENERGY');
 assert.equal(s.villageRoads.sites.filter(q=>q.id===5).length,1);
 for(const k of ['x','z','flags','stock'])assert.deepEqual(site(s)[k],site(old)[k]);
 for(const k of ['market','grid','inv','deposits'])assert.deepEqual(s[k],old[k]);
 assert.deepEqual(s.villageRoads.spine,old.villageRoads.spine);
 assert(c.infinOrder().locked);assert(!c.acceptInfinOrder());
 assert(c.unlockRegion(5).ok);assert.equal(c.infinOrder().product,'wire');
 assert(companyCatalogs.infin.buys.every(k=>c.I[k]&&c.R[k]));
 assert.equal(v.inputs.size,3);
 for(const i of v.lot){
  const {x,z}=c.coords(i);assert(!c.plan('belt',x,z).ok);assert(!c.plan('pipe',x,z).ok);
  assert(!c.grid[i]&&c.land[i]==null&&!c.waterAt(i)&&!c.publicRoads.mask[i]&&c.publicRoads.clear[i]);
  for(let j=0;j<4;j++)assert.equal(c.canConnectInput(i,j),v.inputs.get(i)?.dir===j);
 }
 const p=v.ports[0],{x,z}=p.connect;
 assert(c.build('belt',x,z,p.dir).ok);
 const m=c.grid[c.idx(x,z)];m.item='iron';c.tick();assert.equal(m.item,'iron');
 assert(!c.acceptInfinOrder(-1));assert(c.refuseInfinOrder(c.infinOrder().serial));c.tick();
 assert.equal(m.item,'iron');assert.equal(c.infinOrder().delivered,0);assert(!c.acceptInfinOrder());
 const before=c.getCash();m.item='wire';for(let n=0;n<4;n++)c.tick();
 assert.equal(m.item,null);assert(c.getCash()>before);assert.deepEqual(c.marketSales().wire.auto,1);
});

for(const id of [1,2,3])test('Doca '+id+' · rota, direção, item alheio e chegada real',()=>{
 const c=make(legacy()),v=c.publicRoads.infin,p=v.ports[id-1],o=c.infinOrder();
 assert(c.acceptInfinOrder(o.serial));
 const start=point(v,p.local.x,2),route=planBeltRoute(c,[start],p.cell);
 assert.deepEqual(route,[start,p.connect,p.cell]);
 assert(c.previewBeltPath(route).connectedTarget);assert(c.buildBeltPath(route).ok);
 const i=c.idx(p.connect.x,p.connect.z),j=c.idx(start.x,start.z);
 assert.equal(c.grid[i].dir,p.dir);assert.equal(c.grid[p.index],null);
 for(const bad of ['iron','gear']){
  c.grid[i].item=bad;c.tick();c.tick();
  assert.equal(c.grid[i].item,bad);assert.equal(c.infinOrder().delivered,0);
 }
 c.grid[i].item=null;c.grid[j].item=o.product;
 c.tick();assert.equal(c.grid[i].item,o.product);assert.equal(c.infinOrder().delivered,0);
 c.tick();assert.equal(c.grid[i].item,null);assert.equal(c.infinOrder().delivered,0);
 assert.deepEqual(c.getMoves().get(p.index),{from:i,item:o.product});
 c.tick();assert.equal(c.infinOrder().delivered,1);
 assert.equal(c.marketSales().wire.auto,1);
});

test('Três esteiras, save em trânsito e parcial, excedente, pagamento e reputação únicos',()=>{
 let c=make(legacy());const o=c.infinOrder(),cash=c.getCash(),timber=c.lumberOrder(),vertice=c.verticeOrder();
 assert(c.acceptInfinOrder(o.serial));
 const lanes=c.publicRoads.infin.ports.map(({connect:{x,z},dir})=>{
  assert(c.build('belt',x,z,dir).ok);
  const i=c.idx(x,z);c.grid[i].item=o.product;return i;
 });
 c.tick();assert.equal(c.infinOrder().delivered,0);
 c=reload(c);assert.equal(c.getMoves().size,3);
 c.tick();assert.equal(c.infinOrder().delivered,3);
 const corrupt=c.exportState();site(corrupt).transit=[1,1];
 assert.throws(()=>make(corrupt),/INFIN/);
 c=reload(c);assert.equal(c.infinOrder().delivered,3);assert.equal(c.infinOrder().serial,o.serial);
 for(let j=3;j<o.quantity-1;j++){c.grid[lanes[j%3]].item=o.product;c.tick();}
 for(const i of lanes)c.grid[i].item=o.product;
 c.tick();assert.equal(c.infinOrder().delivered,o.quantity-1);
 assert.equal(c.getCash(),cash+c.infinOrder().paid);assert.equal(lanes.filter(i=>c.grid[i].item===o.product).length,0);
 // Uma unidade fecha o contrato; as outras duas são vendidas.
 c=reload(c);c.tick();assert.equal(c.getCash(),cash+o.reward+o.bonus);c.tick();
 assert(c.getCash()>cash+o.reward+o.bonus);assert.equal(c.marketSales().wire.auto,o.quantity+2);
 assert.equal(c.infinOrder().completed,1);assert.equal(c.infinOrder().rep,o.gain);
 assert.deepEqual(c.lumberOrder(),timber);assert.deepEqual(c.verticeOrder(),vertice);
 reload(c);
});

test('Quatro rotações · superfície, vão, piso, colisões e descarte',()=>{
 for(let turn=0;turn<4;turn++){
  const pose=infinPose({x:150,z:92,turn},(x,z)=>x+192*z);
  const scene=new T.Scene(),model=createInfin(scene,pose);scene.updateMatrixWorld(true);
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
   assert(!blocksInfin(pose,p.connect.x,p.connect.z,.17));
   assert(blocksInfin(pose,p.cell.x,p.cell.z,.17));
  }
  let last=0;
  for(let j=0;j<=32;j++){
   const p=point(pose,stair.x,.5-j*.04),h=infinFloor(pose,p.x,p.z);
   assert(!blocksInfin(pose,p.x,p.z,.17));assert(h>=last&&h-last<.065);last=h;
  }
  assert.equal(last,stair.y);
  for(const [x,z] of [...halls.map(([l,h,b,f])=>[(l+h)/2,(b+f)/2]),...banks.map(x=>[x,-6])]){
   const q=point(pose,x,z);assert(blocksInfin(pose,q.x,q.z,.17));
  }
  const camera=new T.PerspectiveCamera();camera.position.set(150,2,92);
  model.update(camera,null,{night:1});assert(model.root.visible);
  camera.position.set(0,1,0);model.update(camera,null,{});assert(!model.root.visible);
  model.dispose();assert.equal(scene.children.length,0);
 }
});
test('Realocar a sede com contrato em curso troca os destinos sem trocar a empresa',()=>{
 const c=make(legacy()),v=c.publicRoads.infin,p=v.ports[0],o=c.infinOrder(),r=c.regions[5];
 assert(c.acceptInfinOrder(o.serial));assert(c.build('belt',p.connect.x,p.connect.z,p.dir).ok);
 c.grid[c.idx(p.connect.x,p.connect.z)].item=o.product;c.tick();c.tick();
 const s=c.exportState();
 for(let turn=0;turn<4;turn++){
  let next;
  search:for(let x=r.x+12;x<r.x+52;x++)for(let z=r.z+12;z<r.z+52;z++){
   const pose=infinPose({x,z,turn},c.idx);
   if([...pose.lot,...pose.ports.map(p=>c.idx(p.connect.x,p.connect.z))].every(i=>
    !c.grid[i]&&!c.waterAt(i)&&c.land[i]==null&&!c.publicRoads.mask[i]&&!v.lot.has(i))){
    next={x,z,turn};break search;
   }
  }
  assert(next);const m=make(s,next);
  assert.equal(m.infinOrder().delivered,1);assert.equal(m.infinOrder().serial,o.serial);
  assert(!m.canConnectInput(p.index,p.dir));
  for(const {connect,cell,index,dir} of m.publicRoads.infin.ports){
   assert(m.canConnectInput(index,dir,o.product));assert(m.buildBeltPath([connect,cell]).ok);
   m.grid[m.idx(connect.x,connect.z)].item=o.product;
  }
  m.tick();m.tick();assert.equal(m.infinOrder().delivered,4);
  assert.deepEqual(site(reload(m).exportState()).infin,next);
 }
});

test('Unidade 6 · luz roxa pulsa no lote existente, respeita pausa e não afeta o restante da fachada',()=>{
 const v=infinPose({x:150,z:92,turn:0},(x,z)=>x+192*z);
 const scene=new T.Scene(),model=createInfin(scene,v),camera=new T.PerspectiveCamera();
 camera.position.set(150,2,92);
 const body=model.root.getObjectByName('subestacao');
 const {position,spill}=body.geometry.attributes;
 let tank=0;
 for(let i=0;i<position.count;i++){
  const amount=spill.getZ(i);
  assert(Number.isFinite(amount));
  if(position.getZ(i)>-4)assert.equal(amount,0);
  if(amount>.3) tank++;
 }
 assert(tank>0);
 assert(!model.root.children.some(m=>m.isLight));
 const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <emissivemap_fragment>'};
 body.material.onBeforeCompile(shader);
 const sample=dt=>{
  model.update(camera,null,{night:1,dt});
  return shader.uniforms.tankPulse.value;
 };
 const low=sample(0),mid=sample(.9),high=sample(.9);
 assert(low>0&&low<mid&&mid<high);
 assert.equal(sample(0),high);
 assert(Math.abs(sample(1.8)-low)<1e-6);
 model.dispose();
});

test('luz roxa: um pouco mais forte a cada encomenda concluída, sem passar do limite',()=>{
 for(let n=0;n<60;n++)assert(tankGlow(n+1)>tankGlow(n));
 assert.equal(tankGlow(),1);assert(tankGlow(1)-1>.05&&tankGlow(1)-1<.15);assert(tankGlow(1e6)<=1.9);
 const peak=site=>{
  const model=createInfin(new T.Scene(),infinPose({x:150,z:92,turn:0},(x,z)=>x+192*z),site),camera=new T.PerspectiveCamera();camera.position.set(150,2,92);
  const shader={uniforms:{},vertexShader:'#include <begin_vertex>',fragmentShader:'#include <emissivemap_fragment>'};
  model.root.getObjectByName('subestacao').material.onBeforeCompile(shader);
  return ()=>{let top=0;for(let i=0;i<80;i++){model.update(camera,null,{night:1,dt:.1});top=Math.max(top,shader.uniforms.tankPulse.value);}return top;};
 };
 // Lê o registro da empresa a cada quadro: vale na hora e também com o save recarregado.
 const site={company:{completed:0}},read=peak(site),none=read();site.company.completed=1;const one=read();site.company.completed=9;const nine=read();
 assert(none<one&&one<nine);assert.equal(peak(null)(),none);
});
