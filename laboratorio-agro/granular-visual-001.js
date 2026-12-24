import * as T from 'three';
export function makeGranularView(scene,capacity=216){
 const geom=new T.IcosahedronGeometry(1,0),material=new T.MeshStandardMaterial({roughness:1,flatShading:true});
 let mesh;const o=new T.Object3D(),p=new T.Vector3(),c=new T.Color();
 const colors=[0x81532c,0x59381f,0x92613b,0x6d4427,0xaa7646];
 function allocate(n){
  if(mesh){mesh.removeFromParent();mesh.dispose();}
  capacity=n;mesh=new T.InstancedMesh(geom,material,n);
  for(let i=0;i<n;i++)mesh.setColorAt(i,c.setHex(colors[i%colors.length]));
  mesh.name='Terra granular';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0;mesh.frustumCulled=false;scene.add(mesh);
 }
 allocate(capacity);
 return {update(held,loose,bucket,excavator=[],digBucket=null,extra=[]){
  const total=(bucket?held.length:0)+(digBucket?excavator.length:0)+loose.length+extra.reduce((a,[frame,load])=>a+(frame?load.length:0),0);
  if(total>capacity)allocate(Math.max(total,capacity*2));
  let n=0;
  function draw(g,matrix){
   p.set(g.x,g.y,g.z);if(matrix)p.applyMatrix4(matrix);
   const s=.036+(n%5)*.004;
   o.position.copy(p);o.rotation.set(g.x*3,g.z*2,g.y*5);o.scale.set(s*1.22,s*.94,s*1.18);o.updateMatrix();
   mesh.setMatrixAt(n++,o.matrix);
  }
  if(bucket){bucket.updateWorldMatrix(true,false);for(const g of held)draw(g,bucket.matrixWorld);}
  if(digBucket){digBucket.updateWorldMatrix(true,false);for(const g of excavator)draw(g,digBucket.matrixWorld);}
  for(const [frame,load] of extra)if(frame){frame.updateWorldMatrix(true,false);for(const g of load)draw(g,frame.matrixWorld);}
  for(const g of loose)draw(g,null);
  mesh.count=n;if(n)mesh.instanceMatrix.needsUpdate=true;
 },dispose(){mesh.dispose();geom.dispose();material.dispose();mesh.removeFromParent();}};
}
