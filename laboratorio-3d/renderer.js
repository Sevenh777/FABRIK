import * as T from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';
import {makeParts,makeLowParts} from './machines.js?v=020';
import {projectedSize,chooseLOD,copies} from './lod.js?v=020';
import {Benchmark} from './benchmark.js';
const $=id=>document.getElementById(id),view=$('view');
const renderer=new T.WebGLRenderer({antialias:true,powerPreference:'high-performance'});
renderer.outputColorSpace=T.SRGBColorSpace;renderer.shadowMap.type=T.PCFSoftShadowMap;
renderer.setClearColor(0x93a398);view.prepend(renderer.domElement);
const scene=new T.Scene();scene.background=new T.Color(0x93a398);
const camera=new T.OrthographicCamera(-5,5,5,-5,.1,1000);
const controls=new OrbitControls(camera,renderer.domElement);controls.enableDamping=true;controls.dampingFactor=.12;controls.minPolarAngle=.35;controls.maxPolarAngle=1.22;controls.minZoom=.25;controls.maxZoom=12;
const ambient=new T.HemisphereLight(0xe8f4ff,0x62614b,2.0);scene.add(ambient);
const sun=new T.DirectionalLight(0xffebc6,2.35);scene.add(sun,sun.target);sun.shadow.mapSize.set(1024,1024);sun.shadow.bias=-.0004;sun.shadow.normalBias=.025;sun.shadow.camera.near=.5;sun.shadow.camera.far=200;
const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.74,metalness:.12,side:T.DoubleSide});
const levels=[makeParts(),makeLowParts(1),makeLowParts(2)],bench=new Benchmark(),spacing=2.75;
let activeLOD=0;
const world=new T.Group();scene.add(world);
const dummy=new T.Object3D(),frustum=new T.Frustum(),vp=new T.Matrix4();
let chunks=[],ground=null,grid=null,count=1,span=spacing,halfHeight=5,last=0,lastHud=0,animationTime=0,lastReport='',mode='close',measuring=false,skipFrame=true;
const format=n=>Math.round(n).toLocaleString('pt-BR');
const triPerLevel=levels.map((parts,level)=>Object.entries(parts).reduce((sum,[k,g])=>sum+(g.index?g.index.count:g.attributes.position.count)/3*copies(k,level),0));
const screenSize=()=>projectedSize(view.clientHeight,camera.top,camera.bottom,camera.zoom);
const lodSetting=()=>$('lod').value;
const lodNames=['Detalhado','Intermediário','Distante'];
function setTransform(mesh,i,x,y,z,rx=0,ry=0,rz=0,s=1){
  dummy.position.set(x,y,z);dummy.rotation.set(rx,ry,rz);dummy.scale.setScalar(s);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix);
}
function meshFor(key,n){
  const m=new T.InstancedMesh(levels[activeLOD][key],mat,n);m.castShadow=true;m.receiveShadow=true;m.instanceMatrix.setUsage(key==='body'?T.StaticDrawUsage:T.DynamicDrawUsage);world.add(m);return m;
}
function releaseMeshes(c){for(const m of Object.values(c.meshes||{})){world.remove(m);m.dispose();}c.meshes={};}
function populate(c){
  const m=c.meshes={};const positions=c.positions;
  for(const key of Object.keys(levels[activeLOD]))m[key]=meshFor(key,positions.length*copies(key,activeLOD));
  positions.forEach((p,i)=>setTransform(m.body,i,p.x,0,p.z));m.body.instanceMatrix.needsUpdate=true;
  const sphere=c.bounds.getBoundingSphere(new T.Sphere());for(const mesh of Object.values(m))mesh.boundingSphere=sphere.clone();
  c.lastAnimationTime=undefined;updateChunk(c,animationTime);
}
function syncLOD(){
  const next=chooseLOD(screenSize(),activeLOD,lodSetting());if(next===activeLOD)return;
  if(measuring)cancelMeasure('Medição cancelada: nível de detalhe alterado.');
  activeLOD=next;for(const c of chunks){releaseMeshes(c);populate(c);}
  resetStats();
}
function build(n){
  if(measuring)cancelMeasure('Medição cancelada: carga alterada.');
  for(const c of chunks)releaseMeshes(c);
  chunks=[];
  if(ground){scene.remove(ground);ground.geometry.dispose();ground.material.dispose();}
  if(grid){scene.remove(grid);grid.geometry.dispose();grid.material.dispose();}
  count=n;const side=Math.ceil(Math.sqrt(n));span=side*spacing;
  const byChunk=new Map();
  for(let i=0;i<n;i++){
    const col=i%side,row=Math.floor(i/side),x=(col-(side-1)/2)*spacing,z=(row-(side-1)/2)*spacing;
    const key=Math.floor(col/8)+':'+Math.floor(row/8);
    if(!byChunk.has(key))byChunk.set(key,[]);
    byChunk.get(key).push({x,z,phase:(i*2.399963)% (Math.PI*2)});
  }
  for(const positions of byChunk.values()){
    const bounds=new T.Box3();for(const p of positions){bounds.expandByPoint(new T.Vector3(p.x-1.2,-.2,p.z-1.2));bounds.expandByPoint(new T.Vector3(p.x+1.2,2.4,p.z+1.65));}
    chunks.push({positions,meshes:{},bounds});
  }
  const size=Math.max(8,span+4);
  ground=new T.Mesh(new T.PlaneGeometry(size,size),new T.MeshStandardMaterial({color:0x5d7160,roughness:1}));ground.rotation.x=-Math.PI/2;ground.position.y=-.045;ground.receiveShadow=true;scene.add(ground);
  grid=new T.GridHelper(size,Math.max(2,Math.round(size/1.0)),0x55675a,0x68796c);grid.position.y=-.035;scene.add(grid);
  for(const b of document.querySelectorAll('[data-n]'))b.setAttribute('aria-pressed',String(Number(b.dataset.n)===n));
  setCamera(n===1?'close':'fit');activeLOD=chooseLOD(screenSize(),null,lodSetting());for(const c of chunks)populate(c);resetStats();
}
function updateChunk(c,t){
  if(activeLOD===2||c.lastAnimationTime===t)return;
  c.lastAnimationTime=t;
  const m=c.meshes;
  c.positions.forEach((p,i)=>{
    const phase=p.phase,stroke=.10*(1+Math.sin(t*2+phase)),ang=t*4+phase;
    if(m.head)setTransform(m.head,i,p.x,-stroke,p.z);
    setTransform(m.drill,i,p.x,activeLOD===0?-stroke:0,p.z,0,ang);
    if(m.pistons)setTransform(m.pistons,i,p.x,-stroke,p.z);
    if(m.roller)for(let j=0;j<8;j++)setTransform(m.roller,i*8+j,p.x,.32,p.z+.72+j*.105,-t*5,0,0);
    const ores=copies('ore',activeLOD);
    for(let j=0;j<ores;j++){const f=((t*.38+j/ores+phase*.1)%1+1)%1;setTransform(m.ore,i*ores+j,p.x+Math.sin(j*2)*.09,.47,p.z+.68+f*.84,.1,phase+j,0,.75+j*.12);}
  });
  for(const [k,v] of Object.entries(m))if(k!=='body')v.instanceMatrix.needsUpdate=true;
}
function setCamera(next){
  mode=next;controls.target.set(0,next==='close'?.85:0,0);camera.zoom=1;
  halfHeight=next==='close'?2.55:Math.max(3,span*.78);
  const d=Math.max(12,span*1.6);camera.position.copy(controls.target).add(new T.Vector3(d,d*.95,d));camera.lookAt(controls.target);controls.update();resize();
}
function resize(){
  const w=Math.max(1,view.clientWidth),h=Math.max(1,view.clientHeight);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,Number($('scale').value)));renderer.setSize(w,h,false);
  const aspect=w/h;camera.left=-halfHeight*aspect;camera.right=halfHeight*aspect;camera.top=halfHeight;camera.bottom=-halfHeight;
  if(mode==='fit'&&aspect<1){camera.left=-halfHeight;camera.right=halfHeight;camera.top=halfHeight/aspect;camera.bottom=-halfHeight/aspect;}
  camera.updateProjectionMatrix();
}
function resetStats(){bench.reset();skipFrame=true;lastHud=0;$('fps').textContent='—';$('ms').textContent='—';}
function cancelMeasure(msg){measuring=false;bench.reset();$('measure').disabled=false;$('status').textContent=msg;}
function shadowSettings(){
  const enabled=$('shadows').checked;renderer.shadowMap.enabled=enabled;sun.castShadow=enabled;mat.needsUpdate=true;
}
function updateLight(){
  const r=Math.min(75,Math.max(8,span*.8));
  sun.target.position.copy(controls.target);sun.target.position.y=0;sun.position.copy(sun.target.position).add(new T.Vector3(-r*.65,Math.max(12,r),r*.55));
  Object.assign(sun.shadow.camera,{left:-r,right:r,top:r,bottom:-r});sun.shadow.camera.updateProjectionMatrix();
}
function config(){return {machines:count,lod:activeLOD,lodMode:lodSetting(),triPerMachine:triPerLevel[activeLOD],animations:$('animate').checked,shadows:$('shadows').checked,pixelRatio:renderer.getPixelRatio(),width:renderer.domElement.width,height:renderer.domElement.height,camera:mode,zoom:camera.zoom.toFixed(2),triangles:renderer.info.render.triangles,calls:renderer.info.render.calls};}
function report(r){
  measuring=false;$('measure').disabled=false;$('status').textContent='Medição concluída.';
  lastReport=['FABRIK LAB 0.2.0 · '+r.machines+' mineradoras','FPS médio: '+r.fps.toFixed(1)+' | 1% low: '+r.low1.toFixed(1),'Quadro médio: '+r.ms.toFixed(1)+' ms | P95: '+r.p95.toFixed(1)+' ms','Animações: '+(r.animations?'sim':'não')+' | Sombras: '+(r.shadows?'sim':'não'),'LOD '+r.lod+' ('+r.lodMode+') · '+format(r.triPerMachine)+' tri/máquina','Resolução: '+r.width+' × '+r.height+' | Câmera: '+r.camera+' | Zoom: '+r.zoom,'Quadro inicial: '+format(r.triangles)+' triângulos | '+r.calls+' draw calls',r.count+' quadros · '+r.duration.toFixed(1)+' s',navigator.userAgent].join('\n');
  $('resultText').textContent=lastReport;$('result').hidden=false;
}
function frame(now){
  requestAnimationFrame(frame);
  if(document.hidden){last=0;return;}
  const dt=last?now-last:0;last=now;
  if($('animate').checked)animationTime+=Math.min(dt,100)/1000;
  controls.update();syncLOD();camera.updateMatrixWorld();vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);frustum.setFromProjectionMatrix(vp);
  let visible=0;
  for(const c of chunks){const v=frustum.intersectsBox(c.bounds);if(v)visible+=c.positions.length;
    for(const m of Object.values(c.meshes))m.visible=v;
    // Off-screen batches are not rendered or animated.
    if(v)updateChunk(c,animationTime);
  }
  if($('shadows').checked)updateLight();
  renderer.render(scene,camera);
  if(skipFrame){skipFrame=false;}else if(dt>0){const done=bench.add(now,dt);if(done)report(done);}
  if(now-lastHud>350){
    lastHud=now;const s=bench.live();
    $('fps').textContent=s.count?s.fps.toFixed(1):'—';$('ms').textContent=s.count?s.ms.toFixed(1)+' ms':'—';
    $('tri').textContent=format(renderer.info.render.triangles);$('calls').textContent=format(renderer.info.render.calls);
    $('sceneInfo').textContent=format(count)+' máquinas · '+format(visible)+' em lotes visíveis · '+format(triPerLevel[activeLOD])+' tri/máquina';
    $('lodInfo').textContent='LOD '+activeLOD+' · '+lodNames[activeLOD]+' · '+Math.round(screenSize())+' px';
    if(bench.active)$('status').textContent='Medindo… '+Math.max(0,Math.ceil(12-(now-bench.active.start)/1000))+' s';
  }
}
for(const b of document.querySelectorAll('[data-n]'))b.onclick=()=>build(Number(b.dataset.n));
for(const id of ['animate','shadows','scale','lod'])$(id).onchange=()=>{if(measuring)cancelMeasure('Medição cancelada: configuração alterada.');shadowSettings();resize();syncLOD();resetStats();};
function cameraChange(fn){if(measuring)cancelMeasure('Medição cancelada: câmera alterada.');fn();resetStats();}
$('fit').onclick=()=>cameraChange(()=>setCamera('fit'));$('closeup').onclick=()=>cameraChange(()=>setCamera('close'));
$('rotate').onclick=()=>cameraChange(()=>{const d=camera.position.clone().sub(controls.target);d.applyAxisAngle(new T.Vector3(0,1,0),Math.PI/2);camera.position.copy(controls.target).add(d);controls.update();});
for(const [id,f] of [['zoomIn',1.3],['zoomOut',1/1.3]])$(id).onclick=()=>cameraChange(()=>{camera.zoom=T.MathUtils.clamp(camera.zoom*f,controls.minZoom,controls.maxZoom);camera.updateProjectionMatrix();});
controls.addEventListener('start',()=>{if(measuring)cancelMeasure('Medição cancelada: câmera movimentada.');});
$('measure').onclick=()=>{if(measuring)return;$('result').hidden=true;measuring=true;$('measure').disabled=true;bench.start(performance.now(),config());skipFrame=true;};
$('dismiss').onclick=()=>$('result').hidden=true;
$('copy').onclick=async()=>{try{await navigator.clipboard.writeText(lastReport);$('status').textContent='Resultado copiado.';}catch{const range=document.createRange();range.selectNodeContents($('resultText'));const s=getSelection();s.removeAllRanges();s.addRange(range);$('status').textContent='Selecione e copie o resultado.';}};
new ResizeObserver(()=>{if(measuring)cancelMeasure('Medição cancelada: tela redimensionada.');resize();resetStats();}).observe(view);
document.addEventListener('visibilitychange',()=>{if(measuring)cancelMeasure('Medição cancelada: aba em segundo plano.');last=0;resetStats();});
renderer.domElement.addEventListener('webglcontextlost',e=>{e.preventDefault();if(measuring)cancelMeasure('Contexto gráfico perdido.');$('error').hidden=false;$('error').textContent='Contexto gráfico perdido. Recarregue e escolha uma carga menor.';});
shadowSettings();build(1);$('error').hidden=true;requestAnimationFrame(frame);
