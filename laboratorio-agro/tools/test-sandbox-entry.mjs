import * as T from 'three';
import {sawContact} from '../meca-saw-001.js';
import {createFineEarth,FINE_PARCEL} from '../fine-earth-001.js';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,unlinkSync} from 'node:fs';
const dir=new URL('../',import.meta.url);
const file=n=>new URL(n,dir);
const src=readFileSync(file('agro.js'),'utf8');
const map=JSON.parse(readFileSync(file('mapa-fabrik.json'),'utf8'));
const els=new Map(),storage=new Map();let reloads=0,failActiveWrite=false;
const noop=()=>{};
const brush=new Proxy({createLinearGradient:()=>({addColorStop:noop}),createRadialGradient:()=>({addColorStop:noop}),getImageData:()=>({data:new Uint8Array(4)}),measureText:t=>({width:t.length*12})},{get:(t,key)=>t[key]??noop});
const doc={hidden:false,addEventListener:noop,removeEventListener:noop,getElementById:id=>els.get(id),createElement:tag=>element(tag),getRootNode:()=>doc};
function element(tag){return {tag,dataset:{},style:{setProperty:noop},hidden:false,open:false,clientWidth:390,clientHeight:720,width:390,height:720,listeners:{},captureListeners:{},
 classList:{add:noop,remove:noop,toggle:noop,contains:()=>false},getContext:()=>brush,getRootNode:()=>doc,focus:noop,setAttribute:noop,
 setPointerCapture:noop,hasPointerCapture:()=>false,releasePointerCapture:noop,children:[],append(...children){for(const child of children)child.parentNode=this;this.children.push(...children);},prepend(...children){for(const child of children)child.parentNode=this;this.children.unshift(...children);},before(...children){const p=this.parentNode;if(p){for(const child of children)child.parentNode=p;p.children.splice(p.children.indexOf(this),0,...children);}},after(...children){const p=this.parentNode;if(p){for(const child of children)child.parentNode=p;p.children.splice(p.children.indexOf(this)+1,0,...children);}},
 querySelector(){return element("span");},replaceChildren(...children){this.children=[];this.append(...children);}, addEventListener(n,fn,opt){(this.listeners[n]??=[]).push(fn);if(opt?.capture)(this.captureListeners[n]??=[]).push(fn);},removeEventListener:noop,
 getBoundingClientRect:()=>({left:0,top:0,right:390,bottom:720,width:390,height:720}),showModal(){this.open=true;},close(){this.open=false;}};}
const html=readFileSync(file('index.html'),'utf8');
for(const [,id] of html.matchAll(/id="([^"]+)"/g))els.set(id,element(id));
for(const id of ['coopMode','campaignMode','coopInvite','coopLobby'])assert(!els.has(id),'controle legado presente: '+id);
doc.body=element('body');doc.documentElement=element('html');doc.defaultView=globalThis;
Object.assign(globalThis,{Path2D:class{},document:doc,window:globalThis,innerWidth:390,innerHeight:720,devicePixelRatio:1,addEventListener:noop,requestAnimationFrame:()=>1,cancelAnimationFrame:noop,localStorage:{getItem:k=>storage.get(k)??null,removeItem:k=>storage.delete(k),setItem:(k,v)=>{if(failActiveWrite&&k==='fabrik.agro.lab.save.v1')throw Error('QuotaExceededError');storage.set(k,v);}},
 fetch:async()=>({ok:true,json:async()=>map}),location:{search:'',reload:()=>reloads++},matchMedia:()=>({matches:false,addEventListener:noop})});
class Renderer{domElement=element('canvas');count=0;ratio=1;setSize(){}setPixelRatio(n){this.ratio=n;}render(){this.count++;}}
globalThis.gameThree={...T,WebGLRenderer:Renderer};
const transformed=src.replace("import * as T from 'three';","const T=globalThis.gameThree;")
 .replace("boot().catch(e=>{console.error(e);uiText(hint,'Não foi possível abrir o FABRIK Agro. '+e.message);});","await boot();");

