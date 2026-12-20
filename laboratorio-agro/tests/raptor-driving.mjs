import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {createAgroWorld} from '../agro-world.js';
import {createAgriculture} from '../agriculture-001.js';
import {createEnvironment} from '../environment-agro.js';
import {raptorCourse,raptorTerrain,createRaptorDrive} from '../ranger-raptor-001.js';
import {createRangerRaptor} from '../ranger-raptor-model-001.js';
import {drawRaptorScreen,planRaptorRoute,routeProgress} from '../raptor-navigation-001.js';
import {findRaptorCircuit,circuitAt,circuitToWorld} from '../raptor-circuit-001.js';
import {addRaptorCircuit} from '../raptor-circuit-visual-001.js';

const map=JSON.parse(readFileSync(new URL('../mapa-fabrik.json',import.meta.url),'utf8'));
const w=createAgroWorld(map);w.starterRect=map.starter;
const flat={sample:()=>({blocked:false,height:0,depth:0,rock:0,loose:true,mud:0})};
function run(d,frames,gas,turn,controls={}){for(let i=0;i<frames;i++)d.step(.05,gas,turn,controls);return d.state;}
test('burnout prende a picape e anima só as rodas traseiras quando 4x2 freia e acelera',()=>{
 const d=createRaptorDrive(flat,{x:20,z:20,yaw:0});
 const s=run(d,40,1,0,{brake:true,headlights:true});
 assert.equal(s.speed,0);assert.equal(s.x,20);assert.equal(s.z,20);
 assert(s.braking&&s.headlights&&!s.reversing);
 assert.deepEqual(s.wheelRoll.slice(0,2),[0,0]);assert(s.wheelRoll[2]>5&&s.wheelRoll[3]>5);
 assert(d.select('4H').ok);const rear=s.wheelRoll[2];
 run(d,20,1,0,{brake:true});assert.equal(s.wheelRoll[2],rear);
 const front=s.wheelRoll[0];run(d,28,1,0,{handbrake:true});
 assert(s.wheelRoll[0]>front);assert.equal(s.wheelRoll[2],rear);
 run(d,60,-1,0);assert(s.reversing&&!s.braking);
});
test('freio de mão faz a traseira deslizar sem pivotar imóvel nem teleportar',()=>{
 const d=createRaptorDrive(flat,{x:20,z:20,yaw:0});run(d,105,1,0);
 const rear=d.state.wheelRoll[2];let sawSlide=false,minDot=1,maxYaw=0;
 for(let i=0;i<60;i++){
  const {x,z}=d.state;const s=d.step(.05,1,.94,{handbrake:true});
  const dist=Math.hypot(s.x-x,s.z-z);assert(dist<.65);assert.equal(s.wheelRoll[2],rear);
  if(dist>.02)minDot=Math.min(minDot,((s.x-x)*Math.sin(s.yaw)+(s.z-z)*Math.cos(s.yaw))/dist);
  maxYaw=Math.max(maxYaw,Math.abs(s.yaw));sawSlide||=s.sliding;
 }
 assert(sawSlide);assert(maxYaw>1.5,JSON.stringify(d.state));assert(minDot<.95);
});
test('faróis, freio e ré têm luzes independentes e tela física na cabine',()=>{
 const s=new T.Scene(),m=createRangerRaptor(s),d=createRaptorDrive(flat,{x:20,z:20,yaw:0});
 assert.equal(m.screen.name,'Multimídia GPS');assert(m.screen.parent.parent===m.body);
 const state=run(d,20,-1,0,{headlights:true});
 m.render(state,state.travel);assert(m.lowBeam.intensity>0);
 const mat={};m.root.traverse(x=>{if(x.isMesh)mat[x.material.name]=x.material;});
 const white=mat.reverse.color.getHex();m.render({...state,reversing:false,headlights:false,braking:true});
 assert.equal(m.lowBeam.intensity,0);assert.notEqual(mat.reverse.color.getHex(),white);
 assert.equal(mat.brake.color.getHex(),0xff3142);
});
test('GPS gera linha pelo mapa até as pedras e a margem sem atravessar água funda',()=>{
 const trail=raptorCourse(w,map.spawn),ground=raptorTerrain(w,trail.rocks,[]);
 for(const target of [trail.rockEntry,trail.ford.entry]){
  const path=planRaptorRoute(w,ground,map.spawn,target,false);
  assert(path.length>3);assert.deepEqual(path.at(-1),target);
  for(const q of path){const p=ground.sample(q.x,q.z);assert(!p.blocked&&p.depth<=.39);}
  assert(routeProgress(path,map.spawn).point);
 }
 const shown=[],strokes=[];
 const ctx=new Proxy({fillText:t=>shown.push(t),stroke(){strokes.push(this.strokeStyle);}},{
  get(o,k){return k in o?o[k]:(()=>{});}
 });
 drawRaptorScreen(ctx,512,320,{world:w,pose:{...map.spawn,yaw:0},route:planRaptorRoute(w,ground,map.spawn,trail.rockEntry,true),
  target:trail.rockEntry,title:'Pista de pedras',allWheel:true});
 assert(shown.includes('Pista de pedras')&&shown.includes('Rota ativa')&&shown.includes('4x4'));
 assert(strokes.includes('#39d4ff'));
});
test('circuito do mapa real tem rampa renderizada e as rodas sobem junto com o chassi',()=>{
 const scene=new T.Scene(),f=createAgriculture(w);f.add(map.starter);
 const env=createEnvironment(scene,new T.Mesh(new T.PlaneGeometry(192,192)),new T.GridHelper(192,192));env.sync(w);
 const c=findRaptorCircuit(w,map.spawn,(i,x,z)=>!f.contains(i)&&!env.agricultureBlocked(i,x,z));
 assert(c);const p=circuitToWorld(c,0,7.4),a=circuitAt(c,p.x,p.z);
 assert(a.ramp&&a.height>.65);assert(w.publicRoads.mask[w.idx(c.x-c.dx,c.z-c.dz)]);
 const loop=addRaptorCircuit(scene,c);assert(loop.children[0].geometry.index.count>100);
 const terrain=raptorTerrain(w,[],[],()=>false,c),start=circuitToWorld(c,0,1);
 const drive=createRaptorDrive(terrain,{...start,yaw:Math.atan2(c.dx,c.dz)},'4H');let body=0,articulation=0;
 for(let j=0;j<220;j++){
  const s=drive.step(.05,.5,0);body=Math.max(body,s.bodyY);articulation=Math.max(articulation,Math.max(...s.wheelHeight)-Math.min(...s.wheelHeight));
 }
 assert(body>.42);assert(articulation>.16);
});

test('multimídia cabe na câmera padrão da cabine em tela vertical de celular',()=>{
 const s=new T.Scene(),m=createRangerRaptor(s);
 m.render({x:0,z:0,yaw:0,wheelHeight:[0,0,0,0]});
 const c=new T.PerspectiveCamera(94,390/844,.05,650),eye=m.eye(new T.Vector3());
 const yaw=-.18,pitch=-.31;
 c.position.copy(eye);c.lookAt(eye.clone().add(new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))));
 c.updateMatrixWorld();s.updateMatrixWorld(true);
 for(const x of [-.181,.181])for(const y of [-.108,.108]){
  const p=m.screen.localToWorld(new T.Vector3(x,y,0)).project(c);
  assert(Math.abs(p.x)<.97&&Math.abs(p.y)<.94,JSON.stringify(p));
 }
});
