// Em alta (LAB 0.3.133): dois produtos por dia pagam 50% a mais.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {companyCatalogs} from '../company-catalogs-001.js';
import {trendRules,marketRules,reputationLevels} from '../economy-001.js';

const make=(state,extra={})=>createFabrik3DCore({size:192,empty:true,state,roadPlanner:createVillageRoads,...extra});
const base=make().exportState(),copy=x=>structuredClone(x);
const world=(fn=()=>{},extra)=>{const s=copy(base);fn(s);return make(s,extra);};
const ticks=(c,n)=>{while(n--)c.tick();};
const three=s=>{for(const k of ['plate','gear','wire']){s.tutorialSales.manual[k]=1;s.produced[k]=5;}s.variety={paid:[]};};
const day=1800,midnight=1125; // a partida começa às 9h

test('libera com 3 produtos diferentes vendidos e avisa uma única vez',()=>{
 const two=world(s=>{three(s);delete s.tutorialSales.manual.wire;});ticks(two,200);assert.deepEqual(two.trending(),[]);assert.equal(two.takeTrendsOpened(),false);
 const c=world(three);ticks(c,30);assert.equal(c.trending().length,2);
 assert.equal(c.takeTrendsOpened(),true);assert.equal(c.takeTrendsOpened(),false);
 const back=make(copy(c.exportState()));ticks(back,30);assert.equal(back.takeTrendsOpened(),false);
});

test('um já fabricado e um ainda não; troca à meia-noite, sem repetir os da véspera',()=>{
 const c=world(three);ticks(c,30);let last=c.trending();const seen=new Set(last);
 ticks(c,midnight-31);assert.deepEqual(c.trending(),last);ticks(c,1);assert.notDeepEqual(c.trending(),last);
 for(let i=0;i<12;i++){
  const now=c.trending();assert.equal(now.length,2);
  assert(['plate','gear','wire'].includes(now[0]),now[0]);assert(!['plate','gear','wire'].includes(now[1]),now[1]);
  assert(!now.some(k=>last.includes(k)));assert(c.R[now[1]]&&!/Kit$/.test(now[1]));
  now.forEach(k=>seen.add(k));last=now;ticks(c,day);
 }
 assert(seen.size>=8,String([...seen]));
});

test('todos já fabricados: dois diferentes, sem erro',()=>{
 const c=world(s=>{three(s);for(const k of Object.keys(s.produced))s.produced[k]=1;for(const k of Object.keys(make().I))s.produced[k]=1;});
 for(let i=0;i<4;i++){ticks(c,day);assert.equal(new Set(c.trending()).size,2);}
});

test('a venda paga 50% a mais; recarregar não troca os produtos',()=>{
 const start=world(s=>{three(s);s.inv.plate=20;});ticks(start,30);
 const s=copy(start.exportState());
 const [on,off]=[['plate','brick'],['gear','brick']].map(picks=>{const x=copy(s);x.trends.picks=picks;return make(x);});
 assert.deepEqual(make(copy(on.exportState())).trending(),['plate','brick']);
 assert(Math.abs(on.sellPrice('plate')-off.sellPrice('plate')*1.5)<=1.5);
 const paid=c=>{const e=c.saleEstimate('plate',20).total,cash=c.getCash();assert(c.sellToCompany('ferrum','plate',20,c.companyCounter('ferrum')).ok);ticks(c,2);const got=c.getCash()-cash;return [e,got];};
 const [a,b]=[paid(on),paid(off)];
 // A venda inclui o prêmio de produto novo, igual nos dois casos.
 const reward=c=>c.takeVarietyEvents().reduce((n,e)=>n+e.reward,0),ra=reward(on),rb=reward(off);assert.equal(ra,rb);
 const ratio=(a[1]-ra)/(b[1]-rb);assert(ratio>1.4&&ratio<1.6,String(ratio));assert(Math.abs(a[0]-(a[1]-ra))<=3);
 // O bônus não fica no mercado: vender em alta desgasta o preço tanto quanto fora dela.
 assert.equal(on.exportState().market.multipliers.plate,off.exportState().market.multipliers.plate);
});

test('comprar de uma empresa para revender em alta nunca dá lucro, nem com o maior desconto e o preço no teto',()=>{
 const start=world(three);ticks(start,30);const s=copy(start.exportState()),discount=reputationLevels.at(-1).discount;let tested=0;
 // Vale para tudo o que se compra pronto: a Expedição aceita também o que nenhuma empresa compra.
 for(const [key,{sells}] of Object.entries(companyCatalogs))for(const k of sells){
  if(!start.I[k]||/Kit$/.test(k))continue;tested++;
  const x=copy(s);x.trends.picks=start.R[k]?[k]:[];x.market.multipliers[k]=marketRules.ceiling;
  const c=make(x),buy=c.companyPrice(key,k,1)*(1-discount);
  if(start.R[k])assert.deepEqual(c.trending(),[k]);
  assert(buy>=c.sellPrice(k),k+' compra '+buy+' venda '+c.sellPrice(k));
 }
 assert(tested>=3,String(tested));
});

test('encomendas usam o preço-base; Modo Teste e simulações isoladas ficam sem Em alta',()=>{
 const t=world(three,{sandbox:true});ticks(t,60);assert.deepEqual(t.trending(),[]);
 const p=world(three,{progression:false});ticks(p,60);assert.deepEqual(p.trending(),[]);assert.equal(p.exportState().trends,undefined);
});

test('save sem o campo ou com o campo estragado abre e sorteia de novo',()=>{
 for(const trends of [undefined,null,{},{day:1,picks:['plate','plate']},{day:0,picks:['naoexiste']},{day:'x',picks:[]}]){
  const c=world(s=>{three(s);if(trends!==undefined)s.trends=trends;});ticks(c,30);assert.equal(c.trending().length,2);
 }
 assert.equal(trendRules.bonus,.5);
});
