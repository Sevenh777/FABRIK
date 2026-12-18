import test from 'node:test';
import assert from 'node:assert/strict';
import {createFabrik3DCore as create} from '../fabrik-regiao-043.js';
import {buildSaveFile,parseSaveFile} from '../save-transfer-001.js';
import {migrateTerritoryCopy as migrate,openTerritoryDryRun as open} from '../territory-migration-001.js';
import {remapLegacyCell as remap} from '../territory-layout-001.js';
import {trainingTasks} from '../training-002.js';
import {forestSite} from '../forest-relic-001.js';
import {eterSignSite} from '../eter-sign-001.js';
import {chooseEtherOfficeSite} from '../ether-office-site-001.js';
import {environmentMath} from '../environment-037.js';

export const seeded=(n,fn)=>{const r=Math.random;Math.random=()=>((n=(Math.imul(n,1664525)+1013904223)>>>0)/2**32);try{return fn();}finally{Math.random=r;}};
export const wrap=core=>buildSaveFile({schema:1,savedAt:1234,core,trainingStep:5,trainingPan:true,trainingZoom:true,
 camera:{position:[100,10,105],target:[96,0,96]}},{labVersion:'0.3.39',now:new Date(1234)});
const opts={trainingTaskCount:trainingTasks.length,createCore:create};
const ok=r=>assert(r?.ok,r?.reason||r?.error);
const point=(p,x,z=0)=>({x:p.x+x,z:p.z+z});
const at=(c,p)=>c.grid[c.idx(p.x,p.z)];
function lot(c,r,w,h){
 for(let z=r.z+1;z<r.z+64-h;z++)for(let x=r.x+1;x<r.x+64-w;x++){
  const p={x,z},free=Array.from({length:w*h},(_,i)=>point(p,i%w,Math.floor(i/w)))
   .every(q=>!at(c,q)&&!c.waterAt(c.idx(q.x,q.z))&&c.land[c.idx(q.x,q.z)]==null);
  if(free)return p;
 }
 throw Error('Lote de teste indisponível.');
}
export function factory(level){
 const c=seeded(118,()=>create({empty:true,size:192,sandbox:true}));
 const roots=[],put=(k,p,d=0)=>ok(c.build(k,p.x,p.z,d));
 for(const id of (level===0?[]:level===1?[4]:level===2?[4,8]:[4,8,0])){
  const p=lot(c,c.regions[id],20,12);roots.push(p);
  put('furnace',p);put('belt',point(p,1));put('inserter',point(p,2));put('storage',point(p,3));
  put('generator',point(p,0,3));put('pole',point(p,1,3));put('battery',point(p,2,3));
  put('electricfurnace',point(p,3,3));put('belt',point(p,4,3));put('storage',point(p,5,3));
  put('pole',point(p,6,3));put('pump',point(p,7,3));put('pipe',point(p,8,3));put('tank',point(p,9,3));
  put('smartwarehouse',point(p,14,0));put('split',point(p,0,8));put('longinserter',point(p,10,8));
  ok(c.buildTunnel(point(p,10,2),point(p,13,2),'underpipe'));ok(c.buildTunnel(point(p,10,5),point(p,13,5)));
  c.feed(p.x,p.z,'iron',20);c.feed(p.x,p.z,'coal',10);c.feed(p.x,p.z+3,'coal',20);c.feed(p.x+3,p.z+3,'iron',20);
  if(level>=2)assert(c.fleet.spawnTest(p.x+12,p.z+10,0));
 }
 if(level>=3){
  const b=c.regions[8];
  let prev=null;for(let z=b.z+1;z<b.z+63;z++)if(c.plan('belt',191,z,0).ok){prev={x:191,z};break;}
  assert(prev);put('belt',prev);
  // Entire train crosses at least one 8-cell visual sector border.
  const p=lot(c,c.regions[6],19,3);
  for(let x=0;x<18;x++)put('belt',point(p,x));
  const d=c.deposits.find(q=>q.k==='iron'&&q.n>1);
  d.n=73;c.deposits.find(q=>q.k==='wood').n=0;
 }
 for(let i=0;i<12;i++)seeded(i,()=>c.tick());
 const core=c.exportState();
 if(level>=1){
  core.cash=499999;core.inv.plate=357;
  if(level>=2)core.regions.fill(true);
  const ship=core.grid.findIndex(m=>m?.type==='shiplarge'),yard=core.grid.findIndex(m=>m?.type==='lumberyard');
  core.market.pending.push({product:'plate',quantity:10,source:'auto',machine:ship},{product:'plate',quantity:2,source:'manual',machine:-1});
  if(level>=3){
   core.vehicles[0].fuel=2.3;core.vehicles[0].distance=86.4;core.vehicles[1].yaw=.74;
  core.market.pending.push({product:'plank',quantity:3,source:'auto',machine:yard});
   core.grid[yard].company={next:99,last:'plank',offer:null,active:{product:'plank',quantity:20,reward:Math.ceil(c.I.plank[2]*20*1.8),delivered:13},completed:3,rep:27,serial:4};
  }
 }
 return {core,roots};
}
export function project(raw){
 const s=structuredClone(raw),a=Array(192**2).fill(null),w=Array(192**2).fill(0);
 const back=i=>Math.floor(i/384)*192+i%384;
 for(let i=0;i<192**2;i++){a[i]=s.grid[remap(i)];w[i]=s.water[remap(i)];
  const m=a[i];
  if(m?.type==='part')m.owner=back(m.owner);
  if(m?.type==='tunnel'||m?.type==='underpipe')m.link=back(m.link);
 }
 for(const d of s.deposits)d.cells=d.cells.map(back);
 for(const o of s.market.pending)if(o.machine!==-1)o.machine=back(o.machine);
 s.grid=a;s.water=w;s.W=s.H=192;s.regions=s.regions.slice(0,9);delete s.territory;
 return s;
}
for(const [level,title] of [[0,'nova'],[1,'pequena'],[2,'intermediária'],[3,'avançada']])test('progresso, coordenadas e simulação: '+title,()=>{
 const {core,roots}=factory(level),file=wrap(core),text=JSON.stringify(file);
 const result=seeded(11,()=>migrate(text));ok(result);
 assert.deepEqual(result,seeded(1234,()=>migrate(text)),'mesma entrada, mesmo resultado');
 assert.equal(JSON.stringify(file),text);
 assert.deepEqual(project(result.file.state.core),core,'cópia persistente conserva todos os dados conhecidos');
 const a=seeded(9,()=>create({empty:true,size:192,state:core})),b=seeded(9,()=>open(result.file));
 const {state}=result.file;
 assert.deepEqual(state.camera,file.state.camera);
 for(const k of ['savedAt','trainingStep','trainingPan','trainingZoom'])assert.equal(state[k],file.state[k]);
 assert.deepEqual(state.core.territory.legacy.landmarks,{forestRelic:forestSite(a),eterSign:eterSignSite(a),etherOffice:chooseEtherOfficeSite(a,environmentMath)});
 assert.equal(b.grid.length,147456);assert.equal(b.regions.length,36);
 assert.equal(b.regions.filter(r=>r.reserved&&!r.owned).length,27);
 for(const r of a.regions){
  assert.deepEqual(b.regions[r.id],r);
  assert.equal(b.regionAt(b.idx(r.x,r.z)).id,r.id);
 }
 assert(!b.unlockRegion(9).ok);assert(!b.plan('belt',192,100,0).ok);
 assert(!parseSaveFile(JSON.stringify(result.file),opts).ok);
 assert(!parseSaveFile(JSON.stringify(wrap(result.file.state.core)),opts).ok);
 assert.deepEqual(project(b.exportState()),a.exportState());
 const footprint=Array.from({length:192**2},(_,i)=>remap(i));
 assert.equal(new Set(footprint).size,192**2);assert.equal(footprint.at(-1),b.idx(191,191));
 for(let t=0;t<32;t++){
  seeded(t,()=>a.tick());seeded(t,()=>b.tick());
  assert.deepEqual(b.getPowerStatus(),a.getPowerStatus());
  if(t%8===7)assert.deepEqual(project(b.exportState()),a.exportState(),'tick '+(t+1));
 }
 for(const p of roots){
  assert.deepEqual(at(a,point(p,3)).stock,at(b,point(p,3)).stock);
  assert.deepEqual(at(a,point(p,9,3)).fluids,at(b,point(p,9,3)).fluids);
 }
 if(level>0){
  assert(a.getCash()>core.cash,'vendas pendentes foram liquidadas');
  assert(roots.some(p=>at(a,point(p,3)).stock.plate>0),'a fábrica produziu após migrar');
 }
});
test('entradas inválidas, interrupção e backup',()=>{
 const core=factory(3).core,original=JSON.stringify(wrap(core));
 const slot=new Map([['save',original]]);
 const reject=(text,signal)=>{const r=migrate(text,{signal});assert.equal(r.ok,false);assert.equal(slot.get('save'),original);return r;};
 const bad=(fn)=>{const t=JSON.parse(original);fn(t.state.core,t);return JSON.stringify(t);};
 reject('{corrompido');reject(bad(s=>s.grid.pop()));reject(bad(s=>s.W=191));reject(bad(s=>delete s.water));
 reject(bad(s=>s.deposits[1].cells[0]=s.deposits[0].cells[0]));
 reject(bad(s=>s.vehicles[1].id=s.vehicles[0].id));
 reject(bad(s=>s.grid.find(m=>m?.type==='part').owner=2**60));reject(bad(s=>s.grid.find(m=>m?.type==='tunnel').link=888888));
 reject(bad(s=>s.market.pending[0].machine=21));reject(bad((s,f)=>f.formatVersion=999));
 const control=new AbortController();control.abort();reject(original,control.signal);
 let checks=0;reject(original,{get aborted(){return ++checks===5;}});
 const migrated=migrate(original);ok(migrated);
 assert.match(reject(JSON.stringify(migrated.file)).error,/já foi migrada/);
 const invalid=structuredClone(migrated.file);invalid.state.core.water[193]=1;
 assert.throws(()=>open(invalid),/extensão sintética/);
 assert.throws(()=>create({size:384,state:migrated.file.state.core}),/não está disponível/);
 slot.set('backup',original);slot.delete('save');slot.set('save',slot.get('backup'));assert(parseSaveFile(slot.get('save'),opts).ok);
});
test('save legado 64 continua no importador normal; teste territorial pede materialização',()=>{
 const core=seeded(12,()=>create({size:64,empty:true})).exportState();
 const f=wrap(core);f.state.camera={position:[34,10,35],target:[32,0,32]};
 const t=JSON.stringify(f);
 assert(seeded(12,()=>parseSaveFile(t,opts)).ok);
 assert.match(migrate(t).error,/192 × 192/);
});

test('não regenera empresa ausente e não retém metadados do chamador por referência',()=>{
 const {core}=factory(0),i=core.grid.findIndex(m=>m?.type==='lumberyard');
 assert(i>=0);
 core.grid[i]=null;for(let j=0;j<core.grid.length;j++)if(core.grid[j]?.owner===i)core.grid[j]=null;
 const r=migrate(JSON.stringify(wrap(core)));ok(r);
 const b=open(r.file);
 assert(!b.grid.some(m=>m?.type==='lumberyard'));
 r.file.state.core.territory.legacy.visualRules='alterado';
 assert.equal(b.exportState().territory.legacy.visualRules,'lab-0.3.39-192');
});
