import assert from 'node:assert/strict';
import test from 'node:test';
import {createAgriculture} from '../agriculture-001.js';
import {chooseFarmDock} from '../agriculture-drive-001.js';
import {createFarmHelpers,fieldLanes,routeHelper} from '../farm-helpers-001.js';

function setup(saved=null){
 const W=64,H=64;let clock=saved?.clock??0;
 const idx=(x,z)=>x<0||z<0||x>=W||z>=H?-1:z*W+x;
 const world={W,H,idx,grid:Array(W*H).fill(null),land:Array(W*H).fill(null),waterAt:()=>0,unlocked:i=>i>=0,getClock:()=>clock};
 const farm=createAgriculture(world);
 const rect={x:20,z:18,width:8,depth:8};
 if(saved)farm.load(saved.farm);else{assert(farm.add(rect).ok);assert(farm.add({x:37,z:26,width:6,depth:7}).ok);}
 const poses=saved?.poses??{tractor:{x:19,z:17,yaw:0},combine:{x:20,z:16,yaw:0}};
 const helpers=createFarmHelpers(farm,{worldWidth:W,worldDepth:H,getDock:p=>chooseFarmDock(p,r=>farm.check(r).ok),
  getPose:kind=>poses[kind],setPose:(kind,{x,z,yaw})=>{poses[kind]={x,z,yaw};},
  canDrive:(_kind,_p,x,z)=>idx(Math.round(x),Math.round(z))>=0});
 helpers.load(saved?.plans);
 return {farm,helpers,world,poses,id:1,clock:()=>clock,
  save:()=>JSON.parse(JSON.stringify({clock,poses,plans:helpers.snapshot(),farm:farm.snapshot()})),
  run(until,limit=25000){
   const phases=new Set();
   for(let n=0;n<limit;n++){
    const {view}=helpers.frame(.05);if(view)phases.add(view.kind);
    if(n%8===0){clock++;farm.updateClock();}
    if(until())return phases;
   }
   assert.fail('Automação não concluiu: '+JSON.stringify({status:helpers.status(1),plot:farm.get(1),phases:[...phases]}));
  }};
}
const crew={crop:'wheat',tractor:'tractor',combine:'combine'};
test('faixas cobrem cada célula uma vez, alternadas e sem ultrapassar a grade',()=>{
 const p={x:11,z:2,width:5,depth:3},l=fieldLanes(p);
 assert.equal(l.length,15);assert.equal(new Set(l.map(q=>q.index)).size,15);
 assert.deepEqual(l.map(q=>q.index),[0,1,2,3,4,9,8,7,6,5,10,11,12,13,14]);
});
test('desvia de bloqueio e rejeita destino inalcançável sem teleporte',()=>{
 const a={x:2,z:2,yaw:Math.PI/2},b={x:8,z:2,yaw:Math.PI},bounds=[0,0,10,8];
 const safe=(x,z)=>!(Math.abs(x-5)<.55&&z<4);
 const path=routeHelper(a,b,safe,bounds);
 assert(path.length>2&&path.some(q=>q.z>=4));assert.deepEqual(path.at(-1),b);
 assert.equal(routeHelper(a,b,(x)=>Math.abs(x-5)>.6,bounds),null);
});
test('seleção explícita, fila sem reservar a mesma máquina, pausa e retomada após save',()=>{
 const d=setup();
 assert(!d.helpers.configure(1,{...crew,crop:'corn'}));assert(!d.helpers.configure(3,crew));
 assert(d.helpers.configure(1,crew));assert(d.helpers.configure(2,crew));assert(d.helpers.enable(1,true));assert(!d.helpers.enable(2,true));
 d.run(()=>d.farm.coverage(d.farm.get(1)).tilled>=16);
 const old=d.farm.get(1).cover;
 d.helpers.enable(1,false);d.run(()=>d.clock()>30);assert.equal(d.farm.get(1).cover,old);
 d.helpers.enable(1,true);
 const e=setup(d.save());assert.equal(e.helpers.activeId,1);assert.equal(e.farm.get(1).cover,old);
 const phases=e.run(()=>e.helpers.get(1).cycles===1);
 for(const s of ['plow','seed','grow','harvest','deliver','unloading'])assert(phases.has(s),s);
 assert.equal(e.farm.get(1).stock,64);assert.equal(e.farm.get(1).tank,0);
 assert(e.farm.get(2).cover.split('').every(v=>v==='0'));
});
test('maturação, capacidade do tanque e quatro safras acima do antigo limite da doca',()=>{
 const d=setup();d.helpers.configure(1,crew);d.helpers.enable(1,true);
 d.run(()=>d.helpers.status(1)==='grow');assert.equal(d.farm.get(1).tank,0);
 d.run(()=>d.helpers.get(1).cycles===2);assert.equal(d.farm.get(1).stock,128);
 d.run(()=>d.helpers.get(1).cycles===3);assert.equal(d.farm.get(1).stock,192);
 const e=setup(d.save());
 assert.equal(e.helpers.activeId,1);
 e.run(()=>e.helpers.get(1).cycles===4);
 assert.equal(e.farm.get(1).stock,256);assert.equal(e.farm.get(1).tank,0);
 assert.equal(e.farm.collect(1).quantity,256);
 assert.equal(e.farm.bagged(),256);assert.equal(e.farm.get(1).stock,0);
});
