import * as T from 'three';
import {FINE_RESOLUTION} from './fine-earth-001.js?v=001';
// Refine the existing two triangles in every terrain quad without changing
// the original surface or colors. The new grid uses the same diagonal as the
// heightfield; neighbors share exactly the same world-space vertices.
export function refineEarthMesh(coarse,nx=32,nz=32,resolution=FINE_RESOLUTION){
 const p=coarse.attributes.position,c=coarse.attributes.color,n=nx*resolution,m=nz*resolution;
 const pos=new Float32Array((n+1)*(m+1)*3),colors=new Float32Array(pos.length);
 const Index=(n+1)*(m+1)>65535?Uint32Array:Uint16Array,indices=new Index(n*m*6);
 let k=0,l=0;
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const u=i/resolution,v=j/resolution,x=Math.min(nx-1,Math.floor(u)),z=Math.min(nz-1,Math.floor(v)),a=u-x,b=v-z;
  const q=z*(nx+1)+x,r=q+nx+1;
  for(let t=0;t<3;t++){
   const component=(attr,id)=>attr.array[id*3+t];
   const blend=attr=>a+b<=1?(1-a-b)*component(attr,q)+a*component(attr,q+1)+b*component(attr,r):
    (a+b-1)*component(attr,r+1)+(1-b)*component(attr,q+1)+(1-a)*component(attr,r);
   pos[k]=blend(p);colors[k++]=blend(c);
  }
  if(i<n&&j<m){const q=j*(n+1)+i,r=q+n+1;indices[l++]=q;indices[l++]=r;indices[l++]=q+1;indices[l++]=q+1;indices[l++]=r;indices[l++]=r+1;}
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.BufferAttribute(pos,3));g.setAttribute('color',new T.BufferAttribute(colors,3));g.setIndex(new T.BufferAttribute(indices,1));g.computeVertexNormals();g.computeBoundingSphere();
 return g;
}
