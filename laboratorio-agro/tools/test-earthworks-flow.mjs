import * as T from 'three';
import {coopHarness} from './coop-harness.mjs';
import {chooseRiverTrial} from '../river-trial-001.js';
import {excavatorArmContact} from '../excavator-001.js';
import {localPoint} from '../campaign-arrival-001.js';
import {TRACK_LINK_COUNT} from '../tracked-tractor-model-001.js';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,unlinkSync} from 'node:fs';
const dir=new URL('../',import.meta.url);
const file=n=>new URL(n,dir);
// Exercita também o código dos modos arquivados, sem oferecer essa seleção em produção.
const agroSource=readFileSync(file('agro.js'),'utf8');
const modeLine="const gameMode=new URLSearchParams(location.search).get('modo')==='carreira'?'campanha':'sandbox';";
assert(agroSource.includes(modeLine),'a seleção de modo do agro.js mudou: atualize modeLine neste teste');
const src=agroSource.replace(modeLine,"const gameMode=new URLSearchParams(location.search).get('modo');");
const map=JSON.parse(readFileSync(file('mapa-fabrik.json'),'utf8'));
const els=new Map(),storage=new Map();let reloads=0,failActiveWrite=false;
const noop=()=>{};
const brush=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),getImageData:()=>({data:new Uint8Array(4)}),measureText:t=>({width:t.length*12})},{get:(t,key)=>t[key]??noop});
const doc={hidden:false,addEventListener:noop,removeEventListener:noop,getElementById:id=>els.get(id),createElement:tag=>element(tag),getRootNode:()=>doc};
function element(tag){return {tag,dataset:{},style:{setProperty:noop},hidden:false,open:false,clientWidth:390,clientHeight:720,width:390,height:720,listeners:{},
 classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},getContext:()=>brush,getRootNode:()=>doc,focus:noop,setAttribute:noop,
 setPointerCapture:noop,hasPointerCapture:()=>false,releasePointerCapture:noop,children:[],append(...children){this.children.push(...children);},
 querySelector(){return element("span");},replaceChildren(...children){this.children=children;}, addEventListener(n,fn){(this.listeners[n]??=[]).push(fn);},removeEventListener:noop,
 getBoundingClientRect:()=>({left:0,top:0,right:390,bottom:720,width:390,height:720}),showModal(){this.open=true;},close(){this.open=false;}};}
const html=readFileSync(file('index.html'),'utf8');
for(const [,id] of html.matchAll(/id="([^"]+)"/g))els.set(id,element(id));
// Controles retirados da página pública: fixtures apenas para os testes históricos.
for(const id of ['coopInvite','coopLobby','coopLobbyTitle','coopLobbyStatus','coopCode','coopCreate','coopJoin'])els.set(id,element(id));
doc.body=element('body');doc.documentElement=element('html');doc.defaultView=globalThis;
Object.assign(globalThis,{Path2D:class{},document:doc,window:globalThis,innerWidth:390,innerHeight:720,devicePixelRatio:1,addEventListener:noop,requestAnimationFrame:noop,localStorage:{getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k),setItem:(k,v)=>{if(failActiveWrite&&k==='fabrik.agro.lab.save.v1')throw Error('QuotaExceededError');storage.set(k,v);}},
 fetch:async()=>({ok:true,json:async()=>map}),location:{search:'',reload:()=>reloads++},matchMedia:()=>({matches:false,addEventListener:noop})});
class Renderer{domElement=element('canvas');setSize(){}setPixelRatio(){}render(){}}
globalThis.gameThree={...T,WebGLRenderer:Renderer};
const transformed=src.replace("import * as T from 'three';","const T=globalThis.gameThree;")
 .replace("boot().catch(e=>{console.error(e);uiText(hint,'Não foi possível abrir o FABRIK Agro. '+e.message);});","await boot();");
