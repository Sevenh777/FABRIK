// SET7 S-01: game-only forestry attachment. Contact uses the visible
// disc plane and the exposed front half, never an area-of-effect radius.
export const MECA_SAW=Object.freeze({radius:.69,halfThickness:.034,cutSeconds:.48});
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export function sawContact(a,b,radius=0){
 const r=clamp(radius,0,.35),pad=MECA_SAW.halfThickness+r,dy=b.y-a.y;
 let lo=0,hi=1;
 if(Math.abs(dy)<1e-7){if(Math.abs(a.y)>pad)return null;}
 else{const t0=(-pad-a.y)/dy,t1=(pad-a.y)/dy;lo=Math.max(0,Math.min(t0,t1));hi=Math.min(1,Math.max(t0,t1));if(lo>hi)return null;}
 const dx=b.x-a.x,dz=b.z-a.z,len=dx*dx+dz*dz;
 const near=clamp(-(a.x*dx+a.z*dz)/(len||1),lo,hi);
 let best=null;
 for(const t of [lo,hi,near,(lo+hi)*.5,clamp(-a.y/(dy||1),lo,hi)]){
  const x=a.x+dx*t,z=a.z+dz*t,d=Math.hypot(x,z);
  // Rear is shielded, center is occupied by the spindle.
  if(z<-.10-r||d>MECA_SAW.radius+r||d<.19-r)continue;
  const score=Math.abs(d-MECA_SAW.radius);
  if(!best||score<best.score){const angle=Math.atan2(x,z);best={x:Math.sin(angle)*Math.min(d,MECA_SAW.radius),y:0,z:Math.cos(angle)*Math.min(d,MECA_SAW.radius),score};}
 }
 return best;
}
export function createSawDrive(){
 let active=false,speed=0,angle=0,id=null,progress=0;
 function toggle(){active=!active;id=null;progress=0;return active;}
 function stop(reset=false){active=false;id=null;progress=0;if(reset)speed=0;}
 function update(dt,enabled=true){
  if(!enabled)stop();const d=clamp(dt,0,.1),target=active?1:0;
  speed=clamp(speed+clamp(target-speed,-d*2.2,d*2.2),0,1);
  angle=(angle+speed*d*39)%(2*Math.PI);
 }
 function contact(treeId,dt){
  if(!active||speed<.72||treeId==null){id=null;progress=0;return false;}
  if(treeId!==id){id=treeId;progress=0;}
  progress+=clamp(dt,0,.1)*speed;
  if(progress>=MECA_SAW.cutSeconds){id=null;progress=0;return true;}return false;
 }
 return {toggle,stop,update,contact,get active(){return active;},get speed(){return speed;},get angle(){return angle;},get progress(){return progress/MECA_SAW.cutSeconds;}};
}
