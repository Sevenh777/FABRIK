// A render/simulation cadence cap prevents the phone from drawing frames
// at 90/120 Hz when nothing in a farming simulation needs that refresh.
export const AGRO_PERFORMANCE_KEY='fabrik.agro.performance.v1';
export const AGRO_PERFORMANCE=Object.freeze({
 economy:{name:'Economia · 30 FPS',fps:30,ratio:.85},
 balanced:{name:'Equilibrado · 45 FPS',fps:45,ratio:1},
 quality:{name:'Fluidez · 60 FPS',fps:60,ratio:1.35}
});
export function performanceMode(value,mobile){return Object.hasOwn(AGRO_PERFORMANCE,value)?value:mobile?'economy':'quality';}
export function createFrameGate(){
 let next=0,previous=0;
 return {reset(){next=previous=0;},accept(now,fps){
  const period=1000/fps;
  if(!next||now<previous||now-previous>250){next=now+period;previous=now;return true;}
  if(now+.6<next)return false;
  next+=Math.max(1,Math.floor((now+.6-next)/period)+1)*period;previous=now;return true;
 }};
}
