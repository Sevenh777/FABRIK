import {workshopBlocked} from './workshop-data-003.js?v=003';

// The footprint follows the axles. Coordinates are continuous cell centres,
// heading zero looks down -Z. A point probe also serves pedestrians and cameras.
export function createCollision(world,vehicles,types){
 const {grid,land,idx,coords,anchor,unlocked,waterAt}=world;
 let scenery=null,publicTransit=null,sceneryBuildings=null;
 function overlaps(x,z,r,skip=null){
  for(const v of vehicles){
   if(v===skip)continue;
   const {axle,radius}=types[v.type],dx=x-v.x,dz=z-v.z;
   if(Math.abs(dx)>r+radius+axle||Math.abs(dz)>r+radius+axle)continue;
   const a=Math.sin(v.yaw),b=Math.cos(v.yaw),d=Math.min(axle,Math.max(-axle,dx*a+dz*b));
   if((dx-a*d)**2+(dz-b*d)**2<(radius+r)**2)return true;
  }
  return false;
 }
 function occupied(i){
  if(!vehicles.length)return false;
  const p=coords(i);
  return vehicles.some(v=>{
   const {axle,radius}=types[v.type];
   for(let j=-2;j<=2;j++){
    const d=j*axle/2;
    const dx=Math.max(0,Math.abs(v.x+d*Math.sin(v.yaw)-p.x)-.5);
    const dz=Math.max(0,Math.abs(v.z+d*Math.cos(v.yaw)-p.z)-.5);
    if(dx*dx+dz*dz<radius*radius)return true;
   }
   return false;
  });
 }
 function blocked(x,z,r,skip=null,checkVehicles=true){
  for(let j=Math.round(z-r);j<=Math.round(z+r);j++)
  for(let i=Math.round(x-r);i<=Math.round(x+r);i++){
   const k=idx(i,j);
   if(k<0||sceneryBuildings?.[k]||((!unlocked(k)||waterAt(k))&&!publicTransit?.(k)))return true;
   const root=anchor(k),m=grid[root];
   if(!m){if(land[k]!=null)return true;continue;}
   if(m.type==='workshop'){
    if(workshopBlocked(coords(root),m.dir,x,z,r))return true;
   }else{
    const half=m.type==='pole'?.23:.5;
    if(Math.max(0,Math.abs(x-i)-half)**2+Math.max(0,Math.abs(z-j)-half)**2<r*r)return true;
   }
  }
  return !!scenery?.(x,z,r)||(checkVehicles&&overlaps(x,z,r,skip));
 }
 function fits(v,x=v.x,z=v.z,yaw=v.yaw,extra=0){
  const {axle,radius}=types[v.type],s=Math.sin(yaw),c=Math.cos(yaw);
  // Matching probes on both vehicles keep contact symmetric, regardless
  // of their creation order or the order they are restored from a save.
  if(extra&&!fits(v,x,z,yaw))return false;
  const steps=Math.ceil((axle*2+extra)/radius);
  for(let i=0;i<=steps;i++){
   const d=-axle-extra+(2*axle+extra)*i/steps;
   const px=x+d*s,pz=z+d*c;
   if(blocked(px,pz,radius,v,false))return false;
   for(const other of vehicles){
    if(other===v)continue;
    const t=types[other.type],r=radius+t.radius;
    if(Math.abs(px-other.x)>t.axle+r||Math.abs(pz-other.z)>t.axle+r)continue;
    const n=Math.ceil(t.axle*2/t.radius);
    for(let j=0;j<=n;j++){
     const u=t.axle*(2*j/n-1);
     if((px-other.x-u*Math.sin(other.yaw))**2+(pz-other.z-u*Math.cos(other.yaw))**2<r*r)return false;
    }
   }
  }
  return true;
 }
 function beside(v){
  // Test both sides, then the ends. Reject paths through a thin wall.
  for(const [side,long] of [[-1,0],[1,0],[-1,.45],[1,.45],[-1,-.45],[1,-.45],[0,.96],[0,-.96]]){
   const dx=side*.68*Math.cos(v.yaw)+long*Math.sin(v.yaw);
   const dz=long*Math.cos(v.yaw)-side*.68*Math.sin(v.yaw);
   const x=v.x+dx,z=v.z+dz;
   if(!blocked(x,z,.18)&&!blocked(v.x+dx*.5,v.z+dz*.5,.17,v))return {x,z,yaw:Math.atan2(dx,dz)};
  }
  return null;
 }
 function ground(x,z){
  const m=grid[anchor(idx(Math.round(x),Math.round(z)))];
  if(m?.type==='workshop')return .064;
  // Collision ground is flat on dry cells. Small, continuous ripples model
  // tyre travel over the gravel without introducing a new terrain mesh.
  return .006*Math.sin(6*x+3*z)+.004*Math.sin(8*z-4*x);
 }
 return {occupied,overlaps,blocked,fits,beside,ground,setScenery(fn){scenery=fn;},setPublicTransit(fn,buildings){publicTransit=fn;sceneryBuildings=buildings;}};
}
