import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads,companySites} from '../village-roads-001.js';
import {findTimber,findAnchoredTimber,TIMBER_GATE,TIMBER_PORTS,point,anchoredPoint,timberPorts} from '../timber-site-001.js';
import {AISLES,TIMBER_SOLIDS,shuttle,CUT,cutState} from '../timber-motion-001.js';
import {createTimber,makeTimberIntake} from '../timber-inc-001.js';
import {createEnvironment,environmentMath} from '../environment-037.js';
import {forestSite} from '../forest-relic-001.js';
import {chooseEtherOfficeSite} from '../ether-office-site-001.js';
import {eterSignSite} from '../eter-sign-001.js';
import {chooseEterLabSite} from '../eter-lab-site-001.js';
const model=(seed,state,withRoads=true)=>{
 const restore=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return createFabrik3DCore({size:192,empty:true,state,roadPlanner:withRoads?(w,s)=>createVillageRoads(w,s,
   [[forestSite(w),10],[chooseEtherOfficeSite(w,environmentMath),12],[eterSignSite(w),5],[chooseEterLabSite(w,environmentMath),11]]
    .filter(([p])=>p).map(([p,r])=>({...p,r}))):null});
 }finally{Math.random=restore;}
};
test('24 mapas: as únicas três entradas ativas são as células da madeireira do save',()=>{
 let complete=0,linked=0,compacts=0;
 for(let seed=0;seed<24;seed++){
  const c=model(seed),save=c.exportState(),r=model(seed+100,save),t=r.publicRoads.timber;
  assert.deepEqual(r.exportState(),save);
  const mill=r.grid.findIndex(m=>m?.type==='lumberyard'),p=r.coords(mill);
  assert.equal(r.grid.filter(m=>m?.type==='lumberyard').length,1);
  assert.equal(companySites[3][0],'TIMBER');
  assert(t);assert.equal(t.owner,mill);assert.deepEqual(t.anchor,p);
  for(const [i,v] of t.ports.entries()){
   assert.deepEqual(v.cell,{x:p.x+1+i,z:p.z+4});
   assert.deepEqual(v.connect,{x:p.x+1+i,z:p.z+5});
   assert.equal(v.dir,3);assert.equal(v.height,.26);assert(v.enabled);
   assert(t.lot.has(c.idx(v.cell.x,v.cell.z)));
   assert(!t.lot.has(c.idx(v.connect.x,v.connect.z)));
  }
  if(t.compact)compacts++;
  else {
   complete++;if(t.linked)linked++;
   assert.equal(t.lot.size,t.linked?169:144);
   for(const i of t.lot){
    const g=c.grid[i];assert(!c.waterAt(i)&&!c.publicRoads.mask[i]);
    assert(!g||i===mill||g.owner===mill);
   }
   for(const i of t.linkCells??[])assert(!c.grid[i]&&c.land[i]===null&&!c.waterAt(i));
  }
 }
 console.log({complete,linked,compacts});
 assert(complete>0&&linked>0);
});
test('terreno protegido: se não couber expansão a TIMBER fica compacta, sem deslocar entradas',()=>{
 const c=model(0),road=c.publicRoads,t=road.timber;
 const compact=findAnchoredTimber(c,{...road,protectedAreas:[{...t.anchor,r:64}]});
 assert(compact?.compact);
 assert.deepEqual(compact.ports.map(p=>p.cell),t.ports.map(p=>p.cell));
 assert.equal(compact.lot.size,25);
 const i=[...t.linkCells??[]][0];
 if(i===undefined)return;
 const {x,z}=c.coords(i);assert.match(c.plan('belt',x,z).reason,/TIMBER/);
 const grid=c.grid.slice();grid[i]={type:'belt',dir:0,item:null};
 const fitted=findAnchoredTimber({...c,grid},road);
 assert(!fitted.lot.has(i)&&!fitted.linkCells?.has(i));
});
test('3 entradas ativas: catálogo, contrato, rejeição de minério e reabertura do save',()=>{
 const base=model(0),st=base.exportState();
 st.regions=st.regions.map(()=>true);st.kit.belt=99;st.cash=25000;
 const c=model(0,st),t=c.publicRoads.timber,order=c.lumberOrder();
 assert(c.acceptLumberOrder(order.serial));
 const i=t.ports.map(p=>{
  const k=c.idx(p.cell.x,p.cell.z);
  for(const k2 of ['plank','pallet','woodspool','plywood','woodpanel'])assert(c.canConnectInput(k,3,k2));
  assert(!c.canConnectInput(k,3,'iron'));assert(!c.canConnectInput(k,0,'plank'));
  assert(c.build('belt',p.connect.x,p.connect.z,p.dir).ok);
  return c.idx(p.connect.x,p.connect.z);
 });
 c.grid[i[0]].item=order.product;c.grid[i[1]].item='pallet';c.grid[i[2]].item='iron';
 for(let j=0;j<30;j++)c.tick();
 assert.equal(c.lumberOrder().delivered,1);
 assert.equal(c.grid[i[0]].item,null);assert.equal(c.grid[i[1]].item,null);assert.equal(c.grid[i[2]].item,'iron');
 assert(c.getCash()>25000);
 const save=c.exportState(),r=model(10,save);
 assert.deepEqual(r.exportState(),save);
 assert.deepEqual(r.publicRoads.timber.ports,t.ports);
 assert.equal(r.lumberOrder().delivered,1);assert.equal(r.grid[i[2]].item,'iron');
 for(let n=1;n<order.quantity;n++){
  r.grid[i[n%2]].item=order.product;
  for(let j=0;j<13;j++)r.tick();
 }
 assert.equal(r.lumberOrder().completed,order.completed+1);
 assert(r.lumberOrder().rep>order.rep);
});
test('moto estacionada na antiga área pública da TIMBER continua carregando sem ser movida',()=>{
 const base=model(0),s=base.exportState(),road=base.publicRoads,old=findTimber(base,road.sites?road:{});
 assert(old);
 const i=[...old.lot].find(i=>{
  const {x,z}=base.coords(i);
  return !road.allows(i)&&old.lot.has(base.idx(x,z+1))&&old.lot.has(base.idx(x,z-1));
 });assert(i!==undefined);
 const {x,z}=base.coords(i);
 s.vehicles=[{id:1,type:'trail',x,z,yaw:0,fuel:4,distance:12}];
 const r=model(100,s);
 assert.deepEqual(r.exportState().vehicles,s.vehicles);
});
test('20 ciclos completos: chassis, garfos, carga, braço e estacas não atravessam sólidos nem outros veículos',()=>{
 const overlap=(a,b)=>a[0]<b[2]&&a[2]>b[0]&&a[1]<b[3]&&a[3]>b[1];
 const tmp={};
 for(let t=0;t<840;t+=.025){
  const boxes=AISLES.map(s=>{
   const p=shuttle(s,t,tmp),a=p.at-s.back,b=Math.max(p.at+s.front,p.cargo+.25);
   if(p.cargoY)assert.equal(p.cargo,p.at+s.reach);
   return s.axis==='x'?[a,s.cross-s.halfWidth,b,s.cross+s.halfWidth]:[s.cross-s.halfWidth,a,s.cross+s.halfWidth,b];
  });
  for(let i=0;i<boxes.length;i++){
   assert(!TIMBER_SOLIDS.some(b=>overlap(boxes[i],b)),'obstáculo em '+t+':'+i);
   assert(!boxes.slice(i+1).some(b=>overlap(boxes[i],b)),'veículos em '+t+':'+i);
  }
 }
 let prior=-1;
 for(let i=0;i<960;i++){
  const p=cutState(i*.01);assert(p.progress>=prior);prior=p.progress;
  if(p.progress>0&&p.progress<1)assert(Math.abs(p.z-CUT.z)<CUT.length*.5+1e-9);
 }
});
test('cena: dia/noite, liberação de recursos, colisões, LOD e pose girada',()=>{
 const c=model(0),t=c.publicRoads.timber;assert(t);
 const scene=new THREE.Scene(),env=createEnvironment(scene,new THREE.Mesh(),new THREE.GridHelper());
 env.sync(c);const m=scene.getObjectByName('timber');assert(m);assert.equal(scene.children.filter(v=>v.name==='timber').length,1);
 for(const xo of [7.25,7.50,7.75]){
  const road=anchoredPoint(t,xo,TIMBER_GATE.z);assert(!c.fleet.collision.blocked(road.x,road.z,.20));
 }
 for(let j=0;j<=38;j++){
  const road=anchoredPoint(t,TIMBER_GATE.x,12.7-j*.06),yaw=t.turn*Math.PI/2;
  assert(c.fleet.collision.fits({type:'trail',...road,yaw}),JSON.stringify(road));
 }
 assert.deepEqual(c.exportState(),model(1,c.exportState()).exportState());
 const custom=new THREE.Scene(),a=createTimber(custom,c,t),frustum={intersectsBox:()=>true},camera=new THREE.PerspectiveCamera();
 a.setPose({...t,x:132.5,z:41.5,turn:1,mirror:1});
 assert(!a.blocks(144,34,.13));assert(a.blocks(138,29.66,.17));
 const rotated=timberPorts({x:132.5,z:41.5,turn:1,cos:0,sin:1});
 assert.equal(rotated[0].id,TIMBER_PORTS[0].id);assert.deepEqual(rotated[0].cell,{x:134,z:41});
 assert.deepEqual(rotated[0].connect,{x:134,z:42});assert.equal(rotated[0].dir,3);
 camera.position.set(142,2,34);const age=a.animables[0].state.at;
 a.update(camera,frustum,{dt:.06,settings:{operational:0,lights:false,particles:'off'}});
 assert.notEqual(a.animables[0].state.at,age);
 camera.position.set(0,40,0);a.update(camera,frustum,{dt:.1});assert(!a.root.visible);
 let disposal=0;a.root.traverse(m=>{if(m.isInstancedMesh)m.addEventListener('dispose',()=>disposal++);});
 a.dispose();assert(disposal>0);assert.equal(custom.children.length,0);
});

