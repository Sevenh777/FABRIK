// Entregas parciais: pagamento proporcional, bônus, lote integral, entregas mistas e saves.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {contractTypes} from '../economy-001.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return fn();
 }finally{Math.random=random;}
}
const make=state=>seeded(()=>createFabrik3DCore({progression:false,size:192,empty:true,state,roadPlanner:createVillageRoads}));
const start=make().exportState();
start.regions=start.regions.map(()=>true);start.kit.belt=100;
const load=change=>{const s=structuredClone(start);change?.(s);return make(s);};
const at=(c,key)=>c.coords([...c.publicRoads[key].lot][0]);
const holder=(s,key)=>key==='timber'?s.grid.find(m=>m?.type==='lumberyard'):
 s.villageRoads.sites.find(p=>p.id==={vertice:8,nexus:7,infin:5,atlas:0}[key]);
const goods={timber:'plank',vertice:'motor',nexus:'plastic',infin:'wire',atlas:'brick'};
const orderOf=(c,key)=>c[{timber:'lumberOrder',vertice:'verticeOrder',nexus:'nexusOrder',infin:'infinOrder',atlas:'atlasOrder'}[key]]();
const acceptOf=(c,key,serial)=>c[{timber:'acceptLumberOrder',vertice:'acceptVerticeOrder',nexus:'acceptNexusOrder',infin:'acceptInfinOrder',atlas:'acceptAtlasOrder'}[key]](serial);
const withActive=(key,active,extra)=>load(s=>{
 Object.assign(holder(s,key).company,{last:goods[key],serial:1,completed:0,offer:null,contracts:undefined,active:{product:goods[key],quantity:20,delivered:0,...active}});extra?.(s);
});
const feed=(c,key,k)=>{
 const p=c.publicRoads[key].ports[0],{x,z}=p.connect,i=c.idx(x,z);
 if(!c.grid[i])assert(c.build('belt',x,z,p.dir).ok);
 c.grid[i].item=k;c.tick();c.tick();
};

for(const [key,k] of Object.entries(goods)){
 test(key+': manual e esteira somam no mesmo contrato, com a recompensa exata e um só bônus',()=>{
  // 103 não divide por 20: o arredondamento não pode criar nem perder dinheiro.
  let c=withActive(key,{reward:103,bonus:11,partial:true}),p=at(c,key);
  c.inv[k]=50;
  assert.equal(c.companyDelivery(key,p).payment(7),36);
  assert.deepEqual(c.deliverToCompany(key,7,p),{ok:true,product:k,total:36,completed:false});
  assert.equal(c.getCash(),36);assert.equal(orderOf(c,key).paid,36);
  feed(c,key,k);
  assert.equal(orderOf(c,key).delivered,8);assert.equal(c.getCash(),41);
  assert.equal(orderOf(c,key).rep,0,'reputação só na conclusão');
  c=make(structuredClone(c.exportState()));p=at(c,key);
  assert.equal(c.getCash(),41);c.tick();assert.equal(c.getCash(),41,'recarregar não paga de novo');
  assert.equal(c.deliverToCompany(key,13,p).ok,false,'não aceita além do que falta');
  const gain=orderOf(c,key).gain,last=c.deliverToCompany(key,12,p);
  assert.deepEqual([last.total,last.completed],[73,true]);
  assert.equal(c.getCash(),114);assert.equal(c.inv[k],31);
  assert.deepEqual([orderOf(c,key).completed,orderOf(c,key).rep],[1,gain]);
  assert.deepEqual(c.marketSales()[k],{quantity:20,revenue:114,manual:19,auto:1});
  assert.equal(c.deliverToCompany(key,1,p).ok,false);
  c=make(structuredClone(c.exportState()));c.tick();assert.equal(c.getCash(),114);
 });
}

test('ofertas comuns trazem as condições configuradas e as levam ao contrato',()=>{
 for(const key of Object.keys(goods)){
  const c=load(),o=orderOf(c,key);
  assert.equal(o.partial,contractTypes.common.partial);
  assert.equal(o.bonus,Math.ceil(o.reward*contractTypes.common.completionBonus));
  assert(acceptOf(c,key,o.serial));
  const a=orderOf(make(c.exportState()),key);
  assert.deepEqual([a.reward,a.bonus,a.partial,a.paid],[o.reward,o.bonus,o.partial,0]);
 }
});

