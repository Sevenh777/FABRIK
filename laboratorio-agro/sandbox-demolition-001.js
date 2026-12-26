import * as T from 'three';
const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)),finite=Number.isFinite;
const seed=(id,j)=>{let h=j+17;for(const c of id)h=(Math.imul(h,31)+c.charCodeAt(0))|0;h=Math.imul(h^(h>>>15),2246822519);return ((h^(h>>>13))>>>0)/4294967296;};
const MAX_PARTS=24,MAX_STRUCTURES=64,STEP=1/60;
const inside=(q,x,z,r=0)=>x>=q.x0-r&&x<=q.x1+r&&z>=q.z0-r&&z<=q.z1+r;
const format=q=>[q.x,q.z,q.rx,q.ry,q.rz];
// Exact vertical support extent of a tilted fragment (Euler XYZ), so the
// visual slab rests on its lowest corner instead of clipping into the soil.
function halfY(q){
 const a=Math.cos(q.rx),b=Math.sin(q.rx),c=Math.cos(q.ry),d=Math.sin(q.ry),e=Math.cos(q.rz),f=Math.sin(q.rz);
 return .5*(Math.abs(a*f+b*e*d)*q.w+Math.abs(a*e-b*f*d)*q.h+Math.abs(b*c)*q.d);
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const sector=(x,z)=>Math.floor(x/8)+':'+Math.floor(z/8);
// Geometry-derived contacts, compiled only once at registration. No per-frame
// traversal of factory meshes (including their instanced geometry).
export function structureParts(nodes){
 const list=[],box=new T.Box3(),matrix=new T.Matrix4(),world=new T.Matrix4(),size=new T.Vector3(),center=new T.Vector3(),color=new T.Color();
 for(const root of nodes){
  root.updateWorldMatrix(true,true);
  function visit(o){
   if(!o.visible)return;
   if(o.isMesh&&!o.userData.terrain&&o.geometry&&o.material){
    const mat=Array.isArray(o.material)?o.material[0]:o.material;
    if(!mat.transparent||mat.opacity>=.7){
     if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();
     const count=o.isInstancedMesh?o.count:1;
     for(let j=0;j<count;j++){
      if(o.isInstancedMesh){o.getMatrixAt(j,matrix);world.multiplyMatrices(o.matrixWorld,matrix);}
      else world.copy(o.matrixWorld);
      box.copy(o.geometry.boundingBox).applyMatrix4(world);
      box.getSize(size);box.getCenter(center);
      // Skip flat pavement, decals, shadows and tiny decorative detail.
      if(![size.x,size.y,size.z,center.x,center.y,center.z].every(finite)||size.y<.12||size.x<.055||size.z<.055||box.max.y<.16)continue;
      const tint=mat.color?.getHex()??0x899084;
      if(o.isInstancedMesh&&o.instanceColor)o.getColorAt(j,color);else color.setHex(tint);
      list.push({x0:box.min.x,x1:box.max.x,z0:box.min.z,z1:box.max.z,y0:box.min.y,y1:box.max.y,
       x:center.x,y:center.y,z:center.z,w:size.x,h:size.y,d:size.z,color:color.getHex()});
     }
    }
   }
   for(const ch of o.children)visit(ch);
  }
  visit(root);
 }
 return list;
}
function fragmentSpecs(id,parts){
 // Spatially distributed samples of real parts, prioritizing their volume.
 // A large merged wall becomes multiple broken panels, not thousands of meshes.
 const pool=parts.filter(p=>p.y1>.25).sort((a,b)=>b.w*b.h*b.d-a.w*a.h*a.d);
 const result=[],used=new Set();
 for(let j=0;j<Math.min(MAX_PARTS,Math.max(6,pool.length*2));j++){
  const k=Math.min(pool.length-1,Math.floor(seed(id,j*7)*Math.min(pool.length,80))),p=pool[k];
  if(!p)break;
  const key=k+':'+j%3;if(used.has(key))continue;used.add(key);
  const x=p.x+(seed(id,j*7+1)-.5)*p.w*.65,z=p.z+(seed(id,j*7+2)-.5)*p.d*.65;
  result.push({x,y:clamp(p.y,.28,8),z,w:clamp(p.w*(.34+seed(id,j*7+3)*.40),.13,1.22),
   h:clamp(p.h*(.34+seed(id,j*7+4)*.40),.12,.65),d:clamp(p.d*(.34+seed(id,j*7+5)*.40),.13,1.20),color:p.color});
 }
 return result;
}
export function createSandboxDemolition(world,scene,height,saved=[]){
 const objects=new Map(),bins=new Map(),active=new Set(),old=new Map(),dirty=new Set();
 if(Array.isArray(saved))for(const row of saved.slice(0,MAX_STRUCTURES))if(Array.isArray(row)&&typeof row[0]==='string'&&row[0].length<100&&finite(row[1]))old.set(row[0],row);
 const geom=new T.BoxGeometry(),mat=new T.MeshStandardMaterial({roughness:.93,flatShading:true,vertexColors:false});
 // One pooled draw call even if every company has collapsed.
 const mesh=new T.InstancedMesh(geom,mat,MAX_STRUCTURES*MAX_PARTS);
 mesh.name='Sandbox · entulho físico';mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;scene.add(mesh);
 const pose=new T.Object3D(),tint=new T.Color();let carry=0,drawDirty=true;
 function index(o){
  for(const k of o.keys??[]){const a=bins.get(k);a?.delete(o);if(!a?.size)bins.delete(k);}
  const keys=new Set();
  const bounds=o.destroyed?o.debris.map(q=>({x0:q.x-q.r,x1:q.x+q.r,z0:q.z-q.r,z1:q.z+q.r})):o.parts;
  for(const p of bounds)for(let z=Math.floor(p.z0/8);z<=Math.floor(p.z1/8);z++)for(let x=Math.floor(p.x0/8);x<=Math.floor(p.x1/8);x++)keys.add(x+':'+z);
  for(const k of keys){let a=bins.get(k);if(!a)bins.set(k,a=new Set());a.add(o);}
  o.keys=keys;
 }
 function query(x,z,r=0){
  const a=new Set();
  for(let j=Math.floor((z-r)/8);j<=Math.floor((z+r)/8);j++)for(let i=Math.floor((x-r)/8);i<=Math.floor((x+r)/8);i++)for(const o of bins.get(i+':'+j)??[])a.add(o);
  return a;
 }
 function debrisAt(o,x,z,r){return o.debris.filter(q=>Math.hypot(q.x-x,q.z-z)<q.r+r);}
 function solids(o,x,z,r){
  return !o.destroyed&&(o.blocks?o.blocks(x,z,r):o.parts.some(q=>q.y0<1.85+height(x,z)&&q.y1>.16+height(x,z)&&inside(q,x,z,r)));
 }
 function blocks(x,z,r=.12,{rubble=true}={}){
  for(const o of query(x,z,r+1.2)){
   if(solids(o,x,z,r))return true;
   if(rubble&&o.destroyed&&debrisAt(o,x,z,r).some(q=>q.y-height(q.x,q.z)>.14||q.h>.30))return true;
  }
  return false;
 }
 function collapse(o,dir,restore=null){
  if(o.destroyed)return;
  o.damage=o.resistance;o.destroyed=true;
  for(const node of o.nodes)node.removeFromParent(); // Model updates cannot resurrect it.
  o.onDestroy?.(o);
  const restored=Array.isArray(restore)?restore:null;
  o.debris=o.spec.map((p,i)=>{
   const s=restored?.[i],valid=Array.isArray(s)&&s.length===5&&s.every(finite)&&world.idx(Math.round(s[0]),Math.round(s[1]))>=0;
   const x=clamp(valid?s[0]:p.x,0,world.W-1),z=clamp(valid?s[1]:p.z,0,world.H-1);
   const h=p.h,r=Math.min(.62,Math.max(p.w,p.d)*.45);
   const q={...p,x,z,r,rx:valid?s[2]:0,ry:valid?s[3]:seed(o.id,i+93)*6.28,rz:valid?s[4]:0,
    y:restored?height(x,z)+h*.5:Math.max(height(x,z)+h*.5,p.y),
    vx:restored?0:dir.x*(.4+seed(o.id,i+8)*1.0)+(seed(o.id,i+5)-.5)*1.3,
    vz:restored?0:dir.z*(.4+seed(o.id,i+9)*1.0)+(seed(o.id,i+6)-.5)*1.3,vy:restored?0:.5+seed(o.id,i)*1.2,
    spin:(seed(o.id,i+22)-.5)*4,rest:!!restored};
   if(q.rest)q.y=height(x,z)+halfY(q);else active.add(q);return q;
  });
  index(o);dirty.add(o);drawDirty=true;
 }
 function register({id,nodes,parts=null,blocks:collision=null,onDestroy=null,resistance=null}){
  if(objects.has(id))return objects.get(id);
  if(objects.size>=MAX_STRUCTURES)return null;
  const p=parts??structureParts(nodes);
  if(!p.length)return null;
  const bounds={x0:Math.min(...p.map(a=>a.x0)),x1:Math.max(...p.map(a=>a.x1)),z0:Math.min(...p.map(a=>a.z0)),z1:Math.max(...p.map(a=>a.z1))};
  const limit=resistance??clamp(1.25+Math.sqrt((bounds.x1-bounds.x0)*(bounds.z1-bounds.z0))*.27,1.35,4.7);
  const row=old.get(id),o={id,nodes,parts:p,bounds,blocks:collision,onDestroy,resistance:limit,damage:clamp(row?.[1]??0,0,limit),destroyed:false,debris:[],spec:fragmentSpecs(id,p)};
  if(row?.[3]&&Array.isArray(row[3])&&row[3].length<=MAX_PARTS&&row[3].every(q=>Array.isArray(q)&&q.length===7&&q.every(finite)&&q[3]>0&&q[3]<=1.22&&q[4]>0&&q[4]<=.65&&q[5]>0&&q[5]<=1.20)){o.spec=row[3].map(([x,y,z,w,h,d,color])=>({x,y,z,w,h,d,color}));}
  objects.set(id,o);index(o);
  if(row?.[1]>=limit||Array.isArray(row?.[2]))collapse(o,{x:0,z:0},row?.[2]??[]);
  return o;
 }
 function pushRubble(o,q,a,b,force){
  const d=dist(a,b);if(d<1e-6||force<.45)return false;
  const x=clamp(q.x+(b.x-a.x)*.94,0,world.W-1),z=clamp(q.z+(b.z-a.z)*.94,0,world.H-1);
  if(dist({x,z},b)<dist(q,b)-.00001)return false;
  for(const other of query(x,z,q.r+1))if(solids(other,x,z,q.r*.6))return false;
  q.x=x;q.z=z;q.ry+=d*.7;q.y=height(x,z)+halfY(q);q.rest=true;active.delete(q);drawDirty=true;dirty.add(o);index(o);return true;
 }
 // Front/rear chassis contact follows actual swept travel. A stopped tractor
 // can continue pushing, while a stationary or retreating vehicle does no damage.
 function hit(a,b,force,r=.33,{climbLimit=0}={}){
  if(![a.x,a.z,b.x,b.z,force,r].every(finite)||dist(a,b)<.00001)return {blocked:false,destroyed:[],pushed:0};
  const vx=b.x-a.x,vz=b.z-a.z,d=dist(a,b),out={blocked:false,destroyed:[],pushed:0};
  for(const o of query(b.x,b.z,r+1.4)){
   if(o.destroyed){
    for(const q of debrisAt(o,b.x,b.z,r)){
     if(q.rest&&q.y+halfY(q)-height(q.x,q.z)<=climbLimit)continue;
     if(dist(q,b)>dist(q,a)+.00001)continue;
     if(pushRubble(o,q,a,b,force))out.pushed++;else out.blocked=true;
    }
    continue;
   }
   if(!solids(o,b.x,b.z,r))continue;
   if(force<.28){out.blocked=true;continue;}
   // Energy of a moving heavy machine plus bounded load from sustained pushing.
   o.damage=Math.min(o.resistance,o.damage+Math.min(1.8,.045+force*force*.055));
   if(o.damage>=o.resistance){collapse(o,{x:vx/d,z:vz/d});out.destroyed.push(o.id);}
   out.blocked=true; // Never pass through the intact model in the impact frame.
  }
  return out;
 }
 function update(dt){
  carry+=Math.min(.09,Math.max(0,dt));
  while(carry>=STEP&&active.size){carry-=STEP;
   for(const q of active){
    q.vy-=8.7*STEP;
    const x=clamp(q.x+q.vx*STEP,0,world.W-1),z=clamp(q.z+q.vz*STEP,0,world.H-1);
    if([...query(x,z,q.r)].some(o=>solids(o,x,z,q.r*.45)&&!solids(o,q.x,q.z,q.r*.45))){q.vx*=-.18;q.vz*=-.18;}
    else {q.x=x;q.z=z;}q.y+=q.vy*STEP;
    q.rx+=q.spin*STEP;q.rz+=q.spin*.83*STEP;
    const floor=height(q.x,q.z)+halfY(q);
    if(q.y<=floor){q.y=floor;q.vy*=-.15;q.vx*=.48;q.vz*=.48;q.spin*=.45;if(Math.abs(q.vy)<.25){q.vy=q.vx=q.vz=0;q.rest=true;active.delete(q);}}
   }
   drawDirty=true;
  }
  if(!active.size)carry=0;
  if(drawDirty){
   let n=0;
   for(const o of objects.values())if(o.destroyed){
    index(o);
    for(const q of o.debris){pose.position.set(q.x,q.y,q.z);pose.rotation.set(q.rx,q.ry,q.rz);pose.scale.set(q.w,q.h,q.d);pose.updateMatrix();mesh.setMatrixAt(n,pose.matrix);mesh.setColorAt(n++,tint.setHex(q.color));}
   }
   mesh.count=n;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;dirty.clear();drawDirty=false;
  }
 }
 function terrainChanged(r){
  for(const o of objects.values())if(o.destroyed)for(const q of o.debris)if(q.rest&&q.x>=r.x-1&&q.x<=r.x+r.width&&q.z>=r.z-1&&q.z<=r.z+r.depth){q.y=height(q.x,q.z)+halfY(q);drawDirty=true;}
 }
 function restoreOrphans(){
  for(const [id,row] of old)if(id.startsWith('moenda:')&&!objects.has(id)&&Array.isArray(row[2])&&Array.isArray(row[3])&&row[3].length){
   const specs=row[3].filter(q=>Array.isArray(q)&&q.length===7&&q.every(finite)&&q[3]>0&&q[3]<=1.22&&q[4]>0&&q[4]<=.65&&q[5]>0&&q[5]<=1.20);
   if(specs.length!==row[3].length||specs.length>MAX_PARTS)continue;
   register({id,nodes:[],parts:specs.map(([x,y,z,w,h,d,color])=>({x,y,z,w,h,d,color,x0:x-w/2,x1:x+w/2,z0:z-d/2,z1:z+d/2,y0:y-h/2,y1:y+h/2}))});
  }
 }
 function nextId(prefix){let n=0;while(objects.has(prefix+':'+n)||old.has(prefix+':'+n)&&Array.isArray(old.get(prefix+':'+n)[2]))n++;return prefix+':'+n;}
 function unregister(id){const o=objects.get(id);if(!o||o.destroyed)return;for(const k of o.keys){bins.get(k)?.delete(o);if(!bins.get(k)?.size)bins.delete(k);}objects.delete(id);}
 function rubbleObstacles(x,z,r){return [...query(x,z,r+1.2)].flatMap(o=>o.destroyed?o.debris.filter(q=>Math.hypot(q.x-x,q.z-z)<=r+1.2):[]);}
 return {objects,register,unregister,blocks,rubbleObstacles,hit,update,terrainChanged,restoreOrphans,nextId,mesh,isDestroyed:id=>objects.get(id)?.destroyed===true,
  snapshot:()=>[...objects.values()].filter(o=>o.damage>0).map(o=>[o.id,o.damage,o.destroyed?o.debris.map(format):null,...(o.destroyed&&o.id.startsWith('moenda:')?[o.spec.map(p=>[p.x,p.y,p.z,p.w,p.h,p.d,p.color])]:[])])};
}
