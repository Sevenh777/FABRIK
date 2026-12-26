// Catálogos das empresas: cobertura, compra no local, construção e progressão sem bloqueios.
import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {companyCatalogs} from '../company-catalogs-001.js';
import {exclusiveEquipment} from '../economy-001.js';

function seeded(fn,seed=27){
 const random=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return fn();
 }finally{Math.random=random;}
}
const make=(state,extra)=>seeded(()=>createFabrik3DCore({size:192,empty:true,state,roadPlanner:createVillageRoads,...extra}));
const start=make().exportState();
const load=change=>{const s=structuredClone(start);change?.(s);return make(s);};
const keys=Object.keys(companyCatalogs);
const at=(c,key)=>key==='ferrum'?(({x,z})=>({x,z}))(c.publicRoads.sites.find(p=>p.id===2)):c.coords([...c.publicRoads[key].lot][0]);
const seller=k=>keys.filter(key=>companyCatalogs[key].sells.includes(k));
const PAIRS=['tunnel','underpipe'];
function place(c,k){
 for(let i=0;i<c.grid.length;i++){
  if(!c.unlocked(i)||c.grid[i])continue;
  const {x,z}=c.coords(i);
  const r=PAIRS.includes(k)?c.buildTunnel({x,z},{x:x+3,z},k):c.plan(k,x,z,0,false,-2).ok&&c.build(k,x,z,0);
  if(r?.ok)return;
 }
 assert.fail('sem lugar para '+k);
}

test('cada equipamento do jogo tem exatamente um vendedor, e todo produto existe',()=>{
 const c=load();
 // As estações de manutenção só saem da fabricadora, por pesquisa.
 for(const k of c.TYPES)assert.equal(seller(k).length,c.maintenance.stations[k]?0:1,k+': '+seller(k));
 const sold=keys.flatMap(key=>companyCatalogs[key].sells);
 assert.deepEqual(sold.filter(k=>!c.TYPES.includes(k)),['mechanicalKit','circuitBoard','controlModule','electricalKit','advancedKit','gasoline']);
 for(const key of keys){
  const {buys,sells,orders=[]}=companyCatalogs[key];
  for(const k of [...buys,...orders])assert(c.I[k],key+' '+k);
  assert(orders.every(k=>buys.includes(k)));
  assert.equal(new Set(buys).size,buys.length);assert.equal(new Set(sells).size,sells.length);
 }
});

test('tudo é comprado no local, sem possuir a região, e pode ser construído',()=>{
 const c=load(s=>{s.cash=1e7;});
 assert.equal(c.regions.filter(r=>r.owned).length,1);
 for(const k of [...Object.keys(exclusiveEquipment),...Object.keys(c.maintenance.stations),'warehouse','silo','industrialtank'])c.kit[k]=1; // cobertos em reputacao-comercial.mjs e armazenamento.mjs
 for(const key of keys){
  const p=at(c,key),trade=c.companyTrade(key,p);
  assert(trade.near,key);assert.equal(trade.rep,0);
  for(const {product:k,base,locked,project} of trade.equipment){
   assert.equal(locked,Object.hasOwn(exclusiveEquipment,k)||!!project,k);if(locked)continue;
   const n=PAIRS.includes(k)?2:1,stock=()=>(c.I[k]?c.inv:c.kit)[k],before=stock(),cash=c.getCash(),price=c.buyPrice(k,n);
   assert.equal(base,c.buyPrice(k,1),k+': mercado parado');
   assert.equal(c.buyFromCompany(key,k,n,null).ok,false,k);
   for(const other of keys)if(other!==key)assert.equal(c.buyFromCompany(other,k,n,at(c,other)).ok,false,other+' '+k);
   assert.deepEqual(c.buyFromCompany(key,k,n,p),{ok:true,total:price});
   assert.equal(stock(),before+n);assert.equal(c.getCash(),cash-price);
  }
  assert.equal(c.companyTrade(key,p).rep,0);
 }
 const saved=c.exportState();saved.regions=saved.regions.map(()=>true);
 const built=make(saved),inv={...built.inv};
 for(const k of [...built.TYPES].sort((a,b)=>(a==='workshop'?-1:0)-(b==='workshop'?-1:0))){place(built,k);assert.equal(built.kit[k],0,k);}
 assert.deepEqual(built.inv,inv,'os kits dispensam materiais');
 make(built.exportState());
});

test('progressão a partir de saldo zero: só extração manual, venda e compra',()=>{
 const c=load();assert.equal(c.getCash(),0);
 let mined=0;
 const collect=(k,n)=>{
  const d=c.deposits.find(d=>d.k===k&&d.cells.some(i=>c.unlocked(i)&&!c.grid[i]));
  const p=c.coords(d.cells.find(i=>c.unlocked(i)&&!c.grid[i]));
  for(let i=0;i<n;i++)assert(c.collect(p.x,p.z).ok,k);
  mined+=n;
 };
 const steps=['furnace','mine','forest','saw','storage','belt','inserter','assembler','crusher','tank','pole','generator'];
 for(const k of steps){
  const [key]=seller(k);
  while(c.getCash()<c.buyPrice(k,1)){
   assert(mined<=6000,'progressão inviável em '+k);
   for(const [r,to] of [['iron','ferrum'],['copper','ferrum'],['coal','ferrum'],['wood','timber']]){
    collect(r,20);assert(c.sellToCompany(to,r,20,at(c,to)).ok);
   }
   for(let i=0;i<60;i++)c.tick();
  }
  assert(c.buyFromCompany(key,k,1,at(c,key)).ok,k);place(c,k);
 }
 console.log('extração manual até o gerador:',mined);
});

test('sem bloqueio econômico: no pior preço, a região inicial paga o equipamento mais caro',()=>{
 const c=load();
 const worst=['iron','copper','coal','stone','limestone','wood'].reduce((n,k)=>{
  assert(keys.some(key=>companyCatalogs[key].buys.includes(k)),k);
  return n+c.deposits.filter(d=>d.k===k&&d.cells.some(i=>c.unlocked(i))).reduce((a,d)=>a+d.n,0)*c.I[k][2]*.25;
 },0);
 const top=Math.max(...c.TYPES.map(k=>c.buyPrice(k,1)));
 assert(worst>top,worst+' x '+top);
});

test('AURORA: vende gasolina, não compra nada e não altera a reserva do posto',()=>{
 const c=load(s=>{s.cash=1000;}),p=at(c,'aurora'),site=()=>c.exportState().villageRoads.sites.find(q=>q.id===6);
 const before=site();
 assert(c.buyFromCompany('aurora','gasoline',8,p).ok);
 assert.equal(c.inv.gasoline,8);assert.deepEqual(site(),before);
 assert.equal(c.sellToCompany('aurora','gasoline',1,p).ok,false);
 assert.equal(c.buyFromCompany('aurora','diesel',1,p).ok,false);
 assert.equal(make(undefined,{sandbox:true}).companyTrade('aurora',p),null);
});
