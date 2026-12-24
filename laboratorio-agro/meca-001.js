// SET7 M-01: agricultural walking machine, no tools or battery simulation.
// The gait is driven by actual accepted movement, with a planted support foot.
export const MECA=Object.freeze({name:'Meca SET7 M-01',brand:'SET7',width:1.77,nose:1.28,tail:1.07,height:4.78,hip:2.14,upper:1.07,lower:1.08,ankle:.28,stance:.56,step:.69});
const limit=(x,a,b)=>Math.max(a,Math.min(b,x));
const toward=(a,b,d)=>a+limit(b-a,-d,d);
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
export const mecaAt=(p,u,v)=>({x:p.x+u*Math.cos(p.yaw)+v*Math.sin(p.yaw),z:p.z-u*Math.sin(p.yaw)+v*Math.cos(p.yaw)});
const smooth=t=>t*t*(3-2*t);
function planted(p,side,height,z=0){const q=mecaAt(p,side*MECA.stance,z);return {...q,y:height(q.x,q.z),yaw:p.yaw};}
export function mecaFits(p,clear,height){
 if(!p||![p.x,p.z,p.yaw].every(Number.isFinite)||!Number.isFinite(height(p.x,p.z)))return false;
 // The shoulders are not wheels. Terrain below an overhanging part of
 // this machine cannot block it; feet sample their own actual surface.
 for(const u of [-1.64,-.83,0,.83,1.64])for(const v of [-1.01,0,1.2]){
   const q=mecaAt(p,u,v);if(!clear(q.x,q.z,u,v))return false;
 }
 return true;
}
// feet are world-space contact anchors, saved pose is just x/z/yaw. A
// suspended foot follows a curved step, at least one sole stays on ground.
export function createMecaDrive(initial,clear,height){
 const pose={x:initial.x,z:initial.z,yaw:initial.yaw,speed:0,turn:0};
 let feet=[],swing=0,phase=0,start=null,end=null,walking=false,blend=0,cycles=0,travel=0;
 function reset(){feet=[planted(pose,-1,height),planted(pose,1,height)];swing=0;phase=0;start=end=null;walking=false;blend=0;cycles=0;}
 reset();
 function begin(direction){
  start={...feet[swing]};const side=swing===0?-1:1;
  // Land ahead of the projected body position, or beside it for a turn.
  const turn=pose.turn,advance=direction*.90;
  const predicted={...pose,yaw:wrap(pose.yaw+turn*.30)};
  end=planted(predicted,side,height,advance);
  phase=0;walking=true;
 }
 function gait(dt,dist,dyaw){
  const demand=Math.abs(dist)+Math.abs(dyaw)*.65;
  if(demand>1e-5&&!start)begin(Math.sign(pose.speed));
  if(!start){blend=toward(blend,0,dt*4);return;}
  const moving=demand>1e-5;
  // Finish the current step smoothly if the controls are released.
  phase=limit(phase+Math.max(demand/MECA.step,moving?0:dt*2.6),0,1);
  const t=smooth(phase),lift=Math.sin(Math.PI*phase)*(.25+Math.min(.13,Math.abs(end.y-start.y)*.5));
  const f=feet[swing];f.x=start.x+(end.x-start.x)*t;f.z=start.z+(end.z-start.z)*t;
  f.y=Math.max(start.y+(end.y-start.y)*t,height(f.x,f.z))+lift;
  f.yaw=wrap(start.yaw+wrap(end.yaw-start.yaw)*t);
  blend=toward(blend,moving?1:0,dt*4);
  if(phase>=1){Object.assign(f,end);cycles++;swing=1-swing;start=end=null;phase=0;walking=false;
   if(moving)begin(Math.sign(pose.speed));
   else{
    // If the remaining foot is far from neutral, take one final step.
    const other=planted(pose,swing===0?-1:1,height);
    if(Math.hypot(other.x-feet[swing].x,other.z-feet[swing].z)>.25){start={...feet[swing]};end=other;walking=true;}
   }
  }
 }
 function update(dt,throttle,turn){
  const delta=limit(dt,0,.1);let left=delta,total=0;
  while(left>1e-8){const h=Math.min(left,1/60);left-=h;
   pose.speed=toward(pose.speed,limit(throttle,-1,1)*(throttle<0?1.05:1.78),h*(Math.abs(throttle)<.01?3.8:2.5));
   pose.turn=toward(pose.turn,limit(turn,-1,1)*.83,h*2.9);
   const ds=pose.speed*h,dyaw=pose.turn*h,mid=pose.yaw+dyaw*.5;
   const next={x:pose.x+ds*Math.sin(mid),z:pose.z+ds*Math.cos(mid),yaw:wrap(pose.yaw+dyaw)};
   if((Math.abs(ds)+Math.abs(dyaw)>1e-8)&&clear(next,pose)){Object.assign(pose,next);total+=ds;travel+=Math.abs(ds);gait(h,ds,dyaw);}
   else{if(Math.abs(ds)+Math.abs(dyaw)>1e-8){pose.speed=0;pose.turn=0;}gait(h,0,0);}
  }
  return total;
 }
 function frame(){
  const ground=(feet[0].y+feet[1].y)/2,stepAngle=(swing+phase)*Math.PI;
  const support=feet[1-swing].y;const base=walking?support*.63+ground*.37:ground;
  const sway=Math.cos(stepAngle)*.085*blend;
  // On steep or uneven support, crouch rather than letting a planted
  // foot float when the hip is too far from its ankle.
  let clearance=Infinity;
  for(let i=0;i<2;i++){const h=mecaAt(pose,(i===0?-.53:.53)+sway,-.02),f=feet[i],horiz=Math.hypot(f.x-h.x,f.z-h.z);
   clearance=Math.min(clearance,f.y+MECA.ankle+Math.sqrt(Math.max(.05,(MECA.upper+MECA.lower-.035)**2-horiz*horiz))-MECA.hip);}
  const bodyY=Math.min(clearance,base-(walking?.035*blend:0)+.055*(1-Math.cos(stepAngle*2))*blend);
  return {feet,bodyY,sway,rock:Math.cos(stepAngle)*.032*blend,pitch:-Math.sin(stepAngle*2)*.023*blend,phase:stepAngle,blend,walking,swing,steps:cycles,travel};
 }
 function stop(){pose.speed=pose.turn=0;reset();}
 return {pose,update,frame,stop,relocate(q){Object.assign(pose,{x:q.x,z:q.z,yaw:q.yaw,speed:0,turn:0});reset();return true;},parkPose:()=>({x:pose.x,z:pose.z,yaw:pose.yaw})};
}
// Two-link IK in a plane oriented along the leg's actual X/Y/Z vector.
// The knee points forward and lengths never vary; clamp to safe reach.
export function solveMecaLeg(hip,ankle,upper=MECA.upper,lower=MECA.lower){
 const dx=ankle.x-hip.x,dy=ankle.y-hip.y,dz=ankle.z-hip.z,raw=Math.hypot(dx,dy,dz)||1;
 const d=limit(raw,.02,upper+lower-.006),u={x:dx/raw,y:dy/raw,z:dz/raw};
 const projection=u.z,px=-u.x*projection,py=-u.y*projection,pz=1-u.z*projection,len=Math.hypot(px,py,pz)||1;
 const along=(upper*upper-lower*lower+d*d)/(2*d),bend=Math.sqrt(Math.max(0,upper*upper-along*along));
 return {knee:{x:hip.x+u.x*along+px/len*bend,y:hip.y+u.y*along+py/len*bend,z:hip.z+u.z*along+pz/len*bend},foot:{x:hip.x+u.x*d,y:hip.y+u.y*d,z:hip.z+u.z*d},reach:raw<=upper+lower-.006};
}
