// Reputação por empresa: descontos, equipamentos exclusivos, condições das encomendas e acesso.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {companyCatalogs} from '../company-catalogs-001.js';
import {storageProjects,reputationLevels as levels,exclusiveEquipment as exclusive,contractRules} from '../economy-001.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return fn();
 }finally{Math.random=random;}
}
const make=(state,extra)=>seeded(()=>createFabrik3DCore({progression:false,size:192,empty:true,state,roadPlanner:createVillageRoads,...extra}));
const start=make().exportState();
const blank=()=>({next:0,last:null,offer:null,contracts:undefined,active:null,completed:0,rep:0,serial:0});
const ids={vertice:8,nexus:7,infin:5,atlas:0,ferrum:2};
const company=(s,key)=>key==='timber'?s.grid.find(m=>m?.type==='lumberyard').company:(s.villageRoads.sites.find(p=>p.id===ids[key]).company??=blank());
const load=change=>{const s=structuredClone(start);change?.(s);return make(s);};
const withRep=(key,rep,cash=0)=>load(s=>{s.cash=cash;company(s,key).rep=rep;});
const at=(c,key)=>key==='ferrum'?(({x,z})=>({x,z}))(c.publicRoads.sites.find(p=>p.id===2)):c.coords([...c.publicRoads[key].lot][0]);
const keys=['timber',...Object.keys(ids)],contractors=keys.filter(k=>k!=='ferrum');
const orderOf=(c,key)=>c[{timber:'lumberOrder',vertice:'verticeOrder',nexus:'nexusOrder',infin:'infinOrder',atlas:'atlasOrder'}[key]]();
const seller=k=>keys.find(key=>companyCatalogs[key].sells.includes(k));

test('parâmetros: níveis crescentes, primeiro sem benefício e requisitos coerentes',()=>{
 assert.deepEqual([levels[0].rep,levels[0].discount,levels[0].contractBonus,levels[0].offerTime],[0,0,0,0]);
 assert(levels.length<=5);
 for(let i=1;i<levels.length;i++)for(const k of ['rep','discount','contractBonus','offerTime'])assert(levels[i][k]>levels[i-1][k],k);
 for(const [k,rep] of Object.entries(exclusive)){assert(seller(k),k);assert(levels.some(l=>l.rep===rep&&rep>0),k);}
});

test('desconto progressivo, só na empresa da reputação, sem ficar abaixo dos insumos',()=>{
 for(const key of keys)for(const [tier,l] of levels.entries()){
  const c=withRep(key,l.rep,1e6),p=at(c,key),n=3;
  assert.equal(c.companyReputation(key).tier,tier);
  for(const {product:k} of c.companyTrade(key,p).equipment){
   const price=Math.ceil(c.buyPrice(k,n)*(1-l.discount));
   assert.equal(c.companyPrice(key,k,n),price);
   const inputs=Object.entries(c.C[k]??c.R[k][0]).reduce((s,[a,q])=>s+q*c.I[a][2],0)/(c.C[k]?1:c.R[k][1]); // por unidade
   assert(c.companyPrice(key,k,1)>inputs,k);
  }
  const k=companyCatalogs[key].sells[0],cash=c.getCash(),price=c.companyPrice(key,k,n);
  if(!exclusive[k]){assert.deepEqual(c.buyFromCompany(key,k,n,p),{ok:true,total:price});assert.equal(c.getCash(),cash-price);}
  for(const other of keys)if(other!==key)assert.equal(c.companyReputation(other).tier,0);
 }
});

test('exclusivos: recusados até um ponto antes do requisito e vendidos a partir dele',()=>{
 for(const [k,rep] of Object.entries(exclusive)){
  const key=seller(k),low=withRep(key,rep-1,1e6),before=low.exportState();
  assert.equal(low.buyFromCompany(key,k,1,at(low,key)).reason,'Requer '+rep+' de reputação na empresa');
  assert.deepEqual(low.exportState(),before);
  const high=withRep(key,rep,1e6);if(k==='smartwarehouse')high.projects.unlock('smartStorage');
  assert(high.buyFromCompany(key,k,1,at(high,key)).ok,k);assert.equal(high.kit[k],1);
 }
 // Quem já tem o equipamento continua podendo usá-lo.
 const c=load(s=>{s.kit.solar=1;}),i=c.grid.findIndex((_,i)=>{const {x,z}=c.coords(i);return c.unlocked(i)&&c.plan('solar',x,z,0,false,-2).ok;});
 const {x,z}=c.coords(i);assert(c.build('solar',x,z,0).ok);
});