test('save industrial com 1.100 esteiras mantém mapa, fábrica e contrato ao reabrir',()=>{
 const c0=model(0),state=c0.exportState();state.regions=state.regions.map(()=>true);
 state.cash=100000;state.kit.belt=1200;
 const c=model(0,state);assert(c.acceptLumberOrder(c.lumberOrder().serial));
 let n=0;
 for(const x0 of [70,130])for(let z=79;z<115&&n<1100;z++)for(let x=x0;x<x0+36&&n<1100;x++){
  const i=c.idx(x,z);
  if(c.land[i]!=null||c.publicRoads.mask[i])continue;
  if(c.build('belt',x,z,n%4).ok)n++;
 }
 assert.equal(n,1100);
 const save=c.exportState(),r=model(7,save);assert.deepEqual(r.exportState(),save);
 assert.deepEqual(c.publicRoads.timber.ports,r.publicRoads.timber.ports);
 assert.equal(r.lumberOrder().serial,c.lumberOrder().serial);
 for(let i=0;i<24;i++){c.tick();r.tick();}
 assert.deepEqual(c.exportState(),r.exportState());
});

test('A entrada conserva a única placa TIMBER; fachada e doca legada ficam sem placa',()=>{
 const core=model(0),scene=new THREE.Scene(),timber=createTimber(scene,core,core.publicRoads.timber);
 const plaque=[];
 timber.root.traverse(o=>{if(o.material?.name==='timber-gate-sign')plaque.push(o);});
 assert.equal(plaque.length,1);
 assert.equal(plaque[0].count,1);
 const pose=new THREE.Matrix4();
 plaque[0].getMatrixAt(0,pose);
 const p=new THREE.Vector3().setFromMatrixPosition(pose);
 assert(Math.abs(p.x-TIMBER_GATE.x)<.06&&Math.abs(p.z-TIMBER_GATE.z)<.25);
 makeTimberIntake(false).traverse(o=>assert.notEqual(o.material?.name,'timber-gate-sign'));
 timber.dispose();
});

