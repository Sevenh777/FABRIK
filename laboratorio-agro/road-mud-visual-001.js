import * as T from 'three';
import {mudCoordinates} from './road-mud-001.js?v=001';

const segments=22;
export function addRoadMud(scene,patches){
 const verts=[],cols=[],indices=[],color=new T.Color();
 function blob(p,along,cross,l,w,height,edge,center,seed){
  const offset=verts.length/3,point=mudCoordinates(p,along,cross);
  verts.push(point.x,height,point.z);color.setHex(center);cols.push(color.r,color.g,color.b);
  for(let j=0;j<segments;j++){
   const angle=j*Math.PI*2/segments,irregular=.96+.06*Math.sin(5*angle+seed)+.035*Math.cos(9*angle-seed);
   const q=mudCoordinates(p,along+Math.cos(angle)*l*irregular,cross+Math.sin(angle)*w*irregular);
   verts.push(q.x,height,q.z);color.setHex(edge).lerp(new T.Color(center),.10+.18*Math.cos(3*angle+seed)**2);
   cols.push(color.r,color.g,color.b);
   indices.push(offset,offset+1+j,offset+1+(j+1)%segments);
  }
 }
 for(const [i,p] of patches.entries()){
  blob(p,0,0,p.halfLength,p.halfWidth,.043,0x856845,0x553627,i);
  blob(p,-.30,-p.side*.10,p.halfLength*.69,p.halfWidth*.64,.044,0x664735,0x432b22,i+5);
  blob(p,.47,p.side*.19,p.halfLength*.55,p.halfWidth*.29,.045,0x433b2e,0x766d54,i+1);
  blob(p,-.76,-p.side*.28,p.halfLength*.34,p.halfWidth*.20,.046,0x514535,0x9b9074,i+4);
 }
 if(!patches.length)return null;
 const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setAttribute('color',new T.Float32BufferAttribute(cols,3));
 geo.setIndex(indices);geo.computeBoundingSphere();
 const group=new T.Group();group.name='Trechos de lama do Agro';
 group.add(new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
 // Two small signs face the approaches. One batch each for posts and faces.
 const canvas=document.createElement('canvas');canvas.width=128;canvas.height=96;
 const ctx=canvas.getContext('2d');if(ctx){
  ctx.fillStyle='#ffc467';ctx.fillRect(0,0,128,96);
  ctx.strokeStyle='#4b3224';ctx.lineWidth=7;ctx.strokeRect(6,6,116,84);
  ctx.fillStyle='#37261d';ctx.textAlign='center';ctx.font='bold 28px sans-serif';ctx.fillText('LAMA',64,41);
  ctx.font='bold 16px sans-serif';ctx.fillText('ATENÇÃO',64,68);
  const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace;
  const boards=new T.InstancedMesh(new T.PlaneGeometry(.86,.64),new T.MeshBasicMaterial({map:tex,side:T.DoubleSide}),patches.length*2);
  const posts=new T.InstancedMesh(new T.BoxGeometry(.075,1.23,.075),new T.MeshStandardMaterial({color:0x69523a}),patches.length*2);
  const o=new T.Object3D();let n=0;
  for(const p of patches)for(const side of [-1,1]){
   const q=mudCoordinates(p,(p.halfLength+1.50)*side,1.45*side);
   o.position.set(q.x,.615,q.z);o.rotation.y=p.axis==='z'?0:Math.PI*.5;o.updateMatrix();posts.setMatrixAt(n,o.matrix);
   o.position.y=1.18;o.updateMatrix();boards.setMatrixAt(n++,o.matrix);
  }
  boards.instanceMatrix.needsUpdate=posts.instanceMatrix.needsUpdate=true;
  boards.computeBoundingSphere();posts.computeBoundingSphere();group.add(boards,posts);
 }
 scene.add(group);return group;
}
