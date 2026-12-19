// FABRIK 3D: voo manual e câmera embarcada. Posição em voo não é gravada no save.
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
const ceiling=28,launch=12,landingRadius=2.4,clearance=.02;
const flatSurface=()=>0;
const stickPreference='fabrik.lab3d.experimental.agriculture.dr01.invert-sticks.v1';
const floorAt=(s)=>(Math.abs(s.x-s.homeX)<=1&&Math.abs(s.z-s.homeZ)<=1
 ?Math.max(s.berth,s.surfaceY(s.x,s.z)):s.surfaceY(s.x,s.z));
export function startDroneFlight(x,z,yaw,width,height,{surfaceY=flatSurface,berth=.18}={}){
 return {homeX:x,homeZ:z,x,y:berth,z,yaw,pitch:-.26,width,height,phase:'launch',surfaceY,berth};
}
export const homeRange=s=>Math.hypot(s.x-s.homeX,s.z-s.homeZ);
export function requestDroneLanding(s){
 if(s?.phase!=='manual'||homeRange(s)>landingRadius)return false;
 s.phase='land';return true;
}
export function stepDroneFlight(s,dt,u={}){
 dt=clamp(dt,0,.1);
 if(s.phase==='launch'){s.y=Math.min(launch,s.y+6*dt);if(s.y===launch)s.phase='manual';return;}
 if(s.phase==='land'){
  const d=homeRange(s);
  if(d>.01){
   const f=Math.min(1,3*dt/d);s.x+=(s.homeX-s.x)*f;s.z+=(s.homeZ-s.z)*f;
   s.y=Math.max(s.y,floorAt(s)+clearance);return;
  }
  s.x=s.homeX;s.z=s.homeZ;s.y=Math.max(s.berth,s.y-6*dt);if(s.y===s.berth)s.phase='parked';return;
 }
 if(s.phase!=='manual')return;
 s.yaw+=clamp(u.yaw||0,-1,1)*dt*1.65;
 const right=u.right||0,forward=u.forward||0,scale=9*dt/Math.max(1,Math.hypot(right,forward));
 const a=Math.sin(s.yaw),b=Math.cos(s.yaw);
 s.x=clamp(s.x+(right*b-forward*a)*scale,.5,s.width-1.5);
 s.z=clamp(s.z-(right*a+forward*b)*scale,.5,s.height-1.5);
 s.y=clamp(s.y+clamp(u.lift||0,-1,1)*6*dt,floorAt(s)+clearance,ceiling);
}
export function createDroneFlight({hud,camera,orbit,canvas,onClose,onFrame}){
 const look=hud.querySelector('[data-look]'),status=hud.querySelector('[data-flight-status]'),
 land=hud.querySelector('[data-land]'),quit=hud.querySelector('[data-quit]'),invert=hud.querySelector('[data-invert]');
 let state=null,before=null,visual=null,drag=null;
 const attitude=bindStick(hud.querySelector('[data-stick=attitude]'));
 const movement=bindStick(hud.querySelector('[data-stick=movement]'));
 const keys=new Set(),tracked=new Set(['KeyW','KeyA','KeyS','KeyD','KeyQ','KeyE','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','Space','ShiftLeft','ShiftRight','KeyL','Escape']);
 const input={right:0,forward:0,lift:0,yaw:0};
 const down=(...names)=>Number(names.some(k=>keys.has(k)));
 let textTime=0,inverted=false;
 try{inverted=globalThis.localStorage?.getItem(stickPreference)==='true';}catch{}
 function syncStickLayout(){
  hud.toggleAttribute('data-inverted',inverted);
  invert.setAttribute('aria-pressed',String(inverted));
 }
 syncStickLayout();
 invert.onclick=()=>{
  releaseInputs();
  inverted=!inverted;syncStickLayout();
  try{globalThis.localStorage?.setItem(stickPreference,String(inverted));}catch{}
 };
 function releaseInputs(){
  keys.clear();attitude.reset();movement.reset();
  const id=drag?.id;drag=null;
  if(id!=null&&look.hasPointerCapture(id))look.releasePointerCapture(id);
 }
 function restore(){
  if(!state)return;
  if(visual?.parent)visual.visible=true;
  visual=null;state=null;hud.hidden=true;document.body.classList.remove('dr-flight');releaseInputs();
  camera.position.copy(before.position);camera.quaternion.copy(before.quaternion);orbit.target.copy(before.target);
  orbit.enabled=before.enabled;orbit.update();camera.updateMatrixWorld();
  before=null;onFrame();onClose();
 }
 function attempt(){if(!requestDroneLanding(state)&&state){textTime=.7;status.textContent='Volte a até 2,4 células da estação para pousar.';}}
 // Each stick owns one pointer, so either thumb can release without stopping the other.
 function bindStick(element){
  const token=element.querySelector('span');
  const pad={id:null,x:0,y:0,reset(){
   const id=pad.id;
   pad.id=null;pad.x=pad.y=0;token.style.transform='';
   if(id!==null&&element.hasPointerCapture(id))element.releasePointerCapture(id);
  }};
  function update(e){
   const box=element.getBoundingClientRect(),r=box.width*.36;
   if(!(r>0))return;
   const x=(e.clientX-box.left-box.width*.5)/r,y=(e.clientY-box.top-box.height*.5)/r;
   const length=Math.hypot(x,y),visualScale=1/Math.max(1,length);
   const scale=length>.10?Math.min(1,(length-.10)/.90)/length:0;
   pad.x=x*scale;pad.y=-y*scale;
   token.style.transform='translate('+x*visualScale*r+'px,'+y*visualScale*r+'px)';
  }
  element.addEventListener('pointerdown',e=>{
   if(!state||pad.id!==null||e.button!==0)return;
   pad.id=e.pointerId;element.setPointerCapture(pad.id);update(e);e.preventDefault();
  });
  element.addEventListener('pointermove',e=>{if(e.pointerId===pad.id)update(e);});
  for(const name of ['pointerup','pointercancel','lostpointercapture'])
   element.addEventListener(name,e=>{if(e.pointerId===pad.id)pad.reset();});
  return pad;
 }
 look.addEventListener('pointerdown',e=>{
  if(!state||drag||e.button!==0)return;
  drag={id:e.pointerId,y:e.clientY};look.setPointerCapture(e.pointerId);
 });
 look.addEventListener('pointermove',e=>{
  if(!state||drag?.id!==e.pointerId)return;
  state.pitch=clamp(state.pitch-(e.clientY-drag.y)*.005,-1.2,.55);
  drag.y=e.clientY;
 });
 for(const name of ['pointerup','pointercancel','lostpointercapture'])
  look.addEventListener(name,e=>{if(e.pointerId===drag?.id)drag=null;});
 window.addEventListener('blur',releaseInputs);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseInputs();});
 window.addEventListener('keydown',e=>{
  if(!state||!tracked.has(e.code))return;
  e.preventDefault();e.stopImmediatePropagation();
  if(e.code==='Escape'){restore();return;}
  if(e.code==='KeyL'&&!e.repeat){attempt();return;}
  keys.add(e.code);
 },true);
 window.addEventListener('keyup',e=>keys.delete(e.code));
 land.onclick=attempt;quit.onclick=restore;
 function start(config){
  if(state)return false;
  before={position:camera.position.clone(),quaternion:camera.quaternion.clone(),target:orbit.target.clone(),enabled:orbit.enabled};
  orbit.enabled=false;visual=config.visual;if(visual)visual.visible=false;
  state=startDroneFlight(config.x,config.z,config.yaw,config.width,config.height,config);
  document.body.classList.add('dr-flight');hud.hidden=false;textTime=0;renderCamera();return true;
 }
 function renderCamera(){
  camera.position.set(state.x,state.y+.50,state.z);
  camera.rotation.set(state.pitch,state.yaw,0,'YXZ');camera.updateMatrixWorld();
  onFrame();
 }
 function update(dt){
  if(!state)return;
  input.right=movement.x+down('KeyD')-down('KeyA');
  input.forward=movement.y+down('KeyW','ArrowUp')-down('KeyS','ArrowDown');
  input.yaw=-attitude.x+down('KeyQ','ArrowLeft')-down('KeyE','ArrowRight');
  input.lift=attitude.y+down('Space')-down('ShiftLeft','ShiftRight');
  stepDroneFlight(state,dt,input);
  if(state.phase==='parked'){restore();return;}
  renderCamera();textTime-=dt;
  if(textTime>0)return;
  const distance=homeRange(state);
  const dx=state.homeX-state.x,dz=state.homeZ-state.z;
  const angle=Math.atan2(-dx,-dz)-state.yaw,arrow=['à frente','à esquerda','atrás','à direita'][((Math.round(angle/(Math.PI/2))%4)+4)%4];
  status.textContent=state.phase==='launch'?'Decolando…':state.phase==='land'?'Pousando…':
   'Altura '+Math.max(0,state.y-floorAt(state)).toFixed(1).replace('.',',')+' · Base '+distance.toFixed(1)+(distance>2.4?' · '+arrow:' · Pouso disponível');
  land.disabled=state.phase!=='manual';
  textTime=.12;
 }
 return {start,update,stop:restore,get active(){return !!state;},cameraSnapshot:()=>before?{position:before.position.toArray(),target:before.target.toArray()}:null};
}
