// Geração de ofertas (reputação, tecnologia, capacidade) e encomendas especiais predefinidas.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {companyCatalogs} from '../company-catalogs-001.js';
import {specialContracts} from '../special-contracts-001.js';
import {contractRules,contractTypes,projectRules,reputationLevels,storyRules} from '../economy-001.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return fn();
 }finally{Math.random=random;}
}
const make=(state,catalog,seed)=>seeded(()=>createFabrik3DCore({progression:false,size:192,empty:true,state,roadPlanner:createVillageRoads,...(catalog?{specialContracts:catalog}:{})}),seed);
const start=make().exportState();
start.regions=start.regions.map(()=>true);start.kit.belt=100;
const holder=(s,key)=>key==='timber'?s.grid.find(m=>m?.type==='lumberyard'):
 s.villageRoads.sites.find(p=>p.id==={vertice:8,nexus:7,infin:5,atlas:0}[key]);
const orderOf=(c,key)=>c[(key==='timber'?'lumber':key)+'Order']();
const world=(key,company,catalog,change,seed)=>{
 const s=structuredClone(start);
 Object.assign(holder(s,key).company,{offer:null,last:null,next:0,...company});change?.(s);return make(s,catalog,seed);
};
// Ofertas de um mesmo estado, com sorteios diferentes.
const offers=(key,company,catalog=[],change,n=40)=>Array.from({length:n},(_,i)=>orderOf(world(key,company,catalog,change,i*7919+1),key).offer);
const products=list=>[...new Set(list.map(o=>o.product))].sort();
const special=(id,extra={})=>({id,company:'timber',product:'plank',quantity:40,rewardBonus:.5,description:'Texto '+id,...extra});
const always=(key,catalog,company={},change)=>{ // primeira oferta especial entre vários sorteios
 for(let seed=1;seed<80;seed++){const c=world(key,company,catalog,change,seed*7919);if(orderOf(c,key).offer.description)return c;}
 return null;
};

test('tecnologia: só entra o que dá para fabricar; projeto, máquina própria ou produção liberam',()=>{
 const steel=['bolt','steelsheet'],run=change=>products(Array.from({length:30},(_,i)=>i).flatMap(i=>{
  const c=world('atlas',{rep:25,completed:4,last:'quicklime'},[],change,i*7919+1);return [orderOf(c,'atlas').offer];}));
 assert.deepEqual(run(),['brick']);
 for(const change of [s=>{s.projects=['electrification','metallurgy'];},s=>{s.kit.blast=1;s.kit.steelworks=1;}])assert(run(change).some(k=>steel.includes(k)));
 assert(run(s=>{s.produced={bolt:1,brick:1,quicklime:1};}).includes('bolt'));
 // Sem nada fabricável no catálogo, a empresa continua oferecendo encomendas.
 assert(offers('nexus',{}).every(o=>companyCatalogs.nexus.buys.includes(o.product)));
});

test('capacidade: o acréscimo de lote por reputação depende das máquinas instaladas',()=>{
 const {minLot,lotStep,lotSteps,lotPerTier}=contractRules,base=minLot+lotStep*(lotSteps-1);
 assert(base+lotPerTier*(reputationLevels.length-1)<=180,'lote máximo cabe na validação do save');
 const max=change=>Math.max(...offers('timber',{rep:100},[],change,80).filter(o=>o.product==='plank').map(o=>o.quantity));
 const saw=s=>{const c=make(s),r=c.regions[3];
  for(let x=r.x+2;x<r.x+50;x++)for(let z=r.z+2;z<r.z+50;z++){c.kit.saw=1;if(c.build('saw',x,z).ok){assert(c.setRecipe(x,z,'plank')!==false);const n=c.exportState();Object.assign(s,n);Object.assign(holder(s,'timber').company,{rep:100,offer:null,last:null,next:0});return;}}
  assert.fail('sem espaço');};
 assert(max()<=base);assert(max(saw)>base);assert(max(saw)<=180);
});

