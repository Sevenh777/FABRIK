import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {Scene,Vector3} from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {fabse7Rig,STEER_LIMIT} from '../fabse7-001.js';
import {createAgroTractor} from '../tractor-model-001.js';

test('FABSE7 mantém implementos, câmera e pivôs independentes ao trocar o médio',async()=>{
 const raw=await readFile(new URL('../fabse7.glb',import.meta.url));
 const {scene}=await new GLTFLoader().parseAsync(raw.buffer.slice(raw.byteOffset,raw.byteOffset+raw.byteLength),'');
 const rig=fabse7Rig(scene),tractor=createAgroTractor(new Scene(),{accent:0xb56534,scale:1.03});
 const original=tractor.root.getObjectByName('front_steering');
 tractor.useFabse7(true,rig);
 assert.equal(original.visible,false);
 assert.equal(scene.children.filter(o=>o.name.startsWith('FABSE7_FABSE')).length,2);
 for(const sign of [-1,1]){
  tractor.render({x:0,z:0,steer:sign,travel:.5,tool:'seed',down:true});
  for(const id of ['FE','FD','TE','TD']){
   const w=scene.getObjectByName('Roda_'+id);
   assert.equal(w.parent.rotation.y,id[0]==='F'?sign*STEER_LIMIT:0);
   assert(w.rotation.z<0);
  }
 }
 assert(tractor.eye(new Vector3()).y>1);
 tractor.setInterior(true);assert.equal(scene.getObjectByName('Vidros').visible,false);
 tractor.setInterior(false);assert.equal(scene.getObjectByName('Vidros').visible,true);
 const visibleTools=()=>tractor.root.children.filter(c=>c.visible&&c!==scene);
 const seed=visibleTools();assert.equal(seed.length,1);
 tractor.render({x:0,z:0,tool:'plow'});
 assert.equal(visibleTools().length,1);assert.notEqual(seed[0],visibleTools()[0]);
 tractor.useFabse7(false);assert(!scene.visible&&original.visible);
 tractor.dispose();assert(!scene.parent);
});
