// Regeneração da madeira: ritmo, limites, estruturas, saves e recuperação a partir do zero.
import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from 'three';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {makeWoodDeposit} from '../environment-037.js';
import {forestRegrowth as rule} from '../economy-001.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return fn();
 }finally{Math.random=random;}
}
const make=state=>seeded(()=>createFabrik3DCore({size:192,empty:true,state,roadPlanner:createVillageRoads}));
const start=make().exportState();
const load=change=>{const s=structuredClone(start);change?.(s);return make(s);};
const drain=s=>{for(const d of s.deposits)d.n=0;};
const ticks=(c,n)=>{for(let i=0;i<n;i++)c.tick();};
const home=c=>c.deposits.find(d=>d.k==='wood'&&c.unlocked(d.cells[0]));
const period=rule.ticksPerGrowth;

test('só a madeira volta, aos poucos, em todas as regiões e sem passar da reserva',()=>{
 const c=load(drain);
 ticks(c,period-1);assert(c.deposits.every(d=>d.n===0));
 c.tick();
 for(const d of c.deposits)assert.equal(d.n,d.k==='wood'?5*rule.woodPerTree:0,d.k);
 ticks(c,period*9);
 for(const d of c.deposits)assert.equal(d.n,d.k==='wood'?50*rule.woodPerTree:0,d.k);
 const near=load(s=>{for(const d of s.deposits)d.n=d.max-1;});ticks(near,period*3);
 for(const d of near.deposits)assert.equal(d.n,d.k==='wood'?d.max:d.max-1,d.k);
});

test('estruturas: célula ocupada não cresce, nada é removido e continua editável',()=>{
 const c=load(s=>{drain(s);s.kit.belt=9;}),d=home(c),[a,b]=d.cells.map(c.coords);
 assert(c.build('belt',a.x,a.z,0).ok);assert(c.build('belt',b.x,b.z,0).ok);
 ticks(c,period);assert.equal(d.n,3*rule.woodPerTree);
 for(const p of [a,b])assert.equal(c.inspectAt(p.x,p.z).type,'belt');
 assert(c.rotateAt(a.x,a.z).ok!==false,'girar');
 assert(c.plan('belt',a.x,a.z,1,false,c.idx(a.x,a.z)).ok);
 const free=c.coords(d.cells[4]);
 assert.equal(c.plan('belt',free.x,free.z,0,false,-2).ok,false,'a árvore que voltou fica protegida');
 for(const i of d.cells.slice(2)){const p=c.coords(i);d.n=0;assert(c.build('belt',p.x,p.z,0).ok);}
 ticks(c,period*4);assert.equal(d.n,0,'jazida toda coberta não cresce');
 assert.equal(c.collect(a.x,a.z).ok,false);
 c.removeAt(a.x,a.z);ticks(c,period);assert.equal(d.n,rule.woodPerTree,'liberar uma célula basta');
 make(c.exportState());
});

test('extratora de jazida esgotada volta a trabalhar',()=>{
 const c=load(s=>{s.kit.forest=1;}),d=home(c);
 const spot=d.cells.map(c.coords).find(p=>c.plan('forest',p.x,p.z,0,false,-2).ok);
 assert(c.build('forest',spot.x,spot.z,0).ok);c.inv.coal=50;assert(c.feed(spot.x,spot.z,'coal',10));
 d.n=0;const before=c.exportState().produced.wood||0;
 ticks(c,period*12);
 assert(((c.exportState().produced.wood||0)>before)||c.inspectAt(spot.x,spot.z).out.wood>0);
});

test('coleta: esgotada avisa que está em regeneração; depois rende de novo',()=>{
 const c=load(drain),{x,z}=c.coords(home(c).cells[0]);
 assert.match(c.collect(x,z).reason,/regeneração/);
 ticks(c,period);assert(c.collect(x,z).ok);assert.equal(c.inv.wood,1);
 const iron=c.deposits.find(d=>d.k==='iron'&&c.unlocked(d.cells[0])),p=c.coords(iron.cells[0]);
 assert.equal(c.collect(p.x,p.z).reason,'Nada para coletar');
});

test('saves: mesmo formato, e salvar no meio não muda o ritmo',()=>{
 assert.deepEqual(make(start).exportState(),start);
 const a=load(drain);ticks(a,period+7);
 const s=a.exportState(),b=make(s);assert.deepEqual(b.exportState(),s);
 assert.deepEqual(Object.keys(s),Object.keys(start));
 ticks(a,period*3);ticks(b,period*3);
 assert.deepEqual(b.deposits,a.deposits);
});

test('recuperação: saldo zero, tudo esgotado, sem equipamentos nem novas regiões',()=>{
 for(const crash of [false,true]){
  const c=load(s=>{
   drain(s);s.cash=0;for(const k in s.inv)s.inv[k]=0;for(const k in s.kit)s.kit[k]=0;
  });
  const timber=c.coords([...c.publicRoads.timber.lot][0]),d=home(c),{x,z}=c.coords(d.cells[0]);
  // Pior caso: mercado de madeira derrubado antes de começar.
  if(crash){c.inv.wood=20000;assert(c.sell('wood',20000));c.tick();const s=c.exportState();s.cash=0;return check(make(s),timber,x,z,'mercado derrubado');}
  check(c,timber,x,z,'mercado normal');
 }
 function check(c,timber,x,z,label){
  assert.equal(c.getCash(),0);assert.equal(c.regions.filter(r=>r.owned).length,1);
  const goal=c.buyPrice('furnace',1)+c.buyPrice('mine',1)+c.buyPrice('forest',1);let n=0;
  while(c.getCash()<goal){
   assert(++n<20000,label+': sem recuperação, '+c.getCash());c.tick();
   while(c.collect(x,z).ok);
   if(c.inv.wood>=20)assert(c.sellToCompany('timber','wood',c.inv.wood,timber).ok);
  }
  assert.equal(c.regions.filter(r=>r.owned).length,1);
  console.log(label+': R$',goal,'em',(n*.4/60).toFixed(1),'min de simulação');
 }
});

test('visual: toco, crescimento e árvore adulta',()=>{
 const c=load(),d=home(c),heights=[];
 for(let stage=0;stage<=4;stage++){
  const g=new T.Group();makeWoodDeposit(c,d,g,stage);
  assert.equal(g.children.length,2);assert.equal(g.children[0].count,5);
  heights.push(new T.Box3().setFromObject(g).max.y);
 }
 for(let i=1;i<5;i++)assert(heights[i]>heights[i-1]);
 assert(heights[0]<.5&&heights[4]>4);
 const g=new T.Group();makeWoodDeposit(c,d,g);assert.equal(new T.Box3().setFromObject(g).max.y,heights[4]);
 for(const [share,stage] of [[0,0],[.005,0],[.01,1],[.3,2],[.6,3],[.75,4],[1,4]])
  assert.equal(c.forestStage({n:Math.ceil(d.max*share),max:d.max}),stage,String(share));
});
