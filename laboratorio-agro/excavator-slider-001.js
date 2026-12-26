// Two spring-centered travel levers. Each owns only its pointer, so neither
// lever can steal a touch from the other lever or from either arm joystick.
export function trackSliderValue(y,top,height,dead=.10){
 if(!Number.isFinite(y)||!Number.isFinite(top)||!(height>0))return 0;
 const p=Math.max(-1,Math.min(1,(top+height/2-y)/(height*.39)));
 return Math.sign(p)*Math.max(0,(Math.abs(p)-dead)/(1-dead));
}
export function bindTrackSlider(base,{win=window,doc=document}={}){
 let pointer=null;
 const state={value:0,held:false};
 function apply(value){
  state.value=value;state.held=pointer!==null;
  base.style.setProperty('--lever-position',(50-value*39).toFixed(2)+'%');
  base.style.setProperty('--lever-fill',(Math.abs(value)*39).toFixed(2)+'%');
  base.classList.toggle('forward',value>0);base.classList.toggle('reverse',value<0);
  base.setAttribute('aria-valuenow',String(Math.round(value*100)));
 }
 function sample(e){const r=base.getBoundingClientRect();apply(trackSliderValue(e.clientY,r.top,r.height));}
 function reset(){
  const old=pointer;pointer=null;apply(0);
  if(old!==null)try{if(base.hasPointerCapture(old))base.releasePointerCapture(old);}catch{}
 }
 function end(e){if(e.pointerId===pointer)reset();}
 base.addEventListener('pointerdown',e=>{
  if(pointer!==null||e.button!==0)return;
  e.preventDefault();pointer=e.pointerId;
  try{base.setPointerCapture(pointer);}catch{}sample(e);
 });
 base.addEventListener('pointermove',e=>{if(e.pointerId===pointer)sample(e);});
 for(const type of ['pointerup','pointercancel']){base.addEventListener(type,end);win.addEventListener(type,end);}
 base.addEventListener('lostpointercapture',end);win.addEventListener('blur',reset);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)reset();});
 apply(0);return {state,reset};
}
