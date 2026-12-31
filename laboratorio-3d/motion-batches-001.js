import * as T from 'three';

// Keep the original pivots and animation code. Only combine rigid parts whose
// geometry never changes. The factory group uses world coordinates.
export function createMotionBatches(parent,indicatorMaterials){
 const batches=[];
 function clear(){
  for(const b of batches){
   for(const {source} of b.parts)source.layers.enable(0);
   b.mesh.removeFromParent();b.mesh.dispose();
  }
  batches.length=0;
 }
 function build(animations){
  clear();
  const groups=new Map();
  for(const a of animations){
   const id=a.root?.userData.machineIndex;
   if(!Number.isInteger(id))continue;
   const {x,z}=a.root.position,sector=Math.floor(x/16)+':'+Math.floor(z/16);
   function add(source,indicator=false){
    if(!source.isMesh||source.isInstancedMesh||source.layers.mask!==1||
       !source.material?.isMeshStandardMaterial||source.material.transparent||
       source===a.piece||source.name==='spark')return;
    const key=sector+':'+source.geometry.id+':'+(indicator?'signal':source.material.id);
    let group=groups.get(key);
    if(!group){
     group={parts:[],bounds:new T.Box3(),indicator};
     groups.set(key,group);
    }
    group.parts.push({source,id,root:a.root});
    group.bounds.expandByPoint(a.root.position);
   }
   if(a.type==='assembler'){
    for(const arm of a.arms)arm.traverse(o=>add(o));
    a.table.traverse(o=>add(o));
   }
   if(a.type==='industrial'&&!a.gridKit)for(const f of a.fx||[]){
    if(['spin','press','arm'].includes(f.kind))f.o.traverse(o=>add(o));
    else if((f.kind==='stock'||f.kind==='led')&&indicatorMaterials.includes(f.o.material))add(f.o,true);
   }
  }
  for(const {parts,bounds,indicator} of groups.values()){
   if(parts.length<(indicator?4:2))continue;
   const first=parts[0].source;
   // Five cells cover the full travel of the long inserter, arms and presses.
   const sphere=bounds.getBoundingSphere(new T.Sphere());sphere.radius+=5;
   for(const {source} of parts)source.layers.disable(0);
   for(const material of indicator?indicatorMaterials:[first.material]){
    const mesh=new T.InstancedMesh(first.geometry,material,parts.length);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.boundingSphere=sphere.clone();
    mesh.userData.beltInstanceCells=[];
    mesh.count=0;
    // Indicators start as emissive meshes and never cast a shadow.
    if(indicator)mesh.userData.skipShadow=true;
    parent.add(mesh);
    batches.push({mesh,parts,indicator});
   }
  }
 }
 function shown(source,root){
  for(let o=source;o;o=o.parent){
   if(!o.visible)return false;
   if(o===root)return true;
  }
  return false;
 }
 // The scene hook runs after world matrices are current and before both passes.
 function sync(){
  for(const {mesh,parts,indicator} of batches){
   const ids=mesh.userData.beltInstanceCells,attr=mesh.instanceMatrix,data=attr.array;
   let count=0,changed=false;
   for(const {source,id,root} of parts){
    if((indicator&&source.material!==mesh.material)||!shown(source,root))continue;
    const matrix=source.matrixWorld.elements,offset=count*16;
    for(let j=0;j<16;j++){
     if(data[offset+j]!==Math.fround(matrix[j])){
      data.set(matrix,offset);changed=true;break;
     }
    }
    ids[count++]=id;
   }
   ids.length=count;mesh.count=count;mesh.visible=count>0;
   if(changed)attr.needsUpdate=true;
  }
 }
 return {build,sync,clear};
}
