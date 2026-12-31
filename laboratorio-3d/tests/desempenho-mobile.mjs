import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {createEnvironment} from '../environment-037.js';
import {createMotionBatches} from '../motion-batches-001.js';
import {indicatorMaterials,makeIndustrialVisual,updateIndustrial} from '../industrial-pack-023.js';
import {addTerminal,distanceGeometry} from '../conveyors-001.js';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';

function fixture(){
 const parent=new T.Group(),core=createFabrik3DCore({size:32,sandbox:true,empty:true});
 const batches=createMotionBatches(parent,indicatorMaterials);
 function add(type,x){
  const id=core.idx(x,5),m={type,dir:0,stock:{},status:'Operando'};
  const a=makeIndustrialVisual(core,m,id,true);
  a.root.position.set(x,0,5);a.root.userData.machineIndex=id;parent.add(a.root);
  return a;
 }
 const update=()=>{parent.updateMatrixWorld(true);batches.sync();};
 return {parent,core,batches,add,update};
}
test('rotores preservam pivôs, matrizes e célula de seleção ao girar e reconstruir',()=>{
 const {parent,core,batches,add,update}=fixture();
 const machines=[add('saw',3),add('saw',5)];
 const spin=machines[0].fx.find(f=>f.kind==='spin').o;
 const tooth=spin.children.at(-1);
 batches.build(machines);update();
 const batch=parent.children.find(o=>o.isInstancedMesh&&o.geometry===tooth.geometry);
 assert.ok(batch.count>=2);
 const before=batch.instanceMatrix.version;
 update();assert.equal(batch.instanceMatrix.version,before);
 updateIndustrial(machines[0],core,.04,true,3,.5,2);update();
 assert.ok(batch.instanceMatrix.version>before);
 assert.deepEqual(Array.from(batch.instanceMatrix.array.slice(0,16)),
  spin.children.find(o=>o.geometry===tooth.geometry).matrixWorld.elements.map(Math.fround));
 assert.deepEqual([...new Set(batch.userData.beltInstanceCells)],machines.map(a=>a.index));
 spin.visible=false;update();
 assert.ok(!batch.userData.beltInstanceCells.includes(machines[0].index));
 spin.visible=true;update();
 assert.ok(batch.userData.beltInstanceCells.includes(machines[0].index));
 batches.build(machines);update();
 assert.equal(batch.parent,null);
 assert.equal(tooth.layers.mask,0);
 batches.clear();assert.equal(tooth.layers.mask,1);
 assert.equal(parent.children.length,2);
});
test('indicadores acesos e apagados mantêm material e seleção individual',()=>{
 const {parent,batches,add,update}=fixture();
 const machines=[add('storage',3),add('storage',5)];
 batches.build(machines);update();
 const signals=parent.children.filter(o=>o.isInstancedMesh);
 assert.equal(signals.length,2);
 const [lit,off]=signals;
 assert.equal(lit.count,6);assert.equal(off.count,0);
 for(const f of machines[0].fx)if(f.kind==='stock')f.o.material=indicatorMaterials[1];
 update();assert.equal(off.count,3);assert.equal(lit.count,3);
 assert.deepEqual(off.userData.beltInstanceCells,Array(3).fill(machines[0].index));
 assert.deepEqual(lit.userData.beltInstanceCells,Array(3).fill(machines[1].index));
 const point=new T.Vector3().setFromMatrixPosition(machines[0].fx.find(f=>f.kind==='stock').o.matrixWorld);
 const hit=new T.Raycaster(point.add(new T.Vector3(0,0,1)),new T.Vector3(0,0,-1)).intersectObject(off)[0];
 assert.equal(off.userData.beltInstanceCells[hit.instanceId],machines[0].index);
});
test('terminais distantes preservam rolete e guias com menos triângulos',()=>{
 for(const dock of [true,false]){
  const parent=new T.Group();addTerminal(parent,0,0,0,dock);
  const full=parent.children[0].geometry,far=distanceGeometry(full);
  assert.ok(far.attributes.position.count<full.attributes.position.count);
  assert.equal(far.attributes.color.count,far.attributes.position.count);
  far.computeBoundingBox();assert.ok(far.boundingBox.max.y>.33);
 }
});

test('desgaste do solo cobre cada pixel pintado e limpa as áreas removidas',()=>{
 const core=createFabrik3DCore({size:64,sandbox:true,empty:true});
 const scene=new T.Scene(),env=createEnvironment(scene,new T.Mesh(),new T.GridHelper());
 env.sync(core);
 const root=scene.getObjectByName('decorative_environment');
 const layer=root.children.find(o=>o.material?.map?.isDataTexture&&o.material?.opacity===.86);
 const {geometry,material}=layer,tex=material.map,initial=tex.image.data.slice();
 const id=core.grid.findIndex((m,i)=>!m&&!core.waterAt(i)&&!core.land[i]&&core.coords(i).z<20);
 assert.ok(id>=0);
 core.grid[id]={type:'belt',dir:0};env.sync(core);
 assert.equal(material.map,tex);assert.notDeepEqual(tex.image.data,initial);
 const used=new Set();
 for(let j=0;j<geometry.drawRange.count;j+=6){
  const a=geometry.index.array[j];
  used.add((15-Math.floor(a/17))*16+a%17);
 }
 assert.ok(used.size>0&&used.size<256);
 for(let j=0;j<tex.image.data.length;j+=4)if(tex.image.data[j+3]){
  const pixel=j/4,x=pixel%512,y=Math.floor(pixel/512);
  assert.ok(used.has(Math.floor(y/32)*16+Math.floor(x/32)));
 }
 core.grid[id]=null;env.sync(core);assert.deepEqual(tex.image.data,initial);
});
