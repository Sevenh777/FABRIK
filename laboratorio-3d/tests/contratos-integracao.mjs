// Integração dos contratos: todos os tipos juntos, com entregas, prioridades, cancelamentos,
// prazos e recargas em ordem aleatória. Confere dinheiro, itens, reputação e histórico.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {companyCatalogs} from '../company-catalogs-001.js';
import {contractHistoryRules,deliveryPriorities,contractTypes,offerRules} from '../economy-001.js';

const goods={timber:'plank',vertice:'motor',nexus:'plastic',infin:'wire',atlas:'brick',ferrum:'steel'},keys=Object.keys(goods);
const suffix={timber:'Lumber',vertice:'Vertice',nexus:'Nexus',infin:'Infin',atlas:'Atlas',ferrum:'Ferrum'};
const catalog=keys.flatMap(company=>[
 {id:company+'-pista',company,product:goods[company],quantity:20,description:'Texto '+company,clue:'pista-'+company},
 {id:company+'-comercial',company,product:goods[company],quantity:25,description:'Lote '+company,repeat:true}]);
const make=state=>createFabrik3DCore({progression:false,size:192,empty:true,state,roadPlanner:createVillageRoads,specialContracts:catalog});
function seeded(seed,fn){
 const random=Math.random;
 try{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);return fn();}finally{Math.random=random;}
}
const start=seeded(27,()=>make().exportState());
start.regions=start.regions.map(()=>true);start.kit.belt=100;
const holder=(s,key)=>key==='timber'?s.grid.find(m=>m?.type==='lumberyard'):
 (s.publicRoads??s.villageRoads).sites.find(p=>p.id==={vertice:8,nexus:7,infin:5,atlas:0,ferrum:2}[key]);
const orderOf=(c,key)=>c[suffix[key].toLowerCase()+'Order']();
const sum=list=>list.reduce((a,b)=>a+b,0);
const strip=s=>{for(const m of s.grid)if(m?.type==='lumberyard')delete m.status;return s;};
const reload=c=>{const s=structuredClone(c.exportState()),n=make(s);assert.deepEqual(strip(n.exportState()),strip(s));return n;};
const all=(c,key)=>c.contractHistory(key,{limit:1e6}).records;

