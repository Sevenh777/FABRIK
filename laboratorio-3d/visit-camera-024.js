// Modo operacional. Só a câmera colide, sem ocupar células da simulação.
import {workshopBlocked} from './workshop-data-003.js?v=003';
import {Raycaster,Vector2} from 'three';
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export const VISIT_EYE_Y=.92;
const reach=3.6,radius=.165;
const footprint=[[radius,0],[-radius,0],[0,radius],[0,-radius]];
export function visitMotion(yaw,x,z,out={}){
 const l=Math.max(1,Math.hypot(x,z));x/=l;z/=l;
 out.x=Math.cos(yaw)*x-Math.sin(yaw)*z;out.z=-Math.sin(yaw)*x-Math.cos(yaw)*z;
 return out;
}
export function visitStick(dx,dy,r){const d=Math.hypot(dx,dy),k=d>r?r/d:1;return {x:dx*k/r,z:-dy*k/r,px:dx*k,py:dy*k};}
function owner(core,i){
 const m=core.grid[i];return m?.type==='part'?m.owner:i;
}
function free(core,x,z,blocks){
 if(blocks?.(x,z)||core.fleet?.collision.overlaps(x,z,radius))return false;
 // Fora do grid só se anda onde o cenário permite (ex.: acesso ao laboratório do Projeto Éter).
 if(x<radius-.5||z<radius-.5||x>core.W-.5-radius||z>core.H-.5-radius)return !!blocks?.walkable?.(x,z);
 for(let j=Math.round(z-radius);j<=Math.round(z+radius);j++)
 for(let i=Math.round(x-radius);i<=Math.round(x+radius);i++){
  const k=core.idx(i,j),t=core.grid[owner(core,k)]?.type;
  // Pode cruzar linhas baixas. Nos postes só o pedestal ocupa a passagem.
  if(!t||t==='belt'||t==='pipe'||t==='underpipe'||t==='tunnel')continue;
  if(t==='workshop'){
   const root=owner(core,k);
   if(workshopBlocked(core.coords(root),core.grid[root].dir,x,z,radius))return false;
   continue;
  }
  const half=t==='pole'?.23:.49;
  const dx=Math.max(0,Math.abs(x-i)-half),dz=Math.max(0,Math.abs(z-j)-half);
  if(dx*dx+dz*dz<radius*radius)return false;
 }
 return true;
}
function spawn(core,target,old,offset,blocks){
 const az=Math.atan2(old.x-target.x,old.z-target.z);
 const tx=target.x+offset*Math.sin(az),tz=target.z+offset*Math.cos(az);
 let best=null,score=Infinity;
 for(let i=0;i<core.grid.length;i++){
  if(core.land[i]!=null||core.waterAt(i))continue;
  const x=i%core.W,z=Math.floor(i/core.W);
  const d=(x-tx)**2+(z-tz)**2;
  if(d<score&&(!offset||!core.grid[i])&&free(core,x,z,blocks)){best={x,z};score=d;}
 }
 if(best)return best;
 for(let i=0;i<core.grid.length;i++){
  const p=core.coords(i);if(free(core,p.x,p.z,blocks))return p;
 }
 return null;
}

