const lock=(x,min,max)=>Math.max(min,Math.min(max,x));
export const WHEEL_TRAVEL=2.18;
const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
function eased(value,dead,exponent=1){
 const a=lock((Math.abs(value)-dead)/(1-dead),0,1);
 return Math.sign(value)*Math.pow(a,exponent)||0;
}
export function pedalAt(y,top,bottom){
 const span=bottom-top;
 if(!Number.isFinite(span)||span<=0||!Number.isFinite(y))return 0;
 return eased(lock((top+span*.5-y)/(span*.5),-1,1),.07,1.27);
}
export function forwardPedalAt(y,top,bottom){
 const span=bottom-top;
 if(!Number.isFinite(span)||span<=0||!Number.isFinite(y))return 0;
 return eased(lock((bottom-y)/span,0,1),.04,1.18);
}
// Hold the brake at the end of the slider after coming to a stop to engage reverse.
// No gear change while sliding, airborne, or pressing the accelerator.
export function createPedalTransmission(){
 let stopped=0,reverse=false;
 const result={throttle:0,brake:0,reverse:false};
 const reset=()=>{stopped=0;reverse=false;};
 return {reset, sample(dt,{gas,brake,speed,grounded,handbrake}){
  if(brake<.83||gas>.04||handbrake)reset();
  else if(!reverse){
   stopped=grounded&&Math.abs(speed)<.23?stopped+Math.min(dt,.10):0;
   reverse=stopped>=.24;
  }
  result.throttle=reverse?-(.25+.75*lock((brake-.83)/.17,0,1)):gas;
  result.brake=reverse?0:brake;
  result.reverse=reverse;
  return result;
 }};
}
export function makeWheelCursor(x,y,{left,top,width,height}){
 const cx=left+width*.5,cy=top+height*.5,r=Math.max(1,Math.min(width,height)*.5);
 const p=(x,y)=>({angle:Math.atan2(y-cy,x-cx),r:Math.hypot(x-cx,y-cy)});
 let sample=p(x,y),lastX=x,theta=0;
 const radial=sample.r>r*.34;
 return {get angle(){return theta;},move(x,y){
  const next=p(x,y);
  if(radial){if(sample.r>=r*.22&&next.r>=r*.22)theta+=angleDelta(sample.angle,next.angle);}
  else theta+=(x-lastX)*WHEEL_TRAVEL/(r*.88);
  theta=lock(theta,-WHEEL_TRAVEL,WHEEL_TRAVEL);sample=next;lastX=x;
  return eased(theta/WHEEL_TRAVEL,.035);
 }};
}

