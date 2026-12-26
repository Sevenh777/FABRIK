const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const toward=(value,target,limit)=>value+clamp(target-value,-limit,limit);
export function angleDelta(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a));}
export function createTractorDrive(pose,canDrive,{forward=4.8,reverse=2.5,wheelbase=1.24,steeringLimit=.56,neutralBrake=16,afterMove=null,beforeMove=null}={}){
 const s={x:pose.x,z:pose.z,yaw:pose.yaw,steer:0,speed:0};
 return {pose:s,update(dt,throttle,turn){
  const t=clamp(dt,0,.1),gas=clamp(throttle,-1,1),wheel=clamp(turn,-1,1),target=gas*(gas<0?reverse:forward);
  s.steer=toward(s.steer,wheel*steeringLimit,t*(wheel?3.5:4.8));
  s.speed=toward(s.speed,target,t*(gas===0?neutralBrake:Math.sign(target)!==Math.sign(s.speed)?6.9:3.4));
  let travel=0,left=t;
  while(left>0){
   const h=Math.min(.025,left);left-=h;
   const ds=s.speed*h,yaw=s.yaw+ds*Math.tan(s.steer)/wheelbase;
   const dx=Math.sin((s.yaw+yaw)*.5)*ds,dz=Math.cos((s.yaw+yaw)*.5)*ds;
   if(!canDrive(s.x+dx,s.z+dz,yaw)||(beforeMove&&!beforeMove(s,{x:s.x+dx,z:s.z+dz,yaw},s.speed))){s.speed=0;break;}
   s.x+=dx;s.z+=dz;s.yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));travel+=ds;if(afterMove)afterMove(s,ds);
  }
  return travel;
 }};
}
