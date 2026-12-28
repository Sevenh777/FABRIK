// Manutenção simplificada, saldo negativo, troca de modo e migração (LAB 0.3.130).
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {upkeepRules} from '../upkeep-001.js';
import {lifeTicks} from '../wear-rules-001.js';
import {fullKits,kitFor} from '../maintenance-rules-001.js';

const make=(state,extra={})=>createFabrik3DCore({size:64,empty:true,decorativeCompanies:false,state,...extra});
const copy=x=>structuredClone(x),ticks=(c,n)=>{while(n--)c.tick();};
const put=(c,type,from=0)=>{
 c.kit[type]=(c.kit[type]||0)+1;
 for(let i=from;i<c.grid.length;i++){const p=c.coords(i);if(!c.grid[i]&&c.build(type,p.x,p.z,0).ok)return i;}
 assert.fail('sem lugar para '+type);
};
// Fornalha sempre abastecida e com a saída livre.
function furnace(c){const i=put(c,'furnace'),p=c.coords(i);c.setRecipe(p.x,p.z,'plate');return i;}
function run(c,i,n){for(let k=0;k<n;k++){const m=c.grid[i];m.buf.iron=10;m.buf.coal=10;m.out={};c.tick();}}
// Save da 0.3.129: sem o registro do modo.
const legacy=(change=()=>{})=>{const c=make(undefined,{upkeep:'advanced'});change(c);const s=copy(c.exportState());delete s.upkeep;return s;};

test('o custo segue o trabalho feito, sai uma vez por minuto e não cobra máquina parada',()=>{
 const c=make(),i=furnace(c),expected=n=>n/lifeTicks('furnace')*fullKits.furnace*c.buyPrice(kitFor('furnace'));
 assert.equal(c.upkeepMode(),'simple');assert.equal(Math.round(c.upkeepHourly('furnace')),3);
 run(c,i,9000);
 const s=c.exportState(),paid=-s.cash+s.upkeep.due;assert(Math.abs(paid-expected(9000))<.05,'pagou '+paid);
 assert(Number.isInteger(s.cash));assert.equal(c.grid[i].wear,undefined);assert.equal(c.conditionAt(...Object.values(c.coords(i))),null);assert.deepEqual(c.machineConditions(),[]);
 c.grid[i].buf={};c.grid[i].heat=0;c.grid[i].t=0;ticks(c,3);const idle=copy(c.exportState());ticks(c,3000);
 const after=c.exportState();assert(Math.abs((idle.upkeep.due-idle.cash)-(after.upkeep.due-after.cash))<1e-6,'parada não custa');
 // Entre duas cobranças o saldo não muda.
 const d=make(),j=furnace(d);d.exportState();run(d,j,upkeepRules.billTicks-1);assert.equal(d.getCash(),0);
});

test('a dívida não para a fábrica, impede compras e é paga pelas vendas, também com o save recarregado',()=>{
 let c=createFabrik3DCore({size:192,empty:true,roadPlanner:createVillageRoads,progression:false});
 const s=copy(c.exportState());s.cash=-40;s.inv.plate=60;c=createFabrik3DCore({size:192,empty:true,roadPlanner:createVillageRoads,progression:false,state:s});
 assert.equal(c.getCash(),-40);assert.equal(c.buyFromCompany('ferrum','furnace',1,c.companyCounter('ferrum')).reason,'Saldo insuficiente');
 assert.equal(c.unlockRegion(3).ok,false);
 const free=[...Array(c.grid.length).keys()].find(i=>c.regionAt(i).id===4&&c.plan('furnace',...Object.values(c.coords(i)),0).reason?.includes('Compre'));assert(free>=0);
 const i=(()=>{c.kit.furnace=1;const p=c.coords(free);assert(c.build('furnace',p.x,p.z,0).ok);c.setRecipe(p.x,p.z,'plate');return free;})();
 const made=c.counters().produced.plate||0;run(c,i,400);assert(c.counters().produced.plate>made,'produz endividada');
 c.exportState();const debt=c.getCash();assert(debt<=-40);
 assert(c.sellToCompany('ferrum','plate',30,c.companyCounter('ferrum')).ok);ticks(c,2);assert(c.getCash()>debt);assert(c.getCash()>0,'a venda cobriu a dívida');
 for(const bad of [1.5,'1',null]){const q=copy(s);q.cash=bad;assert.throws(()=>createFabrik3DCore({size:192,empty:true,state:q,roadPlanner:createVillageRoads}));}
});

