import test from 'node:test';
import assert from 'node:assert/strict';
import {createSandboxBed,createSandboxHydrology} from '../sandbox-hydrology-001.js';
import {createGranularEarth,SOIL_UNIT} from '../granular-earth-001.js';
import {createAgroWorld} from '../agro-world.js';
import {readFileSync} from 'node:fs';
import {createRiverMapVisual} from '../river-trial-visual-001.js';
import * as T from 'three';
function world(){
 const W=24,H=24,N=W*H,water=new Uint8Array(N);
 const idx=(x,z)=>x>=0&&x<W&&z>=0&&z<H?x+z*W:-1,coords=i=>({x:i%W,z:Math.floor(i/W)});
 for(let z=0;z<H;z++)for(let x=4;x<=6;x++)water[idx(x,z)]=1;
 return {W,H,idx,coords,water,waterAt:i=>water[i]||0,grid:Array(N).fill(null),land:Array(N).fill(null),publicRoads:{mask:new Uint8Array(N),buildings:new Uint8Array(N)},protectedCells:new Set()};
}
test('Sandbox: original bed is solid terrain, excavatable and can be raised; other modes retain protection',()=>{
 const w=world(),base=createSandboxBed(w),old=createGranularEarth(w,null,()=>false,()=>true);
 assert.equal(old.cut(5,8,8,true),0);
 const earth=createGranularEarth(w,null,()=>false,()=>true,{baseHeight:base,editableBed:true});
 const oldHeight=earth.height(5,8);assert(oldHeight<-.4);
 assert.equal(earth.cut(5,8,12,true),12);assert(Math.abs(earth.height(5,8)-oldHeight+12*SOIL_UNIT)<1e-9);
 const restored=createGranularEarth(w,earth.snapshot(),()=>false,()=>true,{baseHeight:base,editableBed:true});
 assert.equal(restored.height(5,8),earth.height(5,8));assert.equal(restored.excavator.length,12);
 w.publicRoads.mask[w.idx(5,8)]=1;assert(!earth.allowed(5,8));
});
test('Barragem, desvio, isolamento de poços e reabertura: água depende de conexão e crista',()=>{
 const w=world(),base=createSandboxBed(w),delta=new Map();
 const height=(x,z)=>base(x,z)+(delta.get(w.idx(Math.round(x),Math.round(z)))??0);
 const hydro=createSandboxHydrology(w,height,()=>false);
 hydro.tick(0,true);assert(hydro.depth(5,20)>.1);
 const patch={x:3,z:10,width:5,depth:1};
 for(let x=3;x<=7;x++)delta.set(w.idx(x,10),1);
 hydro.mark(patch);hydro.tick(.2);
 assert(hydro.depth(5,9)>.1);assert.equal(hydro.depth(5,10),0);assert.equal(hydro.depth(5,20),0);
 // Open a bypass connected on both sides, with no magic source in an isolated hole.
 for(let z=8;z<=12;z++)delta.set(w.idx(8,z),-.8);
 for(const z of [8,12])for(let x=6;x<=8;x++)delta.set(w.idx(x,z),-.8);
 delta.set(w.idx(15,15),-1);
 hydro.mark({x:5,z:8,width:11,depth:8});hydro.tick(.2);
 assert(hydro.depth(8,10)>.1);assert(hydro.depth(5,20)>.1);assert.equal(hydro.depth(5,10),0);assert.equal(hydro.depth(15,15),0);
 const restored=createSandboxHydrology(w,height,()=>false);restored.tick(0,true);
 assert.deepEqual([...restored.active().keys()],[...hydro.active().keys()]);
 const scene=new T.Scene(),visual=createRiverMapVisual(scene,w,height);visual.update(hydro.active(),[]);
 assert(visual.size()>0);for(const mesh of scene.children)assert(mesh.geometry.attributes.position.count>0);
});
test('Mapa real: na inicialização todos os rios originais continuam conectados, sem criar novas áreas molhadas',()=>{
 const w=createAgroWorld(JSON.parse(readFileSync(new URL('../mapa-fabrik.json',import.meta.url),'utf8')));
 const bed=createSandboxBed(w),hydro=createSandboxHydrology(w,bed,()=>true);hydro.tick(0,true);
 assert.equal(hydro.active().size,w.water.reduce((a,b)=>a+!!b,0));
 for(const p of hydro.active().values())assert(hydro.depth(p.x,p.z)>0);
});

test('Pressão das máquinas: deslocamento real, sulcos locais e volume conservado',async()=>{
 const {createMachineGround}=await import('../sandbox-machine-ground-001.js');
 const w=world(),earth=createGranularEarth(w,null,()=>false,()=>true);
 const contacts=createMachineGround(w,e=>earth.pressure(e.source,e.destination));
 assert.equal(contacts.sweep('excavator',{x:15,z:8,yaw:0},{x:15,z:8,yaw:0}),0);
 assert.equal(contacts.sweep('bike',{x:15,z:8,yaw:0},{x:15,z:9,yaw:0}),0);
 assert(contacts.sweep('excavator',{x:15,z:8,yaw:0},{x:15,z:9,yaw:0})>0);
 const vertices=earth.snapshot().vertices;
 assert(vertices.some(([,h])=>h<0)&&vertices.some(([,h])=>h>0));
 assert.equal(vertices.reduce((a,[,h])=>a+h,0),0);
 const saved=createGranularEarth(w,earth.snapshot(),()=>false,()=>true);
 assert.deepEqual(saved.snapshot().vertices,earth.snapshot().vertices);
});
