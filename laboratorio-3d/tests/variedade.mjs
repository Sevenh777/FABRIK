// Produto novo, marcos e contratos mais tarde (LAB 0.3.128): regra real, sem progression:false.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {varietyRules} from '../economy-001.js';

const make=(state,extra={})=>createFabrik3DCore({size:192,empty:true,state,roadPlanner:createVillageRoads,...extra});
const base=make().exportState(),copy=x=>structuredClone(x);
const world=(fn=()=>{})=>{const s=copy(base);fn(s);return make(s);};
const ticks=(c,n)=>{while(n--)c.tick();};
const sold=(s,auto,manual=[])=>{for(const k of auto)s.tutorialSales.auto[k]=10;for(const k of manual)s.tutorialSales.manual[k]=1;s.variety={paid:auto};};
const five=s=>sold(s,['plate','gear','plank','cuplate'],['wire','brick']);
// Vendas pela Expedição, sem montar a linha.
const ship=(c,k,n)=>{const s=copy(c.exportState());s.market.pending.push({product:k,quantity:n,source:'auto',machine:s.grid.findIndex(m=>m?.type==='shiplarge')});const d=make(s);ticks(d,2);return d;};
const offers=c=>['lumber','vertice','infin','nexus','atlas'].map(k=>c[k+'Order']()).filter(o=>o?.offer);

test('o prêmio sai uma vez, na décima unidade por esteira, e não volta ao recarregar',()=>{
 let c=world(s=>{s.inv.plate=40;s.inv.iron=30;});
 const value=c.I.plate[2];
 assert(c.sellToCompany('ferrum','plate',30,c.companyCounter('ferrum')).ok);ticks(c,2);
 assert.deepEqual(c.takeVarietyEvents(),[],'venda à mão não paga produto novo');
 c=ship(c,'plate',9);assert.deepEqual(c.takeVarietyEvents(),[]);const before=c.getCash();
 c=ship(c,'plate',1);
 const [event]=c.takeVarietyEvents();assert.equal(event.product,'plate');assert.equal(event.reward,value*10);
 assert(c.getCash()-before>=value*10&&c.getCash()-before<value*13);
 assert(c.R[event.next][0].plate>0,'a receita sugerida usa o produto: '+event.next);
 c=make(c.exportState());const again=c.getCash();
 c=ship(c,'plate',15);
 assert.deepEqual(c.takeVarietyEvents(),[]);assert(c.getCash()-again<value*18);
 c=ship(c,'iron',30);
 assert.deepEqual(c.takeVarietyEvents(),[],'recurso natural não paga prêmio');
});

test('contratos: nenhuma oferta antes de 4 produtos por esteira; depois, começam pela TIMBER',()=>{
 for(const fn of [()=>{},s=>sold(s,[],['plate','wire','plank','brick','gear','cuplate']),s=>{sold(s,['plate','gear','plank'],['wire','brick','cuplate']);s.variety.contracts=false;}]){
  const c=world(s=>{fn(s);s.regions=s.regions.map(()=>true);});ticks(c,1500);
  assert.equal(c.varietyStatus().contracts,false);assert.equal(offers(c).length,0);assert.equal(c.lumberOrder().available,false);
  assert.equal(c.firstTimberOrder(),null);assert.equal(c.acceptFirstTimberOrder(),false);
 }
 const c=world(five);assert.equal(c.varietyStatus().contracts,true);assert.equal(c.firstTimberOrder().quantity,10);assert(c.acceptFirstTimberOrder());
 const back=make(c.exportState());assert.equal(back.firstTimberOrder().accepted,true);
});

