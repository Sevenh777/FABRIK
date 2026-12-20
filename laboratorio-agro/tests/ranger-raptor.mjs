import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {createAgroWorld} from '../agro-world.js';
import {createAgriculture} from '../agriculture-001.js';
import {createEnvironment} from '../environment-agro.js';
import {createMillTrial,chooseTrialStops} from '../mill-trial-001.js';
import {createRangerRaptor,addRaptorRocks,addRaptorYard} from '../ranger-raptor-model-001.js';
import {RAPTOR,RAPTOR_WHEELS,KMH_PER_CELL_RATE,raptorCourse,raptorTerrain,createRaptorDrive,raptorProfile,restoreRaptor} from '../ranger-raptor-001.js';
import {RAPTOR_DEAL,createRaptorDeal,raptorDisplaySpot} from '../raptor-unlock-001.js';
import {placeRoadMud} from '../road-mud-001.js';
import {vehicleAxes} from '../vehicle-controls-001.js';

const m=JSON.parse(readFileSync(new URL('../mapa-fabrik.json',import.meta.url),'utf8'));
const w=createAgroWorld(m);w.starterRect=m.starter;
const course=raptorCourse(w,m.spawn),mud=placeRoadMud(w,m.spawn),ground=raptorTerrain(w,course.rocks,mud);
function run(d,frames=200,gas=1,turn=0){
 for(let i=0;i<frames;i++){const before={...d.state};const p=d.step(.05,gas,turn);assert(Math.hypot(p.x-before.x,p.z-before.z)<=RAPTOR.gameTopSpeed*.05+.001,'sem teleporte');}
 return d.state;
}
test('referência de desempenho e modos de tração: força, reduzida, neutro e direção',()=>{
 assert.equal(RAPTOR.powerCV,397);assert.equal(RAPTOR.torqueNm,583);assert.equal(RAPTOR.wadeMm,850);
 const flat={sample:()=>({height:0,depth:0,rock:0,loose:false,blocked:false,mud:0})};
 const d=createRaptorDrive(flat,{x:30,z:30,yaw:0});run(d,116);
 assert(Math.abs(d.state.speed*KMH_PER_CELL_RATE-100)<1);
 assert(!d.select('4L').ok);assert(d.select('4A').ok);run(d,70,0);assert(d.select('4L').ok);
 assert(raptorProfile('4L',flat.sample()).accel>raptorProfile('4H',flat.sample()).accel);
 run(d,110);assert(d.state.speed<=2.45&&d.state.front===.50);
 const left=createRaptorDrive(flat,{x:30,z:30,yaw:0}),right=createRaptorDrive(flat,{x:30,z:30,yaw:0});
 run(left,45,1,vehicleAxes(new Set(['left'])).turn);run(right,45,1,vehicleAxes(new Set(['right'])).turn);
 assert(left.state.x>30&&right.state.x<30);
});
test('mapa real: rio fora da estrada atravessável em 4H; 2H e água funda barram',()=>{
 assert(course.ford);const {entry,exit}=course.ford;
 const low=createRaptorDrive(ground,entry),high=createRaptorDrive(ground,entry,'4H');
 run(low,180);assert.match(low.state.note,/travessia rasa/i);assert(low.state.z<exit.z);
 run(high,130);assert(high.state.z>exit.z);assert(high.state.front>=.49);
 const deep={sample:(x,z)=>({height:z>=37?-.3:0,depth:z>=37?1.05:0,rock:0,mud:0,loose:true,blocked:false})};
 const d=createRaptorDrive(deep,{x:35,z:34,yaw:0},'4L');run(d,220);assert(d.state.z<37);assert.match(d.state.note,/funda/);
});
test('pedras reais no mapa articulam cada roda e a Raptor cruza a lama sem atolar em 2H',()=>{
 assert(course.rockEntry&&course.rocks.length===2);
 const d=createRaptorDrive(ground,course.rockEntry,'4L');let gap=0,pitch=0,roll=0;
 for(let i=0;i<125;i++){
  const q=d.step(.039,1,0);gap=Math.max(gap,Math.max(...q.wheelHeight)-Math.min(...q.wheelHeight));
  pitch=Math.max(pitch,Math.abs(q.pitch));roll=Math.max(roll,Math.abs(q.roll));
 }
 assert(gap>.12&&pitch>.03&&roll>.04);assert(d.state.z>course.rocks.at(-1).z);
 const p=mud[0],r=createRaptorDrive(ground,{x:p.x,z:p.z,yaw:0},'2H');
 run(r,160);assert(r.state.z>p.z+p.halfLength+.2);
 const resumed=restoreRaptor(r.snapshot(),ground,course.rockEntry);assert.equal(resumed.pose.z,r.state.z);assert.equal(resumed.mode,'2H');
});
test('preço, primeiro pedido, volume e viagens manuais são exigidos; compra debita uma única vez',()=>{
 const noHistory=createRaptorDeal();assert(!noHistory.owned);assert(!noHistory.eligible(true,10000));
 const trial=createMillTrial({clock:()=>0,wheat:()=>0,takeWheat:()=>false});
 for(let i=0;i<7;i++){trial.receiveTruckFlour(32);noHistory.record(32,false);}
 assert.equal(noHistory.snapshot().flour,RAPTOR_DEAL.flour);assert.equal(noHistory.snapshot().manualTrips,0);
 noHistory.record(23,true);
 for(let i=0;i<3;i++){trial.receiveTruckFlour(24);noHistory.record(24,true);}
 const cash=trial.state().cash;
 assert(cash>=RAPTOR_DEAL.price);assert(!noHistory.purchase(false,cash,trial.spendCash));assert(!noHistory.purchase(true,2999,trial.spendCash));
 assert(noHistory.purchase(true,cash,trial.spendCash));assert(!noHistory.purchase(true,cash,trial.spendCash));
 assert.equal(trial.state().cash,cash-RAPTOR_DEAL.price);
 assert(createRaptorDeal(JSON.parse(JSON.stringify(noHistory.snapshot()))).owned);
});
test('pátio perto da loja sem campo nem cenário; geometria inclui grade FORD, placa RAPTOR e quatro rodas',()=>{
 const s=new T.Scene(),floor=new T.Mesh(new T.PlaneGeometry(192,192)),grid=new T.GridHelper(192,192),env=createEnvironment(s,floor,grid);
 env.sync(w);const f=createAgriculture(w);assert(f.add(m.starter).ok);
 const shop=chooseTrialStops(w,w.publicRoads.sites).find(x=>x.kind==='shop');
 const yard=raptorDisplaySpot(w,shop,(i,x,z)=>!f.contains(i)&&!env.agricultureBlocked(i,x,z));
 assert(yard);assert(Math.hypot(yard.x-shop.x,yard.z-shop.z)<=9);
 assert(!createRaptorDeal().owned);
 const parked=createRaptorDrive(ground,yard),mesh=createRangerRaptor(s);addRaptorYard(s,yard);addRaptorRocks(s,course.rocks);
 mesh.render(parked.state);
 assert.equal(mesh.wheels.length,4);
 const parts=[];mesh.root.traverse(x=>{if(x.isMesh)parts.push(x);});
 assert(parts.some(x=>x.material.name==='FORD'&&x.geometry.attributes.position.count>=100));
 assert(parts.some(x=>x.name==='RAPTOR'&&x.position.z>2.2&&x.material.userData.label==='RAPTOR'));
 assert(parts.length<65);
 const a=mesh.eye(new T.Vector3());assert(a.y>1.2);
 parked.state.wheelHeight[0]=.25;mesh.render(parked.state,.08);
 assert(mesh.wheels[0].pivot.position.y>mesh.wheels[1].pivot.position.y+.20);
 assert.deepEqual(RAPTOR_WHEELS.map(p=>p[1]>0),[true,true,false,false]);
});

