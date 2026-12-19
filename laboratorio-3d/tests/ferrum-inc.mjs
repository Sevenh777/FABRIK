import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {companySites,createVillageRoads} from '../village-roads-001.js';
import {createEnvironment} from '../environment-037.js';
import {createFerrum} from '../ferrum-inc-001.js';
import {selectFerrumFit,selectFerrumSign,FERRUM_ID} from '../ferrum-site-001.js';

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
  assert(fit||selectFerrumSign(loaded,site,road));
  if(!fit)continue;
  if(fit.scale>=.72)full++;
  for(const i of fit.clear){assert.equal(road.mask[i],0);assert.equal(loaded.grid[i],null);assert.equal(loaded.land[i],null);assert(!loaded.waterAt(i));}
 }
 assert(full>=4,`Só ${full} complexos tiveram escala superior a .72`);
});
test('lote não toma construções/jazidas, veículos, área protegida ou estrada',()=>{
 const c=make(4),road=c.publicRoads,site=road.sites.find(p=>p.id===2),fit=selectFerrumFit(c,site,road);
 assert(fit);
 const i=c.idx(site.x,site.z+3);
 const shot=JSON.stringify(road.snapshot()),blocked={...road,protectedAreas:[{x:site.x,z:site.z+4,r:4}]};
 assert.equal(selectFerrumFit(c,site,blocked),null);
 const fauxGrid=c.grid.slice();fauxGrid[i]={type:'belt'};
 assert.equal(selectFerrumFit({...c,grid:fauxGrid},site,road),null);
 assert.equal(selectFerrumFit({...c,fleet:{vehicles:[{x:site.x,z:site.z+2.5}]}},site,road),null);
 assert.equal(JSON.stringify(road.snapshot()),shot);
});
test('fábrica tem entrada livre, paredes sólidas e anima apenas no enquadramento',()=>{
 const scene=new T.Scene(),plant=createFerrum(scene);
 plant.setPose({x:150,z:32,scale:1});
 assert(plant.blocks(152.77,40.5,.22));
 assert(!plant.blocks(150,31.2,.32)&&!plant.blocks(150,32.4,.18));
 assert(plant.blocks(143.73,37,.2));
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
 assert.equal(count(),initial);assert(!plant.blocks(150,38,.2));assert(plant.blocks(35,49,.22));
});
test('ambiente integrado mantém passagem da moto e não muda dados industriais',()=>{
 const c=make(9),state=c.exportState(),scene=new T.Scene(),env=createEnvironment(scene,new T.Mesh(),new T.GridHelper());
 env.sync(c);const v=scene.getObjectByName('ferrum_inc');assert(v&&v.userData.siteId===FERRUM_ID);
 const site=c.publicRoads.sites.find(p=>p.id===2);
 assert(!c.fleet.collision.blocked(site.x,site.z,.21));
 assert.deepEqual(c.exportState(),state);
 env.sync(c);assert.equal(scene.getObjectByName('ferrum_inc'),v);
});
