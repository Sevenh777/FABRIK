// Próximo passo, sugestões, carvão e aviso de parada (LAB 0.3.142). O jogador simulado faz só o que o cartão manda.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createNextSteps,nextSteps} from '../next-steps-001.js';
import {createFuelAlert} from '../fuel-alert-001.js';
import {inputRules,varietyRules} from '../economy-001.js';
import {make as raw,factory,world,player,ticks,copy} from './apoio/treinamento.mjs';
import {linePlan,follow} from './apoio/proximo-passo.mjs';

const make=(state,extra={})=>raw(state,{progression:true,upkeep:undefined,...extra});
// Fábrica do fim do tutorial, com a regra real de contratos.
function start(change=()=>{}){
 const f=factory(),state=f.c.exportState();state.tutorialSales.manual.plate=16;state.tutorialSales.auto.plate=Math.max(1,state.tutorialSales.auto.plate||0);change(state);
 const c=make(state),s=world(c,f.guide);return {s,c,p:player(s)};
}
const see=f=>createNextSteps().view(f.c,f.s.L());
test('seguir só o cartão leva do fim do tutorial aos contratos, uma linha por vez',()=>{
 let done=0,r;
 for(let n=0;n<12&&done<3;n++){
  const f=start(),v=see(f);
  assert.equal(v.product,'cuplate');assert.equal(v.at,1);assert.equal(v.of,3);assert.equal(v.reward,f.c.I.cuplate[2]*10);assert.match(v.text,/^(Compre|Junte).*mineradora de cobre/);
  r=follow(f);if(!r)continue; // mapa sem rota para o jogador automático
  assert.deepEqual(r.seen,['cuplate','gear','plank']);assert(f.c.varietyStatus().contracts);done++;
  assert.deepEqual(Object.keys(f.c.counters().sold.auto).filter(k=>f.c.counters().sold.auto[k]>=10).sort(),['cuplate','gear','plank','plate']);
  console.log('   ',r.min.toFixed(1),'min de fábrica ·',r.texts.length,'instruções · R$',f.c.getCash());
 }
 assert.equal(done,3);console.log(r.texts.map(t=>'      '+t).join('\n'));
});
test('só a esteira cumpre o passo; recolher fica no save e contratos abertos encerram',()=>{
 const auto=o=>s=>Object.assign(s.tutorialSales.auto,o);
 let f=start(s=>{for(const k of ['plank','gear','cuplate'])s.tutorialSales.manual[k]=50;});let v=see(f);assert.equal(v.product,'cuplate');assert.equal(v.count,0);assert(!f.c.varietyStatus().contracts);
 assert.equal(see(start(auto({cuplate:10}))).product,'gear');
 f=start(auto({plank:10,cuplate:9}));v=see(f);
 assert.equal(v.product,'cuplate');assert.equal(v.count,9);assert.deepEqual(v.list.map(s=>s.done),[false,false,true]);
 assert.equal(createNextSteps().view(make(f.c.exportState())).product,'cuplate','recarregar não muda o passo');
 const n=createNextSteps();assert.equal(n.save(),undefined);n.dismiss();assert.equal(n.save(),'off');assert(createNextSteps(n.save()).off);n.resume();assert(!n.off);
 for(const bad of [null,7,{},'x'])assert(!createNextSteps(bad).off);
 assert.equal(createNextSteps().view(raw(f.c.exportState())),null);
});
test('prêmio já pago não é prometido de novo; tutorial pulado não deixa o cartão sem saída',()=>{
 assert.equal(see(start(s=>{s.variety={paid:['cuplate'],contracts:false};})).reward,0);
 const f=start(s=>{Object.assign(s.tutorialSales.auto,{cuplate:10,gear:10,plank:10});delete s.tutorialSales.auto.plate;}),v=see(f);
 if(v){assert.equal(v.kind,'guide');assert.match(v.text,/Venda ferro por esteira/);}
 const empty=make(),e=createNextSteps().view(empty,world(empty).L());assert.match(e.text,/mineradora de cobre/);
});
test('Agora tente: começa pelo que o jogador já pode fazer e cresce uma máquina por vez',()=>{
 const {c}=start();assert.equal(c.varietyStatus().next,'cuplate');
 const s=copy(c.exportState()),order=[];for(let n=0;n<14;n++){const k=make(copy(s)).varietyStatus().next;order.push(k);s.tutorialSales.auto[k]=10;s.produced[k]=10;}
 assert(!order.slice(0,14).includes('crushed'),'minério britado vende igual ao ferro');

 // O fio pede a trefiladora: a bobina, que gasta fio, vem depois da chapa, que só pede a montadora.
 assert(order.indexOf('sheet')<order.indexOf('coil'));assert(!order.includes('dieselengine'));
 const gain=k=>c.I[k][2]-Object.entries(c.R[k][0]).reduce((n,[a,q])=>n+c.I[a][2]*q,0)/c.R[k][1];
 for(const k of order)assert(gain(k)>0,k+' rende mais que o insumo');
});
test('carvão: 100 por máquina, 20 dos demais, saves preservados e linha de 15 minutos',()=>{
 const {c}=start();c.inv.coal=400;c.inv.iron=400;const list=[];
 c.grid.forEach((m,i)=>{if(['mine','furnace'].includes(m?.type)){const q=c.coords(i);c.feed(q.x,q.z,'coal',400);assert.equal(m.buf.coal,inputRules.fuel);list.push(m.type);
  if(m.type==='furnace'){c.feed(q.x,q.z,'iron',400);assert.equal(m.buf.iron,inputRules.item);assert.equal(c.bufferLimit({type:'furnace',recipe:'charcoal'},'wood'),inputRules.item,'madeira como insumo');}}});
 assert.deepEqual(list.sort(),['furnace','mine']);assert.equal(c.bufferLimit({type:'blast',recipe:'pig'},'coal'),inputRules.item);
 const d=make(copy(c.exportState()));let cash=d.getCash(),min=0;for(;min<30;min++){ticks(d,150);if(d.getCash()<=cash)break;cash=d.getCash();}
 assert(min>=15,'vendeu por '+min+' min');
 const alert=createFuelAlert();assert.equal(alert.scan(d),2);assert.equal(alert.list.length,2);assert.equal(alert.scan(d),0,'um aviso por parada');
 d.inv.coal=20;for(const i of alert.list){const q=d.coords(i);d.feed(q.x,q.z,'coal',10);}ticks(d,20);assert.equal(alert.scan(d),0);assert.equal(alert.list.length,0);
});
test('aviso de carvão ignora a máquina recém-colocada',()=>{
 const {c,s}=start(),alert=createFuelAlert();c.grid.forEach((m,i)=>{if(m?.type==='furnace'||m?.type==='mine'){const q=c.coords(i);c.inv.coal=20;c.feed(q.x,q.z,'coal',20);}});ticks(c,10);
 alert.scan(c);const before=alert.list.length;c.kit.mine=1;const plan=linePlan(c,'cuplate');if(!plan)return;const m=plan.source;
 assert(c.build('mine',m.x,m.z,m.dir).ok);ticks(c,10);assert.equal(c.grid[c.idx(m.x,m.z)].status,'Sem combustível');
 assert.equal(alert.scan(c),0);assert.equal(alert.list.length,before);
});
test('quem compra: catálogo das empresas do mapa',()=>{
 const {c}=start();assert.deepEqual(c.buyersOf('plank'),['timber']);assert.deepEqual(c.buyersOf('gear'),[]);
 assert.equal(varietyRules.contracts.linesNeeded,nextSteps.length+1,'o ferro do tutorial e uma linha por passo');
});
test('com o cobre já ligado, abrir a linha de ferro continua mostrando o lugar da montadora',()=>{
 let tries=0;
 for(let n=0;n<40&&tries<3;n++){
  const {s,c,p}=start(),plan=linePlan(c,'cuplate');if(!plan)continue;
  Object.assign(c.kit,{mine:1,furnace:1});p.build('mine',plan.source);p.build('furnace',plan.machine);c.setRecipe(plan.machine.x,plan.machine.z,'cuplate');
  Object.assign(c.inv,{wood:200,plate:200,coal:100});assert(c.buildBeltPath(plan.feed,0).ok);if(!c.buildBeltPath(plan.sale,0).ok)continue;
  const l=s.L().plant.gear.line;if(!l)continue;tries++;
  const main=s.L().furnace;assert(c.removeAt(l.x,l.z).ok);
  assert.equal(s.L().furnace,main);assert(!s.L().sale.linked,'a linha de ferro está aberta');const g=s.L().plant.gear.line;assert.deepEqual([g.x,g.z,g.dir,g.belt],[l.x,l.z,l.dir,null]);
 }
 assert.equal(tries,3);
});