// Índice transitório, por máquina. Não varrer todas as malhas da fábrica a cada quadro.
function inspectionRay(camera,machines,getCore,pickSite){
 const byCell=new Map(),seen=new Set(),hits=[],ray=new Raycaster(),uv=new Vector2();
 ray.far=reach;
 function register(i,o){
  if(!Number.isInteger(i))return;
  if(!byCell.has(i))byCell.set(i,[]);
  byCell.get(i).push(o);
 }
 function refresh(){
  byCell.clear();
  for(const o of machines.children){
   const cells=o.userData.beltInstanceCells;
   if(cells)for(const i of cells)register(i,o);
   else register(o.userData.machineIndex,o);
  }
 }
 function trace(o){
  if(!o.visible||o.isSprite)return;
  if(o.isMesh)o.raycast(ray,hits);
  for(const child of o.children)trace(child);
 }
 function pick(u=0,v=0){
  const c=getCore(),p=camera.position;
  camera.updateMatrixWorld();ray.setFromCamera(uv.set(u,v),camera);
  hits.length=0;seen.clear();
  const x=Math.round(p.x),z=Math.round(p.z),r=Math.ceil(reach)+1;
  const dir=ray.ray.direction,planar=dir.x*dir.x+dir.z*dir.z;
  for(let j=Math.max(0,z-r);j<=Math.min(c.H-1,z+r);j++)
  for(let i=Math.max(0,x-r);i<=Math.min(c.W-1,x+r);i++){
   const k=c.idx(i,j);if(!c.grid[k])continue;
   // Rejeitar células distantes da projeção do raio antes de testar triângulos.
   const dx=i-p.x,dz=j-p.z;
   const t=planar>1e-6?clamp((dx*dir.x+dz*dir.z)/planar,0,reach):0;
   const margin=c.grid[k].type==='longinserter'?2.5:1.45;
   if((dx-t*dir.x)**2+(dz-t*dir.z)**2>margin*margin)continue;
   const objects=byCell.get(owner(c,k));if(!objects)continue;
   for(const o of objects){
    if(seen.has(o))continue;
    seen.add(o);
    o.updateWorldMatrix(true,true);trace(o);
   }
  }
  let closest=null;
  for(const h of hits)if(!closest||h.distance<closest.distance)closest=h;
  const site=pickSite?.(ray);
  if(site&&(!closest||site.distance<closest.distance))return site.index;
  if(!closest)return -1;
  let o=closest.object;
  const cells=o.userData.beltInstanceCells;
  while(o.parent&&o.parent!==machines)o=o.parent;
  const id=cells?.[closest.instanceId]??o.userData.machineIndex;
  return Number.isInteger(id)&&c.unlocked(id)?owner(c,id):-1;
 }
 return {refresh,pick,clear(){byCell.clear();hits.length=0;seen.clear();}};
}

