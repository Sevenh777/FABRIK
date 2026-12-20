import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import * as T from 'three';
import {createAgroWorld} from '../agro-world.js';
import {createTractorDrive} from '../tractor-drive-001.js';
import {createCompactHaul,parkedTrailerBehind} from '../compact-tractor-001.js';
import {canHaulAt,createHaul} from '../truck-haul-001.js';
import {placeRoadMud,mudCoordinates,roadMudAt,createMudTraction} from '../road-mud-001.js';
import {addRoadMud} from '../road-mud-visual-001.js';

const map=JSON.parse(readFileSync(new URL('../mapa-fabrik.json',import.meta.url),'utf8'));
const w=createAgroWorld(map),patches=placeRoadMud(w,map.spawn),p=patches[0];
const at=(x,z)=>roadMudAt(patches,x,z);
test('cinco trechos estáveis fora de cruzamentos, pontes e reservas; borda seca mantém passagem',()=>{
 assert.equal(patches.length,5);
 assert.deepEqual(patches,placeRoadMud(createAgroWorld(map),map.spawn));
 assert(Math.hypot(p.x-map.spawn.x,p.z-map.spawn.z)<16);
 assert.equal(placeRoadMud({...w,publicRoads:{...w.publicRoads,spine:[]}},map.spawn).length,0);
 for(const patch of patches){
  assert.equal(at(patch.x,patch.z).strength,1);
  const yaw=patch.axis==='z'?0:Math.PI/2;
  for(let l=-3;l<=3;l+=.25){
   const dry=mudCoordinates(patch,l,-patch.side*.99);
   const i=w.idx(Math.round(dry.x),Math.round(dry.z));
   assert(w.publicRoads.mask[i]&&!w.waterAt(i)&&!w.protectedCells.has(i));
   assert(!at(dry.x,dry.z));assert(canHaulAt(w,dry.x,dry.z,yaw));
  }
 }
});
function drive(driver,traction,gas,load,count){
 const states=new Set();
 for(let i=0;i<count;i++){
  const before={...driver.pose},grip=traction.step(driver.pose,.05,gas,load);
  states.add(grip.state);driver.update(.05,grip.throttle,0);
  assert(Math.hypot(driver.pose.x-before.x,driver.pose.z-before.z)<.32,'sem teleporte');
 }
 return states;
}
test('caminhão lento atola, recupera de ré; embalo e lado seco evitam atolar',()=>{
 const start=point=>createTractorDrive({...point,yaw:0},(x,z,yaw)=>canHaulAt(w,x,z,yaw),{forward:6.25,reverse:2.45});
 const slow=start(p),g=createMudTraction(patches,'truck');
 assert(drive(slow,g,1,24,90).has('stuck'));
 assert.equal(slow.pose.speed,0);assert(g.step(slow.pose,.05,1,24).spin>0);
 assert(at(slow.pose.x,slow.pose.z));
 drive(slow,g,-1,24,90);assert(!at(slow.pose.x,slow.pose.z));
 const fast=start(mudCoordinates(p,-7,0));
 assert(!drive(fast,createMudTraction(patches,'truck'),1,24,100).has('stuck'));assert(fast.pose.z>p.z+3);
 const dry=start(mudCoordinates(p,-3,-p.side*.99));
 assert.deepEqual([...drive(dry,createMudTraction(patches,'truck'),1,24,90)],['']);assert(dry.pose.z>p.z+3);
});
test('trator pequeno só atola com carretinha carregada e mantém engate e carga na ré',()=>{
 const pose={x:p.x,z:p.z,yaw:0};
 for(const load of [0,18]){
  const rig=createCompactHaul(w,{version:1,pose,trailer:parkedTrailerBehind(pose),attached:true,cargo:load});
  const d=createTractorDrive(rig.pose,rig.canDrive,{forward:3.13,reverse:1.52,afterMove:rig.moved}),g=createMudTraction(patches,'compact');
  assert.equal(drive(d,g,1,load,90).has('stuck'),load>0);
  if(load>0){drive(d,g,-1,load,120);assert(!at(d.pose.x,d.pose.z));}
  assert(rig.attached);assert.equal(rig.cargo,load);
 }
});
test('rota automatizada reduz a marcha sem anular caminho, estoque ou pagamento',()=>{
 const ground={W:64,H:64},mill={x:10,z:14},shop={x:19,z:14},route=[];
 for(let x=10;x<=19;x++)route.push({x,z:14});
 const roadPace=x=>x>=13&&x<=16?.47:1;
 let credited=0;
 const h=createHaul(ground,{mill:()=>mill,shop:()=>shop,roadPace,safe:()=>true,stock:()=>0,take:()=>false,credit:n=>{credited+=n;return n*10;}},
  {version:1,pose:{...mill,yaw:Math.PI/2},cargo:8,delivered:1,route,leg:'go',auto:true,target:1});
 let mudFrames=0;
 for(let i=0;i<300&&h.delivered<2;i++){
  const x=h.pose.x,r=h.step(.05);
  if(x>=13&&x<=16&&r.travel>0){mudFrames++;assert(r.travel<.115);}
 }
 assert(mudFrames>10);assert.equal(h.delivered,2);assert.equal(credited,8);assert.equal(h.cargo,0);
});
test('placas e poças são renderizadas em três malhas compartilhadas, não por célula',()=>{
 globalThis.document={createElement:()=>({getContext:()=>({fillRect(){},strokeRect(){},fillText(){}})})};
 try{
  const scene=new T.Scene(),group=addRoadMud(scene,patches);
  assert(scene.children.includes(group));assert.equal(group.children.length,3);
  assert.equal(group.children[1].count,patches.length*2);assert.equal(group.children[2].count,patches.length*2);
  const layer=group.children[0].geometry;assert(layer.index.count>100);assert(Math.abs(layer.attributes.position.getY(0)-.043)<.001);
  const ray=new T.Raycaster(new T.Vector3(p.x,2,p.z),new T.Vector3(0,-1,0));
  scene.updateMatrixWorld(true);assert(ray.intersectObject(group.children[0]).length>0);
 }finally{delete globalThis.document;}
});
