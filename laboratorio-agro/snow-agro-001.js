import * as T from 'three';
// Seasonal visual override. Local calendar controls only presentation,
// never the saved weather state or agricultural simulation.
export const CHRISTMAS_SKY=Object.freeze({sky:0xb9cbd5,fog:.0095,sun:1.68,hemi:2.30,rain:0});
export function christmasSnow(date=new Date()){
 return date instanceof Date&&date.getMonth()===11&&date.getDate()>=24&&date.getDate()<=26;
}
export function seasonalSky(base,active){
 return active?{kind:'snow',target:CHRISTMAS_SKY,intensity:0,glow:0}:base;
}
const MAX=520,SPAN=23,HEIGHT=23;
const wrap=(n,m)=>n-Math.floor(n/m)*m;
function flakeTexture(){
 const size=32,data=new Uint8Array(size*size*4);
 for(let y=0;y<size;y++)for(let x=0;x<size;x++){
  const u=(x+.5-size*.5)/(size*.5),v=(y+.5-size*.5)/(size*.5),r=Math.hypot(u,v),a=Math.max(0,Math.min(1,(1-r)*2.2));
  const i=(y*size+x)*4;data[i]=data[i+1]=data[i+2]=255;data[i+3]=Math.round(255*a*a);
 }
 const tex=new T.DataTexture(data,size,size,T.RGBAFormat);tex.needsUpdate=true;tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearFilter;return tex;
}
export function createSnowView(scene){
 const g=new T.BufferGeometry(),values=new Float32Array(MAX*3),attr=new T.BufferAttribute(values,3).setUsage(T.DynamicDrawUsage);
 g.setAttribute('position',attr);g.setDrawRange(0,0);
 const mat=new T.PointsMaterial({color:0xf4faff,size:.145,map:flakeTexture(),transparent:true,opacity:.87,depthWrite:false,sizeAttenuation:true});
 const flakes=new T.Points(g,mat);flakes.name='Neve do Agro';flakes.frustumCulled=false;flakes.visible=false;scene.add(flakes);
 const seeds=new Float32Array(MAX*5);let seed=24425,time=0,cover=0,snow=0;const forward=new T.Vector3();
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<MAX;i++){const j=i*5;seeds[j]=rand()*SPAN*2;seeds[j+1]=rand()*HEIGHT;seeds[j+2]=rand()*SPAN*2;seeds[j+3]=.65+rand()*.62;seeds[j+4]=rand()*Math.PI*2;}
 function update(dt,active,camera,{economy=false,reduced=false}={}){
  dt=Math.max(0,Math.min(.1,dt||0));const blend=1-Math.exp(-dt*1.8);
  snow+=(Number(active)-snow)*blend;cover+=((active?.82:0)-cover)*(1-Math.exp(-dt*.65));
  // At initial launch show the wintry landscape immediately, then settle.
  if(active&&cover<.32)cover=.32;
  if(!active&&snow<.015){snow=0;flakes.visible=false;g.setDrawRange(0,0);return cover;}
  flakes.visible=true;time+=dt;
  const limit=Math.round((reduced?100:economy?285:MAX)*snow);
  // Move the bounded volume into the actual view cone, so flakes
  // remain visibly falling when the player zooms out in isometric mode.
  camera.getWorldDirection(forward);const lead=Math.max(9,Math.min(34,9+camera.position.y*.30));
  const ax=camera.position.x+forward.x*lead,az=camera.position.z+forward.z*lead,
   ay=Math.max(-2,camera.position.y+forward.y*lead-HEIGHT*.44);
  mat.size=.145+Math.min(.10,Math.max(0,camera.position.y)*.0015);
  let used=0;
  for(let i=0;i<limit;i++){
   const j=i*5,a=seeds[j+4],dy=wrap(seeds[j+1]-time*seeds[j+3]*2.0,HEIGHT);
   const y=ay+dy,wind=time*.46+Math.sin(time*.71+a)*.58;
   const x=ax-SPAN+wrap(seeds[j]+wind-ax,SPAN*2),z=az-SPAN+wrap(seeds[j+2]+Math.cos(time*.53+a)*.75+time*.18-az,SPAN*2);
   if(Math.hypot(x-camera.position.x,y-camera.position.y,z-camera.position.z)<1.9)continue;
   const k=used++*3;values[k]=x;values[k+1]=y;values[k+2]=z;
  }
  g.setDrawRange(0,used);attr.needsUpdate=true;return cover;
 }
 return {flakes,update,get cover(){return cover;},dispose(){flakes.removeFromParent();g.dispose();mat.map.dispose();mat.dispose();}};
}
