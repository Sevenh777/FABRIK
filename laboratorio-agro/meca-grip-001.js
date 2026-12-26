import {createSawDrive} from './meca-saw-001.js?v=001';
// Independent arm controllers and hydraulic attachment. Coordinates are local
// to the arm; the world adapter owns every actual object (never duplicates).
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n));
const approach=(a,b,d)=>a+clamp(b-a,-d,d);
export const MECA_GRIP=Object.freeze({reach:.83,speed:1.65,lightVehicles:['bike','utv']});
export function createMecaArms(saved={}){
 const arm=()=>({lift:.22,yaw:0,active:false});
 const arms=[arm(),arm()];let attachment=saved?.tool==='saw'?'saw':saved?.equipped===true?'grapple':null,opening=1,target=1,held=null;const saw=createSawDrive();
 const wrist={pitch:0,roll:0};let wristMode=false;
 function update(dt,inputs,jumping=false){
  const d=clamp(dt,0,.1);
  if(!jumping)for(let i=0;i<2;i++){
   const a=arms[i],s=inputs[i]??{};
   if(i===1&&attachment&&wristMode){wrist.pitch=clamp(wrist.pitch+(s.forward||0)*d*1.22,-.95,.95);wrist.roll=Math.atan2(Math.sin(wrist.roll-(s.x||0)*d*1.45),Math.cos(wrist.roll-(s.x||0)*d*1.45));continue;}
   if(Math.abs(s.forward||0)+Math.abs(s.x||0)>.01)a.active=true;
   a.lift=clamp(a.lift+(s.forward||0)*d*.86,0,1);
   a.yaw=clamp(a.yaw-(s.x||0)*d*.86,-1.38,1.38);
  }
  opening=approach(opening,target===0?(held?.aperture??0):1,d*MECA_GRIP.speed);saw.update(d,attachment==='saw'&&!jumping);
 }
 function toggle(){if(attachment!=='grapple'||held?.drop)return false;target=target===1?0:1;return true;}
 function select(tool){if(held)return false;attachment=tool;wristMode=false;wrist.pitch=wrist.roll=0;target=opening=1;saw.stop(true);return true;}
 function equip(on){return select(on?'grapple':null);}
 return {arms,wrist,saw,update,toggle,equip,equipSaw(on){return select(on?'saw':null);},get attachment(){return attachment;},get wristMode(){return wristMode;},toggleWrist(){if(!attachment)return false;wristMode=!wristMode;return true;},get equipped(){return attachment==='grapple';},get opening(){return opening;},get target(){return target;},get held(){return held;},capture(q){if(attachment!=='grapple'||held||target!==0||!q)return false;held=q;return true;},release(){const q=held;held=null;return q;},snapshot:()=>({equipped:attachment==='grapple',...(attachment==='saw'?{tool:'saw'}:{})})};
}
export function closestGrip(point,candidates,reach=MECA_GRIP.reach){
 let best=null,d=reach;
 for(const q of candidates){
  if(!q?.point||!['x','y','z'].every(k=>Number.isFinite(q.point[k])))continue;
  const r=Math.hypot(point.x-q.point.x,point.y-q.point.y,point.z-q.point.z);
  if(r<d){best=q;d=r;}
 }
 return best;
}
export function nearestSegmentPoint(p,a,b){
 const dx=b.x-a.x,dy=b.y-a.y,dz=b.z-a.z,t=clamp(((p.x-a.x)*dx+(p.y-a.y)*dy+(p.z-a.z)*dz)/(dx*dx+dy*dy+dz*dz||1),0,1);
 return {x:a.x+t*dx,y:a.y+t*dy,z:a.z+t*dz};
}
