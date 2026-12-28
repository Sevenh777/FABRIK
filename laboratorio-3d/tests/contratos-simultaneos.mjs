// Vários contratos por empresa: fila de prioridade, distribuição, cancelamento, atraso e saves.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {contractTypes,deliveryPriorities} from '../economy-001.js';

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
const goods={timber:['plank','crate'],vertice:['motor','circuitBoard'],nexus:['plastic','rubber'],infin:['wire','coil'],atlas:['brick','cement']};
const suffix={timber:'Lumber',vertice:'Vertice',nexus:'Nexus',infin:'Infin',atlas:'Atlas'};
const orderOf=(c,key)=>c[suffix[key].toLowerCase()+'Order']();
const acceptOf=(c,key,serial)=>c['accept'+suffix[key]+'Order'](serial);
const ids=(c,key)=>orderOf(c,key).contracts.map(a=>a.serial);
const delivered=(c,key)=>Object.fromEntries(orderOf(c,key).contracts.map(a=>[a.serial,a.delivered]));
const contract=(id,product,extra={})=>({id,product,quantity:20,reward:200,partial:true,bonus:20,delivered:0,...extra});
// Sem ofertas novas durante o teste: next fica longe.
const withContracts=(key,contracts,company={},extra)=>load(s=>{
 Object.assign(holder(s,key).company,{serial:9,offer:null,next:1e6,contracts,...company});extra?.(s);
});
const products=key=>{const buys=orderOf(load(),key).buys;return goods[key].map((k,i)=>buys.includes(k)?k:buys.filter(b=>b!==goods[key][0])[i]);};
const belts=(c,key)=>c.publicRoads[key].ports.map(({connect:{x,z},dir})=>{
 const i=c.idx(x,z);if(!c.grid[i])assert(c.build('belt',x,z,dir).ok);return i;
});
const send=(c,key,k,n)=>{
 const [i]=belts(c,key);
 while(n--){c.grid[i].item=k;for(let t=0;c.grid[i].item&&t<5;t++)c.tick();c.tick();}
};

for(const key of Object.keys(goods)){
 test(key+': aceita vários contratos sem limite e continua recebendo ofertas',()=>{
  const c=load(s=>{holder(s,key).company.next=0;}),seen=[];
  for(let n=0;n<12;n++)seeded(()=>{
   let o=orderOf(c,key);
   for(let t=0;t<800&&!o.offer;t++){c.tick();o=orderOf(c,key);}
   assert(o.offer,'oferta '+n);assert(acceptOf(c,key,o.offer.serial));assert(!acceptOf(c,key,o.offer.serial));seen.push(o.offer.serial);
  },n*7919+1);
  assert.equal(new Set(seen).size,12);
  assert.deepEqual([...ids(c,key)].sort((a,b)=>a-b),seen);reload(c);
 });
 test(key+': cada item vai a um só contrato, com pagamentos exatos',()=>{
  const [a,b]=products(key);
  const c=withContracts(key,[contract(1,a),contract(2,b),contract(3,a,{reward:400,bonus:40})]);
  send(c,key,a,19);assert.deepEqual(delivered(c,key),{1:19,2:0,3:0});assert.equal(c.getCash(),190);
  const r=reload(c),p=at(r,key);r.inv[a]=30;r.inv[b]=5;
  // O manual escolhe o contrato; a esteira segue a fila e passa ao seguinte quando o primeiro fecha.
  assert.equal(r.deliverToCompany(key,4,p,3).total,80);assert.equal(r.deliverToCompany(key,5,p,2).total,50);
  assert.deepEqual(delivered(r,key),{1:19,2:5,3:4});
  send(r,key,a,2);assert.deepEqual(delivered(r,key),{2:5,3:5});
  assert.equal(r.getCash(),190+80+50+10+20+20);assert.equal(r.inv[a],26);
  assert.equal(orderOf(r,key).completed,1);assert.equal(r.marketSales()[a].quantity,25);
  assert.equal(r.deliverToCompany(key,1,p,1).ok,false);reload(r);
 });
}

test('três faixas no mesmo instante, com reserva e recarga da carga em trânsito',()=>{
 for(const key of ['vertice','nexus','infin','atlas']){
  const [a]=products(key),c=withContracts(key,[contract(1,a,{delivered:18}),contract(2,a)]);
  const lanes=belts(c,key);for(const i of lanes)c.grid[i].item=a;
  c.tick();const r=reload(c);
  for(const x of [c,r]){
   for(let t=0;t<4;t++)x.tick();
   assert.deepEqual(delivered(x,key),{2:1},key);assert.equal(x.getCash(),20+20+10,key);
   assert(lanes.every(i=>!x.grid[i].item));
  }
 }
});

