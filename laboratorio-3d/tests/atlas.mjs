import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads,companySites} from '../village-roads-001.js';
import {atlasPose,blocksAtlas,atlasFloor,floor,buildings,silos,legs,cargo,bridge,tarp,desk,mixer} from '../atlas-site-001.js';
import {companyCatalogs} from '../company-catalogs-001.js';
import {point} from '../vertice-site-001.js';
import {createAtlas} from '../atlas-inc-001.js';
import {planBeltRoute} from '../belt-route-001.js';
import {buildSaveFile,parseSaveFile,serializeSaveFile} from '../save-transfer-001.js';

function make(state,override,seed=27){
 const old=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return createFabrik3DCore({progression:false,empty:true,size:192,state,roadPlanner:(w,s)=>createVillageRoads(w,s,[],undefined,undefined,undefined,override)});
 }finally{Math.random=old;}
}
const site=s=>s.villageRoads.sites.find(p=>p.id===0);
function legacy(){
 const s=make().exportState();
 delete site(s).atlas;delete site(s).company;delete site(s).transit;
 s.cash=50000;s.regions[1]=true;s.kit.belt=100;s.regions[0]=true;
 return s;
}
function reload(core){
 const state={schema:1,savedAt:0,core:core.exportState(),trainingStep:3,trainingPan:true,trainingZoom:true,camera:{position:[45,28,41],target:[96,0,96]}};
 const file=serializeSaveFile(buildSaveFile(state,{labVersion:'0.3.76',now:new Date(0)}));
 const parsed=parseSaveFile(file,{trainingTaskCount:30,createCore:opts=>make(opts.state)});
 assert(parsed.ok,parsed.error);
 const c=make(parsed.file.state.core);
 assert.deepEqual(c.exportState(),state.core);
 return c;
}

test('Atlas mantém sede 0, acesso e estado. Região fechada e compra avulsa por esteira',()=>{
 const old=legacy();old.regions[0]=false;
 site(old).flags={prior:true};site(old).stock={brick:7};
 const c=make(old),s=c.exportState(),v=c.publicRoads.atlas;
 assert.equal(companySites[0][0],'RECONSTRUTORA ATLAS');
 assert.equal(v.lot.size,130);
 assert.equal(s.villageRoads.sites.filter(q=>q.id===0).length,1);
 for(const k of ['x','z','flags','stock'])assert.deepEqual(site(s)[k],site(old)[k]);
 for(const k of ['market','grid','inv','deposits'])assert.deepEqual(s[k],old[k]);
 assert.deepEqual(s.villageRoads.spine,old.villageRoads.spine);
 assert(c.atlasOrder().locked);assert(!c.acceptAtlasOrder());
 assert(c.unlockRegion(0).ok);assert.equal(c.atlasOrder().product,'brick');
 assert(companyCatalogs.atlas.buys.every(k=>c.I[k]&&c.R[k]));
 assert.equal(v.inputs.size,3);
 for(const i of v.lot){
  const {x,z}=c.coords(i);assert(!c.plan('belt',x,z).ok);assert(!c.plan('pipe',x,z).ok);
  assert(!c.grid[i]&&c.land[i]==null&&!c.waterAt(i)&&!c.publicRoads.mask[i]&&c.publicRoads.clear[i]);
  for(let j=0;j<4;j++)assert.equal(c.canConnectInput(i,j),v.inputs.get(i)?.dir===j);
 }
 for(const port of v.ports)for(const depth of [1,2,3,4]){
  const q=point(v,port.local.x,depth);
  assert(c.publicRoads.clear[c.idx(q.x,q.z)]);
 }
 const p=v.ports[0],{x,z}=p.connect;
 assert(c.build('belt',x,z,p.dir).ok);
 const m=c.grid[c.idx(x,z)];m.item='iron';c.tick();assert.equal(m.item,'iron');
 assert(!c.acceptAtlasOrder(-1));assert(c.refuseAtlasOrder(c.atlasOrder().serial));c.tick();
 assert.equal(m.item,'iron');assert.equal(c.atlasOrder().delivered,0);assert(!c.acceptAtlasOrder());
 const before=c.getCash();m.item='brick';for(let n=0;n<4;n++)c.tick();
 assert.equal(m.item,null);assert(c.getCash()>before);assert.deepEqual(c.marketSales().brick.auto,1);
});