test('no começo dos contratos: uma empresa por vez e só ofertas comuns',()=>{
 const c=world(s=>{five(s);s.regions=s.regions.map(()=>true);Object.assign(s.produced,{plate:900,gear:900,plank:900,wire:900,brick:900});for(const m of [s.grid.find(m=>m?.type==='lumberyard'),...s.villageRoads.sites])if(m.company)m.company.rep=60;});
 let seen=0;for(let i=0;i<9000;i++){c.tick();const o=offers(c);assert(o.length<=1);if(o.length){seen++;assert.equal(o[0].offer.type,'common');}}
 assert(seen>0);
 const later=world(s=>{five(s);s.regions=s.regions.map(()=>true);s.grid.find(m=>m?.type==='lumberyard').company.completed=varietyRules.regular.completed;Object.assign(s.produced,{plate:900,gear:900,plank:900,wire:900,brick:900});});
 let most=0;for(let i=0;i<3000;i++){later.tick();most=Math.max(most,offers(later).length);}assert(most>1);
});

test('saves anteriores: contratos em curso continuam e o que já foi vendido não paga atrasado',()=>{
 const c=world(s=>{delete s.variety;s.tutorialSales.manual.plate=50;s.inv.plate=20;s.timberIntro={delivered:4};});
 assert.equal(c.varietyStatus().contracts,true);assert.equal(c.firstTimberOrder().delivered,4);
 assert(c.sellToCompany('ferrum','plate',20,c.companyCounter('ferrum')).ok);ticks(c,2);assert.deepEqual(c.takeVarietyEvents(),[]);
 const done=world(s=>{s.grid.find(m=>m?.type==='lumberyard').company.completed=1;});assert.equal(done.varietyStatus().contracts,true);
 assert.throws(()=>world(s=>{s.variety={paid:['plate','plate']};}));assert.throws(()=>world(s=>{s.variety={};}));
});

test('Modo Teste não paga prêmio e todo produto do catálogo é fabricado',()=>{
 const c=make(copy(base),{sandbox:true});assert.deepEqual(c.takeVarietyEvents(),[]);
 const v=world().varietyStatus();assert.equal(v.sold,0);assert(v.total>=30);assert.equal(v.next,'plate');
 console.log('   ',v.total,'produtos; primeira sugestão:',v.next);
});

test('prêmios por 20 e por todos os produtos: 10 unidades de cada, uma única vez, também em saves anteriores',()=>{
 const all=world().varietyStatus().total,list=Object.keys(world().I),kinds=list.filter(k=>world().R[k]&&world().I[k][2]&&!/^(mechanical|electrical|advanced)Kit$/.test(k));
 assert.equal(kinds.length,all);const others=kinds.filter(k=>k!=='plate');
 const at=(n,units=9,extra=()=>{})=>world(s=>{for(const k of others.slice(0,n-1))s.tutorialSales.manual[k]=10;s.tutorialSales.manual.plate=units;s.variety={paid:kinds};s.inv.plate=60;extra(s);});
 const sell=(c,n=1)=>{const cash=c.getCash();assert(c.sellToCompany('ferrum','plate',n,c.companyCounter('ferrum')).ok);ticks(c,2);return [c.takeVarietyEvents(),c.getCash()-cash];};
 let c=at(19,9);assert.deepEqual(sell(c)[0],[],'19 produtos não bastam');
 c=at(20,8);assert.deepEqual(c.varietyStatus().prize,{count:19,needed:20,units:10,reward:10000});
 assert.deepEqual(sell(c)[0],[],'9 unidades não contam');
 let [events,gain]=sell(c);assert.equal(events.length,1);assert.equal(events[0].milestone,20);assert(gain>=10000&&gain<10100,String(gain));
 assert.equal(c.varietyStatus().prize.needed,all);
 c=make(copy(c.exportState()));[events,gain]=sell(c,5);assert.deepEqual(events,[]);assert(gain<100,'recarregar não paga de novo');
 c=at(all,9,s=>{s.variety.prizes=['twenty'];});[events,gain]=sell(c);assert.equal(events[0].milestone,all);assert(gain>=250000&&gain<250100);assert.equal(c.varietyStatus().prize,null);
 c=at(30,500);[events]=sell(c);assert.deepEqual(events.map(e=>e.milestone),[20],'save anterior acima do marco recebe na venda seguinte');
 c=at(30,500,s=>{s.variety.prizes='estragado';});assert.equal(c.varietyStatus().prize.needed,20);
});
