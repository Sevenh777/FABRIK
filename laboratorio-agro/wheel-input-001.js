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
export function bindVehicleTouch({wheel,pedal,track,readout,win=window,doc=document}){
 let wheelId=null,pedalId=null,cursor=null,steering=0,throttle=0;
 const state={steering:0,throttle:0,steeringHeld:false,throttleHeld:false};
 function draw(){
  state.steering=steering;state.throttle=throttle;state.steeringHeld=wheelId!==null;state.throttleHeld=pedalId!==null;
  wheel.style.setProperty('--turn',((cursor?.angle??0)*180/Math.PI).toFixed(2)+'deg');
  wheel.classList.toggle('held',state.steeringHeld);
  pedal.style.setProperty('--position',((1-throttle)*50).toFixed(2)+'%');
  pedal.style.setProperty('--fwd',Math.max(0,throttle*50).toFixed(2)+'%');
  pedal.style.setProperty('--rev',Math.max(0,-throttle*50).toFixed(2)+'%');
  pedal.classList.toggle('held',state.throttleHeld);
  const percent=Math.round(Math.abs(throttle)*100),side=Math.round(steering*100);
  wheel.setAttribute('aria-valuenow',String(side));
  wheel.setAttribute('aria-valuetext',side===0?'Centralizado':Math.abs(side)+'% '+(side>0?'à direita':'à esquerda'));
  pedal.setAttribute('aria-valuenow',String(Math.round(throttle*100)));
  const text=percent===0?'Neutro':(throttle>0?'Frente ':'Ré ')+percent+'%';
  if(readout.textContent!==text)readout.textContent=text;
  pedal.setAttribute('aria-valuetext',text);
 }
 const capture=(el,id)=>{try{el.setPointerCapture(id);}catch{}};
 const release=(el,id)=>{try{if(id!==null&&el.hasPointerCapture(id))el.releasePointerCapture(id);}catch{}};
 function reset(){
  const a=wheelId,b=pedalId;
  wheelId=null;pedalId=null;cursor=null;steering=0;throttle=0;draw();
  release(wheel,a);release(pedal,b);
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
  const r=track.getBoundingClientRect();throttle=pedalAt(e.clientY,r.top,r.bottom);draw();
 }
 pedal.addEventListener('pointerdown',e=>{
  if(pedalId!==null||e.button!==0)return;
  e.preventDefault();pedalId=e.pointerId;capture(pedal,pedalId);onPedal(e);
 });
 pedal.addEventListener('pointermove',e=>{if(e.pointerId===pedalId)onPedal(e);});
 function end(e){
  if(e.pointerId===wheelId){wheelId=null;cursor=null;steering=0;draw();}
  if(e.pointerId===pedalId){pedalId=null;throttle=0;draw();}
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
  wheel.addEventListener(type,end);pedal.addEventListener(type,end);
 }
 // Window listeners also cover a browser that did not honor pointer capture.
 win.addEventListener('pointerup',end);win.addEventListener('pointercancel',end);
 win.addEventListener('blur',reset);doc.addEventListener('visibilitychange',()=>{if(doc.hidden)reset();});
 draw();return {state,reset};
}
