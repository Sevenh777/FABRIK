// Laboratório industrial: compra, energia, entradas, estoque e preparação dos projetos técnicos.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {exclusiveEquipment,fabricatorRules,laboratoryRules} from '../economy-001.js';
import {createProjects,equipmentReleased,technicalProjects} from '../technical-projects-001.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);return fn();}
 finally{Math.random=random;}
}
const make=(state,extra)=>seeded(()=>createFabrik3DCore({size:192,empty:true,state,roadPlanner:createVillageRoads,...extra}));
const start=make().exportState();
const load=change=>{const s=structuredClone(start);change?.(s);return make(s);};
const {accepts,capacity,perItem,power}=laboratoryRules;
// Área livre de 11 × 9 com gerador e poste; o laboratório ocupa (0,0) a (1,1).
function plant(dir=0){
 const c=load(s=>{for(const k in s.inv)s.inv[k]=999;for(const k in s.kit)s.kit[k]=20;});
 let o;
 for(let i=0;i<c.grid.length&&!o;i++){
  const {x,z}=c.coords(i);let free=true;
  for(let a=0;a<99&&free;a++)free=c.unlocked(i)&&x<180&&c.plan('storage',x+a%11,z+Math.floor(a/11),0,false,-2).ok;
  if(free)o={x:x+5,z:z+4};
 }
 const put=(k,dx,dz,d=0)=>{const r=c.build(k,o.x+dx,o.z+dz,d);assert(r.ok,k+': '+r.reason);return c.grid[r.index];};
 put('generator',-3,-4);put('pole',-1,-3);c.feed(o.x-3,o.z-4,'coal',20);
 return {c,o,put,m:put('laboratory',0,0,dir),run(n){for(let i=0;i<n;i++)c.tick();}};
}

test('compra só no local, na VÉRTICE, sem reputação; à mão e na fabricadora não',()=>{
 const c=load(s=>{s.cash=9000;for(const k in s.inv)s.inv[k]=999;}),p=c.companySpot('vertice');
 assert.equal(c.sellerOf('laboratory').key,'vertice');assert(!Object.hasOwn(exclusiveEquipment,'laboratory'));
 assert.equal(c.craftCatalog('laboratory'),false);assert(!c.recipes.fabricator.includes('laboratory'));
 assert.equal(c.buyFromCompany('vertice','laboratory',1,null).ok,false);
 assert(c.buyFromCompany('vertice','laboratory',1,p).ok);
 assert.equal(c.kit.laboratory,1);assert.equal(c.getCash(),0);
});

test('parâmetros coerentes: componentes existentes, sem repetição',()=>{
 const c=load();
 assert.equal(new Set(accepts).size,accepts.length);for(const k of accepts)assert(c.I[k],k);
 assert(perItem<=capacity);assert.equal(c.ELECTRIC_POWER.laboratory,power);
});

test('energia: consome ligado, para desligado ou sem rede, e preserva o estoque',()=>{
 const {c,o,m,run}=plant();
 assert.equal(c.transferStorage(o.x,o.z,'gear',5),5);
 run(2);assert.equal(m.status,'Pronto');assert.equal(c.getPowerStatus().supplied,power);
 assert(c.setLabPower(o.x+1,o.z+1,false));run(2);
 assert.equal(m.status,'Desligado');assert.equal(c.getPowerStatus().demand,0);
 assert.equal(c.canConnectInput(c.idx(o.x,o.z),0,'gear'),false);
 assert(c.setLabPower(o.x,o.z,true));assert(c.removeAt(o.x-1,o.z-3).ok);run(2);
 assert.equal(m.status,'Sem conexão');assert.equal(m.electricOn,false);
 assert.equal(c.transferStorage(o.x,o.z,'gear',2,true),2);assert.equal(m.stock.gear,3);
 assert.equal(c.setLabPower(o.x-3,o.z-4,true),false);
});

test('entradas: três lados e nunca a frente, em todas as direções; só componentes',()=>{
 for(const dir of [0,1,2,3]){
  const {c,o,run}=plant(dir);run(1);
  const at=(x,z)=>c.idx(o.x+x,o.z+z);
  const edges={0:[[0,0],[0,1]],1:[[0,0],[1,0]],2:[[1,0],[1,1]],3:[[0,1],[1,1]]};
  for(const [travel,cells] of Object.entries(edges))for(const [x,z] of cells){
   const open=+travel!==(dir+2)%4;
   assert.equal(c.canConnectInput(at(x,z),+travel,'gear'),open,dir+':'+travel);
   for(const k of ['wood','iron','furnace'])assert.equal(c.canConnectInput(at(x,z),+travel,k),false,k);
  }
  for(let d=0;d<4;d++)assert.equal(c.canConnectOutput(at(0,0),d),false);
 }
});

test('esteira e braço entregam; material errado espera sem sumir; nada sai sozinho',()=>{
 const {c,o,m,put,run}=plant();
 put('storage',-3,0);put('belt',-2,0);put('belt',-1,0);
 put('pole',-1,3); put('storage',0,3);put('inserter',0,2,3);put('storage',3,0);put('inserter',2,0,0);
 c.setStorageExport(o.x-3,o.z,true);c.transferStorage(o.x-3,o.z,'gear',6);c.transferStorage(o.x,o.z+3,'motor',4);
 run(120);assert.equal(m.stock.gear,6);assert.equal(m.stock.motor,4);
 assert.deepEqual(c.storageInfo(o.x+3,o.z).stock,{});
 c.transferStorage(o.x-3,o.z,'wood',1);run(20);
 assert.equal(c.grid[c.idx(o.x-1,o.z)].item,'wood');assert(!m.stock.wood);
});

