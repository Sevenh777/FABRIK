import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as T from 'three';
import {createAgroWorld} from '../agro-world.js';
import {createAgriculture} from '../agriculture-001.js';
import {createEnvironment} from '../environment-agro.js';
import {RAPTOR,RAPTOR_GEAR_STEP_KMH,raptorKmh,raptorCameraSpeed,raptorCourse,raptorTerrain,createRaptorDrive} from '../ranger-raptor-001.js';
import {createRangerRaptor} from '../ranger-raptor-model-001.js';
import {drawRaptorScreen,planRaptorRoute,routeProgress} from '../raptor-navigation-001.js';
import {createRaptorDirt} from '../raptor-dirt-001.js';
import {createRaptorRouteVisual} from '../raptor-route-visual-001.js';
import {findRaptorCircuit,circuitAt,circuitToWorld,raptorLoopRunup} from '../raptor-circuit-001.js';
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
  const {x,z,speed}=d.state;const s=d.step(.05,1,.94,{handbrake:true});
  const dist=Math.hypot(s.x-x,s.z-z);assert(dist<=Math.abs(speed)*.05+.001);assert.equal(s.wheelRoll[2],rear);
  if(dist>.02)minDot=Math.min(minDot,((s.x-x)*Math.sin(s.yaw)+(s.z-z)*Math.cos(s.yaw))/dist);
  maxYaw=Math.max(maxYaw,Math.abs(s.yaw));sawSlide||=s.sliding;
 }
 assert(sawSlide);assert(maxYaw>1.5,JSON.stringify(d.state));assert(minDot<.95);
});
test('faróis, freio e ré têm luzes independentes e tela física na cabine',()=>{
 const s=new T.Scene(),m=createRangerRaptor(s),d=createRaptorDrive(flat,{x:20,z:20,yaw:0});
 assert.equal(m.screen.name,'Multimídia GPS');assert(m.screen.parent.parent.parent===m.body);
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
 assert(c);const p=circuitToWorld(c,0,8.1),a=circuitAt(c,p.x,p.z);
 assert(a.ramp&&a.height>1.05);
 assert(c.distance>57&&c.edge<30);assert(c.path.length>=14);
 const lap=c.path.reduce((d,p,i)=>d+(i?Math.hypot(p.x-c.path[i-1].x,p.z-c.path[i-1].z):0),0);assert(lap>112,lap);
 assert(c.path.every(p=>Math.hypot(p.x-map.spawn.x,p.z-map.spawn.z)>42));
 for(const [u,v] of [[-2,24.7],[29,17.9],[29.3,27.5],[-2,31.2]]){
  const q=circuitToWorld(c,u,v);assert(circuitAt(c,q.x,q.z).height>.10,`${u},${v}`);
 }
 const loop=addRaptorCircuit(scene,c);assert(loop.children[0].geometry.index.count>100);
 const terrain=raptorTerrain(w,[],[],()=>false,c),start=circuitToWorld(c,0,1);
 const drive=createRaptorDrive(terrain,{...start,yaw:Math.atan2(c.dx,c.dz)},'4H');let body=0,articulation=0;
 for(let j=0;j<140;j++){
  const s=drive.step(.045,.52,0);body=Math.max(body,s.bodyY);articulation=Math.max(articulation,Math.max(...s.wheelHeight)-Math.min(...s.wheelHeight));
 }
 assert(body>.64);assert(articulation>.23);
 const bias=c.mirror??1,side=circuitToWorld(c,28.75,27.5);
 const t=createRaptorDrive(terrain,{...side,yaw:Math.atan2(c.dx,c.dz)},'4H');
 for(let i=0;i<28;i++)t.step(.05,.18,0);
 assert(Math.abs(t.state.roll)>.07,JSON.stringify({roll:t.state.roll,bias}));
});

