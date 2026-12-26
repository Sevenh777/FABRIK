// Ciclo completo da progressão: comércio, reputação, pesquisa, projetos, fabricadora e conversão.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {companyCatalogs,handmade} from '../company-catalogs-001.js';
import {exclusiveEquipment,fabricatorRules,projectRules} from '../economy-001.js';
import {technicalProjects} from '../technical-projects-001.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);return fn();}
 finally{Math.random=random;}
}
const make=state=>seeded(()=>createFabrik3DCore({size:192,empty:true,state,roadPlanner:createVillageRoads}));
const start=make().exportState();
const load=change=>{const s=structuredClone(start);change?.(s);return make(s);};
const EQUIPMENT=fabricatorRules.equipment,IDS=Object.keys(projectRules);
const sold=Object.values(companyCatalogs).flatMap(s=>s.sells);
const COMPANIES=Object.keys(companyCatalogs).filter(k=>companyCatalogs[k].buys.length);
const reputation=(c,key)=>c.companyReputation(key).rep;
// Área livre com três geradores, poste, laboratório e fabricadora, ambos vindos de kits.
function base(c){
 let o;
 for(let i=0;i<c.grid.length&&!o;i++){
  const {x,z}=c.coords(i);let free=true;
  for(let a=0;a<99&&free;a++)free=c.unlocked(i)&&x<180&&c.plan('storage',x+a%11,z+Math.floor(a/11),0,false,-2).ok;
  if(free)o={x:x+5,z:z+4};
 }
 const put=(k,dx,dz)=>{const r=c.build(k,o.x+dx,o.z+dz,0);assert(r.ok,k+': '+r.reason);return c.grid[r.index];};
 for(const z of [-4,-3,-2])put('generator',-3,z);
 put('pole',-1,-3);put('laboratory',0,0);put('fabricator',0,-3);
 const run=(n,g=c)=>{for(;n>0;n-=40){for(const z of [-4,-3,-2])g.feed(o.x-3,o.z+z,'coal',20);for(let i=0;i<Math.min(n,40);i++)g.tick();}};
 return {o,put,run};
}

test('primeiros passos: coleta e venda à mão pagam a primeira máquina, sem contrato',()=>{
 const c=load(),p=c.companySpot('ferrum');assert.equal(c.getCash(),0);
 const i=c.deposits.filter(d=>d.k==='iron').flatMap(d=>d.cells).find(i=>c.unlocked(i)&&!c.grid[i]),at=c.coords(i);
 for(let n=0;n<60;n++)assert(c.collect(at.x,at.z).ok);
 assert(c.sellToCompany('ferrum','iron',c.inv.iron,p).ok);c.tick();for(let n=0;n<200;n++)c.tick();
 assert(c.getCash()>=c.companyPrice('ferrum','furnace',1));assert(c.buyFromCompany('ferrum','furnace',1,p).ok);
 const t=c.companyTrade('ferrum',p);assert(t.rep+t.saleRep>0,'a reputação acumula em frações');
});

test('catálogos, receitas e projetos concordam entre si',()=>{
 const c=load();
 for(const k of c.TYPES){
  const r=c.equipmentRoutes(k);
  const made=!!c.maintenance.stations[k]; // estações: só por pesquisa, na fabricadora
  assert.equal(sold.filter(q=>q===k).length,made?0:1,k+' tem um vendedor');assert.equal(!r.seller,made,k);
  assert.equal(!!r.fabricator,Object.hasOwn(EQUIPMENT,k),k);assert(!(r.handmade&&r.fabricator),k+' à mão e na fabricadora');
  assert.equal(r.reputation,exclusiveEquipment[k]||0,k);
 }
 // A versão elétrica nunca é liberada antes da convencional, e faz tudo o que ela faz.
 for(const [k,e] of Object.entries(c.ELECTRIC_UPGRADES)){
  for(const r of c.recipes[k]??[])assert(c.recipes[e].includes(r),e+' '+r);
  assert(EQUIPMENT[k]===null||EQUIPMENT[k]===EQUIPMENT[e],e);assert.equal(c.conversionProject(k).id,EQUIPMENT[e],k);
 }
 for(const [id,p] of Object.entries(projectRules))if(p.offer)assert(COMPANIES.includes(p.offer.company)&&p.offer.reputation<=100,id);
});

test('cada projeto libera equipamentos utilizáveis com os projetos que ele exige',()=>{
 const c=load(),closure=id=>[id,...projectRules[id].requires.flatMap(closure)];
 const users=k=>Object.keys(c.recipes).filter(m=>c.recipes[m].some(r=>c.R[r]?.[0][k]));
 for(const id of IDS){
  const known=closure(id);
  // Quem consome o produto de um equipamento do projeto também já está liberado.
  for(const m of Object.keys(EQUIPMENT).filter(k=>EQUIPMENT[k]===id))for(const out of c.recipes[m]??[]){
   const next=users(out).filter(k=>k!=='fabricator');
   if(next.length&&!c.I[out]?.[2])assert(next.some(k=>!EQUIPMENT[k]||known.includes(EQUIPMENT[k])),m+' → '+out);
  }
 }
 assert(users('dri').every(m=>closure('hydrogenReduction').includes(EQUIPMENT[m])),'o ferro reduzido tem destino');
});