test('urgente entra na frente, os demais no fim, e o jogador reordena',()=>{
 const offer=(id,type)=>({id,product:'plank',quantity:20,reward:100,partial:true,bonus:10,end:null,...(type?{type,duration:500}:{})});
 const put=(list,o)=>{const c=withContracts('timber',list,{offer:o,last:'plank'});assert(c.acceptLumberOrder(o.id));return ids(c,'timber');};
 const late={type:'urgent',duration:500,end:500};
 assert.deepEqual(put([contract(1,'crate')],offer(5)),[1,5]);
 assert.deepEqual(put([contract(1,'crate')],offer(5,'recurring')),[1,5]);
 assert.deepEqual(put([contract(1,'crate')],offer(5,'urgent')),[5,1]);
 assert.deepEqual(put([contract(2,'crate',late),contract(1,'crate')],offer(5,'urgent')),[2,5,1]);
 let c=withContracts('timber',[contract(1,'plank'),contract(2,'plank'),contract(3,'plank')]);
 assert(c.prioritizeContract('timber',3));assert.deepEqual(ids(c,'timber'),[3,1,2]);
 for(const [k,id] of [['timber',8],['timber',undefined],['ferrum',1],['nada',1]])assert.equal(c.prioritizeContract(k,id),false);
 c=reload(c);send(c,'timber','plank',2);assert.deepEqual(delivered(c,'timber'),{3:2,1:0,2:0});
});

test('TIMBER: prioridade entre contratos e venda define o destino das esteiras',()=>{
 for(const [priority,share] of Object.entries(deliveryPriorities)){
  let c=withContracts('timber',[contract(1,'plank')]);assert(c.setDeliveryPriority('timber',priority));
  assert.equal(orderOf(c,'timber').priority,priority);
  send(c,'timber','plank',5);c=reload(c);send(c,'timber','plank',5);
  assert.equal(delivered(c,'timber')[1],Math.floor(10*share),priority);
  assert.equal(c.marketSales().plank.quantity,10,priority);
  // O que nenhum contrato pede é sempre vendido.
  send(c,'timber','crate',2);assert.equal(c.marketSales().crate.quantity,2);
 }
 const c=load();
 for(const [k,p] of [['ferrum','market'],['aurora','market'],['nada','market'],['timber','outra'],['timber','toString']])assert.equal(c.setDeliveryPriority(k,p),false);
 assert(!JSON.stringify(c.exportState()).includes('"priority"'),'o padrão não vai para o save');
});

test('cancelar mantém pagamentos, perde pouca reputação e não afeta os outros contratos nem a oferta',()=>{
 const timed={duration:500,end:500};
 for(const [type,extra] of [['common',{}],['urgent',{type:'urgent',late:2,...timed}],['recurring',{type:'recurring',start:0,cycle:1,renew:true,...timed}],['special',{special:true,partial:false,bonus:0}]]){
  const offer={id:9,product:'plank',quantity:20,reward:100,end:9999};
  const c=withContracts('timber',[contract(1,'plank',{delivered:7,...extra}),contract(2,'crate',{delivered:3})],{rep:30,offer,last:'plank'});
  const cash=c.getCash(),loss=contractTypes[type].cancelReputation,back=type==='special'?7:0;
  assert(loss>0&&loss<=2);assert.equal(orderOf(c,'timber').contracts[0].cancelLoss,loss);
  assert.deepEqual(c.cancelContract('timber',1),{ok:true,lost:loss,returned:back},type);
  assert.equal(c.cancelContract('timber',1).ok,false,'cancela uma vez só');
  assert.equal(c.cancelContract('timber').ok,false);
  const o=orderOf(c,'timber');
  assert.deepEqual([c.getCash(),o.rep,o.completed,o.offer.serial,delivered(c,'timber'),c.inv.plank],[cash,30-loss,0,9,{2:3},back],type);
  reload(c);
 }
 assert.equal(withContracts('timber',[contract(1,'plank')]).cancelContract('timber',1).lost,0,'reputação não fica negativa');
});

test('cancelar com carga na doca: a carga é paga antes e pode concluir',()=>{
 const dock=n=>s=>{holder(s,'nexus').transit=[{dock:1,contract:1},{dock:2,contract:2}].slice(0,n);};
 let c=withContracts('nexus',[contract(1,'plastic',{delivered:10}),contract(2,'plastic')],{rep:10},dock(2));
 assert(c.cancelContract('nexus',1).ok);assert.equal(c.getCash(),10);
 c=reload(c);c.tick();assert.equal(c.getCash(),20);assert.deepEqual(delivered(c,'nexus'),{2:1});
 c=withContracts('nexus',[contract(1,'plastic',{delivered:19})],{rep:10},dock(1));
 assert.equal(c.cancelContract('nexus',1).ok,false);
 assert.equal(c.getCash(),30);assert.equal(orderOf(c,'nexus').completed,1);assert(orderOf(c,'nexus').rep>10);
});

test('recorrente entre ciclos encerra sem perda; renovação age no contrato indicado',()=>{
 const cycle=(id,extra)=>contract(id,'wire',{type:'recurring',duration:100,start:0,end:100,cycle:1,renew:true,...extra});
 const c=withContracts('infin',[cycle(1,{start:50,end:150,cycle:2}),cycle(2)],{rep:80});
 assert(c.setContractRenewal('infin',false,2));
 assert.deepEqual(orderOf(c,'infin').contracts.map(a=>a.renew),[true,false]);
 // O primeiro ainda espera o próximo ciclo: a entrega vai ao segundo.
 c.inv.wire=1;assert(c.deliverToCompany('infin',1,at(c,'infin')).ok);assert.deepEqual(delivered(c,'infin'),{1:0,2:1});
 assert.deepEqual(c.cancelContract('infin',1),{ok:true,lost:0,returned:0});assert.equal(orderOf(c,'infin').rep,80);
});

