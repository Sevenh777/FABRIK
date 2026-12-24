import {BACKHOE_WHEELS,BACKHOE_RIDE_LIFT} from './backhoe-001.js?v=004';
// Kinematic ground contact for large equipment. Terrain remains untouched:
// real settled trunks and rubble supply a separate, finite support surface.
// Limits are in game cells and refer to the equipment's actual running gear.
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const wheels=(front,rear)=>[...front,...rear].flatMap(([u,v,r,w])=>[-1,1].map(s=>({u:s*u,v,r,w})));
const tractor=wheels([[.463,.607,.29,.22]],[[.522,-.572,.458,.29]]);
export const HEAVY_GROUND=Object.freeze({
 excavator:{limit:.72,track:{u:.84,w:.54,front:1.11,rear:-1.11,rf:.30,rr:.30},belly:.18,range:2.5},
 backhoe:{limit:.62,wheels:BACKHOE_WHEELS,belly:.37+BACKHOE_RIDE_LIFT,range:3},
 tracked:{limit:.58,track:{u:.514*1.24,w:.338*1.24,front:.645*1.24,rear:-.581*1.24,rf:.218*1.24,rr:.322*1.24},belly:.26,range:2},
 grader:{limit:.62,wheels:wheels([[.785,2.05,.48,.35]],[[.785,-1.1,.48,.35],[.785,-2.05,.48,.35]]),belly:.39,range:3.5},
 tractor:{limit:.53,wheels:tractor,belly:.25,range:2},
 medium:{limit:.53,wheels:tractor.map(q=>Object.fromEntries(Object.entries(q).map(([k,v])=>[k,v*1.03]))),belly:.25,range:2},
 compact:{limit:.38,wheels:wheels([[.365,.44,.222,.135]],[[.40,-.38,.381,.192]]),belly:.20,range:1.7},
 truck:{limit:.40,wheels:wheels([[.58,.95,.265,.17]],[[.58,-.90,.265,.17]]),belly:.25,range:2.5},
 combine:{limit:.53,wheels:wheels([[.556,.459,.458,.28]],[[.483,-.871,.282,.20]]),belly:.30,range:2.4}
});
const at=(p,u,v)=>[p.x+u*Math.cos(p.yaw)+v*Math.sin(p.yaw),p.z-u*Math.sin(p.yaw)+v*Math.cos(p.yaw)];
// Upper surface of a rounded, oriented log, matching the existing physical
// obstacle axis used by the UTV. The foliage is not part of the support.
export function logTop(q,x,z){
 const dx=q.b.x-q.a.x,dz=q.b.z-q.a.z;
 const t=clamp(((x-q.a.x)*dx+(z-q.a.z)*dz)/(dx*dx+dz*dz||1),0,1);
 const d2=(x-q.a.x-dx*t)**2+(z-q.a.z-dz*t)**2,r=q.radius;
 return d2<=r*r?q.a.y+(q.b.y-q.a.y)*t+Math.sqrt(Math.max(0,r*r-d2)): -Infinity;
}
// Each oriented rigid fragment is an actual box. Intersect a vertical line
// with its local slabs, rather than treating the entire cell as a tall wall.
export function rubbleTop(q,x,z){
 const a=Math.cos(q.rx),b=Math.sin(q.rx),c=Math.cos(q.ry),d=Math.sin(q.ry),e=Math.cos(q.rz),f=Math.sin(q.rz);
 const axes=[[c*e,a*f+b*e*d,b*f-a*e*d],[-c*f,a*e-b*f*d,b*e+a*f*d],[d,-b*c,a*c]];
 let lo=-Infinity,hi=Infinity;
 for(let i=0;i<3;i++){
  const [ux,uy,uz]=axes[i],base=ux*(x-q.x)+uz*(z-q.z),h=[q.w,q.h,q.d][i]/2;
  if(Math.abs(uy)<1e-8){if(Math.abs(base)>h)return -Infinity;continue;}
  const l=(-h-base)/uy,r=(h-base)/uy;lo=Math.max(lo,Math.min(l,r));hi=Math.min(hi,Math.max(l,r));if(lo>hi)return -Infinity;
 }
 return q.y+hi;
}
function surface(x,z,logs,rubble){
 let top=-Infinity;for(const q of logs)if(!q.hullOnly)top=Math.max(top,logTop(q,x,z));
 for(const q of rubble)if(q.rest)top=Math.max(top,rubbleTop(q,x,z));return top;
}
export function makeHeavyGround(terrain,logsAt,rubbleAt){
 function obstacles(p,range){return {logs:logsAt(p.x,p.z,range),rubble:rubbleAt(p.x,p.z,range)};}
 function blocked(kind,x,z,r=.11){
  const spec=HEAVY_GROUND[kind];if(!spec)return false;
  const {logs,rubble}=obstacles({x,z},r+1);
  // Reject over-height real contacts and moving debris; no global cell mask.
  for(const [u,v] of [[0,0],[-r,0],[r,0],[0,-r],[0,r]]){
   const a=x+u,b=z+v,base=terrain(a,b);
   if(surface(a,b,logs,rubble)-base>spec.limit+.001)return true;
   for(const q of rubble)if(!q.rest&&rubbleTop(q,a,b)>base+.05)return true;
  }
  return false;
 }
 function support(kind,p,fallback){
  const spec=HEAVY_GROUND[kind];if(!spec)return fallback;
  const {logs,rubble}=obstacles(p,spec.range);
  if(!logs.some(q=>!q.hullOnly)&&!rubble.some(q=>q.rest))return fallback;
  let touched=false;
  const samples=[];
  function add(u,v,r=0,w=0,rest=0){
   const [x,z]=at(p,u,v);let h=(kind==='backhoe'?fallback.supports?.find(q=>q.u===u&&q.v===v)?.h??terrain(x,z):terrain(x,z))-rest;
   // A round tire or idler climbs before its center reaches the object.
   // Sample the real surface over the contact arc and tread width.
   for(const dv of r?[-.9,-.65,-.4,-.2,0,.2,.4,.65,.9].map(n=>n*r):[0]){
    const sag=r? r-Math.sqrt(Math.max(0,r*r-dv*dv)):0;
    for(const du of w?[-w*.43,0,w*.43]:[0]){
     const [a,b]=at(p,u+du,v+dv),top=surface(a,b,logs,rubble);
     if(!Number.isFinite(top)||top-terrain(a,b)>spec.limit+.001)continue;
     if(top-sag-rest>h+.0001){h=top-sag-rest;touched=true;}
    }
   }
   samples.push({u,v,h});
  }
  if(spec.wheels)for(const q of spec.wheels)add(q.u,q.v,q.r,q.w);
  else{
   const t=spec.track;
   for(const s of [-1,1]){
    for(let v=t.rear;v<=t.front+.001;v+=.13)add(s*t.u,v,0,t.w);
    add(s*t.u,t.front,t.rf,t.w);add(s*t.u,t.rear,t.rr,t.w);
   }
  }
  // Best-fit pitch and roll in the local contact plane, then raise only
  // enough to support the highest wheel/track without interpenetration.
  const n=samples.length,mean=(key)=>samples.reduce((a,q)=>a+q[key],0)/n;
  const u0=mean('u'),v0=mean('v'),h0=mean('h');
  const slope=(k,m)=>samples.reduce((a,q)=>a+(q[k]-m)*(q.h-h0),0)/(samples.reduce((a,q)=>a+(q[k]-m)**2,0)||1);
  const roll=touched?clamp(Math.atan(slope('u',u0)),-.45,.45):(fallback.roll??0),pitch=touched?clamp(-Math.atan(slope('v',v0)),-.48,.48):(fallback.pitch??0);
  const off=(u,v)=>u*Math.sin(roll)-v*Math.sin(pitch);
  let ground=touched?Math.max(...samples.map(q=>q.h-off(q.u,q.v))):fallback.ground;
  const originalGround=ground;
  // If the obstacle is below the body but between the wheels, preserve
  // actual belly clearance rather than clipping the chassis through it.
  const span=spec.track?spec.track.front:Math.max(...spec.wheels.map(q=>q.v));
  for(let v=-span;v<=span+.001;v+=.18)for(const u of [-.24,0,.24]){
   const [x,z]=at(p,u,v),top=surface(x,z,logs,rubble);
   if(Number.isFinite(top)&&top-terrain(x,z)<=spec.limit+.001)ground=Math.max(ground,top-spec.belly-off(u,v));
  }
  if(!touched&&ground<=originalGround+.0001)return fallback;
  const wheelLift=kind==='backhoe'?samples.map(q=>clamp((q.h-ground-off(q.u,q.v))/Math.max(.57,Math.cos(pitch)*Math.cos(roll)),-.42,.30)):undefined;
  return {...fallback,ground,pitch,roll,obstacleSupport:true,...(wheelLift?{wheelLift}:{})};
 }
 return {blocked,support};
}