// belts: esteiras, venda e destino das esteiras. Sem elas, dinheiro e reputação vêm só de contratos.
function run(seed,belts){return seeded(seed,()=>{
 const s=structuredClone(start),products=[...new Set(keys.flatMap(k=>companyCatalogs[k].orders??companyCatalogs[k].buys))],STOCK=20000;
 for(const k of products){s.inv[k]=STOCK;s.produced[k]=100;}
 for(const key of keys)Object.assign(holder(s,key).company,{rep:key==='vertice'?2:80,offer:null,next:0});
 let c=make(s);const accepted=Object.fromEntries(keys.map(k=>[k,new Set()])),types=new Set(),lanes={};
 const rep0=Object.fromEntries(keys.map(k=>[k,holder(c,k).company.rep]));
 if(belts)for(const key of keys)lanes[key]=(c.publicRoads[key]?.ports??[]).map(({connect:{x,z},dir})=>{assert(c.build('belt',x,z,dir).ok);return c.idx(x,z);});
 const rnd=n=>Math.floor(Math.random()*n),pick=list=>list[rnd(list.length)];
 const check=()=>{
  let units=0,paid=0;
  for(const key of keys){
   const company=holder(c,key).company,history=all(c,key),active=orderOf(c,key).contracts;
   const ids=[...history,...active].map(r=>r.serial);
   assert.equal(new Set(ids).size,ids.length);assert.deepEqual(new Set(ids),accepted[key],'cada contrato em um só lugar');
   assert.equal(company.completed,sum(history.map(r=>r.cycles??+(r.result==='done')))+sum(active.map(a=>a.cycles)));
   assert.equal(c.contractHistory(key).earlier,0);assert(company.rep>=0&&company.rep<=100);
   if(!belts)assert.equal(company.rep,rep0[key]+sum(history.map(r=>r.rep))+sum(company.contracts.map(a=>a.gained||0)));
   units+=sum(history.map(r=>r.delivered))+sum(active.map(a=>a.cycles*a.quantity+(a.partial?a.delivered:0)));
   paid+=sum(history.map(r=>r.paid))+sum(active.map(a=>a.cycles*(a.reward+a.bonus)+a.paid));
   const done=new Set(company.done);
   for(const r of history)if(r.result==='done'&&r.description==='Texto '+key)assert(done.has(key+'-pista'));
  }
  const sales=Object.values(c.marketSales()),sold=sum(sales.map(v=>v.quantity));
  assert.equal(c.getCash(),sum(sales.map(v=>v.revenue)));
  if(belts){assert(sold>=units);assert(c.getCash()>=paid,'caixa '+c.getCash()+' contratos '+paid+' vendidos '+sold+' unidades '+units);}else{assert.equal(sold,units);assert.equal(c.getCash(),paid);}
  // Nenhum item some nem aparece: estoque, esteiras, docas, lotes integrais em curso e vendas.
  for(const k of products){
   const docks=sum(keys.map(key=>(holder(c,key).transit??[]).filter(t=>(t.product??holder(c,key).company.contracts.find(a=>a.id===t.contract)?.product)===k).length));
   const held=sum(keys.flatMap(key=>orderOf(c,key).contracts.filter(a=>!a.partial&&a.product===k).map(a=>a.delivered)));
   assert.equal(c.inv[k]+sum(Object.values(lanes).flat().map(i=>+(c.grid[i].item===k)))+docks+held+c.marketInfo(k).pending+(c.marketSales()[k]?.quantity||0),STOCK,k);
  }
 };
 for(let t=0;t<700;t++){
  const key=pick(keys),o=orderOf(c,key),a=o.contracts.length?pick(o.contracts):null,company=holder(c,key).company,op=rnd(12);
  if(!o.offer)company.next=0;
  if(op<3&&o.offer&&o.contracts.length<6){
   const id=o.offer.serial;types.add(o.offer.type==='common'&&o.offer.description?'special':o.offer.type);
   assert(c['accept'+suffix[key]+'Order'](id));accepted[key].add(id);assert(!c['accept'+suffix[key]+'Order'](id));
  }else if(op===3&&o.offer)assert(c['refuse'+suffix[key]+'Order'](o.offer.serial));
  else if(op<8&&a?.open){
   const n=a.partial&&rnd(2)?1+rnd(a.quantity-a.delivered):a.quantity-a.delivered;
   c.deliverToCompany(key,n,c.companyCounter(key),a.serial);
  }else if(op===8&&a&&!rnd(3)){
   // Só não cancela se a carga que chegava acabou de concluir a encomenda.
   if(!c.cancelContract(key,a.serial).ok)assert(belts&&all(c,key).some(r=>r.serial===a.serial&&r.result==='done'));
   assert.equal(c.cancelContract(key,a.serial).ok,false);
  }
  else if(op===9&&a){if(a.type==='recurring'&&!rnd(3))c.setContractRenewal(key,!a.renew,a.serial);else assert(c.prioritizeContract(key,a.serial));}
  else if(op===10&&c.eterOrderAvailable()){
   assert(c.acceptEterOrder());types.add('eter');const m=holder(c,'timber').company;accepted.timber.add(m.contracts.at(-1).id);
  }else if(op===11&&belts){
   assert(c.setDeliveryPriority(key,pick(Object.keys(deliveryPriorities))));
   if(!rnd(4))c.sellToCompany(key,goods[key],1+rnd(3),c.companyCounter(key));
  }
  if(belts)for(const key of keys)for(const i of lanes[key])if(!c.grid[i].item&&rnd(2)){
   const list=orderOf(c,key).contracts,k=list.length?pick(list).product:goods[key];c.grid[i].item=k;c.inv[k]--;
  }
  for(let n=rnd(4)?1:30+rnd(60);n--;)c.tick();
  if(t%20===0)check();
  if(t%100===99){c=reload(c);check();}
 }
 check();const results=keys.flatMap(k=>all(c,k));
 return {types,results:new Set(results.map(r=>r.result)),clues:c.contractClues(),cycles:Math.max(...results.map(r=>r.cycles??0))};
});}

