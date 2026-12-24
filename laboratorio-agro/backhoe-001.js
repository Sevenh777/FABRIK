import {solveBucketLinkage} from './bucket-linkage-001.js?v=001';
// Shared dimensions and joint limits for the wheeled backhoe. +Z is forward.
export const BACKHOE={name:'Retroescavadeira SET7',brand:'SET7',width:.95,nose:2.75,tail:2.73};
export const FRONT={pivot:[0,1.12,.35],length:1.63};
export const REAR={pivot:[0,1.04,-1.22],boom:1.46,stick:1.14,drop:.32};
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
export const BACKHOE_PARK=Object.freeze({lift:.18,frontTilt:-.24,boom:-1.04,stick:1.96,tilt:-.58,swing:0,legs:0});
export const backhoeCurl=a=>a.boom+a.stick+a.tilt;
// Continuous collision-free part of the measured four-bar linkage (178°).
// Stored tilt stays in chassis coordinates for compatibility; the stop is
// applied in the moving dipper's coordinates, not against the horizon.
export const REAR_CURL_MIN=-.38,REAR_CURL_MAX=2.73;
export const FRONT_ROLLBACK=-.88,FRONT_DUMP=1.12;
export const BACKHOE_LINK=Object.freeze({stick:REAR.stick,drop:REAR.drop,pivotY:.13,pivotZ:REAR.stick-.32,lugY:.35*.80,lugZ:-.12*.83,rocker:.26,link:.26});
export const backhoeBucketLinkage=curl=>solveBucketLinkage(curl,BACKHOE_LINK);

export function backhoeState(raw){
 const at=(k,a,b)=>Number.isFinite(raw?.[k])?clamp(raw[k],a,b):BACKHOE_PARK[k];
 const lift=at('lift',-.78,.76),boom=at('boom',-1.37,.56),stick=at('stick',.37,2.28);
 const tilt=Number.isFinite(raw?.tilt)?raw.tilt:BACKHOE_PARK.tilt;
 // Loader has a different joint: carrying rollback and maximum dump at
 // height. Preserve automatic levelling during the lift-only movement.
 const frontTilt=clamp(at('frontTilt',FRONT_ROLLBACK,FRONT_DUMP),lift-1.42,lift+1.90);
 return {lift,frontTilt,boom,stick,tilt:clamp(boom+stick+tilt,REAR_CURL_MIN,REAR_CURL_MAX)-boom-stick,swing:at('swing',-.88,.88),legs:at('legs',0,1)};
}
export function backhoeCommand(a,dt,cmd,mode){
 const n={...a};
 if(mode==='front'){n.lift-=cmd.lift*dt*.70;n.frontTilt+=cmd.tip*dt*1.1;}
 else if(mode==='rear'){n.boom-=cmd.boom*dt*.80;n.stick-=cmd.stick*dt*.95;n.tilt+=cmd.bucket*dt*1.18;n.swing-=cmd.swing*dt*.75;}
 return backhoeState(n);
}
export function rearTransport(a){return Math.abs(a.swing)<.08&&Math.abs(a.boom-BACKHOE_PARK.boom)<.10&&Math.abs(a.stick-BACKHOE_PARK.stick)<.10&&Math.abs(a.tilt-BACKHOE_PARK.tilt)<.12;}
export function localToMap(p,x,z){const c=Math.cos(p.yaw),s=Math.sin(p.yaw);return {x:p.x+x*c+z*s,z:p.z-x*s+z*c};}
// Actual tire contact envelope, not ground under the distant front/rear
// buckets. The rounded rubber rolls into and out of the fine surface.
export const BACKHOE_RIDE_LIFT=.08;
export const BACKHOE_WHEELS=Object.freeze([-1,1].flatMap(s=>[{u:s*.66,v:.91,r:.43,w:.245},{u:s*.70,v:-.88,r:.61,w:.34}]));
export function backhoeGround(p,height,legs=0){
 const cs=Math.cos(p.yaw),sn=Math.sin(p.yaw);
 const h=(u,v)=>height(p.x+u*cs+v*sn,p.z-u*sn+v*cs);
 const supports=BACKHOE_WHEELS.map(q=>{
  let top=-Infinity;
  for(const d of [-.9,-.65,-.35,0,.35,.65,.9]){
   const v=q.r*d,sag=q.r-Math.sqrt(Math.max(0,q.r*q.r-v*v));
   for(const u of [-.43,0,.43])top=Math.max(top,h(q.u+u*q.w,q.v+v)-sag);
  }
  return {...q,h:top};
 });
 const [fl,rl,fr,rr]=supports;
 const f=(fl.h+fr.h)/2,r=(rl.h+rr.h)/2,ls=(fl.h+rl.h)/2,rs=(fr.h+rr.h)/2;
 const grade=(f-r)/1.79,cross=(rs-ls)/1.36;
 const pitch=clamp(-Math.atan(grade),-.70,.70),roll=clamp(Math.atan(cross),-.48,.48);
 const off=(u,v)=>u*Math.sin(roll)*Math.cos(pitch)-v*Math.sin(pitch);
 // Rigid rear axle and oscillating front axle: the model follows the
 // contact plane with limited axle travel over unequal wheel heights.
 const fit=supports.map(q=>q.h-off(q.u,q.v)),ground=(fit.reduce((a,b)=>a+b,0)/4);
 const wheelLift=fit.map(n=>clamp((n-ground)/Math.max(.57,Math.cos(pitch)*Math.cos(roll)),-.30,.30));
 let belly=0;
 for(const u of [-.42,0,.42])for(const v of [-.95,-.48,0,.48,.95])belly=Math.max(belly,h(u,v)-ground-off(u,v)-.37-BACKHOE_RIDE_LIFT);
 const twist=Math.max(...fit)-Math.min(...fit);
 return {ground:ground+legs*.085,pitch,roll,wheelLift,supports,grade,cross,belly,twist};
}
export function backhoeTerrainPassable(p,height,previous=null){
 const s=backhoeGround(p,height);
 // Smooth cuts and ramps are traversable; a true near-vertical bank,
 // rollover or high-centering remains a physical limit.
 const score=q=>Math.max(Math.abs(q.grade)-1.02,Math.abs(q.cross)-.82,q.belly-.23,q.twist-.70,0);
 const severity=score(s);
 if(severity<=.001)return true;
 // Let a machine escape an already bad position rather than trap it.
 return !!previous&&severity<=score(backhoeGround(previous,height))+.002;
}
export function backhoeFits(p,clear){
 // The tyres, cab and rear support bracket are solid. The raised boom
 // and bucket are not a five-cell-long solid slab from front to rear.
 for(const x of [-.94,-.47,0,.47,.94])for(const z of [-1.64,-.90,0,.91,1.35]){
  const a=localToMap(p,x,z);if(!clear(a.x,a.z,'body'))return false;
 }
 for(const [x,z] of [[-.82,2.42],[0,2.42],[.82,2.42],[0,2.74],[-.36,-2.30],[0,-2.72],[.36,-2.30]]){
  const a=localToMap(p,x,z);if(!clear(a.x,a.z,'raised'))return false;
 }return true;
}
export function protectBackhoe(p,x,z,legs=0){
 const c=Math.cos(p.yaw),s=Math.sin(p.yaw),dx=x-p.x,dz=z-p.z,u=Math.abs(dx*c-dz*s),v=dx*s+dz*c;
 return u<.97&&v> -1.25&&v<1.45||legs>.1&&Math.abs(v+1.58)<.25&&Math.abs(u-1.34)<.30;
}
