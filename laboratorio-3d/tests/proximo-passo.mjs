// Próximo passo, sugestões, carvão e aviso de parada (LAB 0.3.140). O jogador simulado faz só o que o cartão manda.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createNextSteps,nextSteps} from '../next-steps-001.js';
import {createFuelAlert} from '../fuel-alert-001.js';
import {inputRules,varietyRules} from '../economy-001.js';
import {companyCatalogs} from '../company-catalogs-001.js';
import {make as raw,factory,world,player,ticks,copy} from './apoio/treinamento.mjs';
import {copperPlan,follow} from './apoio/proximo-passo.mjs';

const make=(state,extra={})=>raw(state,{progression:true,upkeep:undefined,...extra});
// Fábrica do fim do tutorial, com a regra real de contratos.
function start(change=()=>{}){
 const f=factory(),state=f.c.exportState();state.tutorialSales.manual.plate=16;state.tutorialSales.auto.plate=Math.max(1,state.tutorialSales.auto.plate||0);change(state);
 const c=make(state),s=world(c,f.guide);return {s,c,p:player(s)};
}
test('seguir só o cartão leva do fim do tutorial aos contratos',()=>{
 let done=0,r;
 for(let n=0;n<12&&done<3;n++){
  const f=start(),v=createNextSteps().view(f.c);
  assert.equal(v.product,'plank');assert.equal(v.at,1);assert.equal(v.of,4);assert.equal(v.reward,30);assert.match(v.text,/^Colete \d+ madeiras$/);
  r=follow(f);if(!r)continue; // mapa sem rota direta para o jogador automático
  assert.deepEqual(r.seen,['plank','crate','cuplate','wire']);assert(f.c.varietyStatus().contracts);done++;
  console.log('   ',r.min.toFixed(1),'min de fábrica ·',r.texts.length,'instruções · R$',f.c.getCash());
 }
 assert.equal(done,3);console.log(r.texts.map(t=>'      '+t).join('\n'));
});
test('fora de ordem conta, recolher fica no save e contratos abertos encerram',()=>{
 const sell=(k,n)=>s=>{s.tutorialSales.manual[k]=n;};
 assert.equal(createNextSteps().view(start(sell('plank',10)).c).product,'crate');
 const {c}=start(s=>{sell('wire',10)(s);sell('plank',9)(s);});let v=createNextSteps().view(c);
 assert.equal(v.product,'plank');assert.equal(v.count,9);assert.deepEqual(v.list.map(s=>s.done),[false,false,false,true]);
 assert.equal(createNextSteps().view(make(c.exportState())).product,'plank','recarregar não muda o passo');
 const n=createNextSteps();assert.equal(n.save(),undefined);n.dismiss();assert.equal(n.save(),'off');assert(createNextSteps(n.save()).off);n.resume();assert(!n.off);
 for(const bad of [null,7,{},'x'])assert(!createNextSteps(bad).off);
 assert.equal(createNextSteps().view(raw(c.exportState())),null);
});
test('segunda linha de outro produto vale; tutorial pulado não deixa o cartão sem saída',()=>{
 const all=(s,auto)=>{for(const k of ['plank','crate','wire'])s.tutorialSales.manual[k]=10;Object.assign(s.tutorialSales.auto,auto);};
 let f=start(s=>all(s,{plate:10,plank:10}));let v=createNextSteps().view(f.c);
 assert.equal(v.product,'cuplate');assert(!/esteira|mineradora/.test(v.text),v.text);
 const r=follow(f);assert(f.c.varietyStatus().contracts,r.texts.at(-1));
 f=start(s=>{all(s,{cuplate:10,plank:10});s.tutorialSales.manual.plate=0;delete s.tutorialSales.auto.plate;});v=createNextSteps().view(f.c);
 if(v){assert.equal(v.kind,'guide');assert.match(v.text,/1 produto diferente/);}
});
test('Agora tente: começa pelo que o jogador já pode fazer e cresce uma máquina por vez',()=>{
 const {c}=start();assert.equal(c.varietyStatus().next,'cuplate');
 const s=copy(c.exportState()),order=[];for(let n=0;n<14;n++){const k=make(copy(s)).varietyStatus().next;order.push(k);s.tutorialSales.auto[k]=10;s.produced[k]=10;}
 assert(!order.slice(0,14).includes('crushed'),'minério britado vende igual ao ferro');
 assert(order.indexOf('coil')<order.indexOf('sheet'));assert(!order.includes('dieselengine'));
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
 alert.scan(c);const before=alert.list.length;c.kit.mine=1;const plan=copperPlan(c);if(!plan)return;
 assert(c.build('mine',plan.mine.x,plan.mine.z,plan.mine.dir).ok);ticks(c,10);assert.equal(c.grid[c.idx(plan.mine.x,plan.mine.z)].status,'Sem combustível');
 assert.equal(alert.scan(c),0);assert.equal(alert.list.length,before);
});
test('quem compra: catálogo das empresas do mapa',()=>{
 const {c}=start();assert.deepEqual(c.buyersOf('plank'),['timber']);assert.deepEqual(c.buyersOf('gear'),[]);
 for(const s of nextSteps)assert(companyCatalogs[s.company].buys.includes(s.product),s.product);
 assert.equal(varietyRules.contracts.products,nextSteps.length+1);
});
