// Compra de equipamentos na VÉRTICE, venda na FERRUM e ciclo econômico completo.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return fn();
 }finally{Math.random=random;}
}
const make=(state,extra)=>seeded(()=>createFabrik3DCore({size:192,empty:true,state,roadPlanner:createVillageRoads,...extra}));
const start=make().exportState();
const load=change=>{const s=structuredClone(start);change?.(s);return make(s);};
const FERRUM=2,site=s=>s.villageRoads.sites.find(p=>p.id===FERRUM);
const vertice=c=>c.coords([...c.publicRoads.vertice.lot][0]);
const ferrum=c=>{const {x,z}=c.publicRoads.sites.find(p=>p.id===FERRUM);return {x,z};};
const equipment=c=>c.companyTrade('vertice',vertice(c)).equipment;
function collect(c,k,n){
 const d=c.deposits.find(d=>d.k===k&&d.cells.some(i=>c.unlocked(i)&&!c.grid[i]));
 const p=c.coords(d.cells.find(i=>c.unlocked(i)&&!c.grid[i]));
 for(let i=0;i<n;i++)assert(c.collect(p.x,p.z).ok,k);
}
function place(c,k){
 for(let i=0;i<c.grid.length;i++){
  const {x,z}=c.coords(i);
  if(k==='tunnel'){
   const r=c.unlocked(i)&&c.buildTunnel({x,z},{x:x+3,z});
   if(r?.ok)return c.grid[r.i];
   continue;
  }
  if(c.unlocked(i)&&c.plan(k,x,z,0,false,-2).ok){const r=c.build(k,x,z,0);assert(r.ok,k);return c.grid[r.index];}
 }
 assert.fail('sem lugar para '+k);
}

test('ciclo da Campanha: extrair à mão, vender na FERRUM, comprar na VÉRTICE e construir',()=>{
 const c=make();
 assert.equal(c.getCash(),0);assert(Object.values(c.inv).every(n=>n===0));
 const cost=c.buyPrice('assembler',1)+c.buyPrice('belt',4);
 let mined=0;
 while(c.getCash()<cost){
  assert((mined+=20)<=2000,'ciclo inviável');
  collect(c,'iron',20);assert(c.sellToCompany('ferrum','iron',20,ferrum(c)).ok);
  for(let i=0;i<60;i++)c.tick();
 }
 assert(c.companyTrade('ferrum').rep+c.companyTrade('ferrum').saleRep>0);
 assert(c.buyFromCompany('vertice','assembler',1,vertice(c)).ok);
 assert(c.buyFromCompany('vertice','belt',4,vertice(c)).ok);
 assert.deepEqual([c.kit.assembler,c.kit.belt],[1,4]);
 const again=make(c.exportState());
 assert.deepEqual([again.kit.assembler,again.kit.belt],[1,4]);
 const inv={...again.inv};
 assert.equal(place(again,'assembler').type,'assembler');place(again,'belt');
 assert.deepEqual([again.kit.assembler,again.kit.belt],[0,3]);
 assert.deepEqual(again.inv,inv,'o kit dispensa os materiais');
 console.log('ferro extraído:',mined,'custo:',cost);
});

test('compra: preço da loja, demanda, saldo e kit de cada equipamento',()=>{
 const list=equipment(load()).filter(e=>!e.locked);assert(list.length); // exclusivos: reputacao-comercial.mjs
 for(const {product:k,base} of list){
  const c=load(s=>{s.cash=1e6;}),price=c.buyPrice(k,3);
  assert.equal(base,c.buyPrice(k,1),'mercado parado');
  const r=c.buyFromCompany('vertice',k,3,vertice(c));
  assert.deepEqual(r,{ok:true,total:price});
  assert.equal(c.getCash(),1e6-price);assert.equal((c.I[k]?c.inv:c.kit)[k],3);
  assert(c.buyPrice(k,3)>=price);
  assert.equal(c.companyTrade('vertice').rep,0,'comprar não dá reputação');
  if(c.I[k])continue; // kits de manutenção são itens
  const inv={...c.inv};place(c,k);
  assert.equal(c.kit[k],k==='tunnel'?1:2);assert.deepEqual(c.inv,inv);
 }
});

