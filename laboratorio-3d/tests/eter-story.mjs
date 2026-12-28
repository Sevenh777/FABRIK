import test from 'node:test';
import assert from 'node:assert/strict';
import {createEterStory,ETER_CHAPTERS} from '../eter-story-001.js';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {buildSaveFile,serializeSaveFile,parseSaveFile} from '../save-transfer-001.js';
import {introTimberLane} from '../training-timber-intro-001.js';

function make(state,sandbox=false){
 let seed=27;const random=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return createFabrik3DCore({progression:false,empty:true,size:192,state,sandbox,roadPlanner:createVillageRoads});
 }finally{Math.random=random;}
}
function loaded(core){
 const raw=core.exportState(),state={schema:1,savedAt:0,core:raw,trainingStep:20,trainingPan:true,trainingZoom:true,camera:{position:[45,28,41],target:[96,0,96]}};
 const parsed=parseSaveFile(serializeSaveFile(buildSaveFile(state,{labVersion:'0.3.80',now:new Date(0)})),{trainingTaskCount:20,createCore:opts=>make(opts.state)});
 assert(parsed.ok,parsed.error);
 const next=make(parsed.file.state.core);
 // Machine status captions are recomputed by the existing loader.
 const normalize=s=>{for(const m of s.grid)if(m)delete m.status;return s;};
 assert.deepEqual(normalize(next.exportState()),normalize(raw));return next;
}
function campaign(){
 const s=make().exportState();s.regions.fill(true);s.kit.belt=100;return make(s);
}
const order=(c,id)=>c[id==='timber'?'lumberOrder':id+'Order']();
function lane(c,id){
 const p=c.publicRoads[id].ports[0],{x,z}=p.connect;
 assert(c.build('belt',x,z,p.dir).ok);return c.idx(x,z);
}
function deliver(c,i,k){
 assert.equal(c.grid[i].item,null);c.grid[i].item=k;c.tick();c.tick();
 assert.equal(c.grid[i].item,null);
}

test('sete capítulos, sem spoilers, sem pular evidência e sem duplicação',()=>{
 const s=createEterStory();
 for(const chapter of ETER_CHAPTERS){
  assert.equal(s.status().current.id,chapter.id);
  assert.equal(s.status().current.evidence,undefined);
  assert(!s.read(chapter.id));
  assert(!s.record(chapter.kind,'outra',chapter.product));
  if(chapter.product)assert(!s.record(chapter.kind,chapter.id,'iron'));
  for(let i=0;i<chapter.target;i++)assert(s.record(chapter.kind,chapter.id,chapter.product));
  assert(s.status().ready);assert.equal(s.status().current.evidence,chapter.evidence);
  assert(!s.record(chapter.kind,chapter.id,chapter.product));
  assert(!s.read('outro'));assert(s.read(chapter.id));assert(!s.read(chapter.id));
 }
 assert(s.status().finished);assert.equal(s.status().records.length,7);
 assert.deepEqual(createEterStory({state:s.snapshot()}).snapshot(),s.snapshot());
});

test('migração antiga, progresso inválido, isolamento e cópias defensivas',()=>{
 const old=make().exportState();delete old.eterStory;
 const c=make(old);assert.equal(c.eterStatus().chapter,0);
 for(const k of ['grid','inv','kit','cash','market','regions'])assert.deepEqual(c.exportState()[k],old[k]);
 const external=c.eterStatus();external.current.id='atlas';external.records.push({});
 assert.equal(c.eterStatus().current.id,'timber');assert.equal(c.eterStatus().records.length,0);
 const invalid=[null,{}, {version:1,chapter:1,progress:0,read:['atlas']},
  {version:1,chapter:0,progress:2,read:[]},{version:1,chapter:7,progress:1,read:ETER_CHAPTERS.map(c=>c.id)},
  {version:1,chapter:8,progress:0,read:[]},{version:1,chapter:0,progress:NaN,read:[]}];
 for(const state of invalid)assert.throws(()=>createEterStory({state}),/Éter/);
 assert.throws(()=>make({...old,eterStory:{version:9}}),/Éter/);
 const s=c.exportState();s.eterStory.progress=1;
 const sandbox=make(s,true),before=sandbox.exportState().eterStory;
 assert(!sandbox.readEterRecord('timber'));assert(!sandbox.acceptEterOrder());assert(!sandbox.consultAuroraRecord());
 sandbox.tick();assert.deepEqual(sandbox.exportState().eterStory,before);
 assert(!createFabrik3DCore({progression:false,empty:true,size:64}).eterStatus().enabled);
});

