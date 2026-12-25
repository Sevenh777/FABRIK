// +Z is forward for all Agro vehicle poses, while walking faces -Z at yaw 0.
export const VEHICLE_BODY={
 meca:[1.77,1.28,1.07],backhoe:[.95,2.75,2.73],excavator:[1.17,1.59,1.57],grader:[1.16,2.85,2.75],utv:[.96,1.68,1.57],bike:[.28,.91,.82],tractor:[.68,.98,.94],medium:[.72,1.04,1.02],tracked:[.89,1.24,1.21],drive:[.68,.98,1.1],compact:[.57,.76,.8],
 combine:[1.18,1.76,1.14],truck:[.78,1.5,1.47],raptor:[1.05,1.92,1.88],plane:[.74,1.68,2.9],
};
const angle=p=>p?.yaw??0;
export function vehicleCovers(kind,p,x,z,margin=.13){
 if(!p)return false;
 const shape=VEHICLE_BODY[kind];if(!shape)return false;
 const c=Math.cos(angle(p)),s=Math.sin(angle(p)),dx=x-p.x,dz=z-p.z;
 const a=Math.abs(dx*c-dz*s),b=dx*s+dz*c,[width,nose,tail]=shape;
 if(kind==='backhoe'&&p.outriggers>.05&&Math.abs(a-(.67+.69*p.outriggers))<.25+margin&&Math.abs(b+1.58)<.26+margin)return true;
 if(kind==='plane'&&((a<3.03+margin&&b>-.66-margin&&b<.82+margin)||(a<1.09+margin&&b< -1.97+margin&&b> -tail-margin)))return true;
 return a<width+margin&&b<nose+margin&&b> -tail-margin;
}
// Distance to the oriented physical outline, not the vehicle centre.
export function vehicleDistance(kind,p,x,z){
 const shape=VEHICLE_BODY[kind];if(!shape||!p||![p.x,p.z,x,z].every(Number.isFinite))return Infinity;
 const c=Math.cos(angle(p)),s=Math.sin(angle(p)),dx=x-p.x,dz=z-p.z;
 const a=Math.abs(dx*c-dz*s),b=dx*s+dz*c,[w,nose,tail]=shape;
 const box=(lo,hi,front,back)=>Math.hypot(Math.max(lo-a,0,a-hi),Math.max(back-b,0,b-front));
 let d=box(0,w,nose,-tail);
 if(kind==='plane')d=Math.min(d,box(0,3.03,.82,-.66),box(0,1.09,-1.97,-tail));
 if(kind==='backhoe'&&p.outriggers>.05){const u=.67+.69*p.outriggers;d=Math.min(d,box(u-.25,u+.25,-1.32,-1.84));}
 return d;
}
export function nearbyBoardable(entries,x,z,reach=.85,includeRepair=false){
 let best=null,dist=Infinity;
 for(const v of entries){
  // Repair action is opt-in: existing board/inspect paths still exclude broken vehicles.
  if(!v.boardable&&!(includeRepair&&v.repairable))continue;
  const d=vehicleDistance(v.id,v.pose,x,z);
  if(d<=reach&&d<dist){best=v;dist=d;}
 }
 return best;
}
export function findVehicleExit(kind,pose,clear){
 const box=VEHICLE_BODY[kind];
 if(!box||!pose||![pose.x,pose.z,pose.yaw].every(Number.isFinite))return null;
 const [w,nose,tail]=box,c=Math.cos(pose.yaw),s=Math.sin(pose.yaw);
 const lateral=w+.42,door=kind==='plane'?1.14:kind==='truck'||kind==='raptor'?.46:.20;
 // Near the driver's door first; then the other door and other accessible sides.
 for(const [u,v] of [[-lateral,door],[lateral,door],[-lateral,door+.55],[lateral,door+.55],
  [-lateral,-.68],[lateral,-.68],[0,nose+.35],[0,-tail-.35],[-lateral,nose+.24],[lateral,nose+.24]]){
  const x=pose.x+u*c+v*s,z=pose.z-u*s+v*c;
  if(vehicleCovers(kind,pose,x,z,.18)||!clear(x,z))continue;
  return {x,z,yaw:Math.atan2(s,-c),pitch:-.14};
 }
 return null;
}
