import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createGranularEarth} from '../granular-earth-001.js';
import {chooseRiverTrial,solveRiverTrial,createRiverTrial,inRiverTrial,riverLevel,RIVER_STEP} from '../river-trial-001.js';
import {createRiverTrialVisual} from '../river-trial-visual-001.js';
const W=32,H=30;
const idx=(x,z)=>x>=0&&z>=0&&x<W&&z<H?z*W+x:-1;
const world={W,H,idx,waterAt:i=>i>=0&&[5,6].includes(i%W),publicRoads:{mask:new Uint8Array(W*H),buildings:new Uint8Array(W*H)}};
const site={x:7,z:13,radius:6};
function make(vertices=[]){
 return createGranularEarth(world,{version:2,vertices},()=>false,(x,z)=>inRiverTrial(site,x,z));
}
function layer(x0,x1,z,depth=-60){
 const out=[];for(let x=x0;x<=x1;x++)for(let d=0;d<2;d++)out.push([(z+d)*(W+1)+x,depth]);return out;
}
test('a margem fica escavável somente no trecho de teste; leito, estrada e arredores continuam protegidos',()=>{
 const e=make();
 assert(e.allowed(7,13));assert.equal(e.allowed(6,13),false);assert.equal(e.allowed(7,22),false);
 world.publicRoads.mask[idx(8,12)]=1;assert.equal(e.allowed(7,13),false);world.publicRoads.mask[idx(8,12)]=0;
 const site=chooseRiverTrial(world,{x:14,z:15},()=>false,()=>true,4);
 assert(site&&site.x===7&&site.z===15);
});
test('buraco isolado e barreira na borda não puxam água, nem um encontro só na diagonal',()=>{
 for(const verts of [[],layer(8,10,13),[[13*(W+1)+7,-13],[14*(W+1)+7,-13],[13*(W+1)+8,-80],[14*(W+1)+8,-80]]]){
  assert.equal(solveRiverTrial(world,site,make(verts).height).cells.size,0);
 }
});
test('a água entra na margem aberta, sobe o canal de forma progressiva e para ao aterrar a entrada',()=>{
 let ground=make(layer(7,13,13));const h=(x,z)=>ground.height(x,z);
 const r=createRiverTrial(world,site,h,(i)=>i%W===11);
 r.mark({x:7,z:13,width:6,depth:1});
 assert(r.tick(RIVER_STEP));assert(r.depth(7,13)>.12);assert.equal(r.depth(10,13),0);
 for(let j=0;j<7;j++)r.tick(RIVER_STEP);
 assert(r.depth(10,13)>.12);assert.equal(r.depth(11,13),0);assert.equal(r.depth(12,13),0);assert(r.seams().length>0);
 assert.equal(r.tick(RIVER_STEP),false);
 ground=make(layer(8,13,13));r.mark({x:7,z:13,width:1,depth:1});
 for(let j=0;j<8;j++)r.tick(RIVER_STEP);
 assert.equal(r.active().size,0);
 ground=make(layer(7,13,13));
 const restored=make(JSON.parse(JSON.stringify(ground.snapshot().vertices)));
 assert.deepEqual([...solveRiverTrial(world,site,restored.height).cells.keys()],[...solveRiverTrial(world,site,ground.height).cells.keys()]);
});
test('a superfície da água é recortada no relevo e conserva a orientação das faces',()=>{
 const earth=make(layer(7,12,13)),solved=solveRiverTrial(world,site,earth.height),view=createRiverTrialVisual(new T.Scene(),world,earth.height);
 view.update(solved.cells,solved.seams);assert(view.mesh.visible);
 const p=view.mesh.geometry.attributes.position,n=view.mesh.geometry.attributes.normal;
 assert(p.count>0);for(let i=0;i<p.count;i++){
  assert(Math.abs(p.getY(i)-riverLevel(world,p.getX(i),p.getZ(i))-.0024)<1e-5);
  assert(n.getY(i)>0);
 }
 view.update(new Map(),[]);assert(!view.mesh.visible);
});