test('novas encomendas: recompensa e prazo melhoram com o nível',()=>{
 for(const key of contractors)for(const [tier,l] of levels.entries()){
  const c=load(s=>{s.regions=s.regions.map(()=>true);Object.assign(company(s,key),blank(),{rep:l.rep});});
  seeded(()=>c.tick(),7);
  const o=orderOf(c,key);assert(o.product,key);assert.equal(o.tier,tier);
  assert.equal(o.reward,Math.ceil(c.I[o.product][2]*o.quantity*contractRules.rewardMultiplier*(1+l.contractBonus)));
  const wait=o.end-c.getClock();
  assert(wait>=Math.floor(450*(1+l.offerTime))-1&&wait<=1350*(1+l.offerTime),key+' '+wait);
 }
});

test('promessas salvas não mudam: oferta e encomenda ativa mantêm recompensa e prazo',()=>{
 for(const key of contractors){
  const product=companyCatalogs[key].buys.find(k=>k!=='wood');
  const base={last:product,serial:1,completed:0,rep:100};
  const a=load(s=>{s.regions=s.regions.map(()=>true);Object.assign(company(s,key),blank(),base,{contracts:undefined,active:{product,quantity:20,reward:7,delivered:3}});});
  const b=load(s=>{s.regions=s.regions.map(()=>true);Object.assign(company(s,key),blank(),base,{offer:{product,quantity:20,reward:7,end:9999}});});
  a.tick();b.tick();
  assert.deepEqual([orderOf(a,key).reward,orderOf(a,key).delivered],[7,3]);
  assert.deepEqual([orderOf(b,key).reward,orderOf(b,key).end],[7,9999]);
 }
 // Subir de nível por vendas no meio de uma encomenda não altera o combinado.
 const c=load(s=>{s.regions=s.regions.map(()=>true);Object.assign(company(s,'timber'),blank(),{rep:24,last:'crate',serial:1,contracts:undefined,active:{product:'crate',quantity:40,reward:123,delivered:0}});});
 c.inv.plank=3000;assert(c.sellToCompany('timber','plank',3000,at(c,'timber')).gained>0);
 assert(c.companyReputation('timber').tier>0);assert.equal(orderOf(c,'timber').reward,123);
 const s=c.exportState();assert.deepEqual(make(s).exportState(),s);
});

test('sem bloqueio: o que cada empresa compra pode ser produzido sem equipamento exclusivo',()=>{
 const c=load(),have=new Set(c.deposits.map(d=>d.k));
 // Recursos, nafta da refinaria e receitas de máquinas vendidas sem reputação.
 assert(!exclusive.refinery&&!exclusive.oilrig&&!exclusive.pipe);have.add('naphtha');
 for(let more=true;more;){more=false;
  for(const [machine,list] of Object.entries(c.recipes))if(!exclusive[machine])for(const k of list)
   if(!have.has(k)&&Object.keys(c.R[k][0]).every(a=>have.has(a))){have.add(k);more=true;}
 }
 for(const k of Object.keys(exclusive)){
  const usable=companyCatalogs[seller(k)].buys.filter(p=>have.has(p));
  assert(usable.length,seller(k)+' não aceita nada produzível antes de '+k);
 }
});

test('só com vendas, sem encomendas, cada empresa chega a 100 e libera tudo',()=>{
 for(const key of keys){
  const c=load(s=>{s.cash=1e6;}),p=at(c,key),k=companyCatalogs[key].buys[0];
  c.inv[k]=20000;let sold=0;
  while(c.companyReputation(key).rep<100){assert(sold<20000,key);assert(c.sellToCompany(key,k,500,p).ok);sold+=500;}
  for(const id of storageProjects)c.projects.unlock(id);
  const s=c.companyTrade(key,p);
  assert(s.equipment.every(e=>!e.locked),key);
  assert.equal(c.companyReputation(key).next,null);
  if(key!=='ferrum')assert.equal(orderOf(c,key).completed,0);
  console.log(key,k,'unidades até 100:',sold);
 }
 assert.equal(make(undefined,{sandbox:true}).companyReputation('timber'),null);
});
