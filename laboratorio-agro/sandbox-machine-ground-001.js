// Local world stimulus dispatcher for ground-contact vehicles. A contact is
// emitted by actual displacement, never by a timer or camera visibility.
const profiles={
 excavator:{halfTrack:.84,halfLength:1.08,step:.65,units:8},
 tracked:{halfTrack:.64,halfLength:.68,step:.80,units:7},
 tractor:{halfTrack:.52,halfLength:.58,step:1.20,units:6},
 medium:{halfTrack:.53,halfLength:.60,step:1.35,units:5},
 backhoe:{halfTrack:.70,halfLength:.88,step:1.1,units:6},
 grader:{halfTrack:.76,halfLength:1.0,step:1.45,units:5}
};
export function createMachineGround(world,emit){
 let id=null,carry=0;
 return {sweep(kind,from,to){
  if(id!==kind){carry=0;id=kind;}
  const p=profiles[kind];
  if(!p||!from||!to)return 0;
  const distance=Math.hypot(to.x-from.x,to.z-from.z);
  if(!Number.isFinite(distance)||distance<=.00001||distance>2){if(distance>2)carry=0;return 0;}
  const delta=Math.atan2(Math.sin(to.yaw-from.yaw),Math.cos(to.yaw-from.yaw));
  let n=0;
  for(let d=p.step-carry;d<=distance;d+=p.step){
   const t=d/distance,x=from.x+(to.x-from.x)*t,z=from.z+(to.z-from.z)*t;
   const yaw=from.yaw+delta*t,cs=Math.cos(yaw),sn=Math.sin(yaw);
   // Work underneath the trailing contact patch, after the machine has moved.
   const backwards=(to.x-from.x)*sn+(to.z-from.z)*cs<0;
   const v=(backwards?1:-1)*p.halfLength;
   const seen=new Set();
   for(const side of [-1,1]){
    const at=u=>({x:x+u*cs+v*sn,z:z-u*sn+v*cs});
    const af=at(side*p.halfTrack),bf=at(side*(p.halfTrack+.68));
    const a={x:Math.round(af.x),z:Math.round(af.z)},b={x:Math.round(bf.x),z:Math.round(bf.z)},key=world.idx(a.x,a.z);
    if(key<0||seen.has(key)||world.idx(b.x,b.z)<0)continue;
    seen.add(key);
    if(emit({type:'groundPressure',machine:kind,source:a,destination:b,fineSource:af,fineDestination:bf,units:p.units}))n++;
   }
  }
  carry=(carry+distance)%p.step;return n;
 }};
}
