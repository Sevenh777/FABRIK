import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createAgroWorld} from '../agro-world.js';
import {createAgriculture} from '../agriculture-001.js';
import {MILL_TRIAL,createMillTrial,chooseTrialStops,findMillSpot} from '../mill-trial-001.js';

const map=JSON.parse(readFileSync(new URL('../mapa-fabrik.json',import.meta.url),'utf8'));
function setup(saved=null,n=16){
 let t=0,stock=n;
 const deps={clock:()=>t,wheat:()=>stock,takeWheat:n=>{if(stock<n)return false;stock-=n;return true;}};
 const trial=createMillTrial(deps,saved);
 return {trial,advance:dt=>{t+=dt;},wheat:()=>stock,reload:()=>createMillTrial(deps,JSON.parse(JSON.stringify(trial.state())))};
}
import {createCampaign,CAMP_CHAINS} from '../campaign-001.js';
test('balcões independentes do Agro, na estrada existente e sem sobrepor estrutura ou jazida',()=>{
 const w=createAgroWorld(map),stops=chooseTrialStops(w,w.agroTradeSites);
 assert.deepEqual(stops.map(s=>[s.id,s.kind]),[[2,'ferrum'],[3,'shop']]);
 for(const stop of stops){
  const i=w.idx(stop.x,stop.z);
  assert(!w.grid[i]&&!w.waterAt(i)&&w.land[i]===null&&!w.publicRoads.buildings[i]);
  assert(w.publicRoads.mask[i]||[[0,1],[0,-1],[1,0],[-1,0]].some(([a,b])=>w.publicRoads.mask[w.idx(stop.x+a,stop.z+b)]));
 }
 assert.deepEqual(chooseTrialStops(w,[...w.agroTradeSites].reverse()),stops);
});
test('pedido de chapas e encomenda consomem itens uma vez e sobrevivem ao save',()=>{
 const {trial,advance,reload}=setup();
 assert(!trial.order('commission').ok);assert.equal(trial.state().cash,700);
 assert(trial.deliver().ok);assert(!trial.deliver().ok);
 assert.equal(trial.state().ore,0);assert.equal(trial.state().plates,3);
 assert(trial.order('commission').ok);assert(!trial.order('retail').ok);assert.equal(trial.state().cash,460);assert.equal(trial.state().plates,0);
 const r=reload();assert(!r.pickup().ok);advance(24);assert(!r.pickup().ok);
 advance(1);assert(r.pickup().ok);assert(!r.pickup().ok);assert(r.state().kit);
 const w=createAgroWorld(map),f=createAgriculture(w),p=f.add(map.starter).plot,
  allowed=q=>f.check({x:q.x,z:q.z,width:1,depth:1}).ok;
 const point=findMillSpot(p,allowed);
 assert(point&&r.install(point,allowed).ok);assert(!f.at(point.x,point.z));
 assert(!r.install(point,allowed).ok);assert.deepEqual(r.state().mill,point);
});
test('moenda pronta e vendas comparam grão, farinha e processamento sem perder nem replicar lotes',()=>{
 const {trial,advance,reload,wheat}=setup();
 assert(trial.order('retail').ok);assert.equal(trial.state().cash,100);
 assert(!trial.order('commission').ok);
 assert(!trial.startGrind().ok);assert(!trial.install({id:1,x:100,z:100},()=>false).ok);assert(trial.state().kit);
 assert(trial.install({id:1,x:100,z:100},()=>true).ok);
 assert(trial.startGrind().ok);assert.equal(wheat(),8);
 assert(!trial.startGrind().ok);
 assert(trial.sell('wheat').ok);assert.equal(trial.state().cash,148);assert(!trial.sell('wheat').ok);
 advance(MILL_TRIAL.grindTicks-1);assert(!trial.update());assert(!trial.sell('flour').ok);
 const r=reload();advance(1);assert(r.update());assert(!r.update());assert.equal(r.state().flour,8);
 assert(!r.sell('flour').ok);assert.equal(r.state().cash,148);assert(r.loadFlour(8));
 assert.equal(r.receiveTruckFlour(8),80);assert.equal(r.state().cash,228);assert(r.state().flour===0&&!r.loadFlour(8));
});
test('consumir trigo ensacado reduz apenas o trigo; o saldo de outras culturas fica intacto',()=>{
 const w=createAgroWorld(map),f=createAgriculture(w),p=f.add(map.starter).plot;
 const snap=f.snapshot();snap.bagged=32;snap.baggedCrops={wheat:16,canola:16};
 const other=createAgriculture(w);other.load(snap);
 assert(!other.takeBags('wheat',-8));assert(!other.takeBags('wheat',17));assert(other.takeBags('wheat',8));
 assert.equal(other.bagged(),24);assert.deepEqual(other.baggedCrops(),{wheat:8,canola:16});
 assert.equal(other.get(p.id).stock,0);
});
test('caminhão vende fubá e óleo aos mesmos preços da Carreira, sem contar como farinha',()=>{
 const m=createMillTrial({clock:()=>0,wheat:()=>0,takeWheat:()=>false}),c=createCampaign({cash:0,tractor:true});
 for(const k of ['cornmeal','oil']){
  const price=Object.values(CAMP_CHAINS).find(r=>r.item===k).price,before=m.state().cash,cash=c.state().cash;
  assert.equal(m.receiveTruckGoods(k,10),price*10);assert.equal(m.state().cash,before+price*10);
  assert.equal(c.receiveTruckGoods(k,10),price*10);assert.equal(c.state().cash,cash+price*10);
 }
 assert.equal(c.state().sold,0);assert.equal(m.receiveTruckGoods('flour',2),20);assert.equal(c.receiveTruckGoods('flour',2),16);
 for(const x of [m,c])for(const [k,n] of [['wheat',1],['oil',0],['oil',-1],['oil',1.5]])assert.equal(x.receiveTruckGoods(k,n),0);
});
