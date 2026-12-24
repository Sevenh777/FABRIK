// Node + the same three r160 module used by the game. No GPU required.
import * as T from 'three';
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../laboratorio-3d/fabrik-regiao-043.js';
import {makeTrailBike} from '../laboratorio-3d/trail-bike-001.js';
import {createVehicleInteraction} from '../laboratorio-3d/vehicle-interaction-001.js';
import {createVisitCamera} from '../laboratorio-3d/visit-camera-024.js';
import {createEnvironment} from '../laboratorio-3d/environment-037.js';

const elements=new Map();
function get(id){
 if(!elements.has(id))elements.set(id,Object.assign(new EventTarget(),{
  style:{},setAttribute(){},lastChild:{},setPointerCapture(){},classList:{toggle(){},add(){},remove(){}},
  getBoundingClientRect:()=>({left:0,width:160})
 }));
 return elements.get(id);
}
globalThis.window=Object.assign(new EventTarget(),{matchMedia:()=>({matches:false})});
globalThis.document=Object.assign(new EventTarget(),{body:get('body'),querySelector:get});
// O cenário pinta texturas em <canvas>; aqui basta um contexto 2D inerte.
const context2d=()=>new Proxy({},{get:(o,k)=>k in o?o[k]:(o[k]=()=>({addColorStop(){},width:0}))});
globalThis.document.createElement=()=>({width:0,height:0,getContext:context2d});
const material=makeTrailBike().parts.frame.material;
let last=0;
for(const lod of [0,1,2]){
 const a=makeTrailBike(lod),b=makeTrailBike(lod),bounds=new T.Box3().setFromObject(a.root);
 let triangles=0;
 a.root.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry;triangles+=g.index.count/3;
  assert.equal(b.root.getObjectByName(o.name).geometry,g);
  for(const k of ['position','normal','color'])assert(g.attributes[k].array.every(Number.isFinite));
  if(o.name==='frame')assert.equal(o.material,material);
 });
 assert(bounds.min.z<-.54&&bounds.max.z>.54&&bounds.min.y>-.01);
 assert(triangles>last&&triangles<30000);last=triangles;
}
const core=createFabrik3DCore({empty:true,size:192,sandbox:true});
let x,z;
outer:for(z=68;z<114;z++)for(x=68;x<114;x++){
 const lot=Array.from({length:144},(_,i)=>core.idx(x-6+i%12,z-6+Math.floor(i/12)));
 if(lot.every(i=>!core.grid[i]&&!core.waterAt(i)&&core.land[i]==null))break outer;
}
assert(x<114&&z<114);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(47,390/844,.1,1800);
const orbit={target:new T.Vector3(x,0,z),update(){}};
camera.position.set(x,5,z+6);
let ride,saves=0;
const visit=createVisitCamera({camera,orbit,canvas:get('canvas'),machines:new T.Group(),names:core.N,
 getCore:()=>core,blocked:()=>!!ride?.active,tool:()=>'inspect',apply(){},highlight(){},onEnter(){},onExit(){ride.exit();}});
ride=createVehicleInteraction({camera,scene,orbit,visit,get,getCore:()=>core,blocked:()=>false,
 canInteract:()=>true,save:()=>saves++,notice(){},resetTools(){}});
