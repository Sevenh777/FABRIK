import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import * as THREE from 'three';
import {buildRoadSurface} from '../road-surface-001.js';
import {environmentMath,createEnvironment} from '../environment-037.js';
import {forestSite} from '../forest-relic-001.js';
import {chooseEtherOfficeSite} from '../ether-office-site-001.js';
import {eterSignSite} from '../eter-sign-001.js';
import {chooseEterLabSite} from '../eter-lab-site-001.js';

function make(seed,state,sandbox=false){
 const random=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return createFabrik3DCore({size:192,empty:true,state,sandbox,roadPlanner:(w,s)=>createVillageRoads(w,s,
   [[forestSite(w),10],[chooseEtherOfficeSite(w,environmentMath),12],[eterSignSite(w),5],[chooseEterLabSite(w,environmentMath),11]]
    .filter(([p])=>p).map(([p,r])=>({...p,r})))});
 }finally{Math.random=random;}
}
test('48 mapas novos: acesso seco e conectado e quatro células livres em cada esteira',()=>{
 const sizes={};let count=0;
 for(let seed=0;seed<48;seed++){
  const a=make(seed,undefined,seed%5===0),road=a.publicRoads,t=road.timber,site=road.sites.find(p=>p.id===3);
  assert(t&&site?.timber,'TIMBER sem terreno válido na semente '+seed);
  const {x,z}=site,gate=a.idx(x,z),front=t.approach[0];
  assert(road.spine.includes(gate),'portão não pertence à malha');
  assert.equal(t.approach.length,1,'o pavimento não chega até o portão');
  assert.equal(road.mask[front],1);assert(!a.waterAt(front));
  const p=a.coords(front);
  assert(Math.abs(x-p.x)+Math.abs(z-p.z)===1,'rua e portão se tocaram apenas na diagonal');
  assert(road.allows(front));assert(a.fleet.collision.fits({type:'trail',x:p.x,z:p.z,yaw:t.turn*Math.PI/2}));
  assert.equal(a.grid.filter(m=>m?.type==='lumberyard').length,1);
  assert.equal(a.regions[3].owned,false);
  assert.equal(t.sizeX,site.timber.size);assert.equal(t.sizeZ,site.timber.size);
  sizes[t.sizeX]=(sizes[t.sizeX]||0)+1;
  for(const port of t.ports)for(let j=0;j<4;j++){
   const i=a.idx(port.connect.x,port.connect.z+j);count++;
   assert.equal(a.land[i],null,'jazida à frente da entrada '+seed);
   assert.equal(a.grid[i],null);assert(!a.waterAt(i));assert(!road.mask[i]&&!road.buildings[i]);
   assert(!t.lot.has(i));
  }
  if(seed%8===0){
   const saved=a.exportState(),b=make(seed+101,saved,seed%5===0);
   assert.deepEqual(b.exportState(),saved);
   assert.deepEqual(b.publicRoads.timber.ports,t.ports);
  }
 }
 console.log({maps:48,sizes,clearCells:count});
});
test('mapa novo: três esteiras edificáveis e vendas reais após liberar a região',()=>{
 const a=make(3),t=a.publicRoads.timber;
 const s=a.exportState();s.cash=125000;s.kit.belt=32;
 const b=make(9,s);
 assert(b.unlockRegion(3).ok);
 const types=['plank','pallet','woodpanel'];
 for(let n=0;n<3;n++){
  const p=t.ports[n],{x,z}=p.connect;
  assert(b.buildBeltPath([{x,z:z+2},{x,z:z+1},{x,z},p.cell],3).ok);
  b.grid[b.idx(x,z+1)].item=types[n];
 }
 for(let j=0;j<45;j++)b.tick();
 for(const k of types)assert.equal(b.marketSales()[k]?.auto,1);
 assert.equal(b.lumberOrder().accepted,false);
});

test('com o cenário renderizável, a moto sai da estrada e passa pelo portão da TIMBER',()=>{
 const a=make(14),t=a.publicRoads.timber,env=createEnvironment(new THREE.Scene(),new THREE.Mesh(),new THREE.GridHelper());
 env.sync(a);
 const from=a.coords(t.approach[0]),yaw=t.turn*Math.PI/2;
 for(let j=0;j<=15;j++){
  const p=j/15,x=from.x+(t.gate.x-from.x)*p,z=from.z+(t.gate.z-from.z)*p;
  assert(a.fleet.collision.fits({type:'trail',x,z,yaw}),JSON.stringify({x,z}));
 }
});

test('se não houver lote válido, refaz só o mapa novo em vez de lançar uma TIMBER inacessível',()=>{
 let attempts=0;
 const core=createFabrik3DCore({empty:true,size:192,roadPlanner:(w,s)=>createVillageRoads(
  ++attempts===1?{...w,placeTimber:null}:w,s)});
 assert.equal(attempts,2);
 assert(core.publicRoads.timber?.approach.length===1);
});

test('o piso da rua encosta visualmente no portão, não termina num bico arredondado',()=>{
 const a=make(11),t=a.publicRoads.timber,site=a.publicRoads.sites.find(s=>s.id===3);
 const borderX=site.x-1.5*site.timber.mirror;
 let touches=false;
 for(const chunk of buildRoadSurface(a))for(let i=0;i<chunk.points.length;i+=3){
  if(Math.abs(chunk.points[i]-borderX)<.001&&Math.abs(chunk.points[i+2]-t.gate.z)<.45){touches=true;break;}
 }
 assert(touches);
});
