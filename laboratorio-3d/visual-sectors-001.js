// Broad-phase for visual animation/cargo only; leaves retain the exact original bounds.
export function createVisualSectorQuery(THREE,width,height){
 const frustum=new THREE.Frustum(),projection=new THREE.Matrix4(),previous=new Float64Array(16);
 let valid=false,lastOutput=null;
 const bounds=(x0,z0,x1,z1)=>new THREE.Box3(
  new THREE.Vector3(x0*8-3,-2,z0*8-3),new THREE.Vector3((x1-1)*8+11,8,(z1-1)*8+11));
 function build(x0,z0,x1,z1){
  const box=bounds(x0,z0,x1,z1);
  if(x1-x0===1&&z1-z0===1)return {box,key:x0+':'+z0};
  const children=[],xs=x1-x0>1?[x0,(x0+x1)>>1,x1]:[x0,x1],
   zs=z1-z0>1?[z0,(z0+z1)>>1,z1]:[z0,z1];
  for(let j=1;j<zs.length;j++)for(let i=1;i<xs.length;i++)children.push(build(xs[i-1],zs[j-1],xs[i],zs[j]));
  return {box,children};
 }
 const root=build(0,0,Math.ceil(width/8),Math.ceil(height/8));
 const api={frustum,leafTests:0,nodeTests:0,update(camera,out){
  camera.updateMatrixWorld(true);
  projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse);
  api.leafTests=api.nodeTests=0;
  const values=projection.elements;
  if(valid&&out===lastOutput&&values.every((v,i)=>v===previous[i]))return;
  previous.set(values);valid=true;lastOutput=out;
  frustum.setFromProjectionMatrix(projection);out.clear();visit(root,out);
 }};
 function visit(n,out){
  if(n.children)api.nodeTests++;else api.leafTests++;
  if(!frustum.intersectsBox(n.box))return;
  if(n.children){for(const child of n.children)visit(child,out);}
  else out.add(n.key);
 }
 return api;
}