test('avançado: desgasta e não cobra do saldo; nunca há dupla cobrança',()=>{
 const c=make(undefined,{upkeep:'advanced'}),i=furnace(c);run(c,i,9000);
 assert.equal(c.getCash(),0);assert.equal(c.exportState().upkeep.due,0);assert(c.grid[i].wear.h<1);
});

test('migração: sem kits passa ao simplificado; com kits ou estações, pergunta e nada muda até a resposta',()=>{
 const worn=s=>{const i=s.grid.findIndex(m=>m?.type==='furnace');s.grid[i].wear={h:0};return s;};
 let c=make(worn(legacy(c=>furnace(c))));const i=c.grid.findIndex(m=>m?.type==='furnace');
 assert.deepEqual([c.upkeepMode(),c.upkeepAsk(),c.upkeepStatus().offer],['simple',false,null]);
 run(c,i,20);assert.equal(c.grid[i].status,'Operando','integridade 0 não para no simplificado');assert.equal(c.getCash(),0);
 for(const change of [c=>{c.inv.mechanicalKit=5;},c=>{c.kit.maintenance2=1;},c=>{put(c,'maintenance1');}]){
  const s=legacy(change);c=make(s);assert.deepEqual([c.upkeepMode(),c.upkeepAsk()],['advanced',true]);
  const {upkeep,...rest}=c.exportState();assert.deepEqual(rest,s);assert.deepEqual([upkeep.mode,upkeep.due,upkeep.ask,Object.values(upkeep.trade)],['advanced',0,true,[s.inv.mechanicalKit||1]]);
  assert.equal(make(copy(c.exportState())).upkeepAsk(),true,'pergunta de novo se não houve resposta');
  assert(c.setUpkeep('advanced').ok);assert.equal(c.upkeepAsk(),false);assert.equal(c.getCash(),0);
 }
});

test('troca única: kits e estações, onde estiverem, pelo preço de compra, sem duplicar',()=>{
 const s=legacy(c=>{
  const st=put(c,'maintenance1');c.grid[st].stock={mechanicalKit:4};const d=put(c,'storage');c.grid[d].stock={electricalKit:3,iron:7};
  c.inv.mechanicalKit=6;c.inv.advancedKit=2;c.kit.maintenance3=1;
  const i=furnace(c);c.grid[i].wear={h:.2};assert(c.maintenance.order([i],{mode:'manual'}).ok);
 });
 let c=make(s);const price=k=>c.buyPrice(k),{offer}=c.upkeepStatus();
 assert.deepEqual(offer.goods,{mechanicalKit:10,electricalKit:3,advancedKit:2,maintenance1:1,maintenance3:1});
 const total=10*price('mechanicalKit')+3*price('electricalKit')+2*price('advancedKit')+price('maintenance1')+price('maintenance3');assert.equal(offer.total,total);
 const r=c.setUpkeep('simple');assert.equal(r.total,total);assert.equal(c.getCash(),total);
 const left=c.exportState();assert(['mechanicalKit','electricalKit','advancedKit'].every(k=>!left.inv[k]));assert(!left.grid.some(m=>m?.type?.startsWith('maintenance')));
 assert(['maintenance1','maintenance2','maintenance3'].every(k=>!left.kit[k]));assert.equal(left.inv.iron+left.grid.find(m=>m?.type==='storage').stock.iron,7);assert(!left.grid.some(m=>m?.service));
 // Segunda vez, também depois de recarregar: nada é convertido.
 c=make(copy(c.exportState()));c.inv.mechanicalKit=50;assert(c.setUpkeep('advanced').ok);assert.equal(c.upkeepStatus().offer,null);
 assert.equal(c.setUpkeep('simple').total,0);assert.equal(c.inv.mechanicalKit,50);assert.equal(c.getCash(),total);
});

