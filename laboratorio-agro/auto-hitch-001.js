// Physical docking policy: no broad proximity snaps or reattachment just after releasing.
export const AUTO_HITCH_DISTANCE=.12,AUTO_HITCH_ANGLE=.10,AUTO_HITCH_SPEED=.24,AUTO_HITCH_REARM=.70;
export function hitchMatch(a,b){return !a||!b||![a.x,a.z,a.yaw,b.x,b.z,b.yaw].every(Number.isFinite)?{distance:Infinity,angle:Infinity}:{distance:Math.hypot(a.x-b.x,a.z-b.z),angle:Math.abs(Math.atan2(Math.sin(a.yaw-b.yaw),Math.cos(a.yaw-b.yaw)))};}
export function createAutoHitch(){
 const held=new Set();let initialized=false;
 function update(candidates,speed=0,enabled=true){
  for(const c of candidates){
   const {distance}=hitchMatch(c.pin,c.socket);
   if(!initialized&&distance<AUTO_HITCH_REARM)held.add(c.id);
   if(distance>=AUTO_HITCH_REARM)held.delete(c.id);
  }
  initialized=true;
  if(!enabled||!Number.isFinite(speed)||Math.abs(speed)>AUTO_HITCH_SPEED)return null;
  const ordered=candidates.map(c=>({...c,...hitchMatch(c.pin,c.socket)})).sort((a,b)=>a.distance-b.distance);
  for(const c of ordered){
   if(held.has(c.id)||!c.ready||c.distance>AUTO_HITCH_DISTANCE||c.angle>AUTO_HITCH_ANGLE)continue;
   if(c.attach()){held.add(c.id);return c.id;}
  }
  return null;
 }
 return {update,hold:id=>held.add(id),reset(){held.clear();initialized=false;}};
}
