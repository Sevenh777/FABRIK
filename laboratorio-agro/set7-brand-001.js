import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {SET7_BRAND,SET7_NAMES,SET7_GLYPHS} from './set7-identity-001.js?v=001';

// One batched, vertex-colored mesh per animated body. No canvas textures,
// no additional lights, no per-frame rebuilding; badges move with the panel.
const plaqueMaterial=new T.MeshStandardMaterial({vertexColors:true,roughness:.76,metalness:.12,side:T.FrontSide});
export function set7Identity(root,id){
 root.userData.brand=SET7_BRAND;root.userData.vehicleName=SET7_NAMES[id];return root;
}
export function set7Badges(parent,specs){
 const positions=[],colors=[],transform=new T.Matrix4(),q=new T.Quaternion(),p=new T.Vector3(),unit=new T.Vector3(1,1,1),v=new T.Vector3();
 const black=new T.Color(0x25272a),white=new T.Color(0xe5e9e3);
 function rect(x,y,w,h,z,tint){
  for(const [a,b] of [[-1,-1],[1,-1],[1,1],[-1,-1],[1,1],[-1,1]]){
   v.set(x+a*w/2,y+b*h/2,z).applyMatrix4(transform);
   positions.push(v.x,v.y,v.z);colors.push(tint.r,tint.g,tint.b);
  }
 }
 for(const {x,y,z,width,height=width*.36,yaw=0,pitch=0,roll=0,plate=true} of specs){
  p.set(x,y,z);q.setFromEuler(new T.Euler(pitch,yaw,roll,'YXZ'));transform.compose(p,q,unit);
  if(plate)rect(0,0,width,height,0,black);
  const px=width/16.4,py=height/6.2;
  SET7_GLYPHS.forEach((rows,j)=>rows.split(' ').forEach((row,i)=>{
   [...row].forEach((on,k)=>{if(on==='1')rect((j*4+k-7)*px,(2-i)*py,px*.99,py*.99,.0012,white);});
  }));
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(positions,3));g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(positions.length/3*2),2));g.computeVertexNormals();g.computeBoundingSphere();
 const mesh=new T.Mesh(g,plaqueMaterial);mesh.name='SET7 · marca';mesh.userData.brand=SET7_BRAND;mesh.userData.badgeCount=specs.length;parent.add(mesh);return mesh;
}
export function set7Sides(parent,{x,y,z,width,height,pitch=0,angle=0}){
 return set7Badges(parent,[-1,1].map(s=>({x:s*x,y,z,width,height,yaw:s*(Math.PI/2+angle),pitch})));
}

// Bake static badges into an existing vertex-colored body batch when
// available (tractors/combine), keeping the previous draw-call count.
export function bakeSet7Badge(surface,badge){
 const merged=mergeGeometries([surface.geometry,badge.geometry]);
 if(!merged)throw Error('SET7 body batch incompatible');
 surface.geometry.dispose();badge.geometry.dispose();badge.removeFromParent();
 surface.geometry=merged;surface.userData.brand=SET7_BRAND;surface.userData.badgeCount=badge.userData.badgeCount;
 return surface;
}
