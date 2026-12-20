import * as T from 'three';
import {circuitAt,circuitToWorld,raptorLoopPoint} from './raptor-circuit-001.js?v=004';

export function raptorSteelDeck(course,rigid=false){
 const lp=[],ix=[],rows=rigid?96:72,cols=rigid?7:2;
 for(let j=0;j<=rows;j++){
  const angle=j/rows*2*Math.PI;
  const width=rigid?1.42+1.28*(.5-.5*Math.cos(angle)):.0+1.35;
  for(let k=0;k<cols;k++){
   const t=2*k/(cols-1)-1;
   const a=raptorLoopPoint(course,angle,t*width);
   if(rigid){
    // Soft bowl cross-section along the inverted surface. Raised shoulders
    // develop real side forces; the vehicle can still leave either edge.
    const bank=.42*t*t*(.5-.5*Math.cos(angle));
    a.y+=bank*Math.cos(angle);
    a.x-=course.dx*bank*Math.sin(angle);a.z-=course.dz*bank*Math.sin(angle);
   }
   lp.push(a.x,.025+a.y,a.z);
   if(j&&k){const i=j*cols+k;ix.push(i-cols-1,i-1,i-cols,i-cols,i-1,i);}
  }
 }
 return {vertices:new Float32Array(lp),index:new Uint32Array(ix)};
}

export function addRaptorCircuit(scene,course,rigid=false){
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
 // Steel ribbon with a lateral offset, curbs, and two braced supports.
 const {vertices:lp,index:ix}=raptorSteelDeck(course,rigid);
 const deck=new T.BufferGeometry();deck.setAttribute('position',new T.Float32BufferAttribute(lp,3));
 deck.setIndex(new T.BufferAttribute(ix,1));deck.computeVertexNormals();const loopMesh=new T.Mesh(deck,new T.MeshStandardMaterial({color:0x594d3e,roughness:.87,side:T.DoubleSide}));
 loopMesh.name='Looping de aço';root.add(loopMesh);
 const curbMat=new T.MeshStandardMaterial({color:0xe9a643,roughness:.83});
 for(const side of [-1,1]){
  const p=[];for(let i=0;i<=72;i++){
   const angle=i/72*2*Math.PI,width=rigid?1.42+1.28*(.5-.5*Math.cos(angle)):1.37;
   const a=raptorLoopPoint(course,angle,side*width);
   const b=rigid?.42*(.5-.5*Math.cos(angle)):0;
   p.push(new T.Vector3(a.x-course.dx*b*Math.sin(angle),a.y+.025+b*Math.cos(angle),a.z-course.dz*b*Math.sin(angle)));
  }
  root.add(new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p),72,.075,5,false),curbMat));
 }
 const arrows=[];
 for(const v of [10,14,18,22]){
  for(const [u,d] of [[17,v-.4],[19,v-.4],[18,v+.60],[17.5,v-.4],[18,v+.10],[18.5,v-.4]]){
   const a=circuitToWorld(course,u,d);arrows.push(a.x,.041,a.z);
  }
 }
 const arrowsGeo=new T.BufferGeometry();arrowsGeo.setAttribute('position',new T.Float32BufferAttribute(arrows,3));
 const ar=[];for(let i=0;i<arrows.length/3;i+=6)ar.push(i,i+3,i+4,i,i+4,i+2,i+2,i+4,i+1,i+1,i+4,i+5);
 arrowsGeo.setIndex(ar);arrowsGeo.computeVertexNormals();
 root.add(new T.Mesh(arrowsGeo,new T.MeshBasicMaterial({color:0xead2a1,side:T.DoubleSide})));
 const standMat=new T.MeshStandardMaterial({color:0x4a4b48,roughness:.87});
 const beam=(a,b,w)=>{const m=new T.Mesh(new T.BoxGeometry(w,a.distanceTo(b),w),standMat);
  m.position.copy(a).lerp(b,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize());root.add(m);};
 for(const e of [-1.64,1.64])for(const angle of [Math.PI*.73,Math.PI*1.27]){
  const a=raptorLoopPoint(course,angle,e),b=raptorLoopPoint(course,angle,e*1.68);
  beam(new T.Vector3(a.x,a.y,a.z),new T.Vector3(b.x,0,b.z),.23);
 }
 stakes.instanceMatrix.needsUpdate=true;stakes.computeBoundingSphere();root.add(stakes);scene.add(root);return root;
}
