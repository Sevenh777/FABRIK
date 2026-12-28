// Contratos urgentes e recorrentes: ofertas, prazos, ciclos, renovação, pagamentos e saves.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {contractRules,contractTypes,reputationLevels} from '../economy-001.js';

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
const reload=c=>{const s=structuredClone(c.exportState()),n=make(s);assert.deepEqual(n.exportState(),s);return n;};
const at=(c,key)=>c.coords([...c.publicRoads[key].lot][0]);
const holder=(s,key)=>key==='timber'?s.grid.find(m=>m?.type==='lumberyard'):
 s.villageRoads.sites.find(p=>p.id==={vertice:8,nexus:7,infin:5,atlas:0}[key]);
const goods={timber:'plank',vertice:'motor',nexus:'plastic',infin:'wire',atlas:'brick'};
const suffix={timber:'Lumber',vertice:'Vertice',nexus:'Nexus',infin:'Infin',atlas:'Atlas'};
const orderOf=(c,key)=>c[suffix[key].toLowerCase()+'Order']();
const acceptOf=(c,key,serial)=>c['accept'+suffix[key]+'Order'](serial);
const DURATION=50;
const withOffer=(key,offer,company,extra)=>load(s=>{
 Object.assign(holder(s,key).company,{last:goods[key],serial:1,contracts:undefined,active:null,...company,
  offer:{product:goods[key],quantity:20,reward:103,partial:true,bonus:11,duration:DURATION,end:null,...offer}});extra?.(s);
});
const accepted=(key,type,company,extra)=>{const c=withOffer(key,{type},company,extra);assert(acceptOf(c,key,1));return c;};
const ticks=(c,n)=>{for(let j=0;j<n;j++)c.tick();};

for(const [key,k] of Object.entries(goods)){
 test(key+': urgente vencido encerra, mantém as parcelas e não dá bônus nem reputação',()=>{
  let c=accepted(key,'urgent');const p=at(c,key),t0=c.getClock();c.inv[k]=40;
  assert.equal(orderOf(c,key).deadline,t0+DURATION);
  assert.equal(c.deliverToCompany(key,7,p).total,36);
  ticks(c,20);c=reload(c);assert.equal(orderOf(c,key).deadline,t0+DURATION,'recarregar não estende o prazo');
  ticks(c,DURATION-21);assert(orderOf(c,key).accepted);
  c.tick();
  const o=orderOf(c,key);
  assert.deepEqual([o.accepted,o.completed,o.rep,c.getCash(),c.inv[k]],[false,0,0,36,33]);
  assert.equal(c.deliverToCompany(key,1,p).ok,false);
  c=reload(c);c.tick();assert.equal(c.getCash(),36);
 });
 test(key+': recorrente paga e renova uma vez por período, por esteira e inventário',()=>{
  let c=accepted(key,'recurring');const p=at(c,key),t0=c.getClock();c.inv[k]=100;
  const port=c.publicRoads[key].ports[0],belt=c.idx(port.connect.x,port.connect.z);
  assert(c.build('belt',port.connect.x,port.connect.z,port.dir).ok);
  c.grid[belt].item=k;ticks(c,2);
  assert.equal(orderOf(c,key).delivered,1);
  const gain=orderOf(c,key).gain,r=c.deliverToCompany(key,19,p);
  assert(r.completed);assert.equal(c.getCash(),114);
  let o=orderOf(c,key);
  assert.deepEqual([o.completed,o.rep,o.accepted,o.open,o.cycle,o.delivered,o.paid,o.start,o.deadline],
   [1,gain,true,false,2,0,0,t0+DURATION,t0+2*DURATION]);
  // Antes do próximo período nada conta para o contrato: não dá para acelerar os ciclos.
  const before=c.exportState();
  assert.match(c.deliverToCompany(key,1,p).reason,/próximo ciclo/);assert.deepEqual(c.exportState(),before);
  c=reload(c);
  // Por esteira, o que chega entre os ciclos é vendido.
  c.grid[belt].item=k;ticks(c,3);assert.equal(c.grid[belt].item,null);
  assert.equal(orderOf(c,key).delivered,0);const cash=c.getCash();assert(cash>114);
  while(c.getClock()<t0+DURATION)c.tick();
  assert(orderOf(c,key).open);
  assert(c.deliverToCompany(key,5,p).ok);assert.equal(c.getCash(),cash+25);
  // Ciclo incompleto encerra o contrato, sem bônus.
  c=reload(c);ticks(c,DURATION);
  o=orderOf(c,key);assert.deepEqual([o.accepted,o.completed,o.rep,c.getCash()],[false,1,gain,cash+25]);
 });
}

test('renovação desligada: termina no ciclo em andamento ou na hora, entre ciclos',()=>{
 let c=accepted('nexus','recurring'),p=at(c,'nexus');c.inv.plastic=100;
 assert(c.setContractRenewal('nexus',false));c=reload(c);assert.equal(orderOf(c,'nexus').renew,false);
 assert(orderOf(c,'nexus').accepted);
 assert(c.setContractRenewal('nexus',true));assert(c.setContractRenewal('nexus',false));
 assert(c.deliverToCompany('nexus',20,p).completed);
 assert.deepEqual([orderOf(c,'nexus').accepted,c.getCash()],[false,114]);
 c=accepted('nexus','recurring');c.inv.plastic=100;
 c.deliverToCompany('nexus',20,p);assert(c.setContractRenewal('nexus',false));
 assert.deepEqual([orderOf(c,'nexus').accepted,c.getCash(),orderOf(c,'nexus').completed],[false,114,1]);
 for(const [key,on] of [['nexus',true],['ferrum',false],['nada',false]])assert.equal(c.setContractRenewal(key,on),false);
 const urgent=accepted('nexus','urgent');assert.equal(urgent.setContractRenewal('nexus',false),false);
});

