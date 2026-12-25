// Projetos técnicos: catálogo, pesquisa, compra, liberação da fabricadora, conversão e saves.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {companyCatalogs,handmade} from '../company-catalogs-001.js';
import {exclusiveEquipment,fabricatorRules,laboratoryRules,projectRules} from '../economy-001.js';
import {createProjects,technicalProjects,newResearch,advanceResearch} from '../technical-projects-001.js';
import {makeIndustrialVisual} from '../industrial-pack-023.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);return fn();}
 finally{Math.random=random;}
}
const make=(state,extra)=>seeded(()=>createFabrik3DCore({size:192,empty:true,state,roadPlanner:createVillageRoads,...extra}));
const start=make().exportState();
const load=change=>{const s=structuredClone(start);change?.(s);return make(s);};
const IDS=Object.keys(projectRules),EQUIPMENT=fabricatorRules.equipment;
// Gerador, poste e dois laboratórios numa área livre de 11 × 9.
function plant(change){
 const c=load(s=>{for(const k in s.inv)s.inv[k]=999;for(const k in s.kit)s.kit[k]=20;change?.(s);});
 let o;
 for(let i=0;i<c.grid.length&&!o;i++){
  const {x,z}=c.coords(i);let free=true;
  for(let a=0;a<99&&free;a++)free=c.unlocked(i)&&x<180&&c.plan('storage',x+a%11,z+Math.floor(a/11),0,false,-2).ok;
  if(free)o={x:x+5,z:z+4};
 }
 const put=(k,dx,dz,d=0)=>{const r=c.build(k,o.x+dx,o.z+dz,d);assert(r.ok,k+': '+r.reason);return c.grid[r.index];};
 for(const z of [-4,-3])put('generator',-3,z);put('pole',-1,-3);
 const m=put('laboratory',0,0),n=put('laboratory',0,-3);
 const run=t=>{for(;t>0;t-=50){for(const z of [-4,-3])c.feed(o.x-3,o.z+z,'coal',20);for(let i=0;i<Math.min(t,50);i++)c.tick();}};
 const stock=(id,z=o.z)=>{for(const [k,q] of Object.entries(projectRules[id].cost))c.transferStorage(o.x,z,k,q);};
 return {c,o,put,m,n,run,stock};
}

test('catálogo: custos cabem no laboratório, requisitos sem ciclo e duração pela complexidade',()=>{
 const done=new Set();
 for(const id of IDS){
  const p=technicalProjects[id],cost=Object.entries(p.cost);
  assert(p.name,id);assert(cost.length,id);
  for(const [k,n] of cost)assert(laboratoryRules.accepts.includes(k)&&Number.isInteger(n)&&n>0&&n<=laboratoryRules.perItem,id+' '+k);
  assert(cost.reduce((a,[,n])=>a+n,0)<=laboratoryRules.capacity,id);
  // A ordem do catálogo já respeita os requisitos: não há ciclo.
  for(const r of p.requires){assert(done.has(r),id+' exige '+r);assert(projectRules[r].complexity<p.complexity,id);}
  assert.equal(p.ticks,p.complexity*laboratoryRules.secondsPerComplexity*2.5);
  assert(Object.values(EQUIPMENT).includes(id),id+' libera algo');done.add(id);
 }
 for(const id of Object.values(EQUIPMENT))assert(id===null||projectRules[id],id);
});

test('sem bloqueio: cada projeto é pesquisável só com compras sem reputação e sem outro projeto',()=>{
 const c=load(),buys=new Set(Object.values(companyCatalogs).flatMap(s=>s.sells).filter(k=>!exclusiveEquipment[k]));
 assert(buys.has('laboratory'));
 const have=new Set([...c.deposits.map(d=>d.k),'water','naphtha']);
 for(let more=true;more;){
  more=false;
  for(const [machine,list] of Object.entries(c.recipes))if(buys.has(machine)&&machine!=='fabricator')for(const k of list)
   if(!have.has(k)&&Object.keys(c.R[k]?.[0]||{x:1}).every(a=>have.has(a))){have.add(k);more=true;}
 }
 for(const id of IDS)for(const k of Object.keys(projectRules[id].cost))assert(have.has(k),id+' exige '+k);
 // Tudo o que passou a exigir projeto na fabricadora continua à venda pronto.
 for(const k of Object.keys(EQUIPMENT)){assert(c.sellerOf(k)||c.maintenance.stations[k],k);assert(!handmade.structures.includes(k),k);}
});

