import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {makeParts,makeLowParts} from '../machines.js?v=020';
import {chooseLOD,projectedSize,copies} from '../lod.js?v=020';
import {Benchmark} from '../benchmark.js?v=085';
import {Factory,TICK,SIZE,DIR,TYPES,MATERIALS,NAMES} from './simulation.js?v=080';
const $=id=>document.getElementById(id),view=$('view'),sim=new Factory(),bench=new Benchmark();
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(devicePixelRatio||1,1));renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.type=T.PCFSoftShadowMap;view.prepend(renderer.domElement);
const scene=new T.Scene();scene.background=new T.Color(0x95a499);
const camera=new T.OrthographicCamera(-8,8,5,-5,.1,10000),controls=new OrbitControls(camera,renderer.domElement);
controls.enableDamping=true;controls.dampingFactor=.12;controls.minPolarAngle=.35;controls.maxPolarAngle=1.22;controls.minZoom=.2;controls.maxZoom=30;
scene.add(new T.HemisphereLight(0xeaf4ff,0x77705a,2));
const sun=new T.DirectionalLight(0xffebc6,2.1);scene.add(sun,sun.target);sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.035;sun.shadow.bias=-.0004;
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.78,metalness:.12,side:T.DoubleSide});
const flat=new T.MeshStandardMaterial({color:0x60765e,roughness:1});
const world=new T.Group(),terrain=new T.Group();scene.add(world,terrain);
const palette={yellow:0xe4a42c,metal:0x59676b,dark:0x252e32,steel:0xb3c0c5,orange:0xff8e25,wood:0x9a7847,black:0x1b2123,green:0x6bcc68,red:0xc25d40,ore:0x95725c};
function colored(g,c,p=[0,0,0],r=[0,0,0]){
 g.rotateX(r[0]);g.rotateY(r[1]);g.rotateZ(r[2]);g.translate(...p);
 if(g.index){const original=g;g=g.toNonIndexed();original.dispose();}
 for(const k of Object.keys(g.attributes))if(k!=='position'&&k!=='normal')g.deleteAttribute(k);
 if(!g.attributes.normal)g.computeVertexNormals();
 const a=new Float32Array(g.attributes.position.count*3),col=new T.Color(palette[c]??c);
 for(let i=0;i<a.length;i+=3){a[i]=col.r;a[i+1]=col.g;a[i+2]=col.b;}
 g.setAttribute('color',new T.BufferAttribute(a,3));return g;
}
const box=(x,y,z,p,c,r)=>colored(new T.BoxGeometry(x,y,z),c,p,r);
const cyl=(radius,h,n,p,c,r)=>colored(new T.CylinderGeometry(radius,radius,h,n),c,p,r);
function merge(a){const g=mergeGeometries(a,false);a.forEach(x=>x.dispose());if(!g)throw Error('Geometria inválida');return g;}
function gearGeo(){
 const a=[cyl(.30,.16,12,[0,0,0],'steel')];
 for(let i=0;i<8;i++){const q=i*Math.PI/4;a.push(box(.13,.16,.16,[Math.sin(q)*.32,0,Math.cos(q)*.32],'steel',[0,q,0]));}
 return merge(a);
}
function model(type,l){
 const a=[],b=(x,y,z,p,c,r)=>a.push(box(x,y,z,p,c,r)),c=(r,h,n,p,col,rot)=>a.push(cyl(r,h,n,p,col,rot));
 if(type==='belt'){
  b(1.05,.16,SIZE,[0,.13,0],'dark');
  for(const x of [-.51,.51])b(.08,.12,SIZE,[x,.25,0],'yellow');
  if(l<2)for(let i=0;i<(l===0?10:4);i++)c(.047,.92,6,[0,.26,-1.2+i*(l===0?.26:.75)],'steel',[0,0,Math.PI/2]);
  b(.18,.025,.32,[0,.30,.79],'yellow',[0,Math.PI/4,0]);b(.18,.025,.32,[.2,.30,.79],'yellow',[0,-Math.PI/4,0]);
 }else if(type==='furnace'){
  b(1.95,.19,1.95,[0,.12,0],'dark');b(1.63,1.36,1.55,[0,.88,0],'metal');b(1.7,.16,1.62,[0,1.61,0],'dark');
  b(.95,.70,.10,[0,.72,.81],'black');b(.70,.44,.11,[0,.70,.88],l===2?'orange':0x55301d);
  c(.23,.82,l===0?12:6,[.48,1.92,-.43],'dark');c(.29,.10,8,[.48,2.36,-.43],'steel');
  if(l<2){for(const x of [-.72,.72])b(.10,1.15,.10,[x,.85,.81],'yellow');b(.58,.12,.45,[0,.28,1.08],'steel');}
 }else if(type==='assembler'){
  b(1.96,.22,1.96,[0,.14,0],'dark');b(1.66,.64,1.55,[0,.53,0],'yellow');
  for(const x of [-.69,.69])b(.22,.9,.23,[x,1.15,-.53],'metal');
  b(1.6,.25,.44,[0,1.66,-.53],'metal');b(1.18,.10,1.0,[0,.90,.05],'steel');
  if(l<2){b(.31,.47,.35,[.54,1.15,.49],'dark');b(.09,.08,.06,[.54,1.26,.69],'green');}
  if(l===2)c(.32,.15,6,[0,1.02,.12],'steel');
 }else if(type==='storage'){
  b(1.96,.20,1.96,[0,.13,0],'metal');
  b(1.8,1.1,1.8,[0,.77,0],'wood');b(1.9,.15,1.9,[0,1.4,0],'dark');
  if(l<2)for(const x of [-.75,.75]){b(.12,1.2,.09,[x,.77,.93],'steel');b(.09,1.2,.12,[.93,.77,x],'steel');}
  b(.65,.60,.08,[0,.55,.93],'dark');
 }
 return merge(a);
}
const models=[0,1,2].map(l=>({miner:l===0?makeParts():makeLowParts(l),...Object.fromEntries(TYPES.filter(t=>t!=='miner').map(t=>[t,model(t,l)]))}));
const itemGeos={ore:colored(new T.DodecahedronGeometry(.15,0),'ore'),iron:box(.33,.13,.22,[0,0,0],'steel'),gear:gearGeo()};
const gear=gearGeo(),glow=box(.62,.36,.12,[0,0,0],'orange'),dummy=new T.Object3D();
let perfSamples=[],simSamples=[];let activeLOD=0,groups=[],items={},selected=null,tool='inspect',direction=1,paused=false,acc=0,time=0,last=0,lastHud=0,half=8,fitMode='near',visibleBatchCount=0,visibleStructureCount=0,measuring=false,warming=false,warmupStart=0,lastReport='',skipFrame=true,dirty=true;
const fmt=n=>Math.round(n).toLocaleString('pt-BR'),X=x=>(x-(sim.width-1)/2)*SIZE,Z=z=>(z-(sim.height-1)/2)*SIZE;
function matrix(m,i,x,y,z,angle=0,s=1){dummy.position.set(x,y,z);dummy.rotation.set(0,angle,0);dummy.scale.setScalar(s);dummy.updateMatrix();m.setMatrixAt(i,dummy.matrix);}
function make(g,n,dynamic=false){const m=new T.InstancedMesh(g,mat,Math.max(1,n));m.count=n;m.castShadow=true;m.receiveShadow=true;m.instanceMatrix.setUsage(dynamic?T.DynamicDrawUsage:T.StaticDrawUsage);world.add(m);return m;}
function release(){for(const m of [...world.children]){world.remove(m);m.dispose();}groups=[];items={};}
function local(c,x,z){const q=c.dir*Math.PI/2;return [X(c.x)+x*Math.cos(q)+z*Math.sin(q),Z(c.z)-x*Math.sin(q)+z*Math.cos(q)];}
const vp=new T.Matrix4(),frustum=new T.Frustum();
function rebuild(){
 release();const batches=new Map();
 // Spatial batching: one full-width column per 8-row depth slice. This reduces
 // duplicate per-type batches across X while retaining reasonably fine depth culling.
 for(const c of sim.cells.values()){const k=c.type+':'+Math.floor(c.x/16)+':'+Math.floor(c.z/8);if(!batches.has(k))batches.set(k,[]);batches.get(k).push(c);}
 for(const cells of batches.values()){
  const type=cells[0].type,parts=type==='miner'?models[activeLOD].miner:{body:models[activeLOD][type]};
  const meshes={};for(const [k,g] of Object.entries(parts)){
   // Conveyor ore is represented by actual simulated items, not decorative miner ore.
   if(k==='ore')continue;
   meshes[k]=make(g,cells.length*copies(k,activeLOD),k!=='body');
  }
  if(type==='assembler'&&activeLOD<2)meshes.gear=make(gear,cells.length,true);
  if(type==='furnace'&&activeLOD<2)meshes.glow=make(glow,cells.length,true);
  const bounds=new T.Box3();for(const c of cells){bounds.expandByPoint(new T.Vector3(X(c.x)-1.6,-.2,Z(c.z)-1.6));bounds.expandByPoint(new T.Vector3(X(c.x)+1.6,2.6,Z(c.z)+1.6));}
  const sphere=bounds.getBoundingSphere(new T.Sphere());
  for(const m of Object.values(meshes))m.boundingSphere=sphere.clone();
  cells.forEach((c,i)=>matrix(meshes.body,i,X(c.x),0,Z(c.z),c.dir*Math.PI/2));meshes.body.instanceMatrix.needsUpdate=true;
  groups.push({cells,meshes,bounds});
 }
 const capacity=sim.cells.size;
 for(const m of MATERIALS){items[m]=make(itemGeos[m],capacity,true);items[m].count=0;items[m].frustumCulled=false;}
 dirty=false;updateDynamic(0,true);
}
function updateDynamic(alpha,force=false){
 visibleBatchCount=0;visibleStructureCount=0;
 const animate=$('anim').checked&&!paused;
 for(const batch of groups){
  const visible=force||frustum.intersectsBox(batch.bounds);
  if(visible){visibleBatchCount++;visibleStructureCount+=batch.cells.length;}
  for(const m of Object.values(batch.meshes))m.visible=visible;
  if(!visible)continue;
  const {cells,meshes:m}=batch;
  if(Object.keys(m).length===1)continue;
  if(!force&&!animate&&!batch.needsSync)continue;
  cells.forEach((c,i)=>{
   const q=c.dir*Math.PI/2,t=animate&&c.state==='running'?time:0,stroke=.08*(1+Math.sin(t*2));
   if(m.head)matrix(m.head,i,X(c.x),-stroke,Z(c.z),q);
   if(m.drill)matrix(m.drill,i,X(c.x),activeLOD===0?-stroke:0,Z(c.z),q+t*5);
   if(m.pistons)matrix(m.pistons,i,X(c.x),-stroke,Z(c.z),q);
   if(m.roller)for(let j=0;j<8;j++){const [x,z]=local(c,0,.72+j*.105);matrix(m.roller,i*8+j,x,.32,z,q);}
   if(m.gear){const [x,z]=local(c,0,.12);matrix(m.gear,i,x,1.03,z,q+t*2);}
   if(m.glow){const [x,z]=local(c,0,.96);matrix(m.glow,i,x,.70,z,q,c.state==='running'?.88+.12*Math.sin(t*5):.10);}
  });
  for(const [k,v] of Object.entries(m))if(k!=='body')v.instanceMatrix.needsUpdate=true;
  batch.needsSync=false;
 }
 const counts={ore:0,iron:0,gear:0};
 // Visible material instances are generated from belt state, never invented by the renderer.
 for(const c of sim.cells.values())if(c.type==='belt'&&c.item){
  const pos=new T.Vector3(X(c.x),.43,Z(c.z));if(!force&&!frustum.containsPoint(pos))continue;
  let x=pos.x,z=pos.z;
  if(c.from&&$('anim').checked){const f=Math.min(1,Math.max(0,alpha));x=T.MathUtils.lerp(X(c.from[0]),x,f);z=T.MathUtils.lerp(Z(c.from[1]),z,f);}
  matrix(items[c.item],counts[c.item]++,x,.43,z,c.dir*Math.PI/2,c.item==='gear'?.52:1);
 }
 for(const m of MATERIALS){items[m].count=counts[m];items[m].instanceMatrix.needsUpdate=true;}
}
function clearTerrain(){
 for(const m of [...terrain.children]){terrain.remove(m);m.geometry.dispose();if(m.material!==flat)m.material.dispose();if(m.isInstancedMesh)m.dispose();}
}
function makeTerrain(){
 clearTerrain();const w=sim.width*SIZE,h=sim.height*SIZE;
 const ground=new T.Mesh(new T.PlaneGeometry(w,h),flat);ground.rotation.x=-Math.PI/2;ground.position.y=-.03;ground.receiveShadow=true;terrain.add(ground);
 const lines=[];for(let x=0;x<=sim.width;x++)lines.push(-w/2+x*SIZE,0,-h/2,-w/2+x*SIZE,0,h/2);
 for(let z=0;z<=sim.height;z++)lines.push(-w/2,0,-h/2+z*SIZE,w/2,0,-h/2+z*SIZE);
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(lines,3));terrain.add(new T.LineSegments(g,new T.LineBasicMaterial({color:0x50634f})));
 const deposit=new T.InstancedMesh(new T.BoxGeometry(2.60,.045,2.60),new T.MeshStandardMaterial({color:0x92745c,roughness:1}),sim.deposits.size);
 let i=0;for(const k of sim.deposits){const [x,z]=k.split(',').map(Number);matrix(deposit,i++,X(x),.012,Z(z));}deposit.instanceMatrix.needsUpdate=true;deposit.receiveShadow=true;terrain.add(deposit);
}
const marker=new T.Mesh(new T.BoxGeometry(2.60,.035,2.60),new T.MeshBasicMaterial({color:0xffd175,transparent:true,opacity:.28,depthWrite:false}));marker.visible=false;marker.position.y=.065;scene.add(marker);
function setCamera(mode){
 fitMode=mode;const target=mode==='near'?new T.Vector3(X(6),.5,Z(1)):new T.Vector3(0,0,0);
 controls.target.copy(target);camera.zoom=1;half=mode==='near'?9:Math.max(sim.width,sim.height)*SIZE*.71;
 camera.far=Math.max(10000,Math.max(sim.width,sim.height)*SIZE*8);camera.updateProjectionMatrix();
 const d=mode==='near'?45:Math.max(45,Math.max(sim.width,sim.height)*SIZE*1.2);camera.position.copy(target).add(new T.Vector3(d,d*.95,d));camera.lookAt(target);controls.update();resize();
}
function resize(){const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight),a=w/h;renderer.setSize(w,h,false);const v=a<1?half/a:half;camera.top=v;camera.bottom=-v;camera.left=-v*a;camera.right=v*a;camera.updateProjectionMatrix();}
function resetMeasure(){bench.reset();measuring=false;warming=false;lastHud=0;skipFrame=true;}
function cancel(msg){if(measuring||warming){measuring=false;warming=false;$('measure').disabled=false;$('status').textContent=msg;}resetMeasure();}
function select(c,x,z){selected={x,z};marker.position.set(X(x),.065,Z(z));marker.visible=true;inspect();}
function inspect(){
 const el=$('inspect');if(!selected){el.hidden=true;return;}
 const {x,z}=selected,c=sim.get(x,z);el.hidden=false;
 if(!c){el.textContent=(sim.deposits.has(x+','+z)?'Jazida de minério':'Célula livre')+' · '+x+', '+z;return;}
 const state={running:'Produzindo',idle:'Aguardando insumo',blocked:'Saída cheia'};
 el.textContent=NAMES[c.type]+' · '+x+', '+z+' · '+(c.type==='belt'?(c.item?NAMES[c.item]:'Vazia'):c.type==='storage'?MATERIALS.map(m=>NAMES[m]+': '+c.stock[m]).join(' | '):state[c.state]+' | Entrada '+c.input+' | Saída '+c.output);
}
function apply(x,z){
 if(!sim.inside(x,z))return;
 if(tool==='inspect'){select(sim.get(x,z),x,z);return;}
 cancel('Medição cancelada: construção alterada.');
 let ok=false;
 if(tool==='remove')ok=sim.remove(x,z);else if(tool==='rotate')ok=sim.rotate(x,z);else ok=sim.place(tool,x,z,direction);
 if(ok){dirty=true;$('status').textContent=tool==='remove'?'Estrutura removida.':tool==='rotate'?'Saída girada.':'Estrutura construída.';}
 else $('status').textContent=tool==='miner'?'Mineradoras precisam de uma jazida livre.':'Ação indisponível nesta célula.';
 select(sim.get(x,z),x,z);
}
const ray=new T.Raycaster(),plane=new T.Plane(new T.Vector3(0,1,0),0),point=new T.Vector3();
let tap=null,pointers=new Set();
renderer.domElement.addEventListener('pointerdown',e=>{pointers.add(e.pointerId);if(pointers.size===1)tap={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false};else if(tap)tap.moved=true;});
renderer.domElement.addEventListener('pointermove',e=>{if(tap&&Math.hypot(e.clientX-tap.x,e.clientY-tap.y)>7)tap.moved=true;});
renderer.domElement.addEventListener('pointercancel',e=>{pointers.delete(e.pointerId);tap=null;});
renderer.domElement.addEventListener('pointerup',e=>{
 pointers.delete(e.pointerId);if(!tap||tap.id!==e.pointerId||tap.moved||pointers.size){tap=null;return;}tap=null;
 const b=renderer.domElement.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1),camera);
 if(tool==='inspect'||tool==='rotate'||tool==='remove'){
  const bodies=groups.filter(g=>g.meshes.body.visible).map(g=>g.meshes.body);
  const hit=ray.intersectObjects(bodies,false)[0];
  if(hit&&hit.instanceId!==undefined){const g=groups.find(g=>g.meshes.body===hit.object),c=g?.cells[hit.instanceId];if(c){apply(c.x,c.z);return;}}
 }
 if(ray.ray.intersectPlane(plane,point))apply(Math.round(point.x/SIZE+(sim.width-1)/2),Math.round(point.z/SIZE+(sim.height-1)/2));
});
function shadows(){renderer.shadowMap.enabled=$('shadow').checked;sun.castShadow=$('shadow').checked;mat.needsUpdate=true;}
function light(){const r=Math.min(100,Math.max(14,half/camera.zoom*1.6));sun.target.position.copy(controls.target);sun.target.position.y=0;sun.position.copy(sun.target.position).add(new T.Vector3(-r*.65,r,r*.55));Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r,near:.5,far:r*4});sun.shadow.camera.updateProjectionMatrix();}
function reset(){cancel('Fábrica reiniciada.');sim.reset(Number($('lines').value));controls.maxZoom=Math.max(90,Math.round(90*sim.lines/200));acc=0;time=0;paused=false;$('pause').textContent='Pausar';selected=null;marker.visible=false;inspect();makeTerrain();setCamera(sim.lines===1?'near':'fit');dirty=true;}
function cfg(){const composition={};for(const c of sim.cells.values())composition[c.type]=(composition[c.type]||0)+1;return {lines:sim.lines,structures:sim.cells.size,composition,batches:groups.length,camera:fitMode,visibleBatches:visibleBatchCount,visibleStructures:visibleStructureCount,lod:activeLOD,lodMode:$('lod').value,anim:$('anim').checked,shadow:$('shadow').checked,paused,width:renderer.domElement.width,height:renderer.domElement.height,zoom:camera.zoom.toFixed(2),maxZoom:controls.maxZoom,startTick:sim.tick,startGear:sim.summary().stock.gear,startGeometries:renderer.info.memory.geometries};}
function result(r){measuring=false;const perf=perfSamples.splice(0),ticks=simSamples.splice(0);const sorted=a=>a.slice().sort((x,y)=>x-y);const p95=a=>a.length?sorted(a)[Math.ceil(a.length*.95)-1]:0;const median=a=>{const v=sorted(a);return v.length?(v.length%2?v[(v.length-1)/2]:(v[v.length/2-1]+v[v.length/2])/2):0;};const simAvg=ticks.length?ticks.reduce((a,x)=>a+x,0)/ticks.length:0;const render=perf.map(x=>x.render),tri=perf.map(x=>x.tri),calls=perf.map(x=>x.calls);const renderAvg=render.length?render.reduce((a,x)=>a+x,0)/render.length:0;$('measure').disabled=false;const s=sim.summary();const composition=Object.entries(r.composition).map(([k,v])=>k+': '+fmt(v)).join(' · ');lastReport=['FABRIK LAB 0.8.4 · '+r.lines+' linhas · '+r.structures+' estruturas','Composição: '+composition+' · Lotes: '+r.batches,'Câmera: '+(r.camera==='fit'?'Fábrica inteira':'Aproximada')+' · Lotes visíveis: '+r.visibleBatches+' · Estruturas nos lotes: '+r.visibleStructures,'FPS médio: '+r.fps.toFixed(1)+' | 1% low: '+r.low1.toFixed(1),'Quadro médio: '+r.ms.toFixed(1)+' ms | mediana: '+r.median.toFixed(2)+' ms | P95: '+r.p95.toFixed(2)+' ms',\n'Cadência requestAnimationFrame: '+(1000/r.median).toFixed(1)+' Hz estimados pela mediana do intervalo · P95 '+r.p95.toFixed(2)+' ms',\n'Intervalos RAF: <10 ms '+r.under10+' · 10–12 ms '+r.from10to12+' · 12–17 ms '+r.from12to17+' · ≥17 ms '+r.over17,\n'Nota: a API do navegador não informa diretamente a frequência física da tela; esta é a cadência efetivamente observada pelo jogo.','CPU simulação: '+simAvg.toFixed(3)+' ms/tick · P95 '+p95(ticks).toFixed(3)+' ms ('+ticks.length+' ticks medidos)','Submissão de renderização WebGL (CPU): '+renderAvg.toFixed(3)+' ms/quadro · P95 '+p95(render).toFixed(3)+' ms','Render por quadro (mediana): '+fmt(median(tri))+' triângulos · '+median(calls).toFixed(0)+' draw calls','Faixa observada: '+(tri.length?fmt(Math.min(...tri))+'–'+fmt(Math.max(...tri))+' triângulos':'sem dados')+' · '+(calls.length?Math.min(...calls)+'–'+Math.max(...calls)+' draw calls':'sem dados'),'LOD '+r.lod+' ('+r.lodMode+') · Anim.: '+r.anim+' · Sombras: '+r.shadow+' · Pausado: '+r.paused,'Resolução: '+r.width+' × '+r.height+' · Zoom '+r.zoom+' / '+r.maxZoom+'× máx.','Ticks durante teste: '+(sim.tick-r.startTick)+' · Engrenagens armazenadas: '+(s.stock.gear-r.startGear),r.count+' quadros · '+r.duration.toFixed(1)+' s',navigator.userAgent,'Memória JS (se disponível): '+(performance.memory?fmt(performance.memory.usedJSHeapSize/1048576)+' / '+fmt(performance.memory.jsHeapSizeLimit/1048576)+' MB':'não exposta pelo navegador'),'Recursos Three.js: '+renderer.info.memory.geometries+' geometrias (início '+r.startGeometries+') · '+renderer.info.memory.textures+' texturas'].join('\n');$('reportText').textContent=lastReport;$('report').hidden=false;$('status').textContent='Medição concluída.';}
function frame(now){
 requestAnimationFrame(frame);if(document.hidden){last=0;return;}
 const dt=last?now-last:0;last=now;
 let simCost=0;if(!paused&&!warming){acc+=Math.min(dt,2000);time+=Math.min(dt,100)/1000;let n=0;while(acc>=TICK&&n<5){const st=performance.now();sim.step();const elapsed=performance.now()-st;simCost+=elapsed;if(measuring)simSamples.push(elapsed);acc-=TICK;n++;}if(n)for(const b of groups)b.needsSync=true;}
 controls.update();camera.updateMatrixWorld();vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(vp);
 const level=chooseLOD(projectedSize(view.clientHeight,camera.top,camera.bottom,camera.zoom),activeLOD,$('lod').value);
 if(level!==activeLOD){if(measuring)cancel('Medição cancelada: LOD alterado.');activeLOD=level;dirty=true;}
 if(dirty)rebuild();updateDynamic(acc/TICK);if($('shadow').checked)light();const renderStart=performance.now();renderer.render(scene,camera);const renderCost=performance.now()-renderStart;if(measuring)perfSamples.push({render:renderCost,tri:renderer.info.render.triangles,calls:renderer.info.render.calls});
 if(warming&&now-warmupStart>=2000){warming=false;measuring=true;perfSamples=[];simSamples=[];bench.start(now,cfg());skipFrame=true;$('status').textContent='Medindo por 12 segundos…';}
 if(skipFrame)skipFrame=false;else if(measuring&&dt>0){const r=bench.add(now,dt);if(r)result(r);}
 if(now-lastHud>350){lastHud=now;const s=sim.summary(),live=bench.live();$('fps').textContent=live.count?live.fps.toFixed(1):'—';$('ms').textContent=live.count?live.ms.toFixed(1):'—';$('gears').textContent=fmt(s.stock.gear);$('ore').textContent=fmt(sim.total.ore);$('iron').textContent=fmt(sim.total.iron);$('running').textContent=fmt(s.running);$('info').textContent=fmt(s.structures)+' estruturas · '+fmt(s.items)+' itens nas esteiras · tick '+s.tick;$('geo').textContent='LOD '+activeLOD+' · '+fmt(renderer.info.render.triangles)+' tri · '+renderer.info.render.calls+' calls';inspect();$('visible').textContent='Culling: '+visibleBatchCount+'/'+groups.length+' lotes · '+fmt(visibleStructureCount)+' estruturas em lotes visíveis';if(measuring)$('status').textContent='Medindo… '+Math.max(0,Math.ceil(12-(now-bench.active.start)/1000))+' s';}
}
$('lines').onchange=reset;$('reset').onclick=reset;$('pause').onclick=()=>{cancel('Simulação alterada.');paused=!paused;$('pause').textContent=paused?'Continuar':'Pausar';};
for(const id of ['anim','shadow','lod'])$(id).onchange=()=>{cancel('Configuração alterada.');shadows();for(const b of groups)b.needsSync=true;};
for(const b of document.querySelectorAll('[data-tool]'))b.onclick=()=>{tool=b.dataset.tool;for(const t of document.querySelectorAll('[data-tool]'))t.setAttribute('aria-pressed',String(t===b));$('status').textContent=tool==='inspect'?'Toque para inspecionar.':'Toque na célula desejada.';};
$('direction').onclick=()=>{direction=(direction+1)%4;$('direction').textContent='Saída '+['↓','→','↑','←'][direction];};
$('fit').onclick=()=>{cancel('Câmera alterada.');setCamera('fit');};$('near').onclick=()=>{cancel('Câmera alterada.');setCamera('near');};
$('orbit').onclick=()=>{cancel('Câmera alterada.');const d=camera.position.clone().sub(controls.target).applyAxisAngle(new T.Vector3(0,1,0),Math.PI/2);camera.position.copy(controls.target).add(d);controls.update();};
for(const [id,f] of [['plus',1.35],['minus',1/1.35]])$(id).onclick=()=>{cancel('Câmera alterada.');camera.zoom=T.MathUtils.clamp(camera.zoom*f,controls.minZoom,controls.maxZoom);camera.updateProjectionMatrix();};
controls.addEventListener('start',()=>{if(measuring)cancel('Medição cancelada: câmera movimentada.');});
$('measure').onclick=()=>{if(measuring||warming)return;$('report').hidden=true;sim.reset(Number($('lines').value));acc=0;time=0;paused=false;$('pause').textContent='Pausar';dirty=true;warming=true;measuring=false;warmupStart=performance.now();perfSamples=[];simSamples=[];$('measure').disabled=true;$('status').textContent='Reiniciando simulação e estabilizando renderização…';};
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(lastReport);$('status').textContent='Resultado copiado.';}catch{const r=document.createRange();r.selectNodeContents($('reportText'));getSelection().removeAllRanges();getSelection().addRange(r);}};
$('dismiss').onclick=()=>$('report').hidden=true;
new ResizeObserver(()=>{cancel('Tela redimensionada.');resize();}).observe(view);
document.addEventListener('visibilitychange',()=>{cancel('Aba alterada.');last=0;});
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();cancel('Contexto gráfico perdido.');$('error').hidden=false;$('error').textContent='Contexto gráfico perdido. Recarregue com menos linhas.';});
shadows();reset();$('error').hidden=true;requestAnimationFrame(frame);