const frustum=new T.Frustum(),dt=.025;
function frame(n=1,night=1){
 for(let j=0;j<n;j++){
  if(!ride.active)visit.update(dt);
  ride.update(dt);
  camera.updateMatrixWorld();
  frustum.setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
  ride.render(frustum,night,dt,'basic');
  assert(camera.matrixWorld.elements.every(Number.isFinite));
 }
}
const event=(el,name,fields)=>el.dispatchEvent(Object.assign(new Event(name,{cancelable:true}),fields));
const touch=(id,name,pointerId,clientX=80)=>event(get(id),name,{pointerId,clientX});
const key=(code,down=true)=>event(window,down?'keydown':'keyup',{code});
frame();ride.test();frame();
const f=core.fleet,v=f.rider;
assert(visit.active&&v&&ride.active&&v.fuel===8);
const model=scene.getObjectByName('vehicle_1'),head=scene.children.find(o=>o.isSpotLight);
assert(head.visible&&model.getObjectByName('operator').visible);
assert(camera.position.z>v.z+2);
assert(core.build('storage',x,z+2,0).ok);frame();
assert(camera.position.z<v.z+1.5);assert(core.removeAt(x,z+2).ok);
get('bikeCamera').onclick();frame();
assert(camera.position.z<v.z+.5&&!model.getObjectByName('operator').visible);
const gloves=model.getObjectByName('gloves');
assert(gloves.visible&&gloves.parent===model.getObjectByName('fork'));
function checkHands(){
 for(const side of [-1,1]){
  const p=gloves.localToWorld(new T.Vector3(side*.191,.67,-.185)).project(camera);
  assert(Math.abs(p.x)<.95&&Math.abs(p.y)<1,JSON.stringify(p));
 }
}
checkHands();
function checkSleeves(){
 for(const side of [-1,1]){
  const arm=model.getObjectByName(side<0?'leftSleeve':'rightSleeve');
  assert(arm.visible&&arm.parent===model);
  const wrist=gloves.localToWorld(new T.Vector3(side*.194,.66,-.156));
  assert(wrist.distanceTo(arm.getWorldPosition(new T.Vector3()))<1e-5);
  const elbow=new T.Vector3(0,0,.30).applyMatrix4(arm.matrix);
  assert(Math.abs(elbow.x-side*.236)<1e-5&&Math.abs(elbow.y-.397)<1e-5);
 }
}
checkSleeves();
const inView=(x,y,z)=>{const p=new T.Vector3(x,y,z).project(camera);return Math.abs(p.x)<1&&Math.abs(p.y)<1&&Math.abs(p.z)<1;};
assert(inView(v.x,.59,v.z-.15)&&inView(v.x,.65,v.z-.24));
touch('bikeGas','pointerdown',1);touch('bikeSteer','pointerdown',2,145);
frame(11);assert(v.speed>1&&v.steer>.5&&v.yaw<0);
checkHands();checkSleeves();assert(model.getObjectByName('fork').rotation.y<0);
assert(model.getObjectByName('front').rotation.x!==0);
assert(model.getObjectByName('mudguard').position.y!==-.55);
touch('bikeSteer','pointercancel',2);const prev=v.speed;frame(10);
assert(!v.steer&&v.speed>prev);
get('bikeLeave').onclick();assert(ride.active);
touch('bikeGas','lostpointercapture',1);touch('bikeBrake','pointerdown',3);frame(14,0);
assert.equal(v.speed,0);assert(!head.visible&&model.getObjectByName('stop').visible);
touch('bikeBrake','pointerup',3);
get('bikeLeave').onclick();frame();
assert(!ride.active&&visit.active&&!get('bikeNear').hidden&&saves>0);
const parked=f.snapshot();
key('KeyF');frame();assert(ride.active);
key('KeyC');frame();assert(!gloves.visible&&!model.getObjectByName("leftSleeve").visible&&camera.zoom===1);assert(model.getObjectByName('operator').visible);
key('KeyW');frame(8);assert(v.speed>0);
window.dispatchEvent(new Event('blur'));frame();assert(!v.throttle);
key('Space');frame(9);key('Space',false);key('Escape');frame();
assert(!ride.active&&visit.active);assert.notDeepEqual(f.snapshot(),parked);
visit.stop();frame();assert(!visit.active&&get('bikeNear').hidden);
ride.locate(v);frame();assert(ride.action(0)&&ride.active);
ride.action(3);ride.pad(.3,0,-1);frame(2);assert(v.speed>0&&v.steer>0);
ride.pad(0,0,1);frame(4);ride.action(1);frame();assert(!ride.active);
const p=camera.position.clone();key('KeyW');frame(2);key('KeyW',false);
assert(camera.position.distanceTo(p)>.01);visit.stop();
const before=f.snapshot();camera.position.set(170,100,178);camera.lookAt(190,0,190);frame();
assert(!scene.getObjectByName('vehicle_1').visible);assert.deepEqual(f.snapshot(),before);
const env=createEnvironment(scene,new T.Mesh(),new T.Mesh());
env.sync(core);
const obstacles=()=>core.grid.reduce((n,m,i)=>{
 const {x,z}=core.coords(i);
 return n+Number(!m&&core.land[i]==null&&!core.waterAt(i)&&f.collision.blocked(x,z,.18));
},0);
const count=obstacles();assert(count>100);env.update(0,'inspect',camera.position,frustum,camera);
assert.equal(obstacles(),count);
console.log('PASS model buffers, ride HUD, 2 pointers, keyboard, gamepad, 1P/3P, occlusion, lamps, walking, parked culling and scenery');
