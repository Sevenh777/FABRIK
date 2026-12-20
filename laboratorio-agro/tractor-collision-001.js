// Tractor traversal has two separate checks: navigable terrain and real Agro
// objects. Scenery from the imported FABRIK map is never a vehicle collider.
const FOOTPRINT=[[0,0],[-.54,.58],[.54,.58],[-.56,-.53],[.56,-.53],[0,1.33]];
const open=()=>false;
export function canTractorOccupy(world,x,z,yaw,agroBlockAt=open){
 if(!Number.isFinite(x)||!Number.isFinite(z)||!Number.isFinite(yaw))return false;
 const sin=Math.sin(yaw),cos=Math.cos(yaw);
 for(const [u,v] of FOOTPRINT){
  const px=x+u*cos+v*sin,pz=z-u*sin+v*cos;
  const i=world.idx(Math.round(px),Math.round(pz));
  if(i<0||(!world.publicRoads?.mask[i]&&world.waterAt(i))||agroBlockAt(i,px,pz))return false;
 }
 return true;
}
