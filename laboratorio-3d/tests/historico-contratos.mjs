// Histórico comercial: desfechos, ciclos, filtros, páginas, limite, pistas e saves.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {contractHistoryRules} from '../economy-001.js';
import {contractNote} from '../contract-notes-001.js';

const clue=[{id:'a',company:'timber',product:'plank',quantity:20,description:'Texto original',clue:'pista-1'}];
function make(state,catalog=clue){
 const random=Math.random;let seed=27;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return createFabrik3DCore({progression:false,size:192,empty:true,state,roadPlanner:createVillageRoads,specialContracts:catalog});
 }finally{Math.random=random;}
}
const start=make().exportState();start.regions=start.regions.map(()=>true);start.kit.belt=100;
const holder=(s,key)=>key==='timber'?s.grid.find(m=>m?.type==='lumberyard'):
 s.villageRoads.sites.find(p=>p.id==={vertice:8,nexus:7,infin:5,atlas:0,ferrum:2}[key]);
const goods={timber:'plank',vertice:'motor',nexus:'plastic',infin:'wire',atlas:'brick',ferrum:'steel'};
const suffix={timber:'Lumber',vertice:'Vertice',nexus:'Nexus',infin:'Infin',atlas:'Atlas',ferrum:'Ferrum'};
const world=(key,company,catalog)=>{
 const s=structuredClone(start);Object.assign(holder(s,key).company,{serial:9,next:1e6,offer:null,...company});return make(s,catalog);
};
const offer=(product,extra)=>({id:9,product,quantity:20,reward:200,partial:true,bonus:20,end:null,...extra});
const taken=(key,extra,company,catalog)=>{
 const o=offer(goods[key],extra),c=world(key,{offer:o,last:o.product,...company},catalog);
 assert(c['accept'+suffix[key]+'Order'](9));c.inv[o.product]=500;return c;
};
const give=(c,key,n)=>{const r=c.deliverToCompany(key,n,c.companyCounter(key),9);assert(r.ok,r.reason);};
const ticks=(c,n)=>{while(n--)c.tick();};
const reload=(c,catalog)=>{const s=structuredClone(c.exportState()),n=make(s,catalog),t=n.exportState();
 // A mensagem de estado da empresa é refeita ao carregar.
 for(const x of [s,t])for(const m of x.grid)if(m?.type==='lumberyard')delete m.status;
 assert.deepEqual(t,s);return n;};
const only=(c,key)=>{const h=c.contractHistory(key);assert.equal(h.total,1);return h.records[0];};

for(const key of Object.keys(goods)){
 test(key+': concluída, cancelada e vencida, uma vez cada, com valores e datas',()=>{
  let c=taken(key);const t=c.getClock(),product=goods[key];
  assert.equal(c.contractHistory(key).total,0,'contrato ativo não está no histórico');
  ticks(c,10);give(c,key,5);c=reload(c);give(c,key,15);ticks(c,3);c=reload(c);
  const base={serial:9,product,quantity:20,reward:200,description:'',note:contractNote(key,9),cycles:null,accepted:t};
  const rep=c.companyReputation(key).rep;assert(rep>0);
  assert.deepEqual(only(c,key),{...base,type:'common',result:'done',delivered:20,paid:220,bonus:20,rep,ended:t+10});
  assert.equal(c.getCash(),220);

  c=taken(key,{},{rep:30});give(c,key,5);const {lost}=c.cancelContract(key,9);
  assert.deepEqual(only(reload(c),key),{...base,type:'common',result:'cancelled',delivered:5,paid:50,bonus:0,rep:-lost,ended:t});

  c=taken(key,{type:'urgent',duration:50,late:2},{rep:30});give(c,key,5);ticks(c,60);
  assert.deepEqual(only(reload(c),key),{...base,type:'urgent',result:'late',delivered:5,paid:50,bonus:0,rep:-2,ended:t+50});
 });
}

test('lote integral cancelado: o que voltou ao inventário não consta como entregue',()=>{
 const c=taken('nexus',{partial:undefined,bonus:undefined}),{connect:{x,z},dir}=c.publicRoads.nexus.ports[0];
 c.build('belt',x,z,dir);c.grid[c.idx(x,z)].item='plastic';ticks(c,4);
 assert.equal(c.nexusOrder().delivered,1);assert.equal(c.cancelContract('nexus',9).returned,1);
 const r=only(c,'nexus');assert.deepEqual([r.delivered,r.paid],[0,0]);
});

test('recorrente: um registro por contrato, com o total dos ciclos e sem crescer o save',()=>{
 const make_=n=>{
  const c=taken('atlas',{type:'recurring',duration:50});
  for(let i=0;i<n;i++){give(c,'atlas',20);assert.equal(c.atlasOrder().contracts[0].cycles,i+1);ticks(c,50);}
  return c;
 };
 const size=n=>{const {contracts,history}=holder(make_(n).exportState(),'atlas').company;return JSON.stringify([contracts,history]).length;};
 assert(size(9)-size(2)<=6,'os ciclos não ocupam espaço');
 let c=make_(3);assert.equal(c.contractHistory('atlas').total,0);assert.equal(c.contractHistory('atlas').earlier,0);
 c=reload(c);give(c,'atlas',7);ticks(c,50); // o quarto ciclo vence
 let r=only(reload(c),'atlas');
 assert.deepEqual([r.result,r.type,r.cycles,r.delivered,r.paid,r.bonus],['late','recurring',3,67,730,60]);
 assert.equal(c.getCash(),730);assert.equal(r.rep,c.companyReputation('atlas').rep);
 // Encerrado entre dois ciclos ou sem renovação: concluído.
 c=make_(1);give(c,'atlas',20);assert(c.setContractRenewal('atlas',false,9));
 r=only(c,'atlas');assert.deepEqual([r.result,r.cycles,r.delivered,r.paid],['done',2,40,440]);
 c=make_(1);assert(c.setContractRenewal('atlas',false,9));give(c,'atlas',20);
 r=only(c,'atlas');assert.deepEqual([r.result,r.cycles,r.delivered,r.paid],['done',2,40,440]);
 assert.equal(c.contractHistory('atlas').earlier,0);
});

