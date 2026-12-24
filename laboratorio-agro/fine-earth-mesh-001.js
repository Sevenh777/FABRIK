import * as T from 'three';
import {FINE_RESOLUTION} from './fine-earth-001.js?v=004';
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

// Retain the full fine vertex grid so picking/physics agree. Submit the
// original two triangles in planar cells; fine triangles only where real
// geometry bends. Refine shared boundary edges even when the interior is
// planar, with transition fans so adjacent cells/chunks cannot crack.
export function adaptiveEarthMesh(g,nx=32,nz=32,r=FINE_RESOLUTION){
 const n=nx*r,m=nz*r,stride=n+1,p=g.attributes.position,c=g.attributes.color;
 const originX=p.getX(0),originZ=p.getZ(0),flags=new Uint8Array(nx*nz);
 p.setUsage(T.DynamicDrawUsage);c.setUsage(T.DynamicDrawUsage);
 const id=(i,j)=>j*stride+i;
 const flag=(i,j)=>i>=0&&i<nx&&j>=0&&j<nz&&flags[j*nx+i]===1;
 const index=new Uint16Array(nx*nz*r*r*6),indexAttr=new T.BufferAttribute(index,1).setUsage(T.DynamicDrawUsage);
 g.setIndex(indexAttr);
 function bent(i,j){
  const a=i*r,b=j*r,h00=p.getY(id(a,b)),h10=p.getY(id(a+r,b)),h01=p.getY(id(a,b+r)),h11=p.getY(id(a+r,b+r));
  for(let z=0;z<=r;z++)for(let x=0;x<=r;x++){
   const u=x/r,v=z/r,coarse=u+v<=1?(1-u-v)*h00+u*h10+v*h01:(u+v-1)*h11+(1-v)*h10+(1-u)*h01;
   if(Math.abs(coarse-p.getY(id(a+x,b+z)))>1e-5)return true;
  }
  return false;
 }
 let triangles=0,minY=Infinity,maxY=-Infinity;
 for(let i=0;i<p.count;i++){const y=p.getY(i);minY=Math.min(minY,y);maxY=Math.max(maxY,y);}
 function fitSphere(){g.boundingSphere??=new T.Sphere();g.boundingSphere.center.set(originX+nx*.5,(minY+maxY)*.5,originZ+nz*.5);g.boundingSphere.radius=Math.hypot(nx*.5,nz*.5,(maxY-minY)*.5)+.001;}fitSphere();
 function rebuild(){
  let k=0;
  const tri=(a,b,c)=>{index[k++]=a;index[k++]=b;index[k++]=c;};
  const fan=(center,ring)=>{for(let j=0;j<ring.length;j++)tri(center,ring[j],ring[(j+1)%ring.length]);};
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){
   const x=i*r,z=j*r,a=id(x,z),b=id(x+r,z),c=id(x,z+r),d=id(x+r,z+r);
   if(flag(i,j)){
    for(let v=0;v<r;v++)for(let u=0;u<r;u++){const a=id(x+u,z+v),b=a+1,c=a+stride;tri(a,c,b);tri(b,c,c+1);}
    continue;
   }
   const left=i===0||flag(i-1,j),right=i===nx-1||flag(i+1,j),top=j===0||flag(i,j-1),bottom=j===nz-1||flag(i,j+1);
   if(!left&&!top)tri(a,c,b);
   else{const ring=[a];if(left)for(let v=1;v<r;v++)ring.push(id(x,z+v));ring.push(c,b);if(top)for(let u=r-1;u>0;u--)ring.push(id(x+u,z));fan(id(x+1,z+1),ring);}
   if(!right&&!bottom)tri(b,c,d);
   else{const ring=[b,c];if(bottom)for(let u=1;u<r;u++)ring.push(id(x+u,z+r));ring.push(d);if(right)for(let v=r-1;v>0;v--)ring.push(id(x+r,z+v));fan(id(x+r-1,z+r-1),ring);}
  }
  g.setDrawRange(0,k);triangles=k/3;indexAttr.clearUpdateRanges?.();indexAttr.addUpdateRange?.(0,k);indexAttr.needsUpdate=true;
 }
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)flags[j*nx+i]=+bent(i,j);
 rebuild();
 const range=(plot,pad=0)=>({
  x0:Math.max(0,Math.ceil((plot.x-.5-pad-originX)*r-1e-6)),x1:Math.min(n,Math.floor((plot.x+plot.width-.5+pad-originX)*r+1e-6)),
  z0:Math.max(0,Math.ceil((plot.z-.5-pad-originZ)*r-1e-6)),z1:Math.min(m,Math.floor((plot.z+plot.depth-.5+pad-originZ)*r+1e-6))
 });
 function visit(plot,pad,fn){const {x0,x1,z0,z1}=range(plot,pad);for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++)fn(id(i,j));}
 function update(plot,height,base,grain=()=>.5,paint=()=>{}){
  const {x0,x1,z0,z1}=range(plot);if(x0>x1||z0>z1)return false;
  let changed=false;
  for(let j=z0;j<=z1;j++){
   let first=-1,last=-1;
   for(let i=x0;i<=x1;i++){
    const k=id(i,j),x=p.getX(k),z=p.getZ(k),h=height(x,z);
    if(Math.abs(h-p.getY(k))<1e-5)continue;
    changed=true;p.setY(k,h);minY=Math.min(minY,h);maxY=Math.max(maxY,h);paint(k,x,z,h);if(first<0)first=k;last=k;
   }
   if(first>=0){p.addUpdateRange?.(first*3,(last-first+1)*3);c.addUpdateRange?.(first*3,(last-first+1)*3);}
  }
  if(!changed)return false;
  let topology=false;
  for(let j=Math.max(0,Math.floor((z0-1)/r));j<=Math.min(nz-1,Math.floor(z1/r));j++)for(let i=Math.max(0,Math.floor((x0-1)/r));i<=Math.min(nx-1,Math.floor(x1/r));i++){
   const k=j*nx+i,v=+bent(i,j);if(flags[k]!==v){flags[k]=v;topology=true;}
  }
  if(topology)rebuild();
  // Land uses flatShading (screen-space normal), so there is no need to
  // recalculate a full chunk's vertex normals for every shovel movement.
  p.needsUpdate=c.needsUpdate=true;fitSphere();return true;
 }
 return {visit,update,get triangles(){return triangles;}};
}