for(const belts of [false,true])test('todos os tipos juntos, '+(belts?'com esteiras, venda e destinos':'só com entregas manuais'),()=>{
 const seen=[11,12,13].map(seed=>run(seed,belts)),has=f=>new Set(seen.flatMap(r=>[...r[f]]));
 assert.deepEqual([...has('types')].sort(),['common','eter','recurring','special','urgent']);
 assert.deepEqual([...has('results')].sort(),['cancelled','done','late']);
 assert(has('clues').size>=3);assert(Math.max(...seen.map(r=>r.cycles))>=2);
});

test('limite de 500: só os convencionais contam e saem; especiais e narrativos ficam',()=>seeded(5,()=>{
 const {limit}=contractHistoryRules;assert.equal(limit,500);
 const s=structuredClone(start),company=holder(s,'timber').company,terms={product:'plank',quantity:20,reward:200};
 const old=(id,extra)=>({id,...terms,delivered:20,end:1,result:'done',...extra}),plain={partial:true,bonus:20};
 // 1: especial; 2 e 3: a mesma especial repetida; 4: capítulo; 5: capítulo gravado pela 0.3.100.
 const kept=[old(1,{special:true,order:'x'}),old(2,{special:true,order:'y'}),old(3,{special:true,order:'y'}),old(4,{special:true}),old(5)];
 Object.assign(company,{serial:600,offer:null,next:1e6,history:[...kept,...Array.from({length:limit},(_,i)=>old(i+6,plain))],
  contracts:[{id:599,...terms,...plain,delivered:0},{id:600,...terms,special:true,delivered:0}]});
 let c=make(s);c.inv.plank=40;const p=c.coords([...c.publicRoads.timber.lot][0]);
 const ids=()=>holder(c,'timber').company.history.map(r=>r.id);
 assert(c.deliverToCompany('timber',20,p,600).completed);assert.deepEqual(ids().slice(0,7),[1,2,3,4,5,6,7]);assert.equal(ids().length,limit+6);
 assert(c.deliverToCompany('timber',20,p,599).completed);assert.deepEqual(ids().slice(0,7),[1,2,3,4,5,7,8]);assert.equal(ids().length,limit+6);
 c=reload(c);assert(!/special|order/.test(JSON.stringify(c.contractHistory('timber',{limit:1e6}))));
}));

test('ciclo fechado pela carga que chegava, ao cancelar: fornecimento encerrado, sem perda',()=>seeded(5,()=>{
 const s=structuredClone(start);
 Object.assign(holder(s,'nexus').company,{serial:1,rep:50,offer:null,next:1e6,
  contracts:[{id:1,product:'plastic',quantity:20,reward:200,partial:true,bonus:20,type:'recurring',duration:500,start:s.clock,end:s.clock+500,cycle:1,renew:true,delivered:19,at:s.clock}]});
 const c=make(s),{connect:{x,z},dir}=c.publicRoads.nexus.ports[0];c.build('belt',x,z,dir);c.grid[c.idx(x,z)].item='plastic';c.tick();
 assert.equal(holder(c,'nexus').transit.length,1);
 assert.deepEqual(c.cancelContract('nexus',1),{ok:true,lost:0,returned:0});
 const [r]=all(c,'nexus');assert.deepEqual([r.result,r.cycles,r.delivered,r.paid],['done',1,20,220]);assert(r.rep>0);assert.equal(c.getCash(),220-190,'as 19 anteriores já estavam pagas');
}));

test('valores aprovados continuam nos parâmetros',()=>{
 assert.equal(offerRules.exploreChance,.4);assert.equal(contractTypes.common.completionBonus,.1);assert.equal(contractTypes.recurring.minReputation,75);
});
