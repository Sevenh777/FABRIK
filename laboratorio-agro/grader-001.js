import {SET7_NAMES} from './set7-identity-001.js?v=001';
import {fineCenter,fineKey} from './fine-earth-001.js?v=003';
export const GRADER={name:SET7_NAMES.grader,help:'Nivele o solo com a lâmina central.',width:1.18,front:2.85,rear:2.75};
export const BLADE_WIDTH=2.24;
export const BLADE_Z=.64;
export const BLADE_ANGLES=[-.48,0,.48];
const clamp=(n,lo,hi)=>Math.max(lo,Math.min(hi,n));
const at=(p,u,v)=>[p.x+u*Math.cos(p.yaw)+v*Math.sin(p.yaw),p.z-u*Math.sin(p.yaw)+v*Math.cos(p.yaw)];
export function graderFits(p,clear){
 for(const z of [-2.75,-1.83,-.9,0,.9,1.8,2.85])for(const x of [-1,0,1]){
  if(!clear(...at(p,x,z)))return false;
 }
 return true;
}
export function graderGround(p,height){
 const h=(x,z)=>height(...at(p,x,z));
 const fl=h(-.7,2.05),fr=h(.7,2.05),rl=(h(-.7,-1.1)+h(-.7,-2.05))*.5,rr=(h(.7,-1.1)+h(.7,-2.05))*.5;
 const pitch=-Math.atan2((fl+fr-rl-rr)*.5,3.625),roll=clamp(Math.atan2((fr+rr-fl-rl)*.5,1.4),-.32,.32);
 const ground=(fl+fr+rl+rr)*.25, level=ground-Math.sin(pitch)*BLADE_Z;
 return {ground,pitch,roll,level};
}
export function gradePass(earth,p,angleIndex,onBlade=null,{previous=p,budget=5,support=null}={}){
 const angle=BLADE_ANGLES[angleIndex]??0,c=Math.cos(angle),s=Math.sin(angle),{ground,roll,pitch}=support??graderGround(p,earth.height),level=ground-Math.sin(pitch)*BLADE_Z;
 const targets=new Map(),roadCells=new Map(),fine=earth.resolution>1;
 // Sweep the actual blade between passes, including the lateral corners.
 const distance=Math.hypot(previous.x-p.x,previous.z-p.z),steps=Math.max(1,Math.min(8,Math.ceil(distance/.16)));
 for(let j=0;j<=steps;j++)for(let u=-BLADE_WIDTH*.5;u<=BLADE_WIDTH*.5+.001;u+=BLADE_WIDTH/8){
  const t=j/steps,delta=Math.atan2(Math.sin(p.yaw-previous.yaw),Math.cos(p.yaw-previous.yaw));
  const sample={x:previous.x+(p.x-previous.x)*t,z:previous.z+(p.z-previous.z)*t,yaw:previous.yaw+delta*t};
  const x=u*c,z=BLADE_Z-u*s,[a,b]=at(sample,x,z),cx=Math.round(a),cz=Math.round(b);
  if(Math.abs(a-cx)>.52||Math.abs(b-cz)>.52)continue;
  const key=fine?fineKey(a,b):cx+':'+cz,target=level+x*Math.sin(roll)-(z-BLADE_Z)*Math.sin(pitch);
  const point=fine?fineCenter(a,b):{x:cx,z:cz};
  if(!targets.has(key))targets.set(key,{...point,target});
  if(!roadCells.has(cx+':'+cz))roadCells.set(cx+':'+cz,{x:cx,z:cz,target});
 }
 // Collect surplus in depressions first. Remaining soil falls off the trailing side.
 const side=angleIndex===0?-1:1, windrow=[];
 for(const [u,z] of angleIndex===1?[[-.65,1.55],[0,1.55],[.65,1.55]]:[[side*1.63,.42],[side*1.63,-.42],[side*2,.15]]){
  const [x,b]=at(p,u,z);windrow.push(fine?fineCenter(x,b):{x:Math.round(x),z:Math.round(b)});
 }
 const blade=[...targets.values()];
 const moved=earth.grade(blade,windrow,true,budget);
 onBlade?.([...roadCells.values()]);
 return moved;
}