test('urgente atrasado perde reputação uma vez, sem multa; os aceitos antes da regra não perdem',()=>{
 for(const late of [undefined,2]){
  const timed={type:'urgent',duration:500,...(late?{late}:{})};
  let c=withContracts('atlas',[contract(1,'brick',{...timed,end:3,delivered:5}),contract(2,'brick',{...timed,end:400}),contract(3,'brick')],{rep:40});
  for(let t=0;t<6;t++)c.tick();
  assert.deepEqual([c.getCash(),orderOf(c,'atlas').rep,ids(c,'atlas')],[0,40-(late||0),[2,3]]);
  assert.deepEqual(c.takeContractEvents(),[{key:'atlas',kind:'late',product:'brick',lost:late||0}]);assert.deepEqual(c.takeContractEvents(),[]);
  c=reload(c);c.tick();assert.equal(orderOf(c,'atlas').rep,40-(late||0));
 }
 assert(contractTypes.urgent.cancelReputation>=contractTypes.urgent.lateReputation,'cancelar na última hora não pode compensar');
});

test('contrato do capítulo convive com os outros e com a oferta',()=>{
 const c=load(s=>{Object.assign(holder(s,'timber').company,{contracts:[contract(1,'crate')],serial:3,offer:{id:3,product:'plank',quantity:20,reward:9,end:9999},last:'plank'});});
 assert(c.eterOrderAvailable());assert(c.acceptEterOrder());assert(!c.eterOrderAvailable());assert(!c.acceptEterOrder());
 const o=orderOf(c,'timber');assert.deepEqual([ids(c,'timber'),o.offer.serial],[[1,4],3]);
 assert(!o.contracts[1].partial);reload(c);
 assert(c.cancelContract('timber',4).ok);assert(c.eterOrderAvailable(),'cancelar não bloqueia o capítulo');
});

test('save da 0.3.97: contrato, oferta e docas convertidos sem perda',()=>{
 const active={product:'plastic',quantity:40,reward:400,partial:true,bonus:40,type:'recurring',duration:90,start:0,end:90,cycle:3,renew:true,delivered:12};
 const old=change=>load(s=>{
  const n=holder(s,'nexus'),t=holder(s,'timber');
  delete n.company.contracts;delete t.company.contracts;
  Object.assign(n.company,{last:'plastic',serial:6,completed:5,offer:null,active});n.transit=[1,3];
  Object.assign(t.company,{last:'plank',serial:2,active:null,offer:{product:'plank',quantity:20,reward:77,end:500}});change?.(s);
 });
 const c=old(),s=c.exportState();
 assert.deepEqual(holder(s,'nexus').company.contracts,[{id:6,...active}]);assert(!('active' in holder(s,'nexus').company));
 assert.deepEqual(holder(s,'nexus').transit,[{dock:1,contract:6},{dock:3,contract:6}]);
 assert(c.acceptLumberOrder(2));c.tick();assert.equal(delivered(c,'nexus')[6],14);assert.equal(c.getCash(),20);reload(c);
 for(const bad of [s=>{holder(s,'nexus').transit=[1,1];},s=>{holder(s,'nexus').transit=[4];},s=>{holder(s,'nexus').company.active=null;}])assert.throws(()=>old(bad),/inválid/i);
});

test('saves com contratos inválidos são recusados',()=>{
 const good=[contract(1,'plastic'),contract(2,'plastic')];withContracts('nexus',good);
 for(const bad of [[contract(1,'plastic'),contract(1,'rubber')],[contract(10,'plastic')],[contract(-1,'plastic')],[contract(1,'plank')],[contract(1,'plastic',{delivered:20})],
  [contract(1,'plastic',{special:1})],[contract(1,'plastic',{type:'urgent',duration:5,end:5,late:-1})],[null],null,{}])assert.throws(()=>withContracts('nexus',bad),undefined,JSON.stringify(bad));
 for(const transit of [[{dock:1,contract:3}],[{dock:1,contract:1},{dock:1,contract:2}],[null],[{dock:0,contract:1}]])
  assert.throws(()=>withContracts('nexus',good,{},s=>{holder(s,'nexus').transit=transit;}),undefined,JSON.stringify(transit));
 assert.throws(()=>withContracts('nexus',[contract(1,'plastic',{delivered:19})],{},s=>{holder(s,'nexus').transit=[1,2].map(dock=>({dock,contract:1}));}));
 for(const company of [{active:null},{priority:'x'},{mix:1},{offer:{id:1,product:'plastic',quantity:20,reward:5,end:null},last:'plastic'}])assert.throws(()=>withContracts('nexus',good,company),undefined,JSON.stringify(company));
});
