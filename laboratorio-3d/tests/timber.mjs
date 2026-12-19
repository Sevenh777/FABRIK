import assert from 'node:assert/strict';
import test from 'node:test';
import * as THREE from 'three';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads,companySites} from '../village-roads-001.js';
import {findTimber,TIMBER_GATE,TIMBER_PORTS,point,timberPorts} from '../timber-site-001.js';
import {AISLES,TIMBER_SOLIDS,shuttle,CUT,cutState} from '../timber-motion-001.js';
import {createTimber,makeTimberLegacyDock} from '../timber-inc-001.js';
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
test('TIMBER: área real, instalação única, estradas e compatibilidade de saves',()=>{
 let complete=0;
 for(let seed=0;seed<24;seed++){
  const c=model(seed),state=c.exportState(),restored=model(seed+100,state),r=restored.publicRoads,t=r.timber;
  assert.deepEqual(restored.exportState(),state);
  const mill=restored.grid.findIndex(m=>m?.type==='lumberyard');
  assert.equal(restored.grid.filter(m=>m?.type==='lumberyard').length,1);
  assert.equal(companySites[3][0],'TIMBER');
  if(!t)continue;complete++;
  assert.equal(restored.grid[t.owner],restored.grid[mill]);assert.deepEqual(t.anchor,c.coords(mill));
  assert.equal(t.lot.size,144);assert.equal(t.ports.length,3);
  const tiles=[...t.lot].map(i=>restored.coords(i)),xs=tiles.map(p=>p.x),zs=tiles.map(p=>p.z);
  assert.equal(Math.max(...xs)-Math.min(...xs)+1,12);assert.equal(Math.max(...zs)-Math.min(...zs)+1,12);
  for(const i of t.lot){assert(!r.mask[i]&&r.allows(i));assert.equal(c.grid[i],null);assert.equal(c.land[i],null);assert(!c.waterAt(i));}
  assert(r.mask[t.approach.at(-1)]);
  for(const p of t.ports){
   assert(t.lot.has(c.idx(p.cell.x,p.cell.z)));
   assert(!t.clear.has(-1)&&!t.lot.has(c.idx(p.connect.x,p.connect.z)));
   assert.equal(p.height,.26);assert(!p.enabled);
  }
 }
 console.log('24 mapas com proteção narrativa; lotes completos: '+complete);
 assert(complete>=20);
});
test('terreno preservado: reserva e aproximação não tomam construções e jazidas',()=>{
 const c=model(0),road=c.publicRoads,t=road.timber;assert(t);
 const i=[...t.lot][30],{x,z}=c.coords(i);
 assert.match(c.plan('belt',x,z).reason,/TIMBER/);
 const grid=c.grid.slice();grid[i]={type:'belt',dir:0,item:null};
 const repl=findTimber({...c,grid},road);
 assert(!repl||!repl.lot.has(i));
 assert.equal(findTimber(c,{...road,protectedAreas:[{...t.anchor,r:64}]}),null);
});
test('porta futura: conecta fisicamente à célula externa, retém carga e não migra a lógica comercial',()=>{
 const base=model(0),st=base.exportState();
 st.regions=st.regions.map(()=>true);st.kit.belt=99;st.cash=25000;
 const c=model(0,st),t=c.publicRoads.timber;assert(t);
 const before=c.lumberOrder(),p=t.ports[0];
 assert(c.canConnectInput(c.idx(c.coords(before.index).x+2,c.coords(before.index).z+4),3));
 const i=c.idx(p.connect.x,p.connect.z);
 assert(c.build('belt',p.connect.x,p.connect.z,p.dir).ok);
 c.grid[i].item='plank';
 for(let j=0;j<12;j++)c.tick();
 assert.equal(c.grid[i].item,'plank');assert.equal(c.getCash(),25000);
 assert.equal(c.lumberOrder().delivered,before.delivered);
 const save=c.exportState(),reopened=model(10,save);
 assert.equal(reopened.grid[i].item,'plank');assert.deepEqual(reopened.publicRoads.timber.ports,t.ports);
 assert.equal(reopened.grid.filter(m=>m?.type==='lumberyard').length,1);
 assert.deepEqual(reopened.exportState(),save);
 const order=reopened.lumberOrder(),legacy=reopened.coords(order.index),ix=reopened.idx(legacy.x+2,legacy.z+5);
 assert(reopened.acceptLumberOrder(order.serial));
 assert(reopened.build('belt',legacy.x+2,legacy.z+5,3).ok);
 reopened.grid[ix].item=order.product;
 for(let j=0;j<12;j++)reopened.tick();
 assert.equal(reopened.lumberOrder().delivered,1);
 assert.equal(reopened.grid[ix].item,null);
 assert.equal(reopened.grid[i].item,'plank');
 assert.equal(reopened.getCash(),25000);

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
  const road=point(t,xo,TIMBER_GATE.z);assert(!c.fleet.collision.blocked(road.x,road.z,.20));
 }
 for(let j=0;j<=38;j++){
  const road=point(t,TIMBER_GATE.x,12.7-j*.06),yaw=t.turn*Math.PI/2;
  assert(c.fleet.collision.fits({type:'trail',...road,yaw}),JSON.stringify(road));
 }
 assert.deepEqual(c.exportState(),model(1,c.exportState()).exportState());
 const custom=new THREE.Scene(),a=createTimber(custom,c,t),frustum={intersectsBox:()=>true},camera=new THREE.PerspectiveCamera();
 a.setPose({...t,x:132.5,z:41.5,turn:1,cos:0,sin:1});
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
 makeTimberLegacyDock().traverse(o=>assert(!o.material?.map));
 timber.dispose();
});

test('As três esteiras laterais têm vão de carga livre sob o galpão',()=>{
 const core=model(0),scene=new THREE.Scene(),timber=createTimber(scene,core,core.publicRoads.timber);
 timber.setPose({x:30,z:40,turn:0});scene.updateMatrixWorld(true);
 const direction=new THREE.Vector3(1,0,0);
 for(const port of TIMBER_PORTS)for(const height of [.42,.70,.95])for(const u of [-.22,0,.22]){
  const ray=new THREE.Raycaster(new THREE.Vector3(29.7,height,40+port.local.z+u),direction,0,2.4);
  assert.equal(ray.intersectObject(timber.staticGroup,true).length,0,'obstáculo no vão de '+port.id);
 }
 timber.dispose();
});