const options=new URL('./.works-entry-'+process.pid+'.mjs',dir);
writeFileSync(options,transformed+`\nexport {garage,garageSite,garagePose,garageOwned,garageBlockedReason,showGarage,earth,world,camera,orbit,viewAt,scene,tractor,gradeTractor,save as saveForTest,campaign,campSites,farm,compactHaul,
 tractorDrive,airstrip,raptorYard,haul,mode,startWalk,campDisplay,campMarker,campArrival,campHome,campKit,campFilm,walk,canWalk,weather,millTrial,installMill,startRaptor,raptorDrive,planeState,tractorState,drive,parkedManual,lastManualCombine,campaignDockPoint,combineFieldSpace,startDrive,startPlane,startHaul,campVehiclePose,campStart,campAux,startAux,moveAux,riverTrial,riverTrialVisual,irrigation,sandboxTrees,sandboxRoads,sandboxSurfaces,raptorCircuit,loopCourse,demolition,fleetDamage,fleetTargets,fleetImpact,towing,drawAux,repairFleet,runwayRemoved,planeMesh,roadBuildAllowed,raptorLand,utvLand,env,fellVehicleTrees,bikeLand,moveFallenLogs,graderClear,excavatorClear,campaignCatalog,coopState,coopWork,coopSend};
export function locateWalker(x,z,yaw=0){Object.assign(walk,{x,z,yaw});campRefresh=0;moveWalk(0,new Set());}
export function walkFrames(n,dir){for(let i=0;i<n;i++)moveWalk(1/60,new Set([dir]));}
export function driveFrames(n){for(let i=0;i<n;i++)moveCompact(1/60,new Set(['up']));}
export function positionCombineForTest(p){
 const g=drive,plot=farm.get(g.id);
 g.d=createCombineDrive(p,(x,z,yaw)=>combineFieldSpace(plot,x,z,yaw),(x,z,dx,dz,foot)=>farm.work(g.id,'harvest',x,z,dx,dz,foot),g.dock);
 syncDrive(plot,0);
}
export function combineFrames(n,dir){for(let i=0;i<n;i++)moveDrive(1/60,new Set([dir]));}
export function gameFrames(n){let t=last;for(let i=0;i<n;i++){t+=1000/60;loop(t);}}
export function placeTractor(p){Object.assign(tractorDrive.pose,p);tractor.render({...gradeTractor(p),dt:1});syncEarthHud();}
export function frame(n){for(let i=0;i<n;i++){moveTractor(1/60,new Set());earth.tick(1/60,tractor.bucketFrame);refreshEarth(1/60);}}`);
try{
 const base=await import(options.href+'?initial');
 assert(doc.body.dataset.ready);assert(base.earth.stand,'vaga não encontrada no mapa real');
 assert(!els.get('quickMenu').hidden&&!doc.body.dataset.menuOpen);assert(els.get('towCable').hidden||!base.towing.cable);
 els.get('quickMenu').onclick();assert.equal(doc.body.dataset.menuOpen,'true');
 els.get('quickMenu').onclick();assert(!doc.body.dataset.menuOpen);

 assert(!base.tractor.root.getObjectByName('Pá carregadeira removível'));
 assert(base.campAux.bike,'moto ausente no modo livre');
 assert(base.campAux.utv,'UTV ausente no modo livre');
 {
  const v=base.campAux.utv;
  els.get('vehicles').onclick();
  const card=els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.children?.[0]?.textContent===v.spec.name);
  assert(card&&!card.disabled);await card.onclick();assert.equal(base.mode,'utv');
  assert(v.pose.rigid&&v.pose.rigid.wheels.length===4);
  assert(!els.get('raptorBrakePedal').hidden);
  els.get('tractorCamera').onclick();assert(base.camera.position.distanceTo(v.visual.eye(new T.Vector3()))<.01);
  els.get('tractorCamera').onclick();
  for(let i=0;i<30;i++)base.moveAux(1/60,new Set());
  els.get('exit').onclick();assert.equal(base.mode,'walk');els.get('exit').onclick();assert.equal(base.mode,'map');
  assert(JSON.parse(storage.get('fabrik.agro.lab.save.v1')).fleetPos.utv);
 }

 {
  const v=base.campAux.excavator;
  assert(v,'escavadeira deve aparecer no modo livre');
  els.get('vehicles').onclick();
  const card=els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.children?.[0]?.textContent==='Escavadeira SET7');
  assert(card&&!card.disabled);await card.onclick();assert.equal(base.mode,'excavator');
  assert(!doc.body.dataset.menuOpen,'ao entrar, o menu recolhe');
  els.get('quickMenu').onclick();assert.equal(doc.body.dataset.menuOpen,'true');

  els.get('tractorCamera').onclick();assert.equal(els.get('tractorCamera').textContent,'Câmera: 1ª pessoa');els.get('tractorCamera').onclick();
  assert(v.working);assert(!els.get('excControls').hidden&&els.get('driveTouch').hidden);
  els.get('quickMenu').onclick();assert(!doc.body.dataset.menuOpen&&!els.get('excControls').hidden);
  els.get('quickMenu').onclick();assert.equal(doc.body.dataset.menuOpen,'true');

  assert(!els.get('excSetup').hidden);
  els.get('excSetup').onclick();assert.equal(els.get('panelTitle').textContent,'Controles da escavadeira');
  let opts=els.get('panelBody').children.flatMap(n=>n.children);
  const swing=opts.find(n=>n.textContent.startsWith('Giro da cabine'));
  assert(swing);swing.onclick();
  assert(JSON.parse(storage.get('fabrik.agro.excavator.controls.v1')).swing);
  let prior={...v.arm};
  els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.textContent==='Voltar à escavadeira').onclick();
  const stick=els.get('excLeft');
  stick.listeners.pointerdown[0]({pointerId:181,clientX:305,clientY:360,button:0,preventDefault:noop});
  base.gameFrames(14);
  stick.listeners.pointerup[0]({pointerId:181});
  assert(v.arm.swing>prior.swing+.08,'inversão da cabine deve mudar o sentido na interface real');
  v.arm=prior;
  els.get('excSetup').onclick();
  opts=els.get('panelBody').children.flatMap(n=>n.children);
  opts.find(n=>n.textContent==='Restaurar padrão ISO').onclick();
  assert(!JSON.parse(storage.get('fabrik.agro.excavator.controls.v1')).swing);
  els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.textContent==='Voltar à escavadeira').onclick();
  // Settings are intentionally stored separately, not in a game save.
  storage.delete('fabrik.agro.excavator.controls.v1');
  els.get('auxTool').onclick();base.gameFrames(110);
  const before=base.earth.snapshot();
  const digStick=els.get('excRight');
  digStick.listeners.pointerdown[0]({pointerId:190,clientX:195,clientY:240,button:0,preventDefault:noop});
  base.gameFrames(14);
  digStick.listeners.pointerup[0]({pointerId:190});
  assert(base.earth.excavator.length>0&&base.earth.held.length===0,'automático sem botão manual: '+els.get('operationInfo').textContent);
  els.get('excScoop').onclick();
  assert.notDeepEqual(base.earth.snapshot().vertices,before.vertices);
  const left=els.get('excLeft'),right=els.get('excRight');
  const hold=(el,p,x,y)=>el.listeners.pointerdown[0]({pointerId:p,clientX:195+x,clientY:360+y,button:0,preventDefault:noop});
  const release=(el,p)=>el.listeners.pointerup[0]({pointerId:p});
  const old={...v.arm};
  hold(left,91,110,0);hold(right,92,0,115);
  base.gameFrames(39);
  assert(v.arm.swing<old.swing-.2&&v.arm.boom<old.boom-.2,'dois toques precisam mover giro e lança ao mesmo tempo');
  release(left,91);release(right,92);
  const held=base.earth.excavator.length;assert(held>0);
  hold(right,93,115,0);base.gameFrames(50);release(right,93);
  base.gameFrames(155);
  assert.equal(base.earth.excavator.length,0);
  assert.equal(base.earth.snapshot().vertices.reduce((q,p)=>q+p[1],0)/4+base.earth.loose.length,0);
  const workPose=v.arm;
  v.arm={swing:0,boom:-1.38,stick:.36,tilt:1.02};
  const startTilt=v.arm.tilt;
  hold(right,96,-115,0);
  for(let f=0;f<100;f++){base.gameFrames(1);assert(!excavatorArmContact(v.arm));}
  release(right,96);
  const limited=v.arm.tilt;
  assert(limited<startTilt&&limited>-1.47&&/Limite do braço/.test(els.get('operationInfo').textContent));
  hold(right,97,115,0);base.gameFrames(16);release(right,97);
  assert(v.arm.tilt>limited+.1);
  v.arm=workPose;
  els.get('implement').onclick();assert(!els.get('excControls').hidden&&els.get('driveTouch').hidden);
  base.gameFrames(150);
  let open;
  for(let z=70;z<125&&!open;z++)for(let x=70;x<125&&!open;x++){
   if([0,-.25,-.5,-.8].every(yaw=>base.excavatorClear({x,z,yaw})))open={x,z,yaw:0};
  }
  assert(open);Object.assign(v.pose,open,{speed:0,steer:0});base.gameFrames(2);
  const yaw=v.pose.yaw;
  hold(els.get('excTrackLeft'),181,0,-340);hold(els.get('excTrackRight'),182,0,340);
  base.gameFrames(28);release(els.get('excTrackLeft'),181);release(els.get('excTrackRight'),182);
  base.gameFrames(20);
  assert(v.pose.yaw<yaw,'esteira esquerda avança e direita recua: giro à direita');
  els.get('exit').onclick();assert.equal(base.mode,'walk');els.get('exit').onclick();assert.equal(base.mode,'map');
  const save=JSON.parse(storage.get('fabrik.agro.lab.save.v1'));
  assert.deepEqual(save.fleetPos.excavator.arm,v.arm);
  console.log('BAT no mapa real: embarque, câmeras, dois toques simultâneos, corte, giro, descarga, direção e save passaram.');
 }
 {
  const r=base.riverTrial;
  assert(r,'o mapa precisa ter um trecho de rio experimental');
  assert(base.earth.allowed(r.site.x,r.site.z),'margem experimental deve liberar escavação');
  els.get('earthMenu').onclick();
  const start=els.get('panelBody').children.find(b=>b.textContent==='Testar na margem com a SET7');
  assert(start);await start.onclick();assert.equal(base.mode,'excavator');
  els.get('auxTool').onclick();base.gameFrames(120);
  const at=r.site,soil=base.earth.height(at.x,at.z);
  assert(!r.active().size);
  for(let i=0;i<7&&r.active().size===0;i++){
   els.get('excScoop').onclick();base.gameFrames(12);
   els.get('auxTool').onclick();base.gameFrames(25);
  }
  assert(base.earth.height(at.x,at.z)<soil,els.get('operationInfo').textContent);
  assert(r.depth(at.x,at.z)>0,'a água precisa entrar na margem editada');
  assert(base.riverTrialVisual.mesh.visible&&base.riverTrialVisual.mesh.geometry.attributes.position.count>0);
  const stick=(id,p,x,y,n)=>{
   const el=els.get(id),e={pointerId:p,clientX:195+x,clientY:360+y,button:0,preventDefault:noop};
   el.listeners.pointerdown[0](e);base.gameFrames(n);el.listeners.pointerup[0](e);
  };
  // Curl the loaded bucket before lifting: the hydraulic joint now moves
  // relative to the stick, rather than staying level with the horizon.
  stick('excRight',104,-115,0,32);
  stick('excLeft',102,110,0,95);stick('excRight',101,0,115,55);
  stick('excRight',103,115,0,52);base.gameFrames(210);
  assert.equal(base.earth.excavator.length,0);
  assert(r.depth(at.x,at.z)>0);
  els.get('exit').onclick();assert.equal(base.mode,'walk');els.get('exit').onclick();assert.equal(base.mode,'map');
  const saved=JSON.parse(storage.get('fabrik.agro.lab.save.v1'));
  assert(!saved.riverTrial&&saved.earth.vertices.length>0,'somente o solo precisa ser persistido');
  console.log('Desvio no mapa real: acesso da BAT na margem, corte manual e entrada de água validados.',at.x,at.z);
 }


 {
  const v=base.campAux.grader;
  assert(v&&base.graderClear(v.pose),'motoniveladora precisa nascer numa vaga livre');
  const initial={...v.pose};
  els.get('vehicles').onclick();
  const card=els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.children?.[0]?.textContent==='Motoniveladora SET7 670 P');
  assert(card&&!card.disabled);await card.onclick();assert.equal(base.mode,'grader');
  els.get('tractorCamera').onclick();assert.equal(els.get('tractorCamera').textContent,'Câmera: 1ª pessoa');
  els.get('auxTool').onclick();assert.equal(els.get('auxTool').textContent,'Lâmina: direita');
  els.get('implement').onclick();assert(v.down);
  assert(base.earth.hitch(base.earth.stand).ok);
  const s=Math.sin(initial.yaw),c=Math.cos(initial.yaw);
  const place=(x,z)=>[Math.round(initial.x+x*c+z*s),Math.round(initial.z-x*s+z*c)];
  const [px,pz]=place(0,1);
  assert(base.earth.allowed(px,pz),'zona de partida da lâmina precisa ser editável');
  // Mold a shallow track-sized bump ahead of the blade using the actual loader.
  const frame=new T.Object3D();frame.position.set(px,1,pz-.6);frame.rotation.x=.9;
  const [cx,cz]=base.earth.allowed(96,85)?[96,85]:place(-3,-2);
  assert(base.earth.cut(cx,cz,65)>20);for(let k=0;k<200;k++)base.earth.tick(1/60,frame);
  assert.equal(base.earth.amount,0);
  const earthBefore=base.earth.snapshot();
  els.get('tractorCamera').onclick();
  for(let k=0;k<130;k++)base.moveAux(1/60,new Set(['up']));
  for(let k=0;k<70;k++)base.moveAux(1/60,new Set());
  assert(Math.hypot(v.pose.x-initial.x,v.pose.z-initial.z)>.4);
  const after=base.earth.snapshot();
  assert.notDeepEqual(after.vertices,earthBefore.vertices,'a lâmina precisa redistribuir terra enquanto anda');
  assert.equal(after.vertices.reduce((n,p)=>n+p[1],0),earthBefore.vertices.reduce((n,p)=>n+p[1],0));
  assert(base.earth.hitch(base.earth.stand).ok);
  els.get('exit').onclick();assert.equal(base.mode,'walk');els.get('exit').onclick();assert.equal(base.mode,'map');
  const store=JSON.parse(storage.get('fabrik.agro.lab.save.v1'));
  assert.equal(store.fleetPos.grader.x,v.pose.x);assert.deepEqual(store.earth.vertices,after.vertices);
  console.log('Motoniveladora no mapa real: acesso, duas câmeras, marcha, lâmina, conservação e gravação validados.');
 }

 els.get('vehicles').onclick();
 const bikeCard=els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.children?.[0]?.textContent==='Moto de trilha SET7 Serra 250');
 assert(bikeCard&&!bikeCard.disabled);await bikeCard.onclick();assert.equal(base.mode,'bike');assert(base.campAux.bike.pose.bikePhysics);
 const initialBike={...base.campAux.bike.pose};
 const steering=base.campAux.bike.visual.bars;
 for(let k=0;k<12;k++)base.moveAux(1/60,new Set(['up','right']));
 assert(Math.hypot(base.campAux.bike.pose.x-initialBike.x,base.campAux.bike.pose.z-initialBike.z)>.02);
 assert(steering.rotation.y<0);
 els.get('tractorCamera').onclick();assert(!base.campAux.bike.visual.root.getObjectByName('Piloto da moto').visible);
 for(let k=0;k<64;k++)base.moveAux(1/60,new Set());
 els.get('exit').onclick();assert.equal(base.mode,'walk');els.get('exit').onclick();assert.equal(base.mode,'map');
 assert(base.campAux.medium&&base.campAux.tracked,'os dois tratores devem estar disponíveis em save livre novo');
 for(const [id,label] of [['medium','Trator médio SET7'],['tracked','Trator de esteiras SET7']]){
  els.get('vehicles').onclick();
  const card=els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.children?.[0]?.textContent===label);
  assert(card&&!card.disabled,label);card.onclick();assert.equal(base.mode,id);
  const t=base.campAux[id],q={...t.pose};
  for(let k=0;k<14;k++)base.moveAux(1/60,new Set(['up']));
  assert(Math.hypot(t.pose.x-q.x,t.pose.z-q.z)>.04,label);
  for(let k=0;k<60;k++)base.moveAux(1/60,new Set());
  els.get('exit').onclick();assert.equal(base.mode,'walk');
  els.get('exit').onclick();assert.equal(base.mode,'map');
 }
 els.get('earthMenu').onclick();
 assert.equal(els.get('panelTitle').textContent,'Terraplanagem livre');
 assert(!els.get('panelBody').children.some(b=>b.textContent.includes('Demarcar área')));
 els.get('panelBody').children.find(b=>b.textContent==='Entrar no trator grande').onclick();
 assert(els.get('earthJoystick').hidden);
 base.placeTractor({...base.earth.stand,speed:0});assert(!els.get('loaderHitch').disabled);
 els.get('loaderHitch').onclick();assert(base.earth.mounted&&!els.get('earthJoystick').hidden);
 const ground=[];
 for(let z=85;z<115;z++)for(let x=85;x<125;x++)if(base.earth.allowed(x,z))ground.push({x,z});
 const cut=ground[0],fill=ground.find(p=>p.x>cut.x+5&&base.earth.allowed(p.x,p.z+1)&&base.earth.allowed(p.x,p.z+2));
 assert(cut&&fill);
 const stick=els.get('loaderStick');
 function steer(id,x,y,n){
  const e={button:0,pointerId:id,clientX:195+x,clientY:360+y,preventDefault:noop};
  for(const f of stick.listeners.pointerdown)f(e);base.frame(n);for(const f of stick.listeners.pointerup)f(e);
 }
 base.placeTractor({...cut,z:cut.z-1.74,yaw:0,speed:0});
 steer(4,0,100,66);base.frame(22);
 const autoScoop=base.earth.amount;assert(autoScoop>0,'baixar a pá em contato recolhe automaticamente');
 els.get('scoop').onclick();const loaded=base.earth.amount;assert(loaded>=autoScoop&&loaded<=autoScoop+10,els.get('operationInfo').textContent);
 assert(base.earth.height(cut.x,cut.z)<0);
 steer(5,0,-100,63);
 const pending=base.earth.amount;assert.equal(pending,loaded);
 base.placeTractor({...fill,z:fill.z-1.6,yaw:0,speed:0});
 // Full bucket and raised boom on an uphill stance: drive the actual touch control.
 for(let n=0;n<5;n++)base.earth.cut(ground[n+1].x,ground[n+1].z,14);
 assert.equal(base.earth.amount,72);
 const originalGrade=base.tractor.render;
 base.tractor.render=p=>originalGrade({...p,pitch:-.19});
 steer(6,100,0,100);base.frame(180);
 base.tractor.render=originalGrade;
 assert.equal(base.earth.amount,0);
 assert(base.earth.height(fill.x,fill.z)>0||base.earth.height(fill.x,fill.z+1)>0||base.earth.height(fill.x,fill.z+2)>0);
 els.get('exit').onclick();els.get('save').onclick();
 assert.equal(base.mode,'walk');assert(!els.get('walkStick').hidden);
 assert(Math.hypot(base.walk.x-fill.x,base.walk.z-(fill.z-1.6))<2.5);
 const reopened=await import(options.href+'?reopen');
 assert.deepEqual(reopened.earth.snapshot(),base.earth.snapshot());
 assert(reopened.riverTrial.depth(base.riverTrial.site.x,base.riverTrial.site.z)>0,'o canal deve voltar cheio ao reabrir');
 assert(reopened.campAux.tracked&&reopened.campAux.medium);
 assert(reopened.tractor.root.getObjectByName('Pá carregadeira removível'));
 const active='fabrik.agro.lab.save.v1',backup=active+'.previous',old=storage.get(active);
 const menu=label=>els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.textContent===label);
 const openReset=()=>{els.get('gameMenu').onclick();menu('Começar do zero').onclick();};
 openReset();menu('Cancelar').onclick();assert.equal(reloads,0);assert.equal(storage.get(active),old);
 openReset();failActiveWrite=true;menu('Começar do zero').onclick();failActiveWrite=false;
 assert.equal(reloads,0);assert.equal(storage.get(active),old);assert(!storage.has(backup));
 assert(els.get('panelBody').children.some(n=>n.textContent?.includes('não conseguiu')));
 menu('Começar do zero').onclick();assert.equal(reloads,1);assert(JSON.parse(storage.get(active)).fresh);
 assert.deepEqual(JSON.parse(storage.get(backup)).earth,base.earth.snapshot());
 const fresh=await import(options.href+'?new-game');
 assert.equal(fresh.earth.revision,0);assert(!fresh.earth.mounted);assert.equal(fresh.world.getClock(),0);
 const current=storage.get(active);assert(!JSON.parse(current).fresh);
 // An old tab must not replace the fresh game during its next save.
 base.saveForTest();assert.equal(storage.get(active),current);
 els.get('gameMenu').onclick();menu('Recuperar partida anterior').onclick();menu('Recuperar partida').onclick();
 assert.equal(reloads,2);const restored=await import(options.href+'?restored');
 assert.deepEqual(restored.earth.snapshot(),base.earth.snapshot());
 assert.deepEqual(JSON.parse(storage.get(backup)).earth,fresh.earth.snapshot());
 console.log('Nova partida: cancelar, falha de armazenamento, reiniciar, proteger de outra aba e recuperar validados.');
 // The player cannot choose weather, including in the free Lab; an old UI preference is ignored.
 assert(!els.has('weatherMenu')&&!els.has('weatherOperate'));
 const restoredRaw=storage.get(active),beforeWeather=JSON.parse(restoredRaw);
 storage.set('fabrik.agro.visual-weather.v1','clear');
 storage.set(active,JSON.stringify({...beforeWeather,weather:{version:1,kind:'storm',remaining:4.55}}));
 const seenStorm=await import(options.href+'?climate-reopen');
 const priorTerrain=seenStorm.earth.snapshot(),priorFarm=seenStorm.farm.snapshot();
 const remaining=seenStorm.weather.snapshot().remaining;
 assert.equal(seenStorm.weather.snapshot().kind,'storm');
 seenStorm.gameFrames(244);
 assert.equal(seenStorm.weather.snapshot().kind,'storm');
 assert(remaining>seenStorm.weather.snapshot().remaining);
 assert(seenStorm.scene.getObjectByName('Chuva do Agro').visible);
 assert.deepEqual(seenStorm.earth.snapshot(),priorTerrain);
 assert.deepEqual(seenStorm.farm.snapshot(),priorFarm);
 seenStorm.gameFrames(40);
 assert(['rain','cloudy'].includes(seenStorm.weather.snapshot().kind));
 // Reopen the same run with modern weather state and verify no legacy preference rewrites it.
 seenStorm.saveForTest();
 const savedWeather=JSON.parse(storage.get(active)).weather;
 const sameWeather=await import(options.href+'?same-episode');
 assert.deepEqual(sameWeather.weather.snapshot(),savedWeather);
 const f=sameWeather.farm.list()[0];
 const dismount=(kind,pose,game=sameWeather)=>{
  assert.equal(game.mode,kind);assert(els.get('exit').textContent.includes('Sair'));
  els.get('exit').onclick();assert.equal(game.mode,'walk',els.get('operationInfo').textContent);
  assert(!els.get('walkStick').hidden&&Number.isFinite(game.walk.x));
  assert(game.canWalk(game.walk.x,game.walk.z));
  assert(Math.hypot(game.walk.x-pose.x,game.walk.z-pose.z)<3.5);
  els.get('exit').onclick();assert.equal(game.mode,'map');
 };
 sameWeather.startPlane();assert.equal(sameWeather.mode,'plane');
 sameWeather.planeState.ground=false;els.get('exit').onclick();assert.equal(sameWeather.mode,'plane');
 sameWeather.planeState.ground=true;dismount('plane',sameWeather.planeState);
 sameWeather.startDrive(f.id,'plow');dismount('drive',{...sameWeather.tractorState()});
 sameWeather.startDrive(f.id,'harvest');dismount('combine',{...sameWeather.tractorState()});assert(sameWeather.parkedManual);
 assert(sameWeather.millTrial.order('retail').ok);sameWeather.installMill(f.id);
 sameWeather.startHaul();dismount('truck',{...sameWeather.haul.pose});
 const parkedLab=storage.get(active),owned=JSON.parse(parkedLab);
 owned.raptorDeal={version:1,flour:192,manualTrips:3,owned:true};
 storage.set(active,JSON.stringify(owned));location.search='?fisica=classica';
 const raptor=await import(options.href+'?raptor-test');
 await raptor.startRaptor();assert.equal(raptor.mode,'raptor');
 raptor.raptorDrive.state.airborne=true;els.get('exit').onclick();assert.equal(raptor.mode,'raptor');
 raptor.raptorDrive.state.airborne=false;dismount('raptor',{...raptor.raptorDrive.state},raptor);
 storage.set(active,parkedLab);
 console.log('Clima visual e saída direta no avião, trator de campo, colheitadeira, caminhão e Raptor validados.');
 const labState=storage.get(active);
 location.search='?modo=campanha';
 const camp=await import(options.href+'?campaign');
 assert.equal(camp.campaign.state().cash,0);
 assert.equal(camp.campaign.state().tractor,false);
 assert.equal(camp.compactHaul.pose,null);assert(!camp.tractor.root.visible);
 assert(!camp.airstrip&&!camp.raptorYard&&!camp.haul.pose);
 assert(els.get('helpersMenu').hidden&&els.get('earthMenu').hidden);
 assert.equal(camp.campArrival,'cinematic');
 assert(!els.get('arrivalScene').hidden&&els.get('hud').hidden);
 assert(camp.campHome,'casa ausente no mapa real');
 const campaignStorage=active+'.career';
 const freshCamp=storage.get(campaignStorage);
 const firstCam=camp.camera.position.clone();
 camp.gameFrames(250);assert(camp.camera.position.distanceTo(firstCam)>.6);
 assert.equal(camp.world.getClock(),0);assert(camp.scene.getObjectByName('Fumaça do escapamento').visible);
 camp.gameFrames(910);assert.equal(camp.campArrival,'house');assert.equal(camp.mode,'walk');
 assert.equal(els.get('operationTitle').textContent,'1/3 · Entre na cabana');
 assert(els.get('handTool').hidden);
 camp.walkFrames(77,'up');
 assert.equal(els.get('operationTitle').textContent,'2/3 · Pegue as ferramentas','a porta precisa deixar entrar andando');
 const indoors=(x,z)=>{const q=localPoint(camp.campHome,x,z);camp.locateWalker(q.x,q.z);};
 indoors(.10,-.68);assert.equal(els.get('inspectWalk').textContent,'Pegar ferramentas');
 els.get('inspectWalk').onclick();assert(camp.campKit.tools&&!camp.campKit.seeds);assert.equal(camp.campArrival,'house');
 indoors(.54,.78);assert.equal(els.get('inspectWalk').textContent,'Abrir baú e pegar sementes');
 els.get('inspectWalk').onclick();assert(camp.campKit.seeds);assert.equal(camp.campArrival,'farm');
 assert.equal(JSON.parse(storage.get(campaignStorage)).arrival,'farm');
 assert(camp.campDisplay,'trator de vitrine ausente');
 const field=camp.farm.list()[0];assert.equal(field.area,24);
 function together(label){return els.get('panelBody').children.find(n=>n.textContent===label)||menu(label);}
 function fieldOperation(job,rows=field.width){
  camp.locateWalker(field.x,field.z+field.depth-1);
  assert(els.get('handTool').textContent.includes(job));
  els.get('handTool').onclick();
  for(let j=0;j<rows;j++){
   camp.locateWalker(field.x+j,field.z+field.depth-1);
   camp.walkFrames(100,'up');
  }
 }
 // The same walking control and tool button work each row of both harvests.
 for(let harvest=1;harvest<=2;harvest++){
  fieldOperation('Arar');assert.equal(camp.farm.coverage(camp.farm.get(field.id)).tilled,24);
  fieldOperation('Semear');assert.notEqual(camp.farm.get(field.id).plantedAt,null);
  camp.locateWalker(field.x,field.z);
  assert(els.get('operationTitle').textContent.includes('Espere o trigo'));
  if(harvest===1){
   els.get('careerAction').onclick();(together('Visitar a concessionária')??els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.textContent==='Visitar a concessionária')).onclick();
   assert(camp.campMarker.visible);assert.equal(camp.campMarker.position.x,camp.campSites.shop.x);
  }
  for(let i=0;i<150;i++)camp.world.advance();
  fieldOperation('Colher',harvest===1?4:2);
  assert.equal(camp.farm.baggedCrops().wheat,harvest===1?24:12);
  const mill=camp.campSites.mill;
  camp.locateWalker(mill.x,mill.z+1);els.get('inspectWalk').onclick();
  const batches=harvest===1?4:2;
  for(let k=0;k<batches;k++){together('Girar a manivela').onclick();camp.gameFrames(70);}
  assert.equal(camp.campaign.state().flour,6*batches);assert.equal(camp.farm.baggedCrops().wheat,0);
  const {shop,market}=camp.campSites;
  const visit=q=>{els.get('close').onclick();camp.locateWalker(q.x+1,q.z);els.get('inspectWalk').onclick();};
  visit(market);
  if(harvest===1){
   together('Vender farinha · R$ 192').onclick();
   assert.equal(camp.campaign.state().cash,192);
   visit(shop);assert(together('Faltam R$ 128').disabled);visit(market);
   together('Aceitar encomenda').onclick();
   const locked=together('Encomenda · 0/12 farinhas');
   assert(locked.disabled);locked.onclick();assert.equal(camp.campaign.state().cash,192);
   els.get('close').onclick();
  }else{
   const deliver=together('Entregar encomenda · R$ 144');
   const campaignStorage=active+'.career';
   assert.equal(JSON.parse(storage.get(campaignStorage)).campaign.order,'active');
   deliver.onclick();deliver.onclick();
   assert.equal(camp.campaign.state().cash,336);assert.equal(camp.campaign.state().order,'complete');
   visit(shop);
  }
 }
 together('Comprar trator · R$ 320').onclick();
 assert.equal(camp.campaign.state().cash,16);
 assert(camp.campaign.state().tractor&&camp.compactHaul.pose);
 const tractorAt=camp.compactHaul.pose;
 camp.locateWalker(tractorAt.x+1,tractorAt.z);els.get('inspectWalk').onclick();
 assert.equal(camp.mode,'compact');
 const beforeDriving={...camp.compactHaul.pose};
 camp.driveFrames(18);
 assert(Math.hypot(camp.compactHaul.pose.x-beforeDriving.x,camp.compactHaul.pose.z-beforeDriving.z)>.04);
 els.get('exit').onclick();assert.equal(camp.mode,'compact'); // still moving
 for(let i=0;i<60;i++)camp.gameFrames(1);
 const parked={...camp.compactHaul.pose};
 els.get('exit').onclick();assert.equal(camp.mode,'walk',els.get('operationInfo').textContent);
 assert.deepEqual(camp.compactHaul.pose,parked);assert(Math.hypot(camp.walk.x-parked.x,camp.walk.z-parked.z)<2);
 camp.saveForTest();
 assert.equal(storage.get(active),labState);
 const resume=await import(options.href+'?campaign-reopen');
 assert.equal(resume.campArrival,'farm');assert.deepEqual(resume.campHome,camp.campHome);
 assert.equal(resume.campaign.state().cash,16);assert(resume.campaign.state().tractor&&resume.compactHaul.pose);
 // Synthetic funds in a disposable save; buy through the real shop, then harvest and unload.
 const purchase=JSON.parse(storage.get(campaignStorage));
 purchase.campaign.cash=556;
 storage.set(campaignStorage,JSON.stringify(purchase));const c=await import(options.href+'?campaign-combine-buy');
 els.get('walk').onclick();c.locateWalker(c.campSites.shop.x+1,c.campSites.shop.z);els.get('inspectWalk').onclick();
 const buyCombine=together('Comprar colheitadeira SET7 · R$ 540');
 assert(buyCombine&&!buyCombine.disabled);buyCombine.onclick();buyCombine.onclick();
 assert(c.campaign.state().combine);assert.equal(c.campaign.state().cash,16);assert(c.parkedManual);
 els.get('close').onclick();
 const p=c.farm.list()[0], q=c.lastManualCombine; c.locateWalker(q.x+1.35,q.z);
 assert.equal(els.get('inspectWalk').textContent,'Entrar na colheitadeira');els.get('inspectWalk').onclick();
 assert.equal(c.mode,'combine');assert(!els.get('cartUnload').hidden&&els.get('cartUnload').disabled,'com o trator pequeno, a transferência aparece e espera a carretinha');
 const safe=[];
 for(let z=p.z-1;z<=p.z+p.depth;z+=.5)for(let x=p.x-1;x<=p.x+p.width;x+=.5)
  for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2])if(c.combineFieldSpace(p,x,z,yaw))safe.push({x,z,yaw});
 let harvested=0;
 for(const start of safe){
  c.positionCombineForTest(start);els.get('implement').onclick();c.combineFrames(29,'up');
  harvested=c.farm.get(p.id).tank;if(harvested)break;
 }
 assert(harvested>0,'colheitadeira deve colher fisicamente trigo maduro');
 for(const start of safe){
  c.positionCombineForTest(start);
  if(!els.get('unload').disabled)break;
 }
 assert(!els.get('unload').disabled,'deve existir uma posição para descarregar');
 els.get('unload').onclick();assert.equal(c.farm.get(p.id).tank,0);assert.equal(c.farm.get(p.id).stock,harvested);
 c.gameFrames(66);els.get('exit').onclick();assert.equal(c.mode,'walk');
 const pad=c.campaignDockPoint();c.locateWalker(pad.x,pad.z);assert.equal(els.get('inspectWalk').textContent,'Recolher trigo');els.get('inspectWalk').onclick();
 assert.equal(c.farm.get(p.id).stock,0);assert.equal(c.farm.baggedCrops().wheat,harvested);
 const harvestSave=await import(options.href+'?campaign-combine-reopen');assert(harvestSave.parkedManual);
 assert.equal(harvestSave.campaign.state().cash,16);assert(harvestSave.campaign.state().combine);
 assert.equal(harvestSave.farm.baggedCrops().wheat,harvested);assert.equal(storage.get(active),labState);
 console.log('Campanha: compra única da colheitadeira, condução, colheita, doca e save validados.');
 // Skip restores exactly the same spawn and does not grant the tools.
 const savedFarm=storage.get(campaignStorage);
 storage.set(campaignStorage,freshCamp);
 const skip=await import(options.href+'?campaign-skip');
 els.get('arrivalSkip').onclick();
 assert.equal(skip.campArrival,'house');assert.deepEqual(skip.walk,skip.campFilm.walkStart());
 assert(els.get('arrivalScene').hidden&&els.get('handTool').hidden);
 const afterSkip=await import(options.href+'?campaign-skip-reopen');
 assert.equal(afterSkip.campArrival,'house');assert.equal(afterSkip.mode,'walk');
 const legacy=JSON.parse(savedFarm);delete legacy.arrival;delete legacy.campaign.combine;
 storage.set(campaignStorage,JSON.stringify(legacy));
 const oldCamp=await import(options.href+'?legacy-campaign');
 assert.equal(oldCamp.campArrival,null);
 assert.equal(oldCamp.campaign.state().cash,16);
 assert.deepEqual(oldCamp.farm.snapshot(),harvestSave.farm.snapshot());
 assert.equal(storage.get(active),labState);
 // Two full new crop chains through the real campaign controls, with a clean seedbed fixture.
 const working=JSON.parse(storage.get(campaignStorage)),bed=working.farm.plots[0];
 Object.assign(bed,{cover:'0'.repeat(bed.width*bed.depth),plantedAt:null,tank:0,stock:0,stockCrops:{},crop:'wheat',treated:null,fertilized:0});
 working.farm.bagged=0;working.farm.baggedCrops={};
 storage.set(campaignStorage,JSON.stringify(working));
 const diverse=await import(options.href+'?crop-chains');
 els.get('walk').onclick();
 const pf=diverse.farm.list()[0];
 function useHand(job){
  diverse.locateWalker(pf.x,pf.z+pf.depth-1);
  assert(els.get('handTool').textContent.includes(job),els.get('handTool').textContent);
  els.get('handTool').onclick();
  for(let j=0;j<pf.width;j++){
   diverse.locateWalker(pf.x+j,pf.z+pf.depth-1);
   diverse.walkFrames(100,'up');
  }
 }
 const atMill=()=>{const m=diverse.campSites.mill;diverse.locateWalker(m.x,m.z+1);els.get('inspectWalk').onclick();};
 const atMarket=()=>{const m=diverse.campSites.market;diverse.locateWalker(m.x+1,m.z);els.get('inspectWalk').onclick();};
 for(const [crop,choice,harvest,process,item,value] of [
  ['corn','Milho → Fubá · R$ 13/un.','Colher milho','Moer milho → Fubá','cornmeal',312],
  ['canola','Canola → Óleo de canola · R$ 11/un.','Colher canola','Prensar canola → Óleo','oil',264]
 ]){
  diverse.locateWalker(pf.x,pf.z);
  els.get('inspectWalk').onclick();together('Escolher cultura').onclick();together(choice).onclick();els.get('close').onclick();
  assert.equal(diverse.farm.get(pf.id).crop,crop);
  useHand('Arar');useHand('Semear');
  for(let k=0;k<230;k++)diverse.world.advance();
  useHand(harvest);
  assert.equal(diverse.farm.baggedCrops()[crop],24);
  atMill();
  for(let k=0;k<4;k++){together(process).onclick();diverse.gameFrames(105);}
  assert.equal(diverse.campaign.state().goods[item],24);
  assert.equal(diverse.farm.baggedCrops()[crop]??0,0);
  atMarket();const before=diverse.campaign.state().cash;
  together('Vender '+(item==='oil'?'óleo de canola':'fubá')+' · R$ '+value).onclick();
  assert.equal(diverse.campaign.state().cash,before+value);assert.equal(diverse.campaign.state().goods[item],0);
  els.get('close').onclick();
 }
 assert.equal(JSON.parse(storage.get(campaignStorage)).campaign.cash,working.campaign.cash+576);
 assert.equal(storage.get(active),labState);
 console.log('Campanha: milho → fubá e canola → óleo testados do plantio até a venda.');
 // Store purchases use temporary money in a throwaway fixture; all six models must appear and be mountable.
 const cashSave=JSON.parse(storage.get(campaignStorage));cashSave.campaign.cash=12000;cashSave.campaign.flour=7;
 storage.set(campaignStorage,JSON.stringify(cashSave));location.search='?modo=campanha&fisica=classica';
 const fleet=await import(options.href+'?campaign-fleet');
 els.get('walk').onclick();
 const catalogShop=fleet.campSites.shop;
 fleet.locateWalker(catalogShop.x+1,catalogShop.z);els.get('inspectWalk').onclick();together('Catálogo de veículos').onclick();
 const card=(label)=>els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.children?.[0]?.textContent===label);
 for(const [id,label] of [['medium','Trator médio SET7 · R$ 620'],['truck','Caminhão SET7 · R$ 780'],['tractor','Trator grande SET7 · R$ 900'],['tracked','Trator de esteiras SET7 · R$ 1.250'],['plane','Avião agrícola SET7 · R$ 1.500'],['raptor','SET7 Raptor · R$ 4.800']]){
  const b=card(label);assert(b&&!b.disabled,label);
  b.onclick();assert(fleet.campaign.owns(id),label+': '+els.get('panelBody').children[0]?.textContent);
  assert(fleet.campVehiclePose(id));
 }
 assert.equal(fleet.campaign.state().cash,2150);
 const track=fleet.campAux.tracked;
 assert.equal(track.visual.root.getObjectByName('Esteiras com sapatas animadas').count,2*TRACK_LINK_COUNT);
 assert(track.spec.width>fleet.campAux.medium.spec.width);
 els.get('close').onclick();
 function parkBeside(game,id){const q=game.campVehiclePose(id);if(game.mode==='map')els.get('walk').onclick();game.locateWalker(q.x+1.36,q.z);}
 for(const id of ['medium','tracked','tractor','plane','raptor','truck']){
  parkBeside(fleet,id);await fleet.campStart(id);assert.equal(fleet.mode,id,els.get('operationInfo').textContent);
  if(id==='tracked'){
   const field=fleet.farm.list()[0],parked={...track.pose};
   Object.assign(track.pose,{x:field.x+.49,z:field.z+2.4,yaw:Math.PI/2,speed:0});
   els.get('implement').onclick();
   for(let k=0;k<43;k++)fleet.moveAux(1/60,new Set(['up']));
   const worked=fleet.farm.get(field.id);
   assert(worked.cover.split('').filter(v=>v==='1').length>=5,'arado largo precisa preparar várias células reais');
   els.get('implement').onclick();
   Object.assign(track.pose,parked);
   els.get('auxTool').onclick();assert.equal(track.tool,'seed');
   els.get('implement').onclick();assert(track.down);
   els.get('auxTool').onclick();assert.equal(track.tool,'seed');
   els.get('implement').onclick();
  }
  if(id==='truck'){
   assert(!els.get('truckLoad').disabled);els.get('truckLoad').onclick();
   assert.equal(fleet.haul.cargo,7);assert.equal(fleet.campaign.state().flour,0);
   const market=fleet.campSites.market,spot={x:market.x+1.3,z:market.z,yaw:0,speed:0,steer:0};
   fleet.haul.updatePose(spot);fleet.gameFrames(18);
   fleet.haul.updatePose(spot);els.get('truckDrop').onclick();assert.equal(fleet.haul.cargo,0);
   assert.equal(fleet.campaign.state().cash,2206);
  }
  els.get('exit').onclick();assert.equal(fleet.mode,'walk',id+': '+els.get('operationInfo').textContent);
 }
 const again=await import(options.href+'?campaign-fleet-reopen');
 for(const id of ['medium','tracked','tractor','plane','raptor','truck']){
  assert(again.campaign.owns(id));assert(again.campVehiclePose(id),id);
 }
 assert.equal(again.campAux.tracked.tool,'seed');assert.equal(again.campaign.state().cash,2206);
 assert.equal(storage.get(active),labState);
 assert(!again.campaign.owns('bike')&&!again.campVehiclePose('bike'));
 els.get('walk').onclick();again.locateWalker(again.campSites.shop.x+1,again.campSites.shop.z);
 els.get('inspectWalk').onclick();together('Catálogo de veículos').onclick();
 const offer=card('Moto de trilha SET7 Serra 250 · R$ 420');
 assert(offer&&!offer.disabled);offer.onclick();assert(again.campaign.owns('bike'));
 assert.equal(again.campaign.state().cash,1786);
 els.get('close').onclick();parkBeside(again,'bike');await again.campStart('bike');assert.equal(again.mode,'bike');assert(again.campAux.bike.pose.bikePhysics);
 els.get('exit').onclick();assert.equal(again.mode,'walk');
 const bikeResume=await import(options.href+'?campaign-bike-reopen');
 assert(bikeResume.campaign.owns('bike')&&bikeResume.campVehiclePose('bike'));
 assert.equal(bikeResume.campaign.state().cash,1786);
 // Separate disposable campaign fixture with sufficient funds for the new UTV.
 {
  const key='fabrik.agro.lab.save.v1.career',old=storage.get(key),data=JSON.parse(old);
  data.campaign.cash=3000;storage.set(key,JSON.stringify(data));
  const u=await import(options.href+'?campaign-utv-buy');
  assert(!u.campaign.owns('utv')&&!u.campAux.utv);
  els.get('walk').onclick();u.locateWalker(u.campSites.shop.x+1,u.campSites.shop.z);
  els.get('inspectWalk').onclick();together('Catálogo de veículos').onclick();
  const buy=card('UTV SET7 Trail 4×4 · R$ 2.400');assert(buy&&!buy.disabled);buy.onclick();
  assert(u.campaign.owns('utv')&&u.campAux.utv);assert.equal(u.campaign.state().cash,600);
  els.get('close').onclick();parkBeside(u,'utv');await u.campStart('utv');assert.equal(u.mode,'utv');
  els.get('exit').onclick();assert.equal(u.mode,'walk');u.saveForTest();
  const reload=await import(options.href+'?campaign-utv-reopen');
  assert(reload.campaign.owns('utv')&&reload.campAux.utv);assert.equal(reload.campaign.state().cash,600);
  storage.set(key,old);
 }
 console.log('UTV: teste livre, duas câmeras, compra e reabertura na Campanha validados.');

 console.log('Moto: teste no modo livre, compra, embarque, câmera e reabertura na Campanha validados.');
 console.log('Frota da Campanha: seis compras e embarques, esteiras e implementos, entrega real e retomada validados.');
 console.log('Abertura: câmera, conclusão natural, pulo, porta, mural, retomada e save legado validados.');
 console.log('Campanha: zero veículos, duas safras manuais, moenda, venda, encomenda, compra, direção e saves independentes validados.');
 {
  const oldFree=storage.get('fabrik.agro.lab.save.v1'),oldCamp=storage.get('fabrik.agro.lab.save.v1.career');
  location.search='?modo=rios';
  const wide=await import(options.href+'?whole-map-rivers');
  assert(wide.riverTrial.mapWide&&!wide.riverTrial.site&&wide.irrigation);
  const {world,earth}=wide,water=wide.riverTrial;
  const pick=anchor=>chooseRiverTrial(world,anchor,(_i,x,z)=>!earth.allowed(x,z),()=>true);
  const ends=[pick({x:32,z:30}),pick({x:160,z:160})];
  assert(ends.every(Boolean)&&Math.hypot(ends[0].x-ends[1].x,ends[0].z-ends[1].z)>100);
  for(const p of ends){
   assert(earth.allowed(p.x,p.z));
   assert.equal(earth.cut(p.x,p.z,56,true),56);
   earth.excavator.length=0; // Remove the test load, independent of the UI scooping scenario above.
  }
  wide.gameFrames(70);
  assert(ends.every(p=>water.depth(p.x,p.z)>.04),JSON.stringify(ends));
  assert(wide.riverTrialVisual.size()>=2);
  wide.saveForTest();
  assert(storage.has('fabrik.agro.lab.save.v1.rios'));
  assert.equal(storage.get('fabrik.agro.lab.save.v1'),oldFree);
  assert.equal(storage.get('fabrik.agro.lab.save.v1.career'),oldCamp);
  const back=await import(options.href+'?whole-map-rivers-reload');
  assert(ends.every(p=>back.riverTrial.depth(p.x,p.z)>.04));
  assert.equal(storage.get('fabrik.agro.lab.save.v1'),oldFree);
  assert.equal(storage.get('fabrik.agro.lab.save.v1.career'),oldCamp);
  console.log('Mapa todo: duas margens distantes, nova água visível, reabertura e chaves de save isoladas.',ends.map(({x,z})=>[x,z]));
 }
 {
  const copies=new Map(storage);
  location.search='?modo=sandbox';
  const sand=await import(options.href+'?sandbox-trees');
  assert(sand.sandboxTrees&&sand.riverTrial.mapWide);
  assert(sand.demolition.objects.size>=3,'marcos existentes devem ser registrados');
  assert.equal(sand.world.publicRoads.sites.length,0);
  assert(![...sand.demolition.objects.keys()].some(id=>id.startsWith('empresa:')));

  assert(sand.riverTrial.editableBed);
  const riverCells=[...sand.riverTrial.active().values()].filter(p=>sand.world.water[p.id]&&sand.earth.allowed(p.x,p.z));
  const riverCell=riverCells.find(p=>p.x>20&&p.z>20&&p.x<170&&p.z<170);
  assert(riverCell,'leito do rio editável no mapa real');
  const bedHeight=sand.earth.height(riverCell.x,riverCell.z),depth=sand.riverTrial.depth(riverCell.x,riverCell.z);
  assert(bedHeight<0&&depth>0);
  assert.equal(sand.earth.cut(riverCell.x,riverCell.z,36,true),36);
  sand.gameFrames(20);
  assert(sand.earth.height(riverCell.x,riverCell.z)<bedHeight-.20);
  assert(sand.riverTrial.depth(riverCell.x,riverCell.z)>depth+.20);
  sand.earth.excavator.length=0;

  // Original road and resource cells are editable in the actual map.
  const roadCell=[...sand.world.publicRoads.mask.keys()].find(i=>sand.world.publicRoads.mask[i]&&sand.earth.allowed(...Object.values(sand.world.coords(i)))&&!sand.world.waterAt(i));
  assert(roadCell!==undefined,'estrada original editável');
  const roadPos=sand.world.coords(roadCell),roadH=sand.earth.height(roadPos.x,roadPos.z);
  assert.equal(sand.earth.cut(roadPos.x,roadPos.z,24,true),24);
  assert.equal(sand.world.publicRoads.mask[roadCell],0);
  assert(sand.earth.height(roadPos.x,roadPos.z)<roadH-.14);
  sand.earth.excavator.length=0;
  const mineral=sand.world.land.findIndex((k,i)=>k!=null&&sand.world.deposits[k].k!=='wood'&&sand.earth.allowed(...Object.values(sand.world.coords(i))));
  assert(mineral>=0,'solo de jazida editável');const orePos=sand.world.coords(mineral);
  assert.equal(sand.earth.cut(orePos.x,orePos.z,6,true),6);sand.earth.excavator.length=0;
  const strip=sand.airstrip;assert(strip,'pista de pouso no mapa real');
  const runwayPoint={x:strip.x+strip.width-2,z:strip.z+strip.depth-2};
  assert(sand.earth.allowed(runwayPoint.x,runwayPoint.z),'pista livre deve permitir escavação');
  assert.equal(sand.earth.cut(runwayPoint.x,runwayPoint.z,24,true),24);
  assert(sand.runwayRemoved&&!sand.planeMesh.runway.visible);sand.earth.excavator.length=0;
  // Drive the actual tracked tractor into a parked bike on the former
  // runway. Positioning here is a disposable test fixture, not a gameplay cheat.
  const bike=sand.campAux.bike,crawlerForImpact=sand.campAux.tracked;assert(bike&&crawlerForImpact);
  const axial=strip.axis==='x',yaw=axial?Math.PI/2:0;
  const origin={x:strip.x+2,z:strip.z+2};
  const place=n=>({x:origin.x+(axial?n:0),z:origin.z+(axial?0:n),yaw});
  Object.assign(bike.pose,place(12));sand.drawAux(bike,0,0);
  Object.assign(crawlerForImpact.pose,place(8));sand.drawAux(crawlerForImpact,0,0);
  await sand.startAux('tracked');assert.equal(sand.mode,'tracked');
  for(let n=0;n<300&&!sand.fleetDamage.broken('bike');n++)sand.moveAux(1/60,new Set(['up']));
  assert(sand.fleetDamage.broken('bike'),'trator conduzido deve avariar a moto estacionada: '+JSON.stringify(crawlerForImpact.pose));
  assert.equal(bike.visual.root.scale.y,1);assert(sand.fleetDamage.shards.get('bike')?.length>0,'a moto deve perder fragmentos reais');
  for(let n=0;n<40;n++)sand.moveAux(1/60,new Set());
  els.get('exit').onclick();assert.equal(sand.mode,'walk');els.get('exit').onclick();assert.equal(sand.mode,'map');
  await sand.startAux('bike');assert.equal(sand.mode,'map','máquina quebrada não pode ser operada');
  // Tow the damaged bike using the real driving and menu handlers.
  Object.assign(crawlerForImpact.pose,place(16));sand.drawAux(crawlerForImpact,0,0);
  await sand.startAux('tracked');assert.equal(sand.mode,'tracked');assert(!els.get('towCable').hidden);
  els.get('towCable').onclick();
  const tow=els.get('panelBody').children.find(b=>b.textContent?.startsWith(bike.spec.name+' ·'));
  assert(tow,'moto rebocável atrás do trator');tow.onclick();assert(sand.towing.cable);
  const bikeOrigin={...bike.pose};
  for(let n=0;n<60;n++)sand.moveAux(1/60,new Set(['up']));
  assert(Math.hypot(bike.pose.x-bikeOrigin.x,bike.pose.z-bikeOrigin.z)>.4,'cabo deve puxar a moto');
  for(let n=0;n<40;n++)sand.moveAux(1/60,new Set());
  els.get('towCable').onclick();assert(!sand.towing.cable);const bikeTowed={...bike.pose};
  els.get('exit').onclick();assert.equal(sand.mode,'walk');els.get('exit').onclick();assert.equal(sand.mode,'map');
  const pine=[...sand.sandboxTrees.standing.values()].find(p=>p.resource);
  assert(pine&&sand.env.treePresent(pine),'pinheiro de jazida integrado à floresta física');
  assert(sand.sandboxTrees.hit(pine.x,pine.z-1,pine.x,pine.z,{force:5,enabled:sand.env.treePresent}).felled.includes(pine));
  const course=sand.raptorCircuit;assert(course,"pista existente no mapa real");
  let ramp=null,loop=null;
  if(course){
   for(let z=1;z<sand.world.H-1&&!ramp;z++)for(let x=1;x<sand.world.W-1&&!ramp;x++)
    if(sand.earth.height(x,z)>.45&&sand.earth.allowed(x,z)&&Math.hypot(x-course.x,z-course.z)<55)ramp={x,z,h:sand.earth.height(x,z)};
   assert(ramp,'rampa de terra editável');assert.equal(sand.earth.cut(ramp.x,ramp.z,36,true),36);sand.earth.excavator.length=0;
   loop=sand.demolition.objects.get('circuito:loop');
   assert(loop,'looping possui apoios físicos demolíveis');
   const p=loop.parts.find(q=>q.y0<.4&&q.y1>1);assert(p);
   const a={x:p.x-.8,z:p.z},b={x:p.x,z:p.z};
   for(let k=0;k<20&&!loop.destroyed;k++)sand.demolition.hit(a,b,4,.4);
   assert(loop.destroyed&&sand.loopCourse()===null&&loop.nodes.every(n=>!n.parent));
  }
  const t=[...sand.sandboxTrees.standing.values()].find(p=>{
   if(!sand.env.treePresent(p)||p.r>=.14)return false;
   for(let z=0;z<=Math.ceil(p.sy*2.05);z++)for(let x=0;x<=3;x++){
    const a=p.x+x,b=p.z+z,i=sand.world.idx(Math.round(a),Math.round(b));
    if(i<0||sand.world.waterAt(i)||sand.world.land[i]!=null||sand.world.grid[i]||sand.world.publicRoads.buildings[i]||sand.farm.contains(i)||sand.env.agricultureBlocked(i,a,b))return false;
    const q=sand.sandboxTrees.standing.get(i);
    if(q&&q!==p&&sand.env.treePresent(q))return false;
   }
   return true;
  });
  assert(t,'árvore real desobstruída');
  const a={x:t.x,z:t.z-1.65,yaw:0},b={x:t.x,z:t.z-1.12,yaw:0};
  sand.fellVehicleTrees('utv',a,b);sand.fellVehicleTrees('bike',a,b);
  assert(!sand.sandboxTrees.isFallen(t.id),'moto e UTV não derrubam árvore');
  sand.fellVehicleTrees('tractor',a,b);
  assert(sand.sandboxTrees.isFallen(t.id));
  sand.viewAt(t.x,t.z,9);sand.gameFrames(130);
  const start=sand.sandboxTrees.fallen.get(t.id);
  const original=start.x;
  for(let j=0;j<9;j++){
   const q=sand.sandboxTrees.fallen.get(t.id);const z=q.z+.7;
   const r=sand.moveFallenLogs({x:q.x-.3,z,y:.10},{x:q.x-.10,z,y:.10});
   assert(r.moved&&!r.blocked,'tronco deve deslizar no terreno livre');
  }
  assert(start.x>original+1.5);assert(!sand.sandboxTrees.blocks(t.x,t.z+1,.18,sand.env.treePresent));
  const plot=sand.farm.add({x:t.i,z:t.j,width:1,depth:1});
  assert(plot.ok,'origem liberada para cultivo: '+plot.reason);
  // Actual sandbox hand-tool controls and walking form an L, not a rectangle.
  let clear=null;
  const w=sand.world;
  for(let z=20;z<170&&!clear;z++)for(let x=20;x<170&&!clear;x++){
   const corners=[[x,z],[x,z-1],[x,z-2],[x+1,z-2],[x+2,z-2]];
   if(corners.every(([a,b])=>sand.canWalk(a,b)&&sand.farm.check({x:a,z:b,width:1,depth:1}).ok))clear={x,z,yaw:0,pitch:-.17};
  }
  assert(clear);
  sand.startWalk(clear);assert(!els.get('handChoose').hidden);
  els.get('handTool').onclick();
  sand.walkFrames(38,'up');sand.walkFrames(38,'right');
  const p=sand.farm.at(clear.x,clear.z);
  assert(p?.free&&p.area===5,'a enxada deve marcar apenas as cinco células percorridas');
  assert(!sand.farm.at(clear.x+1,clear.z-1),'buraco do L deve continuar livre');
  els.get('handChoose').onclick();
  els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.textContent==='Sementes').onclick();
  els.get('handTool').onclick();
  sand.walkFrames(38,'left');sand.walkFrames(38,'down');
  assert(sand.farm.get(p.id).plantedAt!==null,'semear com ferramenta manual');
  for(let i=0;i<160;i++)w.advance();sand.farm.updateClock();
  els.get('handChoose').onclick();
  els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.textContent==='Foice').onclick();
  els.get('handTool').onclick();sand.walkFrames(38,'up');sand.walkFrames(38,'right');
  assert.equal(sand.farm.baggedCrops().wheat,5);
  assert.equal(sand.farm.get(p.id).plantedAt,null);
  els.get('exit').onclick();assert.equal(sand.mode,'map');
  const freeId=p.id,freeCover=sand.farm.get(p.id).cover;
  const crawler=sand.campAux.tracked;
  assert(crawler);
  let lane=null;
  for(let z=40;z<150&&!lane;z++)for(let x=40;x<150&&!lane;x++){
   if(Math.hypot(x-clear.x,z-clear.z)<10)continue;
   let safe=true;
   for(let a=-3;a<=3&&safe;a++)for(let b=-3;b<=9&&safe;b++)
    if(!sand.canWalk(x+a,z+b)||!sand.farm.check({x:x+a,z:z+b,width:1,depth:1}).ok)safe=false;
   if(safe)lane={x,z,yaw:0};
  }
  assert(lane,'faixa livre para trator de esteiras');
  const countBefore=sand.farm.list().reduce((n,f)=>n+f.area,0);
  Object.assign(crawler.pose,lane);crawler.tool='plow';
  await sand.startAux('tracked');els.get('implement').onclick();
  for(let i=0;i<110;i++)sand.moveAux(1/60,new Set(['up']));
  assert(sand.farm.list().reduce((n,f)=>n+f.area,0)>countBefore+5,'arado cria células sem demarcação com trator real');
  for(let i=0;i<30;i++)sand.moveAux(1/60,new Set());
  els.get('exit').onclick();assert.equal(sand.mode,'walk');els.get('exit').onclick();assert.equal(sand.mode,'map');
  // Verify removed industrial buildings leave no registered collision
  // and that the surviving world landmarks still use real demolition.
  assert(sand.world.publicRoads.buildings.every(v=>v===0));
  assert(!sand.scene.getObjectByName('ferrum_inc')&&!sand.scene.getObjectByName('timber'));
  const target=sand.demolition.objects.get('eter_sign');
  assert(target&&!target.destroyed);
  const hit=target.parts.find(p=>p.y0<1.7&&p.y1>.16);
  assert(hit,'marco com contato físico');
  for(let i=0;i<15&&!target.destroyed;i++)sand.demolition.hit({x:hit.x-.1,z:hit.z},{x:hit.x,z:hit.z},18,.35);
  assert(target.destroyed,'marco restante continua destrutível');
  sand.gameFrames(180);assert(target.debris.length&&target.nodes.every(n=>!n.parent));
  const grader=sand.campAux.grader;
  assert(grader,'motoniveladora no Sandbox');
  const path=[];
  for(let d=0;d<=18&&!path.length;d++)for(let z=-d;z<=d&&!path.length;z++)for(let x=-d;x<=d&&!path.length;x++){
   if(Math.max(Math.abs(x),Math.abs(z))!==d)continue;
   const p={x:grader.pose.x+x,z:grader.pose.z+z,yaw:0};
   if(!sand.graderClear(p))continue;
   if([0,1,2,3].every(n=>sand.graderClear({...p,z:p.z+n})&&sand.roadBuildAllowed(Math.round(p.x),Math.round(p.z+n+.64))))path.push(p);
  }
  assert(path.length,'faixa livre no mapa real para a motoniveladora');
  Object.assign(grader.pose,path[0]);
  await sand.startAux('grader');
  for(let n=0;n<35;n++)sand.moveAux(1/60,new Set());
  assert.equal(sand.sandboxRoads.size,0);
  els.get('implement').onclick();
  for(let n=0;n<150;n++)sand.moveAux(1/60,new Set(['up']));
  assert(sand.sandboxRoads.size>=4,'lâmina reta deve compactar as células percorridas');
  sand.gameFrames(12);
  const built=sand.sandboxRoads.snapshot();
  assert(built.some(([,n])=>n>=3));
  assert(built.every(([i])=>!sand.world.waterAt(i)&&sand.world.land[i]==null));
  const colorChanged=sand.scene.getObjectByName('decorative_environment').children.some(g=>g.children.some(m=>m.name==='continuous_terrain'&&m.geometry.attributes.color.version>0));
  assert(colorChanged,'a cor deve ser atualizada na malha real do terreno');
  sand.saveForTest();
  const back=await import(options.href+'?sandbox-trees-reopen');
  assert(back.runwayRemoved&&!back.planeMesh.runway.visible);
  assert(back.fleetDamage.broken('bike'));assert.equal(back.campAux.bike.visual.root.scale.y,1);assert(back.fleetDamage.shards.get('bike')?.length>0);assert(Math.hypot(back.campAux.bike.pose.x-bikeTowed.x,back.campAux.bike.pose.z-bikeTowed.z)<.01,'moto rebocada permanece no novo local');
  back.repairFleet();const repair=els.get('panelBody').children.find(b=>b.textContent?.startsWith('Reparar '+back.campAux.bike.spec.name));
  assert(repair);repair.onclick();assert(!back.fleetDamage.broken('bike'));assert.equal(back.campAux.bike.visual.root.scale.y,1);assert(!back.fleetDamage.shards.has('bike'));
  assert.equal(back.world.publicRoads.mask[roadCell],0);
  assert(back.earth.height(roadPos.x,roadPos.z)<roadH-.14);
  assert(back.sandboxTrees.isFallen(pine.id));
  if(course){assert.equal(back.raptorCircuit.x,course.x);assert(back.earth.height(ramp.x,ramp.z)<ramp.h-.20);assert(back.demolition.isDestroyed('circuito:loop'));assert.equal(back.loopCourse(),null);}
  assert(back.demolition.isDestroyed('eter_sign'));assert(back.demolition.objects.get('eter_sign').debris.length===target.debris.length);assert(back.riverTrial.depth(riverCell.x,riverCell.z)>depth+.20);assert(back.sandboxTrees.isFallen(t.id));assert.equal(back.sandboxTrees.fallen.get(t.id).x,start.x);assert(back.sandboxTrees.blocks(start.x,t.z+1,.18,back.env.treePresent));assert(!back.sandboxTrees.blocks(t.x,t.z+1,.18,back.env.treePresent));assert(back.farm.contains(t.id));assert.deepEqual(back.sandboxRoads.snapshot(),built);assert.equal(back.farm.get(freeId).cover,freeCover);assert.equal(back.farm.get(freeId).area,5);
  for(const [k,v] of copies)assert.equal(storage.get(k),v,k);
  console.log('Sandbox: árvore derrubada, tronco deslocado, lavoura livre, estrada, demolição de marco existente e remoção das empresas antigas, entulho e save validados.');
 }
 // Fresh isolated Sandbox with a complete owned fleet. Nothing from the
 // user's campaign is touched; fixture unlocks existing game vehicles.
 {
  const before=new Map(storage),key='fabrik.agro.lab.save.v1.sandbox';storage.delete(key);location.search='?modo=sandbox';
  let g=await import(options.href+'?garage-fixture');
  assert(g.garageSite&&g.garage,'garage must be built on the actual map');
  // Real map tree, no fabricated terrain: approach its settled trunk from the
  // side, using the game entry point and the actual UTV controller.
  const tree=[...g.sandboxTrees.standing.values()].find(t=>{
   if(!g.env.treePresent(t)||t.sy<1.1||t.r>.13||t.x<10||t.z<10||t.x>180||t.z>180)return false;
   const x=t.x+1;
   for(let dz=-5;dz<=4;dz+=1)for(let dx=-1;dx<=1;dx++){
    const a=x+dx,b=t.z+dz,q=g.utvLand.sample(Math.round(a),Math.round(b));
    if(q.blocked||q.depth>.01||g.demolition.blocks(a,b,.3))return false;
    if(g.sandboxTrees.blocks(a,b,.55,p=>p!==t&&g.env.treePresent(p),false))return false;
   }
   return true;
  });
  assert(tree,'árvore com corredor para atravessar');
  const utv=g.campAux.utv;Object.assign(utv.pose,{x:tree.x,z:tree.z-4,yaw:0});
  await g.startAux('utv');assert.equal(g.mode,'utv');
  for(let i=0;i<450;i++)g.moveAux(.02,new Set(['up']));
  assert(utv.pose.rigid.wheels.every(w=>w.drive>0),'tração real nas quatro rodas');
  assert(utv.pose.stuck&&!els.get('vehicleRecover').hidden,'recuperação disponível se preso');
  const stopped={x:utv.pose.x,z:utv.pose.z};
  els.get('vehicleRecover').onclick();
  assert(Math.hypot(utv.pose.x-stopped.x,utv.pose.z-stopped.z)>.60&&!utv.pose.stuck,'recuperação segura do UTV');
  assert(!g.sandboxTrees.isFallen(tree.id),'recuperação não derruba a árvore');
  els.get('exit').onclick();assert.equal(g.mode,'walk');els.get('exit').onclick();
  console.log('UTV: quatro rodas motrizes, carroceria elevada, colisão real com árvore em pé e botão de recuperação.');

  assert(g.sandboxTrees.hit(tree.x-1,tree.z,tree.x+.02,tree.z,{force:9,enabled:g.env.treePresent}).felled.includes(tree));
  g.sandboxTrees.tick(2);
  const log=g.sandboxTrees.wheelObstacles(tree.x,tree.z,5).find(o=>o.id===tree.id);
  assert(log&&g.bikeLand.sample(tree.x,tree.z).blocked&&!g.raptorLand.sample(tree.x,tree.z).blocked&&!g.utvLand.sample(tree.x+1,tree.z).blocked);
  Object.assign(utv.pose,{x:tree.x+1,z:tree.z-4,yaw:0});
  await g.startAux('utv');assert.equal(g.mode,'utv');
  let contacts=0;
  for(let i=0;i<220;i++){
   const p=utv.controller.step(.02,.45,0);g.drawAux(utv,.02,0);
   if(p.rigid.wheels.some(w=>w.obstacle))contacts++;
   if(p.z>tree.z+3)break;
  }
  assert(contacts>0,'roda não reconheceu o tronco real');
  assert(utv.pose.z>tree.z+2,'UTV não ultrapassou o tronco: '+JSON.stringify(utv.pose));
  for(let i=0;i<100;i++)utv.controller.step(.02,0,0,{brake:true});
  els.get('exit').onclick();assert.equal(g.mode,'walk');els.get('exit').onclick();
  console.log('UTV Sandbox: árvore real derrubada, rodas apoiam no tronco e ultrapassam o obstáculo.',contacts);

  const save=JSON.parse(storage.get(key));
  save.raptorDeal={version:1,owned:true,flour:192,manualTrips:3};
  save.haul={version:1,pose:{x:102,z:106,yaw:0},cargo:9,delivered:1};
  if(save.compact)save.compact.attached=false;
  storage.set(key,JSON.stringify(save));
  g=await import(options.href+'?garage-fleet');
  els.get('vehicles').onclick();
  const compactCard=els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.children?.[0]?.textContent==='Trator pequeno SET7');
  assert(compactCard&&!compactCard.disabled);compactCard.onclick();assert.equal(g.mode,'compact');if(g.compactHaul.attached)g.compactHaul.hitch();
  els.get('exit').onclick();assert.equal(g.mode,'walk');els.get('exit').onclick();
  const field=g.farm.list()[0];g.startDrive(field.id,'harvest');assert.equal(g.mode,'combine');els.get('exit').onclick();assert.equal(g.mode,'walk');els.get('exit').onclick();
  // No loader or implement is mounted in this dedicated fixture.
  const ids=['bike','utv','grader','excavator','tracked','medium','tractor','compact','combine','truck','raptor','plane'];
  for(const id of ids){
   assert(g.garageOwned(id),id+' owned');assert.equal(g.garageBlockedReason(id),'',id);
   g.showGarage();const cards=els.get('panelBody').children.flatMap(n=>n.children);
   const card=cards.find(n=>n.children?.[0]?.textContent?.startsWith('Guardar · ')&&n.onclick&&n.children[0].textContent.includes(({bike:'Serra 250',utv:'UTV SET7 Trail',grader:'Motoniveladora',excavator:'Escavadeira SET7',tracked:'Trator de esteiras',medium:'Trator médio',tractor:'Trator grande',compact:'Trator pequeno',combine:'Colheitadeira',truck:'Caminhão',raptor:'SET7 Raptor',plane:'Avião agrícola'})[id]));
   assert(card&&!card.disabled,id+' card');card.onclick();assert(g.garage.stored(id),id+' must be parked: '+els.get('panelBody').children.map(n=>n.textContent).join(' '));
   const p=g.garagePose(id),q=g.garage.slot(id);assert(Math.hypot(p.x-q.x,p.z-q.z)<.01,id+' pose');
  }
  assert.equal(g.garage.snapshot().length,12);assert.equal(g.haul.cargo,9);
  g.saveForTest();const r=await import(options.href+'?garage-reopen');
  assert.deepEqual(r.garage.snapshot(),g.garage.snapshot(),'all twelve stored poses survive reload');assert.equal(r.haul.cargo,9);
  r.showGarage();const card=els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.children?.[0]?.textContent?.startsWith('Retirar · UTV'));
  assert(card&&!card.disabled);card.onclick();assert(!r.garage.stored('utv'));await r.startAux('utv');assert.equal(r.mode,'utv');els.get('exit').onclick();assert.equal(r.mode,'walk');els.get('exit').onclick();
  assert.equal(r.garage.snapshot().length,11);
  for(const id of ids.filter(id=>id!=='utv')){
   const beforePose={...r.garagePose(id)};
   r.showGarage();const text=({bike:'Serra 250',grader:'Motoniveladora',excavator:'Escavadeira SET7',tracked:'Trator de esteiras',medium:'Trator médio',tractor:'Trator grande',compact:'Trator pequeno',combine:'Colheitadeira',truck:'Caminhão',raptor:'SET7 Raptor',plane:'Avião agrícola'})[id];
   const b=els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.children?.[0]?.textContent?.startsWith('Retirar · ')&&n.children[0].textContent.includes(text));
   assert(b&&!b.disabled,id);b.onclick();assert(!r.garage.stored(id));assert.deepEqual(r.garagePose(id),beforePose);
  }
  assert.equal(r.garage.snapshot().length,0);assert.equal(r.haul.cargo,9);
  r.startDrive(field.id,'harvest');assert.equal(r.mode,'combine');els.get('exit').onclick();assert.equal(r.mode,'walk');els.get('exit').onclick();
  storage.clear();for(const [k,v] of before)storage.set(k,v);
  console.log('Garagem: doze veículos reais guardados; poses, carga, reabertura, retirada dos 12 e embarque UTV/colheitadeira validadas.');
 }
 const copies=new Map(storage),h=coopHarness();
 try{
  location.href='https://coop.example/laboratorio-agro/?modo=coop';location.search='?modo=coop';location.hash='';
  globalThis.history={replaceState(_state,_title,hash){location.hash=hash;location.href=location.href.split('#')[0]+hash;}};
  globalThis.fetch=async (path,options)=>path.startsWith('../coop-api/')?h.response('host',path.split('/').at(-1),JSON.parse(options.body)):{ok:true,json:async()=>map};
  const cooperative=await import(options.href+'?cooperative-ui');
  assert(els.get('coopLobby').open);
  els.get('coopCreate').onclick();
  for(let n=0;n<50&&cooperative.mode!=='walk';n++)await new Promise(resolve=>setTimeout(resolve,10));
  assert.equal(cooperative.mode,'walk',els.get('coopLobbyStatus').textContent);
  assert.equal(cooperative.coopState.slot,1);
  const room=location.hash.slice(1);
  assert.equal((await h.invoke('guest','join',{code:room,pose:{x:100,z:95,yaw:0}})).slot,2);
  await cooperative.coopSend('sync');assert.equal(cooperative.coopState.peer.x,100);
  els.get('close').onclick();
  cooperative.locateWalker(99,95);
  cooperative.coopWork();
  for(let n=0;n<50&&cooperative.coopState.revision!==1;n++)await new Promise(resolve=>setTimeout(resolve,10));
  assert.equal(cooperative.farm.list()[0].cover[0],'1');
  assert.equal((await h.invoke('guest','sync',{code:room})).farm.plots[0].cover[0],'1');
  cooperative.saveForTest();assert.deepEqual(storage,copies);
  console.log('Cooperativo: botão Criar sala, ingresso de duas contas, ferramenta no mapa e isolamento dos saves verificados.');
 }finally{h.sqlite.close();}
 console.log('Mapa real: interface, engate, analógico da lança e da concha, corte, queda, aterro e reabertura validados.',cut,fill,base.earth.stand);
}finally{unlinkSync(options);}
