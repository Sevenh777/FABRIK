// Touch navigation following the FABRIK 3D city-builder gestures:
// one finger pans; two fingers pinch/twist or slide vertically to pitch.
const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
export function touchPair(a,b){
 return {a:{...a},b:{...b},x:(a.x+b.x)/2,y:(a.y+b.y)/2,distance:Math.hypot(b.x-a.x,b.y-a.y),angle:Math.atan2(b.y-a.y,b.x-a.x)};
}
export function gestureKind(start,end){
 if(!start||!end||start.distance<16||end.distance<16)return null;
 const ax=end.a.x-start.a.x,ay=end.a.y-start.a.y,bx=end.b.x-start.b.x,by=end.b.y-start.b.y;
 const dx=(ax+bx)/2,dy=(ay+by)/2;
 const angle=Math.abs(angleDelta(start.angle,end.angle)),scale=Math.abs(Math.log(end.distance/start.distance));
 const first=Math.hypot(ax,ay),second=Math.hypot(bx,by);
 const parallel=ay*by>0&&Math.min(Math.abs(ay),Math.abs(by))>=3&&Math.abs(dy)>=7&&Math.abs(dy)>Math.abs(dx)*1.15&&Math.abs(ay-by)<=Math.max(12,Math.abs(dy)*.85)&&Math.abs(ax-bx)<=Math.max(12,Math.abs(dy)*.85);
 if(parallel)return 'tilt';
 if(Math.min(first,second)<3&&Math.max(first,second)<26)return null;
 const relative=Math.hypot(ax-bx,ay-by);
 if(relative>=6&&(angle>=.035||scale>=.045))return 'navigate';
 return null;
}
export function gestureDelta(before,after,kind){
 if(!before||!after||before.distance<16||after.distance<16)return null;
 return kind==='tilt'?{phi:(after.y-before.y)*.005,theta:0,zoom:1}:
  {phi:0,theta:angleDelta(before.angle,after.angle),zoom:before.distance/after.distance};
}
export function bindMapTouch(canvas,{active,pan,transform,tap,schedule=cb=>requestAnimationFrame(cb),cancel=id=>cancelAnimationFrame(id)}){
 const pointers=new Map();let g=null,frame=null,multi=false,moved=false;
 const point=e=>({x:e.clientX,y:e.clientY});
 const pair=()=>pointers.size===2?touchPair(...pointers.values()):null;
 const stop=e=>{e.preventDefault();e.stopImmediatePropagation();};
 function cancelFrame(){if(frame!==null){cancel(frame);frame=null;}}
 function rebase(){cancelFrame();const p=pair();g=p?{start:p,last:p,reference:p,kind:null}:null;}
 function flush(){
  cancelFrame();const end=pair();if(!active()||!g||!end)return;
  if(!g.kind){
   g.kind=gestureKind(g.start,end);if(!g.kind)return;
   transform(g.start,end,g.kind);g.last=end;g.reference=end;return;
  }
  const next=gestureKind(g.reference,end);
  if(g.kind==='navigate'&&next==='tilt'){g.kind='tilt';g.last=end;g.reference=end;return;}
  if(g.kind==='tilt'&&next==='navigate'){
   const angle=Math.abs(angleDelta(g.reference.angle,end.angle)),scale=Math.abs(Math.log(end.distance/g.reference.distance));
   if(angle>.19||scale>.20){g.kind='navigate';g.last=end;g.reference=end;return;}
  }
  transform(g.last,end,g.kind);g.last=end;
  if(Math.hypot(end.x-g.reference.x,end.y-g.reference.y)>32||Math.abs(angleDelta(g.reference.angle,end.angle))>.23||Math.abs(Math.log(end.distance/g.reference.distance))>.25)g.reference=end;
 }
 function reset(){
  cancelFrame();g=null;multi=moved=false;
  const ids=[...pointers.keys()];pointers.clear();
  for(const id of ids)if(canvas.hasPointerCapture(id))canvas.releasePointerCapture(id);
 }
 const listen=(name,fn)=>canvas.addEventListener(name,fn,{capture:true,passive:false});
 listen('pointerdown',e=>{
  if(e.pointerType!=='touch'||!active())return;
  stop(e);if(!pointers.size){multi=moved=false;}
  const p=point(e);pointers.set(e.pointerId,{...p,start:p});
  canvas.setPointerCapture(e.pointerId);
  if(pointers.size>1){multi=moved=true;rebase();}
 });
 listen('pointermove',e=>{
  const p=pointers.get(e.pointerId);if(!p)return;
  stop(e);if(!active()){reset();return;}
  const next=point(e);
  if(pointers.size===1){
   if(!moved&&Math.hypot(next.x-p.start.x,next.y-p.start.y)>7){moved=true;pan(p.start,next);}
   else if(moved)pan(p,next);
  }
  Object.assign(p,next);
  if(pointers.size===2&&frame===null)frame=schedule(()=>{frame=null;flush();});
 });
 function finish(e,ok){
  const p=pointers.get(e.pointerId);if(!p)return;
  stop(e);
  if(ok&&pointers.size===2){Object.assign(p,point(e));flush();}
  const clicked=ok&&active()&&!moved&&!multi&&pointers.size===1&&Math.hypot(e.clientX-p.start.x,e.clientY-p.start.y)<=7;
  pointers.delete(e.pointerId);
  if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);
  rebase();
  if(!pointers.size){multi=moved=false;if(clicked)tap(e);}
  else{multi=moved=true;for(const p of pointers.values())p.start={x:p.x,y:p.y};}
 }
 listen('pointerup',e=>finish(e,true));listen('pointercancel',e=>finish(e,false));
 listen('lostpointercapture',e=>{if(pointers.has(e.pointerId))finish(e,false);});
 return {reset,flush};
}