test('multimídia cabe na câmera padrão da cabine em tela vertical de celular',()=>{
 const s=new T.Scene(),m=createRangerRaptor(s);
 m.render({x:0,z:0,yaw:0,wheelHeight:[0,0,0,0]});
 const c=new T.PerspectiveCamera(104,390/844,.05,650),eye=m.eye(new T.Vector3());
 const yaw=-.225,pitch=-.31;
 c.position.copy(eye);c.lookAt(eye.clone().add(new T.Vector3(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))));
 c.updateMatrixWorld();s.updateMatrixWorld(true);
 for(const x of [-.181,.181])for(const y of [-.108,.108]){
  const p=m.screen.localToWorld(new T.Vector3(x,y,0)).project(c);
  assert(Math.abs(p.x)<.97&&Math.abs(p.y)<.94,JSON.stringify(p));
  const p3=m.screen.localToWorld(new T.Vector3(x,y,0));
  const ray=new T.Raycaster(eye,p3.clone().sub(eye).normalize(),.02,1.3);
  assert.equal(ray.intersectObject(m.root,true)[0]?.object,m.screen,'sem banco ou moldura na frente da imagem');
 }
});

test('escolher Circuito executa a ação do menu e torna a rota visível imediatamente',()=>{
 const src=readFileSync(new URL('../agro.js',import.meta.url),'utf8'),ui=src.slice(src.indexOf('function raptorGoal('),src.indexOf('function bindRaptorHold('));
 const slot={hidden:true},painted=[],worldRoutes=[],linesShown=[],items=[],ctx={
  raptorNav:null,raptorReplan:0,raptorDrive:{state:{x:32,z:33,mode:'2H',speed:0}},
  raptorCircuit:{entry:{x:51,z:80}},raptorTrail:{},raptorGpsHUD:slot,
  raptorGpsText:{},raptorGpsCanvas:{width:512,height:320,getContext:()=>({})},raptorMesh:{drawGPS:x=>painted.push(x)},
  raptorRouteVisual:{show:(r,p)=>worldRoutes.push({r,p})},raptorNotice:0,
  raptorTraction:{setAttribute(){}},raptorHeadlights:{setAttribute(){}},raptorBrake:{setAttribute(){}},raptorHandbrake:{setAttribute(){}},
  raptorLights:false,raptorPressed:()=>false,isRaptor:()=>true,raptorSay:x=>linesShown.push(x),
  routeProgress,raptorLoopRunup:r=>r?.path?raptorLoopRunup(r):null,world:{},raptorLand:{},planRaptorRoute:(_w,_g,from,to)=>[from,{x:36,z:42},to],drawRaptorScreen:(_c,_w,_h,state)=>painted.push(state),
  setMark:()=>{},closePanel:()=>linesShown.push('fechado'),uiText:(el,t)=>el.textContent=t,
  showPanel:()=>{},lines:()=>{},document:{createElement:()=>({})},panelBody:{append(){}},
  button:()=>{},vehicleCard:(_l,title,_info,action)=>items.push({title,action}),el:()=>({}),raptorKmh,save:()=>{}
 };
 runInNewContext(ui+'\nopenRaptorDestinations();',ctx);
 items.find(x=>x.title==='Circuito off-road').action();
 assert(!slot.hidden);assert.equal(ctx.raptorNav.title,'Circuito off-road');assert(painted.length>=2);
 assert.equal(painted[0].route.length,3);assert.equal(worldRoutes[0].p.z,80);
 assert.match(ctx.raptorGpsText.textContent,/Circuito off-road/);assert(linesShown.includes('fechado'));
});
test('terra sai para trás das rodas com aceleração e o efeito não emite dentro do rio',()=>{
 const scene=new T.Scene(),dry={sample:()=>({height:0,depth:0,loose:true,mud:0,blocked:false})},dust=createRaptorDirt(scene,dry);
 const pose={x:20,z:30,yaw:0,speed:5,front:0,wheelRoll:[0,0,0,0]};
 for(let i=0;i<17;i++){
  pose.wheelRoll=pose.wheelRoll.map(v=>v+.25);dust.emit(pose,.05,.95);dust.step(.05);
 }
 const particles=dust.inspect();assert(particles.length>0);
 assert(particles.every(q=>q.z<pose.z-1.10&&q.vz<0));
 for(let i=0;i<24;i++)dust.step(.05);assert.equal(dust.mesh.count,0);
 const river=createRaptorDirt(scene,{sample:()=>({height:-.2,depth:.55,loose:true,mud:0,blocked:false})});
 for(let i=0;i<30;i++){river.emit(pose,.05,1);river.step(.05);}
 assert.equal(river.mesh.count,0);
});
test('polilinha da rota alcança de verdade o novo circuito a partir do pátio da loja',()=>{
 const c=findRaptorCircuit(w,map.spawn),terrain=raptorTerrain(w,[],[],()=>false,c);
 const route=planRaptorRoute(w,terrain,{x:42,z:68},c.entry,false);
 assert(route.length>95);assert.deepEqual(route.at(-1),c.entry);
 const mesh=createRaptorRouteVisual(new T.Scene(),terrain);
 mesh.show(route,c.entry);assert(mesh.guide.geometry.index.count>600);assert(mesh.mark.visible);
});

