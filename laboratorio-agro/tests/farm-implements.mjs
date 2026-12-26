import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {createAgroWorld} from '../agro-world.js';
import {createAgriculture} from '../agriculture-001.js';
import {chooseFarmDock} from '../agriculture-drive-001.js';
import {createFarmHelpers,routeHelper} from '../farm-helpers-001.js';
import {createTractorDrive} from '../tractor-drive-001.js';
import {canTractorOccupy} from '../tractor-collision-001.js';
import {createFarmImplements,findImplementYard,restoreImplementYard,toolPoint} from '../farm-implements-001.js';
import {createImplementHelper} from '../implement-helper-001.js';
import {createFarmImplementModels} from '../farm-implement-models-001.js';

const map=JSON.parse(readFileSync(new URL('../mapa-fabrik.json',import.meta.url),'utf8'));
function world(){
 const W=64,H=64,idx=(x,z)=>x>=0&&z>=0&&x<W&&z<H?x+z*W:-1;
 return {W,H,idx,waterAt:()=>0,grid:[],land:[],protectedCells:new Set(),agroBlockAt:()=>false,
  publicRoads:{buildings:[],mask:[]},unlocked:i=>i>=0,getClock:()=>0};
}
function byPin(pin,d=.79){return {...toolPoint(pin,0,d),yaw:pin.yaw,speed:0};}
const yard={x:20,z:27,slots:{plow:{x:19,z:27.35,yaw:0},seed:{x:21,z:27.35,yaw:0}}};
test('um engate por vez: manobra fisicamente em ré, arado acompanha e reconexão persiste',()=>{
 const w=world(),r=createFarmImplements(w,yard),p=byPin(yard.slots.plow);
 assert(!r.hitch({...p,x:p.x-2},false).ok);
 assert(!r.hitch({...p,yaw:Math.PI},false).ok);
 assert(!r.hitch({...p,speed:1},false).ok);
 assert(!r.hitch(p,true).ok);
 const driving=createTractorDrive({...p,z:p.z+2.1},(x,z,yaw)=>!r.movementBlock({x,z,yaw}),{reverse:1.52});
 for(let i=0;i<29;i++)driving.update(.05,-1,0);
 for(let i=0;i<12;i++)driving.update(.05,0,0);
 assert(r.hitch(driving.pose,false).ok,JSON.stringify(driving.pose));
 assert.equal(r.attached,'plow');
 const moved={...p,x:p.x-1,z:p.z+2},att=r.getPos('plow',moved);
 assert(Math.hypot(att.x-moved.x,att.z-moved.z)>.78);
 assert(r.toggle(moved).ok);assert(!r.hitch(moved,false).ok);
 const snapshot=JSON.parse(JSON.stringify(r.snapshot(moved))),stableYard=restoreImplementYard(w,snapshot);
 assert.deepEqual(stableYard.slots.plow,{x:18.87,z:27.35,yaw:0});
 const resumed=createFarmImplements(w,stableYard,snapshot,moved,false);
 assert.equal(resumed.attached,'plow');assert(!resumed.lowered);
 assert(resumed.hitch(moved,false).ok);assert.equal(resumed.attached,null);assert.deepEqual(resumed.getPos('plow'),att);
 assert(resumed.hitch(byPin(yard.slots.seed),false).ok);assert.equal(resumed.attached,'seed');
});
test('arado e semeadeira só trabalham com o implemento correto abaixado e trator avançando',()=>{
 const w=world(),f=createAgriculture(w),p=f.add({x:26,z:24,width:4,depth:4}).plot;
 const r=createFarmImplements(w,yard),fieldPose={x:27,z:26.48,yaw:0,speed:1};
 assert(r.hitch(byPin(yard.slots.plow),false).ok);assert.equal(r.work(f,fieldPose).changed,0);
 assert(r.toggle(byPin(yard.slots.plow)).ok);
 assert.equal(r.work(f,{...fieldPose,speed:-1}).changed,0);
 assert(r.work(f,fieldPose).changed>0);
 assert(!f.get(p.id).cover.includes('2'));
 r.raise();assert(r.hitch({...fieldPose,speed:0},false).ok);
 assert(r.hitch(byPin(yard.slots.seed),false).ok);assert(r.toggle(byPin(yard.slots.seed)).ok);
 assert.match(r.work(f,fieldPose).reason,/Are todo/);
 for(let z=24;z<28;z++)for(let x=26;x<30;x++)f.work(p.id,'plow',x,z,0,1,{offset:0,halfWidth:.1});
 assert(r.work(f,fieldPose).changed>0);
});
function helperWorld(real=false){
 const w=real?createAgroWorld(map):world(),f=createAgriculture(w);
 const p=f.add(real?map.starter:{x:33,z:28,width:5,depth:5}).plot;assert(p);
 let pose=real?{...map.spawn,yaw:0}:{x:23,z:34,yaw:0};
 const start={...pose},rackYard=real?findImplementYard(w,map.spawn,(i,x,z)=>!f.contains(i)&&Math.hypot(x-start.x,z-start.z)>2.4):yard;
 assert(rackYard);const rack=createFarmImplements(w,rackYard,null,pose,false,{hitchOffset:.88,halfWidth:.48});
 const events=[];
 const safe=(x,z,yaw)=>canTractorOccupy(w,x,z,yaw)&&!rack.movementBlock({x,z,yaw});
 const runner=createImplementHelper({rack,yard:rackYard,route:routeHelper,width:w.W,depth:w.H,update:m=>{pose={x:m.x,z:m.z,yaw:m.yaw};},
  save:()=>events.push({tool:rack.attached,pose:{...pose}})});
 const h=createFarmHelpers(f,{worldWidth:w.W,worldDepth:w.H,getDock:q=>chooseFarmDock(q,x=>f.check(x).ok),getPose:()=>pose,
  setPose:(_k,m)=>{pose={x:m.x,z:m.z,yaw:m.yaw};},canDrive:(_k,p,x,z,yaw)=>safe(x,z,yaw),prepareImplement:runner.service,tractorCut:rack.cutFor});
 return {w,f,p,start,rack,rackYard,events,h,get pose(){return pose;}};
}
for(const real of [false,true])test('ajudante busca, usa, devolve e troca de implemento sem teleporte '+(real?'no mapa real':'em terreno plano'),()=>{
 const t=helperWorld(real);
 assert(t.h.configure(t.p.id,{crop:'wheat',tractor:'tractor',combine:'combine'}));
 assert(t.h.enable(t.p.id,true));let prev=t.pose,done=false,toolEvents=[];
 for(let i=0;i<9000;i++){
  const r=t.h.frame(.075);
  assert(Math.hypot(t.pose.x-prev.x,t.pose.z-prev.z)<.29,'sem salto de posição');
  if(r.view?.kind?.startsWith('tool'))toolEvents.push(r.view.kind);
  prev=t.pose;
  if(t.f.get(t.p.id).plantedAt!==null){done=true;break;}
 }
 assert(done,JSON.stringify({pose:t.pose,status:t.h.status(t.p.id),events:t.events,trail:toolEvents.slice(-4),stage:t.f.stage(t.f.get(t.p.id))}));
 assert.deepEqual(t.events.slice(0,3).map(e=>e.tool),['plow',null,'seed']);
 assert.equal(t.rack.attached,'seed');
 for(let i=0;i<3;i++){const id=i===2?'seed':'plow',q=t.rackYard.slots[id],p=t.events[i].pose;assert(Math.hypot(q.x-p.x,q.z+.88-p.z)<.05);}
});
test('modelos independentes têm apoios, peças animadas e não fecham o vão do engate',()=>{
 const scene=new T.Scene(),w=world(),r=createFarmImplements(w,yard),models=createFarmImplementModels(scene,yard);
 const pose=byPin(yard.slots.plow);models.render(r,pose,.1,0);assert(models.kit.plow.group.visible);
 assert(models.kit.seed.group.visible&&models.kit.plow.stands.visible);
 assert(r.hitch(pose,false).ok);models.render(r,pose,.1,0);
 assert(!models.kit.plow.stands.visible);assert(models.kit.plow.lift.rotation.x>0);
 assert(r.toggle(pose).ok);models.render(r,pose,.1,.5);assert(models.kit.plow.rollers.every(d=>d.rotation.x>0));
});

