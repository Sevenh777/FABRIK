// Local +X points downstream. The rubber and both rails follow the same
// quarter circle as cargo. Shared buffers are built just once per bend.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';

export function curvePoint(side,t,r=.5){
 const a=Math.PI+side*Math.PI*.5*t;
 return [.5+r*Math.cos(a),side*.5+r*Math.sin(a)];
}

export function treadTexture(anisotropy){
 const n=128, pixels=new Uint8Array(n*n*4);
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  const row=y%16,u=Math.abs(x-63.5),i=(y*n+x)*4;
  // Low transverse cleats, reinforced edges and recessed fasteners.
  let tone=row<2?22:row<4?102:row<7?74:row===7?40:55;
  if(u>58)tone=31;
  else if(u>54)tone=row<2?22:78;
  else if((u-48)**2+(row-10)**2<6)tone=row<10?28:104;
  tone+=((x*37+y*13+x*y)%7)-3;
  // v decreases along the conveyor, including its curved sections.
  const arrow=y-49-u*.72;
  const mark=u<29&&arrow>=0&&arrow<8;
  pixels.set(mark?[196,173,112,255]:[tone,tone+4,tone+9,255],i);
 }
 const tex=new T.DataTexture(pixels,n,n,T.RGBAFormat);
 tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
 tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
 tex.generateMipmaps=true;tex.anisotropy=Math.min(4,anisotropy);tex.needsUpdate=true;
 return tex;
}
const dark=0x25292e,steel=0x747e86,bolt=0xb9c1c2,gold=0xe8a325,amber=0xb96c13,lip=0xffc34a;
const bodyMat=new T.MeshStandardMaterial({vertexColors:true,metalness:.39,roughness:.58,flatShading:true});
function bake(parts){
 const geo=mergeGeometries(parts,false);
 for(const g of parts)g.dispose();
 geo.computeBoundingSphere();
 return geo;
}
function fittings(parts){
 function add(g,c){
  if(g.index){const raw=g;g=g.toNonIndexed();raw.dispose();}
  g.deleteAttribute('uv');
  const color=new T.Color(c),array=new Float32Array(g.attributes.position.count*3);
  for(let i=0;i<array.length;i+=3)color.toArray(array,i);
  g.setAttribute('color',new T.BufferAttribute(array,3));parts.push(g);
 }
 return {
  box:(x,y,z,w,h,d,c,angle=0)=>add(new T.BoxGeometry(w,h,d).rotateY(angle).translate(x,y,z),c),
  pin:(x,y,z,r,h,c,axis='y')=>{
   const g=new T.CylinderGeometry(r,r,h,axis==='x'?12:6);
   if(axis==='x')g.rotateZ(Math.PI/2);
   if(axis==='z')g.rotateX(Math.PI/2);
   add(g.translate(x,y,z),c);
  },add
 };
}
function path(side,t,w){
 return side?curvePoint(side,t,.5-side*w):[t-.5,w];
}
function strip(side,n,w0,y0,w1,y1){
 const v=[],uv=[],ids=[];
 for(let i=0;i<=n;i++){
  const t=i/n;
  for(const [w,y,u] of [[w0,y0,0],[w1,y1,1]]){
   const [x,z]=path(side,t,w);v.push(x,y,z);uv.push(u,-t);
  }
  const k=i*2;if(i<n)ids.push(k,k+1,k+2,k+1,k+3,k+2);
 }
 const g=new T.BufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute(v,3));
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
 g.setIndex(ids);g.computeVertexNormals();return g;
}
function frame(side,near){
 const pieces=[],{add,box,pin}=fittings(pieces),n=side?(near?12:6):1;
 const wall=(w,y,v,h,c)=>add(strip(side,n,w,y,v,h),c);
 wall(.356,.123,-.356,.123,dark);
 for(const s of [-1,1]){
  const profile=near?
   [[.356,.123,dark],[.356,.195,steel],[.365,.208,dark],[.365,.231,amber],[.365,.325,gold],[.35,.34,lip],[.309,.34,gold],[.30,.331,amber],[.30,.26,dark]]:
   [[.356,.123,dark],[.356,.22,dark],[.36,.34,gold],[.30,.34,gold],[.30,.26,amber]];
  // Follow the surface from inside to outside on the positive rail.
  for(let i=1;i<profile.length;i++){
   const [w,y]=profile[i-1],[v,h,c]=profile[i];
   if(s>0)wall(v,h,w,y,c);else wall(-w,y,-v,h,c);
  }
 }
 const angle=side*Math.PI/4,[x,z]=path(side,.5,0);
 box(x,.061,z,.17,.122,.634,dark,angle);
 if(near){
  for(const s of [-1,1]){
   const [a,b]=path(side,.5,s*.295);
   box(a,.029,b,.225,.058,.14,steel,angle);
   const [u,v]=path(side,.5,s*.351);
   box(u,.199,v,.104,.17,.052,dark,angle);
   const [p,q]=path(side,.5,s*.332);
   pin(p,.344,q,.022,.01,bolt);
   const [l,r]=path(side,.5,s*.377);
   const stud=new T.CylinderGeometry(.025,.025,.016,6).rotateX(Math.PI/2).rotateY(angle);
   add(stud.translate(l,.235,r),steel);
  }
 }
 return bake(pieces);
}
// Only free ends have a return roller. Machine interfaces use collars.
function terminal(dock,near=true){
 const parts=[],{box,pin}=fittings(parts);
 box(0,.166,-.027,.708,.084,.056,dark);
 pin(0,.215,-.012,.044,.59,steel,'x');
 for(const s of [-1,1]){
  box(s*.332,.257,-.025,.079,.174,.071,dock?steel:amber);
  box(s*.332,.324,-.025,.087,.05,.079,dock?dark:gold);
  if(!near)continue;
  pin(s*.332,.352,-.025,.023,.012,bolt);
  pin(s*.332,.225,.016,.033,.019,dark,'z');
  pin(s*.332,.225,.026,.019,.009,bolt,'z');
 }
 return bake(parts);
}
const ends=[terminal(false),terminal(true)],shapes=new Map(),low=new Map();
for(let j=0;j<ends.length;j++)low.set(ends[j],terminal(!!j,false));
export function distanceGeometry(geo){return low.get(geo);}
export function addTerminal(parent,x,z,dir,dock){
 const o=new T.Mesh(ends[Number(dock)],bodyMat);
 o.position.set(x,0,z);o.rotation.y=(1-dir)*Math.PI/2;parent.add(o);
}
export function addConveyor(parent,x,z,dir,side,rubber){
 if(!shapes.has(side)){
  const body=frame(side,true),track=strip(side,side?12:1,-.30,.26,.30,.26);
  low.set(body,frame(side,false));
  if(side)low.set(track,strip(side,6,-.30,.26,.30,.26));
  shapes.set(side,{body,track});
 }
 const {body,track}=shapes.get(side),g=new T.Group();
 g.position.set(x,0,z);g.rotation.y=-dir*Math.PI/2;
 g.add(new T.Mesh(body,bodyMat),new T.Mesh(track,rubber));parent.add(g);return g;
}