test('fabricar para trocar não rende: só vale o que a partida antiga já tinha',()=>{
 let c=make(legacy(c=>{c.inv.mechanicalKit=5;put(c,'maintenance1');}));assert(c.setUpkeep('advanced').ok);
 c.inv.mechanicalKit+=500;c.kit.maintenance1+=2;c.kit.maintenance2=1;c=make(copy(c.exportState()));
 assert.deepEqual(c.upkeepStatus().offer.goods,{mechanicalKit:5,maintenance1:1});const {total}=c.setUpkeep('simple');
 assert.equal(total,5*c.buyPrice('mechanicalKit')+c.buyPrice('maintenance1'));assert.equal(c.getCash(),total);
 assert.equal(c.inv.mechanicalKit,500);assert.equal(c.kit.maintenance1+c.grid.filter(m=>m?.type==='maintenance1').length,2);assert.equal(c.kit.maintenance2,1);
 // Gastos antes da troca não são pagos.
 c=make(legacy(c=>{c.inv.mechanicalKit=5;}));c.inv.mechanicalKit=2;assert.deepEqual(c.upkeepStatus().offer.goods,{mechanicalKit:2});
 // Partida nova: nada a trocar, tudo fica guardado.
 c=make();c.setUpkeep('advanced');c.inv.mechanicalKit=500;c.kit.maintenance1=3;assert.equal(c.upkeepStatus().offer,null);
 assert.equal(c.setUpkeep('simple').total,0);assert.deepEqual([c.getCash(),c.inv.mechanicalKit,c.kit.maintenance1],[0,500,3]);
});

test('alternar os modos não conserta: cada máquina retoma o desgaste que tinha',()=>{
 let c=make(undefined,{upkeep:'advanced'});const i=furnace(c);c.grid[i].wear={h:.05,trend:{at:0,h:.9}};
 c.setUpkeep('simple');run(c,i,500);c=make(copy(c.exportState()));run(c,i,500);assert.equal(c.grid[i].wear.h,.05);
 c.setUpkeep('advanced');assert.equal(c.conditionAt(...Object.values(c.coords(i))).integrity,.05);assert.equal(c.grid[i].wear.trend,undefined);
 // Recolhida no simplificado e reinstalada, continua gasta.
 c.setUpkeep('simple');const p=c.coords(i);assert(c.removeAt(p.x,p.z).ok);assert(c.build('furnace',p.x,p.z,0).ok);c.setUpkeep('advanced');assert.equal(c.grid[i].wear.h,.05);
 // A máquina que só trabalhou no simplificado começa nova.
 const j=(()=>{const k=make();const n=furnace(k);run(k,n,500);k.setUpkeep('advanced');return k.conditionAt(...Object.values(k.coords(n))).integrity;})();assert.equal(j,1);
});

test('estações guardadas não gastam energia nem atendem; ordens são recusadas no simplificado',()=>{
 const c=make(undefined,{upkeep:'advanced'});c.setUpkeep('simple');const i=put(c,'maintenance1');ticks(c,3);
 assert.equal(c.grid[i].status,'Sem uso neste modo');assert.equal(c.getPowerStatus().demand,0);assert.equal(c.maintenance.order([i],{mode:'manual'}).ok,false);
});

test('Modo Teste não cobra nem troca; registros inválidos são recusados',()=>{
 const base=copy(make().exportState()),c=make(base,{sandbox:true}),i=furnace(c),cash=c.getCash();run(c,i,3000);assert.equal(c.getCash(),cash);
 c.inv.mechanicalKit=5;assert.equal(c.upkeepStatus().offer,null);c.setUpkeep('advanced');assert.equal(c.setUpkeep('simple').total,0);assert.equal(c.getCash(),cash);
 for(const upkeep of [null,[],{mode:'x',due:0},{mode:'simple'},{mode:'simple',due:-1},{mode:'simple',due:0,trade:{iron:1}},{mode:'simple',due:0,trade:{mechanicalKit:0}},{mode:'simple',due:0,ask:1}])assert.throws(()=>make({...copy(base),upkeep}));
 assert.equal(c.setUpkeep('outro').ok,false);
});

test('migração com cada estrutura do jogo: o save anterior abre, com e sem kits, e a troca funciona',()=>{
 const base=make();for(const k in base.inv)base.inv[k]=60;for(const k of base.TYPES)base.kit[k]=2;const start=copy(base.exportState());let tested=0;
 for(const type of base.TYPES){
  const c=make(copy(start));let ok=false;
  for(let i=0;i<c.grid.length&&!ok;i++){if(!c.unlocked(i))continue;const p=c.coords(i);ok=c.build(type,p.x,p.z,0).ok;}
  if(!ok)continue;tested++;
  for(const kits of [true,false]){
   const s=copy(c.exportState());delete s.upkeep;
   if(!kits){for(const k in s.inv)if(/kit/i.test(k))s.inv[k]=0;for(const k in s.kit)if(/^maintenance/.test(k))s.kit[k]=0;}
   let d;assert.doesNotThrow(()=>{d=make(s);d.upkeepStatus();d.setUpkeep('simple');d.setUpkeep('advanced');d.tick();make(copy(d.exportState()));},type+(kits?' com kits':' sem kits'));
  }
 }
 assert(tested>40,String(tested));
});