test('pesquisa completa: consome tudo, no tempo previsto, e libera kits e conversão',()=>{
 const {c,o,m,run,stock}=plant(),id='electrification',{ticks}=technicalProjects[id];
 assert.equal(c.startResearch(o.x,o.z,id).ok,false);stock(id);
 assert(c.startResearch(o.x+1,o.z+1,id).ok);assert.deepEqual(m.stock,{});
 run(ticks-1);assert.equal(m.status,'Pesquisando');assert(!c.projects.has(id));
 assert.equal(c.fabricationUnlocked('electricmine'),false);
 run(1);assert(c.projects.has(id));assert.equal(m.research,undefined);assert.deepEqual(m.stock,{});
 for(const [k,p] of Object.entries(EQUIPMENT))assert.equal(c.fabricationUnlocked(k),p===null||p===id,k);
 assert.equal(c.startResearch(o.x,o.z,id).reason,'Projeto já desbloqueado');
 run(1);assert.equal(m.status,'Pronto');
});

test('falta de energia, desligamento e movimento pausam e preservam o progresso',()=>{
 const {c,o,m,run,stock}=plant();stock('fluids');assert(c.startResearch(o.x,o.z,'fluids').ok);run(100);
 const at=structuredClone(m.research);assert.equal(at.t,100);
 c.setLabPower(o.x,o.z,false);run(30);assert.deepEqual(m.research,at);
 c.setLabPower(o.x,o.z,true);run(1);assert.equal(m.research.t,101);
 assert(c.rotateAt(o.x,o.z).ok);assert(c.moveAt(c.idx(o.x,o.z),o.x,o.z+1,1,false).ok);assert.equal(m.research.t,101);
 assert(c.removeAt(o.x-1,o.z-3).ok);run(30);assert.equal(m.research.t,101);assert.equal(m.status,'Sem conexão');
});

test('cancelar devolve só o que não foi consumido, mesmo com o estoque reposto',()=>{
 const {c,o,m,run,stock}=plant(),id='metallurgy',{cost,ticks}=technicalProjects[id];
 c.projects.unlock('electrification');stock(id);assert(c.startResearch(o.x,o.z,id).ok);
 run(ticks/2);const left={...m.research.left};
 for(const [k,n] of Object.entries(cost))assert.equal(left[k],Math.floor(n/2),k);
 for(const k of laboratoryRules.accepts)c.transferStorage(o.x,o.z,k,Infinity);
 assert.equal(m.stock.gear+left.gear,laboratoryRules.perItem);
 assert(c.storageInfo(o.x,o.z).used<=laboratoryRules.capacity);
 const before={...m.stock};assert(c.cancelResearch(o.x,o.z));assert.equal(m.research,undefined);
 for(const k of Object.keys(m.stock))assert.equal(m.stock[k],(before[k]||0)+(left[k]||0),k);
 assert(!c.projects.has(id));assert.equal(c.cancelResearch(o.x,o.z),false);
 make(c.exportState());
});

test('remover o laboratório devolve estoque e reserva ao inventário; a cópia não pesquisa',()=>{
 const {c,o,m,run,stock}=plant();stock('fluids');c.startResearch(o.x,o.z,'fluids');run(10);
 const r=c.copyGroup([c.idx(o.x,o.z)],3,0);assert(r.ok,r.reason);assert.equal(c.grid[r.indices[0]].research,undefined);
 const left={...m.research.left},inv={...c.inv};assert(c.removeAt(o.x,o.z).ok);
 for(const [k,n] of Object.entries(left))assert.equal(c.inv[k],inv[k]+n,k);
});

test('uma pesquisa por laboratório, em paralelo nos demais, sem repetir projeto',()=>{
 const {c,o,m,n,run,stock}=plant(),z=o.z-3;
 for(const id of ['electrification','fluids'])for(const q of [o.z,z])stock(id,q);
 assert(c.startResearch(o.x,o.z,'electrification').ok);
 assert.match(c.startResearch(o.x,o.z,'fluids').reason,/já tem/);
 assert.match(c.startResearch(o.x,z,'electrification').reason,/outro laboratório/);
 assert(c.startResearch(o.x,z,'fluids').ok);run(20);
 assert.equal(m.research.t,20);assert.equal(n.research.t,20);
 assert.match(c.startResearch(o.x,o.z,'metallurgy').reason,/já tem/);
 assert.equal(c.startResearch(o.x-3,o.z-4,'fluids').ok,false);assert.equal(c.startResearch(o.x,o.z,'toString').ok,false);
});

test('pré-requisitos valem para pesquisa e compra',()=>{
 const {c,o}=plant(s=>{s.cash=1e6;});
 for(const id of IDS.filter(id=>projectRules[id].requires.length))assert.match(c.startResearch(o.x,o.z,id).reason,/^Requer /,id);
 assert.match(c.buyProject('infin','renewable',c.companySpot('infin')).reason,/Requer Eletrificação/);
});