const entry=file('.sandbox-entry-'+process.pid+'.mjs');
writeFileSync(entry,transformed+'\nexport {mode,walk,fleetDamage,walkingVehicles,pedestrianClear,gameMode,AGRO_SAVE_KEY,world,farm,earth,garage,sandboxTrees,demolition,irrigation,riverTrial,campAux,campaign,coopState,save,startAux,startTractor,tractor,tractorDrive,largeRack,gradeTractor,renderer,camera,orbit,tractorCam,applyTractorCamera,viewAt,scene,excavatorClear,batGround,heavyGround,env,backhoeClear,backhoeSupport,backhoeTerrainPassable,mecaClear,mecaSurface,garageMove,gripFree,releaseGripYaw,canWalk,fleetTargets,holiday,holidayVisual,holidayBadge,snowView,snowActive,startWalk,recoveryClear,perfMode,perfGate,showPerformance,settings};\nexport function frames(n){let t=last;for(let i=0;i<n;i++){t+=1000/60;loop(t);}}');
const key='fabrik.agro.lab.save.v1.sandbox';
const legacy=['fabrik.agro.lab.save.v1','fabrik.agro.lab.save.v1.campaign','fabrik.agro.lab.save.v1.rios','fabrik.agro.lab.save.v1.previous','fabrik.agro.lab.save.v1.campaign.previous','fabrik.agro.lab.save.v1.rios.previous'];
legacy.forEach((k,i)=>storage.set(k,JSON.stringify({preserved:i})));
const savedLegacy=new Map(storage);
try{
 let run,terrain,cleared,removed,mecaPark,natalSaved,lastGame,movedStones;
 for(const [i,query] of ['', '?modo=campanha','?modo=rios','?modo=coop','?modo=sandbox&v=0179'].entries()){
  location.search=query;location.hash=query.includes('coop')?'#old-room':'';
  const g=await import(entry.href+'?test='+i);lastGame=g;
  assert.equal(g.gameMode,'sandbox');assert.equal(g.AGRO_SAVE_KEY,key);
  assert(g.sandboxTrees&&g.demolition&&g.irrigation&&g.riverTrial.editableBed&&g.garage);
  assert(g.campAux.meca,'meca nasce em espaço livre');assert(g.campAux.utv&&g.campAux.excavator&&g.campAux.tracked&&g.campAux.backhoe);assert.equal(g.campAux.backhoe.spec.name,'Retroescavadeira SET7');assert.equal(g.campAux.backhoe.visual.root.userData.brand,'SET7');assert.equal(g.campAux.excavator.spec.name,'Escavadeira SET7');
  assert(g.holiday&&g.holiday.sites.length===4,'evento discreto disponível na partida real');assert(!g.campaign&&!g.coopState);assert.equal(els.get('labVersion').textContent,'LAB 0.1.125 · SANDBOX');
  assert.equal(g.world.publicRoads.sites.length,0);
  assert(g.world.publicRoads.buildings.every(v=>v===0)&&g.world.grid.every(v=>v===null));
  assert(!g.scene.getObjectByName('ferrum_inc')&&!g.scene.getObjectByName('timber'));
  assert(g.scene.getObjectByName('village_roads').children.every(m=>m.userData.terrain));
  assert(![...(g.demolition?.objects.keys()??[])].some(id=>id.startsWith('empresa:')));

  if(i===0){
   const originalEarth=g.earth.revision,originalFarm=JSON.stringify(g.farm.snapshot());
   assert(g.snowView,'visual sazonal disponível sem modificar clima salvo');
   g.frames(150);
   const rain=g.scene.getObjectByName('Chuva do Agro'),snow=g.scene.getObjectByName('Neve do Agro');
   assert(snow===g.snowView.flakes);
   if(g.snowActive){
    assert(snow.visible&&snow.geometry.drawRange.count>150&&!rain.visible,'neve natalina real sem chuva simultânea');
    const terrain=[];g.scene.traverse(o=>{if(o.name==='continuous_terrain')terrain.push(o);});
    assert(terrain.length);const land=terrain[0],vertex=land.geometry.attributes.position.array,shader={uniforms:{},vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader};
    land.material.onBeforeCompile(shader);assert(shader.uniforms.fabrikSnowCover.value>.55);
    assert(shader.vertexShader.includes('vFabrikSnowTop')&&shader.fragmentShader.includes('snowMix'));assert.equal(land.geometry.attributes.position.array,vertex);
    console.log('Clima natalino: flocos no cenário e cobertura por material, sem modificar o relevo.');
   }else assert(!snow.visible&&g.snowView.cover<.001);
   assert.equal(g.earth.revision,originalEarth);assert.equal(JSON.stringify(g.farm.snapshot()),originalFarm);
   const canvas=g.renderer.domElement;
   function touch(name,id,x,y){
    let stop=false;const event={pointerType:'touch',pointerId:id,clientX:x,clientY:y,button:0,preventDefault:noop,stopImmediatePropagation(){stop=true;}};
    for(const fn of canvas.captureListeners[name]??[]){fn(event);if(stop)break;}
    assert(stop,'gesto de mapa precisa interceptar OrbitControls nativo');
   }
   const sphere=()=>new T.Spherical().setFromVector3(g.camera.position.clone().sub(g.orbit.target));
   touch('pointerdown',10,195,360);touch('pointerup',10,195,360);
   assert(els.get('panel').open,'toque simples sobre o campo inicial abre inspeção');els.get('close').onclick();
   const origin=sphere(),target=g.orbit.target.clone();
   touch('pointerdown',11,100,300);touch('pointerdown',12,270,300);
   touch('pointermove',11,100,375);touch('pointermove',12,270,375);
   touch('pointerup',11,100,375);touch('pointerup',12,270,375);
   const tilted=sphere();assert(tilted.phi>origin.phi+.32&&Math.abs(tilted.radius-origin.radius)<.01);
   assert(target.distanceTo(g.orbit.target)<.001);
   touch('pointerdown',13,120,300);touch('pointerdown',14,260,300);
   touch('pointermove',13,80,290);touch('pointermove',14,300,310);
   touch('pointerup',13,80,290);touch('pointerup',14,300,310);
   const zoomed=sphere();assert(zoomed.radius<tilted.radius*.75&&Math.abs(zoomed.theta-tilted.theta)>.05);
   const beforePan=g.orbit.target.clone();
   touch('pointerdown',15,170,350);touch('pointermove',15,220,370);touch('pointerup',15,220,370);
   assert(beforePan.distanceTo(g.orbit.target)>.05);assert(!els.get('panel').open);
   console.log('Sandbox real: inclinação, pinça, rotação, pan e ausência de toque fantasma.');
   g.viewAt(102,98,12);
   await g.startAux('excavator');const v=g.campAux.excavator;
   const y=g.camera.position.y;
   function vehicleTouch(name,id,x,z){
    let stopped=false;const e={pointerType:'touch',pointerId:id,clientX:x,clientY:z,button:0,preventDefault:noop,stopImmediatePropagation(){stopped=true;}};
    const capture=canvas.captureListeners[name]??[];
    for(const fn of capture)fn(e);assert(!stopped,'gesto de veículo não passa pela câmera do mapa');
    for(const fn of canvas.listeners[name]??[])if(!capture.includes(fn))fn(e);
   }
   vehicleTouch('pointerdown',31,195,310);vehicleTouch('pointermove',31,195,255);vehicleTouch('pointerup',31,195,255);
   assert(g.tractorCam.elevation>.3);g.applyTractorCamera(.016,true);assert(g.camera.position.y>y+.5);
   g.tractorCam.elevation=0;g.applyTractorCamera(.016,true);assert(Math.abs(g.camera.position.y-y)<.001);
   assert(v.working&&!els.get('excControls').hidden&&els.get('driveTouch').hidden);
   els.get('auxTool').onclick();g.frames(110);
   const right=els.get('excRight');
   right.listeners.pointerdown[0]({pointerId:71,clientX:195,clientY:240,button:0,preventDefault:noop});
   g.frames(16);right.listeners.pointerup[0]({pointerId:71});
   assert(g.earth.excavator.length>0,'Sandbox publicado: BAT escava ao baixar');
   assert(g.earth.snapshot().fineVertices.length>0,'a escavação grava os vértices finos');
   const R=g.earth.resolution,n=g.world.W*R+1,[k]=g.earth.snapshot().fineVertices[0],x=k%n/R-.5,z=Math.floor(k/n)/R-.5;
   const meshes=[];g.scene.traverse(o=>{if(o.name==='continuous_terrain')meshes.push(o);});
   const surface=meshes.find(o=>{
    const v=o.geometry.attributes.position;
    return v.getX(0)<=x&&v.getX(v.count-1)>=x&&v.getZ(0)<=z&&v.getZ(v.count-1)>=z&&v.count===129**2;
   });
   assert(surface,'o chunk da BAT deve estar subdividido e visível');
   const vtx=surface.geometry.attributes.position,i=Math.round((x-vtx.getX(0))*R),j=Math.round((z-vtx.getZ(0))*R);
   assert(Math.abs(vtx.getY(j*129+i)-g.earth.height(x,z))<1e-5,'malha visual coincide com a física após comando real');
   const revision=g.earth.revision;g.frames(25);
   assert.equal(g.earth.revision,revision,'sem comando não há corte');
   // Do not just test a few grains: use the actual joysticks through a
   // full cycle, including emptying and a second excavation.
   function holdAxis(id,x,y,frames,pointerId){
    const el=els.get(id);el.listeners.pointerdown[0]({pointerId,clientX:x,clientY:y,button:0,preventDefault:noop});
    g.frames(frames);el.listeners.pointerup[0]({pointerId});
   }
   holdAxis('excRight',195,240,75,74);
   assert.equal(g.earth.excavator.length,72,'primeira concha cheia');
   assert(els.get('excScoop').textContent.includes('100%'));
   holdAxis('excRight',195,480,70,75);
   holdAxis('excLeft',70,360,90,76);
   holdAxis('excRight',330,360,150,77);
   g.frames(180);
   assert.equal(g.earth.excavator.length,0,'descarga real completa');
   const beforeSecond=g.earth.snapshot().fineVertices.reduce((n,p)=>n+p[1],0);
   holdAxis('excLeft',330,360,90,78);
   els.get('auxTool').onclick();g.frames(180);
   holdAxis('excRight',195,240,100,79);
   assert(g.earth.excavator.length>10,'a segunda escavação precisa recolher terra');
   assert(g.earth.snapshot().fineVertices.reduce((n,p)=>n+p[1],0)<beforeSecond,'segundo corte retira volume do terreno');
   console.log('BAT: dois ciclos com controles reais, descarga completa e novo corte após capacidade cheia.');
   els.get('implement').onclick();g.frames(150);
   // The parking spot beside the original excavation has a physical
   // obstacle in front. Choose a verified open strip for travel, not
   // bypassing any actual collision check in the driving code.
   let open;
   for(let z=70;z<125&&!open;z++)for(let x=70;x<125&&!open;x++){
    if([0,.5,1,1.5].every(d=>[0,-.5,-1,.5].every(yaw=>g.excavatorClear({x,z:z+d,yaw}))))open={x,z,yaw:0};
   }
   assert(open,'faixa livre para marcha e giro');Object.assign(v.pose,open,{speed:0,steer:0});g.frames(2);
   const start={...v.pose},armBefore={...v.arm};
   const leftTrack=els.get('excTrackLeft'),rightTrack=els.get('excTrackRight'),leftArm=els.get('excLeft');
   function down(el,id,x,y){el.listeners.pointerdown[0]({pointerId:id,clientX:x,clientY:y,button:0,preventDefault:noop});}
   function up(el,id){el.listeners.pointerup[0]({pointerId:id});}
   down(leftTrack,201,195,20);down(rightTrack,202,195,20);down(leftArm,203,320,360);
   g.frames(25);
   assert(Math.hypot(v.pose.x-start.x,v.pose.z-start.z)>.12,'duas esteiras movem o chassi sem alternar modo');
   assert(Math.abs(v.arm.swing-armBefore.swing)>.12,'cabine gira simultaneamente ao chassi');
   up(leftTrack,201);up(rightTrack,202);up(leftArm,203);g.frames(25);
   const stopped={...v.pose};g.frames(20);assert.deepEqual(v.pose,stopped,'soltar os controles retorna ao neutro');
   const angle=v.pose.yaw,yawDiff=x=>Math.atan2(Math.sin(x-angle),Math.cos(x-angle));
   down(leftTrack,204,195,20);down(rightTrack,205,195,700);g.frames(24);
   assert(yawDiff(v.pose.yaw)<-.15,'esteiras opostas giram para a direita');
   up(leftTrack,204);up(rightTrack,205);g.frames(25);
   console.log('BAT: controles independentes de marcha, giro e braço operam juntos; neutro após soltar.');
   // Fell an actual registered tree whose surroundings are free. The
   // original standing trunk is excluded only when selecting a test lane.
   let trial;
   for(const t of g.sandboxTrees.standing.values()){
    if(g.env.treePresent(t)&&!g.sandboxTrees.isFallen(t.id)&&t.r<.16&&t.sy*1.78>2&&t.x>12&&t.x<178&&t.z>12&&t.z<178){
     const laneX=t.x+1.4;
     let clear=true;
     for(let zz=t.z-5;zz<=t.z+5&&clear;zz+=.5)for(let xx=laneX-1.4;xx<=laneX+1.4;xx+=.35){
      const i=g.world.idx(Math.round(xx),Math.round(zz));
      if(i<0||g.world.waterAt(i)||g.world.agroSolids.has(i)||g.demolition.blocks(xx,zz,.25)||
        g.sandboxTrees.blocks(xx,zz,.28,q=>q!==t&&g.env.treePresent(q),false)||Math.abs(g.earth.height(xx,zz))>.025){clear=false;break;}
     }
     if(clear){trial={t,x:laneX};break;}
    }
   }
   assert(trial,'árvore real com corredor livre de outros obstáculos');
   const {t,x:laneX}=trial;
   assert(g.sandboxTrees.hit(t.x-1,t.z,t.x+.01,t.z,{force:9}).felled.includes(t));
   g.sandboxTrees.tick(2);
   assert(g.sandboxTrees.blocks(laneX,t.z,.18),'tronco conserva colisão de veículos leves');
   const soilBalance=()=>{const s=g.earth.snapshot();return s.vertices.reduce((n,p)=>n+p[1],0)/4+s.fineVertices.reduce((n,p)=>n+p[1],0)/FINE_PARCEL+s.held.length+(s.excavator?.length??0)+s.loose.length;};
   const stateBefore=soilBalance(),logBefore=g.sandboxTrees.snapshot().find(q=>q[0]===t.id);
   Object.assign(v.pose,{x:laneX,z:t.z-3.3,yaw:0,speed:0,steer:0});g.frames(2);
   assert(g.excavatorClear(v.pose));
   down(leftTrack,206,195,20);down(rightTrack,207,195,20);
   let raised=0,angleMax=0;
   for(let i=0;i<320;i++){g.frames(1);const ground=g.batGround(v.pose);raised=Math.max(raised,ground.ground);angleMax=Math.max(angleMax,Math.abs(ground.pitch)+Math.abs(ground.roll));if(v.pose.z>t.z+2.1)break;}
   up(leftTrack,206);up(rightTrack,207);g.frames(20);
   assert(v.pose.z>t.z+2,'BAT deve atravessar o tronco, não parar ou teleportar: '+JSON.stringify(v.pose));
   assert(raised>.14&&angleMax>.015,'corpo apoiado e inclinado sobre o tronco');
   assert.equal(soilBalance(),stateBefore,'travessia e sulcos preservam volume');
   assert.deepEqual(g.sandboxTrees.snapshot().find(q=>q[0]===t.id).slice(0,4),logBefore.slice(0,4),'tronco permanece no local durante a travessia');
   assert(g.sandboxTrees.isFallen(t.id),'tronco não desaparece');
   {
    // Borda cedida sob um canto da esteira: a máquina precisa conseguir sair com os próprios comandos.
    const real=g.earth.height,p={...v.pose},cn=Math.cos(p.yaw),sn=Math.sin(p.yaw);
    g.earth.height=(x,z)=>{const dx=x-p.x,dz=z-p.z;return real(x,z)-((dx*cn-dz*sn)< -.9&&(dx*sn+dz*cn)< -.6?1.4:0);};
    try{
     assert(!g.excavatorClear(v.pose),'canto sobre o buraco');
     down(leftTrack,208,195,20);down(rightTrack,209,195,20);g.frames(70);up(leftTrack,208);up(rightTrack,209);g.frames(10);
     assert(Math.hypot(v.pose.x-p.x,v.pose.z-p.z)>.8,'escavadeira presa na borda do próprio buraco');
    }finally{g.earth.height=real;Object.assign(v.pose,p);g.frames(2);}
   }
   console.log('BAT: travessia do tronco real com subida '+raised.toFixed(3)+' e inclinação '+angleMax.toFixed(3)+'; tronco e volume preservados.');



   els.get('exit').onclick();els.get('exit').onclick();
   assert(g.earth.stand);g.startTractor();
   for(const tool of ['plow','seed']){
    const q=g.largeRack.getPos(tool,null);assert(q);
    const approach={x:q.x+.88*Math.sin(q.yaw),z:q.z+.88*Math.cos(q.yaw),yaw:q.yaw,speed:0};
    Object.assign(g.tractorDrive.pose,approach);g.tractor.render(g.gradeTractor(g.tractorDrive.pose));
    assert(g.largeRack.status(approach,false).ok,'engate livre: '+tool);
    els.get('largeHitch').onclick();assert.equal(g.largeRack.attached,tool);
    els.get('largeWork').onclick();assert(g.largeRack.lowered);
    g.frames(2);assert(!els.get('quickDetach').hidden);
    els.get('quickDetach').onclick();assert.equal(g.largeRack.attached,null);assert(!g.largeRack.lowered);
    const parked=g.largeRack.getPos(tool,null);assert(Math.hypot(parked.x-q.x,parked.z-q.z)<.001);
   }
   console.log('Trator grande: arado e semeadeira desengatados pelo atalho, levantados e estacionados fisicamente.');
   Object.assign(g.tractorDrive.pose,g.earth.stand,{speed:0});g.tractor.render(g.gradeTractor(g.tractorDrive.pose));
   els.get('loaderHitch').onclick();assert(g.earth.mounted);
   g.frames(2);assert(!els.get('quickDetach').hidden);assert.equal(els.get('quickDetachLabel').textContent,'Soltar pá');
   els.get('quickDetach').onclick();assert(!g.earth.mounted);assert(els.get('quickDetach').hidden);
   els.get('loaderHitch').onclick();assert(g.earth.mounted);
   let loc;
   for(let z=86;z<110&&!loc;z++)for(let x=86;x<124&&!loc;x++){
    if(g.earth.allowed(x,z)&&g.earth.allowed(x-1,z)&&g.earth.allowed(x+1,z)&&g.earth.allowed(x,z-2))loc={x,z};
   }
   assert(loc);
   Object.assign(g.tractorDrive.pose,{x:loc.x,z:loc.z-1.74,yaw:0,speed:0});g.tractor.render(g.gradeTractor(g.tractorDrive.pose));
   const stick=els.get('loaderStick');stick.listeners.pointerdown[0]({pointerId:72,clientX:195,clientY:460,button:0,preventDefault:noop});
   g.frames(70);stick.listeners.pointerup[0]({pointerId:72});
   assert(g.earth.held.length>0,'Sandbox publicado: pá recolhe sem botão');
   els.get('quickDetach').onclick();assert(g.earth.mounted,'pá carregada não pode desaparecer');assert(!els.get('vehicleQuickNotice').hidden);
   els.get('exit').onclick();els.get('exit').onclick();g.save();
   console.log('Sandbox publicado: BAT e pá recolhem via analógico sem comando manual.');
   await g.startAux('backhoe');const retro=g.campAux.backhoe;
   assert(!els.get('driveTouch').hidden&&!els.get('earthJoystick').hidden&&els.get('excControls').hidden);
   let flat;
   for(let zz=60;zz<135&&!flat;zz++)for(let xx=60;xx<135&&!flat;xx++){
    const q={x:xx,z:zz,yaw:0};if(g.backhoeClear(q)&&[-3,-2,-1,0,1,2,3].every(d=>[-1,0,1].every(a=>g.earth.allowed(xx+a,zz+d)&&Math.abs(g.earth.height(xx+a,zz+d))<.01)))flat=q;
   }
   assert(flat);Object.assign(retro.pose,flat,{speed:0,steer:0});g.frames(2);
   holdAxis('loaderStick',195,510,100,801);
   console.log('retro front after lower',g.earth.backhoeFront.length,retro.joints);
   assert(g.earth.backhoeFront.length>10,'pá dianteira recolhe solo real');
   holdAxis('loaderStick',195,210,85,802);
   holdAxis('loaderStick',330,360,110,803);g.frames(150);
   assert.equal(g.earth.backhoeFront.length,0,'pá frontal despeja tudo');
   // Reproduce the actual reported flow: switch to rear controls from the
   // menu, then immediately touch the analogs, without lowering the feet.
   els.get('quickMenu').onclick();assert(doc.body.dataset.menuOpen);
   els.get('backhoeMode').onclick();assert(!els.get('excControls').hidden&&els.get('driveTouch').hidden);assert(!doc.body.dataset.menuOpen);
   assert.equal(retro.joints.legs,0);assert.equal(retro.legTarget,1);
   const originalBoom=retro.joints.boom;
   holdAxis('excRight',195,210,12,820);
   assert(Math.abs(retro.joints.boom-originalBoom)>.04,'lança responde antes dos estabilizadores');
   assert(retro.joints.legs<.99);
   els.get('auxTool').onclick();g.frames(200);assert.equal(retro.joints.legs,1);
   els.get('backhoeLegs').onclick();g.frames(100);assert.equal(retro.joints.legs,0);
   // With no support, every axis must remain independently available.
   for(const [id,x,y,k] of [['excLeft',320,360,'swing'],['excLeft',195,210,'stick'],['excRight',195,210,'boom'],['excRight',330,360,'tilt']]){
    const before=retro.joints[k];holdAxis(id,x,y,10,821);
    assert(Math.abs(retro.joints[k]-before)>.02,'retro sem apoio: '+k);assert(retro.visual.safeRear());
   }
   els.get('auxTool').onclick();g.frames(200);
   holdAxis('excRight',195,210,135,822);
   assert(g.earth.backhoeRear.length>10,'retro escava mesmo sem apoio dos estabilizadores');
   holdAxis('excRight',195,510,85,823);holdAxis('excRight',330,360,110,824);g.frames(140);
   assert.equal(g.earth.backhoeRear.length,0,'despejo sem estabilizadores');
   els.get('auxTool').onclick();g.frames(200);
   // A second cycle uses a separate untouched patch, not the hole already
   // excavated during the unsupported cycle.
   let flat2;
   for(let zz=60;zz<135&&!flat2;zz++)for(let xx=60;xx<135&&!flat2;xx++){
    const q={x:xx,z:zz,yaw:0};if(Math.hypot(xx-flat.x,zz-flat.z)>8&&g.backhoeClear(q)&&[-3,-2,-1,0,1,2,3].every(d=>[-2,-1,0,1,2].every(a=>g.earth.allowed(xx+a,zz+d)&&Math.abs(g.earth.height(xx+a,zz+d))<.01)))flat2=q;
   }
   assert(flat2);Object.assign(retro.pose,flat2,{speed:0,steer:0});g.frames(2);
   els.get('backhoeLegs').onclick();g.frames(100);assert.equal(retro.joints.legs,1);
   console.log('SET7: os quatro eixos respondem sem pés; escavação e descarga sem apoio; entrada no modo retro abaixa os pés automaticamente.');
   for(const leg of retro.visual.supports){const foot=leg.foot.getWorldPosition(new T.Vector3());assert(Math.abs(foot.y-g.earth.height(foot.x,foot.z))<.09);}
   const pos={...retro.pose};holdAxis('excRight',195,210,120,804);
   console.log('retro rear after lower',g.earth.backhoeRear.length,retro.joints);
   assert(g.earth.backhoeRear.length>10,'retro recolhe solo real');
   assert.equal(retro.pose.x,pos.x);assert.equal(retro.pose.z,pos.z);assert(retro.visual.safeRear());
   holdAxis('excRight',195,510,85,805);holdAxis('excLeft',320,360,45,806);
   holdAxis('excRight',330,360,110,807);g.frames(140);
   assert.equal(g.earth.backhoeRear.length,0,'retro traseira despeja tudo');
   els.get('auxTool').onclick();g.frames(200);assert.equal(retro.joints.swing,0,'braço retorna ao transporte');
   els.get('backhoeLegs').onclick();g.frames(100);assert.equal(retro.joints.legs,0);
   els.get('backhoeMode').onclick();assert(!els.get('driveTouch').hidden&&els.get('excControls').hidden);
   // Drive through the real pedal handler in a validated open strip.
   let lane;for(let zz=12;zz<180&&!lane;zz++)for(let xx=12;xx<180&&!lane;xx++){
    for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
     const q={x:xx,z:zz,yaw},sn=Math.sin(yaw),cs=Math.cos(yaw);
     if([0,.7,1.4,2.1,2.8,3.5,4.2].every(d=>g.backhoeClear({...q,x:xx+sn*d,z:zz+cs*d}))&&[-.9,-.45,0,.45,.9].every(u=>{
       const x=xx+cs*u+sn*2,z=zz-sn*u+cs*2;
       return g.earth.allowed(Math.round(x),Math.round(z))&&Math.abs(g.earth.height(x,z))<.02&&[-3,0,3].every(a=>[-3,0,3].every(b=>!g.world.waterAt(g.world.idx(Math.round(x+a),Math.round(z+b)))));
     })&&Array.from({length:43},(_,i)=>i*.1).every(d=>g.backhoeClear({...q,x:xx+sn*d,z:zz+cs*d}))){lane=q;break;}
    }
   }
   assert(lane);Object.assign(retro.pose,lane,{speed:0,steer:0});g.frames(2);
   const sn=Math.sin(lane.yaw),cs=Math.cos(lane.yaw),cut={x:lane.x+sn*2,z:lane.z+cs*2};let soil=0;
   for(const u of [-.9,-.45,0,.45,.9])soil+=g.earth.cut(cut.x+cs*u,cut.z-sn*u,6,'backhoeRear');
   assert(soil>0);const cuttingDepth=g.earth.height(cut.x,cut.z);assert(cuttingDepth<-.12);
   const pedal=els.get('drivePedal'),track=els.get('pedalTrack');
   const vehicleEvent={pointerId:812,clientX:195,clientY:0,button:0,preventDefault:noop};
   pedal.listeners.pointerdown[0](vehicleEvent);g.frames(155);pedal.listeners.pointerup[0]({pointerId:812});g.frames(30);
   const travelled=(retro.pose.x-lane.x)*sn+(retro.pose.z-lane.z)*cs;if(travelled<=2.6)console.log('blocked diagnostic',lane,retro.pose,g.backhoeSupport(retro),g.backhoeClear({...retro.pose,x:retro.pose.x+sn*.08,z:retro.pose.z+cs*.08},retro.pose),g.backhoeTerrainPassable({...retro.pose,x:retro.pose.x+sn*.08,z:retro.pose.z+cs*.08},g.earth.height,retro.pose),g.riverTrial.depth(cut.x,cut.z),cuttingDepth);assert(travelled>2.6,'retro atravessa corte real por pedal: '+travelled);console.log('SET7 atravessou corte real de '+cuttingDepth.toFixed(3)+' células em '+travelled.toFixed(2)+' células de percurso.');
   // Actual map tree contact: no arm command or velocity threshold required.
   let treeLane;
   for(const t of g.sandboxTrees.standing.values()){
    if(t.x<10||t.z<10||t.x>181||t.z>181||g.sandboxTrees.isFallen(t.id)||!g.env.treePresent(t)||t.r>.19)continue;
    for(const yaw of [0,Math.PI/2,Math.PI,-Math.PI/2]){
     const sn=Math.sin(yaw),cs=Math.cos(yaw),q={x:t.x-sn*3.65,z:t.z-cs*3.65,yaw};
     if(g.backhoeClear(q)&&[0,.25,.5].every(d=>g.backhoeClear({...q,x:q.x+sn*d,z:q.z+cs*d}))&&Math.abs(g.earth.height(q.x,q.z)-g.earth.height(t.x,t.z))<.12){treeLane={q,t};break;}
    }if(treeLane)break;
   }
   assert(treeLane,'árvore real acessível para a SET7');Object.assign(retro.pose,treeLane.q,{speed:0,steer:0});g.frames(2);
   pedal.listeners.pointerdown[0](vehicleEvent);g.frames(420);pedal.listeners.pointerup[0]({pointerId:812});g.frames(30);
   assert(g.sandboxTrees.isFallen(treeLane.t.id),'SET7 derruba árvore pelo contato do veículo real');
   const treeTravel=(retro.pose.x-treeLane.q.x)*Math.sin(treeLane.q.yaw)+(retro.pose.z-treeLane.q.z)*Math.cos(treeLane.q.yaw);
   if(treeTravel<=3.8){const p=retro.pose,n={...p,x:p.x+Math.sin(p.yaw)*.05,z:p.z+Math.cos(p.yaw)*.05};console.log('tree diagnostic',treeLane.q,treeLane.t,p,g.backhoeClear(n,p),g.backhoeTerrainPassable(n,g.earth.height,p),[...g.sandboxTrees.query(p.x,p.z,5)].map(t=>[t.id,t.x,t.z,t.age,t.r,t.length]),g.backhoeSupport(retro));}assert(treeTravel>3.8,'SET7 deve passar pelo ponto da árvore derrubada: '+treeTravel);
   console.log('SET7 derrubou árvore real em marcha e atravessou '+treeTravel.toFixed(2)+' células, sem comando de braço.');
   // Put the test machine in an actual obstructed spot; recovery must find
   // a new free pose via its game menu, without consuming its bucket load.
   const stuck=[...g.sandboxTrees.standing.values()].find(t=>!g.sandboxTrees.isFallen(t.id)&&g.env.treePresent(t)&&t.x>10&&t.z>10&&t.x<181&&t.z<181);
   assert(stuck);Object.assign(retro.pose,{x:stuck.x,z:stuck.z,yaw:0,speed:0});g.frames(2);
   assert(!g.backhoeClear(retro.pose));const loads=[g.earth.backhoeFront.length,g.earth.backhoeRear.length],fallen=g.sandboxTrees.fallen.size;
   assert(!els.get('vehicleRecover').hidden);els.get('vehicleRecover').onclick();
   assert(g.backhoeClear(retro.pose),'recuperação retorna corpo a espaço livre');
   assert(Math.hypot(retro.pose.x-stuck.x,retro.pose.z-stuck.z)>=.65);
   assert.deepEqual([g.earth.backhoeFront.length,g.earth.backhoeRear.length],loads);assert.equal(g.sandboxTrees.fallen.size,fallen);
   console.log('SET7 recuperada via Menu sem apagar árvore ou carga.');
   els.get('tractorCamera').onclick();assert(g.tractorCam.first,'câmera da retro em primeira pessoa');els.get('tractorCamera').onclick();
   els.get('exit').onclick();els.get('exit').onclick();g.save();
   console.log('Retroescavadeira: duas conchas escavam e despejam, pés apoiados, retorno à condução.');
   // Actual terrain/vegetation bind: the same digging function used by
   // physical buckets removes the instance, not only the logical marker.
   let grass;
   for(let z=60;z<135&&!grass;z++)for(let x=60;x<135&&!grass;x++){
    const i=g.world.idx(x,z),p=g.env.groundCoverAt(i);
    if(p?.visible&&g.earth.allowed(x,z)&&!g.earth.vegetationCleared(p.x,p.z))grass={...p,i};
   }
   assert(grass);g.settings.grass=1;g.env.configure(g.settings);g.viewAt(grass.x,grass.z,9);g.frames(5);
   const coverInstances=()=>{let found=0;const m=new T.Matrix4();g.scene.traverse(o=>{if(o.isInstancedMesh&&o.userData.groundCover)for(let j=0;j<o.count;j++){o.getMatrixAt(j,m);if(Math.hypot(m.elements[12]-grass.x,m.elements[14]-grass.z)<.001)found++;}});return found;};
   assert(coverInstances()>0,'grama/broto real renderizado antes da escavação');
   assert(g.earth.cut(grass.x,grass.z,2,'backhoeRear')>0);
   g.frames(5);assert(!g.env.groundCoverAt(grass.i).visible);assert.equal(coverInstances(),0,'instância realmente retirada');
   // Keep a newly felled map tree until the last instant of its lifetime,
   // then finish via the real game loop and verify the immediate autosave.
   const fresh=[...g.sandboxTrees.standing.values()].find(t=>g.env.treePresent(t)&&!g.sandboxTrees.isFallen(t.id));
   assert(fresh&&g.sandboxTrees.hit(fresh.x,fresh.z-1,fresh.x,fresh.z,{force:100,enabled:g.env.treePresent}).felled.includes(fresh));
   g.sandboxTrees.tick(59.8);assert(g.sandboxTrees.fallen.has(fresh.id));g.frames(25);
   assert(g.sandboxTrees.isFallen(fresh.id)&&!g.sandboxTrees.fallen.has(fresh.id));assert(JSON.parse(storage.get(key)).removedTrees.includes(fresh.id));
   console.log('Vegetação real: instância rasteira retirada após corte; árvore expirada, colisão removida e save atualizado.');
   {
   // Fully integrated MECA: real UI, keyboard/touch, first-person visor and exit.
   els.get('vehicles').onclick();const card=els.get('panelBody').children.flatMap(n=>n.children).find(n=>n.children?.[0]?.textContent==='Meca SET7 M-01');assert(card&&!card.disabled);await card.onclick();
   const m=g.campAux.meca;assert.equal(els.get('operate').dataset.mode,'meca');assert(!els.get('driveTouch').hidden&&els.get('earthJoystick').hidden&&els.get('excControls').hidden);
   assert(m.visual.connections.every(x=>x.userData.implements.length===0));
   let clear,grassItem;
   for(let z=55;z<140&&!clear;z++)for(let x=55;x<140&&!clear;x++){
    const item=g.env.groundCoverAt(g.world.idx(x,z));if(!item?.visible)continue;
    const q={x:item.x,z:item.z-1.25,yaw:0};
    if([0,.6,1.2,1.8,2.4].every(d=>g.mecaClear({...q,z:q.z+d}))){clear=q;grassItem=item;}
   }
   assert(clear&&grassItem,'faixa com grama real visível e livre para marcha');m.controller.relocate(clear);g.frames(2);const beforeMecaSoil=g.earth.revision;
   els.get('tractorCamera').onclick();assert(!els.get('mecaVisor').hidden);const camY=g.camera.position.y;
   const pedal=els.get('drivePedal');pedal.listeners.pointerdown[0]({pointerId:951,clientX:195,clientY:170,button:0,preventDefault:noop});
   let lo=camY,hi=camY;
   for(let n=0;n<155;n++){g.frames(1);lo=Math.min(lo,g.camera.position.y);hi=Math.max(hi,g.camera.position.y);}
   pedal.listeners.pointerup[0]({pointerId:951});g.frames(55);
   assert(m.pose.z>grassItem.z,'atravessa grama real pelo controle original: '+JSON.stringify({clear,grassItem,pose:m.pose,feet:m.controller.frame().feet}));assert.equal(g.earth.revision,beforeMecaSoil,'marcha não escava solo');assert(hi-lo>.035,'passos movem a câmera');assert(m.controller.frame().steps>=1);
   // Real settled trunk supports the feet, not a pedestrian wall.
   let logSupport=false;
   for(const t of g.sandboxTrees.fallen.values())for(const q of g.sandboxTrees.wheelObstacles(t.x,t.z,3)){
    const x=q.a.x,z=q.a.z;if(g.mecaSurface(x,z)>g.earth.height(x,z)+.04)logSupport=true;
   }
   assert(logSupport,'superfície real do tronco sustenta o MECA');
   const parkedUTV=g.campAux.utv.pose;assert(g.mecaSurface(parkedUTV.x,parkedUTV.z)>g.earth.height(parkedUTV.x,parkedUTV.z)+.15,'apoio por raycast na geometria real de outro veículo');
   // Use a real registered solid fixture in the game collision subsystem.
   let lane;
   for(let z=55;z<140&&!lane;z++)for(let x=55;x<140&&!lane;x++){
    const q={x,z,yaw:0};if([0,.7,1.4,2.1,2.8,3.5,4.2].every(d=>g.mecaClear({...q,z:z+d})&&Math.abs(g.earth.height(x,z+d))<.05))lane=q;
   }
   assert(lane);m.controller.relocate(lane);g.frames(2);
   const obstacle=new T.Mesh(new T.BoxGeometry(.75,1.5,.75),new T.MeshStandardMaterial({color:0x777777}));
   obstacle.position.set(lane.x,.75,lane.z+2);g.scene.add(obstacle);obstacle.updateMatrixWorld(true);
   assert(g.demolition.register({id:'qa:meca:solid',nodes:[obstacle],resistance:2}));
   pedal.listeners.pointerdown[0]({pointerId:952,clientX:195,clientY:170,button:0,preventDefault:noop});
   g.frames(230);pedal.listeners.pointerup[0]({pointerId:952});g.frames(55);
   assert(g.demolition.isDestroyed('qa:meca:solid'),'MECA derruba a estrutura pelo contato, sem atravessar sólido intacto');
   assert(m.pose.z>lane.z+2,'MECA prossegue sobre entulho após demolição: '+JSON.stringify(m.pose));
   assert.equal(g.earth.revision,beforeMecaSoil);
   // Direct button visible even with menu collapsed, not a hidden action.
   assert(!els.get('mecaJump').hidden);m.controller.relocate(lane);g.frames(2);
   const jumpStart={...m.pose},eyeBefore=g.camera.position.y;let peak=eyeBefore,air=false,land=false,crouch=Infinity;
   els.get('mecaJump').onclick();assert(m.controller.jumping);g.frames(1);assert(els.get('mecaJump').disabled);
   for(let n=0;n<245;n++){g.frames(1);const f=m.controller.frame();peak=Math.max(peak,g.camera.position.y);
    if(f.jump==='charge')crouch=Math.min(crouch,g.camera.position.y);
    if(f.jump==='air'&&!air){air=true;g.save();assert.equal(JSON.parse(storage.get(key)).fleetPos.meca.z,jumpStart.z);els.get('exit').onclick();assert.equal(els.get('operate').dataset.mode,'meca');}
    if(f.jump==='land')land=true;
   }
   assert(air&&land&&!m.controller.jumping);assert(peak-eyeBefore>3.5&&eyeBefore-crouch>.3);
   assert(m.pose.z>jumpStart.z+3);assert.equal(g.earth.revision,beforeMecaSoil);assert(!els.get('mecaJump').disabled);
   // Actual integrated removable tool, two real independent touch handlers,
   // and a parked vehicle moved without duplicating its identity.
   els.get('mecaEquip').onclick();assert(m.grip.equipped&&!els.get('mecaArms').hidden&&!els.get('mecaGrip').hidden);
   const ml=els.get('mecaLeft'),mr=els.get('mecaRight');
   const poke=(e,id,x,y)=>e.listeners.pointerdown[0]({pointerId:id,clientX:x,clientY:y,button:0,preventDefault:noop});
   const up=(e,id)=>e.listeners.pointerup[0]({pointerId:id});
   const liftL=m.grip.arms[0].lift,liftR=m.grip.arms[1].lift;
   poke(ml,961,195,180);g.frames(20);up(ml,961);assert(m.grip.arms[0].lift>liftL&&m.grip.arms[1].lift===liftR);
   let gripLane;
   for(let z=60;z<136&&!gripLane;z++)for(let x=60;x<136&&!gripLane;x++){let q={x,z,yaw:0};if([0,-2,-3.5].every(d=>g.mecaClear({...q,x:x+d})&&Math.abs(g.earth.height(x+d,z))<.05)&&[-.4,0,.4].every(u=>[-1,0,1].every(w=>g.canWalk(x-3+u,z+w)&&Math.abs(g.earth.height(x-3+u,z+w)-g.earth.height(x-3,z))<.3)))gripLane=q;}
   assert(gripLane);m.controller.relocate(gripLane);g.frames(2);
   m.grip.arms[1].lift=.48;m.grip.arms[1].yaw=0;g.frames(2);
   const grasp=m.visual.claw.grip.getWorldPosition(new T.Vector3());
   assert(g.garageMove('bike',{x:grasp.x,z:grasp.z,yaw:0}));g.frames(2);
   const bike=g.campAux.bike,bikeOld={...bike.pose};
   els.get('mecaGrip').onclick();g.frames(75);
   assert.equal(m.grip.held?.id,'bike','captura da moto real no jogo');
   const carried=bike.visual.root.getWorldPosition(new T.Vector3());
   const bq=bike.visual.root.getWorldQuaternion(new T.Quaternion()),armBefore={...m.grip.arms[1]};els.get('mecaWrist').onclick();assert(m.grip.wristMode);poke(mr,976,360,195);g.frames(25);up(mr,976);assert.equal(m.grip.arms[1].lift,armBefore.lift);assert(Math.abs(m.grip.wrist.roll)>.2);assert(bq.angleTo(bike.visual.root.getWorldQuaternion(new T.Quaternion()))>.15);
   els.get('mecaWrist').onclick();assert(!m.grip.wristMode);m.grip.wrist.roll=0;m.grip.wrist.pitch=0;g.frames(2);
   poke(mr,962,360,195);g.frames(125);up(mr,962);
   const raised=bike.visual.root.getWorldPosition(new T.Vector3());
   assert(raised.y>carried.y+.55&&Math.abs(raised.x-carried.x)>.5,'elevação e giro de carga no analógico direito');
   g.save();assert.equal(JSON.parse(storage.get(key)).fleetPos.bike.x,bikeOld.x);
   // The original pose is a test fixture; use an actually free drop point,
   // because an irregular tree can still obstruct a corner of the bike.
   let dropFree=false;
   const offset=bike.visual.root.getWorldPosition(new T.Vector3()).sub(new T.Vector3(m.pose.x,0,m.pose.z));
   const checks={...m.grip.held,yaw:g.releaseGripYaw(m.grip.held)};
   for(let radius=0;radius<=24&&!dropFree;radius+=2)for(let dz=-radius;dz<=radius&&!dropFree;dz+=2)for(let dx=-radius;dx<=radius&&!dropFree;dx+=2){
    if(Math.max(Math.abs(dx),Math.abs(dz))!==radius)continue;const q={...gripLane,x:gripLane.x+dx,z:gripLane.z+dz};
    if(!g.mecaClear(q)||!g.gripFree(m,checks,q.x+offset.x,q.z+offset.z))continue;
    m.controller.relocate(q);g.frames(2);const pos=bike.visual.root.getWorldPosition(new T.Vector3());dropFree=g.gripFree(m,{...m.grip.held,yaw:g.releaseGripYaw(m.grip.held)},pos.x,pos.z);
   }
   assert(dropFree,'local livre para os quatro cantos da moto');
   els.get('mecaGrip').onclick();g.frames(140);
   assert(!m.grip.held,'descarga da moto em espaço livre');assert(Math.hypot(bike.pose.x-bikeOld.x,bike.pose.z-bikeOld.z)>.5);assert.equal(bike.visual.root.parent,g.scene);
   // Grab a real loose stone from the environment, not a cargo icon.
   const stones=g.env.nearbyStones(96,96,138);assert(stones.length,'pedras físicas naturais disponíveis');
   let stone=null;
   for(const candidate of stones){
    m.grip.arms[1].lift=0;m.grip.arms[1].yaw=0;m.controller.relocate({x:candidate.x+1.50,z:candidate.z-1.23,yaw:0});g.frames(2);
    const anchor=m.visual.claw.grip.getWorldPosition(new T.Vector3());
    if(Math.hypot(anchor.x-candidate.x,anchor.y-candidate.y,anchor.z-candidate.z)<.63){stone=candidate;break;}
   }
   assert(stone);els.get('mecaGrip').onclick();g.frames(75);assert.equal(m.grip.held?.kind,'stone');const stId=m.grip.held.id;
   poke(mr,963,360,195);g.frames(100);up(mr,963);
   const stNode=m.grip.held.node.getWorldPosition(new T.Vector3());assert(stNode.y>g.earth.height(stNode.x,stNode.z)+.3);
   if(!g.gripFree(m,{...m.grip.held,yaw:g.releaseGripYaw(m.grip.held)},stNode.x,stNode.z))m.controller.relocate(gripLane);
   g.frames(4);els.get('mecaGrip').onclick();g.frames(140);assert(!m.grip.held);assert(g.env.stoneSnapshot().some(r=>r[0]===stId));
   // Tree pickup retains the exact same tree ID and does not leave a ground collider.
   let targetTree;
   for(const t of g.sandboxTrees.standing.values()){
    if(g.sandboxTrees.isFallen(t.id)||!g.env.treePresent(t)||t.x<5||t.x>186||t.z<5||t.z>186)continue;
    m.grip.arms[1].lift=0;m.grip.arms[1].yaw=0;m.controller.relocate({x:t.x+1.50,z:t.z-1.23,yaw:0});g.frames(2);
    const a=m.visual.claw.grip.getWorldPosition(new T.Vector3());
    if(Math.hypot(a.x-t.x,a.z-t.z)<.34&&a.y>g.earth.height(t.x,t.z)&&a.y<g.earth.height(t.x,t.z)+t.sy*1.7){targetTree=t;break;}
   }
   assert(targetTree);els.get('mecaGrip').onclick();g.frames(75);assert.equal(m.grip.held?.kind,'tree');const trId=m.grip.held.id;
   assert(g.sandboxTrees.fallen.get(trId).held);poke(mr,964,360,195);g.frames(100);up(mr,964);
   m.controller.relocate(gripLane);g.frames(4);els.get('mecaGrip').onclick();g.frames(140);assert(!m.grip.held);assert(!g.sandboxTrees.fallen.get(trId).held);
   g.frames(2);assert(!els.get('quickDetach').hidden);els.get('quickDetach').onclick();assert(!m.grip.equipped);console.log('MECA garra: controles independentes, captura/elevação/depósito de moto, pedra e árvore reais; identidade preservada.');
   // Saw replaces the grapple rather than adding a second physical tool.
   els.get('mecaSawEquip').onclick();assert(m.grip.attachment==='saw'&&m.visual.saw.root.visible&&!m.visual.claw.root.visible);
   m.grip.arms[1].lift=0;m.grip.arms[1].yaw=0;m.controller.relocate(gripLane);g.frames(2);
   const rim=m.visual.saw.disc.localToWorld(new T.Vector3(0,0,.64)).sub(new T.Vector3(m.pose.x,0,m.pose.z));
   let sawTree;
   for(const t of g.sandboxTrees.standing.values()){
    if(g.sandboxTrees.isFallen(t.id)||!g.env.treePresent(t)||t.x<10||t.x>180||t.z<10||t.z>180)continue;
    const q={x:t.x-rim.x,z:t.z-rim.z,yaw:0};
    if(!g.mecaClear(q))continue;
    m.controller.relocate(q);g.frames(2);const d=m.visual.saw.disc,y=g.earth.height(t.x,t.z);
    const a=d.worldToLocal(new T.Vector3(t.x,y+.08,t.z)),b=d.worldToLocal(new T.Vector3(t.x,y+t.sy*.85,t.z));
    if(sawContact(a,b,t.r)){sawTree=t;break;}
   }
   assert(sawTree,'árvore real ao alcance do disco');
   g.frames(45);assert(!g.sandboxTrees.isFallen(sawTree.id),'motor desligado não corta');
   els.get('mecaGrip').onclick();assert(m.grip.saw.active);g.frames(90);
   assert(g.sandboxTrees.isFallen(sawTree.id),'serra cortou tronco real pela área do disco');
   assert(g.sandboxTrees.fallen.has(sawTree.id),'queda real, não remoção instantânea');
   g.save();assert.equal(JSON.parse(storage.get(key)).fleetPos.meca.grip.tool,'saw');
   els.get('mecaGrip').onclick();assert(!m.grip.saw.active);
   g.frames(2);assert(!els.get('quickDetach').hidden);els.get('quickDetach').onclick();assert(!m.grip.attachment&&!m.visual.saw.root.visible);
   console.log('MECA S-01: troca de implemento, disco e contato real de corte; motor desligado não corta, árvore derrubada e save validados.');
   els.get('tractorCamera').onclick();assert(els.get('mecaVisor').hidden);
   els.get('boardVehicle').onclick();assert.equal(els.get('operate').dataset.mode,'walk');els.get('exit').onclick();
   g.save();const savedMeca=JSON.parse(storage.get(key)).fleetPos.meca;assert(Math.abs(savedMeca.z-m.pose.z)<1e-7);
   console.log('MECA no mundo: atravessou cobertura rasteira visível sem escavar; acesso, câmera, visor, saída e save validados.');
   }
   // Verify the optional discovery via the actual walking/inspection UI.
   {
    const q=g.holiday, soil=g.earth.revision, farmState=JSON.stringify(g.farm.snapshot());
    const visit=i=>{g.startWalk({...q.sites[i],yaw:0,pitch:0});els.get('inspectWalk').onclick();assert(els.get('panel').open);};
    const leave=()=>{els.get('close').onclick();els.get('exit').onclick();};
    visit(3);assert(!q.opened);assert(!els.get('panelBody').children.some(n=>n.textContent==='Abrir a entrega especial'));leave();
    for(const i of [1,0,2]){visit(i);assert(q.seen(i));leave();}
    assert.equal(q.count,3);visit(3);
    const reveal=els.get('panelBody').children.find(n=>n.textContent==='Abrir a entrega especial');assert(reveal);reveal.onclick();
    assert(q.opened&&g.holidayVisual.celebration.visible&&!g.holidayVisual.closed.visible);
    const keepsake=els.get('panelBody').children.find(n=>n.textContent==='Levar uma lembrança para o MECA');assert(keepsake);keepsake.onclick();assert(q.badge&&g.holidayBadge.visible);leave();
    assert.equal(g.earth.revision,soil);assert.equal(JSON.stringify(g.farm.snapshot()),farmState);g.save();
    console.log('Descoberta sazonal: inspeção, bloqueio anterior à solução, abertura e save validados.');
   }


  }
  const state=JSON.parse(storage.get(key));assert(state.fleetPos.backhoe?.joints);if(i===0){natalSaved=state.holiday;assert(natalSaved.opened);mecaPark=state.fleetPos.meca;movedStones=state.movedStones;assert(movedStones.length);run=state.run;terrain=state.earth.fineVertices;cleared=state.earth.excavatedCells;removed=state.removedTrees;}else{assert.deepEqual(state.holiday,natalSaved);assert(g.holidayVisual.celebration.visible&&g.holidayBadge.visible);assert.deepEqual(state.fleetPos.meca,mecaPark);assert.deepEqual(state.movedStones,movedStones);assert.deepEqual(state.run,run);assert.deepEqual(state.earth.fineVertices,terrain);assert.deepEqual(state.earth.excavatedCells,cleared);assert.deepEqual(state.removedTrees,removed);for(const id of removed)assert(g.sandboxTrees.isFallen(id)&&!g.sandboxTrees.fallen.has(id));}
  for(const k of legacy)assert.equal(storage.get(k),savedLegacy.get(k));
  for(const id of ['gameMenu','earthMenu']){
   els.get(id).onclick();
   const gather=e=>[e.textContent??'',...e.children.flatMap(gather)];
   assert(!gather(els.get('panelBody')).some(s=>/Voltar ao laboratório|Abrir Sandbox|Abrir Rios|Cooperativo/.test(s)));
   els.get('close').onclick();
  }
  console.log(query||'entrada padrão','→ Sandbox, mesmo save, modos arquivados intactos');
 }
 // Simulate a 0.1.83 save containing the reported needle: same local
 // quantities, no slope marker. Boot the real game and verify its repair.
 const box=[];
 for(let z=60;z<135&&box.length<2;z++)for(let x=60;x<135&&box.length<2;x++){
  if(box.some(q=>Math.hypot(x-q.x,z-q.z)<6))continue;
  let ok=true;
  for(let b=-2;b<=2&&ok;b++)for(let a=-2;a<=2&&ok;a++){
   const p=x+a,q=z+b;
   if(!lastGame.earth.allowed(p,q)||lastGame.earth.hasGround(p,q)||Math.abs(lastGame.earth.height(p,q))>.005)ok=false;
  }
  if(ok)box.push({x,z});
 }
 assert.equal(box.length,2,'área livre para testar save legado com espigão');
 const legacySave=JSON.parse(storage.get(key)),layer=createFineEarth(lastGame.world,null);
 for(let n=0;n<72;n++){layer.change(box[0].x+.25,box[0].z+.25,-1,()=>true);layer.change(box[1].x+.25,box[1].z+.25,1,()=>true);}
 const data=new Map(legacySave.earth.fineVertices);
 for(const [k,h] of layer.snapshot().fineVertices)data.set(k,(data.get(k)??0)+h);
 legacySave.earth.fineVertices=[...data].sort((a,b)=>a[0]-b[0]);delete legacySave.earth.fineSlopeVersion;delete legacySave.earth.finePending;
 const volume=legacySave.earth.fineVertices.reduce((n,p)=>n+p[1],0)/FINE_PARCEL+legacySave.earth.held.length+(legacySave.earth.excavator?.length??0)+legacySave.earth.loose.length;
 storage.set(key,JSON.stringify(legacySave));location.search='';
 const repaired=await import(entry.href+'?old-spike');
 const q=box[1];assert(repaired.earth.height(q.x+.25,q.z+.25)<1.25);
 const after=repaired.earth.snapshot();assert.equal(after.fineSlopeVersion,1);
 assert.equal(after.fineVertices.reduce((n,p)=>n+p[1],0)/FINE_PARCEL+after.held.length+(after.excavator?.length??0)+after.loose.length,volume);
 console.log('Save LAB 0.1.83 com espigão reaberto no jogo real: perfil corrigido sem perder volume.');
 console.log('5 entradas reais da página, sem substituição do seletor de modo; renderizador simulado.');
 const oldMatch=globalThis.matchMedia;globalThis.matchMedia=q=>({matches:q.includes('pointer: coarse'),addEventListener:noop});
 const mobile=await import(entry.href+'?mobile-economy');assert.equal(mobile.perfMode,'economy');assert(mobile.renderer.ratio<=.85);
 const draws=mobile.renderer.count;mobile.frames(120);assert(mobile.renderer.count-draws>=59&&mobile.renderer.count-draws<=61);
 await mobile.startAux('backhoe');const r=mobile.campAux.backhoe;
 els.get('backhoeMode').onclick();assert.equal(r.station,'rear');
 const prior=r.joints.boom,joystick=els.get('excRight');
 for(const fn of joystick.listeners.pointerdown.slice(-1))fn({pointerType:'touch',pointerId:920,clientX:195,clientY:210,button:0,preventDefault:noop});
 mobile.frames(24);
 for(const fn of joystick.listeners.pointerup.slice(-1))fn({pointerId:920});
 assert(Math.abs(r.joints.boom-prior)>.04,'modo Economia: braço traseiro responde ao toque em 30 FPS');assert(r.visual.safeRear());
 console.log('SET7 no perfil móvel de 30 FPS: comando responde imediatamente.');
 mobile.showPerformance();const buttons=els.get('panelBody').children;const full=buttons.find(b=>b.textContent?.includes('60 FPS'));assert(full);full.onclick();assert.equal(mobile.perfMode,'quality');
 assert.equal(storage.get('fabrik.agro.performance.v1'),'quality');els.get('close').onclick();globalThis.matchMedia=oldMatch;
 console.log('Entrada móvel real: 30 FPS e escala .85 por padrão, seleção 60 FPS persistida.');
 // Reopening a damaged excavator reproduces the old missing entry button.
 const damageSave=JSON.parse(storage.get(key));
 damageSave.fleetDamage=(damageSave.fleetDamage??[]).filter(r=>r[0]!=='excavator');
 damageSave.fleetDamage.push(['excavator',1,[0,0,1,0],null,2]);
 storage.set(key,JSON.stringify(damageSave));
 const damaged=await import(entry.href+'?damaged-excavator');
 const excavator=damaged.campAux.excavator;
 assert(damaged.fleetDamage.broken('excavator'));
 const {findVehicleExit}=await import('../vehicle-exit-001.js');
 const spot=findVehicleExit('excavator',excavator.pose,damaged.pedestrianClear);assert(spot);
 damaged.startWalk(spot);damaged.frames(8);
 assert(!els.get('boardVehicle').hidden);assert.equal(els.get('boardVehicleLabel').textContent,'Reparar');
 const originalPose={...excavator.pose},originalArm=JSON.stringify(excavator.arm);
 els.get('boardVehicle').onclick();assert(!damaged.fleetDamage.broken('excavator'));
 assert.equal(els.get('boardVehicleLabel').textContent,'Entrar');assert.equal(JSON.stringify(excavator.arm),originalArm);
 assert.equal(excavator.pose.x,originalPose.x);assert.equal(excavator.pose.z,originalPose.z);
 els.get('boardVehicle').onclick();await new Promise(resolve=>setTimeout(resolve,0));assert.equal(damaged.mode,'excavator');
 els.get('boardVehicle').onclick();assert.equal(damaged.mode,'walk');
 damaged.save();assert(!JSON.parse(storage.get(key)).fleetDamage.some(r=>r[0]==='excavator'));
 console.log('Escavadeira avariada: Reparar por proximidade restaura máquina, Entrar e Sair, sem mover ou alterar braço; persistência confirmada.');

}finally{unlinkSync(entry);}