test('velocímetro a 60 km/h corresponde à distância percorrida na escala da picape',()=>{
 const d=createRaptorDrive(flat,{x:20,z:20,yaw:0}),pedal=(60/raptorKmh(RAPTOR.gameTopSpeed))**(1/1.4);
 const s=run(d,100,pedal,0),start=s.z;run(d,40,pedal,0);
 const wheelbase=2.584,realWheelbase=3.270;
 assert.equal(Math.round(raptorKmh(s.speed)),60);
 assert(Math.abs((s.z-start)*realWheelbase/wheelbase-(60/3.6)*2)<.012);
 assert(s.z-start>26.3);
 const t=createRaptorDrive(flat,{x:20,z:20,yaw:0});run(t,116,1,0);
 assert.equal(Math.round(raptorKmh(t.state.speed)),100);
 run(t,190,1,0);assert.equal(Math.round(raptorKmh(t.state.speed)),146);
});
test('no máximo e com quadros espaçados não atravessa obstáculo de uma célula',()=>{
 const closed={sample:x=>({...flat.sample(),blocked:x>=155.5&&x<156.5})};
 const d=createRaptorDrive(closed,{x:5,z:30,yaw:Math.PI/2});
 let s,max=0;for(let i=0;i<115;i++){s=d.step(.088,1,0);max=Math.max(max,s.speed);}
 assert(max>31.5);assert(s.x<154&&s.x>152);assert.equal(s.speed,0);assert.match(s.note,/obstáculo/i);
});
test('câmera de velocidade responde nas duas vistas sem exagerar o FOV parado',()=>{
 assert.equal(raptorCameraSpeed(0,true,true).fov,104);
 assert.equal(raptorCameraSpeed(0,false,false).fov,47);
 for(const portrait of [true,false])for(const first of [true,false]){
  const stopped=raptorCameraSpeed(0,portrait,first),moving=raptorCameraSpeed(13.17,portrait,first);
  assert(moving.fov>stopped.fov&&moving.fov-stopped.fov<8);
  assert(first?moving.followTightening===0:moving.followTightening>0&&moving.followTightening<.75);
 }
});

test('rampa do mapa tira os quatro pneus do chão e depois aterrissa; devagar não salta',()=>{
 const c=findRaptorCircuit(w,map.spawn),terrain=raptorTerrain(w,[],[],()=>false,c);
 const first=circuitToWorld(c,0,1),yaw=Math.atan2(c.dx,c.dz);
 function drive(gas){
  const d=createRaptorDrive(terrain,{...first,yaw},'4H');let full=0,landed=false,observedAir=false;
  for(let i=0;i<210;i++){
   const s=d.step(.022,gas,0);
   if(s.airborne){
    observedAir=true;
    const points=[[-.72,1.292],[.72,1.292],[-.72,-1.292],[.72,-1.292]];
    if(points.every(([a,b],i)=>s.wheelHeight[i]-terrain.sample(s.x+a*Math.cos(yaw)+b*Math.sin(yaw),s.z-a*Math.sin(yaw)+b*Math.cos(yaw)).height>.16))full+=.022;
    assert(!Object.hasOwn(d.snapshot().pose,'bodyY'));
   }
   if(observedAir&&!s.airborne&&s.landing>0){landed=true;break;}
  }
  return {full,landed,observedAir};
 }
 const fast=drive(1);assert(fast.full>.12,JSON.stringify(fast));assert(fast.landed);
 assert(!drive(.18).observedAir);
});