test('limites: por componente, total e filtro',()=>{
 const {c,o,m,run}=plant();run(1);
 assert.equal(c.transferStorage(o.x,o.z,'wood',5),0);assert.equal(c.transferStorage(o.x,o.z,'furnace',1),0);
 assert.equal(c.setStorageFilter(o.x,o.z,'wood'),false);assert(c.setStorageFilter(o.x,o.z,'wire'));
 assert.equal(c.transferStorage(o.x,o.z,'gear',5),0);assert(c.setStorageFilter(o.x,o.z,'all'));
 assert.equal(c.setStorageExport(o.x,o.z,true),false);
 for(const k of accepts)c.transferStorage(o.x,o.z,k,Infinity);
 const used=Object.values(m.stock).reduce((a,b)=>a+b,0);
 assert.equal(used,Math.min(capacity,perItem*accepts.length));assert(Object.values(m.stock).every(n=>n<=perItem));
});

test('mover, girar, copiar e remover preservam componentes e ajustes',()=>{
 const {c,o,m}=plant();
 c.transferStorage(o.x,o.z,'glass',7);c.setStorageFilter(o.x,o.z,'glass');c.setLabPower(o.x,o.z,false);
 const r=c.copyGroup([c.idx(o.x,o.z)],3,0);assert(r.ok,r.reason);
 const copy=c.grid[r.indices[0]];assert.deepEqual(copy.stock,{});assert.equal(copy.on,false);assert.equal(copy.filter,'glass');
 assert(c.rotateAt(o.x,o.z).ok);assert(c.moveAt(c.idx(o.x,o.z),o.x,o.z+2,1,false).ok);
 assert.equal(c.grid[c.idx(o.x,o.z+2)],m);assert.equal(m.stock.glass,7);assert.equal(c.grid[c.idx(o.x+1,o.z+3)].owner,c.idx(o.x,o.z+2));
 const kits=c.kit.laboratory,glass=c.inv.glass;assert(c.removeAt(o.x+1,o.z+3).ok);
 assert.equal(c.kit.laboratory,kits+1);assert.equal(c.inv.glass,glass+7);
});

test('save: volta igual, continua igual e recusa dados inválidos',()=>{
 const {c,o,m,run}=plant();c.transferStorage(o.x,o.z,'coil',9);run(5);
 m.electricOn=false;const saved=c.exportState(),again=make(structuredClone(saved)),i=c.idx(o.x,o.z);
 assert.deepEqual(again.exportState(),saved);assert(!('projects' in saved));
 for(let n=0;n<20;n++){c.tick();again.tick();}
 assert.deepEqual(again.exportState(),c.exportState());
 for(const bad of [s=>{s.grid[i].on='sim';},s=>{s.grid[i].stock={coil:capacity+1};},s=>{s.grid[i].stock={x:1};},s=>{s.projects=['x'];},s=>{s.projects={};}]){
  const s=structuredClone(saved);bad(s);assert.throws(()=>make(s));
 }
});

test('projetos técnicos: registro permanente libera a fabricadora; o catálogo segue vazio',()=>{
 assert.deepEqual(Object.keys(technicalProjects),[]);
 const c=load();assert.deepEqual(c.projects.list(),[]);assert.equal(c.projects.unlock('qualquer'),false);
 for(const k of Object.keys(fabricatorRules.equipment))assert(c.fabricationUnlocked(k),k);
 for(const id of Object.values(fabricatorRules.equipment))assert(id===null||Object.hasOwn(technicalProjects,id),id);
 const catalog={alfa:{name:'Alfa'}},equipment={furnace:null,blast:'alfa'},p=createProjects(undefined,catalog);
 assert.equal(p.snapshot(),undefined);assert(equipmentReleased(equipment,'furnace',p));
 assert.equal(equipmentReleased(equipment,'blast',p),false);assert.equal(equipmentReleased(equipment,'toString',p),false);
 assert(p.unlock('alfa'));assert.equal(p.unlock('alfa'),false);assert(equipmentReleased(equipment,'blast',p));
 const again=createProjects(p.snapshot(),catalog);assert(again.has('alfa'));
 assert.deepEqual(again.list(),[{id:'alfa',name:'Alfa',unlocked:true}]);
 for(const bad of [['beta'],['alfa','alfa'],'alfa',null])assert.throws(()=>createProjects(bad,catalog));
});

test('Modo Teste: constrói, liga e guarda sem kit',()=>{
 const t=make(undefined,{sandbox:true}),p=t.coords(t.grid.findIndex((_,j)=>{const q=t.coords(j);return t.unlocked(j)&&t.plan('laboratory',q.x,q.z,0).ok;}));
 assert(t.build('laboratory',p.x,p.z,0).ok);t.inv.gear=3;assert.equal(t.transferStorage(p.x,p.z,'gear',3),3);
});
