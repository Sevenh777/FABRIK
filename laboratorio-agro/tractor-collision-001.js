// Ground movement uses terrain and real Agro solids, not imported map placement masks.
const FOOTPRINT=[[0,0],[-.54,.58],[.54,.58],[-.56,-.53],[.56,-.53],[0,1.33]];
const open=()=>false;
// Reservations, grid markers and imported company footprints are for map
// placement. They are not vehicle solids. Roads can provide a river crossing.
export function agroGroundBlock(w,i,x,z,agroBlockAt=w.agroBlockAt??open){
 if(i<0)return 'boundary';
 if(!w.publicRoads?.mask[i]&&w.waterAt(i))return 'water';
 return agroBlockAt(i,x,z)?'solid':null;
}
export function canAgroGroundCross(w,i,x,z,agroBlockAt){
 return !agroGroundBlock(w,i,x,z,agroBlockAt);
}
export function agroFootprintBlock(w,x,z,yaw,footprint,agroBlockAt){
 if(![x,z,yaw].every(Number.isFinite))return 'boundary';
 const sin=Math.sin(yaw),cos=Math.cos(yaw);
 for(const [u,v] of footprint){
  const px=x+u*cos+v*sin,pz=z-u*sin+v*cos;
  const block=agroGroundBlock(w,w.idx(Math.round(px),Math.round(pz)),px,pz,agroBlockAt);
  if(block)return block;
 }
 return null;
}
export function canTractorOccupy(world,x,z,yaw,agroBlockAt){
 return !agroFootprintBlock(world,x,z,yaw,FOOTPRINT,agroBlockAt);
}
const COMBINE_FOOTPRINT=[[0,0],[-.63,-.88],[.63,-.88],[-.69,.58],[.69,.58],[-1.04,1.38],[1.04,1.38],[0,1.38]];
const PLANE_GROUND_FOOTPRINT=[[0,0],[-.48,0],[.48,0],[0,-.52],[0,.52]];
export function canCombineCross(w,x,z,yaw,trailerAt=open){
 return !agroFootprintBlock(w,x,z,yaw,COMBINE_FOOTPRINT,(i,px,pz)=>w.agroBlockAt(i)||trailerAt(px,pz));
}
export function canPlaneCrossGround(w,x,z){
 return !agroFootprintBlock(w,x,z,0,PLANE_GROUND_FOOTPRINT);
}