test('não enxerga através da caixa de roda, dos dois lados e com a suspensão em movimento',()=>{
 const scene=new T.Scene(),r=createRangerRaptor(scene);
 const pose={x:0,z:0,yaw:0,wheelHeight:[0,0,0,0],bodyY:0,steer:0};
 r.render(pose);scene.updateMatrixWorld(true);
 for(const direction of [-1,1])for(const [z,y] of [[1.02,.83],[1.13,.89],[1.20,.89],[-1.19,.89],[-1.29,.89]]){
  const ray=new T.Raycaster(new T.Vector3(direction*2,y,z),new T.Vector3(-direction,0,0),.01,2.05);
  const hit=ray.intersectObject(r.root,true)[0];
  assert(hit,`caixa de roda aberta: lado ${direction}, z=${z}, y=${y}`);
  assert.match(hit.object.material.name,/Forro interno|Alargadores|Interior/);
 }
 pose.wheelHeight[0]=.24;pose.steer=.51;r.render(pose,.3);scene.updateMatrixWorld(true);
 assert(Math.abs(r.wheels[0].pivot.position.y-r.wheels[1].pivot.position.y-.24)<.01);
 assert(r.wheels[0].pivot.rotation.y>.5);
 const chassis=new T.Box3().setFromObject(r.body);assert(chassis.max.y>1.5);
});