test('looping acessível no mapa gira fisicamente a Raptor e retorna ao solo na saída',()=>{
 const c=findRaptorCircuit(w,map.spawn),terrain=raptorTerrain(w,[],[],()=>false,c);
 const start=raptorLoopRunup(c),finish=circuitToWorld(c,22.15,25),yaw=Math.atan2(c.dx,c.dz);
 assert(planRaptorRoute(w,terrain,c.entry,start,true).length>10);
 const d=createRaptorDrive(terrain,{...start,yaw},'4H'),m=createRangerRaptor(new T.Scene());
 const visual=addRaptorCircuit(new T.Scene(),c);assert(visual.getObjectByName('Looping de aço'));
 let inverted=false,started=false,completed=false,maximum=0;
 for(let j=0;j<420;j++){
  const s=d.step(.029,1,0);m.render(s);
  if(s.loopAngle!=null){
   started=true;maximum=Math.max(maximum,s.loopAngle);
   if(Math.abs(s.loopAngle-Math.PI)<.15){
    assert(m.root.position.y>7);assert(new T.Vector3(0,1,0).applyQuaternion(m.root.quaternion).y<-.98);
    assert.notEqual(d.snapshot().pose.x,s.x);
    inverted=true;
   }
  } else if(started){
   assert(Math.hypot(finish.x-s.x,finish.z-s.z)<.37);
   assert.equal(m.root.position.y,0);assert(Math.abs(m.root.rotation.x)<.001);completed=true;break;
  }
 }
 assert(inverted&&completed&&maximum>6.16);
});

test('som do motor acompanha aceleração, rotação, troca de marcha e rodas livres',async ()=>{
 const {raptorEngineFrame,createRaptorAudio}=await import('../raptor-audio-001.js');
 const idle=raptorEngineFrame(0,'N',0,false,false);
 assert(idle.rpm<850);assert(raptorEngineFrame(0,'N',1,true,false).rpm>3200);
 assert(raptorEngineFrame(RAPTOR_GEAR_STEP_KMH/raptorKmh(1),2,1,false,false).rpm<raptorEngineFrame((RAPTOR_GEAR_STEP_KMH-.1)/raptorKmh(1),1,1,false,false).rpm);
 const params=()=>({value:0,calls:[],setTargetAtTime(...a){this.calls.push(a);}});
 class FakeAudio{
  constructor(){this.state='suspended';this.currentTime=1;this.sampleRate=8000;FakeAudio.instance=this;this.nodes=[];}
  resume(){this.state='running';return Promise.resolve();}
  suspend(){this.state='suspended';return Promise.resolve();}
  newNode(){const n={frequency:params(),gain:params(),connect(o){return o;},start(){},setPeriodicWave(){}};this.nodes.push(n);return n;}
  createGain(){return this.newNode();}createDynamicsCompressor(){return this.newNode();}
  createOscillator(){return this.newNode();}createBiquadFilter(){return this.newNode();}createBufferSource(){return this.newNode();}
  createPeriodicWave(_r,i){assert(i[3]>.8);return {};}
  createBuffer(_c,size){return {getChannelData:()=>new Float32Array(size)};}
 }
 const audio=createRaptorAudio(FakeAudio);assert(audio.start());await Promise.resolve();
 const ctx=FakeAudio.instance;audio.update({speed:12,gear:8,braking:false,landing:0},.8,true);
 assert(ctx.nodes[0].gain.calls[0][0]>0);assert(ctx.nodes[2].frequency.calls[0][0]>20);
 audio.stop();assert.equal(ctx.nodes[0].gain.calls.at(-1)[0],0);
});
