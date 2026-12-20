import * as T from 'three';
import {circuitAt,circuitToWorld} from './raptor-circuit-001.js?v=002';

export function addRaptorCircuit(scene,course){
 if(!course)return null;
 const root=new T.Group();root.name='Circuito de motocross da Raptor';
 const pos=[],rgb=[],index=[],colors=[],cols=77,rows=97,soil=new T.Color(),rim=new T.Color(0x65593c),stone=new T.Color(0x77736b);
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const u=-5+col/2,v=-2.5+row/2,p=circuitToWorld(course,u,v);
  const a=circuitAt(course,p.x,p.z),tone=.5+.5*Math.sin(u*7.8+v*13.2)*Math.sin(v*5.6-u*9.3);
  soil.setHex(a.ramp?0x986a46:0x886344).multiplyScalar(.83+.20*tone);
  if(!a.track)soil.lerp(rim,.83);
  if(a.rock>.06)soil.lerp(stone,Math.min(.9,a.rock*3.2));
  if(a.track&&v>2&&v<11&&Math.abs(Math.abs(u)-.65)<.18)soil.multiplyScalar(.76);
  pos.push(p.x,.025+a.height,p.z);rgb.push(soil.r,soil.g,soil.b);colors.push(a.track);
 }
 for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){
  const k=j*cols+i,a=k,b=k+cols,c=k+1,d=b+1;
  if(colors[a]||colors[b]||colors[c])index.push(a,b,c);
  if(colors[c]||colors[b]||colors[d])index.push(c,b,d);
 }
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
 geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));geo.setIndex(index);geo.computeVertexNormals();geo.computeBoundingSphere();
 root.add(new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:1,side:T.DoubleSide})));
 const markers=[[-1.95,1],[1.95,1],[-1.83,5],[1.83,5],[-1.94,9],[-3.9,20],[.1,23],[-3.9,26],[2.4,32],
  [3.2,38],[9,44],[15,44],[21,43],[28,35],[30.7,28],[26.7,26],[30.7,23],[30.7,18],[30.8,14],[27.1,12],
  [26,4],[20,2.2],[14,3],[8,5]];
 const stakes=new T.InstancedMesh(new T.CylinderGeometry(.046,.063,.45,7),new T.MeshStandardMaterial({color:0xefb277,roughness:1}),markers.length);
 const o=new T.Object3D();let n=0;
 for(const [u,v] of markers){
  const q=circuitToWorld(course,u,v);o.position.set(q.x,.22+circuitAt(course,q.x,q.z).height,q.z);o.updateMatrix();stakes.setMatrixAt(n++,o.matrix);
 }
 stakes.instanceMatrix.needsUpdate=true;stakes.computeBoundingSphere();root.add(stakes);scene.add(root);return root;
}
