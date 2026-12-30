// Encomendas da história: catálogo, sorteio sem ordem fixa, intervalo, discrição, pagamento e saves.
// SPOILER: não cita textos, mas os nomes dos campos vêm de special-contracts-001.js.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {companyCatalogs} from '../company-catalogs-001.js';
import {contractNotes,contractNote} from '../contract-notes-001.js';
import {specialContracts} from '../special-contracts-001.js';
import {contractRules,contractTypes,projectRules,storyRules} from '../economy-001.js';

const stories=specialContracts.filter(d=>d.story&&!d.retired),retired=specialContracts.filter(d=>d.retired);
const gated=stories.filter(d=>d.requires?.told),open=stories.filter(d=>!d.requires?.told);
const keys=['timber','ferrum','vertice','infin','nexus','atlas'],ids={ferrum:2,vertice:8,nexus:7,infin:5,atlas:0};
const suffix=key=>key==='timber'?'Lumber':key[0].toUpperCase()+key.slice(1);
function seeded(fn,seed=27){
 const random=Math.random;
 try{Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);return fn();}finally{Math.random=random;}
}
const make=(state,seed)=>seeded(()=>createFabrik3DCore({progression:false,size:192,empty:true,state,roadPlanner:createVillageRoads}),seed);
const world=seed=>{const s=make(undefined,seed).exportState();s.regions=s.regions.map(()=>true);return s;};
const holder=(s,key)=>key==='timber'?s.grid.find(m=>m?.type==='lumberyard'):(s.publicRoads??s.villageRoads).sites.find(p=>p.id===ids[key]);
const orderOf=(c,key)=>c[(key==='timber'?'lumber':key)+'Order']();
const start=world(27);
// Estado em que todas as empresas estão prestes a oferecer. done: histórias concluídas; made: já fabricados.
function ready({done=[],made=[],base=start,projects=[],change}={}){
 const s=structuredClone(base);s.projects=projects;s.produced=Object.fromEntries(made.map(k=>[k,100]));
 for(const key of keys)Object.assign(holder(s,key).company,{offer:null,last:null,next:0,completed:key==='timber'?storyRules.minCompleted:0,
  done:done.filter(id=>stories.find(d=>d.id===id).company===key)});
 change?.(s);return s;
}
const offered=c=>keys.map(key=>holder(c,key).company.offer).filter(o=>stories.some(d=>d.id===o?.order));
// Encomenda da história que o estado oferece, entre alguns sorteios; null se nenhuma.
function told(state,tries=10){
 for(let i=1;i<=tries;i++){const c=make(structuredClone(state),i*7919),found=offered(c);assert(found.length<=1,'uma de cada vez');if(found.length)return {c,o:found[0],d:stories.find(d=>d.id===found[0].order)};}
 return null;
}
// As de conclusão, de outras empresas, ficam em espera.
const hold=key=>s=>{for(const d of gated)(holder(s,d.company).company.wait??={})[d.id]=1e9;};
const everything=[...new Set(stories.map(d=>d.product))];

test('catálogo: assuntos cobertos por empresas diferentes, cada texto completo e na medida',()=>{
 for(let n=1;n<=7;n++){
  const about=stories.filter(d=>d.tells.includes(n));
  assert(about.length>=2&&new Set(about.map(d=>d.company)).size>=2,'assunto '+n);
 }
 for(const key of keys)assert(stories.filter(d=>d.company===key).length>=2,key);
 for(const d of stories){
  assert(d.tells.length&&!d.repeat&&!d.clue&&!d.requires?.contracts,d.id);
  assert(d.description.length>=120&&d.description.length<=280,d.id+' '+d.description.length);
  // Sem rótulo, sem número de lote (muda na retomada) e sem remeter a outra encomenda.
  assert(!/projeto éter|contrato|encomenda especial|\d/i.test(d.description),d.id);
  assert.equal((d.description.match(/[ÉE]ter\b/g)??[]).length<=1,true,d.id);
 }
 assert.equal(new Set(stories.map(d=>d.description)).size,stories.length);
 assert(stories.filter(d=>/[ÉE]ter\b/.test(d.description)).length<=2,'nome raro');
 // Só a conclusão tem requisito, e ela alcança-se sem aço nem petróleo.
 assert(gated.length&&gated.every(d=>d.tells.includes(6)));
 const easy=open.filter(d=>['plank','woodbeam','crate','plate','coil','terminal','wire','brick','quicklime'].includes(d.product));
 for(const {requires:{told}} of gated)for(const [k,n] of Object.entries(told)){
  assert(n>=3);assert(easy.filter(d=>k==='any'||d.tells.includes(+k)).length>=n,k);
 }
});