for(const id of [1,2,3])test('Doca '+id+' · rota, direção, item alheio e chegada real',()=>{
 const c=make(legacy()),v=c.publicRoads.atlas,p=v.ports[id-1],o=c.atlasOrder();
 assert(c.acceptAtlasOrder(o.serial));
 const start=point(v,p.local.x,2),route=planBeltRoute(c,[start],p.cell);
 assert.deepEqual(route,[start,p.connect,p.cell]);
 assert(c.previewBeltPath(route).connectedTarget);assert(c.buildBeltPath(route).ok);
 const i=c.idx(p.connect.x,p.connect.z),j=c.idx(start.x,start.z);
 assert.equal(c.grid[i].dir,p.dir);assert.equal(c.grid[p.index],null);
 for(const bad of ['iron','gear']){
  c.grid[i].item=bad;c.tick();c.tick();
  assert.equal(c.grid[i].item,bad);assert.equal(c.atlasOrder().delivered,0);
 }
 c.grid[i].item=null;c.grid[j].item=o.product;
 c.tick();assert.equal(c.grid[i].item,o.product);assert.equal(c.atlasOrder().delivered,0);
 c.tick();assert.equal(c.grid[i].item,null);assert.equal(c.atlasOrder().delivered,0);
 assert.deepEqual(c.getMoves().get(p.index),{from:i,item:o.product});
 c.tick();assert.equal(c.atlasOrder().delivered,1);
 assert.equal(c.marketSales().brick.auto,1);
});

test('Três esteiras, save em trânsito e parcial, excedente, pagamento e reputação únicos',()=>{
 let c=make(legacy());const o=c.atlasOrder(),cash=c.getCash(),timber=c.lumberOrder(),vertice=c.verticeOrder();
 assert(c.acceptAtlasOrder(o.serial));
 const lanes=c.publicRoads.atlas.ports.map(({connect:{x,z},dir})=>{
  assert(c.build('belt',x,z,dir).ok);
  const i=c.idx(x,z);c.grid[i].item=o.product;return i;
 });
 c.tick();assert.equal(c.atlasOrder().delivered,0);
 c=reload(c);assert.equal(c.getMoves().size,3);
 c.tick();assert.equal(c.atlasOrder().delivered,3);
 const corrupt=c.exportState();site(corrupt).transit=[1,1];
 assert.throws(()=>make(corrupt),/ATLAS/);
 c=reload(c);assert.equal(c.atlasOrder().delivered,3);assert.equal(c.atlasOrder().serial,o.serial);
 for(let j=3;j<o.quantity-1;j++){c.grid[lanes[j%3]].item=o.product;c.tick();}
 for(const i of lanes)c.grid[i].item=o.product;
 c.tick();assert.equal(c.atlasOrder().delivered,o.quantity-1);
 assert.equal(c.getCash(),cash+c.atlasOrder().paid);assert.equal(lanes.filter(i=>c.grid[i].item===o.product).length,0);
 // Uma unidade fecha o contrato; as outras duas são vendidas.
 c=reload(c);c.tick();assert.equal(c.getCash(),cash+o.reward+o.bonus);c.tick();
 assert(c.getCash()>cash+o.reward+o.bonus);assert.equal(c.marketSales().brick.auto,o.quantity+2);
 assert.equal(c.atlasOrder().completed,1);assert.equal(c.atlasOrder().rep,o.gain);
 assert.deepEqual(c.lumberOrder(),timber);assert.deepEqual(c.verticeOrder(),vertice);
 reload(c);
});

