export const GRADER={name:'Motoniveladora 670 P',help:'Nivele o solo com a lâmina central.',width:1.18,front:2.85,rear:2.75};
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
export function gradePass(earth,p,angleIndex,onBlade=null){
 const angle=BLADE_ANGLES[angleIndex]??0,c=Math.cos(angle),s=Math.sin(angle),{level,roll,pitch}=graderGround(p,earth.height);
 const targets=new Map();
 for(let u=-BLADE_WIDTH*.5;u<=BLADE_WIDTH*.5+.001;u+=BLADE_WIDTH/8){
  const x=u*c,z=BLADE_Z-u*s, [a,b]=at(p,x,z), cx=Math.round(a),cz=Math.round(b);
  if(Math.abs(a-cx)>.52||Math.abs(b-cz)>.52)continue;
  const key=cx+':'+cz,target=level+x*Math.sin(roll)-(z-BLADE_Z)*Math.sin(pitch);
  if(!targets.has(key))targets.set(key,{x:cx,z:cz,target});
 }
 // Collect surplus in depressions first. Remaining soil falls off the trailing side.
 const side=angleIndex===0?-1:1, windrow=[];
 for(const [u,z] of [[side*1.63,.42],[side*1.63,-.42],[side*2,.15]]){
  const [x,b]=at(p,u,z);windrow.push({x:Math.round(x),z:Math.round(b)});
 }
 const blade=[...targets.values()];
 const moved=earth.grade(blade,windrow,angleIndex!==1);
 onBlade?.(blade);
 return moved;
}
