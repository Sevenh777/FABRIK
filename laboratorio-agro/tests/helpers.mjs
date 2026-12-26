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
 if(saved)farm.load(saved.farm);else{assert(farm.add(rect).ok);assert(farm.add({x:37,z:26,width:6,depth:7}).ok);assert(farm.add({x:37,z:40,width:6,depth:5}).ok);}
 const poses=saved?.poses??{tractor:{x:19,z:17,yaw:0},combine:{x:20,z:16,yaw:0}};
 const helpers=createFarmHelpers(farm,{worldWidth:W,worldDepth:H,getDock:p=>chooseFarmDock(p,r=>farm.check(r).ok),
  getPose:kind=>poses[kind],setPose:(kind,{x,z,yaw})=>{poses[kind]={x,z,yaw};},
  canDrive:(_kind,_p,x,z)=>idx(Math.round(x),Math.round(z))>=0});
 helpers.load(saved?.plans);helpers.loadSequence(saved?.route);
 return {farm,helpers,world,poses,id:1,clock:()=>clock,
  save:()=>JSON.parse(JSON.stringify({clock,poses,plans:helpers.snapshot(),route:helpers.itinerary(),farm:farm.snapshot()})),
  run(until,limit=25000,inspect=()=>{}){
   const phases=new Set();
   for(let n=0;n<limit;n++){
    const {view,views}=helpers.frame(.05);if(view)phases.add(view.kind);for(const v of views??[])phases.add(v.kind);inspect(views??[]);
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
 assert(!d.helpers.configure(1,{...crew,crop:'invalid'}));assert(!d.helpers.configure(999,crew));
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

test('roteiro em paralelo passa fisicamente por três campos e preserva produto e progresso ao recarregar',()=>{
 const d=setup();
 const order=[{id:1,crop:'wheat'},{id:2,crop:'canola'},{id:3,crop:'corn'}];
 assert(!d.helpers.setSequence([order[0],order[0]],false));
 assert(d.helpers.setSequence(order,false));assert(d.helpers.enableSequence(true));
 let last={tractor:{...d.poses.tractor},combine:{...d.poses.combine}},moved={tractor:false,combine:false},overlap=false;
 const inspect=views=>{
  for(const k of ['tractor','combine']){
   const p=d.poses[k],q=last[k],step=Math.hypot(p.x-q.x,p.z-q.z);
   assert(step<=.181,'passo contínuo de '+k+': '+step);
   last[k]={...p};
  }
  for(const v of views)if(v.id>1&&v.kind==='transit'&&Math.abs(v.motion.travel)>0)moved[v.machine]=true;
  if(views.some(v=>v.machine==='tractor'&&v.id===2&&['seed','plow','transit'].includes(v.kind))&&views.some(v=>v.machine==='combine'&&v.id===1&&v.kind==='grow'))overlap=true;
 };
 d.run(()=>d.helpers.itinerary().combine>=1,25000,inspect);
 assert(overlap&&moved.tractor);
 const initial=d.helpers.itinerary();
 const e=setup(d.save());assert.deepEqual(e.helpers.itinerary(),initial);
 last={tractor:{...e.poses.tractor},combine:{...e.poses.combine}};
 let moveCombine=false;
 e.run(()=>!e.helpers.itineraryRunning,45000,views=>{
  for(const k of ['tractor','combine']){
   const q=e.poses[k],prev=last[k];assert(Math.hypot(q.x-prev.x,q.z-prev.z)<=.181);last[k]={...q};
  }
  if(views.some(v=>v.id===2&&v.machine==='combine'&&v.kind==='transit'&&Math.abs(v.motion.travel)>0))moveCombine=true;
 });
 assert(moveCombine);assert.equal(e.helpers.itinerary().combine,3);
 assert.deepEqual(e.farm.get(1).stockCrops,{wheat:64});assert.deepEqual(e.farm.get(2).stockCrops,{canola:42});assert.deepEqual(e.farm.get(3).stockCrops,{corn:30});
 for(const id of [1,2,3])assert(e.farm.collect(id).ok);
 assert.deepEqual(e.farm.baggedCrops(),{wheat:64,canola:42,corn:30});
});
test('roteiro só arar não semeia nem envia a colheitadeira; repetir não refaz cultura ainda em crescimento',()=>{
 const d=setup();assert(d.helpers.setSequence([{id:1,crop:'wheat',sow:false},{id:2,crop:'corn'}],true));d.helpers.enableSequence(true);
 d.run(()=>d.farm.get(2).stock>=84,65000);
 assert.equal(d.farm.get(1).cover,'1'.repeat(64));assert.equal(d.farm.get(1).stock,0);
 assert.deepEqual(d.farm.get(2).stockCrops,{corn:84});
 const last=d.helpers.itinerary();assert(d.helpers.enableSequence(false));const e=setup(d.save());
 assert(!e.helpers.itineraryRunning);assert.equal(e.helpers.itinerary().combine,last.combine);
});

test('trocar a cultura não reclassifica grãos que já estão na doca',()=>{
 const d=setup(),run=(crop,n)=>{assert(d.helpers.configure(1,{...crew,crop}));d.helpers.enable(1,true);d.run(()=>d.helpers.get(1).cycles===n);d.helpers.enable(1,false);};
 run('wheat',1);run('canola',2);
 assert.deepEqual(d.farm.get(1).stockCrops,{wheat:64,canola:64});
 assert.equal(d.farm.collect(1).quantity,128);
 assert.deepEqual(d.farm.baggedCrops(),{wheat:64,canola:64});
 const e=setup(d.save());assert.deepEqual(e.farm.baggedCrops(),{wheat:64,canola:64});
});
