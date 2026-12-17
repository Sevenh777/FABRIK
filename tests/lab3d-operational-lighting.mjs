// Run with Three.js r160 available locally. Does not require a WebGL context.
import assert from 'node:assert/strict';
import * as T from 'three';
import {createDayNight,dayNightMath} from '../laboratorio-3d/day-night-028.js';
import {createOperationalLighting} from '../laboratorio-3d/operational-lighting-001.js';
import {createProceduralSky} from '../laboratorio-3d/sky-002.js';
import {readGraphics,saveGraphics} from '../laboratorio-3d/graphics-001.js';

const storage=new Map();
globalThis.localStorage={getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)};
const {profiles}=readGraphics();
assert.deepEqual(['basic','balanced','high','ultra'].map(k=>profiles[k].operational),[0,1,1,2]);
saveGraphics('custom',{...profiles.basic,operational:2});
const {profiles:{custom}}=readGraphics();
assert.equal(custom.operational,2);
assert.equal(custom.shadows,0);
assert.equal(custom.glow,0);
saveGraphics('custom',{fog:.7});
assert.equal(readGraphics().profiles.custom.operational,1);

const scene=new T.Scene(),sun=new T.DirectionalLight(),hemi=new T.HemisphereLight();
scene.background=new T.Color();scene.fog=new T.Fog(0,1,74);
const time=createDayNight(scene,hemi,sun,{}),sky=createProceduralSky(scene);
const camera=new T.PerspectiveCamera(),dome=scene.getObjectByName('procedural_sky');
const classicSky=dome.material;
let tick=0;
const core={W:192,H:192,getClock:()=>tick};
const draws=[],released=new Set(),bound=new Set();
let supported=false,complete=true,target=null,width=640;
const renderer={
 domElement:new EventTarget(),capabilities:{isWebGL2:true,maxTextureSize:4096},
 extensions:{has:()=>supported},getDrawingBufferSize:v=>v.set(width,400),
 getContext:()=>({FRAMEBUFFER_COMPLETE:1,checkFramebufferStatus:()=>Number(complete)}),
 setRenderTarget(t){
  target=t;
  if(t&&!bound.has(t)){bound.add(t);t.addEventListener('dispose',()=>released.add(t));}
 },
 render(s){draws.push([s,target]);}
};
const lighting=createOperationalLighting(renderer,scene,hemi,sun);
function update(level){
 lighting.setLevel(level);
 const night=time.update(core,0,level?lighting:null);
 sky.update(camera,time.getHour(),night,0,0,sun,false,level?lighting.state:null);
 return night;
}
function snapshot(){
 return [scene.background.getHex(),scene.fog.color.getHex(),hemi.color.getHex(),
  hemi.groundColor.getHex(),hemi.intensity,sun.color.getHex(),sun.intensity,...sun.position.toArray()];
}
update(0);
const baseline=snapshot();
for(tick=0;tick<=dayNightMath.DAY_TICKS;tick++){
 const h=dayNightMath.hourFromTick(tick);
 assert.equal(update(1),dayNightMath.sampleHour(h).night);
 assert.ok(snapshot().every(Number.isFinite));
 assert.ok(Math.abs(lighting.state.direction.length()-1)<1e-6);
 assert.ok(sun.intensity>=0&&renderer.toneMappingExposure>0);
}
tick=0;
assert.notEqual(dome.material,classicSky);
assert.equal(renderer.toneMapping,T.ACESFilmicToneMapping);
update(0); // Same hour, including when paused.
assert.deepEqual(snapshot(),baseline);
assert.equal(dome.material,classicSky);
assert.equal(renderer.toneMapping,T.NoToneMapping);
assert.equal(renderer.toneMappingExposure,1);

const lamps=Array.from({length:3},()=>new T.SpotLight());
function render(level,opts=profiles.ultra){
 draws.length=0;update(level);lighting.render(camera,opts,lamps);
 assert.equal(target,null);
 return draws.length;
}
assert.equal(render(2),1); // Unsupported HDR falls back to direct rendering.
supported=true;
assert.equal(render(2),4);
assert.equal(draws[0][0],scene);
assert.deepEqual(draws.map(([,t])=>t?.width),[640,160,80,undefined]);
assert.equal(render(2,custom),3); // Skip wide glow.
assert.equal(released.size,0);
width=800;render(2);
assert.equal(released.size,3);
assert.equal(render(0),1);
assert.equal(released.size,6);
complete=false;
assert.equal(render(2),1);
assert.equal(released.size,7);
assert.equal(render(2),1);
assert.equal(released.size,7); // No failed allocation loop.
console.log('Operational lighting: clock, profiles, camera transitions, HDR and fallback OK');
