// Terrain-independent identity: every ambient tree has a stable map cell.
// Only struck trees acquire dynamic state. Resting trunks remain spatially indexed.
export const TREE_LIFETIME=60; // active simulation seconds, including the fall
export function createSandboxTrees(world,saved=[],height=()=>0,removed=[]){
 const standing=new Map(),fallen=new Map(),nearby=new Map(),active=new Set();
 const expired=new Set(Array.isArray(removed)?removed.filter(id=>Number.isSafeInteger(id)&&id>=0&&id<(world.W??192)*(world.H??192)):[]);
 const isFallen=id=>fallen.has(id)||expired.has(id);
 let revision=0,clock=0,nextExpiry=Infinity;
 const key=(x,z)=>world.idx(Math.round(x),Math.round(z));
 const pointSegment=(x,z,ax,az,bx,bz)=>{
  const dx=bx-ax,dz=bz-az,t=Math.max(0,Math.min(1,((x-ax)*dx+(z-az)*dz)/(dx*dx+dz*dz||1)));
  return Math.hypot(x-ax-t*dx,z-az-t*dz);
 };
 const validSaved=new Map(Array.isArray(saved)?saved.filter(r=>Array.isArray(r)&&Number.isInteger(r[0])&&Number.isFinite(r[1])).map(([id,yaw,x,z,remaining])=>[id,{yaw,x,z,remaining}]):[]);
 function unindex(q){
  for(const i of q.cells??[]){const set=nearby.get(i);set?.delete(q);if(!set?.size)nearby.delete(i);}
  q.cells=[];
 }
 function index(q){
  q.cells=[];
  const l=q.length,ex=q.x+Math.sin(q.yaw)*l,ez=q.z+Math.cos(q.yaw)*l;
  for(let z=Math.floor(Math.min(q.z,ez)-1);z<=Math.ceil(Math.max(q.z,ez)+1);z++)
   for(let x=Math.floor(Math.min(q.x,ex)-1);x<=Math.ceil(Math.max(q.x,ex)+1);x++){
    const i=key(x,z);if(i<0)continue;let list=nearby.get(i);if(!list)nearby.set(i,list=new Set());list.add(q);q.cells.push(i);
   }
 }
 function topple(p,yaw,settled=false,at=null){
  if(isFallen(p.id))return false;
  const remaining=Number.isFinite(at?.remaining)?Math.max(0,Math.min(TREE_LIFETIME,at.remaining)):TREE_LIFETIME;
  if(!remaining){expired.add(p.id);return false;}
  const q={...p,yaw,age:settled?2:0,length:p.sy*2.05,expires:clock+remaining};nextExpiry=Math.min(nextExpiry,q.expires);if(at&&Number.isFinite(at.x)&&Number.isFinite(at.z)&&key(at.x,at.z)>=0){q.x=at.x;q.z=at.z;}
  fallen.set(p.id,q);index(q);revision++;if(!settled)active.add(q);return true;
 }
 function register(p){
  standing.set(p.id,p);
  const at=validSaved.get(p.id);if(at)topple(p,at.yaw,true,at);
 }
 function hit(ax,az,bx,bz,{radius=.25,force=0,minY=0,maxY=2.6,enabled=()=>true}={}){
  const travel=Math.hypot(bx-ax,bz-az);if(travel<.0001)return {blocked:false,felled:[]};
  const felled=[];let blocked=false;
  for(let z=Math.floor(Math.min(az,bz)-radius-.5);z<=Math.ceil(Math.max(az,bz)+radius+.5);z++)
   for(let x=Math.floor(Math.min(ax,bx)-radius-.5);x<=Math.ceil(Math.max(ax,bx)+radius+.5);x++){
    const p=standing.get(key(x,z));
    if(!p||isFallen(p.id)||!enabled(p)||pointSegment(p.x,p.z,ax,az,bx,bz)>radius+p.r)continue;
    if(Math.hypot(bx-p.x,bz-p.z)>Math.hypot(ax-p.x,az-p.z)+.0001)continue;
    const h=height(p.x,p.z);if(maxY<h+.1||minY>h+p.sy*1.75)continue;
    if(force<.8+5*p.r){blocked=true;continue;}
    if(topple(p,Math.atan2(bx-ax,bz-az)))felled.push(p);
   }
  return {blocked,felled};
 }
 // Low-speed contact by driven machinery is still a large sustained
 // force. Use the oriented physical footprint, not the speed threshold
 // for hand tools. The caller only invokes this for actual driving steps.
 function hitBody(from,to,{width,nose,tail,margin=.16,enabled=()=>true}={}){
  if(!from||!to||![from.x,from.z,from.yaw,to.x,to.z,to.yaw,width,nose,tail].every(Number.isFinite))return [];
  const dx=to.x-from.x,dz=to.z-from.z,dyaw=Math.atan2(Math.sin(to.yaw-from.yaw),Math.cos(to.yaw-from.yaw));
  if(Math.hypot(dx,dz)<.00001&&Math.abs(dyaw)<.00001||Math.hypot(dx,dz)>2)return [];
  const c=Math.cos(to.yaw),s=Math.sin(to.yaw),pc=Math.cos(from.yaw),ps=Math.sin(from.yaw);
  const rad=Math.hypot(width,Math.max(nose,tail))+margin+.55,felled=[];
  for(let z=Math.floor(to.z-rad);z<=Math.ceil(to.z+rad);z++)for(let x=Math.floor(to.x-rad);x<=Math.ceil(to.x+rad);x++){
   const p=standing.get(key(x,z));
   if(!p||isFallen(p.id)||!enabled(p))continue;
   const a=p.x-to.x,b=p.z-to.z,u=a*c-b*s,v=a*s+b*c;
   const cu=Math.max(-width,Math.min(width,u)),cv=Math.max(-tail,Math.min(nose,v));
   if(Math.hypot(u-cu,v-cv)>p.r+margin)continue;
   // The same physical contact point on the old and new bodies gives
   // the fall direction even when a tracked vehicle pivots in place.
   const vx=dx+cu*(c-pc)+cv*(s-ps),vz=dz-cu*(s-ps)+cv*(c-pc);
   if(Math.hypot(vx,vz)<.00001)continue;
   if(vx*(p.x-(to.x+cu*c+cv*s))+vz*(p.z-(to.z-cu*s+cv*c))<-.00001)continue;
   if(topple(p,Math.atan2(vx,vz)))felled.push(p);
  }
  return felled;
 }
 function blocks(x,z,r=.18,enabled=()=>true,logs=true){
  for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
   const p=standing.get(key(x+dx,z+dz));
   if(p&&!isFallen(p.id)&&enabled(p)&&Math.hypot(p.x-x,p.z-z)<p.r+r)return true;
  }
  if(logs)for(const q of nearby.get(key(x,z))??[]){
   const l=q.length*Math.sin(Math.min(1,q.age/1.15)**2*Math.PI/2);
   if(pointSegment(x,z,q.x,q.z,q.x+Math.sin(q.yaw)*l,q.z+Math.cos(q.yaw)*l)<q.r+r)return true;
  }
  return false;
 }
 // The index follows the actual trunk location, not the original tree cell.
 function fallingBlocks(x,z,r=.18){
  for(const q of nearby.get(key(x,z))??[]){
   if(q.age>=1.15)continue;
   const l=q.length*Math.sin(Math.min(1,q.age/1.15)**2*Math.PI/2);
   if(pointSegment(x,z,q.x,q.z,q.x+Math.sin(q.yaw)*l,q.z+Math.cos(q.yaw)*l)<q.r+r)return true;
  }
  return false;
 }
 // Remove the suspended original from all ground collision indices; its
 // identity remains the same. Expiration pauses while it is held.
 function take(id,yaw=0){
  let q=fallen.get(id),upright=false;
  if(!q){const p=standing.get(id);if(!p||isFallen(id)||!topple(p,yaw,true))return null;q=fallen.get(id);upright=true;}
  if(q.held||q.age<1.15)return null;
  q.held=true;q.remaining=Math.max(1,q.expires-clock);active.delete(q);unindex(q);q.expires=Infinity;revision++;
  return {q,upright};
 }
 function drop(id,x,z,yaw,upright=false){
  const q=fallen.get(id);if(!q?.held||key(x,z)<0||!Number.isFinite(yaw))return false;
  q.held=false;q.x=x;q.z=z;q.yaw=yaw;q.age=upright?0:2;q.expires=clock+q.remaining;delete q.remaining;
  nextExpiry=Math.min(nextExpiry,q.expires);index(q);if(upright)active.add(q);revision++;return true;
 }
 function query(x,z,r){
  const set=new Set();
  for(let j=Math.floor(z-r);j<=Math.ceil(z+r);j++)for(let i=Math.floor(x-r);i<=Math.ceil(x+r);i++)
   for(const q of nearby.get(key(i,j))??[])set.add(q);
  return set;
 }
 function logDistance(q,x,z){
  return pointSegment(x,z,q.x,q.z,q.x+Math.sin(q.yaw)*q.length,q.z+Math.cos(q.yaw)*q.length);
 }
 function canPlace(q,x,z,enabled,free){
  const n=Math.max(1,Math.ceil(q.length/.22)),dx=Math.sin(q.yaw)*q.length/n,dz=Math.cos(q.yaw)*q.length/n;
  for(let j=0;j<=n;j++){
   const a=x+j*dx,b=z+j*dz;
   if(key(a,b)<0||!free(a,b))return false;
   for(let iz=-1;iz<=1;iz++)for(let ix=-1;ix<=1;ix++){
    const p=standing.get(key(a+ix,b+iz));
    if(p&&!isFallen(p.id)&&enabled(p)){
     const next=Math.hypot(p.x-a,p.z-b),before=Math.hypot(p.x-(q.x+j*dx),p.z-(q.z+j*dz));
     // A trunk can land against a standing tree; permit separating, never increasing overlap.
     if(next<p.r+q.r+.06&&next<=before+.0001)return false;
    }
   }
   for(const o of nearby.get(key(a,b))??[])if(o!==q){
    const next=logDistance(o,a,b),before=logDistance(o,q.x+j*dx,q.z+j*dz);
    if(next<q.r+o.r+.06&&next<=before+.0001)return false;
   }
  }
  return true;
 }
 // A low bucket pushes a settled log by contact, with no teleport or deletion.
 // Collision and graphics use the updated continuous position. Approximate
 // sliding model (no rigid-body pile solver or lifting attachment).
 function pushLogs(a,b,{radius=.45,enabled=()=>true,free=()=>true}={}){
  const dx=b.x-a.x,dz=b.z-a.z,d=Math.hypot(dx,dz);
  if(d<.0001)return {blocked:false,moved:0};
  const candidates=query((a.x+b.x)/2,(a.z+b.z)/2,radius+d+1);
  let blocked=false,moved=0;
  for(const q of candidates){
   if(q.age<1.15)continue;
   const da=logDistance(q,a.x,a.z),db=logDistance(q,b.x,b.z);
   if(db>radius+q.r||db>da+.0001)continue;
   if(Math.min(a.y,b.y)>height(b.x,b.z)+q.r*2+.38||Math.max(a.y,b.y)<height(b.x,b.z)-.2)continue;
   // Travel is bounded by the tool's sweep. Short substeps check every move.
   const distance=Math.min(d,.25),n=Math.max(1,Math.ceil(distance/.075));
   const vx=dx/d*distance/n,vz=dz/d*distance/n;
   let x=q.x,z=q.z;
   for(let i=0;i<n;i++){
    if(!canPlace(q,x+vx,z+vz,enabled,free)){blocked=true;break;}
    x+=vx;z+=vz;
   }
   if(x!==q.x||z!==q.z){unindex(q);q.x=x;q.z=z;index(q);revision++;moved++;}
  }
  return {blocked,moved};
 }
 // Move one selected, settled log through the same collision/index path as the bucket.
 function towLog(id,dx,dz,{enabled=()=>true,free=()=>true}={}){
  const q=fallen.get(id);
  if(!q||q.held||q.age<1.15||!Number.isFinite(dx)||!Number.isFinite(dz)||Math.hypot(dx,dz)>.35)return false;
  const x=q.x+dx,z=q.z+dz;
  if(!canPlace(q,x,z,enabled,free))return false;
  unindex(q);q.x=x;q.z=z;index(q);revision++;return true;
 }
 // Match the near-tree trunk axis after the fall animation, including the
 // rendered origin offset and slope. The leafy branches aren't solid walls.
 function wheelObstacles(x,z,r,enabled=null){
  const out=[];
  for(const q of query(x,z,r)){
   if(q.age<1.15)continue;
   const dx=Math.sin(q.yaw),dz=Math.cos(q.yaw),y=height(q.x,q.z);
   const end=height(q.x+dx*q.length,q.z+dz*q.length);
   const a=Math.min(Math.PI/2+.3,Math.PI/2-Math.atan2(end-y,q.length));
   const length=1.78*q.sy;
   const start={x:q.x,y:y+.18*q.sx,z:q.z};
   out.push({id:q.id,a:start,b:{x:start.x+Math.sin(a)*dx*length,y:start.y+Math.cos(a)*length,z:start.z+Math.sin(a)*dz*length},radius:q.r});
  }
  // Standing trunks use their own physical radius, not whole blocked cells.
  // Keep them hull-only: a vertical trunk is not a driveable surface.
  if(enabled)for(let j=Math.floor(z-r);j<=Math.ceil(z+r);j++)for(let i=Math.floor(x-r);i<=Math.ceil(x+r);i++){
   const q=standing.get(key(i,j));
   if(!q||isFallen(q.id)||!enabled(q))continue;
   const y=height(q.x,q.z);
   out.push({id:q.id,a:{x:q.x,y:y-.1,z:q.z},b:{x:q.x,y:y+1.78*q.sy,z:q.z},radius:q.r,hullOnly:true});
  }
  return out;
 }
 function tick(dt){
  if(!Number.isFinite(dt)||dt<=0)return [];
  clock+=dt;
  for(const q of active){const age=q.age;q.age=Math.min(2,q.age+dt);if(age<1.15&&q.age>=1.15)revision++;if(q.age>=2)active.delete(q);}
  if(clock+1e-9<nextExpiry)return [];
  const gone=[];nextExpiry=Infinity;
  for(const q of fallen.values()){
   if(q.expires<=clock+1e-9){
    unindex(q);active.delete(q);fallen.delete(q.id);expired.add(q.id);gone.push(q.id);revision++;
   }else nextExpiry=Math.min(nextExpiry,q.expires);
  }
  return gone;
 }
 return {register,hit,hitBody,cut(id,yaw,enabled=()=>true){const p=standing.get(id);return !!p&&enabled(p)&&topple(p,yaw);},take,drop,blocks,fallingBlocks,pushLogs,towLog,query,wheelObstacles,tick,fallen,active,standing,get revision(){return revision;},snapshot:()=>[...fallen.values()].map(q=>[q.id,q.yaw,q.x,q.z,Math.round((q.held?q.remaining:Math.max(0,q.expires-clock))*1000)/1000]),removedSnapshot:()=>[...expired].sort((a,b)=>a-b),isFallen};
}
