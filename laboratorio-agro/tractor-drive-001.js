const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const toward=(value,target,limit)=>value+clamp(target-value,-limit,limit);
export function angleDelta(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a));}
export function createTractorDrive(pose,canDrive,{forward=4.8,reverse=2.5,wheelbase=1.24,steeringLimit=.56,neutralBrake=16,afterMove=null,beforeMove=null,deflect=0}={}){
 const s={x:pose.x,z:pose.z,yaw:pose.yaw,steer:0,speed:0};
 let rest=0; // sem saída, volta a procurar só a cada quatro quadros
 return {pose:s,update(dt,throttle,turn){
  const t=clamp(dt,0,.1),gas=clamp(throttle,-1,1),wheel=clamp(turn,-1,1),target=gas*(gas<0?reverse:forward);
  s.steer=toward(s.steer,wheel*steeringLimit,t*(wheel?3.5:4.8));
  s.speed=toward(s.speed,target,t*(gas===0?neutralBrake:Math.sign(target)!==Math.sign(s.speed)?6.9:3.4));
  if(rest)rest--;
  let travel=0,left=t;
  while(left>0){
   const h=Math.min(.025,left);left-=h;
   let ds=s.speed*h,yaw,dx,dz;
   const arc=(steer,skid=0,slip=0)=>{yaw=s.yaw+ds*Math.tan(steer)/wheelbase+skid;dx=Math.sin((s.yaw+yaw)*.5)*ds+Math.cos(s.yaw)*slip;dz=Math.cos((s.yaw+yaw)*.5)*ds-Math.sin(s.yaw)*slip;return canDrive(s.x+dx,s.z+dz,yaw);};
   let free=arc(s.steer);
   if(!free&&deflect&&gas&&ds&&!rest){
    // Raspando numa quina, as rodas cedem para o arco livre mais próximo, devagar;
    // sem arco livre, o próprio contato gira ou afasta o corpo. De frente, para.
    s.speed=clamp(s.speed,-deflect,deflect);ds=s.speed*h;
    const arcs=[-1,-.5,0,.5,1].map(n=>n*steeringLimit).sort((a,b)=>Math.abs(a-s.steer)-Math.abs(b-s.steer));
    free=arcs.some(a=>arc(a))||[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]].some(([a,b])=>arc(s.steer,a*1.3*h,b*.4*h));
    if(!free)rest=4;
   }
   if(!free||(beforeMove&&!beforeMove(s,{x:s.x+dx,z:s.z+dz,yaw},s.speed))){s.speed=0;break;}
   s.x+=dx;s.z+=dz;s.yaw=Math.atan2(Math.sin(yaw),Math.cos(yaw));travel+=ds;if(afterMove)afterMove(s,ds);
  }
  return travel;
 }};
}
