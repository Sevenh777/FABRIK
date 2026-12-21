export const EXCAVATOR={name:'Escavadeira BAT',width:1.17,nose:1.59,tail:1.57};
export const BOOM=1.85,STICK=1.47,BASE=Object.freeze({x:.19,y:1.13,z:.45});
export const DIG=Object.freeze({swing:0,boom:-.45,stick:1.88,tilt:-.04});
export const PARK=Object.freeze({swing:0,boom:-.87,stick:2.12,tilt:-.56});
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const norm=a=>Math.atan2(Math.sin(a),Math.cos(a));
export function excavatorArm(raw,defaults=PARK){
 const f=(k,a,b)=>Number.isFinite(raw?.[k])?clamp(raw[k],a,b):defaults[k];
 return {swing:f('swing',-Math.PI,Math.PI),boom:f('boom',-1.38,.48),stick:f('stick',.36,2.53),tilt:f('tilt',-1.48,1.02)};
}
export function excavatorTip(p,arm,ground=0){
 const {swing,boom,stick,tilt}=arm,d=boom+stick;
 const tz=BASE.z+BOOM*Math.cos(boom)+STICK*Math.cos(d)+.43*Math.cos(tilt)-.43*Math.sin(tilt);
 const ty=BASE.y-BOOM*Math.sin(boom)-STICK*Math.sin(d)-.43*Math.cos(tilt)-.43*Math.sin(tilt);
 const rx=p.pitch??0,rz=p.roll??0,cy=Math.cos(p.yaw),sy=Math.sin(p.yaw);
 const bx=BASE.x*Math.cos(swing)+tz*Math.sin(swing),bz=tz*Math.cos(swing)-BASE.x*Math.sin(swing);
 const x=bx*Math.cos(rz)-ty*Math.sin(rz),ry=ty*Math.cos(rz)+bx*Math.sin(rz);
 const y=ry*Math.cos(rx)-bz*Math.sin(rx),z=ry*Math.sin(rx)+bz*Math.cos(rx);
 return {x:p.x+x*cy+z*sy,z:p.z-x*sy+z*cy,y:ground+y};
}
export function excavatorFits(p,clear){
 const sn=Math.sin(p.yaw),cs=Math.cos(p.yaw);
 for(const u of [-1.13,0,1.13])for(const v of [-1.56,-.78,0,.78,1.52])
  if(!clear(p.x+cs*u+sn*v,p.z-sn*u+cs*v))return false;
 return true;
}
export function excavatorGround(p,height){
 const sn=Math.sin(p.yaw),cs=Math.cos(p.yaw);
 const h=(u,v)=>height(p.x+u*cs+v*sn,p.z-u*sn+v*cs);
 const a=h(-.81,1.1),b=h(.81,1.1),c=h(-.81,-1.1),d=h(.81,-1.1);
 return {ground:(a+b+c+d)*.25,pitch:clamp(-Math.atan2((a+b-c-d)*.5,2.2),-.22,.22),
  roll:clamp(Math.atan2((b+d-a-c)*.5,1.62),-.22,.22)};
}
export function moveArm(arm,dt,input){
 return excavatorArm({swing:norm(arm.swing+(input.swing??0)*dt*.97),boom:arm.boom-(input.boom??0)*dt*.75,
  stick:arm.stick-(input.stick??0)*dt*.79,tilt:arm.tilt+(input.bucket??0)*dt*1.46});
}
export function createExcavatorDrive(pose,clear){
 const p={...pose,speed:0,steer:0},travel={left:0,right:0};
 return {pose:p,travel,update(dt,power,steer){
  dt=clamp(dt,0,.055);const target=clamp(power,-1,1)*(power<0?1.45:2.05);
  p.speed+=clamp(target-p.speed,-dt*(power?2.1:7),dt*(power?2.1:7));
  const turn=clamp(steer,-1,1)*dt*(.86+.19*Math.abs(power));
  const d=p.speed*dt,yaw=norm(p.yaw+turn),dir=p.yaw+turn*.5;
  const test={x:p.x+Math.sin(dir)*d,z:p.z+Math.cos(dir)*d,yaw};
  if((d||turn)&&clear(test)){Object.assign(p,test);travel.left+=d+turn*.87;travel.right+=d-turn*.87;return d;}
  if(d||turn)p.speed=0;
  return 0;
 }};
}
