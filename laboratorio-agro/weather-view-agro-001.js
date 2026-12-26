import * as T from 'three';
import {WEATHER_LOOK} from './weather-agro-001.js?v=002';
const MAX=288,HEIGHT=18,AREA=15;
export function createWeatherView(scene,sun,ambient,shelter){
 const geometry=new T.BufferGeometry(),points=new Float32Array(MAX*6),data=[];
 const positions=new T.BufferAttribute(points,3).setUsage(T.DynamicDrawUsage);
 geometry.setAttribute('position',positions);geometry.setDrawRange(0,0);
 const material=new T.LineBasicMaterial({color:0xc2daeb,transparent:true,opacity:.55,depthWrite:false});
 const drops=new T.LineSegments(geometry,material);drops.name='Chuva do Agro';drops.visible=false;drops.frustumCulled=false;scene.add(drops);
 let seed=1821,phase=0;
 const rand=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
 for(let i=0;i<MAX;i++)data.push([rand()*AREA*2,rand()*HEIGHT,rand()*AREA*2,rand()*.34+.84]);
 const sky=new T.Color(),mix=new T.Color(WEATHER_LOOK.clear.sky),wrap=(n,m)=>n-Math.floor(n/m)*m;
 let sunlight=sun.intensity;
 return {update(dt,weather,camera){
  const {target,intensity,glow}=weather,blend=1-Math.exp(-dt*1.29);
  mix.lerp(sky.setHex(target.sky),blend);scene.background.copy(mix);scene.fog.color.copy(mix);
  scene.fog.density+=(target.fog-scene.fog.density)*blend;
  sunlight+=(target.sun-sunlight)*blend;sun.intensity=sunlight+glow;
  ambient.intensity+=(target.hemi-ambient.intensity)*blend;
  drops.visible=intensity>.025;
  if(!drops.visible)return;
  const strong=intensity>.73,ax=camera.position.x,az=camera.position.z,ay=Math.max(0,camera.position.y-6);
  // A moving, bounded volume follows the camera. Culling by solid roofs is only cosmetic.
  phase=(phase+dt*9.5)%(HEIGHT*400);
  let used=0;
  for(let i=0;i<Math.round(MAX*intensity);i++){
   const [dx,dy,dz,v]=data[i];
   const y=ay+wrap(dy-phase*v,HEIGHT),drift=y*(strong?.17:.10);
   const x=ax-AREA+wrap(dx+drift-ax,2*AREA),z=az-AREA+wrap(dz+drift*.25-az,2*AREA);
   if(y<.22||shelter(x,y,z))continue;
   const j=used*6,len=(strong?.66:.43)*v;
   points[j]=x;points[j+1]=y;points[j+2]=z;
   points[j+3]=x+len*(strong?.17:.10);points[j+4]=y+len;points[j+5]=z+len*.035;used++;
  }
  geometry.setDrawRange(0,used*2);positions.needsUpdate=true;
 }};
}
