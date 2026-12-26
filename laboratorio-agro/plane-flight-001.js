// Arcade aircraft, in game cells. A shared camera-relative convention with
// the DR-01 (separate attitude/input, bounded dt and assisted flight).
const clamp=(v,a,b)=>Math.max(a,Math.min(v,b));
const approach=(v,t,d)=>v+clamp(t-v,-d,d);
const angle=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const yawTo=(dx,dz)=>Math.atan2(dx,dz);
export const PLANE_CEILING=27;
const RECOVERY_DELAY=1.6;
export const APPLY_MIN=.82,APPLY_MAX=3.55;
export const canApplyFertilizer=(s,height=()=>0)=>!!s&&!s.ground&&s.y-height(s.x,s.z)>=APPLY_MIN&&s.y-height(s.x,s.z)<=APPLY_MAX&&s.speed>=4.2&&Math.abs(s.bank)<.48;
export const onAirstrip=(r,x,z,pad=0)=>!!r&&x>=r.x-.5+pad&&x<r.x+r.width-.5-pad&&z>=r.z-.5+pad&&z<r.z+r.depth-.5-pad;
export function findAirstrip(w,anchor,allowed){
 const sizes=[[25,5],[21,5],[19,5]],candidates=[];
 for(let radius=10;radius<=74;radius+=2)for(const [u,v] of [[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]]){
  const cx=Math.round(anchor.x+u*radius),cz=Math.round(anchor.z+v*radius);
  for(const [length,width] of sizes)for(const axis of ['x','z']){
   const cols=axis==='x'?length:width,rows=axis==='z'?length:width;
   candidates.push({x:cx-(cols-1)/2,z:cz-(rows-1)/2,width:cols,depth:rows,axis,preference:radius+(25-length)*1.12});
  }
 }
 candidates.sort((a,b)=>a.preference-b.preference);
 for(const {preference,...r} of candidates){
  if(!Number.isInteger(r.x)||!Number.isInteger(r.z)||r.x<4||r.z<4||r.x+r.width>w.W-4||r.z+r.depth>w.H-4)continue;
  if(airstripAvailable(w,r,allowed))return r;
 }
 return null;
}
export function airstripAvailable(w,r,allowed){
 if(!r||!['x','z'].includes(r.axis)||![r.x,r.z,r.width,r.depth].every(Number.isSafeInteger)||
   ![19,21,25].includes(r.axis==='x'?r.width:r.depth)||(r.axis==='x'?r.depth:r.width)!==5)return false;
 for(let z=r.z;z<r.z+r.depth;z++)for(let x=r.x;x<r.x+r.width;x++){
  const i=w.idx(x,z);
  if(i<0||w.waterAt(i)||w.grid[i]||w.land[i]!=null||w.publicRoads.mask[i]||w.publicRoads.buildings[i]||
     w.protectedCells.has(i)||!allowed(i,x,z))return false;
 }
 return true;
}
const axisYaw=(r,dir=1)=>r.axis==='x'?dir*Math.PI*.5:dir===1?0:Math.PI;
export function initialPlane(r,height=()=>0){
 return {x:r.x+2,y:height(r.x+2,r.z+2),z:r.z+2,yaw:axisYaw(r),pitch:0,bank:0,speed:0,power:0,ground:true,assist:null,recovery:0};
}
export function restorePlane(old,r,w,clearGround,height=()=>0){
 const base=initialPlane(r,height);
 if(!old||old.recovering===true||!['x','y','z','yaw','speed','power'].every(k=>Number.isFinite(old[k])))return base;
 if(old.x<2||old.x>w.W-3||old.z<2||old.z>w.H-3||old.y<height(old.x,old.z)-.1&&old.ground!==true||old.y>PLANE_CEILING+Math.max(0,height(old.x,old.z)))return base;
 const ground=old.ground??old.y===0;
 if(ground&&!clearGround(old.x,old.z))return base;
 return {...base,x:old.x,y:ground?height(old.x,old.z):old.y,z:old.z,yaw:angle(0,old.yaw),
  speed:clamp(old.speed,0,10),power:clamp(old.power,0,1),ground};
}
export const planeSnapshot=(s,terrain=false)=>({x:s.x,y:s.y,z:s.z,yaw:s.yaw,speed:s.speed,power:s.power,recovering:s.recovery>0,...(terrain?{ground:s.ground}:{})});
export const canRecoverPlane=(s,r)=>!!s&&!!r&&(s.recovery>0||s.ground&&!onAirstrip(r,s.x,s.z,.45));
export function recoverPlane(s,r,height=()=>0){
 if(!canRecoverPlane(s,r))return false;
 Object.assign(s,initialPlane(r,height));return true;
}
function crashPlane(s,height){
 Object.assign(s,{y:height(s.x,s.z),speed:0,power:0,pitch:0,bank:0,ground:true,assist:null,recovery:RECOVERY_DELAY});
 return 'crashed';
}
export function requestPlaneTakeoff(s,r){
 if(s.recovery>0||!s.ground||!onAirstrip(r,s.x,s.z,.45))return false;
 const forward=r.axis==='x'?Math.sin(s.yaw):Math.cos(s.yaw),sign=forward>=0?1:-1;
 const a=r.axis==='x'?s.x:s.z,lo=r.axis==='x'?r.x:r.z,span=r.axis==='x'?r.width:r.depth;
 const available=sign>0?lo+span-a:a-lo;
 const dir=available>=10?sign:-sign;
 s.assist={kind:'takeoff',yaw:axisYaw(r,dir)};return true;
}
export function requestPlaneLanding(s,r,height=()=>0){
 if(s.ground||s.y-height(s.x,s.z)>7.4)return false;
 const track=r.axis==='x'?s.z-r.z-2:s.x-r.x-2;
 const dir=(r.axis==='x'?Math.sin(s.yaw):Math.cos(s.yaw))>=0?1:-1,yaw=axisYaw(r,dir);
 const a=(r.axis==='x'?s.x-r.x:s.z-r.z),length=r.axis==='x'?r.width:r.depth,along=dir===1?a:length-1-a;
 if(Math.abs(track)>2.0||Math.abs(angle(s.yaw,yaw))>.46||along< -18||along>length-10)return false;
 s.assist={kind:'landing',yaw,dir};return true;
}
export function stepAgroPlane(s,dt,axes,w,r,clearGround,height=()=>0){
 if(!Number.isFinite(dt)||dt<=0)return;
 let time=Math.min(.085,dt);
 if(s.recovery>0){
  if(s.recovery<=time+1e-8){recoverPlane(s,r,height);return 'recovered';}
  s.recovery-=time;return;
 }
 const turn=clamp(axes.turn||0,-1,1),trim=clamp(axes.power||0,-1,1),lift=clamp(axes.lift||0,-1,1);
 while(time>1e-7){
  const h=Math.min(.025,time);time-=h;
  let steer=turn,pitch=lift,descent=null;
  if(s.assist?.kind==='takeoff'){
   const bearing=angle(s.yaw,s.assist.yaw);
   s.power=Math.abs(bearing)>.27?0:1;
   if(Math.abs(bearing)>.05&&s.speed<.15)s.yaw+=clamp(bearing,-h*1.55,h*1.55);
   steer=clamp(-bearing*2.6,-.8,.8);pitch=s.speed>=5.2?.84:0;
   if(s.y-height(s.x,s.z)>=3.2){s.assist=null;s.power=.53;pitch=0;}
  }else if(s.assist?.kind==='landing'){
   const error=angle(s.yaw,s.assist.yaw);
   const cross=r.axis==='x'?s.z-r.z-2:s.x-r.x-2;
   const towards=r.axis==='x'?cross*s.assist.dir:-cross*s.assist.dir;
   steer=clamp(-error*2.3-towards*.26,-.48,.48);
   s.power=s.ground?0:.20;pitch=-.42;
   descent=onAirstrip(r,s.x,s.z,.22)?-2.5:(s.y-height(s.x,s.z)>.75?-2.0:0);
   if(s.ground&&s.speed<.10){s.assist=null;s.speed=0;s.power=0;}
  }else s.power=clamp(s.power+trim*h*.70,0,1);
  if(!s.ground&&(s.x<4||s.x>w.W-5||s.z<4||s.z>w.H-5)){
   const toCenter=yawTo((w.W-1)*.5-s.x,(w.H-1)*.5-s.z);
   steer=clamp(-angle(s.yaw,toCenter)*1.65,-1,1);
  }
  const target=s.ground?10*s.power:3.8+6.2*s.power-1.1*Math.max(0,pitch);
  s.speed=approach(s.speed,Math.max(0,target),h*(target>s.speed?4.4:s.ground?5.9:3.3));
  const air=!s.ground;
  const turnRate=air?.42+s.speed*.115:s.speed*.20;
  s.yaw=angle(0,s.yaw-steer*turnRate*h);
  s.bank=approach(s.bank,air?steer*.57:0,h*2.3);
  s.pitch=approach(s.pitch,air?pitch*.32:s.speed>=5.2&&pitch>0?pitch*.19:0,h*1.7);
  const x=clamp(s.x+Math.sin(s.yaw)*s.speed*h,2,w.W-3),z=clamp(s.z+Math.cos(s.yaw)*s.speed*h,2,w.H-3);
  if(s.ground&&(!clearGround(x,z)||Math.abs(height(x,z)-height(s.x,s.z))>.18)){
   if(s.speed>=3.2)return crashPlane(s,height);
   s.speed=0;s.power=0;s.assist=null;s.pitch=0;return;
  }
  s.x=x;s.z=z;
  const floor=height(x,z);if(s.ground)s.y=floor;
  if(s.ground&&s.speed>=5.2&&pitch>.18){s.ground=false;s.y=floor+.055;}
  if(!s.ground){
   const climb=descent??(pitch>=0?pitch*3.8:pitch*3.3);
   const y=s.y+climb*h;
   if(y<=floor){
    const goodGround=clearGround(s.x,s.z);
    const heavyImpact=climb< -2.95&&s.speed>=5.25&&!onAirstrip(r,s.x,s.z,.22);
    if(!goodGround||heavyImpact)return crashPlane(s,height);
    s.y=floor;s.ground=true;s.pitch=0;if(!s.assist)s.power=Math.min(s.power,.22);
   }else s.y=clamp(y,floor+.02,Math.max(floor+.02,PLANE_CEILING));
  }
 }
}
// A swept strip avoids missing cells between frames. Only the farm layer
// decides which plants can receive the fictional fertilizer.
export function sprayCells(from,to){
 const d=Math.hypot(to.x-from.x,to.z-from.z),steps=Math.max(1,Math.ceil(d/.40));
 const out=new Map(),dx=Math.sin(to.yaw),dz=Math.cos(to.yaw);
 for(let i=0;i<=steps;i++)for(let wing=-2.4;wing<=2.401;wing+=.4){
  const x=Math.round(from.x+(to.x-from.x)*i/steps+dz*wing),
   z=Math.round(from.z+(to.z-from.z)*i/steps-dx*wing);
  out.set(x+':'+z,{x,z});
 }
 return [...out.values()];
}
