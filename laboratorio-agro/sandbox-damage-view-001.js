import * as T from 'three';
const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
const sane=n=>Number.isFinite(n);
const axes=[[-1,0],[1,0],[0,1],[0,-1]];
// A single continuous displacement field in vehicle-local space: body panels,
// fenders, wheels and glazing deform in the same direction instead of flattening
// the entire model. Original shared buffers are never mutated.
export function dentPoint(p,box,zones,out){
 const c=box.getCenter(_center),s=box.getSize(_size);
 const x=(p.x-c.x)/Math.max(.12,s.x*.5),z=(p.z-c.z)/Math.max(.12,s.z*.5),y=clamp((p.y-box.min.y)/Math.max(.1,s.y));
 out.copy(p);
 for(let i=0;i<4;i++){
  const level=clamp(zones[i]/.72),[u,v]=axes[i],along=u*x+v*z,cross=v*x-u*z;
  const w=level*clamp((along-.02)/.98)**1.25;if(w<.001)continue;
  const crease=Math.sin(cross*5.2+y*4.8+i*1.8),fold=Math.sin(cross*8-y*4+i);
  // Retain firm wheel/track contact at the bottom; collapse the struck side
  // inward, with a local twist and buckling of the upper panels.
  out.x+=(-u*s.x*.25+v*s.x*.065*crease)*w;
  out.z+=(-v*s.z*.23+u*s.z*.055*crease)*w;
  out.y+=s.y*(-.19+.105*fold)*w*Math.sin(y*Math.PI*.75);
 }
 out.y=Math.max(box.min.y,out.y);
 return out;
}
const _center=new T.Vector3(),_size=new T.Vector3();
const v0=new T.Vector3(),v1=new T.Vector3(),v2=new T.Vector3(),v3=new T.Vector3();
function collect(root){
 root.updateWorldMatrix(true,true);
 const inv=root.matrixWorld.clone().invert(),box=new T.Box3(),list=[],shellOnly=root.userData.damagePolicy==='shell-only';
 function visit(node,path,hidden){
  if(hidden||node!==root&&(!node.visible||/piloto|luvas e braços/i.test(node.name)))return;
  const g=node.geometry,m=node.material;
  if(node.isMesh&&!node.isInstancedMesh&&g?.attributes.position&&!Array.isArray(m)&&m&&(!shellOnly||node.userData.damagePanel===true)){
   if(!g.boundingBox)g.computeBoundingBox();
   const local=inv.clone().multiply(node.matrixWorld),b=g.boundingBox.clone().applyMatrix4(local);
   if(!b.isEmpty()&&[b.min.x,b.min.y,b.min.z,b.max.x,b.max.y,b.max.z].every(sane)){
    list.push({node,g,m,local,b,path});box.union(b);
   }
  }
  for(let i=0;i<node.children.length;i++)visit(node.children[i],path+'/'+i,false);
 }
 visit(root,'',false);return {box,list};
}
const vertex=(g,i,out)=>out.fromBufferAttribute(g.attributes.position,i);
function triVertex(g,i){return g.index?g.index.getX(i):i;}
function count(g){return Math.floor((g.index?.count??g.attributes.position.count)/3);}
function triCenter(item,t,out){
 const {g,local}=item,k=t*3;
 return out.copy(vertex(g,triVertex(g,k),v1)).add(vertex(g,triVertex(g,k+1),v2)).add(vertex(g,triVertex(g,k+2),v3)).multiplyScalar(1/3).applyMatrix4(local);
}
// Select patches of nearby real triangles, not substitute generic cubes.
// Limit shard size so a merged material batch never detaches the whole machine.
function chooseParts(list,box,zones){
 const c=box.getCenter(new T.Vector3()),s=box.getSize(new T.Vector3()),side=zones.indexOf(Math.max(...zones)),[u,v]=axes[side],best=[];
 for(const item of list){
  if(item.m.transparent||count(item.g)<6||count(item.g)>30000)continue;
  const n=count(item.g);
  for(let t=0;t<n;t+=Math.max(1,Math.ceil(n/180))){
   const p=triCenter(item,t,v0),edge=u*(p.x-c.x)/Math.max(.1,s.x*.5)+v*(p.z-c.z)/Math.max(.1,s.z*.5),y=(p.y-box.min.y)/Math.max(.1,s.y);
   if(edge<.32||y<.18)continue;
   const a=vertex(item.g,triVertex(item.g,t*3),v1).applyMatrix4(item.local),b=vertex(item.g,triVertex(item.g,t*3+1),v2).applyMatrix4(item.local),d=vertex(item.g,triVertex(item.g,t*3+2),v3).applyMatrix4(item.local);
   const area=b.sub(a).cross(d.sub(a)).length()*.5;
   if(area<.0015||area>Math.max(.18,s.x*s.z*.2))continue;
   const score=edge*.65+y*.16+Math.min(.65,area*.85);
   best.push({item,t,score,p:p.clone()});
  }
 }
 best.sort((a,b)=>b.score-a.score);
 const parts=[],used=new Set();
 for(const q of best){
  if(parts.length>=3)break;
  if(parts.some(p=>p.center.distanceTo(q.p)<Math.min(.42,Math.max(s.x,s.z)*.24)))continue;
  const {item,t,p}=q,ids=[];
  const range=Math.max(.14,Math.min(.43,Math.max(s.x,s.z)*.17));
  for(let j=Math.max(0,t-24);j<Math.min(count(item.g),t+25);j++){
   if(used.has(item.path+':'+j)||triCenter(item,j,v0).distanceTo(p)>range)continue;
   // Keep whole nearby faces and never remove an entire tiny mesh.
   ids.push(j);if(ids.length>=14||ids.length>=count(item.g)*.45)break;
  }
  if(!ids.length)continue;
  for(const j of ids)used.add(item.path+':'+j);
  parts.push({path:item.path,tri:ids,center:p.clone()});
 }
 return parts;
}
const validPart=p=>p&&typeof p.path==='string'&&p.path.length<180&&Array.isArray(p.tri)&&p.tri.length<=14&&p.tri.every(i=>Number.isInteger(i)&&i>=0);
const supportPoint=new T.Vector3(),supportRotation=new T.Matrix4();
function restingY(mesh,ground){
 supportRotation.makeRotationFromEuler(mesh.rotation);const a=mesh.geometry.attributes.position;let highest=-Infinity;
 for(let i=0;i<a.count;i++){supportPoint.fromBufferAttribute(a,i).applyMatrix4(supportRotation);highest=Math.max(highest,ground(mesh.position.x+supportPoint.x,mesh.position.z+supportPoint.z)-supportPoint.y);}
 return highest+.012;
}
function makeShard(root,item,part,geo,scene,zone,ground,restored){
 const idx=part.tri.filter(i=>i<count(geo)),positions=[],colors=[],uv=[],at=geo.attributes;
 if(!idx.length)return null;
 const center=new T.Vector3(),tmp=new T.Vector3();
 for(const t of idx)for(let k=0;k<3;k++){
  const i=triVertex(geo,t*3+k);
  const p=vertex(geo,i,tmp).applyMatrix4(item.node.matrixWorld);positions.push(p.x,p.y,p.z);center.add(p);
  if(at.color)colors.push(at.color.getX(i),at.color.getY(i),at.color.getZ(i));
  if(at.uv)uv.push(at.uv.getX(i),at.uv.getY(i));
 }
 center.multiplyScalar(1/(positions.length/3));
 for(let i=0;i<positions.length;i+=3){positions[i]-=center.x;positions[i+1]-=center.y;positions[i+2]-=center.z;}
 const g=new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(positions,3));
 if(colors.length)g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
 if(uv.length)g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.computeVertexNormals();g.computeBoundingBox();
 const m=item.m.clone();m.side=T.DoubleSide;
 const mesh=new T.Mesh(g,m);mesh.name='Fragmento de veículo';scene.add(mesh);mesh.position.copy(center);
 const half=g.boundingBox.getSize(new T.Vector3()).multiplyScalar(.5),radius=Math.max(.035,Math.min(.45,half.length()));
 const axis=axes[zone],dir=new T.Vector3(axis[0],0,axis[1]).transformDirection(root.matrixWorld);
 const v=new T.Vector3(dir.x*(.55+idx.length*.025),.65+idx.length*.035,dir.z*(.55+idx.length*.025));
 const saved=part.pose;
 if(restored&&Array.isArray(saved)&&saved.length===6&&saved.every(sane)){
  mesh.position.set(saved[0],saved[1],saved[2]);mesh.rotation.set(saved[3],saved[4],saved[5]);
  mesh.position.y=restingY(mesh,ground);v.set(0,0,0);
 }else if(restored){mesh.position.addScaledVector(dir,.3);mesh.position.y=restingY(mesh,ground);v.set(0,0,0);}
 return {mesh,part,v,radius,age:restored?3:0};
}
export function createDamageView(scene=null,ground=()=>0){
 const models=new Map(),shards=new Map(),active=new Set();
 function discard(id){
  for(const p of shards.get(id)??[]){active.delete(p);p.mesh.removeFromParent();p.mesh.geometry.dispose();p.mesh.material.dispose();}
  shards.delete(id);
 }
 function restore(id){
  const model=models.get(id);if(!model)return;
  for(const {node,g,clone} of model.modified){if(node.geometry===clone)node.geometry=g;clone.dispose();}
  models.delete(id);
 }
 function apply(id,root,r){
  if(!root)return;
  if(!r){restore(id);discard(id);return;}
  const step=Math.ceil(r.total*5),old=models.get(id);
  if(old?.root===root&&old.step===step&&old.broken===(r.total>=1)&&old.zone===r.zones.indexOf(Math.max(...r.zones)))return;
  restore(id);
  const shellOnly=root.userData.damagePolicy==='shell-only';
  // Older saves can contain arbitrary triangle fragments from hydraulic
  // cylinders, tracks and bucket mounts. Never replay those paths against
  // the new explicitly cosmetic panel set. Damage severity is conserved.
  const legacyShell=shellOnly&&r.viewVersion!==2&&Array.isArray(r.parts);
  if(shellOnly&&r.viewVersion!==2){r.parts=null;r.viewVersion=2;discard(id);}
  const {box,list}=collect(root);if(box.isEmpty())return;
  const zone=r.zones.indexOf(Math.max(...r.zones)),modified=[],effective=r.total>=1&&Math.max(...r.zones)>0?r.zones.map(n=>n*Math.max(1,.72/Math.max(...r.zones))):r.zones,targetScene=scene??root.parent;
  // Legacy saves contain no impact direction: use the recorded default zone.
  const restored=Array.isArray(r.parts)||legacyShell;
  if(shellOnly&&Array.isArray(r.parts)){
   const allowed=new Map(list.map(item=>[item.path,count(item.g)]));
   const safe=r.parts.filter(p=>validPart(p)&&allowed.has(p.path)&&p.tri.every(t=>t<allowed.get(p.path)));
   if(safe.length!==r.parts.length){r.parts=safe;discard(id);}
  }
  if(r.total>=1&&(!Array.isArray(r.parts)||shellOnly&&!r.parts.length))r.parts=chooseParts(list,box,r.zones).map(({path,tri})=>({path,tri}));
  const parts=(r.parts??[]).filter(validPart).slice(0,3),spawn=r.total>=1&&targetScene&&!shards.has(id),created=[];
  for(const item of list){
   const {node,g,local}=item,inv=local.clone().invert(),a=g.attributes.position;
   let clone=null;
   for(let i=0;i<a.count;i++){
    vertex(g,i,v0).applyMatrix4(local);dentPoint(v0,box,effective,v1);
    if(shellOnly){const length=v1.distanceTo(v0),limit=.145;if(length>limit)v1.sub(v0).multiplyScalar(limit/length).add(v0);}
    if(v1.distanceToSquared(v0)<1e-10)continue;
    if(!clone)clone=g.clone();
    v1.applyMatrix4(inv);clone.attributes.position.setXYZ(i,v1.x,v1.y,v1.z);
   }
   const selected=parts.filter(p=>p.path===item.path&&p.tri.every(t=>t<count(g)));
   if(selected.length&&!clone)clone=g.clone();
   if(clone){
    clone.attributes.position.needsUpdate=true;clone.computeVertexNormals();clone.computeBoundingBox();clone.computeBoundingSphere();
    if(selected.length){
     if(spawn)for(const part of selected){const shard=makeShard(root,item,part,clone,targetScene,zone,ground,restored);if(shard){created.push(shard);if(shard.age<3)active.add(shard);}}
     const lost=new Set(selected.flatMap(p=>p.tri)),index=[];
     for(let t=0;t<count(g);t++)if(!lost.has(t))for(let k=0;k<3;k++)index.push(triVertex(g,t*3+k));
     clone.setIndex(index);clone.clearGroups(); // only single-material meshes are collected
    }
    node.geometry=clone;modified.push({node,g,clone});
   }
  }
  if(spawn){shards.set(id,created);for(const q of created)remember(q);}
  models.set(id,{root,step,zone,broken:r.total>=1,modified});
 }
 function remember(q){const p=q.mesh.position,r=q.mesh.rotation;q.part.pose=[p.x,p.y,p.z,r.x,r.y,r.z];}
 function update(dt){
  const t=clamp(dt,0,.055);
  for(const p of active){
   const m=p.mesh;p.age+=t;p.v.y-=9.81*t;m.position.addScaledVector(p.v,t);
   m.rotation.x+=t*2.4;m.rotation.z+=t*1.7;
   const base=restingY(m,ground);
   if(m.position.y<=base){m.position.y=base;p.v.y=Math.abs(p.v.y)*.19;p.v.x*=.58;p.v.z*=.58;}
   if(p.age>=2.8||m.position.y<=base+.01&&p.v.lengthSq()<.04){m.position.y=base;active.delete(p);}
   remember(p);
  }
 }
 return {apply,update,repair(id){restore(id);discard(id);},shards};
}