test('encomenda do capítulo exige região e preserva contrato aceito',()=>{
 const c=make();assert(!c.acceptEterOrder());
 const s=c.exportState();s.regions[3]=true;s.kit.belt=1;let d=make(s);
 assert(d.acceptLumberOrder());const before=d.lumberOrder();
 // O capítulo entra depois do contrato já aceito e não o altera; só há um por vez.
 assert(d.acceptEterOrder());assert(!d.acceptEterOrder());
 assert.deepEqual(d.lumberOrder().contracts[0],before.contracts[0]);assert.equal(d.lumberOrder().contracts.length,2);
 const i=lane(d,'timber');
 for(let n=0;n<before.quantity;n++)deliver(d,i,before.product);
 assert(d.eterStatus().ready);d=loaded(d);
 assert(!d.acceptEterOrder());assert(d.readEterRecord('timber'));
 assert.equal(d.eterStatus().current.id,'ferrum');
});

test('primeira entrega do tutorial recupera o registro sem comprar a região TIMBER',()=>{
 const saved=make().exportState();saved.kit.belt=1;
 let c=make(saved);assert(c.firstTimberOrder());assert(c.acceptFirstTimberOrder());
 const {path,dir}=introTimberLane(c,c.firstTimberOrder()),p=path.at(-2);
 assert(c.build('belt',p.x,p.z,dir).ok);const i=c.idx(p.x,p.z);
 for(let n=0;n<5;n++)deliver(c,i,'plank');
 assert(!c.eterStatus().ready);c=loaded(c);
 for(let n=5;n<10;n++)deliver(c,i,'plank');
 assert(c.eterStatus().ready);assert(!c.regions[3].owned);
 assert.equal(c.getCash(),60);assert(c.readEterRecord('timber'));
 assert.equal(c.eterStatus().current.id,'ferrum');
});

test('campanha completa com entregas físicas, salvamento parcial e pagamento único',()=>{
 let c=campaign();
 for(const chapter of ETER_CHAPTERS){
  assert.equal(c.eterStatus().current.id,chapter.id);
  if(chapter.kind==='contract'){
   assert(c.acceptEterOrder());const o=order(c,chapter.id);
   assert.equal(o.quantity,20);assert.equal(o.product,chapter.orderProduct);assert(o.accepted);
   const before=c.getCash(),i=lane(c,chapter.id);
   for(let n=0;n<19;n++)deliver(c,i,o.product);
   assert(!c.eterStatus().ready);assert.equal(c.getCash(),before);
   c=loaded(c);assert.equal(order(c,chapter.id).delivered,19);
   // Save while the last unit is travelling to the destination, too.
   c.grid[i].item=o.product;c.tick();c=loaded(c);c.tick();
   assert(c.eterStatus().ready);assert.equal(c.getCash(),before+o.reward);
   const paid=c.getCash();c.tick();assert.equal(c.getCash(),paid);
  }else if(chapter.kind==='shipment'){
   const ship=c.grid.findIndex((m,i)=>m?.type==='shiplarge'&&c.regionAt(i).id===2),p=c.coords(ship);
   const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
   let index=-1;
   for(const [x,z] of [[p.x,p.z],[p.x+2,p.z],[p.x,p.z+1],[p.x+2,p.z+1]]){
    for(const [d,[dx,dz]] of dirs.entries()){
     if(index>=0||!c.canConnectInput(c.idx(x,z),d,'steel'))continue;
     if(c.build('belt',x-dx,z-dz,d).ok)index=c.idx(x-dx,z-dz);
    }
   }
   assert(index>=0);deliver(c,index,'iron');assert.equal(c.eterStatus().progress,0);
   for(let n=0;n<9;n++)deliver(c,index,'steel');
   c=loaded(c);assert.equal(c.eterStatus().progress,9);
   for(let n=9;n<20;n++)deliver(c,index,'steel');
   assert(c.eterStatus().ready);deliver(c,index,'steel');assert.equal(c.eterStatus().progress,20);
  }else{
   const locked=c.exportState();locked.regions[6]=false;assert(!make(locked).consultAuroraRecord());
   assert(c.consultAuroraRecord());assert(!c.consultAuroraRecord());
  }
  c=loaded(c);assert(c.eterStatus().ready);
  assert(c.readEterRecord(chapter.id));assert(!c.readEterRecord(chapter.id));c=loaded(c);
 }
 assert(c.eterStatus().finished);assert.equal(c.eterStatus().records.length,7);
});
