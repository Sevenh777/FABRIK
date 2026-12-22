// Terrain-independent identity: every ambient tree has a stable map cell.
// Only struck trees acquire dynamic state. Resting trunks remain spatially indexed.
export function createSandboxTrees(world,saved=[],height=()=>0){
 const standing=new Map(),fallen=new Map(),nearby=new Map(),active=new Set();
 const key=(x,z)=>world.idx(Math.round(x),Math.round(z));
 const pointSegment=(x,z,ax,az,bx,bz)=>{
  const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(x-ax-t*dx,z-az-t*dz);
 };
 const validSaved=new Map(Array.isArray(saved)?saved.filter(r=>Array.isArray(r)&&Number.isInteger(r[0])&&Number.isFinite(r[1])).map(([id,yaw])=>[id,yaw]):[]);
 function index(q){
  const l=q.length,ex=q.x+Math.sin(q.yaw)*l,ez=q.z+Math.cos(q.yaw)*l;
  for(let z=Math.floor(Math.min(q.z,ez)-1);z<=Math.ceil(Math.max(q.z,ez)+1);z++)
   for(let x=Math.floor(Math.min(q.x,ex)-1);x<=Math.ceil(Math.max(q.x,ex)+1);x++){
    const i=key(x,z);if(i<0)continue;let list=nearby.get(i);if(!list)nearby.set(i,list=[]);list.push(q);
   }
 }
 function topple(p,yaw,settled=false){
  if(fallen.has(p.id))return false;
  const q={...p,yaw,age:settled?2:0,length:p.sy*2.05};fallen.set(p.id,q);index(q);if(!settled)active.add(q);return true;
 }
 function register(p){
  standing.set(p.id,p);
  if(validSaved.has(p.id))topple(p,validSaved.get(p.id),true);
 }
 function hit(ax,az,bx,bz,{radius=.25,force=0,minY=0,maxY=2.6,enabled=()=>true}={}){
  const travel=Math.hypot(bx-ax,bz-az);if(travel<.0001)return {blocked:false,felled:[]};
  const felled=[];let blocked=false;
  for(let z=Math.floor(Math.min(az,bz)-radius-.5);z<=Math.ceil(Math.max(az,bz)+radius+.5);z++)
   for(let x=Math.floor(Math.min(ax,bx)-radius-.5);x<=Math.ceil(Math.max(ax,bx)+radius+.5);x++){
    const p=standing.get(key(x,z));
    if(!p||fallen.has(p.id)||!enabled(p)||pointSegment(p.x,p.z,ax,az,bx,bz)>radius+p.r)continue;
    if(Math.hypot(bx-p.x,bz-p.z)>Math.hypot(ax-p.x,az-p.z)+.0001)continue;
    const h=height(p.x,p.z);if(maxY<h+.1||minY>h+p.sy*1.75)continue;
    if(force<.8+5*p.r){blocked=true;continue;}
    if(topple(p,Math.atan2(bx-ax,bz-az)))felled.push(p);
   }
  return {blocked,felled};
 }
 function blocks(x,z,r=.18,enabled=()=>true,logs=true){
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
   const p=standing.get(key(x+dx,z+dz));
   if(p&&!fallen.has(p.id)&&enabled(p)&&Math.hypot(p.x-x,p.z-z)<p.r+r)return true;
  }
  if(logs)for(const q of nearby.get(key(x,z))??[]){
   if(!enabled(q))continue;
   const l=q.length*Math.sin(Math.min(1,q.age/1.15)**2*Math.PI/2);
   if(pointSegment(x,z,q.x,q.z,q.x+Math.sin(q.yaw)*l,q.z+Math.cos(q.yaw)*l)<q.r+r)return true;
  }
  return false;
 }
 function tick(dt){for(const q of active){q.age=Math.min(2,q.age+dt);if(q.age>=2)active.delete(q);}}
 return {register,hit,blocks,tick,fallen,active,standing,snapshot:()=>[...fallen.values()].map(q=>[q.id,q.yaw]),isFallen:id=>fallen.has(id)};
}