test('Quatro rotações · superfície, vão, corredor de manutenção, colisões e descarte',()=>{
 for(let turn=0;turn<4;turn++){
  const pose=atlasPose({x:150,z:92,turn},(x,z)=>x+192*z);
  const scene=new T.Scene(),model=createAtlas(scene,pose);scene.updateMatrixWorld(true);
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
   assert(!blocksAtlas(pose,p.connect.x,p.connect.z,.17));
   assert(blocksAtlas(pose,p.cell.x,p.cell.z,.17));
  }
  // Do portão até o painel soldado, passando por baixo da viga içada.
  const path=[[-.66,.45],[-.66,-2.22],[-.16,-2.22],[-.16,-4.3],[-2.1,-4.3],
   [-2.1,-3.39],[-2.27,-3.39],[-2.27,-2.22],[-2.90,-2.22],[-2.90,-4.98],[-4.09,-4.98],[-4.09,-5.69]];
  for(let j=1;j<path.length;j++){
   const a=path[j-1],b=path[j];
   for(let i=0;i<=60;i++){
    const p=point(pose,a[0]+(b[0]-a[0])*i/60,a[1]+(b[1]-a[1])*i/60);
    assert(!blocksAtlas(pose,p.x,p.z,.17),JSON.stringify([a,b,i]));
    assert.equal(atlasFloor(pose,p.x,p.z),floor);
   }
  }
  assert(!blocksAtlas(pose,pose.door.x,pose.door.z,.17));
  for(const [x,z] of [...buildings.map(([l,h,b,f])=>[(l+h)/2,(b+f)/2]),...silos.map(z=>[5.51,z]),
    ...legs.map(x=>[x,-4]),...cargo,tarp,desk,mixer,bridge]){
   const q=point(pose,x,z);assert(blocksAtlas(pose,q.x,q.z,.17));
  }
  const camera=new T.PerspectiveCamera();camera.position.set(150,2,92);
  model.update(camera,null,{night:1,dt:.2});assert(model.root.visible);
  const guides=model.root.getObjectByName('localizar'),pools=model.root.getObjectByName('reflexos');
  assert(pools.visible);assert(!guides.visible);
  pose.highlight=5;model.update(camera,null,{dt:0,settings:{detail:'basic'}});
  assert(!pools.visible);assert(guides.visible);
  assert.equal(pose.highlight,5);
  const cart=model.root.getObjectByName('carro'),h=cart.position.x;
  model.update(camera,null,{dt:0});assert.equal(cart.position.x,h);
  model.update(camera,null,{dt:.2});assert.notEqual(cart.position.x,h);
  camera.position.set(150,2,32);model.update(camera,null,{});
  assert(!model.root.getObjectByName('detalhes').visible);
  camera.position.set(0,1,0);model.update(camera,null,{});assert(!model.root.visible);
  assert(model.root.children.length<=10);
  model.dispose();assert.equal(scene.children.length,0);
 }
});
test('Realocar a sede com contrato em curso troca os destinos sem trocar a empresa',()=>{
 const c=make(legacy()),v=c.publicRoads.atlas,p=v.ports[0],o=c.atlasOrder(),r=c.regions[0];
 assert(c.acceptAtlasOrder(o.serial));assert(c.build('belt',p.connect.x,p.connect.z,p.dir).ok);
 c.grid[c.idx(p.connect.x,p.connect.z)].item=o.product;c.tick();c.tick();
 const s=c.exportState();
 for(let turn=0;turn<4;turn++){
  let next;
  search:for(let x=r.x+12;x<r.x+52;x++)for(let z=r.z+12;z<r.z+52;z++){
   const pose=atlasPose({x,z,turn},c.idx);
   if([...pose.lot,...Array.from({length:13},(_,j)=>point(pose,j-6,1)).map(p=>c.idx(p.x,p.z)),...pose.ports.map(p=>point(pose,p.local.x,2)).map(p=>c.idx(p.x,p.z))].every(i=>
    !c.grid[i]&&!c.waterAt(i)&&c.land[i]==null&&!c.publicRoads.mask[i]&&!v.lot.has(i))){
    next={x,z,turn};break search;
   }
  }
  assert(next);const m=make(s,next);
  assert.equal(m.atlasOrder().delivered,1);assert.equal(m.atlasOrder().serial,o.serial);
  assert(!m.canConnectInput(p.index,p.dir));
  for(const {connect,cell,index,dir} of m.publicRoads.atlas.ports){
   assert(m.canConnectInput(index,dir,o.product));assert(m.buildBeltPath([connect,cell]).ok);
   m.grid[m.idx(connect.x,connect.z)].item=o.product;
  }
  m.tick();m.tick();assert.equal(m.atlasOrder().delivered,4);
  assert.deepEqual(site(reload(m).exportState()).atlas,next);
 }
});


test('Save sem sede e save com construção na área antiga mantêm o mapa do jogador',()=>{
 const state=legacy(),prior=site(state);
 const without=structuredClone(state);
 without.villageRoads.sites=without.villageRoads.sites.filter(s=>s.id!==0);
 const standalone=make(without);
 assert(standalone.publicRoads.atlas);assert(site(standalone.exportState()).standalone);
 reload(standalone);
 const occupied=make(state);
 const oldPose=occupied.publicRoads.atlas,p=oldPose.ports[1].cell;
 const nearby=oldPose.ports[1].connect;
 assert(occupied.build('belt',nearby.x,nearby.z,1).ok);
 const before=occupied.exportState();
 const from=occupied.idx(nearby.x,nearby.z),to=occupied.idx(p.x,p.z);
 before.grid[to]=before.grid[from];before.grid[from]=null;
 delete site(before).atlas;
 const after=make(before);
 assert.equal(site(after.exportState()).x,prior.x);
 assert(!after.publicRoads.atlas.lot.has(to));assert.equal(after.grid[to].type,'belt');
 assert.deepEqual(after.exportState().grid,before.grid);
 assert.deepEqual(after.publicRoads.spine,before.villageRoads.spine);
 reload(after);
});
