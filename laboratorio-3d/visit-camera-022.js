// Free camera, read-only. No player, walking physics or simulation changes.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
export function visitMotion(yaw,x,z){const l=Math.max(1,Math.hypot(x,z));x/=l;z/=l;return {x:Math.cos(yaw)*x-Math.sin(yaw)*z,z:-Math.sin(yaw)*x-Math.cos(yaw)*z};}
export function visitStick(dx,dy,r){const d=Math.hypot(dx,dy),k=d>r?r/d:1;return {x:dx*k/r,z:-dy*k/r,px:dx*k,py:dy*k};}
export function createVisitCamera({camera,orbit,canvas,getCore,onEnter,onExit}){
 const ui=document.querySelector('#visitUI'),stick=document.querySelector('#visitStick'),knob=document.querySelector('#visitKnob');
 let saved=null,yaw=0,pitch=0,moveX=0,moveZ=0,look=null,stickId=null;
 const keys=new Set(),vertical=new Map(),keyNames=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','KeyQ','KeyE','ShiftLeft','ShiftRight','Escape']);
 function orient(){camera.rotation.set(pitch,yaw,0,'YXZ');camera.updateMatrixWorld();}
 function snapshot(){return saved?{position:[...saved.position],target:[...saved.target]}:{position:camera.position.toArray(),target:orbit.target.toArray()};}
 function reset(){keys.clear();vertical.clear();look=null;stickId=null;moveX=moveZ=0;knob.style.transform='translate(-50%,-50%)';}
 function start(){
  if(saved)return;onEnter();
  const core=getCore(),p=orbit.target,old=camera.position;
  saved={position:old.toArray(),target:p.toArray(),fov:camera.fov,near:camera.near};
  let best=null,bestDist=Infinity;
  for(let i=0;i<core.grid.length;i++){if(core.grid[i]||core.land[i]!=null)continue;const q=core.coords(i),d=(q.x-p.x)**2+(q.z-p.z)**2;if(d<bestDist){best=q;bestDist=d;}}
  const x=best?.x??clamp(p.x,0,core.W-1),z=best?.z??clamp(p.z,0,core.H-1),dx=p.x-x,dz=p.z-z;
  yaw=Math.hypot(dx,dz)>.15?Math.atan2(-dx,-dz):Math.atan2(old.x-p.x,old.z-p.z);
  pitch=-.05;camera.position.set(x,.92,z);camera.fov=70;camera.near=.035;camera.updateProjectionMatrix();orient();
  reset();document.body.classList.add('visitMode');ui.hidden=false;
 }
 function stop(){
  if(!saved)return;const s=saved;saved=null;reset();
  camera.position.fromArray(s.position);orbit.target.fromArray(s.target);camera.fov=s.fov;camera.near=s.near;camera.updateProjectionMatrix();orbit.update();
  document.body.classList.remove('visitMode');ui.hidden=true;onExit();
 }
 function update(dt){
  if(!saved)return;const has=k=>keys.has(k),x=moveX+Number(has('KeyD')||has('ArrowRight'))-Number(has('KeyA')||has('ArrowLeft')),z=moveZ+Number(has('KeyW')||has('ArrowUp'))-Number(has('KeyS')||has('ArrowDown'));
  const v=visitMotion(yaw,x,z),speed=(has('ShiftLeft')||has('ShiftRight'))?5.4:2.6,c=getCore();
  camera.position.x=clamp(camera.position.x+v.x*speed*dt,-.35,c.W-.65);camera.position.z=clamp(camera.position.z+v.z*speed*dt,-.35,c.H-.65);
  const rise=Number(has('KeyE'))-Number(has('KeyQ'))+[...vertical.values()].reduce((a,b)=>a+b,0);
  camera.position.y=clamp(camera.position.y+clamp(rise,-1,1)*1.7*dt,.28,12);
 }
 function steer(e){const r=stick.getBoundingClientRect(),v=visitStick(e.clientX-r.left-r.width/2,e.clientY-r.top-r.height/2,r.width*.32);moveX=v.x;moveZ=v.z;knob.style.transform='translate(calc(-50% + '+v.px+'px),calc(-50% + '+v.py+'px))';}
 stick.addEventListener('pointerdown',e=>{if(!saved||stickId!==null)return;stickId=e.pointerId;stick.setPointerCapture(e.pointerId);steer(e);e.preventDefault();});
 stick.addEventListener('pointermove',e=>{if(e.pointerId===stickId)steer(e);});
 function releaseStick(e){if(e.pointerId!==stickId)return;stickId=null;moveX=moveZ=0;knob.style.transform='translate(-50%,-50%)';}
 for(const n of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(n,releaseStick);
 for(const b of ui.querySelectorAll('[data-rise]')){
  b.addEventListener('pointerdown',e=>{if(!saved)return;b.setPointerCapture(e.pointerId);vertical.set(e.pointerId,Number(b.dataset.rise));e.preventDefault();});
  for(const n of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(n,e=>vertical.delete(e.pointerId));
 }
 canvas.addEventListener('pointerdown',e=>{if(!saved||look||e.button!==0)return;look={id:e.pointerId,x:e.clientX,y:e.clientY};try{canvas.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();});
 canvas.addEventListener('pointermove',e=>{if(!saved||look?.id!==e.pointerId)return;const gain=e.pointerType==='mouse'?.004:.006;yaw-=(e.clientX-look.x)*gain;pitch=clamp(pitch-(e.clientY-look.y)*gain,-Math.PI/2+.04,Math.PI/2-.04);look.x=e.clientX;look.y=e.clientY;orient();});
 for(const n of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(n,e=>{if(look?.id===e.pointerId)look=null;});
 window.addEventListener('keydown',e=>{if(!saved||!keyNames.has(e.code))return;e.preventDefault();if(e.code==='Escape'){stop();return;}keys.add(e.code);});
 window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',reset);document.addEventListener('visibilitychange',()=>{if(document.hidden)reset();});
 ui.querySelector('#visitExit').onclick=stop;
 return {start,stop,update,snapshot,get active(){return saved!==null;}};
}