test('caminho independente: tudo por pesquisa, sem reputação nem contrato',()=>{
 // Componentes no inventário: a produção deles sem reputação é provada em projetos-tecnicos.mjs.
 let c=load(s=>{s.cash=1e5;for(const k in s.inv)s.inv[k]=9999;});
 const buy=(key,k,n=1)=>assert(c.buyFromCompany(key,k,n,c.companySpot(key)).ok,k);
 buy('infin','generator',3);buy('vertice','laboratory');buy('vertice','fabricator');buy('ferrum','furnace');
 const {o,put,run}=base(c);put('furnace',4,3);
 assert.equal(c.upgradeAt(o.x+4,o.z+3).ok,false);
 for(const id of IDS){
  for(const [k,n] of Object.entries(projectRules[id].cost))assert.equal(c.transferStorage(o.x,o.z,k,n),n);
  const r=c.startResearch(o.x,o.z,id);assert(r.ok,id+': '+r.reason);
  run(technicalProjects[id].ticks+1,c);assert(c.projects.has(id),id);
  for(const k of Object.keys(EQUIPMENT).filter(k=>EQUIPMENT[k]===id)){
   assert(c.setRecipe(o.x,o.z-3,k),k);
   for(const [a,n] of Object.entries(c.C[k]))assert(c.feed(o.x,o.z-3,a,n),k+' '+a);
   const kits=c.kit[k];run(Math.ceil(c.componentTimes[k]/.4)+1,c);assert(c.collect(o.x,o.z-3).ok);assert.equal(c.kit[k],kits+1,k);
  }
  c=reopen(c);
 }
 assert(c.upgradeAt(o.x+4,o.z+3).ok);
 for(const key of COMPANIES)assert.equal(reputation(c,key),0,key);
 for(const k of Object.keys(EQUIPMENT))assert(c.equipmentRoutes(k).fabricator.unlocked,k);
 // Os kits exclusivos são construídos como os comprados.
 for(const k of ['solar','electricblast','hydrogenfurnace']){const n=c.kit[k];assert(c.build(k,o.x+(k==='solar'?4:5),o.z+(k==='electricblast'?-1:-3),0).ok,k);assert.equal(c.kit[k],n-1);}
 // Salvar e reabrir em cada etapa não perde nada.
 function reopen(c){const s=c.exportState(),d=make(structuredClone(s));assert.deepEqual(d.exportState().projects,s.projects);assert.deepEqual(d.kit,c.kit);return d;}
});

test('caminho comercial: vendas dão a reputação dos exclusivos e dos projetos, sem contrato',()=>{
 const c=load(s=>{s.cash=1e6;for(const k in s.inv)s.inv[k]=99999;});
 // Só o que se produz sem equipamento exclusivo.
 const goods={timber:'plank',ferrum:'plate',vertice:'coil',infin:'wire',nexus:'plastic',atlas:'brick'};
 for(const [key,k] of Object.entries(goods)){
  const p=c.companySpot(key);
  for(let i=0;i<200&&reputation(c,key)<75;i++)assert(c.sellToCompany(key,k,100,p).ok,key);
  assert(reputation(c,key)>=75,key);
 }
 for(const [id,{offer}] of Object.entries(projectRules))if(offer)assert(c.buyProject(offer.company,id,c.companySpot(offer.company)).ok,id);
 for(const k of Object.keys(exclusiveEquipment)){const {seller,reputation}=c.equipmentRoutes(k);assert.equal(reputation,0,k);assert(c.buyFromCompany(seller.key,k,1,c.companySpot(seller.key)).ok,k);}
 // O que só se pesquisa continua acessível pela compra da máquina pronta.
 for(const [k,id] of Object.entries(EQUIPMENT))if(id&&!projectRules[id].offer&&!c.maintenance.stations[k])assert(c.kit[k]>0,k);
});

test('avisos: o próximo nível anuncia os projetos, e a falta de kit indica a fabricadora',()=>{
 const c=load(s=>{for(const k in s.inv)s.inv[k]=999;for(const k of ['generator','laboratory','fabricator'])s.kit[k]=3;});
 assert.deepEqual(c.companyReputation('nexus').next.projects,['Sistemas de fluidos']);
 c.projects.unlock('fluids');assert.deepEqual(c.companyReputation('nexus').next.projects,[]);
 const {o}=base(c),reason=k=>c.build(k,o.x+4,o.z+3,0).reason;
 assert.equal(reason('furnace'),'Compre Fornalha na FERRUM.INC ou faça o kit na fabricadora');
 assert(!reason('solar').includes('fabricadora'));c.projects.unlock('renewable');assert(reason('solar').includes('fabricadora'));
 for(const k of handmade.structures)assert(c.equipmentRoutes(k).handmade,k);
});
