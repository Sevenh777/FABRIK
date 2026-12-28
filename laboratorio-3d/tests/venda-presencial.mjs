// Venda manual nas empresas: presença, preço de mercado, reputação e saves.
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
const make=(state,extra)=>seeded(()=>createFabrik3DCore({progression:false,size:192,empty:true,state,roadPlanner:createVillageRoads,...extra}));
const start=make().exportState();
const load=change=>{const s=structuredClone(start);change?.(s);return make(s);};
const at=(c,key)=>c.coords([...c.publicRoads[key].lot][0]);
const company=(s,key)=>key==='timber'?s.grid.find(m=>m?.type==='lumberyard').company:
 s.villageRoads.sites.find(p=>p.id==={vertice:8,nexus:7,infin:5,atlas:0}[key]).company;
const goods={timber:'wood',vertice:'motor',nexus:'plastic',infin:'wire',atlas:'brick'};

for(const [key,k] of Object.entries(goods)){
 test(key+': vende pelo preço de mercado, sem encomenda e sem possuir a região',()=>{
  const c=load(),p=at(c,key);
  assert.equal(c.getCash(),0);
  assert(!c.unlocked(c.idx(p.x,p.z)));
  c.inv[k]=30;
  const item=c.companyTrade(key,p).products.find(q=>q.product===k);
  assert.deepEqual([item.stock,item.price],[30,c.sellPrice(k)]);
  const r=c.sellToCompany(key,k,20,p);
  assert(r.ok);assert.equal(c.inv[k],10);
  c.tick();
  assert(c.getCash()>0);
  assert(Math.abs(c.getCash()-r.total)<=Math.max(1,r.total*.01),c.getCash()+' x '+r.total);
  assert.deepEqual([c.marketSales()[k].quantity,c.marketSales()[k].manual,c.marketSales()[k].auto],[20,20,0]);
  assert(c.sellPrice(k)<=item.price);
 });
}

test('recusa sem alterar a partida: distância, produto, quantidade e Modo Teste',()=>{
 const c=load(),p=at(c,'timber');
 c.inv.wood=10;c.inv.iron=10;
 const before=c.exportState();
 for(const [key,k,n,pos] of [['timber','wood',1,null],['timber','wood',1,undefined],
  ['timber','wood',1,at(c,'vertice')],['timber','iron',1,p],['timber','wood',11,p],
  ['timber','wood',0,p],['timber','wood',-1,p],['timber','wood',1.5,p],['timber','wood',NaN,p],
  ['ferrum','iron',1,p],['aurora','gasoline',1,p]])assert.equal(c.sellToCompany(key,k,n,pos).ok,false,[key,k,n].join());
 assert.deepEqual(c.exportState(),before);
 const s=make(undefined,{sandbox:true});
 assert.equal(s.companyTrade('timber',p),null);
 assert.equal(s.sellToCompany('timber','wood',1,p).ok,false);
});

test('reputação: menor que a de qualquer encomenda, por unidade, e igual em lotes ou avulsa',()=>{
 for(const [key,orderFn] of [['timber','lumberOrder'],['vertice','verticeOrder'],['nexus','nexusOrder'],['infin','infinOrder'],['atlas','atlasOrder']]){
  const names=load()[orderFn]().buys.filter(k=>k!=='wood');
  for(const product of names)for(const quantity of [20,180]){
   const c=load(s=>Object.assign(company(s,key),{last:product,serial:1,offer:{product,quantity,reward:10,end:null},contracts:undefined,active:null}));
   assert(c.saleEstimate(product,quantity).reputation<c[orderFn]().gain/2,product+' '+quantity);
  }
 }
 const sell=lots=>{const c=load(),p=at(c,'timber');c.inv.plank=2000;for(const n of lots)c.sellToCompany('timber','plank',n,p);return c.companyTrade('timber',p);};
 const once=sell([1000]),many=sell(Array(1000).fill(1));
 assert(once.rep>0&&once.rep<100);
 assert.equal(once.rep,many.rep);assert(Math.abs(once.saleRep-many.saleRep)<.001);
});

test('reputação para em 100',()=>{
 const c=load(s=>Object.assign(company(s,'timber'),{rep:99})),p=at(c,'timber');
 c.inv.plank=3000;
 const r=c.sellToCompany('timber','plank',3000,p);
 assert.equal(r.gained,1);
 const t=c.companyTrade('timber',p);assert.deepEqual([t.rep,t.saleRep],[100,0]);
 make(c.exportState());
});

test('encomenda ativa continua intacta e só avança por entrega',()=>{
 const c=load(s=>{s.regions=s.regions.map(()=>true);}),p=at(c,'timber');
 assert(c.acceptLumberOrder());
 const before=c.lumberOrder();c.inv[before.product]=500;
 assert(c.sellToCompany('timber',before.product,500,p).ok);
 const after=c.lumberOrder();
 for(const k of ['product','quantity','reward','delivered','completed','serial'])assert.equal(after[k],before[k],k);
 assert.deepEqual(c.companyTrade('timber',p).ordered,[before.product]);
});

test('saves: anteriores não mudam; fração e venda pendente sobrevivem; valores inválidos são recusados',()=>{
 assert(!JSON.stringify(start).includes('saleRep'));
 assert.deepEqual(make(start).exportState(),start);
 const c=load(),p=at(c,'vertice');c.inv.motor=5;
 assert(c.sellToCompany('vertice','motor',5,p).ok);
 const s=c.exportState();
 assert.equal(s.market.pending.length,1);assert(company(s,'vertice').saleRep>0);
 const again=make(s);assert.deepEqual(again.exportState(),s);
 again.tick();assert(again.getCash()>0);
 for(const key of Object.keys(goods))for(const saleRep of [-.1,1,'0',null]){
  assert.throws(()=>load(q=>{company(q,key).saleRep=saleRep;}),/inválid/i,key+' '+saleRep);
 }
});