// Each input owns only its own pointer, so the thumbs may act together.
// Cancelling or leaving the active scene cannot leave a command pressed.
export function bindVehicleTouch({wheel,pedal,track,readout,brake=null,brakeTrack=null,brakeReadout=null,win=window,doc=document}){
 let wheelId=null,pedalId=null,brakeId=null,cursor=null,steering=0,throttle=0,brakeAmount=0,split=false,reverseEngaged=false;
 const state={steering:0,throttle:0,steeringHeld:false,throttleHeld:false,brake:0};
 function draw(){
  state.steering=steering;state.throttle=throttle;state.steeringHeld=wheelId!==null;state.throttleHeld=pedalId!==null;
  wheel.style.setProperty('--turn',((cursor?.angle??0)*180/Math.PI).toFixed(2)+'deg');
  wheel.classList.toggle('held',state.steeringHeld);
  pedal.style.setProperty('--position',((1-throttle)*(split?100:50)).toFixed(2)+'%');
  pedal.style.setProperty('--fwd',Math.max(0,throttle*(split?100:50)).toFixed(2)+'%');
  pedal.style.setProperty('--rev',Math.max(0,-throttle*(split?100:50)).toFixed(2)+'%');
  pedal.classList.toggle('held',state.throttleHeld);
  const percent=Math.round(Math.abs(throttle)*100),side=Math.round(steering*100);
  wheel.setAttribute('aria-valuenow',String(side));
  wheel.setAttribute('aria-valuetext',side===0?'Centralizado':Math.abs(side)+'% '+(side>0?'à direita':'à esquerda'));
  pedal.setAttribute('aria-valuenow',String(Math.round(throttle*100)));
  const text=percent===0?'Neutro':(split?'':throttle>0?'Frente ':'Ré ')+percent+'%';
  if(readout.textContent!==text)readout.textContent=text;
  pedal.setAttribute('aria-valuetext',text);
  state.brake=brakeAmount;
  if(brake){
   const val=Math.round(brakeAmount*100),label=reverseEngaged?'Ré':val?val+'%':'0%';
   brake.style.setProperty('--position',(100-val)+'%');
   brake.style.setProperty('--fwd',val+'%');
   brake.classList.toggle('held',brakeId!==null);brake.classList.toggle('reverse-engaged',reverseEngaged);
   brake.setAttribute('aria-valuenow',String(val));
   brake.setAttribute('aria-valuetext',label);
   if(brakeReadout.textContent!==label)brakeReadout.textContent=label;
  }
 }
 const capture=(el,id)=>{try{el.setPointerCapture(id);}catch{}};
 const release=(el,id)=>{try{if(id!==null&&el.hasPointerCapture(id))el.releasePointerCapture(id);}catch{}};
 function reset(){
  const a=wheelId,b=pedalId,c=brakeId;
  wheelId=null;pedalId=null;brakeId=null;cursor=null;steering=0;throttle=0;brakeAmount=0;reverseEngaged=false;draw();
  release(wheel,a);release(pedal,b);if(brake)release(brake,c);
 }
 wheel.addEventListener('pointerdown',e=>{
  if(wheelId!==null||e.button!==0)return;
  e.preventDefault();wheelId=e.pointerId;cursor=makeWheelCursor(e.clientX,e.clientY,wheel.getBoundingClientRect());
  capture(wheel,wheelId);draw();
 });
 wheel.addEventListener('pointermove',e=>{
  if(e.pointerId!==wheelId||!cursor)return;
  steering=cursor.move(e.clientX,e.clientY);draw();
 });
 function onPedal(e){
  const r=track.getBoundingClientRect();throttle=(split?forwardPedalAt:pedalAt)(e.clientY,r.top,r.bottom);draw();
 }
 pedal.addEventListener('pointerdown',e=>{
  if(pedalId!==null||e.button!==0)return;
  e.preventDefault();pedalId=e.pointerId;capture(pedal,pedalId);onPedal(e);
 });
 pedal.addEventListener('pointermove',e=>{if(e.pointerId===pedalId)onPedal(e);});
 function onBrake(e){
  const r=brakeTrack.getBoundingClientRect();brakeAmount=forwardPedalAt(e.clientY,r.top,r.bottom);draw();
 }
 brake?.addEventListener('pointerdown',e=>{
  if(!split||brakeId!==null||e.button!==0)return;
  e.preventDefault();brakeId=e.pointerId;capture(brake,brakeId);onBrake(e);
 });
 brake?.addEventListener('pointermove',e=>{if(e.pointerId===brakeId)onBrake(e);});
 function end(e){
  if(e.pointerId===wheelId){wheelId=null;cursor=null;steering=0;draw();}
  if(e.pointerId===pedalId){pedalId=null;throttle=0;draw();}
  if(e.pointerId===brakeId){brakeId=null;brakeAmount=0;reverseEngaged=false;draw();}
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
  wheel.addEventListener(type,end);pedal.addEventListener(type,end);brake?.addEventListener(type,end);
 }
 // Window listeners also cover a browser that did not honor pointer capture.
 win.addEventListener('pointerup',end);win.addEventListener('pointercancel',end);
 win.addEventListener('blur',reset);doc.addEventListener('visibilitychange',()=>{if(doc.hidden)reset();});
  draw();return {state,reset,
  splitPedals(enabled){
   split=enabled;pedal.setAttribute('aria-label',split?'Acelerador':'Acelerador e ré');
   pedal.setAttribute('aria-valuemin',split?'0':'-100');if(brake)brake.hidden=!split;reset();
  },
  showReverse(active){if(reverseEngaged!==active){reverseEngaged=active;if(brake)brake.classList.toggle('reverse-engaged',active);draw();}}
 };
}