test('contrato e oferta de saves anteriores mantêm o lote integral e o valor prometido',()=>{
 let c=withActive('timber',{reward:200,delivered:5}),p=at(c,'timber');
 assert.deepEqual(make(c.exportState()).exportState(),c.exportState());
 assert.deepEqual([orderOf(c,'timber').partial,orderOf(c,'timber').bonus],[false,0]);
 feed(c,'timber','plank');
 assert.equal(orderOf(c,'timber').delivered,6);assert.equal(c.getCash(),0);
 c.inv.plank=20;const before=c.exportState();
 for(const n of [1,13,15])assert.equal(c.deliverToCompany('timber',n,p).ok,false);
 assert.deepEqual(c.exportState(),before);
 assert.deepEqual(c.deliverToCompany('timber',14,p),{ok:true,product:'plank',total:200,completed:true});
 assert.equal(c.getCash(),200);
 assert.deepEqual(c.marketSales().plank,{quantity:20,revenue:200,manual:14,auto:6});

 c=load(s=>Object.assign(holder(s,'timber').company,{last:'plank',serial:1,contracts:undefined,active:null,offer:{product:'plank',quantity:20,reward:77,end:null}}));
 assert(c.acceptLumberOrder(1));
 const a=holder(c.exportState(),'timber').company.contracts[0];
 assert.deepEqual(a,{id:1,product:'plank',quantity:20,reward:77,delivered:0,at:c.getClock()});
});

test('carga em trânsito nas docas não é contada duas vezes',()=>{
 const c=withActive('nexus',{reward:100,bonus:10,partial:true,delivered:15},s=>{holder(s,'nexus').transit=[1,2];}),p=at(c,'nexus');
 c.inv.plastic=10;
 assert.equal(c.companyDelivery('nexus',p).remaining,3);
 assert.equal(c.deliverToCompany('nexus',4,p).ok,false);
 assert(c.deliverToCompany('nexus',3,p).ok);assert.equal(orderOf(c,'nexus').completed,0);
 c.tick();
 assert.equal(orderOf(c,'nexus').completed,1);assert.equal(c.getCash(),35);
 const lot=withActive('nexus',{reward:100,delivered:15},s=>{holder(s,'nexus').transit=[1,2];});
 lot.inv.plastic=10;
 assert.equal(lot.companyDelivery('nexus',p).max,0);assert.equal(lot.deliverToCompany('nexus',3,p).ok,false);
 lot.tick();assert(lot.deliverToCompany('nexus',3,p).completed);assert.equal(lot.getCash(),100);
});

test('recusas não alteram a partida e a venda convencional continua separada',()=>{
 const c=withActive('timber',{reward:103,partial:true}),p=at(c,'timber');
 c.inv.plank=10;
 const before=c.exportState();
 for(const [key,n,pos] of [['timber',1,null],['timber',1,at(c,'vertice')],['timber',0,p],['timber',-1,p],
  ['timber',1.5,p],['timber',NaN,p],['timber',11,p],['ferrum',1,p],['aurora',1,p],['nada',1,p]])
  assert.equal(c.deliverToCompany(key,n,pos).ok,false,[key,n].join());
 assert.deepEqual(c.exportState(),before);
 assert(c.sellToCompany('timber','plank',4,p).ok);c.tick();
 assert.equal(orderOf(c,'timber').delivered,0);assert.equal(c.inv.plank,6);assert(c.getCash()>0);
});

test('save com condição de pagamento inválida é recusado',()=>{
 for(const bad of [{partial:1},{partial:null},{bonus:-1},{bonus:1.5},{bonus:null},{bonus:'5'},{bonus:Number.MAX_SAFE_INTEGER}])
  assert.throws(()=>withActive('timber',{reward:10,...bad}),undefined,JSON.stringify(bad));
});
