import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createSandboxFleet} from '../sandbox-fleet-001.js';
import {createDamageView,dentPoint} from '../sandbox-damage-view-001.js';
import {createAgroTractor} from '../tractor-model-001.js';
import {createCompactRig} from '../compact-tractor-model-001.js';
import {createTrailBike} from '../trail-bike-model-001.js';
import {createUTV} from '../utv-model-001.js';
import {createBackhoe} from '../backhoe-model-001.js';
import {createBatExcavator} from '../excavator-model-001.js';
import {createMotorGrader} from '../grader-model-001.js';
import {createAgroTruck} from '../agro-truck-model-001.js';
import {createAgroPlane} from '../agro-plane-model-001.js';
import {createAgroCombine} from '../combine-model-001.js';
import {createRangerRaptor} from '../ranger-raptor-model-001.js';
import {createFarmImplementModels} from '../farm-implement-models-001.js';
import {createMeca} from '../meca-model-001.js';
import {SET7_NAMES} from '../set7-identity-001.js';
const atlas={meca:s=>createMeca(s).root,utv:s=>{const m=createUTV(s);m.render({x:0,z:0,yaw:0,ground:0});return m.root;},
 tractor:s=>createAgroTractor(s).root,medium:s=>createAgroTractor(s,{scale:1.12,accent:0xb56534}).root,tracked:s=>createAgroTractor(s,{tracked:true,scale:1.25}).root,
 compact:s=>createCompactRig(s).root,trailer:s=>createCompactRig(s).cart,bike:s=>createTrailBike(s).root,
 backhoe:s=>createBackhoe(s).root,excavator:s=>createBatExcavator(s).root,grader:s=>createMotorGrader(s).root,truck:s=>createAgroTruck(s).root,
 plane:s=>createAgroPlane(s,{x:5,z:5,width:25,depth:5,axis:'z'}).root,combine:s=>createAgroCombine(s,{centerX:5,centerZ:5,width:2,depth:2}).root,
 raptor:s=>createRangerRaptor(s).root,plow:s=>createFarmImplementModels(s,null).kit.plow.group,seeder:s=>createFarmImplementModels(s,null).kit.seed.group,
};
test('front damage never compresses the opposite side or root scale',()=>{
 const box=new T.Box3(new T.Vector3(-1,0,-2),new T.Vector3(1,2,2)),out=new T.Vector3(),p=new T.Vector3(.4,1.7,-1.8);
 assert(dentPoint(p,box,[0,0,1,0],out).equals(p));
 p.z=1.8;assert(dentPoint(p,box,[0,0,1,0],out).z<1.4);
});
for(const [id,create] of Object.entries(atlas))test(id+' deforms real geometry, detaches panels and repairs without changing root scale',()=>{
 const scene=new T.Scene(),root=create(scene);
 root.position.set(14,0,14);const scale=root.scale.clone(),original=new Map();
 root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh)original.set(o,o.geometry);});
 const state={total:1,zones:[.0,.0,1,.0],parts:null};
 const view=createDamageView(scene,()=>.0);view.apply(id,root,state);
 assert(root.scale.equals(scale));assert([...original].some(([o,g])=>o.geometry!==g),id+' no deformed geometry');
 const changed=[...original].filter(([o,g])=>o.geometry!==g);
 for(const [o,g] of changed){
  assert(o.geometry.attributes.position.array.every(Number.isFinite));assert.notEqual(o.geometry.attributes.position.array,g.attributes.position.array);
 }
 const shards=view.shards.get(id);assert(shards?.length>0,id+' no fragment');
 assert(shards.length<=3);assert(shards.every(p=>p.mesh.parent===scene));const pos=shards[0].mesh.position.clone();
 for(let i=0;i<90;i++)view.update(1/30);
 assert(shards[0].mesh.position.distanceTo(pos)>.02);
 const snap=JSON.parse(JSON.stringify(state));assert(snap.parts.every(p=>p.pose?.length===6));
 view.repair(id);assert([...original].every(([o,g])=>o.geometry===g));assert(root.scale.equals(scale));assert(!view.shards.has(id));
});
test('legacy destroyed records use a localized dent; side of impact is persistent',()=>{
 const scene=new T.Scene(),root=createTrailBike(scene).root;root.position.set(10,0,10);
 const f=createSandboxFleet([['bike',.8]],scene);f.visual('bike',root);
 const t={id:'bike',pose:{x:10,z:10,yaw:0},contains:()=>true};
 new Array(4).fill(0).forEach(()=>f.impact({x:8,z:10},{x:9.8,z:10},4,[t]));
 assert(f.broken('bike'));f.visual('bike',root);const row=f.snapshot()[0];
 assert(row[2][0]>.0);assert(row[2][2]>.0);assert(row[3]?.length>0);
 assert(createSandboxFleet(JSON.parse(JSON.stringify([row]))).broken('bike'));
});