test('carga que já entrou na doca conta mesmo no último instante do prazo',()=>{
 for(const type of ['urgent','recurring'])for(const [delivered,done] of [[18,true],[10,false]]){
  const c=load(s=>{
   const site=holder(s,'nexus');site.transit=[1,2];s.clock=500;
   Object.assign(site.company,{last:'plastic',serial:1,offer:null,contracts:undefined,active:{product:'plastic',quantity:20,reward:100,partial:true,bonus:10,type,duration:DURATION,
    delivered,end:s.clock+1,...(type==='recurring'?{start:s.clock+1-DURATION,cycle:3,renew:true}:{})}});
  });
  c.tick();
  const o=orderOf(c,'nexus');
  assert.deepEqual([o.completed,c.getCash(),o.accepted],[done?1:0,done?20:10,done&&type==='recurring'],type);
  ticks(c,3);assert.equal(c.getCash(),done?20:10);
 }
});

test('excedente entre ciclos na TIMBER é vendido pelo mercado, fora do contrato',()=>{
 const c=accepted('timber','recurring'),p=at(c,'timber');c.inv.plank=20;
 c.deliverToCompany('timber',20,p);const cash=c.getCash();
 const port=c.publicRoads.timber.ports[0],i=c.idx(port.connect.x,port.connect.z);
 c.build('belt',port.connect.x,port.connect.z,port.dir);c.grid[i].item='plank';ticks(c,3);
 assert.equal(orderOf(c,'timber').delivered,0);
 assert(c.getCash()>cash&&c.getCash()<cash+6);
});

function offers(key,rep,produced){
 const found=[];
 for(let seed=1;seed<=60;seed++){
  const s=structuredClone(start);
  Object.assign(holder(s,key).company,{next:0,last:null,offer:null,contracts:undefined,active:null,rep});s.produced=produced;
  const c=seeded(()=>createFabrik3DCore({progression:false,size:192,empty:true,state:s,roadPlanner:createVillageRoads}),seed*7919);
  found.push(orderOf(c,key));
 }
 return found.filter(o=>!o.description); // sem as especiais predefinidas
}
test('ofertas: só do que já se fabrica, recorrente com reputação, urgente 30% acima da comum',()=>{
 assert(offers('infin',100,{}).every(o=>o.type==='common'));
 const low=offers('infin',0,{wire:50}),high=offers('infin',75,{wire:50});
 assert.deepEqual([...new Set(low.map(o=>o.type))].sort(),['common','urgent']);
 assert.deepEqual([...new Set(high.map(o=>o.type))].sort(),['common','recurring','urgent']);
 for(const [list,rep] of [[low,0],[high,75]])for(const o of list){
  const tier=reputationLevels.findLast(l=>rep>=l.rep),value={wire:7,terminal:5,coil:35,compactBattery:129,wiringKit:197,circuitBoard:130}[o.product];
  const common=Math.ceil(value*o.quantity*contractRules.rewardMultiplier*(1+tier.contractBonus));
  assert.equal(o.reward,Math.round(common*(o.type==='urgent'?1.3:1)));
  assert.equal(o.bonus,Math.ceil(o.reward*.1));assert(o.partial);
  if(o.type!=='common'){assert.equal(o.product,'wire');assert(o.duration>=contractTypes[o.type].ticks);}
 }
});

test('prazo vencido no save encerra sem pagar de novo; condições inválidas são recusadas',()=>{
 const active={product:'plastic',quantity:20,reward:100,partial:true,bonus:10,delivered:5,duration:50};
 const w=(extra)=>load(s=>Object.assign(holder(s,'nexus').company,{last:'plastic',serial:1,offer:null,contracts:undefined,active:{...active,...extra}}));
 const c=w({type:'urgent',end:0});c.tick();assert.deepEqual([orderOf(c,'nexus').accepted,c.getCash()],[false,0]);
 const cycle={type:'recurring',start:0,end:50,cycle:1,renew:true};w(cycle);
 for(const bad of [{type:'urgent'},{type:'urgent',end:-1},{type:'urgent',end:null},{type:'outro',end:9},{type:'urgent',end:9,duration:0},{type:'urgent',end:9,duration:1.5},
  {...cycle,end:51},{...cycle,start:null},{...cycle,cycle:0},{...cycle,renew:1},{...cycle,delivered:20}])assert.throws(()=>w(bad),undefined,JSON.stringify(bad));
});

test('contrato sem prazo não expira',()=>{
 const c=load(s=>Object.assign(holder(s,'atlas').company,{last:'brick',serial:1,offer:null,contracts:undefined,active:{product:'brick',quantity:20,reward:100,delivered:3}}));
 ticks(c,3000);assert.deepEqual([orderOf(c,'atlas').accepted,orderOf(c,'atlas').delivered,orderOf(c,'atlas').deadline],[true,3,null]);
});