test('catálogo de especiais: identificadores únicos, produtos e valores válidos',()=>{
 assert.equal(new Set(specialContracts.map(d=>d.id)).size,specialContracts.length);
 for(const d of specialContracts){
  const {orders,buys}=companyCatalogs[d.company];assert((orders??buys).includes(d.product),d.id);
  assert(d.quantity>=20&&d.quantity<=180&&d.quantity%5===0&&d.rewardBonus>=0&&d.description,d.id);
  assert((d.requires?.projects??[]).every(p=>projectRules[p]),d.id);assert(!d.clue,d.id);
  const before=d.requires?.contracts??[],other=d.company==='timber'?'atlas':'timber';
  assert(before.every(id=>specialContracts.some(q=>q.id===id&&q.story)),d.id);
  const c=always(d.company,[d],{rep:100,completed:9},s=>{s.projects=Object.keys(projectRules);if(before.length)holder(s,other).company.done=[...before];});
  assert(c,d.id+' aparece');const o=orderOf(c,d.company).offer;
  assert.deepEqual([o.product,o.quantity,o.partial,o.description],[d.product,d.quantity,false,d.description]);
 }
});

test('especial: requisitos, condições configuráveis e mistura com as comuns',()=>{
 const need={reputation:25,completed:2,projects:['fluids'],produced:{crate:50}},list=[special('a',{requires:need})];
 const ok={rep:25,completed:2},world_=s=>{s.projects=['fluids'];s.produced={crate:50};};
 const share=offers('timber',ok,list,world_,200).filter(o=>o.description).length/200;
 assert(Math.abs(share-contractTypes.special.chance)<.12,'frequência '+share);
 for(const [company,change] of [[{...ok,rep:24},world_],[{...ok,completed:1},world_],[ok,s=>{s.produced={crate:50};}],[ok,s=>{s.projects=['fluids'];s.produced={crate:49};}]])
  assert(offers('timber',company,list,change).every(o=>!o.description));
 const plain=always('timber',[special('a')]),o=orderOf(plain,'timber').offer,cost=plain.I.plank[2]*40*contractRules.rewardMultiplier;
 assert.deepEqual([o.partial,o.bonus,o.reward],[false,0,Math.round(Math.ceil(cost)*1.5)]);
 const custom=orderOf(always('timber',[special('b',{partial:true,completionBonus:.2})]),'timber').offer;
 assert.deepEqual([custom.partial,custom.bonus],[true,Math.ceil(custom.reward*.2)]);
});

test('especial concluída não volta; recusada, vencida ou cancelada continua disponível, e a pista também',()=>{
 const list=[special('a',{clue:'pista-1'}),special('r',{product:'crate',repeat:true})],only=[list[0]];
 let c=always('timber',only);const o=orderOf(c,'timber').offer;
 assert(!JSON.stringify(orderOf(c,'timber')).includes('pista'),'a pista não chega à interface');
 assert(c.acceptLumberOrder(o.serial));assert.deepEqual(c.contractClues(),[]);
 assert(c.cancelContract('timber',o.serial).ok);
 {const co=holder(c.exportState(),'timber').company;assert(always('timber',only,{completed:co.completed,rep:co.rep,serial:co.serial}),'cancelada volta ao sorteio');}
 c=always('timber',only);const id=orderOf(c,'timber').offer.serial;assert(c.acceptLumberOrder(id));
 // Enquanto ativa, não é oferecida de novo.
 const active=holder(c.exportState(),'timber').company;
 assert.equal(always('timber',only,{contracts:active.contracts,serial:active.serial}),null);
 c.inv.plank=40;const p=c.coords([...c.publicRoads.timber.lot][0]);
 assert(c.deliverToCompany('timber',40,p,id).completed);
 c.tick();const s=structuredClone(c.exportState());assert.deepEqual(holder(s,'timber').company.done,['a']);
 assert.deepEqual(make(s,only).exportState(),s);assert.deepEqual(make(s,only).contractClues(),['pista-1']);
 assert.equal(always('timber',only,{done:['a']}),null);
 const repeated=always('timber',list,{done:['a','r']});assert.equal(orderOf(repeated,'timber').offer.product,'crate');
});