test('roteiro em dois campos usa as peças físicas e guarda a semeadeira antes do próximo arado',()=>{
 const t=helperWorld(false),p2=t.f.add({x:41,z:35,width:4,depth:4}).plot;
 assert(p2);assert(t.h.setSequence([{id:t.p.id,crop:'wheat',sow:true},{id:p2.id,crop:'wheat',sow:false}],false));
 assert(t.h.enableSequence(true));let done=false;
 for(let i=0;i<10000;i++){
  t.h.frame(.075);
  if(!t.f.get(p2.id).cover.includes('0')){done=true;break;}
 }
 assert(done,JSON.stringify({status:t.h.itineraryStatus('tractor'),events:t.events,pose:t.pose}));
 assert.deepEqual(t.events.map(e=>e.tool),['plow',null,'seed',null,'plow']);
 assert.equal(t.rack.attached,'plow');
});
test('implemento engatado é desenhado e salvo no pino real do trator, sem salto ao soltar',()=>{
 for(const hitchOffset of [.79,.88])for(const id of ['plow','seed']){
  const rack=createFarmImplements(world(),yard,null,null,false,{hitchOffset}),p=byPin(yard.slots[id],hitchOffset);
  assert(rack.hitch(p,false).ok);
  const near=(a,b)=>assert(Math.hypot(a.x-b.x,a.z-b.z)<1e-9);
  near(rack.getPos(id,p),rack.pinFor(p));near(rack.snapshot(p).tools[id],rack.pinFor(p));
  const before=rack.getPos(id,p);assert(rack.hitch(p,false).ok);assert.equal(rack.attached,null);near(rack.getPos(id,p),before);
 }
});
// Obstáculo rente ao implemento estacionado em (30,30), de frente para +z.
const TIGHT={
 'parede ao lado':{block:x=>x>30.465},
 'canto':{block:(x,z)=>x>30.465||z<28.875},
 'outro implemento':{block:()=>false,seed:{x:30.945,z:30,yaw:0}}
};
function tight({block,seed},hitchOffset){
 const w=world();w.publicRoads.mask=[];w.agroBlockAt=(i,x,z)=>block(x,z);
 const tools={plow:{x:30,z:30,yaw:0},seed:seed??{x:10,z:10,yaw:0}};
 return {w,rack:createFarmImplements(w,null,{version:1,tools,attached:null},null,false,{hitchOffset})};
}
const inner=(q,block)=>[[-.26,-.66],[.26,-.66],[-.26,-.84],[.26,-.84]].some(([u,v])=>{const a=toolPoint(q,u,v);return block(a.x,a.z);});
test('trator alinhado engata implemento rente a obstáculo e sai sem afundá-lo',()=>{
 for(const [name,spot] of Object.entries(TIGHT))for(const hitchOffset of [.79,.88])for(const yaw of [-.09,0,.09])for(const x of [30-.07,30,30.07]){
  const {w,rack}=tight(spot,hitchOffset),p=byPin({x,z:29.95,yaw},hitchOffset);
  assert(rack.hitch(p,false).ok,name+' '+yaw+' '+x);
  assert(!inner(rack.pinFor(p),spot.block));
  // Reabrir nessa posição conserva o engate e o lugar do implemento.
  const back=createFarmImplements(w,null,JSON.parse(JSON.stringify(rack.snapshot(p))),p,false,{hitchOffset});
  assert.equal(back.attached,'plow');assert.deepEqual(back.getPos('plow',p),rack.getPos('plow',p));
  // O trator grande não tem o contato suave do compacto: precisa haver saída só com o volante.
  const out=[-1,-.5,-.25,0,.25,.5,1].map(wheel=>{
   const d=createTractorDrive(p,(a,b,c)=>!rack.movementBlock({x:a,z:b,yaw:c},d?.pose??p),{forward:3.13,wheelbase:.87,steeringLimit:.66,deflect:hitchOffset===.79?.55:0});
   for(let i=0;i<120;i++){d.update(1/60,1,wheel);assert(!inner(rack.pinFor(d.pose),spot.block),name);}
   return Math.hypot(d.pose.x-p.x,d.pose.z-p.z);
  });
  assert(Math.max(...out)>1.5,name+' preso: '+yaw+' '+x+' '+out.map(n=>n.toFixed(2)));
 }
});
test('desalinhado ou sem espaço de verdade, o engate continua recusado',()=>{
 const {rack}=tight(TIGHT['parede ao lado'],.79);
 const r=rack.hitch(byPin({x:30.1,z:30,yaw:-.3}),false);assert(!r.ok);assert.match(r.reason,/Alinhe/);
 const w=world();let wall=false;w.publicRoads.mask=[];w.agroBlockAt=(i,x)=>wall&&x>30.2;
 const deep=createFarmImplements(w,null,{version:1,tools:{plow:{x:30,z:30,yaw:0}},attached:null});wall=true;
 assert.match(deep.hitch(byPin({x:30,z:30,yaw:0}),false).reason,/Falta espaço/);
 // Encostar não autoriza empurrar para dentro: sem posição anterior, a regra é a de sempre.
 const {rack:t}=tight(TIGHT['parede ao lado'],.79);assert(t.hitch(byPin({x:30.07,z:30,yaw:0}),false).ok);
 assert.equal(t.movementBlock(byPin({x:30.07,z:30,yaw:0})),'implementSpace');
 assert.equal(t.movementBlock(byPin({x:30.3,z:30,yaw:0}),byPin({x:30.07,z:30,yaw:0})),'implementSpace');
});