export function createVisitCamera({camera,orbit,canvas,getCore,machines,names,pickSite,siteAt,blocks:blocksFn,walkable,floorAt=()=>0,viewFloor,blocked,tool,apply,highlight,hold,gather,onEnter,onExit,special}){
 let feet=0;
 const blocks=Object.assign((x,z)=>{
  if(blocksFn?.(x,z))return true;
  const h=floorAt(x,z,feet);
  if(Math.abs(h-feet)>.341)return true;
  for(const [dx,dz] of footprint){
   if(floorAt(x+dx,z+dz,h)>h+.341)return true;
  }
  return false;
 },{walkable});
 const el=id=>document.querySelector('#visit'+id);
 const ui=el('UI'),stick=el('Stick'),knob=el('Knob'),run=el('Run'),use=el('Inspect');
 const title=el('Name'),status=el('Status'),aim=inspectionRay(camera,machines,getCore,pickSite);
 let saved=null,yaw=0,pitch=0,moveX=0,moveZ=0,look=null,stickId=null;
 let sprint=false,phase=0,bob=0,scan=0;
 const velocity={},keys=new Set(),keyNames=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight','Escape','KeyE']);
 function orient(){camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld();}
 function snapshot(){return saved?{position:[...saved.position],target:[...saved.target]}:{position:camera.position.toArray(),target:orbit.target.toArray()};}
 function resetStick(){stickId=null;moveX=moveZ=0;knob.style.transform='translate(-50%,-50%)';}
 function reset(){padX=padZ=0;padRun=false;keys.clear();look=null;resetStick();scan=0;}
 function setRun(on){sprint=on;run.setAttribute('aria-pressed',String(on));}
 // Keep mesh picking for machines. Ground placement uses a bounded plane ray.
 const ground=new Raycaster(),uv=new Vector2();
 function point(u=0,v=0){
  const c=getCore(),mode=tool();
  if(['inspect','hand','select'].includes(mode)){
   const i=aim.pick(u,v);
   if(i>=0)return c.coords(i);
  }
  camera.updateMatrixWorld();ground.setFromCamera(uv.set(u,v),camera);
  const {origin,direction}=ground.ray;
  if(direction.y>=0)return null;
  const t=-origin.y/direction.y;
  if(t>reach)return null;
  const x=Math.round(origin.x+t*direction.x),z=Math.round(origin.z+t*direction.z);
  return x>=0&&z>=0&&x<c.W&&z<c.H?{x,z}:null;
 }
 const actions={inspect:'Inspecionar',hand:'Coletar',select:'Marcar',groupMove:'Posicionar',groupCopy:'Posicionar',move:'Posicionar',belt:'Traçar',pipe:'Traçar'};
 // Objetos de cenário interativos (ex.: cofre) têm prioridade sobre a célula atrás deles.
 function extra(u=0,v=0){
  if(!special||!['inspect','hand'].includes(tool()))return null;
  camera.updateMatrixWorld();ground.setFromCamera(uv.set(u,v),camera);
  return special(ground,tool());
 }
 function target(p){
  const mode=tool(),c=getCore(),m=p&&mode==='inspect'&&c.inspectAt(p.x,p.z),found=extra();
  if(found){
   highlight(null);ui.classList.add('hasTarget');use.disabled=false;
   if(use.lastChild.textContent!==found.label)use.lastChild.textContent=found.label;
   if(title.textContent!==found.name)title.textContent=found.name;
   if(status.textContent!==found.status)status.textContent=found.status;
   return;
  }
  highlight(mode==='inspect'?null:p);
  const label=actions[mode]||'Posicionar';
  if(use.lastChild.textContent!==label)use.lastChild.textContent=label;
  use.disabled=!p;
  const show=!!m&&mode==='inspect';
  const i=p&&mode==='inspect'?c.idx(p.x,p.z):-1;
  const site=c.publicRoads?.vertice?.lot.has(i)?'VÉRTICE':c.publicRoads?.infin?.lot.has(i)?'INFIN ENERGY':c.publicRoads?.nexus?.lot.has(i)?'PETROQUÍMICA NEXUS':c.publicRoads?.atlas?.lot.has(i)?'RECONSTRUTORA ATLAS':c.publicRoads?.aurora?.lot.has(i)?'POSTO AURORA':(i>=0&&siteAt?.(i))||'';
  const name=site||(show?names[m.type]||m.type:''),state=site==='POSTO AURORA'?'Combustíveis':site==='FERRUM.INC'?'Comércio':site?'Comércio e encomendas':show?m.status||'':'';
  ui.classList.toggle('hasTarget',show||!!site);
  if(title.textContent!==name)title.textContent=name;
  if(status.textContent!==state)status.textContent=state;
 }
 function interact(u=0,v=0){
  if(!saved||blocked())return;
  const found=extra(u,v);
  if(found){reset();found.act();return;}
  const p=point(u,v);target(p);
  apply(p);
  if(blocked())reset();
 }
 function drive(dt,x,y,rx,ry,run){
  if(!saved||blocked())return;
  yaw-=rx*dt*2.5;pitch=clamp(pitch-ry*dt*1.9,-Math.PI/2+.04,Math.PI/2-.04);
  orient();padX=x;padZ=-y;padRun=run;
 }
 let padX=0,padZ=0,padRun=false,lastTool=null;
 function refresh(){
  if(!saved)return;
  const c=getCore(),p=camera.position;
  // Um divisor espelhado pode passar a ocupar a posição do jogador.
  if(!free(c,p.x,p.z,blocks)){
   feet=0;
   const next=spawn(c,p,p,0,blocks);
   if(!next){stop();return;}
   feet=floorAt(next.x,next.z,0);p.set(next.x,feet+VISIT_EYE_Y,next.z);
  }
  aim.refresh();scan=0;
 }
 function start(){
  if(saved)return;
  feet=0;
  const p=orbit.target,old=camera.position,cell=spawn(getCore(),p,old,2.25,blocks);if(!cell)return;
  onEnter();
  saved={position:old.toArray(),target:p.toArray(),fov:camera.fov,near:camera.near};
  const {x,z}=cell,dx=p.x-x,dz=p.z-z;
  yaw=Math.hypot(dx,dz)>.15?Math.atan2(-dx,-dz):Math.atan2(old.x-p.x,old.z-p.z);
  pitch=-.30;feet=floorAt(x,z,0);camera.position.set(x,feet+VISIT_EYE_Y,z);camera.fov=70;camera.near=.035;camera.updateProjectionMatrix();orient();
  phase=bob=0;reset();setRun(false);refresh();target(point());
  document.body.classList.add('visitMode');ui.hidden=false;
 }
 function stop(){
  if(!saved)return;const s=saved;saved=null;gather?.stop();reset();aim.clear();
  camera.position.fromArray(s.position);orbit.target.fromArray(s.target);camera.fov=s.fov;camera.near=s.near;camera.updateProjectionMatrix();orbit.update();
  document.body.classList.remove('visitMode');ui.hidden=true;onExit();
 }
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 const has=k=>keys.has(k);
 function update(dt){
  if(!saved||blocked()){if(keys.size||look||stickId!==null||padX||padZ)reset();return;}
  const x=moveX+padX+Number(has('KeyD')||has('ArrowRight'))-Number(has('KeyA')||has('ArrowLeft'));
  const z=moveZ+padZ+Number(has('KeyW')||has('ArrowUp'))-Number(has('KeyS')||has('ArrowDown'));
  const running=sprint||padRun||has('ShiftLeft')||has('ShiftRight'),speed=running?5.4:2.6;
  padX=padZ=0;padRun=false;
  const v=visitMotion(yaw,x,z,velocity),c=getCore(),p=camera.position,px=p.x,pz=p.z;
  // Subpassos menores que o raio, com deslizamento lateral junto às paredes.
  const n=Math.max(1,Math.ceil(speed*dt/.12)),dx=v.x*speed*dt/n,dz=v.z*speed*dt/n;
  for(let i=0;i<n;i++){
   if(dx&&free(c,p.x+dx,p.z,blocks)){p.x+=dx;feet=floorAt(p.x,p.z,feet);}
   if(dz&&free(c,p.x,p.z+dz,blocks)){p.z+=dz;feet=floorAt(p.x,p.z,feet);}
  }
  const distance=Math.hypot(p.x-px,p.z-pz);
  phase=(phase+distance*(running?4.1:5.1))%(Math.PI*2);
  const visualFloor=viewFloor?.(p.x,p.z,feet);
  const strength=reduced.matches||visualFloor!=null?0:Math.min(1,distance/Math.max(.001,dt*speed))*(running?.034:.019);
  bob+=(strength-bob)*Math.min(1,dt*15);
  if(bob<.0001)bob=0;
  const eyeTarget=(visualFloor??feet)+VISIT_EYE_Y+Math.sin(phase)*bob;
  if(visualFloor==null)p.y=eyeTarget;
  else p.y+=(eyeTarget-p.y)*-Math.expm1(-14*dt);
  scan-=dt;
  if(scan<=0||lastTool!==tool()){lastTool=tool();target(point());scan=.105;}
 }
 function steer(e){
  const r=stick.getBoundingClientRect(),v=visitStick(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,r.width*.32);
  moveX=v.x;moveZ=v.z;knob.style.transform='translate(calc(-50% + '+v.px+'px),calc(-50% + '+v.py+'px))';
 }
 stick.addEventListener('pointerdown',e=>{if(!saved||blocked()||stickId!==null)return;stickId=e.pointerId;stick.setPointerCapture(e.pointerId);steer(e);e.preventDefault();});
 stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)steer(e);});
 for(const n of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(n,e=>{if(e.pointerId===stickId)resetStick();});
 canvas.addEventListener('pointerdown',e=>{
  if(!saved||blocked()||look||e.button!==0)return;
  look={id:e.pointerId,x:e.clientX,y:e.clientY,ox:e.clientX,oy:e.clientY,drag:false};
  if(tool()==='hand'){
   const contact=look,r=canvas.getBoundingClientRect(),u=(e.clientX-r.left)*2/r.width-1,v=1-(e.clientY-r.top)*2/r.height;
   gather?.start(()=>saved&&contact===look&&!contact.drag&&!extra(u,v)?point(u,v):null);
  }
  if(tool()==='inspect'){
   const contact=look,r=canvas.getBoundingClientRect();
   const u=(e.clientX-r.left)*2/r.width-1,v=1-(e.clientY-r.top)*2/r.height;
   const initial=point(u,v);
   if(initial&&getCore().inspectAt(initial.x,initial.z))setTimeout(()=>{
    if(!saved||blocked()||contact!==look||contact.drag||tool()!=='inspect')return;
    const p=point(u,v);
    if(p&&p.x===initial.x&&p.z===initial.z&&hold(p))look=null;
   },350);
  }
  try{canvas.setPointerCapture(e.pointerId);}catch{}e.preventDefault();
 });
 canvas.addEventListener('pointermove',e=>{
  if(!saved||look?.id!==e.pointerId||blocked())return;
  if(!look.drag&&Math.hypot(e.clientX-look.ox,e.clientY-look.oy)<5)return;
  if(!look.drag)gather?.stop();
  look.drag=true;
  const gain=e.pointerType==='mouse'?.004:.006;
  yaw-=(e.clientX-look.x)*gain;pitch=clamp(pitch-(e.clientY-look.y)*gain,-Math.PI/2+.04,Math.PI/2-.04);
  look.x=e.clientX;look.y=e.clientY;orient();
 });
 canvas.addEventListener('pointerup',e=>{
  if(look?.id!==e.pointerId)return;
  const gathered=gather?.stop();
  const tap=!gathered&&!look.drag&&Math.hypot(e.clientX-look.ox,e.clientY-look.oy)<6;look=null;
  if(tap){
   const r=canvas.getBoundingClientRect();
   interact((e.clientX-r.left)*2/r.width-1,1-(e.clientY-r.top)*2/r.height);
  }
 });
 for(const n of ['pointercancel','lostpointercapture'])canvas.addEventListener(n,e=>{if(look?.id===e.pointerId){look=null;gather?.stop();}});
 window.addEventListener('keydown',e=>{
  if(!saved||blocked()||!keyNames.has(e.code)||e.ctrlKey||e.metaKey||e.altKey)return;
  e.preventDefault();
  if(e.code==='Escape'){if(!e.repeat)stop();return;}
  if(e.code==='KeyE'){if(!e.repeat){interact();gatherAim();}return;}
  keys.add(e.code);
 });
 window.addEventListener('keyup',e=>{keys.delete(e.code);if(e.code==='KeyE')gather?.stop();});
 window.addEventListener('blur',reset);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
 // Manter o botão, a tecla E ou o A pressionado repete a coleta do que está na mira.
 function gatherAim(){if(saved&&!blocked()&&tool()==='hand')gather?.start(()=>saved&&!extra()?point():null);}
 let usedHold=false;
 use.addEventListener('pointerdown',e=>{if(e.button)return;usedHold=false;try{use.setPointerCapture(e.pointerId);}catch{}gatherAim();});
 for(const n of ['pointerup','pointercancel'])use.addEventListener(n,()=>{usedHold=!!gather?.stop();});
 use.addEventListener('contextmenu',e=>{if(tool()==='hand')e.preventDefault();});
 el('Exit').onclick=stop;run.onclick=()=>setRun(!sprint);use.onclick=()=>{if(usedHold)usedHold=false;else interact();};
 function resumeAt(x,z,heading){
  if(!saved)return;
  reset();setRun(false);phase=bob=0;yaw=heading;pitch=-.36;
  feet=floorAt(x,z,0);camera.position.set(x,feet+VISIT_EYE_Y,z);orient();refresh();
 }
 // O jogador cabe neste ponto? E para onde está olhando.
 const clear=(x,z)=>free(getCore(),x,z,blocks),facing=()=>({x:-Math.sin(yaw),z:-Math.cos(yaw)});
 return {clear,facing,gatherAim,resumeAt,start,stop,update,snapshot,refresh,interact,drive,point,get active(){return saved!==null;}};
}
