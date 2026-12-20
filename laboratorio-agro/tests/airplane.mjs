import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {createAgroWorld} from '../agro-world.js';
import {createAgriculture} from '../agriculture-001.js';
import {createAgroPlane} from '../agro-plane-model-001.js';
import {findAirstrip,airstripAvailable,onAirstrip,initialPlane,requestPlaneTakeoff,requestPlaneLanding,stepAgroPlane,canApplyFertilizer,sprayCells,planeSnapshot,restorePlane,canRecoverPlane,recoverPlane,PLANE_CEILING} from '../plane-flight-001.js';

const map=JSON.parse(readFileSync(new URL('../mapa-fabrik.json',import.meta.url),'utf8'));
const w=createAgroWorld(map);
const farm=createAgriculture(w);assert(farm.add(map.starter).ok);
const free=i=>!farm.contains(i);
const strip=findAirstrip(w,map.spawn,free);
const flat=()=>true;
function tick(s,n,axes={},clear=flat){for(let i=0;i<n;i++)stepAgroPlane(s,.05,axes,w,strip,clear);}
test('a pista é instalada apenas em área livre e preserva campo, estrada, água e jazida',()=>{
 assert(strip);assert(airstripAvailable(w,strip,free));assert.deepEqual(findAirstrip(w,map.spawn,free),strip);
 assert.equal(findAirstrip(w,map.spawn,()=>false),null);
 const p=initialPlane(strip);assert(onAirstrip(strip,p.x,p.z));assert.equal(p.y,0);
});
test('decola correndo, não flutua no neutro, vira para o lado correto e limita altura',()=>{
 const s=initialPlane(strip);tick(s,50,{lift:1});assert(s.ground);assert.equal(s.y,0);
 const start={...s};assert(requestPlaneTakeoff(s,strip));tick(s,26);
 assert(Math.hypot(s.x-start.x,s.z-start.z)>1);assert(!s.ground);
 tick(s,40);const yaw=s.yaw;
 tick(s,12,{turn:1,lift:1});
 assert(Math.sin(s.yaw-yaw)<0);
 tick(s,480,{lift:1,power:1});
 assert(s.y<=PLANE_CEILING&&s.x>=2&&s.z>=2&&s.x<=w.W-3&&s.z<=w.H-3);
 const saved=restorePlane(planeSnapshot(s),strip,w,flat);
 assert.equal(saved.x,s.x);assert.equal(saved.y,s.y);assert.equal(saved.ground,false);
});
test('pouso assistido exige aproximação e baixa o avião sem teleporte',()=>{
 const p=initialPlane(strip),axis=strip.axis==='x'?'x':'z';
 const s={...p,y:3,speed:5,power:.4,ground:false,[axis]:strip[axis]-6};
 assert(!requestPlaneLanding({...s,y:12},strip));assert(requestPlaneLanding(s,strip));
 let max=0;
 for(let i=0;i<260;i++){
  const before={...s};tick(s,1);max=Math.max(max,Math.hypot(s.x-before.x,s.z-before.z));
 }
 assert(s.ground&&s.speed<.1&&s.assist===null);assert(onAirstrip(strip,s.x,s.z));assert(max<.51);
});
test('adubo só funciona em passagem baixa e contabiliza áreas plantadas sem duplicar',()=>{
 assert(canApplyFertilizer({ground:false,y:2.4,speed:5,bank:0}));
 for(const patch of [{ground:true},{y:8},{speed:1},{bank:.8}])assert(!canApplyFertilizer({ground:false,y:2.4,speed:5,bank:0,...patch}));
 const a=createAgroWorld(map),f=createAgriculture(a),p=f.add(map.starter).plot;
 const first={x:p.x-2,z:p.z+2},last={x:p.x+p.width,z:p.z+2,yaw:Math.PI*.5};
 const sample=sprayCells(first,last);
 assert.equal(f.fertilize(sample),0);
 for(const tool of ['plow','seed'])for(let z=p.z;z<p.z+p.depth;z++)for(let x=p.x;x<p.x+p.width;x++)f.work(p.id,tool,x,z+.48,0,1);
 assert.equal(f.secondsLeft(f.get(p.id)),60);
 const changed=f.fertilize(sample);assert(changed>=32&&changed<64);assert.equal(f.fertilize(sample),0);
 assert.equal(f.get(p.id).fertilized,changed);assert.equal(f.secondsLeft(f.get(p.id)),52);
 const reload=createAgriculture(a);reload.load(JSON.parse(JSON.stringify(f.snapshot())));
 assert.equal(reload.get(p.id).fertilized,changed);
 while(a.getClock()<128)a.advance();
 assert.equal(f.stage(f.get(p.id)),'ripe');assert.equal(f.fertilize([{x:p.x,z:p.z+7}]),0);
 for(let z=p.z;z<p.z+p.depth;z++)for(let x=p.x;x<p.x+p.width;x++){
  const q=f.get(p.id);if(q.tank>=24)f.unload(p.id);f.work(p.id,'harvest',x,z-.62,0,1);
 }
 assert.equal(f.get(p.id).fertilized,0);
});
test('avião low-poly: modelo, pista, ponto de cabine e aspersão são componentes separados',()=>{
 const scene=new T.Scene(),plane=createAgroPlane(scene,strip),s=initialPlane(strip);
 plane.render(s,.05,false);const eye=plane.eye(new T.Vector3());
 assert(eye.y>1&&eye.y<2);assert(plane.stats.triangles<3200);assert(plane.stats.batches<18);
 assert.notEqual(plane.root,plane.runway);assert(scene.children.some(m=>m.isPoints&&!m.visible));
 plane.render({...s,y:2},.05,true);assert(scene.children.some(m=>m.isPoints&&m.visible));
});
test('impacto fora da pista recupera no mesmo ponto de partida e libera nova decolagem',()=>{
 const parked=initialPlane(strip);
 const s={...parked,x:map.starter.x,z:map.starter.z,y:.04,ground:false,speed:6,power:.5};
 assert(!recoverPlane(s,strip));
 assert.equal(stepAgroPlane(s,.05,{lift:-1},w,strip,flat),'crashed');
 assert(s.recovery>0);const site={x:s.x,z:s.z};
 tick(s,12,{turn:1,lift:1,power:1});
 assert.deepEqual({x:s.x,z:s.z},site);
 tick(s,20);
 assert.deepEqual(s,parked);
 assert(requestPlaneTakeoff(s,strip));tick(s,64);assert(!s.ground);
});
test('cair na água e recarregar antes da recuperação devolve o avião à pista',()=>{
 const parked=initialPlane(strip);
 const i=w.water.findIndex((v,i)=>v>0&&!w.publicRoads.mask[i]&&i%w.W>5&&i%w.W<w.W-5&&Math.floor(i/w.W)>5&&Math.floor(i/w.W)<w.H-5);
 const s={...parked,...w.coords(i),y:.035,ground:false,speed:4,power:.1};
 assert.equal(stepAgroPlane(s,.05,{lift:-.6},w,strip,()=>false),'crashed');
 const saved=planeSnapshot(s);assert(saved.recovering);
 assert.deepEqual(restorePlane(JSON.parse(JSON.stringify(saved)),strip,w,()=>false),parked);
 tick(s,34,{},()=>false);assert.deepEqual(s,parked);
});
test('pouso leve fora da pista fica no lugar; retorno por botão também atende save antigo',()=>{
 const parked=initialPlane(strip);
 const s={...parked,x:map.starter.x,z:map.starter.z,y:.035,ground:false,speed:4.4,power:0};
 tick(s,1,{lift:-.45});assert(s.ground);assert.equal(s.recovery,0);assert.notEqual(s.x,parked.x);
 tick(s,42);assert(s.ground&&s.speed===0);assert.notEqual(s.x,parked.x);
 const old={x:s.x,y:0,z:s.z,yaw:s.yaw,speed:0,power:0};
 const reloaded=restorePlane(old,strip,w,flat);
 assert(canRecoverPlane(reloaded,strip));assert(!requestPlaneTakeoff(reloaded,strip));
 assert(recoverPlane(reloaded,strip));assert.deepEqual(reloaded,parked);
 assert(!canRecoverPlane(reloaded,strip));
});