test('especial comercial não bloqueia a encomenda do capítulo, nem a substitui',()=>{
 const c=always('timber',[special('a')]);assert(c.acceptLumberOrder(orderOf(c,'timber').offer.serial));
 assert(c.eterOrderAvailable());assert(c.acceptEterOrder());assert.equal(orderOf(c,'timber').contracts.length,2);
});

test('saves: recompensa prometida resiste à mudança do catálogo; campos inválidos são recusados',()=>{
 const c=always('timber',[special('a')]),o=orderOf(c,'timber').offer,s=c.exportState();
 for(const catalog of [[special('a',{rewardBonus:3,quantity:100})],[]]){
  const n=make(structuredClone(s),catalog),q=orderOf(n,'timber').offer;assert.deepEqual([q.reward,q.quantity],[o.reward,o.quantity]);
  assert(n.acceptLumberOrder(q.serial));assert.equal(orderOf(n,'timber').contracts[0].reward,o.reward);
 }
 for(const change of [x=>{x.offer.order=1;},x=>{delete x.offer.special;},x=>{x.done='a';},x=>{x.done=['a','a'];},x=>{x.done=[1];}]){
  const bad=structuredClone(s);change(holder(bad,'timber').company);assert.throws(()=>make(bad));
 }
});

test('narrativas: uma de cada vez, na ordem, e discretas na interface',()=>{
 const list=specialContracts.filter(d=>d.story),keys=['timber','vertice','nexus','infin','atlas'];
 assert.deepEqual(list.map(d=>d.company),keys);assert(list.every(d=>!/éter|projeto/i.test(d.description)&&!d.repeat));
 const all=s=>{s.projects=Object.keys(projectRules);};
 for(let n=0;n<=list.length;n++)for(const [i,key] of keys.entries()){
  // Concluídas as n primeiras, só a seguinte pode aparecer.
  const c=always(key,list,i<n?{done:[list[i].id]}:{},s=>{all(s);for(let j=0;j<n;j++)if(j!==i)holder(s,keys[j]).company.done=[list[j].id];});
  assert.equal(!!c,i===n,key+' com '+n+' concluídas');
  if(c)assert(!/story|wait|requires/.test(JSON.stringify(orderOf(c,key))));
 }
});

test('narrativas: recusada, vencida ou cancelada volta depois do intervalo, também com o save recarregado',()=>{
 const list=[special('n',{story:true})],id=c=>orderOf(c,'timber').offer.serial,company=c=>holder(c.exportState(),'timber').company;
 for(const how of ['recusada','vencida','cancelada']){
  let c=always('timber',list);const at=c.exportState().clock;
  if(how==='recusada')assert(c.refuseLumberOrder(id(c)));
  else if(how==='cancelada'){const n=id(c);assert(c.acceptLumberOrder(n));assert(c.cancelContract('timber',n).ok);}
  else{const s=structuredClone(c.exportState());holder(s,'timber').company.offer.end=s.clock+1;c=make(s,list);c.tick();c.tick();}
  const s=structuredClone(c.exportState()),{wait}=company(c);assert(wait.n>=at+storyRules.retryTicks&&wait.n<=at+storyRules.retryTicks+3,how);
  assert.deepEqual(company(make(s,list)),company(c));
  const clocked=(clock,seed)=>{const q=structuredClone(s);q.clock=clock;Object.assign(holder(q,'timber').company,{offer:null,next:0});return seeded(()=>{const n=make(q,list,seed);n.tick();return n;},seed);};
  const seen=clock=>Array.from({length:60},(_,i)=>clocked(clock,i*7919+1)).some(n=>orderOf(n,'timber').offer?.description);
  assert(!seen(wait.n-10),how+': cedo demais');assert(seen(wait.n),how+': voltou');
 }
 const bad=structuredClone(make().exportState());holder(bad,'timber').company.wait={n:-1};assert.throws(()=>make(bad));
});
