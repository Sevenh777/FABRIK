import {createTractorDrive} from './tractor-drive-001.js?v=003';
import {withinUnloadReach} from './combine-unload-001.js?v=006';

export const COMBINE_HEADER=Object.freeze({offset:1.38,halfWidth:1.06});

export function createCombineDrive(pose,canDrive,cut,dock){
 return createFieldVehicleDrive(pose,canDrive,cut,dock,COMBINE_HEADER,{forward:2.9,reverse:1.62,wheelbase:1.23,steeringLimit:.64});
}
export const TRACTOR_IMPLEMENT=Object.freeze({offset:-1.26,halfWidth:.55});
export function createFieldTractorDrive(pose,canDrive,work){
 return createFieldVehicleDrive(pose,canDrive,work,null,TRACTOR_IMPLEMENT,{forward:2.85,reverse:1.7,wheelbase:1.10,steeringLimit:.63});
}
function createFieldVehicleDrive(pose,canDrive,cut,dock,footprint,tuning){
 const choices={...tuning,afterMove};
 const controller=createTractorDrive(pose,canDrive,choices);
 let down=false,changed=0,full=false;
 function afterMove(p,ds){
  if(!down||ds<=1e-7)return;
  const r=cut(p.x,p.z,Math.sin(p.yaw),Math.cos(p.yaw),footprint);
  changed+=r.changed??0;full||=!!r.full;
 }
 return {get x(){return controller.pose.x;},get z(){return controller.pose.z;},get yaw(){return controller.pose.yaw;},
  get speed(){return controller.pose.speed;},get steer(){return controller.pose.steer;},get down(){return down;},
  get docked(){return withinUnloadReach(dock,controller.pose.x,controller.pose.z);},
  toggle(){down=!down;return down;},
  relocate(p){Object.assign(controller.pose,p,{speed:0,steer:0});down=false;},
  update(dt,throttle=0,turn=0){
   changed=0;full=false;const travel=controller.update(dt,throttle,turn);
   return {travel,changed,full};
  }};
}