test('compra recusada não altera a partida',()=>{
 const c=load(s=>{s.cash=1e6;}),p=vertice(c),before=c.exportState();
 for(const [key,k,n,pos] of [['vertice','belt',1,null],['vertice','belt',1,undefined],['vertice','belt',1,ferrum(c)],
  ['vertice','furnace',1,p],['vertice','motor',1,p],['vertice','belt',0,p],['vertice','belt',1.5,p],['vertice','belt',NaN,p],
  ['timber','belt',1,c.coords([...c.publicRoads.timber.lot][0])],['ferrum','belt',1,ferrum(c)]])
  assert.equal(c.buyFromCompany(key,k,n,pos).ok,false,[key,k,n].join());
 assert.deepEqual(c.exportState(),before);
 const poor=load();
 assert.equal(poor.buyFromCompany('vertice','belt',1,vertice(poor)).reason,'Saldo insuficiente');
 assert.equal(poor.kit.belt,0);
 assert.equal(make(undefined,{sandbox:true}).buyFromCompany('vertice','belt',1,p).ok,false);
});

test('comprar na VÉRTICE não mexe na encomenda ativa',()=>{
 const c=load(s=>{s.cash=1e6;s.regions=s.regions.map(()=>true);
  Object.assign(s.villageRoads.sites.find(p=>p.id===8).company,{last:'motor',serial:1,offer:null,contracts:undefined,active:{product:'motor',quantity:20,reward:10,delivered:3}});});
 const order=c.verticeOrder();
 assert(c.buyFromCompany('vertice','inserter',2,vertice(c)).ok);
 assert.deepEqual(c.verticeOrder(),order);
});

test('FERRUM compra minérios e metais, pelo mercado e com reputação',()=>{
 for(const {product:k} of load().companyTrade('ferrum').products){
  const c=load(),price=c.sellPrice(k);c.inv[k]=10;
  const r=c.sellToCompany('ferrum',k,10,ferrum(c));assert(r.ok,k);
  assert.equal(c.inv[k],0);c.tick();assert(c.getCash()>0,k);
  assert(c.sellPrice(k)<=price);
  assert(c.companyTrade('ferrum').saleRep+r.gained>0,k);
 }
 const c=load();c.inv.motor=1;c.inv.iron=1;
 assert.equal(c.sellToCompany('ferrum','motor',1,ferrum(c)).ok,false);
 assert.equal(c.sellToCompany('ferrum','iron',1,vertice(c)).ok,false);
});

test('saves: FERRUM sem registro, das versões anteriores, abre e vende; registro inválido é recusado',()=>{
 const c=load(s=>{delete site(s).company;}),fresh=site(c.exportState()).company;assert.deepEqual([fresh.rep,fresh.contracts,fresh.offer],[0,[],null]);
 c.inv.steel=2000;assert(c.sellToCompany('ferrum','steel',2000,ferrum(c)).gained>0);
 const s=c.exportState();assert(site(s).company.rep>0);
 const again=make(s);assert.deepEqual(again.exportState(),s);
 // Região bloqueada: compra e vende, mas não oferece encomenda.
 for(let i=0;i<1200;i++)again.tick();
 assert.equal(again.regions[FERRUM].owned,false);
 const {offer,contracts}=site(again.exportState()).company;assert.deepEqual([offer,contracts],[null,[]]);
 for(const change of [{rep:101},{rep:-1},{saleRep:1},{contracts:undefined,active:{product:'motor',quantity:20,reward:1,delivered:0},last:'steel',serial:1},{part:{a:-1}},{part:[1]},{storyAt:-1}]){
  const bad=structuredClone(s);Object.assign(site(bad).company,change);
  assert.throws(()=>make(bad),/inválid/i,JSON.stringify(change));
 }
});
