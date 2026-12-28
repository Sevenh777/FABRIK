// Venda por esteira nas empresas com entradas físicas: destino, preço, reputação, saves.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {companyCatalogs} from '../company-catalogs-001.js';
import {companySaleRules,deliveryPriorities} from '../economy-001.js';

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
const reload=c=>{const s=structuredClone(c.exportState()),n=make(s);assert.deepEqual(n.exportState(),s);return n;};
const holder=(s,key)=>key==='timber'?s.grid.find(m=>m?.type==='lumberyard'):
 s.villageRoads.sites.find(p=>p.id==={vertice:8,nexus:7,infin:5,atlas:0}[key]);
const goods={timber:'plank',vertice:'motor',nexus:'plastic',infin:'wire',atlas:'brick'};
const orderOf=(c,key)=>c[(key==='timber'?'lumber':key)+'Order']();
const contract=(id,product,extra={})=>({id,product,quantity:20,reward:200,partial:true,bonus:20,delivered:0,...extra});
const world=(key,contracts=[],company={},extra)=>{
 const s=structuredClone(start);
 Object.assign(holder(s,key).company,{serial:9,offer:null,next:1e6,contracts,...company});extra?.(s);return make(s);
};
const lanes=(c,key)=>c.publicRoads[key].ports.map(({connect:{x,z},dir})=>{
 const i=c.idx(x,z);if(!c.grid[i])assert(c.build('belt',x,z,dir).ok);return i;
});
const ticks=(c,n)=>{while(n--)c.tick();};
const send=(c,key,k,n)=>{const [i]=lanes(c,key);while(n--){c.grid[i].item=k;ticks(c,4);assert.equal(c.grid[i].item,null,k);}};

for(const [key,k] of Object.entries(goods)){
 test(key+': compra por esteira todo o catálogo, e só ele, pelo preço de mercado',()=>{
  const c=world(key),{buys}=companyCatalogs[key],[i]=lanes(c,key);
  for(const item of buys){
   const cash=c.getCash(),quote=c.saleEstimate(item,1).total;send(c,key,item,1);
   assert(Math.abs(c.getCash()-cash-quote)<=1,item);assert.equal(c.marketSales()[item].auto,1);
  }
  for(const item of ['iron','gear']){c.grid[i].item=item;ticks(c,4);assert.equal(c.grid[i].item,item);}
  // Vender muito derruba o preço, como na Expedição.
  c.grid[i].item=null;const price=c.exportState().market.multipliers[k];
  for(let n=0;n<40;n++){for(const j of lanes(c,key))c.grid[j].item=k;c.tick();}
  assert(c.exportState().market.multipliers[k]<price-.02,k);
 });
 test(key+': destino das esteiras, sem duplicar item, pagamento nem contagem',()=>{
  for(const [priority,share] of Object.entries(deliveryPriorities)){
   let c=world(key,[contract(1,k)]);assert(c.setDeliveryPriority(key,priority));
   send(c,key,k,5);c=reload(c);assert.equal(orderOf(c,key).priority,priority);send(c,key,k,5);
   const n=Math.floor(10*share);
   assert.equal(orderOf(c,key).contracts[0].delivered,n,priority);
   assert.deepEqual([c.marketSales()[k].quantity,c.marketSales()[k].auto],[10,10],priority);
   assert.equal(c.getCash(),c.marketSales()[k].revenue,priority);
  }
 });
 test(key+': a venda por esteira dá a mesma reputação da venda manual, menos que a encomenda',()=>{
  const n=400,c=world(key),manual=c.saleEstimate(k,1).reputation,company=()=>holder(c.exportState(),key).company;
  for(let t=0;t<n;){for(const i of lanes(c,key))if(t<n&&!c.grid[i].item){c.grid[i].item=k;t++;}c.tick();}
  ticks(c,4);
  assert.equal(c.marketSales()[k].auto,n);
  assert(Math.abs(company().rep+company().saleRep-n*manual*companySaleRules.beltReputation)<.01);
  assert(manual*20<orderOf(world(key,[contract(1,k)]),key).gain);
  const cap=world(key,[],{rep:100});send(cap,key,k,3);assert.equal(orderOf(cap,key).rep,100);
 });
}

test('carga de venda na doca sobrevive ao save e é paga uma vez',()=>{
 for(const key of ['nexus','infin','atlas']){
  const k=goods[key];let c=world(key,[contract(1,k,{delivered:19})]);
  for(const i of lanes(c,key))c.grid[i].item=k;c.tick();
  const {transit}=holder(c.exportState(),key);assert.equal(new Set(transit.map(t=>t.dock)).size,3);
  assert.deepEqual(transit.map(t=>t.product??t.contract).sort(),[1,k,k]);
  c=reload(c);assert.equal(c.getMoves().size,3);
  // Cancelar o contrato não mexe na carga vendida; a dele chega antes e conclui.
  assert.equal(c.cancelContract(key,1).ok,false);ticks(c,3);c=reload(c);ticks(c,3);
  assert.deepEqual([orderOf(c,key).completed,c.marketSales()[k].auto],[1,3]);
  assert.equal(c.getCash(),c.marketSales()[k].revenue);
 }
});

test('saves: transporte e prioridade inválidos são recusados; região fechada não compra',()=>{
 for(const transit of [[{dock:1,product:'iron'}],[{dock:1,product:'plastic',contract:1}],[{dock:1}],[{dock:1,product:'plastic'},{dock:1,product:'rubber'}]])
  assert.throws(()=>world('nexus',[contract(1,'plastic')],{},s=>{holder(s,'nexus').transit=transit;}),/inválid/i,JSON.stringify(transit));
 assert.throws(()=>world('nexus',[],{priority:'tudo'}),/inválid/i);
 const c=world('nexus',[],{},s=>{s.regions[7]=false;}),port=c.publicRoads.nexus.ports[0];
 assert.equal(c.canConnectInput(port.index,port.dir,'plastic'),false);
});
