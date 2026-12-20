// Screen-space stick: right is +x, toward the top is forward. One circular
// limit keeps diagonal walking at the same maximum speed as straight ahead.
export function walkStickAxes(dx,dy,r,dead=.11){
 if(!Number.isFinite(dx)||!Number.isFinite(dy)||!Number.isFinite(r)||r<=0)return {x:0,forward:0,sx:0,sy:0};
 const distance=Math.hypot(dx,dy),length=Math.min(distance,r);
 if(!distance)return {x:0,forward:0,sx:0,sy:0};
 const x=dx/distance,y=dy/distance,m=Math.max(0,(length/r-dead)/(1-dead));
 return {x:x*m,forward:-y*m,sx:x*length,sy:y*length};
}
export function walkKeyAxes(keys){
 const x=Number(keys.has('right'))-Number(keys.has('left')),forward=Number(keys.has('up'))-Number(keys.has('down'));
 const d=Math.max(1,Math.hypot(x,forward));return {x:x/d,forward:forward/d};
}

export function bindWalkStick(base,knob,{win=window,doc=document}={}){
 let id=null;
 const state={x:0,forward:0,held:false};
 function apply(x,forward,sx=0,sy=0){
  state.x=x;state.forward=forward;state.held=id!==null;
  knob.style.setProperty('--stick-x',sx.toFixed(2)+'px');knob.style.setProperty('--stick-y',sy.toFixed(2)+'px');
  base.classList.toggle('is-held',state.held);
 }
 function sample(e){
  const r=base.getBoundingClientRect(),size=Math.min(r.width,r.height);
  const v=walkStickAxes(e.clientX-r.left-r.width*.5,e.clientY-r.top-r.height*.5,size*.32);
  apply(v.x,v.forward,v.sx,v.sy);
 }
 function reset(){
  const old=id;id=null;apply(0,0);
  if(old!==null)try{if(base.hasPointerCapture(old))base.releasePointerCapture(old);}catch{}
 }
 function end(e){if(e.pointerId===id)reset();}
 base.addEventListener('pointerdown',e=>{
  if(id!==null||e.button!==0)return;
  e.preventDefault();id=e.pointerId;try{base.setPointerCapture(id);}catch{}sample(e);
 });
 base.addEventListener('pointermove',e=>{if(e.pointerId===id)sample(e);});
 for(const type of ['pointerup','pointercancel']){base.addEventListener(type,end);win.addEventListener(type,end);}
 base.addEventListener('lostpointercapture',end);win.addEventListener('blur',reset);
 doc.addEventListener('visibilitychange',()=>{if(doc.hidden)reset();});
 apply(0,0);return {state,reset};
}
