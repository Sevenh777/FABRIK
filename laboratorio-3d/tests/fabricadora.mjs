// Fabricadora de equipamentos: componentes entram, kits saem e circulam pela logística.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {companyCatalogs,handmade} from '../company-catalogs-001.js';
import {exclusiveEquipment,fabricatorRules,projectRules} from '../economy-001.js';
import {powerUse,powerRules} from '../power-rules-001.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);return fn();}
 finally{Math.random=random;}
}
const make=(state,extra)=>seeded(()=>createFabrik3DCore({size:192,empty:true,state,roadPlanner:createVillageRoads,...extra}));
const start=make().exportState();
const load=change=>{const s=structuredClone(start);change?.(s);return make(s);};
const KITS=Object.keys(fabricatorRules.equipment),BASIC=KITS.filter(k=>fabricatorRules.equipment[k]===null);
// Área livre de 11 × 7 com gerador, poste e a fabricadora no centro, saída para leste.
function plant(change){
 const c=load(s=>{for(const k in s.inv)s.inv[k]=999;for(const k in s.kit)s.kit[k]=20;change?.(s);});
 let o;
 for(let i=0;i<c.grid.length&&!o;i++){
  const {x,z}=c.coords(i);let free=true;
  for(let a=0;a<77&&free;a++)free=c.unlocked(i)&&x<180&&c.plan('storage',x+a%11,z+Math.floor(a/11),0,false,-2).ok;
  if(free)o={x:x+5,z:z+3};
 }
 const put=(k,dx,dz,d=0)=>{const r=c.build(k,o.x+dx,o.z+dz,d);assert(r.ok,k+': '+r.reason);return c.grid[r.index];};
 put('generator',-2,-3);put('pole',-1,-2);c.feed(o.x-2,o.z-3,'coal',20);
 return {c,o,put,m:put('fabricator',0,0),run(n){for(let i=0;i<n;i++)c.tick();}};
}
const fill=(c,o,k)=>{for(const [a,n] of Object.entries(c.C[k]))assert(c.feed(o.x,o.z,a,n),k+' '+a);};

test('lista: básicos liberados, exclusivos só com projeto, todos com vendedor',()=>{
 const c=load();
 assert.deepEqual(c.recipes.fabricator,KITS);
 for(const k of KITS){
  assert(c.TYPES.includes(k),k);assert.equal(c.fabricationUnlocked(k),BASIC.includes(k),k);
  assert(!BASIC.includes(k)||!Object.hasOwn(exclusiveEquipment,k),k);
  assert(!handmade.structures.includes(k),k);assert.equal(!c.sellerOf(k),!!c.maintenance.stations[k],k);
  assert.equal(c.R[k][0],c.C[k],k+' usa a receita existente');
  for(const [a,n] of Object.entries(c.C[k]))assert(c.I[a],k+' '+a);
  assert.equal(c.canHandCraft(k),false,k);
 }
 assert(!KITS.includes('fabricator'));assert.equal(c.fabricationUnlocked('electricblast'),false);
 assert(!Object.hasOwn(exclusiveEquipment,'fabricator'));
});

test('sem dependência circular: tudo o que ela exige existe sem nenhuma fabricadora',()=>{
 const c=load(),buys=new Set(Object.values(companyCatalogs).flatMap(s=>s.sells).filter(k=>!exclusiveEquipment[k]&&k!=='fabricator'));
 const have=new Set([...c.deposits.map(d=>d.k),'water','naphtha']);
 for(let more=true;more;){
  more=false;
  for(const [machine,list] of Object.entries(c.recipes))if(buys.has(machine))for(const k of list)
   if(!have.has(k)&&Object.keys(c.R[k]?.[0]||{x:1}).every(a=>have.has(a))){have.add(k);more=true;}
 }
 for(const k of ['fabricator',...KITS])for(const a of Object.keys(c.C[k]))assert(have.has(a),k+' exige '+a);
});