test('pagamento: muito acima do comum, a INFIN no topo, e total limitado',()=>{
 const {I}=make(structuredClone(start)),common=d=>I[d.product][2]*d.quantity*contractRules.rewardMultiplier,pay=d=>common(d)*(1+d.rewardBonus);
 for(const d of stories)assert(1+d.rewardBonus>=6&&pay(d)>=5000&&pay(d)<=70000,d.id+' '+pay(d));
 const top=key=>Math.max(...stories.filter(d=>d.company===key).map(pay)),mean=key=>{const l=stories.filter(d=>d.company===key);return l.reduce((n,d)=>n+1+d.rewardBonus,0)/l.length;};
 for(const key of keys)if(key!=='infin')assert(top('infin')>top(key)&&mean('infin')>mean(key),key);
 for(const d of stories)if(d.company!=='infin')for(const q of stories)if(q.company==='infin'&&q.product===d.product)assert(q.rewardBonus>d.rewardBonus,d.product);
 const total=stories.reduce((n,d)=>n+pay(d),0);assert(total<700000,'total '+total);
 for(const d of specialContracts)if(!d.story)assert(d.rewardBonus<1);
});

test('sem ordem fixa: a primeira muda com o mapa e com o que o jogador produz',()=>{
 const wood=['plank','crate','woodbeam'],metal=['plate','bar'],copper=['wire','terminal','coil'],works=['brick','quicklime'];
 const first=[],maps=new Map([3,27,51,88,120,301].map(seed=>[seed,seed===27?start:world(seed)]));
 for(const seed of maps.keys())for(const made of [wood,metal,copper,works,[...wood,...metal,...copper,...works]]){
  const found=told(ready({base:maps.get(seed),made}));assert(found,'mapa '+seed);first.push(found.d);
 }
 const share=key=>first.filter(d=>d.company===key).length/first.length;
 assert(new Set(first.map(d=>d.company)).size>=4,'empresas: '+[...new Set(first.map(d=>d.company))]);
 assert(keys.every(key=>share(key)<=.6),keys.map(k=>k+' '+share(k)).join());
 assert(new Set(first.map(d=>d.id)).size>=6);assert(first.every(d=>!gated.includes(d)));
 // Do mesmo mapa, produções diferentes abrem por empresas diferentes.
 assert([0,1,2,3,4,5].every(m=>new Set(first.slice(m*5,m*5+5).map(d=>d.company)).size>=2));
 // Só entram empresas alcançadas, e a partir da segunda: a primeira região não decide sozinha.
 const reach=(...regions)=>told(ready({made:everything,change:s=>{s.regions=s.regions.map((_,i)=>i===4||regions.includes(i));}}));
 assert.equal(reach(3),null);assert(['timber','ferrum'].includes(reach(3,2).d.company));assert(['nexus','atlas'].includes(reach(7,0).d.company));
 const pair=[...maps.values()].map(base=>told(ready({base,made:['plank','plate'],change:s=>{s.regions=s.regions.map((_,i)=>[4,3,2].includes(i));}})).d.company);
 assert.equal(new Set(pair).size,2,'com TIMBER e FERRUM, ora uma, ora outra');
});

test('qualquer ordem: várias partidas do começo ao fim, com a conclusão só depois das pistas',()=>{
 const orders=[],maps=[start,world(51),world(301)];
 for(const [n,made] of [['plank','crate','woodbeam'],['steel','bar','sheet'],['wire','coil','circuitBoard']].entries()){
  const done=[];
  while(done.length<stories.length){
   // Só o que a partida fabrica, até acabar; depois, o resto.
   const left=open.some(d=>made.includes(d.product)&&!done.includes(d.id));
   const found=told(ready({done,made:left?made:everything,projects:Object.keys(projectRules),base:maps[n]}),40);
   assert(found,'parou em '+done.length);const {d}=found;assert(!done.includes(d.id));
   const before=done.map(id=>stories.find(q=>q.id===id));
   for(const [k,need] of Object.entries(d.requires?.told??{}))assert(before.filter(q=>k==='any'||q.tells.includes(+k)).length>=need,'cedo: '+k);
   done.push(d.id);
  }
  orders[n]=done.join();
 }
 assert.equal(new Set(orders).size,3,'as partidas seguem caminhos diferentes');
 assert.equal(told(ready({done:stories.map(d=>d.id),made:everything}),6),null,'nenhuma se repete');
});

