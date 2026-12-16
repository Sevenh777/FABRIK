const clamp=x=>Math.max(-1,Math.min(1,x));
const driveKeys=['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowLeft','ArrowRight','ArrowDown','Space'];

// Steering and pedals capture different pointers. Losing one touch must
// release only that control, even when the finger leaves the screen.
export function createDriveInput({get,active,available,blocked,mount,park,refuel,toggle}){
 const keys=new Set(),touch={},pointers=new Map();
 let padX=0,padY=0,padAge=0;
 const knob=get('bikeKnob');
 function clear(){
  keys.clear();pointers.clear();padX=padY=padAge=0;
  for(const k of ['turn','gas','brake'])touch[k]=0;
  knob.style.transform='translateX(0)';
  for(const id of ['bikeGas','bikeBrake'])get(id).classList.remove('held');
 }
 for(const [key,id] of [['turn','bikeSteer'],['gas','bikeGas'],['brake','bikeBrake']]){
  const el=get(id);
  function steer(e){
   const box=el.getBoundingClientRect();
   touch.turn=clamp((e.clientX-box.left-box.width/2)/(box.width*.36));
   if(Math.abs(touch.turn)<.08)touch.turn=0;
   knob.style.transform='translateX('+touch.turn*box.width*.33+'px)';
  }
  el.addEventListener('pointerdown',e=>{
   if(!active()||blocked()||pointers.has(key))return;
   e.preventDefault();pointers.set(key,e.pointerId);el.setPointerCapture(e.pointerId);
   if(key==='turn')steer(e);else{touch[key]=1;el.classList.add('held');}
  });
  if(key==='turn')el.addEventListener('pointermove',e=>{if(e.pointerId===pointers.get(key))steer(e);});
  for(const name of ['pointercancel','pointerup','lostpointercapture'])el.addEventListener(name,e=>{
   if(e.pointerId!==pointers.get(key))return;
   pointers.delete(key);touch[key]=0;el.classList.remove('held');
   if(key==='turn')knob.style.transform='translateX(0)';
  });
 }
 window.addEventListener('keydown',e=>{
  if(blocked()||e.ctrlKey||e.metaKey||e.altKey)return;
  const riding=active();
  if(!riding&&!available())return;
  if(e.code==='KeyF'||riding&&e.code==='Escape'){
   if(!e.repeat)(riding?park:mount)();
  }else if(e.code==='KeyG'){if(!e.repeat)refuel();}
  else if(riding&&e.code==='KeyC'){if(!e.repeat)toggle();}
  else if(riding&&driveKeys.includes(e.code))keys.add(e.code);
  else return;
  e.preventDefault();
 });
 window.addEventListener('keyup',e=>keys.delete(e.code));
 window.addEventListener('blur',clear);
 document.addEventListener('visibilitychange',()=>{if(document.hidden)clear();});
 clear();
 return {clear,
  pad(x,y,wheel){padX=x;padY=wheel||y;padAge=.09;},
  sample(dt){
   if((padAge-=dt)<=0)padX=padY=0;
   const down=(a,b)=>Number(keys.has(a)||keys.has(b));
   return {
    gas:Math.max(touch.gas,-padY,down('KeyW','ArrowUp')),
    brake:Math.max(touch.brake,padY,down('KeyS','ArrowDown'),Number(keys.has('Space'))),
    stop:keys.has('Space'),
    turn:clamp(touch.turn+padX+down('KeyD','ArrowRight')-down('KeyA','ArrowLeft'))
   };
  }
 };
}

// Optional user-initiated Web Audio. Two harmonics through a low-pass filter
// keep the engine quiet. No external samples or autoplay on load.
export function engineSound(button){
 const Audio=window.AudioContext||window.webkitAudioContext;
 button.hidden=!Audio;
 let context,gain,filter,motor,enabled=false;
 function silence(){if(gain)gain.gain.setTargetAtTime(0,context.currentTime,.035);}
 button.onclick=()=>{
  try{
   if(!context){
    context=new Audio();gain=context.createGain();gain.gain.value=0;
    filter=context.createBiquadFilter();filter.type='lowpass';filter.Q.value=.65;
    motor=['sawtooth','triangle'].map(type=>{
     const o=context.createOscillator();o.type=type;o.connect(filter);o.start();return o;
    });
    filter.connect(gain);gain.connect(context.destination);
   }
   enabled=!enabled;
   if(enabled)context.resume().catch(()=>{enabled=false;button.hidden=true;});else silence();
   button.lastChild.textContent=enabled?'Ligado':'Som';
   button.setAttribute('aria-pressed',String(enabled));
  }catch{button.hidden=true;enabled=false;silence();}
 };
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence();});
 window.addEventListener('blur',silence);
 return v=>{
  if(!enabled)return;
  if(!v||!v.fuel||document.hidden||!document.hasFocus()){silence();return;}
  const t=context.currentTime,rpm=37+Math.abs(v.speed)*5.6+v.throttle*14;
  motor[0].frequency.setTargetAtTime(rpm,t,.075);
  motor[1].frequency.setTargetAtTime(rpm*2.016,t,.09);
  filter.frequency.setTargetAtTime(rpm*3.8,t,.09);
  gain.gain.setTargetAtTime(.036+v.throttle*.029,t,.055);
 };
}
