import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createAgriculture,WHEAT_MATURE_TICKS} from '../agriculture-001.js';
import {WHEAT_PHASES} from '../crop-stages-001.js';
import {createAgricultureVisual} from '../agriculture-visual-001.js';
import {canTractorOccupy} from '../tractor-collision-001.js';
function make(n=40,clock=0){
 const as=Array(n*n).fill(null),water=new Set(),w={W:n,H:n,idx:(x,z)=>x<0||x>=n||z<0||z>=n?-1:x+z*n,grid:as,land:as.slice(),waterAt:i=>water.has(i),unlocked:()=>true,getClock:()=>clock};
 w.publicRoads={mask:new Uint8Array(n*n),buildings:new Uint8Array(n*n)};
 const a=createAgriculture(w);
 return {w,a,set:t=>{clock=t;},water};
}
function plant(w,a,p,tool,start,end){
 for(let j=p.z;j<p.z+p.depth;j++)for(let i=start;i<end;i++)a.work(p.id,tool,i,j+.48,0,1);
}
test('solo parcial muda imediatamente e cinco estágios preservam hora de colher e save',()=>{
 const {w,a,set}=make(),p=a.add({x:3,z:3,width:8,depth:8}).plot;const end=p.x+p.width;
 assert.equal(a.stage(p),'raw');
 plant(w,a,p,'plow',p.x,end);assert.equal(a.stage(a.get(p.id)),'prepared');
 plant(w,a,p,'seed',p.x,end-2);assert.equal(a.stage(a.get(p.id)),'planting');assert(a.get(p.id).cover.includes('1'));
 set(42);assert(!a.updateClock());assert.equal(a.stage(a.get(p.id)),'planting');
 plant(w,a,p,'seed',end-2,end);assert.equal(a.stage(a.get(p.id)),'sown');assert.equal(a.get(p.id).plantedAt,42);
 const data=JSON.parse(JSON.stringify(a.snapshot())),b=createAgriculture(w);b.load(data);assert.deepEqual(b.snapshot(),data);
 for(const [i,ph] of WHEAT_PHASES.entries()){
  set(42+ph.tick);assert.equal(a.stage(a.get(p.id)),ph.id);assert.equal(b.stage(b.get(p.id)),ph.id);
  if(i)assert(a.updateClock());
  if(ph.tick<WHEAT_MATURE_TICKS)assert(!a.work(p.id,'harvest',p.x,p.z-.62,0,1).ok);
  else assert(a.work(p.id,'harvest',p.x,p.z-.62,0,1).changed>0);
 }
 assert.equal(WHEAT_MATURE_TICKS,150);
});
test('camadas distintas em instâncias, trigo cresce sem recriar malha por estágio e limpa ao colher',()=>{
 const {w,a,set}=make(),p=a.add({x:3,z:3,width:8,depth:8}).plot,scene=new T.Scene(),visual=createAgricultureVisual(scene);
 const draw=()=>visual.sync(a.list(),w.getClock());draw();
 const field=visual.root.children[0],get=n=>field.getObjectByName(n);
 assert.equal(field.material.map.name,'soil-raw');
 plant(w,a,p,'plow',p.x,p.x+p.width);draw();
 assert.equal(get('agro-soil-tilled').count,64);
 plant(w,a,p,'seed',p.x,p.x+2);draw();
 assert(get('agro-soil-sown').count>0&&get('agro-soil-tilled').count>0);
 assert.notEqual(get('agro-soil-sown').material,get('agro-soil-tilled').material);
 plant(w,a,p,'seed',p.x+2,p.x+p.width);draw();assert.equal(get('agro-soil-sown').count,64);assert(!get('agro-soil-tilled').visible);
 let prior,firstHeight=0;
 for(const ph of WHEAT_PHASES.slice(1)){
  set(ph.tick);draw();const m=get('agro-wheat');assert(m.visible&&m.count===384);assert.equal(m.userData.phase,ph.id);
  if(prior)assert.equal(m,prior);else firstHeight=m.boundingSphere.radius;
  prior=m;
 }
 assert(prior.boundingSphere.radius>firstHeight);
 for(let z=p.z;z<p.z+p.depth;z++)for(let x=p.x;x<p.x+p.width;x++){
  const r=a.work(p.id,'harvest',x,z-.62,0,1);if(r.full){a.unload(p.id);a.collect(p.id);}
 }
 draw();assert.equal(visual.root.children.length,1);assert(!get('agro-wheat').visible);
 visual.dispose();assert.equal(scene.children.length,0);
});
test('trator ignora árvore/jazida, prédio antigo e enfeites, mas respeita rios e objeto Agro',()=>{
 const {w,water}=make();const idx=w.idx(14,14);
 w.grid[idx]={type:'lumberyard'};w.land[idx]='wood';w.publicRoads.buildings[idx]=1;
 assert(canTractorOccupy(w,14,14,0));
 assert(!canTractorOccupy(w,14,14,0,i=>i===idx));assert(!canTractorOccupy(w,0,39,0));
 water.add(idx);assert(!canTractorOccupy(w,14,14,0));w.publicRoads.mask[idx]=1;assert(canTractorOccupy(w,14,14,0));
});