test('compra somente no local, na VÉRTICE, sem reputação; à mão não',()=>{
 const c=load(s=>{s.cash=3000;for(const k in s.inv)s.inv[k]=999;}),p=c.companySpot('vertice');
 assert.equal(c.sellerOf('fabricator').key,'vertice');assert.equal(c.craftCatalog('fabricator'),false);
 assert.equal(c.buyFromCompany('vertice','fabricator',1,null).ok,false);
 assert(c.buyFromCompany('vertice','fabricator',1,p).ok);
 assert.equal(c.kit.fabricator,1);assert.equal(c.getCash(),0);
});

test('cada kit gasta exatamente a receita, no tempo e com a energia previstos',()=>{
 const {c,o,m,run:step}=plant(s=>{s.projects=Object.keys(projectRules);});
 const run=n=>{for(;n>0;n-=50){c.feed(o.x-2,o.z-3,'coal',20);step(Math.min(n,50));}};
 for(const k of KITS){
  c.feed(o.x-2,o.z-3,'coal',20);assert(c.setRecipe(o.x,o.z,k));fill(c,o,k);
  const before=c.kit[k],inv={...c.inv},ticks=Math.ceil(c.componentTimes[k]/.4-1e-9);
  run(ticks-1);assert.equal(m.out[k]||0,0,k+' cedo demais');
  assert.equal(c.getPowerStatus().supplied>=powerUse.fabricator,true,k);
  run(1);assert.equal(m.out[k],1,k);assert(Object.values(m.buf).every(n=>n===0),k);
  assert(c.collect(o.x,o.z).ok);assert.equal(c.kit[k],before+1,k);assert.deepEqual({...c.inv,coal:0},{...inv,coal:0},k);
  m.t=0;
 }
});

test('sem energia não fabrica nem gasta; parada não consome',()=>{
 const {c,o,m,run}=plant();
 run(2);assert.equal(c.getPowerStatus().demand,powerUse.fabricator*powerRules.idleShare,'só o residual');
 assert(c.removeAt(o.x-1,o.z-2).ok&&c.removeAt(o.x-2,o.z-3).ok);fill(c,o,'furnace');run(60);
 assert.equal(m.status,'Sem conexão');assert.equal(m.buf.stone,5);assert.equal(m.out.furnace||0,0);
});

test('recusa combustível, material fora da receita e kit não liberado',()=>{
 const {c,o,m}=plant();
 assert.equal(c.feed(o.x,o.z,'coal',1),false);assert.equal(c.feed(o.x,o.z,'gear',1),false);
 for(const k of ['electricblast','fabricator','steel'])assert.equal(c.setRecipe(o.x,o.z,k),false,k);
 const i=c.idx(o.x,o.z);
 for(const d of [0,1,3])assert(c.canConnectInput(i,d,'stone'),d);
 assert.equal(c.canConnectInput(i,2,'stone'),false,'a saída não recebe');
 assert.equal(c.canConnectInput(i,0,'coal'),false);assert(c.canConnectOutput(i,0));
 // Trocar o kit devolve os componentes.
 fill(c,o,'furnace');const n=c.inv.stone;assert(c.setRecipe(o.x,o.z,'mine'));assert.equal(c.inv.stone,n+5);assert.equal(m.buf.stone,0);
});

test('linha completa: depósito → esteira → fabricadora → esteira → depósito → braço',()=>{
 const {c,o,put,run}=plant();
 put('storage',-3,0);put('belt',-2,0);put('belt',-1,0);put('belt',1,0);const store=put('storage',2,0);
 const arm=put('inserter',3,0),last=put('storage',4,0);
 assert(c.setStorageExport(o.x-3,o.z,true));assert.equal(c.transferStorage(o.x-3,o.z,'stone',15),15);
 assert(c.setStorageFilter(o.x+2,o.z,'furnace'));assert(c.setArmFilter(o.x+3,o.z,'furnace'));
 assert(c.build('pole',o.x+2,o.z-2,0).ok);
 let onBelt=false;for(let i=0;i<200;i++){run(1);onBelt||=c.grid[c.idx(o.x+1,o.z)].item==='furnace';}
 assert(onBelt);assert.equal((store.stock.furnace||0)+(last.stock.furnace||0),3);
 assert.equal(last.stock.furnace,3,arm.status);
 const kits=c.kit.furnace;
 assert.equal(c.transferStorage(o.x+4,o.z,'furnace',2,true),2);assert.equal(c.kit.furnace,kits+2);
 assert.equal(c.transferStorage(o.x+4,o.z,'furnace',1),1);assert.equal(c.kit.furnace,kits+1);
 assert(c.collect(o.x+4,o.z).ok);assert.equal(c.kit.furnace,kits+3);assert(!('furnace' in c.inv));
});

