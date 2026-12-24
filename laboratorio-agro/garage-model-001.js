import * as T from 'three';
import {GARAGE_SIZE,garageBays} from './garage-001.js?v=002';
export function createGarageModel(scene,site,height){
 const group=new T.Group();group.name='Garagem FABRIK AGRO';group.position.set(site.x,0,site.z);scene.add(group);
 const m=(color)=>new T.MeshStandardMaterial({color,roughness:.83,flatShading:true}),metal=m(0x4b625c),roof=m(0x536c66),beam=m(0x263b36),yellow=m(0xcba447),concrete=m(0x8e8f83),white=m(0xe3e2ce);
 const geo=new T.BoxGeometry(),posts=[],structure=new T.Group(),markings=new T.Group();group.add(structure,markings);
 function box(parent,mat,x,y,z,w,h,d){const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o;}
 // Thin individual terrain-following slabs mark the real bays. No giant
 // flat collider or roof at ground level.
 for(const q of garageBays(site)){
  const x=q.x-site.x,z=q.z-site.z,half=q.plane?3.6:1.75;
  for(let v=-3;v<=3;v++)for(let u=-Math.floor(half);u<=Math.floor(half);u++){
   const y=height(q.x+u,q.z+v);box(markings,concrete,x+u,y+.018,z+v,.99,.026,.99).userData.terrain=true;
  }
  for(const side of [-1,1])for(let v=-3;v<=3;v++)box(markings,yellow,x+half*side,height(q.x+half*side,q.z+v)+.042,z+v,.07,.025,.92).userData.terrain=true;
 }
 function shelter(x0,x1,z0,z1){
  const y=4.65+Math.max(height(site.x+x0,site.z+z0),height(site.x+x1,site.z+z1));
  for(const x of [x0,x1])for(const z of [z0,z1]){
   const h=height(site.x+x,site.z+z);const post=box(structure,beam,x,(y+h)*.5,z,.27,y-h,.27);posts.push(post);
   box(structure,concrete,x,h+.19,z,.48,.38,.48);
  }
  for(const z of [z0,z1])box(structure,metal,(x0+x1)*.5,y-.18,z,x1-x0+.36,.29,.25);
  for(let x=x0;x<x1;x+=.8)box(structure,roof,x+.4,y,z0+(z1-z0)*.5,.78,.12,z1-z0+.60);
  for(let x=x0+1;x<x1;x+=4){box(structure,beam,x,y-.34,(z0+z1)*.5,.16,.25,z1-z0);box(structure,white,x,y-.52,(z0+z1)*.5,1.16,.06,.14);}
 }
 // Open-ended sheds with no central posts blocking the machinery.
 shelter(.2,23.8,.1,7.7);shelter(.2,19.8,13.3,20.9);
 const pads=[];
 // Batch the individual slabs and markings into two draw calls.
 for(const mat of [concrete,yellow]){const parts=markings.children.filter(q=>q.material===mat),batch=new T.InstancedMesh(geo,mat,parts.length);parts.forEach((q,i)=>{q.updateMatrix();batch.setMatrixAt(i,q.matrix);markings.remove(q);});batch.userData.terrain=true;markings.add(batch);pads.push({batch,parts:parts.map(q=>({x:q.position.x,z:q.position.z,offset:q.position.y-height(site.x+q.position.x,site.z+q.position.z),scale:q.scale.clone()}))});}
 const sign=box(structure,metal,12,4.99,7.77,8,.75,.13);
 if(typeof document!=='undefined'){
  const c=document.createElement('canvas');c.width=512;c.height=64;const ctx=c.getContext('2d');if(ctx){ctx.fillStyle='#314a42';ctx.fillRect(0,0,512,64);ctx.fillStyle='#e6dfc8';ctx.font='bold 42px sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('GARAGEM AGRO',256,32);
   const tex=new T.CanvasTexture(c);tex.colorSpace=T.SRGBColorSpace;const plate=new T.Mesh(new T.PlaneGeometry(7.9,.71),new T.MeshBasicMaterial({map:tex}));plate.position.copy(sign.position);plate.position.z+=.075;structure.add(plate);}
 }
 const local=new T.Object3D();
 function updateGround(rect){
  for(const {batch,parts} of pads){let modified=false;for(let i=0;i<parts.length;i++){const p=parts[i],x=site.x+p.x,z=site.z+p.z;
   if(x<rect.x-1||x>rect.x+rect.width||z<rect.z-1||z>rect.z+rect.depth)continue;
   local.position.set(p.x,height(x,z)+p.offset,p.z);local.scale.copy(p.scale);local.updateMatrix();batch.setMatrixAt(i,local.matrix);modified=true;
  }if(modified){batch.instanceMatrix.needsUpdate=true;batch.computeBoundingSphere();}}
 }
 return {group,structure,markings,posts,updateGround,blocks(x,z,r=.14){return posts.some(p=>Math.abs(x-site.x-p.position.x)<.15+r&&Math.abs(z-site.z-p.position.z)<.15+r);}};
}
