import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createGranularEarth} from '../granular-earth-001.js';
import {createRiverTrial,RIVER_STEP} from '../river-trial-001.js';
import {createRiverMapVisual} from '../river-trial-visual-001.js';
import {createAgriculture} from '../agriculture-001.js';
import {createMapIrrigation} from '../irrigation-map-001.js';

const W=192,H=192,N=W*H;
const idx=(x,z)=>x>=0&&x<W&&z>=0&&z<H?z*W+x:-1;
const coords=id=>({x:id%W,z:Math.floor(id/W)});
function map(clock=0){
 const open=()=>true;
 return {W,H,idx,coords,getClock:()=>clock,advance(){clock++;},waterAt:i=>i>=0&&[20,21,150,151].includes(i%W),unlocked:open,
  grid:Array(N),land:Array(N),publicRoads:{mask:new Uint8Array(N),buildings:new Uint8Array(N)}};
}
const layers=(x0,x1,z,depth=-66)=>Array.from({length:(x1-x0+1)*2},(_,i)=>[(z+i%2)*(W+1)+x0+(i>>1),depth]);
const rect=(x,z,width=1,depth=1)=>({x,z,width,depth});
function hydro(world,verts){
 let e=createGranularEarth(world,{version:2,vertices:verts},()=>false,()=>true);
 const height=(x,z)=>e.height(x,z),r=createRiverTrial(world,null,height,(i)=>world.publicRoads.mask[i],{mapWide:true});
 return {get earth(){return e;},set(verts){e=createGranularEarth(world,{version:2,vertices:verts},()=>false,()=>true);},r,height};
}
test('dois rios distantes e independentes, barreira, buraco, aterro e restauração pelas alturas',()=>{
 const w=map(),near=layers(22,28,30),far=layers(152,158,139),hole=layers(161,164,141);
 const h=hydro(w,[...near,...far,...hole]),{r}=h;
 assert(h.earth.allowed(22,30)&&h.earth.allowed(152,139));assert(!h.earth.allowed(21,30)&&!h.earth.allowed(151,139));
 for(let z=138;z<=140;z++)w.publicRoads.mask[idx(156,z)]=1;
 r.mark(h.earth.dirty());r.tick(RIVER_STEP);
 assert(r.depth(22,30)>.1&&r.depth(152,139)>.1);assert.equal(r.depth(155,139),0);
 for(let n=0;n<12;n++)r.tick(RIVER_STEP);
 assert(r.depth(155,139)>.1);assert.equal(r.depth(157,139),0);assert.equal(r.depth(162,141),0);
 const before=[...r.active().keys()].sort((a,b)=>a-b);
 const reopen=hydro(w,JSON.parse(JSON.stringify(h.earth.snapshot().vertices)));
 reopen.r.mark(reopen.earth.dirty());reopen.r.tick(0,true);
 assert.deepEqual([...reopen.r.active().keys()].sort((a,b)=>a-b),before);
 const scene=new T.Scene(),visual=createRiverMapVisual(scene,w,h.height);
 visual.update(r.active(),r.seams());assert.equal(visual.size(),2);
 const stable=scene.children.at(-1).geometry;
 h.set([...near.filter(([i])=>i%(W+1)>22),...far,...hole]);r.mark(rect(22,30));visual.mark(rect(22,30));
 for(let n=0;n<12;n++)if(r.tick(RIVER_STEP))visual.update(r.active(),r.seams());
 assert.equal(r.depth(25,30),0);assert(r.depth(154,139)>.1);assert.equal(visual.size(),1);assert.equal(scene.children[0].geometry,stable);
});
test('safra seca 8, irrigada 10 e alagada 4; exposição e saldo sobrevivem ao save',()=>{
 const w=map(),h=hydro(w,layers(22,32,40)),{r}=h;
 r.mark(h.earth.dirty());r.tick(0,true);
 let i=createMapIrrigation(w,r,h.height);
 function farm(){return createAgriculture(w,{yieldQuarter:(p,j)=>i.yieldQuarter(p,j)});}
 let f=farm();
 const dry=f.add(rect(23,60,8)).plot,wet=f.add(rect(23,42,8)).plot,flood=f.add(rect(23,40,8)).plot;
 assert.deepEqual(i.summary(dry),{wet:0,flood:0});assert.deepEqual(i.summary(wet),{wet:8,flood:0});assert.deepEqual(i.summary(flood),{wet:0,flood:8});
 for(const p of [dry,wet,flood])for(const t of ['plow','seed'])for(let j=0;j<8;j++)assert.equal(f.work(p.id,t,p.x+j,p.z,0,1,{hand:true}).changed,1);
 for(let n=1;n<=80;n++){w.advance();i.tick(f,w.getClock());}
 let state=JSON.parse(JSON.stringify(i.snapshot(f))),save=JSON.parse(JSON.stringify(f.snapshot()));
 assert.equal(state.length,2);i=createMapIrrigation(w,r,h.height,state);f=farm();f.load(save);
 for(let n=81;n<=150;n++){w.advance();i.tick(f,w.getClock());}
 for(const [p,qty] of [[dry,8],[wet,10],[flood,4]]){
  const old=f.bagged();
  for(let j=0;j<8;j++){
   assert.equal(f.work(p.id,'harvest',p.x+j,p.z,0,1,{hand:true}).changed,1);
   if(j===2){state=JSON.parse(JSON.stringify(i.snapshot(f)));save=JSON.parse(JSON.stringify(f.snapshot()));i=createMapIrrigation(w,r,h.height,state);f=farm();f.load(save);}
  }
  assert.equal(f.bagged()-old,qty);
 }
});
test('margem alta não irriga por proximidade',()=>{
 const w=map(),h=hydro(w,[...layers(22,30,40),...layers(23,26,42,65)]),{r}=h;
 r.mark(h.earth.dirty());r.tick(0,true);
 const i=createMapIrrigation(w,r,h.height);assert(r.depth(24,40)>.1);assert.equal(i.condition(24,42),0);
});