test('compra: no local, com requisitos, uma vez; devolve a pesquisa em andamento',()=>{
 const {c,o,m,run,stock}=plant(s=>{s.cash=projectRules.electrification.offer.price;});
 const p=c.companySpot('infin'),id='electrification';
 assert.equal(c.buyProject('infin',id,null).ok,false);assert.equal(c.buyProject('ferrum',id,c.companySpot('ferrum')).ok,false);
 stock(id);c.startResearch(o.x,o.z,id);run(10);const left={...m.research.left};
 assert(c.buyProject('infin',id,p).ok);assert.equal(c.getCash(),0);assert(c.projects.has(id));
 assert.equal(m.research,undefined);assert.deepEqual(m.stock,left);
 assert.equal(c.buyProject('infin',id,p).ok,false);assert.match(c.buyProject('infin','renewable',p).reason,/reputação/);
 for(const [id,{offer}] of Object.entries(projectRules))if(offer)
  assert(c.companyProjects(offer.company,c.companySpot(offer.company)).some(q=>q.id===id),id);
 assert(IDS.some(id=>!projectRules[id].offer),'há projeto só pesquisável');
});

test('conversão elétrica exige o projeto da máquina e não gasta nada sem ele',()=>{
 const {c,o,put}=plant();
 for(const [base,electric] of Object.entries(c.ELECTRIC_UPGRADES)){assert.equal(c.conversionProject(base).id,EQUIPMENT[electric],base);assert(EQUIPMENT[electric],base);}
 put('furnace',4,2);put('blast',4,0);const inv={...c.inv};
 assert.match(c.upgradeAt(o.x+4,o.z+2).reason,/Eletrificação/);assert.deepEqual({...c.inv},inv);
 c.projects.unlock('electrification');assert(c.upgradeAt(o.x+4,o.z+2).ok);assert.equal(c.upgradeAt(o.x+4,o.z).ok,false);
 c.projects.unlock('metallurgy');assert(c.upgradeAt(o.x+4,o.z).ok);
 const t=make(undefined,{sandbox:true});assert(t.conversionUnlocked('blast')&&t.fabricationUnlocked('solar'));
});

test('save: pesquisa e desbloqueios voltam iguais; dados inválidos são recusados',()=>{
 const {c,o,m,run,stock}=plant();c.projects.unlock('fluids');stock('electrification');c.startResearch(o.x,o.z,'electrification');run(40);
 for(const l of c.grid)if(l?.type==='laboratory')l.electricOn=false;
 const saved=c.exportState(),again=make(structuredClone(saved)),i=c.idx(o.x,o.z);
 assert.deepEqual(again.exportState(),saved);assert.deepEqual(saved.projects,['fluids']);
 for(let n=0;n<300;n++){c.tick();again.tick();}
 assert.deepEqual(again.exportState(),c.exportState());assert(again.projects.has('electrification'));
 for(const bad of [r=>{r.id='x';},r=>{r.t=-1;},r=>{r.left={x:1};},r=>{r.left={gear:laboratoryRules.capacity+1};},r=>{delete r.left;}]){
  const s=structuredClone(saved);bad(s.grid[i].research);assert.throws(()=>make(s));
 }
 for(const p of [['x'],['fluids','fluids'],{}]){const s=structuredClone(saved);s.projects=p;assert.throws(()=>make(s));}
 // Custo ou duração alterados depois: a pesquisa antiga ainda termina.
 const r=newResearch('fluids');r.t=99999;r.left={gear:3};assert(advanceResearch(r));assert.deepEqual(r.left,{});
 const p=createProjects();assert.equal(p.snapshot(),undefined);assert(p.unlock('fluids'));assert.equal(p.unlock('fluids'),false);
});

test('modelos: partes móveis separadas do corpo, com pivô próprio',()=>{
 const {c,o,put}=plant();put('fabricator',4,3);
 for(const [k,x,z] of [['laboratory',0,0],['fabricator',4,3]]){
  const i=c.idx(o.x+x,o.z+z),{root,fx}=makeIndustrialVisual(c,c.grid[i],i),moving=fx.filter(f=>['spin','press'].includes(f.kind));
  assert(moving.some(f=>f.kind==='press')&&moving.filter(f=>f.kind==='spin').length>=2,k);
  for(const {o:part} of moving){
   assert(part.isGroup&&part.children.length,k);let top=part;while(top.parent)top=top.parent;assert.equal(top,root);
   assert(part.position.lengthSq()>0,k+': pivô no lugar da peça, não na origem');
   for(const child of part.children)assert(Math.hypot(child.position.x,child.position.z)<.3,k+': peça em torno do pivô');
  }
 }
});
