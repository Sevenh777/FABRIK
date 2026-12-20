import {createTractorDrive} from './tractor-drive-001.js?v=002';
import {atFarmDock} from './agriculture-drive-001.js?v=002';

export const COMBINE_HEADER=Object.freeze({offset:1.38,halfWidth:1.06});

export function createCombineDrive(pose,canDrive,cut,dock){
 const choices={forward:2.9,reverse:1.62,wheelbase:1.23,steeringLimit:.64,afterMove};
 const controller=createTractorDrive(pose,canDrive,choices);
 let down=false,changed=0,full=false;
 function afterMove(p,ds){
  if(!down||ds<=1e-7)return;
  const r=cut(p.x,p.z,Math.sin(p.yaw),Math.cos(p.yaw),COMBINE_HEADER);
  changed+=r.changed??0;full||=!!r.full;
 }
 return {get x(){return controller.pose.x;},get z(){return controller.pose.z;},get yaw(){return controller.pose.yaw;},
  get speed(){return controller.pose.speed;},get steer(){return controller.pose.steer;},get down(){return down;},
  get docked(){return atFarmDock(dock,controller.pose.x,controller.pose.z);},
  toggle(){down=!down;return down;},
  update(dt,throttle=0,turn=0){
   changed=0;full=false;const travel=controller.update(dt,throttle,turn);
   return {travel,changed,full};
  }};
}
