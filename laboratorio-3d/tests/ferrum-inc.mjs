import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {companySites,createVillageRoads} from '../village-roads-001.js';
import {createEnvironment} from '../environment-037.js';
import {createFerrum} from '../ferrum-inc-001.js';
import {selectFerrumFit,selectFerrumSign,FERRUM_ID,FERRUM_SIZE,LOT,FERRUM_SOLIDS} from '../ferrum-site-001.js';
import {CRANE,LOAD_SWEEP,VEHICLE_SWEEP,sampleCrane,sampleForklift} from '../ferrum-motion-001.js';

function make(seed,state){
 const random=Math.random;
 Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
 try{return createFabrik3DCore({empty:true,size:192,roadPlanner:createVillageRoads,state});}
 finally{Math.random=random;}
}
const camera=new T.PerspectiveCamera(65,1.6,.03,260);
const frustum=new T.Frustum(),vp=new T.Matrix4();
function view(x,y,z,x2,y2,z2){
 camera.position.set(x,y,z);camera.lookAt(x2,y2,z2);camera.updateMatrixWorld(true);
 frustum.setFromProjectionMatrix(vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
}
test('FERRUM mantém o único ID 2 e não altera nenhuma referência persistida ou rodovia',()=>{
 assert.equal(companySites[2][0],'FERRUM.INC');
 let full=0;
 for(let seed=0;seed<16;seed++){
  const original=make(seed),s=original.exportState(),loaded=make(900+seed,s),road=loaded.publicRoads,site=road.sites.find(p=>p.id===2);
  assert.deepEqual(loaded.exportState(),s);assert.equal(road.sites.filter(p=>p.id===2).length,1);
  assert.deepEqual(road.snapshot(),original.publicRoads.snapshot());assert(road.allows(loaded.idx(site.x,site.z)));
  const fit=selectFerrumFit(loaded,site,road);
  assert(fit,'sem terreno completo na semente '+seed);
  assert.equal(fit.lot.size,96);full++;
  const coords=[...fit.lot].map(i=>loaded.coords(i));
  const w=Math.max(...coords.map(p=>p.x))-Math.min(...coords.map(p=>p.x))+1;
  const d=Math.max(...coords.map(p=>p.z))-Math.min(...coords.map(p=>p.z))+1;
  assert.deepEqual([w,d].sort((a,b)=>a-b),[8,12]);
  for(const i of fit.clear){assert.equal(road.mask[i],0);assert.equal(loaded.grid[i],null);assert.equal(loaded.land[i],null);assert(!loaded.waterAt(i));}
 }
 assert.equal(full,16);
});
test('lote não toma construções/jazidas, veículos, área protegida ou estrada',()=>{
 const c=make(4),road=c.publicRoads,site=road.sites.find(p=>p.id===2),fit=selectFerrumFit(c,site,road);
 assert(fit);
 const i=fit.lot.values().next().value;
 const shot=JSON.stringify(road.snapshot()),blocked={...road,protectedAreas:[{x:site.x,z:site.z,r:26}]};
 assert.equal(selectFerrumFit(c,site,blocked),null);
 const fauxGrid=c.grid.slice();fauxGrid[i]={type:'belt'};
 const moved=selectFerrumFit({...c,grid:fauxGrid},site,road);
 assert(!moved||(!moved.lot.has(i)&&moved.lot.size===96));
 const detail=selectFerrumFit(c,site,road);
 const theta=detail.yaw,sx=Math.sin(theta),sz=Math.cos(theta);
 const wx=detail.x+2.7*sx,wz=detail.z+2.7*sz;
 const parked=selectFerrumFit({...c,fleet:{vehicles:[{x:wx,z:wz}]}},site,road);
 assert(!parked||parked.lot.size===96);
 assert.equal(JSON.stringify(road.snapshot()),shot);
});
test('fábrica tem entrada livre, paredes sólidas e anima apenas no enquadramento',()=>{
 const scene=new T.Scene(),plant=createFerrum(scene);
 plant.setPose({x:150,z:32,scale:1});
 assert(plant.blocks(152.56,38.35,.22));
 assert.equal(plant.root.scale.y,FERRUM_SIZE.heightScale);
 assert(6.63*plant.root.scale.y>.92*10);
 assert(Math.abs(plant.root.scale.x)*(LOT.right-LOT.left)===12);
 assert.equal(plant.root.scale.z*LOT.back,8);
 assert(!plant.blocks(150,31.2,.32)&&!plant.blocks(150,32.4,.18));
 assert(plant.blocks(144.20,36,.2));
 const count=()=>{let m=0;plant.root.traverse(o=>m+=Number(!!o.isInstancedMesh));return m;};
 const initial=count();
 view(153,12,18,150,2,37);
 plant.update(camera,frustum,{dt:.016,night:.85,settings:{detail:'high',particles:'high',lights:true}});
 assert(plant.stats().shown&&plant.stats().updates===1&&plant.stats().particles>20);
 plant.update(camera,frustum,{dt:0,night:1,settings:{detail:'high',particles:'high',lights:true}});
 assert.equal(plant.stats().updates,1);
 view(153,8,18,153,8,-20);
 plant.update(camera,frustum,{dt:.042});
 assert(!plant.stats().shown);assert.equal(plant.stats().updates,1);
 plant.setPose({x:30,z:51,scale:.7,yaw:Math.PI*.50});
 assert.equal(count(),initial);assert(!plant.blocks(150,38,.2));assert(plant.blocks(35.5,49,.22));
});
test('ambiente integrado mantém passagem da moto e não muda dados industriais',()=>{
 const c=make(9),state=c.exportState(),scene=new T.Scene(),env=createEnvironment(scene,new T.Mesh(),new T.GridHelper());
 env.sync(c);const v=scene.getObjectByName('ferrum_inc');assert(v&&v.userData.siteId===FERRUM_ID);
 const site=c.publicRoads.sites.find(p=>p.id===2);
 assert(!c.fleet.collision.blocked(site.x,site.z,.21));
 assert.deepEqual(c.exportState(),state);
 env.sync(c);assert.equal(scene.getObjectByName('ferrum_inc'),v);
});

test('ciclos completos: garfos e carga passam longe dos obstáculos e da ponte',()=>{
 const low=[
  ...FERRUM_SOLIDS,
  [-4.38,-3.55,3.53,6.61],[-1.99,-1.18,3.53,6.61], // esteiras dos portões
  [-3.14,-1.87,1.76,3.32],[-2.0,-1.04,2.77,3.47], // estoque do lado esquerdo
  [1.52,2.54,.57,1.44],[3.89,4.66,2.00,2.55] // pilhas do lado direito
 ];
 const hit=(a,b)=>a[0]<b[1]&&a[1]>b[0]&&a[2]<b[3]&&a[3]>b[2];
 const a={},b={},c={},v=VEHICLE_SWEEP;
 const box=p=>[p.x-v.halfWidth,p.x+v.halfWidth,p.z-v.back,p.z+v.front];
 for(let t=0;t<391;t+=.025){
  sampleForklift(0,t,a);sampleForklift(1,t,b);sampleCrane(t,c);
  for(const p of [a,b])assert(!low.some(o=>hit(box(p),o)),'rota atravessou sólido em '+t);
  assert(!hit(box(a),box(b)));
  const bottom=CRANE.trolleyY-c.depth-.14-.05,top=bottom+LOAD_SWEEP.top+.05;
  assert(bottom>v.top+.4,'a carga invade o tráfego térreo');
  assert(top<CRANE.railY-.1,'a carga invade a treliça');
  const extent=Math.hypot(LOAD_SWEEP.halfWidth,LOAD_SWEEP.halfDepth);
  assert(c.x-extent>-.1&&c.x+extent<3.55&&c.z+extent<7.55,'a carga invade um galpão ou alto-forno');
 }
});