test('raras: só depois das primeiras encomendas, uma de cada vez e com intervalo',()=>{
 assert.equal(told(ready({made:everything,change:s=>{holder(s,'timber').company.completed=storyRules.minCompleted-1;}})),null);
 const {c,o,d}=told(ready({made:everything})),s=c.exportState();
 assert.equal(holder(s,d.company).company.storyAt,s.clock);
 // Recusada, abre espaço para outra, mas não antes do intervalo; e a mesma espera mais.
 assert(c['refuse'+suffix(d.company)+'Order'](o.id));
 const later=clock=>{const q=structuredClone(c.exportState());q.clock=clock;for(const key of keys)Object.assign(holder(q,key).company,{offer:null,next:0});return told(q);};
 assert.equal(later(s.clock+storyRules.gapTicks-1),null);
 const next=later(s.clock+storyRules.gapTicks);assert(next);assert.notEqual(next.d.id,d.id);
 for(const bad of [{storyAt:'1'},{storyAt:-1},{part:{x:.5}},{part:null}]){const q=c.exportState();Object.assign(holder(q,'timber').company,bad);assert.throws(()=>make(q),/inválid/i);}
});

test('discretas: mesmos campos e condições de uma comum, sem origem, marca nem tema',()=>{
 for(const key of keys){
  const list=open.filter(d=>d.company===key),others=stories.filter(d=>d.company!==key&&!gated.includes(d)).map(d=>d.id);
  // Sem as outras empresas na disputa: já pediram tudo, e a conclusão espera por esta.
  const found=told(ready({done:others,made:list.map(d=>d.product),projects:Object.keys(projectRules),change:hold(key)}),20);assert.equal(found?.d.company,key);
  const {c,d}=found,view=orderOf(c,key),{common}=contractTypes;
  const plain=structuredClone(c.exportState()),offer=holder(plain,key).company.offer;for(const k of ['special','order','description'])delete offer[k];
  const other=orderOf(make(plain),key);
  assert.deepEqual(Object.keys(view.offer),Object.keys(other.offer));
  assert.deepEqual({...view.offer,description:''},{...other.offer},'a única diferença é o texto');
  assert.deepEqual([view.offer.type,view.offer.partial,view.offer.bonus,view.offer.deadline],['common',true,Math.ceil(view.offer.reward*common.completionBonus),null]);
  assert(other.offer.note,'a comum também tem texto');
  assert(!JSON.stringify(view).includes(d.id)&&!/story|tells|special|"order"|told/.test(JSON.stringify(view)));
  assert(c['accept'+suffix(key)+'Order'](view.offer.serial));c.inv[d.product]=d.quantity;
  assert(c.deliverToCompany(key,d.quantity,c.companyCounter(key),view.offer.serial).completed);
  const [record]=c.contractHistory(key).records;assert.equal(record.description,d.description);
  assert(!/story|tells|special|"order"/.test(JSON.stringify(record)));assert(holder(c.exportState(),key).company.done.includes(d.id));
 }
 // Os textos das comuns servem a todo produto da empresa e não tocam na história.
 for(const key of keys){
  assert(contractNotes[key].length>=4&&contractNotes[key].every(t=>t.length<=60&&!/[ÉE]ter|Tântalos|programador|\d/i.test(t)),key);
  assert.equal(contractNote(key,7),contractNote(key,7));
  assert.equal(new Set(Array.from({length:20},(_,i)=>contractNote(key,i))).size,contractNotes[key].length);
 }
 assert.equal(contractNote('aurora',1),'');
});