test('As três esteiras laterais têm vão de carga livre sob o galpão',()=>{
 const core=model(0),scene=new THREE.Scene(),pose={...core.publicRoads.timber,ports:TIMBER_PORTS,linked:false};
 const timber=createTimber(scene,core,pose);
 timber.setPose({x:30,z:40,turn:0});scene.updateMatrixWorld(true);
 const direction=new THREE.Vector3(1,0,0);
 for(const port of TIMBER_PORTS)for(const height of [.42,.70,.95])for(const u of [-.22,0,.22]){
  const ray=new THREE.Raycaster(new THREE.Vector3(29.7,height,40+port.local.z+u),direction,0,2.4);
  assert.equal(ray.intersectObject(timber.staticGroup,true).length,0,'obstáculo no vão de '+port.id);
 }
 timber.dispose();
});

test('os vãos de carga ficam desimpedidos no pavilhão ligado e na TIMBER compacta',()=>{
 for(const compact of [false,true]){
  const root=makeTimberIntake(compact);root.updateMatrixWorld(true);
  for(let x=1;x<=3;x++)for(const v of [-.22,0,.22]){
   const ray=new THREE.Raycaster(new THREE.Vector3(x+v,.43,4.75),new THREE.Vector3(0,0,-1),0,2.48);
   assert.equal(ray.intersectObject(root,true).length,0);
  }
 }
});
