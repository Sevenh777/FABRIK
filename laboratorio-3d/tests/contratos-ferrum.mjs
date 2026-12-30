// FERRUM como empresa que faz encomendas: ofertas, inventário, esteira pela Expedição, saves.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {companyCatalogs} from '../company-catalogs-001.js';
import {deliveryPriorities} from '../economy-001.js';

function make(state,options={}){
 const random=Math.random;let seed=options.seed??27;
 try{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return createFabrik3DCore({progression:false,size:192,empty:true,state,roadPlanner:createVillageRoads,specialContracts:[],...options});
 }finally{Math.random=random;}
}
const start=make().exportState();start.regions=start.regions.map(()=>true);start.kit.belt=100;
const site=s=>(s.publicRoads??s.villageRoads).sites.find(p=>p.id===2);
const load=(company,change)=>{const s=structuredClone(start);Object.assign(site(s).company,{serial:9,next:1e6,offer:null,...company});change?.(s);return make(s);};
const contract=(id,product='steel',extra={})=>({id,product,quantity:20,reward:200,partial:true,bonus:20,delivered:0,...extra});
const ticks=(c,n)=>{while(n--)c.tick();};
// Esteira encostada na Expedição de uma região; feed põe os itens e espera chegarem.
function lane(c,region=2){
 const ship=c.grid.findIndex((m,i)=>m?.type==='shiplarge'&&c.regionAt(i).id===region),{x,z}=c.coords(ship);
 for(const [dx,dz,d] of [[-1,0,0],[-1,1,0],[3,0,2],[3,1,2],[0,-1,1],[2,-1,1],[0,2,3],[2,2,3]])if(c.build('belt',x+dx,z+dz,d).ok){
  const i=c.idx(x+dx,z+dz);return {ship,feed:(k,n)=>{while(n--){c.grid[i].item=k;for(let t=0;c.grid[i].item&&t<20;t++)c.tick();if(c.grid[i].item)return false;}return true;}};
 }
 assert.fail('sem espaço para a esteira');
}

test('ofertas: só metal processado, na região liberada, com reputação e histórico próprios',()=>{
 const {orders,buys}=companyCatalogs.ferrum;assert(orders.every(k=>buys.includes(k)));
 const seen=new Set();
 for(let i=1;i<40;i++){
  const s=structuredClone(start);Object.assign(site(s).company,{next:0,offer:null,last:null,completed:9,rep:100});s.produced=Object.fromEntries(orders.map(k=>[k,50]));
  const o=make(s,{seed:i*7919}).ferrumOrder();assert(orders.includes(o.offer.product));seen.add(o.offer.product);
 }
 assert(seen.size>=6);
 const locked=load({next:0},s=>{s.regions=s.regions.map((_,i)=>i===4);});assert.equal(locked.ferrumOrder().locked,true);assert.equal(locked.ferrumOrder().offer,null);
 const c=load({offer:{...contract(9),delivered:undefined,end:99999},last:'steel'});
 assert(!c.acceptFerrumOrder(8));assert(c.acceptFerrumOrder(9));assert(!c.acceptFerrumOrder(9));
 c.inv.steel=20;const cash=c.getCash(),r=c.deliverToCompany('ferrum',20,c.companyCounter('ferrum'),9);
 assert(r.completed);assert.equal(c.getCash()-cash,220);assert.equal(c.ferrumOrder().completed,1);assert(c.companyReputation('ferrum').rep>0);
 assert.deepEqual(c.contractHistory('ferrum').records.map(q=>[q.product,q.result,q.paid]),[['steel','done',220]]);
 const [event]=c.takeContractEvents();assert.deepEqual([event.key,event.kind],['ferrum','done']);
 const d=load({offer:{...contract(9),delivered:undefined,end:99999},last:'steel'});assert(d.refuseFerrumOrder(9));assert.equal(d.ferrumOrder().offer,null);
});

test('esteira: a Expedição da região Ferro entrega às encomendas, na prioridade escolhida, e vende o resto',()=>{
 for(const [priority,share] of Object.entries(deliveryPriorities)){
  const c=load({contracts:[contract(1),contract(2)]});assert(c.setDeliveryPriority('ferrum',priority));
  const {feed}=lane(c);assert(feed('steel',10));assert(feed('coal',2));ticks(c,3);
  const [a,b]=c.ferrumOrder().contracts;assert.deepEqual([a.delivered,b.delivered],[Math.floor(10*share),0],priority);
  assert.equal(c.marketSales().steel.quantity,10);assert.equal(c.marketSales().coal.quantity,2);
  const s=structuredClone(c.exportState());assert.deepEqual(site(make(s).exportState()).company,site(s).company);
 }
 // Concluída a primeira, a seguinte recebe; depois, tudo é vendido.
 const c=load({contracts:[contract(1),contract(2)]}),{feed}=lane(c);assert(feed('steel',45));ticks(c,3);
 assert.deepEqual([c.ferrumOrder().contracts.length,c.ferrumOrder().completed,c.marketSales().steel.quantity],[0,2,45]);
 // Outra Expedição só vende.
 const d=load({contracts:[contract(1)]}),far=lane(d,4);assert(far.feed('steel',3));assert.equal(d.ferrumOrder().contracts[0].delivered,0);
});

test('venda pausada: a Expedição ainda recebe o que foi encomendado, e só isso',()=>{
 const c=load({contracts:[contract(1)]}),{ship,feed}=lane(c);assert(c.setSalesPaused(true,ship));
 assert(feed('steel',20));assert.equal(c.ferrumOrder().completed,1);assert.equal(feed('steel',1),false,'sem encomenda, a carga espera');
 const d=load({contracts:[contract(1)]}),other=lane(d);assert(d.setSalesPaused(true,other.ship));assert.equal(other.feed('coal',1),false);
});

test('prazo, cancelamento, fila e destino valem como nas outras empresas',()=>{
 const c=load({contracts:[contract(1,'steel',{type:'urgent',duration:50,end:50,late:2}),contract(2,'bar')],rep:30});
 assert(c.prioritizeContract('ferrum',2));assert.deepEqual(c.ferrumOrder().contracts.map(a=>a.serial),[2,1]);
 ticks(c,51);assert.deepEqual(c.contractHistory('ferrum').records.map(r=>r.result),['late']);assert.equal(c.companyReputation('ferrum').rep,28);
 assert(c.cancelContract('ferrum',2).ok);assert.equal(c.ferrumOrder().contracts.length,0);
});

test('saves: sem registro ou só com vendas, das versões anteriores, abre e passa a oferecer; Modo Teste não oferece',()=>{
 for(const old of [undefined,{next:0,last:null,offer:null,contracts:[],completed:0,rep:12,serial:0,saleRep:.5}]){
  const s=structuredClone(start);site(s).company=old;if(!old)delete site(s).company;const cash=s.cash;
  const c=make(s);assert.equal(c.getCash(),cash);assert.equal(c.companyReputation('ferrum').rep,old?.rep??0);
  for(let t=0;t<700&&!c.ferrumOrder().offer;t++)c.tick();assert(c.ferrumOrder().offer);
  const again=c.exportState();assert.deepEqual(site(make(structuredClone(again)).exportState()).company,site(again).company);
 }
 const c=make(undefined,{sandbox:true});ticks(c,20);assert.equal(c.ferrumOrder(),null);assert.equal(c.acceptFerrumOrder(1),false);
});