test('every ground/air vehicle and trailer carries the SET7 brand without changing logical ID',()=>{
 for(const [id,name] of Object.entries(SET7_NAMES)){const root=atlas[id](new T.Scene());assert.equal(root.userData.brand,'SET7',id);assert.equal(root.userData.vehicleName,name,id);}
});

test('escavadeiras: impacto e save antigo nunca deformam pinos, esteiras, braço, cilindros ou concha',()=>{
 for(const id of ['excavator','backhoe']){
  const scene=new T.Scene(),view=createDamageView(scene,()=>0),m=id==='excavator'?createBatExcavator(scene):createBackhoe(scene);
  const root=m.root,machinePose={x:10,z:12,yaw:.4,ground:.12};
  if(id==='excavator')m.render(machinePose,{swing:.5,boom:-.65,stick:1.66,tilt:-.32});
  else m.render(machinePose);
  const mechanics=new Map(),panels=new Map();let badPath;
  function scan(n,path=''){
   if(n.isMesh){(n.userData.damagePanel?panels:mechanics).set(n,n.geometry);if(n.parent===(m.bucketFrame??m.rearFrame)&&!badPath)badPath=path;}
   n.children.forEach((child,i)=>scan(child,path+'/'+i));
  }
  scan(root);assert(badPath);
  const old={total:1,zones:[.3,.2,.85,.4],parts:[{path:badPath,tri:[0,1,2],pose:[0,0,0,0,0,0]}]};
  view.apply(id,root,old);assert.equal(old.viewVersion,2);assert(!old.parts.some(p=>p.path===badPath));
  assert([...mechanics].every(([node,g])=>node.geometry===g&&node.visible),'mecânica íntegra mesmo em avaria total');
  assert([...panels].some(([node,g])=>node.geometry!==g),'carcaça continua com dano localizado');
  if(id==='excavator')m.render(machinePose,{swing:1.7,boom:-.9,stick:1.2,tilt:.4});
  else m.render(machinePose,undefined,1);
  assert([...mechanics].every(([node,g])=>node.geometry===g),'movimentação mantém juntas intactas');
  view.repair(id);assert([...panels].every(([node,g])=>node.geometry===g));
 }
});

test('save antigo com concha quebrada migra os fragmentos para a chapa e mantém o dano lógico',()=>{
 const scene=new T.Scene(),m=createBatExcavator(scene);m.render({x:5,z:5,yaw:0});
 let path='';const piece=m.bucketFrame.children.find(n=>n.isMesh);
 for(let o=piece;o!==m.root;o=o.parent)path='/'+o.parent.children.indexOf(o)+path;
 const f=createSandboxFleet([['excavator',1,[.1,.1,.9,.3],[{path,tri:[0,1,2]}]]],scene);
 const original=piece.geometry;f.visual('excavator',m.root);assert(f.broken('excavator'));assert.equal(piece.geometry,original);
 const state=f.snapshot()[0];assert.equal(state[4],2);assert(!state[3].some(p=>p.path===path));
 const r=createSandboxFleet([state],scene);assert(r.broken('excavator'));assert.deepEqual(r.snapshot()[0],state);
});