test('saída cheia para sem perder material; remover devolve kits e componentes',()=>{
 const {c,o,m,run}=plant();
 for(let i=0;i<8;i++){c.feed(o.x,o.z,'stone',20);run(30);}
 assert.equal(m.out.furnace,6);assert.equal(m.status,'Saída bloqueada');
 const kits=c.kit.furnace,stone=c.inv.stone,buf=m.buf.stone;
 assert(c.removeAt(o.x,o.z).ok);
 assert.equal(c.kit.furnace,kits+6);assert.equal(c.inv.stone,stone+buf);
});

test('kit não é mercadoria: Expedição e empresas não o compram',()=>{
 const {c}=plant();
 assert.equal(c.sell('furnace',1),false);
 assert.equal(c.sellToCompany('ferrum','furnace',1,c.companySpot('ferrum')).ok,false);
 const ship=c.grid.findIndex(m=>m?.type==='shiplarge'),p=c.coords(ship);
 // Uma esteira com kit encostada na Expedição fica parada, sem sumir com a carga.
 const s=c.exportState();s.grid[ship-1]={type:'belt',dir:0,item:'furnace'};
 if(start.grid[ship-1]===null&&start.water[ship-1]===0){
  const d=make(s);for(let i=0;i<5;i++)d.tick();assert.equal(d.grid[ship-1].item,'furnace',p.x+','+p.z);
 }
});

test('save: kits em máquina, esteira, filtro e depósito voltam iguais e a produção continua',()=>{
 const {c,o,put,run}=plant();
 put('belt',1,0);put('storage',2,0);put('split',0,2);
 assert(c.setJunctionFilter(o.x,o.z+2,0,'mine'));c.setRecipe(o.x,o.z,'mine');
 for(let i=0;i<3;i++){fill(c,o,'mine');run(47);}
 // A energia é recalculada no primeiro tick depois de abrir.
 const saved=c.exportState(),again=make(structuredClone(saved));c.grid[c.idx(o.x,o.z)].electricOn=false;saved.grid[c.idx(o.x,o.z)].electricOn=false;
 assert.deepEqual(again.exportState(),saved);
 for(let i=0;i<50;i++){c.tick();again.tick();}
 assert.deepEqual(again.exportState(),c.exportState());
 const bad=structuredClone(saved);bad.grid[c.idx(o.x,o.z)].recipe='laboratory';assert.throws(()=>make(bad));
 const wrong=structuredClone(saved);wrong.inv.furnace=1;assert.throws(()=>make(wrong));
});

test('cópia, giro e movimento mantêm a receita; Modo Teste funciona',()=>{
 const {c,o}=plant();c.setRecipe(o.x,o.z,'saw');
 const i=c.idx(o.x,o.z),r=c.copyGroup([i],0,2);assert(r.ok,r.reason);
 assert.equal(c.grid[r.indices[0]].recipe,'saw');assert(c.rotateAt(o.x,o.z).ok);
 assert(c.moveAt(i,o.x+1,o.z,0,false).ok);assert.equal(c.grid[c.idx(o.x+1,o.z)].recipe,'saw');
 const t=make(undefined,{sandbox:true}),free=t.coords(t.grid.findIndex((_,j)=>{const p=t.coords(j);return t.unlocked(j)&&t.plan('fabricator',p.x,p.z,0).ok;}));
 assert(t.build('fabricator',free.x,free.z,0).ok);assert(t.feed(free.x,free.z,'stone',5));
});
