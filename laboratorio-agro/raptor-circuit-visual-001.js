import * as T from 'three';
import {circuitAt,circuitToWorld} from './raptor-circuit-001.js?v=001';

export function addRaptorCircuit(scene,course){
 if(!course)return null;
 const root=new T.Group();root.name='Circuito off-road da Raptor';
 const pos=[],rgb=[],index=[],colors=[],cols=39,rows=60,soil=new T.Color(),rim=new T.Color(0x66593f);
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const u=-2.8+col/3,v=-1.7+row/3,p=circuitToWorld(course,u,v);
  const a=circuitAt(course,p.x,p.z),tone=.5+.5*Math.sin(u*6.8+v*19.9)*Math.sin(v*8.6-u*9.3);
  soil.setHex(a.ramp?0x96613a:0x866344).multiplyScalar(.83+.20*tone);
  if(!a.track)soil.lerp(rim,.83);
  if(a.track&&v>1&&v<12&&Math.abs(Math.abs(u)-.63)<.14)soil.multiplyScalar(.79);
  pos.push(p.x,.024+a.height,p.z);rgb.push(soil.r,soil.g,soil.b);colors.push(a.track);
 }
 for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){
  const k=j*cols+i,a=k,b=k+cols,c=k+1,d=b+1;
  if(colors[a]||colors[b]||colors[c])index.push(a,b,c);
  if(colors[c]||colors[b]||colors[d])index.push(c,b,d);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingSphere();
 root.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})));
 // Low dotted border markers visually trace the loop without collision.
 const stakes=new T.InstancedMesh(new T.CylinderGeometry(.039,.052,.31,6),new T.MeshStandardMaterial({color:0xc79c6b,roughness:1}),12);
 const o=new T.Object3D();let n=0;
 for(const [u,v] of [[-1.66,1.5],[1.66,1.5],[-1.62,5],[-1.65,9],[-1.65,13],[1.5,16.1],[4.5,16.95],[8.7,15.3],[9.65,12],[9.64,8],[9.48,4.5],[6.6,1.9]]){
  const q=circuitToWorld(course,u,v);
  o.position.set(q.x,.15+circuitAt(course,q.x,q.z).height,q.z);o.updateMatrix();stakes.setMatrixAt(n++,o.matrix);
 }
 stakes.instanceMatrix.needsUpdate=true;stakes.computeBoundingSphere();root.add(stakes);scene.add(root);return root;
}
