// Fabricação manual restrita a componentes simples; equipamentos vêm das empresas.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {companyCatalogs,handmade} from '../company-catalogs-001.js';
import {exclusiveEquipment} from '../economy-001.js';
import {equipmentLesson} from '../training-equipment-001.js';
import {trainingTasks} from '../training-002.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);return fn();}
 finally{Math.random=random;}
}
const make=(state,extra)=>seeded(()=>createFabrik3DCore({size:192,empty:true,state,roadPlanner:createVillageRoads,...extra}));
const start=make().exportState();
const load=change=>{const s=structuredClone(start);change?.(s);return make(s);};
const rich=s=>{for(const k in s.inv)s.inv[k]=9999;};
const spot=(c,k,skip=0)=>c.coords(c.grid.findIndex((_,i)=>{const {x,z}=c.coords(i);return c.unlocked(i)&&c.plan(k,x,z,0,false,-2).ok&&!skip--;}));
const PAIRS=['tunnel','underpipe'];

test('à mão, só componentes simples; a recusa não gasta nada',()=>{
 const c=load(rich),before=structuredClone(c.inv);
 for(const k of Object.keys(c.R).filter(k=>c.I[k])){
  if(handmade.items.includes(k))continue;
  assert.equal(c.craftCatalog(k),false,k);
  assert(Object.values(c.recipes).some(list=>list.includes(k)),k+' precisa de uma máquina');
 }
 assert.deepEqual({...c.inv},before);
 for(const k of handmade.items){const n=c.inv[k];assert(c.craftCatalog(k),k);assert.equal(c.inv[k],n,'espera a bancada');while(c.benchStatus())c.tick();assert.equal(c.inv[k],n+c.R[k][1]);}
});

const STORAGE=['warehouse','silo','smartwarehouse','industrialtank']; // vendidos só com o projeto
test('equipamentos: nem catálogo nem materiais; com kit, constrói sem gastar',()=>{
 for(const k of make().TYPES){
  const c=load(rich),simple=handmade.structures.includes(k);
  assert.equal(c.canHandBuild(k),simple,k);
  if(PAIRS.includes(k)||['oilrig','pump','workshop'].includes(k)){assert.equal(c.craftCatalog(k),simple,k);continue;}
  const {x,z}=spot(c,k),inv=structuredClone(c.inv),r=c.build(k,x,z,0);
  assert.equal(r.ok,simple,k);
  if(simple)continue;
  assert.equal(r.reason,c.maintenance.stations[k]?'Faça o kit de '+c.N[k]+' na fabricadora, com o projeto '+c.projectOf(k).name:STORAGE.includes(k)?'Exige o projeto '+c.projectOf(k).name:'Compre '+c.N[k]+' na '+c.sellerOf(k).name);
  assert.equal(c.craftCatalog(k),false,k);assert.equal(c.kit[k],0);
  c.kit[k]=1;assert(c.build(k,x,z,0).ok,k);
  assert.equal(c.kit[k],0);assert.deepEqual({...c.inv},inv,k);
 }
});

test('todo equipamento restrito tem vendedor, e os exclusivos aceitam reputação',()=>{
 const c=load(s=>{s.cash=1e6;});
 for(const k of c.TYPES.filter(k=>!c.canHandBuild(k)&&!c.maintenance.stations[k])){
  const {key}=c.sellerOf(k),r=c.buyFromCompany(key,k,1,c.companySpot(key));
  if(exclusiveEquipment[k])assert.match(r.reason,/reputação/,k);else if(STORAGE.includes(k))assert.match(r.reason,/Requer o projeto/,k);else assert(r.ok,k+': '+r.reason);
 }
});

test('mapa sem as empresas mantém a construção com materiais',()=>{
 const c=seeded(()=>createFabrik3DCore({size:192,empty:true}));
 assert.equal(c.sellerOf('furnace'),null);assert(c.canHandBuild('furnace'));
 assert.match(equipmentLesson(c,'furnace').prompt,/Falta 5 × Pedra/);
 c.inv.stone=5;assert.equal(equipmentLesson(c,'furnace'),null);
 const {x,z}=spot(c,'furnace');assert(c.build('furnace',x,z,0).ok);assert.equal(c.inv.stone,0);
 c.inv.stone=4;assert.equal(trainingTasks[13][2](c),1);
 assert.equal(c.canHandCraft('steel'),false);
});

test('Modo Teste continua com construção livre',()=>{
 const c=make(undefined,{sandbox:true});
 for(const k of c.TYPES)assert(c.canHandBuild(k),k);
 assert.equal(c.canHandBuild('furnace',false),false);
 const {x,z}=spot(c,'furnace');assert(c.build('furnace',x,z,0).ok);
});

test('cópia de grupo usa kits e indica o que comprar',()=>{
 const c=load(s=>{rich(s);s.kit.furnace=1;}),{x,z}=spot(c,'furnace');
 const {index}=c.build('furnace',x,z,0);
 let dx=1;while(!c.plan('furnace',x+dx,z,0,false,-2).ok)dx++;
 const denied=c.planGroupCopy([index],dx,0);
 assert.deepEqual([denied.ok,denied.reason],[false,'Compre Fornalha na FERRUM.INC']);
 c.kit.furnace=1;assert(c.copyGroup([index],dx,0).ok);assert.equal(c.kit.furnace,0);
});

test('saves: máquinas, kits, materiais e receitas preservados; remover devolve o kit',()=>{
 const c=load(s=>{rich(s);for(const k in s.kit)s.kit[k]=2;}),placed=[];
 for(const k of ['furnace','assembler','generator','electricblast','solar']){
  const p=spot(c,k);assert(c.build(k,p.x,p.z,0).ok,k);placed.push([k,p]);
 }
 const [,a]=placed[1];assert(c.setRecipe(a.x,a.z,'motor'));
 c.tick();
 const s=c.exportState(),again=make(s);
 const saved=again.exportState(),view=s=>s.grid.map(m=>m&&[m.type,m.dir,m.recipe,m.owner]);
 assert.deepEqual([saved.kit,saved.inv,saved.cash],[s.kit,s.inv,s.cash]);
 assert.deepEqual(view(saved),view(s));
 assert.equal(again.inspectAt(a.x,a.z).recipe,'motor');
 for(const [k,p] of placed){
  const n=again.kit[k];assert(again.removeAt(p.x,p.z).ok);assert.equal(again.kit[k],n+1);
  assert(again.build(k,p.x,p.z,0).ok,k);assert.equal(again.kit[k],n);
 }
 // A conversão elétrica exige o projeto técnico.
 const [,f]=placed[0];assert.equal(again.upgradeAt(f.x,f.z).ok,false);
 again.projects.unlock('electrification');assert(again.upgradeAt(f.x,f.z).ok);
});

test('treinamento: índices estáveis; kits e máquinas antigos dispensam a compra',()=>{
 assert.equal(trainingTasks.length,20);
 assert(equipmentLesson(load(),'furnace').seller);
 assert.equal(equipmentLesson(load(s=>{s.kit.electricfurnace=1;}),'furnace'),null);
 const c=load(s=>{s.kit.mine=1;});
 assert.equal(trainingTasks[13][2](c),1);assert.equal(equipmentLesson(c,'mine'),null);
 const broke=load(s=>{s.inv.stone=99;});
 assert.equal(trainingTasks[13][2](broke),0,'pedras não substituem a compra');
 assert.match(equipmentLesson(load(s=>{s.cash=1000;}),'mine').title,/Compre/);
});
