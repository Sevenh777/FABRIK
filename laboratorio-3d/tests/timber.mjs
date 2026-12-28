import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads,companySites} from '../village-roads-001.js';
import {findTimber,previousTimberFit,TIMBER_GATE,TIMBER_PORTS,point,timberPorts} from '../timber-site-001.js';
import {AISLES,TIMBER_SOLIDS,shuttle,CUT,cutState} from '../timber-motion-001.js';
import {createTimber,makeTimberPortInspector} from '../timber-inc-001.js';
import {createEnvironment,environmentMath} from '../environment-037.js';
import {forestSite} from '../forest-relic-001.js';
import {chooseEtherOfficeSite} from '../ether-office-site-001.js';
import {eterSignSite} from '../eter-sign-001.js';
import {chooseEterLabSite} from '../eter-lab-site-001.js';
const model=(seed,state,withRoads=true)=>{
 const restore=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return createFabrik3DCore({progression:false,size:192,empty:true,state,roadPlanner:withRoads?(w,s)=>createVillageRoads(w,s,
   [[forestSite(w),10],[chooseEtherOfficeSite(w,environmentMath),12],[eterSignSite(w),5],[chooseEterLabSite(w,environmentMath),11]]
    .filter(([p])=>p).map(([p,r])=>({...p,r}))):null});
 }finally{Math.random=restore;}
};
test('24 mapas: as únicas três entradas ativas são as células da madeireira do save',()=>{
 const sizes={};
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
  const dim=t.sizeX+'×'+t.sizeZ;sizes[dim]=(sizes[dim]||0)+1;
  assert.equal(t.lot.size,t.sizeX*t.sizeZ);
  assert(!Object.hasOwn(t,'linked')&&!Object.hasOwn(t,'link'));
  for(const i of t.lot){
   const g=c.grid[i];assert(!c.waterAt(i));
   assert(!g||i===mill||g.owner===mill);
  }
  const scene=new THREE.Scene(),plant=createTimber(scene,r,t);scene.updateMatrixWorld(true);
  assert.equal(scene.children.length,1);
  assert.equal(scene.children[0].name,'timber');
  assert.equal(plant.intakeGroup.parent,plant.root);
  for(const port of t.ports){
   const p=point(t,port.local.x,port.local.z);
   assert.deepEqual(p,port.cell);
   for(const h of [.43,.70,.95]){
    const start=point(t,-.28,port.local.z),direction=new THREE.Vector3(t.cos,0,-t.sin);
    const ray=new THREE.Raycaster(new THREE.Vector3(start.x,h,start.z),direction,0,t.intakeDepth+.20);
    assert.equal(ray.intersectObject(plant.root,true).length,0,'vão do item '+port.id);
   }
  }
  plant.dispose();
 }
 console.log({sizes});
});
test('terreno protegido: o mesmo modelo se adapta no local sem deslocar entradas',()=>{
 const c=model(0),road=c.publicRoads,t=road.timber;
 const compact=findTimber(c,{...road,protectedAreas:[{...t.anchor,r:64}]});
 assert.equal(compact?.size,5);
 assert.deepEqual(compact.ports.map(p=>p.cell),t.ports.map(p=>p.cell));
 assert.equal(compact.lot.size,25);
 const i=[...t.lot].find(i=>!c.grid[i]);
 if(i===undefined)return;
 const {x,z}=c.coords(i);assert.match(c.plan('belt',x,z).reason,/TIMBER/);
 const grid=c.grid.slice();grid[i]={type:'belt',dir:0,item:null};
 const fitted=findTimber({...c,grid},road);
 assert(!fitted.lot.has(i));
});
test('3 entradas ativas: catálogo, contrato, rejeição de minério e reabertura do save',()=>{
 const base=model(0),st=base.exportState();
 st.regions=st.regions.map(()=>true);st.kit.belt=99;st.cash=25000;
 const c=model(0,st),t=c.publicRoads.timber,order=c.lumberOrder();
 const i=t.ports.map(p=>{
  const k=c.idx(p.cell.x,p.cell.z);
  for(const k2 of ['plank','pallet','woodspool','plywood','woodpanel'])assert(c.canConnectInput(k,3,k2));
  assert(!c.canConnectInput(k,3,'iron'));assert(!c.canConnectInput(k,0,'plank'));
  assert(c.build('belt',p.connect.x,p.connect.z,p.dir).ok);
  return c.idx(p.connect.x,p.connect.z);
 });
 // In the absence of an active contract every lane must sell normal goods,
 // with exactly one sale per item and no award of company reputation.
 const products=['plank','pallet','woodspool'];
 for(const [n,k] of products.entries())c.grid[i[n]].item=k;
 for(let j=0;j<30;j++)c.tick();
 assert(!c.lumberOrder().accepted);assert.equal(c.lumberOrder().rep,order.rep);
 const sales=c.marketSales();
 let revenue=0;
 for(const k of products){assert.equal(sales[k].auto,1);revenue+=sales[k].revenue;}
 assert.equal(c.getCash(),25000+revenue);
 assert(c.acceptLumberOrder(order.serial));
 const acceptedAt=c.getCash();
 c.grid[i[0]].item=order.product;c.grid[i[1]].item='pallet';c.grid[i[2]].item='iron';
 for(let j=0;j<30;j++)c.tick();
 assert.equal(c.lumberOrder().delivered,1);
 assert.equal(c.grid[i[0]].item,null);assert.equal(c.grid[i[1]].item,null);assert.equal(c.grid[i[2]].item,'iron');
 assert(c.getCash()>acceptedAt);
 const save=c.exportState(),r=model(10,save);
 assert.deepEqual(r.exportState(),save);
 assert.deepEqual(r.publicRoads.timber.ports,t.ports);
 assert.equal(r.lumberOrder().delivered,1);assert.equal(r.grid[i[2]].item,'iron');
 // Rejection has been verified across a reload. Free this test lane for
 // contract products too, then finish the same contract over all three.
 r.grid[i[2]].item=null;
 const beforeReward=r.getCash(),paid=r.lumberOrder().paid;assert(paid>0);
 for(let n=1;n<order.quantity;n++){
  r.grid[i[n%3]].item=order.product;
  for(let j=0;j<13;j++)r.tick();
 }
 assert.equal(r.getCash(),beforeReward+order.reward+order.bonus-paid);
 assert.equal(r.lumberOrder().completed,order.completed+1);
 assert(r.lumberOrder().rep>order.rep);
});
test('moto estacionada na antiga área pública da TIMBER continua carregando sem ser movida',()=>{
 const base=model(0),s=base.exportState(),road=base.publicRoads,old=previousTimberFit(base,road);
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
 assert.equal(model(0,c.exportState()).publicRoads.timber.size,t.size);
 assert.deepEqual(c.exportState(),model(1,c.exportState()).exportState());
 const custom=new THREE.Scene(),a=createTimber(custom,c,t),frustum={intersectsBox:()=>true},camera=new THREE.PerspectiveCamera();
 a.setPose({...t,x:132.5,z:41.5,turn:1,mirror:1});
 assert(!a.blocks(150,30,.13));
 const rotated=timberPorts({x:132.5,z:41.5,turn:1,cos:0,sin:1});
 assert.equal(rotated[0].id,TIMBER_PORTS[0].id);assert.deepEqual(rotated[0].cell,{x:134,z:41});
 assert.deepEqual(rotated[0].connect,{x:134,z:42});assert.equal(rotated[0].dir,3);
 camera.position.set(134,2,38);const age=a.animables[0].state.at;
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

test('A entrada conserva a única placa TIMBER, sem modelo de doca legada',()=>{
 const core=model(0),scene=new THREE.Scene(),timber=createTimber(scene,core,core.publicRoads.timber);
 const plaque=[];
 timber.root.traverse(o=>{if(o.material?.name==='timber-gate-sign')plaque.push(o);});
 assert.equal(plaque.length,1);
 assert.equal(plaque[0].count,1);
 const pose=new THREE.Matrix4();
 plaque[0].getMatrixAt(0,pose);
 const p=new THREE.Vector3().setFromMatrixPosition(pose);
 assert(Math.abs(p.x-TIMBER_GATE.x)<.06&&Math.abs(p.z-TIMBER_GATE.z)<.25);
 assert.equal(makeTimberPortInspector().material.colorWrite,false);
 timber.dispose();
});