test('cancelar no meio e retomar nunca paga a mesma parte duas vezes',()=>{
 const others=d=>open.filter(q=>q.id!==d.id).map(q=>q.id);
 for(const d of open.filter(d=>['plank','steel','wiringKit'].includes(d.product))){
  let s=ready({done:others(d),made:[d.product],change:hold(d.company)}),left=d.quantity,paid=0,rounds=0;const full=[];
  for(;;){
   const found=told(s,20);assert.equal(found?.d.id,d.id);const {c,o}=found;full.push(o);
   assert(o.quantity>=20&&o.quantity%5===0&&o.quantity<=Math.max(20,Math.ceil(left/5)*5));
   assert(c['accept'+suffix(d.company)+'Order'](o.id));c.inv[d.product]=o.quantity;const cash=c.getCash();
   const last=o.quantity===20&&rounds>2,n=last?o.quantity:o.quantity-5;
   assert(c.deliverToCompany(d.company,n,c.companyCounter(d.company),o.id).ok);paid+=c.getCash()-cash;left=Math.max(0,left-n);
   if(last){assert.equal(holder(c.exportState(),d.company).company.part,undefined);break;}
   assert(c.cancelContract(d.company,o.id).ok);s=c.exportState();assert.equal(holder(s,d.company).company.part[d.id]>0,true);
   assert.deepEqual(make(structuredClone(s)).exportState().grid.length,s.grid.length);
   s.clock+=storyRules.retryTicks+storyRules.gapTicks;s.inv[d.product]=0;for(const key of keys)Object.assign(holder(s,key).company,{offer:null,next:0});
   assert(++rounds<6);
  }
  // O que passa do prometido é só o preço comum das unidades a mais.
  const [first]=full,extra=full.reduce((n,o)=>n+o.quantity,0);
  assert(paid<=first.reward+first.bonus+extra*make(structuredClone(start)).I[d.product][2]*contractRules.rewardMultiplier*1.3,d.id+' '+paid+' de '+first.reward);
 }
});

test('saves: as encomendas da sequência antiga abrem, pagam o prometido e não voltam ao sorteio',()=>{
 assert.deepEqual(retired.map(d=>[d.id,d.company,d.product,d.quantity,d.rewardBonus]),[['timber-alojamentos','timber','plank',60,.25],['vertice-comando','vertice','coil',40,.25],
  ['nexus-repeticao','nexus','plastic',60,.25],['infin-ligacao','infin','wire',80,.25],['atlas-passagem','atlas','brick',100,.25]]);
 for(const d of retired){
  // Como a 0.3.142 gravava: lote integral, com ou sem o texto.
  const term={id:9,product:d.product,quantity:d.quantity,reward:777,special:true,order:d.id};
  for(const accepted of [false,true]){
   const s=structuredClone(start),co=holder(s,d.company).company;delete holder(s,'ferrum').company;
   Object.assign(co,{serial:9,last:d.product,next:1e6,offer:accepted?null:{...term,description:d.description,end:s.clock+500},contracts:accepted?[{...term,delivered:0}]:[],completed:4,wait:{'atlas-passagem':50}});
   const c=make(s);if(!accepted)assert(c['accept'+suffix(d.company)+'Order'](9));
   assert.equal(orderOf(c,d.company).contracts[0].description,d.description);
   c.inv[d.product]=d.quantity;const cash=c.getCash();assert(c.deliverToCompany(d.company,d.quantity,c.companyCounter(d.company),9).completed);
   assert.equal(c.getCash()-cash,777);assert.equal(c.contractHistory(d.company).records[0].description,d.description);
   assert(holder(c.exportState(),d.company).company.done.includes(d.id));make(c.exportState());
  }
 }
 // Recusada, some de vez, sem ficar à espera.
 const s=structuredClone(start),d=retired[0];Object.assign(holder(s,'timber').company,{serial:9,last:d.product,next:1e6,offer:{id:9,product:d.product,quantity:60,reward:9,special:true,order:d.id,end:s.clock+500}});
 const c=make(s);assert(c.refuseLumberOrder(9));assert.equal(holder(c.exportState(),'timber').company.wait,undefined);
 // Concluir a sequência antiga não conta como pista da nova.
 const all=ready({done:open.slice(0,2).map(d=>d.id),made:everything,change:s=>{for(const d of retired)(holder(s,d.company).company.done??=[]).push(d.id);}});
 assert(!gated.includes(told(all).d));
});
