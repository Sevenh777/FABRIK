// Tension-only tow cable. Distances use the same world units as vehicle poses.
// Slack never pushes the payload. Each accepted tractor substep either moves
// the payload continuously or stops the tractor at the limit of the cable.
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
export const hitchPoint=(p,offset)=>({x:p.x+Math.sin(p.yaw)*offset,z:p.z+Math.cos(p.yaw)*offset});
export const MAX_TOW_REACH=6;
export function towReach(source,anchor){
 const dx=anchor.x-source.x,dz=anchor.z-source.z;
 return dx*Math.sin(source.yaw)+dz*Math.cos(source.yaw)<-.15;
}
export function createTowCable(){
 let cable=null;
 return {
  get cable(){return cable;},
  attach(source,anchor,offset,target){
   if(cable||!towReach(source,anchor)||dist(hitchPoint(source,offset),anchor)>MAX_TOW_REACH)return false;
   cable={offset,target,length:Math.max(.65,dist(hitchPoint(source,offset),anchor)+.22)};
   return true;
  },
  release(){cable=null;},
  step(source,next){
   if(!cable)return true;
   const a=hitchPoint(source,cable.offset),b=hitchPoint(next,cable.offset),target=cable.target;
   const q=target.anchor();
   if(!q){cable=null;return true;}
   const d=dist(b,q),before=dist(a,q);
   if(d<=cable.length+1e-6||d<=before+1e-6)return true;
   // Only the excess length is taken up; never move farther than this driving substep.
   const pull=Math.min(d-cable.length,dist(a,b));
   if(pull<=0)return true;
   return target.move((b.x-q.x)/d*pull,(b.z-q.z)/d*pull,b);
  }
 };
}
