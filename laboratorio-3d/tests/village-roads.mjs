import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads,companySites} from '../village-roads-001.js';
import {forestSite} from '../forest-relic-001.js';
import {chooseEtherOfficeSite} from '../ether-office-site-001.js';
import {chooseEterLabSite} from '../eter-lab-site-001.js';
import {eterSignSite} from '../eter-sign-001.js';
import {createEnvironment,environmentMath} from '../environment-037.js';
import * as T from 'three';
const seed=(n,fn)=>{const r=Math.random;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/2**32);try{return fn();}finally{Math.random=r;}};
const roadPlanner=(w,s)=>createVillageRoads(w,s,[[forestSite(w),10],[chooseEtherOfficeSite(w,environmentMath),12],
  [eterSignSite(w),5],[chooseEterLabSite(w,environmentMath),11]].filter(([p])=>p).map(([p,r])=>({...p,r})));
const make=(extra={})=>createFabrik3DCore({empty:true,size:192,...extra});
function connected(c){
 const {sites,spine,hub,mask,buildings}=c.publicRoads;
 assert.equal(sites.length,7);
 assert(!sites.some(s=>s.id===4));
 const visited=new Set(),network=new Set(spine),q=[c.idx(hub.x,hub.z)];
 while(q.length){const i=q.pop();if(visited.has(i)||!network.has(i))continue;visited.add(i);const {x,z}=c.coords(i);q.push(c.idx(x+1,z),c.idx(x-1,z),c.idx(x,z+1),c.idx(x,z-1));}
 for(const p of sites)assert(visited.has(c.idx(p.x,p.z)),'sede '+p.id+' desconectada');
 for(let i=0;i<mask.length;i++)if(mask[i]||buildings[i]){
  assert(!c.grid[i]&&c.land[i]==null,'sobre jazida ou estrutura '+i);
 }
 return spine;
}
test('sete polos conectados; planejamento não sobrescreve jazidas ou progresso',()=>{
 for(let k=0;k<12;k++){
  const plain=seed(k,()=>make()),trial=seed(k,()=>make({roadPlanner}));
  connected(trial);const state=trial.exportState();delete state.villageRoads;
  // The new world plans TIMBER after hydrology. Other buildings, regions and
  // deposits do not move. Importing an existing world still preserves rivers.
  const withoutTimber=grid=>grid.map((m,i)=>m?.type==='lumberyard'||m?.type==='part'&&grid[m.owner]?.type==='lumberyard'?null:m);
  const expected=plain.exportState();
  assert.deepEqual(withoutTimber(state.grid),withoutTimber(expected.grid));
  assert.deepEqual(state.deposits,expected.deposits);assert.deepEqual(state.regions,expected.regions);
  assert.deepEqual(make({state}).exportState(),state);
  const legacy=make({state:expected,roadPlanner});
  const saved=legacy.exportState();delete saved.villageRoads;
  assert.deepEqual(saved,expected);
  assert.equal(trial.regions.filter(r=>r.owned).length,1);
 }
});
test('moto cruza estrada em terrenos bloqueados e pontes, sem liberar construção',()=>{
 const c=seed(18,()=>make({roadPlanner})),spine=connected(c);
 const blocked=spine.filter(i=>!c.unlocked(i)),bridges=spine.filter(i=>c.waterAt(i));
 assert(blocked.length>0&&bridges.length>0);
 let fills=0;
 for(const i of new Set([...blocked,...bridges])){
  const {x,z}=c.coords(i),v={x,z,type:'trail',yaw:0};
  assert(c.fleet.collision.fits(v),'moto travada em '+x+','+z);fills++;
  if(!c.unlocked(i)){assert(!c.plan('belt',x,z,0).ok);assert(!c.collect(x,z).ok);}
 }
 assert(fills>30);
 const outside=c.grid.findIndex((m,i)=>!m&&!c.unlocked(i)&&!c.publicRoads.allows(i)&&!c.waterAt(i)&&c.land[i]==null);
 const p=c.coords(outside);assert(c.fleet.collision.blocked(p.x,p.z,.2));
});
test('preserva save avançado existente e moto estacionada em estrada bloqueada',()=>{
 const a=seed(34,()=>make({sandbox:true}));
 let added=0;
 for(let z=66;z<125&&added<130;z++)for(let x=66;x<110&&added<130;x++)if(a.build('belt',x,z,0).ok)added++;
 assert.equal(added,130);
 const s=a.exportState();s.cash=4321;
 const c=make({state:s,roadPlanner});const spine=connected(c);
 const {x,z}=c.coords(spine.find(i=>!c.unlocked(i)&&!c.waterAt(i)));
 const next=c.exportState();next.vehicles.push({id:1,type:'trail',x,z,yaw:0,fuel:6,distance:12});
 const again=make({state:next,roadPlanner});assert.equal(again.getCash(),4321);
 assert.deepEqual(again.publicRoads.snapshot(),c.publicRoads.snapshot());
 assert.deepEqual(again.fleet.snapshot(),next.vehicles);
 assert.equal(again.grid.filter(m=>m?.type==='belt').length,130);
});
test('cenário limpa colisões só no corredor e mantém estrada após rebuild',()=>{
 const c=seed(2,()=>make({roadPlanner})),s=new T.Scene(),env=createEnvironment(s,new T.Mesh(),new T.GridHelper());
 env.sync(c);const roads=s.getObjectByName('village_roads');
 assert(roads.children.length>8);const pieces=[...roads.children];env.sync(c);assert.deepEqual(roads.children,pieces);
 const oldRoad=connected(c);
 for(const i of oldRoad){const {x,z}=c.coords(i);assert(!c.fleet.collision.blocked(x,z,.2),x+','+z);}
 env.sync(seed(3,()=>make({roadPlanner})));assert.notEqual(roads.children[0],pieces[0]);
});
test('o motor da moto roda pela divisa sem desbloquear a região',()=>{
 const start=seed(19,()=>make({roadPlanner})),plan=start.publicRoads;
 let run=null;
 for(const i of plan.spine){
  if(!start.unlocked(i)||start.waterAt(i))continue;
  const {x,z}=start.coords(i);
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const cells=Array.from({length:8},(_,n)=>start.idx(x+dx*n,z+dz*n));
   if(cells.every(j=>plan.allows(j))&&!start.unlocked(cells[6])){run={x,z,dx,dz};break;}
  }
  if(run)break;
 }
 assert(run);
 const {x,z,dx,dz}=run,yaw=Math.atan2(-dx,-dz),s=start.exportState();
 s.vehicles=[{id:1,type:'trail',x,z,yaw,fuel:8,distance:0}];
 const c=make({state:s,roadPlanner});const env=createEnvironment(new T.Scene(),new T.Mesh(),new T.GridHelper());env.sync(c);
 const v=c.fleet.vehicles[0];assert(c.fleet.mount(v));
 for(let tick=0;tick<300&&v.distance<6;tick++)c.fleet.update({gas:.28},1/60);
 assert(v.distance>=6&&v.fuel<8);
 assert(!c.unlocked(c.idx(Math.round(v.x),Math.round(v.z))));
 assert.equal(c.regions.filter(r=>r.owned).length,1);
});
test('save oficial no envelope v1 preserva progresso e reexporta o traçado estável',async()=>{
 const {buildSaveFile,parseSaveFile,serializeSaveFile}=await import('../save-transfer-001.js');
 const before=seed(2026,()=>make());
 const slot=before.exportState();
 slot.cash=4321;
 const fixture={schema:1,savedAt:0,core:slot,trainingStep:3,trainingPan:true,trainingZoom:true,camera:{position:[45,28,41],target:[96,0,96]}};
 const pack=state=>serializeSaveFile(buildSaveFile(state,{labVersion:'0.3.40',now:new Date(0)}));
 const opts={trainingTaskCount:30,createCore:options=>createFabrik3DCore({...options,roadPlanner})};
 const imported=parseSaveFile(pack(fixture),opts);
 assert(imported.ok,imported.error);
 assert.deepEqual(imported.file.state,fixture);
 const after=make({state:imported.file.state.core,roadPlanner}),exported=after.exportState();
 const migrated=pack({...fixture,core:exported});
 assert(parseSaveFile(migrated,opts).ok);
 const {villageRoads,...preserved}=exported;
 assert.deepEqual(preserved,fixture.core);
 assert.deepEqual(make({state:exported,roadPlanner}).exportState(),exported);
 assert(!parseSaveFile(pack({...fixture,core:{...exported,villageRoads:{...villageRoads,spine:[villageRoads.spine[0],villageRoads.spine[0]]}}}),opts).ok);
 assert(!parseSaveFile(pack({...fixture,core:{...exported,villageRoads:{...villageRoads,spine:villageRoads.spine.slice(0,1)}}}),opts).ok);
});


test('save legado remove apenas a sede eletrônica e preserva a estrada e a indústria',()=>{
 let state;
 // Reproduz a geração antiga com a sede 1 ainda cadastrada.
 companySites[1]=['Polo Eletrônico','eletrônica'];
 try{state=seed(27,()=>make({roadPlanner})).exportState();}
 finally{delete companySites[1];}
 assert(state.villageRoads.sites.some(p=>p.id===1));
 const after=make({state,roadPlanner}).exportState();
 const expected=structuredClone(state);
 expected.villageRoads.sites=expected.villageRoads.sites.filter(p=>p.id!==1);
 assert.deepEqual(after,expected);
 assert.deepEqual(make({state:after,roadPlanner}).exportState(),after);
});
