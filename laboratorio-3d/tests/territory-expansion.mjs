import test from 'node:test';
import assert from 'node:assert/strict';
import {factory,wrap,seeded,project} from './territory-migration.mjs';
import {openExperimentalCore,parseExperimentalImport} from '../playable-territory-001.js';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {remapLegacyCell} from '../territory-layout-001.js';
import {EXPANDED_DEPOSITS} from '../territory-expansion-001.js';

function projectPlayable(raw){const c=structuredClone(raw);c.deposits.length=105;return project(c);}
for(const level of [0,1,2,3])test('expansão jogável preserva a fábrica '+level,()=>{
 const core=seeded(19,()=>createFabrik3DCore({empty:true,size:192,state:factory(level).core})).exportState(),file=wrap(core),text=JSON.stringify(file);
 const result=seeded(10,()=>parseExperimentalImport(text));assert(result.ok,result.error);
 const expanded=result.file.state.core;
 assert.deepEqual(result,seeded(99,()=>parseExperimentalImport(text)));
 assert.deepEqual(result.file.state.camera,file.state.camera);
 assert.deepEqual(projectPlayable(expanded),core);
 const a=createFabrik3DCore({empty:true,size:192,state:core}),b=openExperimentalCore({state:expanded});
 assert.deepEqual(b.exportState(),expanded);
 assert.equal(b.regions.length,36);
 assert.equal(b.regions.filter(r=>r.id>=9&&r.owned).length,0);
 assert.equal(b.deposits.length,EXPANDED_DEPOSITS);
 for(const r of a.regions)assert.deepEqual(b.regions[r.id],r);
 for(const south of [false,true]){
  for(let cross=0;cross<192;cross++){
   const at=(d)=>south?b.idx(cross,d):b.idx(d,cross);
   if(b.waterAt(at(191))===1)assert.equal(b.waterAt(at(192)),1);
  }
 }
 for(let t=0;t<32;t++){
  seeded(t,()=>a.tick());seeded(t,()=>b.tick());
  if(t%8===7)assert.deepEqual(projectPlayable(b.exportState()),a.exportState());
 }
 assert.equal(JSON.stringify(file),text);
});
test('região adjacente liberada, construção real e reabertura no extremo',()=>{
 const {core}=factory(3),b=openExperimentalCore({state:core});
 assert(!b.unlockRegion(b.regionAt(b.idx(383,383)).id).ok);
 const east=b.regionAt(b.idx(192,96));assert(b.regionAdjacent(east.id));assert(b.unlockRegion(east.id).ok);
 let p;for(let z=64;z<128&&!p;z++)for(let x=192;x<256;x++){
  const i=b.idx(x,z);if(!b.grid[i]&&!b.waterAt(i)&&b.land[i]===null){p={x,z};break;}
 }
 assert(p);
 const s=openExperimentalCore({state:b.exportState(),sandbox:true});
 assert(s.build('belt',p.x,p.z,0).ok);
 assert.equal(openExperimentalCore({state:s.exportState()}).grid[b.idx(p.x,p.z)].type,'belt');
 assert.equal(s.idx(384,0),-1);assert.equal(s.idx(0,384),-1);
});
test('expansão não é reexecutada, rejeita geometria/save inválidos e não abre no núcleo oficial',()=>{
 const s=openExperimentalCore({state:factory(3).core}).exportState();
 assert.throws(()=>createFabrik3DCore({size:192,state:s}));
 const round=parseExperimentalImport(JSON.stringify(wrap(s)));
 assert(round.ok,round.error);assert.deepEqual(round.file.state.core,s);
 for(const edit of [x=>x.W=383,x=>x.territory.legacy.landmarks.eterSign={x:383,z:100,yaw:0},x=>x.water.pop(),x=>x.deposits.pop(),
  x=>x.grid[remapLegacyCell(0)]={type:'part',owner:123456}]){
  const invalid=structuredClone(s);edit(invalid);assert(!parseExperimentalImport(JSON.stringify(wrap(invalid))).ok);
 }
});
