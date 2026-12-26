// Run with Three.js r160 available locally. No GPU or browser required.
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {PerspectiveCamera} from 'three';
import {createFabrik3DCore} from '../laboratorio-3d/fabrik-regiao-043.js';
import {makeWorkshop,updateWorkshop} from '../laboratorio-3d/workshop-001.js';
import {updateTrim} from '../laboratorio-3d/electric-family-001.js';

const ctx={fillRect(){},beginPath(){},moveTo(){},lineTo(){},fill(){},fillText(){},
 createRadialGradient(){return {addColorStop(){}}}};
globalThis.document={createElement:()=>({getContext:()=>ctx})};

// Exercise the same per-machine dispatch on construction and the first frame
// after restore. Calling updateWorkshop alone misses shared animation hooks.
const html=readFileSync(new URL('../laboratorio-3d/construcao-01.html',import.meta.url),'utf8');
const start=html.indexOf(' for(const a of animated){',html.indexOf('function loop(){'));
const end=html.indexOf(' coalMinerFX.flush();',start);
assert(start>0&&end>start);
const frame=new Function('animated','camera','updateTrim','updateWorkshop','furnaceNightFactor',
 'let updatedAnimations=0;const visualSector=()=>0,visibleVisualSectors=new Set([0]);'+
 html.slice(start,end)+';return updatedAnimations;');
const camera=new PerspectiveCamera();
const options={size:192,empty:true};
let core=createFabrik3DCore(options);
core.kit.workshop=1;
let site;
outer:for(let z=64;z<120;z++)for(let x=64;x<120;x++){
 if(!core.plan('workshop',x,z).ok)continue;
 site=core.build('workshop',x,z);break outer;
}
assert(site?.ok);
const saved=JSON.stringify(core.exportState());
for(const world of [core,createFabrik3DCore({...options,state:JSON.parse(saved)})]){
 const m=world.grid[site.index];
 assert.equal(m.type,'workshop');
 const visual=makeWorkshop(m);
 for(const z of [6,18,42,4]){
  camera.position.z=z;
  assert.equal(frame([visual],camera,updateTrim,updateWorkshop,1),1);
  assert.equal(visual.root.getObjectByName('trim').visible,z<24);
 }
 assert.equal(world.kit.workshop,0);
}
console.log('PASS workshop animation dispatch after placement and reload');

const {createItemCatalog}=await import('../laboratorio-3d/industrial-items-024.js');
const catalog=createItemCatalog(core.I);
for(const key of [...Object.keys(core.componentTimes).filter(k=>core.I[k]),"gasoline"])for(const lod of [1,2]){
 const geo=catalog.get(key,lod);
 assert.equal(catalog.get(key,lod),geo);
 for(const attribute of Object.values(geo.attributes))assert(attribute.array.every(Number.isFinite),key);
 assert(geo.boundingSphere.radius>0);
}
console.log('PASS mechanical component geometry, both detail levels');
