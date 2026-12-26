import {createTractorDrive} from './tractor-drive-001.js?v=003';
import {agroFootprintBlock} from './tractor-collision-001.js?v=003';
const BODY=[[0,0],[0,.87],[0,-.81],[-.17,.42],[.17,.42],[-.16,-.49],[.16,-.49]];
export const trailBikeClear=(world,x,z,yaw,extra=()=>false)=>
 !agroFootprintBlock(world,x,z,yaw,BODY,(i,a,b)=>world.agroBlockAt(i)||extra(a,b));
export function createTrailBikeDrive(pose,clear){
 // High bars and a short wheelbase: responsive at low speed, steadier when fast.
 const d=createTractorDrive(pose,clear,{forward:7.5,reverse:.75,wheelbase:1.16,steeringLimit:.62,neutralBrake:12});
 let lean=0;
 return {pose:d.pose,get lean(){return lean;},update(dt,gas,turn){
  const s=d.pose,speed=Math.abs(s.speed);
  const travel=d.update(dt,gas,turn/(1+speed*.19));
  const target=-s.steer*Math.min(1.12,Math.abs(s.speed)*.31);
  lean+=(target-lean)*(1-Math.exp(-Math.min(.1,dt)*9));
  return travel;
 }};
}
