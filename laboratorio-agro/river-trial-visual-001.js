import * as T from 'three';
import {riverLevel} from './river-trial-001.js?v=001';
export function createRiverTrialVisual(scene,world,height){
 const flow={value:0},material=new T.MeshStandardMaterial({vertexColors:true,roughness:.23,metalness:.08,
  polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1});
 material.onBeforeCompile=shader=>{
  shader.uniforms.flowTime=flow;
  shader.vertexShader='attribute vec2 flowDir; varying vec2 vField; varying vec2 vDir;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvField=position.xz;vDir=flowDir;');
  shader.fragmentShader='uniform float flowTime; varying vec2 vField; varying vec2 vDir;\n'+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat side=dot(vField,vec2(-vDir.y,vDir.x));float run=dot(vField,vDir);float rip=sin(run*12.0-flowTime*4.4+sin(side*4.5))*sin(side*8.0+run*2.0);diffuseColor.rgb*=1.0+rip*.11+smoothstep(.84,1.0,rip)*.12;');
 };
 material.customProgramCacheKey=()=> 'agro-river-trial';
 const mesh=new T.Mesh(new T.BufferGeometry(),material);mesh.name='Água do desvio experimental';mesh.visible=false;scene.add(mesh);
 const shallow=new T.Color(0x64ad9b),deep=new T.Color(0x255c76),c=new T.Color();
 const y=(x,z)=>riverLevel(world,x,z)+.0024;
 function update(cells,seams){
  const pos=[],rgb=[],dir=[];
  const tri=(a,dx,dz)=>{
   const poly=[];
   for(let i=0;i<3;i++){
    const p=a[i],q=a[(i+1)%3],inP=p[2]>=0,inQ=q[2]>=0;
    if(inP)poly.push(p);
    if(inP!==inQ){const t=p[2]/(p[2]-q[2]);poly.push([p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,0]);}
   }
   function point(p){
    c.copy(shallow).lerp(deep,Math.min(1,p[2]*2.5));
    pos.push(p[0],y(p[0],p[1]),p[1]);rgb.push(c.r,c.g,c.b);dir.push(dx,dz);
   }
   for(let i=1;i+1<poly.length;i++){point(poly[0]);point(poly[i]);point(poly[i+1]);}
  };
  const point=(x,z)=>[x,z,y(x,z)-height(x,z)];
  function quad(a,b,c,d,dx,dz){tri([a,c,b],dx,dz);tri([b,c,d],dx,dz);}
  for(const {x,z,dx,dz} of cells.values())for(let a=0;a<2;a++)for(let b=0;b<2;b++){
   const u=x-.5+a*.5,v=z-.5+b*.5;
   quad(point(u,v),point(u+.5,v),point(u,v+.5),point(u+.5,v+.5),dx,dz);
  }
  // Tie the mouth into the shaded original river. The bank below this
  // half-cell is lowered with the same terrain displacement.
  for(const {x,z,u,v} of seams){
   const xx=x+.5*u,zz=z+.5*v;
   for(let j=-2;j<2;j++){
    const a=j*.25,b=(j+1)*.25;
    const e=(q,l)=>{const X=xx-v*q+u*l,Z=zz+u*q+v*l;return l?[X,Z,.16]:point(X,Z);};
    quad(e(b,0),e(a,0),e(b,.31),e(a,.31),-u,-v);
   }
  }
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setAttribute('flowDir',new T.Float32BufferAttribute(dir,2));g.computeVertexNormals();g.computeBoundingSphere();
  mesh.geometry.dispose();mesh.geometry=g;mesh.visible=pos.length>0;
 }
 return {update,tick(time){flow.value=time;},mesh};
}