const record=(id,extra)=>({id,product:id%2?'plank':'crate',quantity:20,reward:200,partial:true,delivered:20,at:1,end:2,rep:3,result:id%5?'done':'cancelled',...extra});
test('consulta: filtros, páginas do mais novo ao mais antigo e conclusões sem registro',()=>{
 const history=Array.from({length:25},(_,i)=>record(i+1)),c=world('timber',{serial:30,history,completed:23}),seen=[];
 for(let offset=0;;offset+=contractHistoryRules.page){
  const page=c.contractHistory('timber',{offset});if(!page.records.length)break;
  assert(page.records.length<=contractHistoryRules.page);seen.push(...page.records.map(r=>r.serial));
 }
 assert.deepEqual(seen,history.map(r=>r.id).reverse());
 assert.equal(c.contractHistory('timber').earlier,3);
 assert.deepEqual(c.contractHistory('timber',{result:'cancelled',product:'crate'}).records.map(r=>r.serial),[20,10]);
 assert.equal(c.contractHistory('timber',{result:'late'}).total,0);
 assert.equal(c.contractHistory('nexus').total,0);assert.equal(c.contractHistory('nada'),null);
 const copy=c.contractHistory('timber');copy.records[0].paid=1;copy.products.push('x');
 assert.notDeepEqual(c.contractHistory('timber'),copy);
});

test('limite: o registro novo entra, sai o comum mais antigo e a especial fica',()=>{
 const {limit}=contractHistoryRules,id=limit+5;
 const history=Array.from({length:limit+1},(_,i)=>record(i+1,i?{}:{order:'a',description:'Texto original'}));
 const c=world('timber',{serial:id,history,contracts:[{...offer('plank'),end:undefined,id,delivered:19}]});c.inv.plank=1;
 assert(c.deliverToCompany('timber',1,c.coords([...c.publicRoads.timber.lot][0]),id).completed);
 const list=holder(c.exportState(),'timber').company.history;
 assert.equal(list.length,limit+1);assert.deepEqual([list[0].id,list[1].id,list.at(-1).id],[1,3,id]);
 assert(JSON.stringify(list).length<100000,'menos de 100 kB por empresa cheia');
});

test('texto original e pista sobrevivem a mudanças do catálogo, sem marca na interface',()=>{
 const special={partial:undefined,bonus:undefined,special:true,order:'a'};
 for(const description of ['Texto original',undefined]){ // undefined: aceita na 0.3.99
  const c=taken('timber',{...special,description});give(c,'timber',20);
  const n=reload(c,[{...clue[0],description:'Texto novo'}]),r=only(n,'timber');
  assert.equal(r.description,'Texto original');assert.deepEqual(n.contractClues(),['pista-1']);
  assert(!/pista|special|order|"a"/.test(JSON.stringify(n.contractHistory('timber'))));
 }
 // Um lote do capítulo tem os mesmos campos de qualquer encomenda.
 const plain=taken('timber',{...special,order:undefined});give(plain,'timber',20);
 const common=taken('timber');give(common,'timber',20);
 assert.deepEqual(Object.keys(only(plain,'timber')),Object.keys(only(common,'timber')));
 assert.equal(only(plain,'timber').type,'common');
});

test('saves: contrato antigo é registrado sem data; histórico inválido é recusado',()=>{
 const c=world('timber',{contracts:[{id:4,product:'plank',quantity:20,reward:200,delivered:19}],completed:6});c.inv.plank=1;
 assert.equal(c.contractHistory('timber').earlier,6);
 assert(c.deliverToCompany('timber',1,c.coords([...c.publicRoads.timber.lot][0]),4).completed);
 const h=reload(c).contractHistory('timber');assert.deepEqual([h.records[0].accepted,h.records[0].paid,h.earlier],[null,200,6]);
 assert(world('timber',{history:[record(1)]}));
 for(const history of ['x',[null],[record(1),record(1)],[record(99)],[record(1,{result:'?'})],[record(1,{delivered:21})],[record(1,{product:'nada'})],
  [record(1,{end:-1})],[record(1,{at:'x'})],[record(1,{cycles:2})],[record(1,{type:'recurring'})],[record(1,{description:5})],[record(1,{rep:.5})]])
  assert.throws(()=>world('timber',{history}),/inválid/i,JSON.stringify(history));
 assert.throws(()=>world('timber',{history:[record(4)],contracts:[{id:4,product:'plank',quantity:20,reward:200,delivered:1}]}),/inválid/i);
});
