import * as T from 'three';
import {createOptics} from './operational-optics-001.js?v=001';

// Linear-light interpolation. The factory clock and all production rules stay in the core.
// Hour, horizon, zenith, skylight, reflected ground, sky power, key colour, power, exposure.
const night=[0x365783,0x07112e,0x99c3ff,0x687da4,1.30,0x9cceff,1.04,1.17];
const day=[0xb9dcf6,0x14519b,0xb2d8ff,0xb6a588,1.78,0xffeed1,4.15,.94];
const stops=[
 [0,...night],[4.45,...night],
 [5.24,0x97759b,0x203667,0x96bcff,0x956e79,1.55,0xf29e90,0,1.13],
 [6,0xffbaa2,0x456aca,0xa9ccff,0xbc887e,1.75,0xffae6a,3.55,1.04],
 [7.7,0xffdebd,0x245ea6,0xa9d1ff,0xb99579,1.72,0xffcd91,3.82,.98],
 [10,...day],[14,...day],
 [16.5,0xffdaae,0x255796,0xaed0ff,0xb28d6e,1.68,0xffbd6d,4.00,.98],
 [18,0xffad83,0x384e94,0xa2c2ff,0xb47f77,1.77,0xff963c,3.84,1.06],
 [18.76,0xb46e89,0x222e63,0x8cafff,0x8f667d,1.49,0xff775b,0,1.13],
 [19.65,...night],[24,...night]
];
const {lerp,smoothstep}=T.MathUtils;

// Approximate the broad sky lobes analytically, convolved by surface roughness.
// Three's own split-sum BRDF still handles Fresnel, metalness and energy conservation.
const reflection=`
#if defined( RE_IndirectSpecular )
 if(fabSkyPower>0.0){
  float r=material.roughness;
  vec3 refl=reflect(-geometryViewDir,geometryNormal);
  refl=inverseTransformDirection(normalize(mix(refl,geometryNormal,r*r)),viewMatrix);
  float width=.025+.45*r*r;
  float above=smoothstep(-width,width,refl.y);
  vec3 top=mix(fabHorizon,fabZenith,smoothstep(.0,.85,refl.y));
  float facing=max(0.,dot(refl,fabDirection));
  float lobe=facing*facing; lobe*=lobe; lobe*=lobe;
  top+=fabKey*lobe*(1.15-.72*r);
  vec3 sky=mix(fabGround,top,above);
  radiance+=sky*fabSkyPower*(1.0-.57*r);
 }
#endif`;

export function createOperationalLighting(renderer,scene,hemi,sun){
 const optics=createOptics(renderer);
 const uniforms={
  fabHorizon:{value:new T.Color()},fabZenith:{value:new T.Color()},
  fabGround:{value:new T.Color()},fabKey:{value:new T.Color()},
  fabDirection:{value:new T.Vector3()},fabSkyPower:{value:0}
 };
 const installed=new WeakSet(),tmp=new T.Color();
 const state={
  horizon:uniforms.fabHorizon.value,zenith:uniforms.fabZenith.value,
  direction:uniforms.fabDirection.value,key:uniforms.fabKey.value,
  solar:new T.Vector3(),lunar:new T.Vector3(),sunFade:0,moonFade:0,
  twilight:0,night:0,level:0
 };
 function reflectMaterial(mat){
  if(!mat?.isMeshStandardMaterial||installed.has(mat)||mat.envMap)return;
  installed.add(mat);
  const compile=mat.onBeforeCompile,cacheKey=mat.customProgramCacheKey();
  mat.onBeforeCompile=function(shader,owner){
   compile.call(this,shader,owner);
   if(owner!==renderer)return; // Shop thumbnails have their own light rig.
   Object.assign(shader.uniforms,uniforms);
   shader.fragmentShader='uniform vec3 fabHorizon,fabZenith,fabGround,fabKey,fabDirection;\nuniform float fabSkyPower;\n'+
    shader.fragmentShader.replace('#include <lights_fragment_maps>','#include <lights_fragment_maps>\n'+reflection);
  };
  mat.customProgramCacheKey=()=>cacheKey+'|fab-sky-reflection-1';
  mat.needsUpdate=true;
 }
 function setLevel(level){
  if(level===state.level)return;
  state.level=level;
  renderer.toneMapping=level?T.ACESFilmicToneMapping:T.NoToneMapping;
  if(!level){uniforms.fabSkyPower.value=0;renderer.toneMappingExposure=1;}
  if(level!==2)optics.release();
 }
 function apply(h,center){
  let i=1;while(i<stops.length-1&&h>stops[i][0])i++;
  const a=stops[i-1],b=stops[i],t=smoothstep(h,a[0],b[0]);
  const paint=(out,k)=>out.setHex(a[k]).lerp(tmp.setHex(b[k]),t);
  paint(state.horizon,1);paint(state.zenith,2);
  paint(hemi.color,3);paint(hemi.groundColor,4);hemi.intensity=lerp(a[5],b[5],t);
  paint(sun.color,6);sun.intensity=lerp(a[7],b[7],t);
  renderer.toneMappingExposure=lerp(a[8],b[8],t);
  // Change key at zero power. The two discs keep independent, continuous orbits.
  const theta=(h-6)*Math.PI/12,alt=Math.sin(theta),east=-Math.cos(theta);
  state.solar.set(east,.145+alt,.46).normalize();
  state.lunar.set(-east,.08-.85*alt,-.46).normalize();
  state.sunFade=smoothstep(state.solar.y,-.025,.065);
  state.moonFade=smoothstep(state.lunar.y,.02,.22);
  state.twilight=1-smoothstep(Math.abs(alt),.015,.45);
  state.night=1-smoothstep(alt,-.45,-.04);
  state.direction.copy(h<5.24||h>=18.76?state.lunar:state.solar);
  sun.position.copy(center).addScaledVector(state.direction,180);
  state.key.copy(sun.color).multiplyScalar(.28*sun.intensity);
  scene.background.copy(state.horizon);
  if(scene.fog){
   const haze=scene.fog.color.copy(state.horizon).lerp(state.zenith,.37);
   haze.multiplyScalar(.76-.36*state.twilight*(1-state.night));
  }
  uniforms.fabGround.value.copy(hemi.groundColor).multiplyScalar(.16*hemi.intensity);
  uniforms.fabSkyPower.value=lerp(.83,.59,state.night);
 }
 function render(camera,options,lamps){
  if(state.level!==2||!optics.render(scene,camera,sun,state,options,lamps))renderer.render(scene,camera);
 }
 return {state,setLevel,apply,reflectMaterial,render};
}
