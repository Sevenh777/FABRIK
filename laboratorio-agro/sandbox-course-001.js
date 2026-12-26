// Bake the old off-road course's dirt into the same shared terrain vertices.
// The steel loop is separate; all earthen ramps can be cut with machinery.
import {circuitAt,circuitToWorld} from './raptor-circuit-001.js?v=004';
export function savedCourse(world,raw){
 if(!raw||![raw.x,raw.z,raw.dx,raw.dz,raw.scale,raw.mirror].every(Number.isFinite)||
  Math.abs(Math.hypot(raw.dx,raw.dz)-1)>1e-5||raw.scale<.35||raw.scale>2||Math.abs(raw.mirror)!==1)return null;
 const r={x:raw.x,z:raw.z,dx:raw.dx,dz:raw.dz,scale:raw.scale,mirror:raw.mirror};
 for(const [u,v] of [[-5,-1],[32,44]]){
  const p=circuitToWorld(r,u,v);if(world.idx(Math.round(p.x),Math.round(p.z))<0)return null;
 }
 return {...r,entry:circuitToWorld(r,0,1),path:Array.isArray(raw.path)?raw.path.filter(p=>p&&Number.isFinite(p.x)&&Number.isFinite(p.z)).slice(0,25):[]};
}
export function courseBounds(r){
 const q=[[-5,-3],[33,-3],[-5,46],[33,46]].map(([u,v])=>circuitToWorld(r,u,v));
 const x=Math.floor(Math.min(...q.map(p=>p.x)))-1,z=Math.floor(Math.min(...q.map(p=>p.z)))-1;
 return {x,z,width:Math.ceil(Math.max(...q.map(p=>p.x)))-x+2,depth:Math.ceil(Math.max(...q.map(p=>p.z)))-z+2};
}
export function createCourseGround(world,course,rocks=[]){
 const w=world.W+1,g=new Float32Array(w*(world.H+1));
 if(course){const b=courseBounds(course);
  for(let z=Math.max(0,b.z);z<=Math.min(world.H,b.z+b.depth);z++)for(let x=Math.max(0,b.x);x<=Math.min(world.W,b.x+b.width);x++)
   g[z*w+x]=circuitAt(course,x-.5,z-.5).height;
 }
 for(const r of rocks)for(let z=Math.max(0,Math.floor(r.z-r.r));z<=Math.min(world.H,Math.ceil(r.z+r.r+1));z++)for(let x=Math.max(0,Math.floor(r.x-r.r));x<=Math.min(world.W,Math.ceil(r.x+r.r+1));x++){
  const t=Math.hypot(x-.5-r.x,z-.5-r.z)/r.r;
  if(t<1)g[z*w+x]+=r.h*(.5+.5*Math.cos(Math.PI*t));
 }
 return (x,z)=>{
  if(x<-.5||z<-.5||x>world.W-.5||z>world.H-.5)return 0;
  const u=x+.5,v=z+.5,i=Math.min(w-2,Math.floor(u)),j=Math.min(world.H-1,Math.floor(v)),a=u-i,b=v-j,k=j*w+i;
  return a+b<=1?(1-a-b)*g[k]+a*g[k+1]+b*g[k+w]:(a+b-1)*g[k+w+1]+(1-b)*g[k+1]+(1-a)*g[k+w];
 };
}
