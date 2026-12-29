// Fabricação manual com tempo e reserva do Depósito (LAB 0.3.142).
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {handRules,varietyRules} from '../economy-001.js';
import {handmade} from '../company-catalogs-001.js';
import {benchTicks} from '../hand-bench-001.js';

const make=(state,extra={})=>createFabrik3DCore({size:192,empty:true,state,roadPlanner:createVillageRoads,...extra});
const base=make().exportState(),copy=x=>structuredClone(x);
const world=(fn=()=>{},extra)=>{const s=copy(base);fn(s);return make(s,extra);};
const ticks=(c,n)=>{while(n--)c.tick();};
const reload=c=>make(JSON.parse(JSON.stringify(c.exportState())));

test('todo componente feito à mão tem tempo, e só eles',()=>assert.deepEqual(Object.keys(handRules.seconds).sort(),[...handmade.items].sort()));

test('o lote sai no fim do tempo; um de cada vez, na ordem',()=>{
 const c=world(s=>{s.inv.wood=10;s.inv.plank=0;s.inv.plate=2;}),n=benchTicks('plank'),per=c.R.plank[1];
 assert.equal(c.benchStatus(),null);assert(c.craftHand('plank',3).ok);
 assert.equal(c.inv.wood,7,'os materiais saem ao entrar');assert.equal(c.inv.plank,0);
 ticks(c,n-1);assert.equal(c.inv.plank,0);c.tick();assert.equal(c.inv.plank,per);
 assert.deepEqual(c.craftHand('gear',1),{ok:false,busy:'plank',reason:'A bancada está ocupada'});assert.equal(c.inv.plate,2,'a recusa não gasta');
 assert(c.craftHand('plank',1).ok,'o mesmo produto entra na fila');assert.equal(c.benchStatus().lots,3);
 ticks(c,3*n);assert.equal(c.inv.plank,4*per);assert.equal(c.benchStatus(),null);assert.equal(c.inv.wood,6);
});

test('cancelar devolve só o que não ficou pronto; recusas não mudam nada',()=>{
 const c=world(s=>{s.inv.wood=300;s.inv.plank=0;});
 assert.equal(c.cancelBench(),false);assert(c.craftHand('plank',5).ok);ticks(c,benchTicks('plank')+3);
 assert(c.cancelBench());assert.equal(c.inv.wood,299);assert.equal(c.inv.plank,c.R.plank[1]);assert.equal(c.benchStatus(),null);
 for(const [k,n] of [['plank',0],['plank',-1],['plank',1.5],['plank',301],['plank',handRules.queue+1],['steel',1],['nada',1]]){assert.equal(c.craftHand(k,n).ok,false,k+' '+n);assert.equal(c.inv.wood,299);}
});

test('recarregar no meio da fila não perde, não repete e não adianta nada',()=>{
 let a=world(s=>{s.inv.wood=20;s.inv.plank=0;});assert(a.craftHand('plank',4).ok);
 let b=a;const total=4*benchTicks('plank');
 for(let i=0;i<total;i++){assert.deepEqual(b.benchStatus(),a.benchStatus());if(i%7===3)b=reload(b);if(b===a)b=reload(a);a.tick();b.tick();assert.equal(b.inv.plank,a.inv.plank);}
 assert.equal(b.inv.plank,4*a.R.plank[1]);assert.equal(b.inv.wood,16);assert.equal(b.benchStatus(),null);assert.equal(b.exportState().bench,undefined);
 assert.equal(make(copy(base)).benchStatus(),null,'save anterior abre com a bancada vazia');
 for(const bad of [null,7,{},{k:'steel',left:1,t:0},{k:'plank',left:0,t:0},{k:'plank',left:1,t:999},{k:'plank',left:1.5,t:0},{k:'plank',left:1e6,t:0}])assert.throws(()=>world(s=>{s.bench=bad;}),JSON.stringify(bad));
});

test('Modo Teste fabrica na hora',()=>{const c=make(copy(base),{sandbox:true}),n=5*c.R.plank[1];c.inv.wood=5;assert(c.craftHand('plank',5).ok);assert.equal(c.inv.plank,n);assert.equal(c.benchStatus(),null);});

test('a mão rende menos da metade de uma linha de ferro',()=>{
 const c=world(),line=184; // R$ por minuto da linha do tutorial, medido em PROPOSTA-MAO-X-LINHA.md; o valor do que já veio de uma máquina não conta
 for(const k of handmade.items){const made=Object.entries(c.R[k][0]).reduce((n,[a,q])=>n+(c.R[a]?c.I[a][2]*q:0),0),rate=(c.I[k][2]*c.R[k][1]-made)*60/(benchTicks(k)*handRules.tickSeconds);assert(rate<line/2,k+': '+rate.toFixed(0));}
});

test('contratos abertos pela regra anterior continuam; a venda à mão não paga produto novo',()=>{
 const old=s=>{for(const k of ['plate','gear'])s.tutorialSales.auto[k]=10;for(const k of ['wire','plank','brick'])s.tutorialSales.manual[k]=1;s.variety={paid:['plate','gear']};};
 let c=world(old);assert(c.varietyStatus().contracts);c=reload(reload(c));assert(c.varietyStatus().contracts,'segue aberto depois de gravar de novo');
 c=world(s=>{old(s);s.variety.contracts=false;});assert(!c.varietyStatus().contracts,'save já da regra nova');
 for(const n of [3,4]){c=world(s=>{for(const k of ['plate','gear','plank','cuplate'].slice(0,n))s.tutorialSales.auto[k]=varietyRules.lineUnits;s.variety={paid:[],contracts:false};});assert.equal(c.varietyStatus().contracts,n===4);}
 assert.throws(()=>world(s=>{s.variety={paid:'x'};}));
 c=world(s=>{s.inv.plate=50;});const cash=c.getCash();assert(c.sellToCompany('ferrum','plate',50,c.companyCounter('ferrum')).ok);ticks(c,2);
 assert.deepEqual(c.takeVarietyEvents(),[]);assert(c.getCash()-cash<=50*c.I.plate[2]*1.3);
});

test('sem dinheiro nem máquinas: tábuas à mão pagam a volta',()=>{
 const c=world(s=>{s.cash=0;});let min=0;const wood=c.deposits.filter(d=>d.k==='wood');
 const pick=n=>{for(const d of wood)for(const i of d.cells){while(n&&d.n&&c.grid[i]==null&&c.unlocked(i)){const p=c.coords(i),r=c.collect(p.x,p.z);if(!r)break;n--;}if(!n)return;}};
 const price=c.companyPrice('vertice','mine',1),t0=c.getClock();
 for(let g=0;c.getCash()<price;g++){assert(g<200);pick(10);const n=c.benchMost('plank');assert(n);assert(c.craftHand('plank',n).ok);while(c.benchStatus())c.tick();
  const q=c.inv.plank,[key]=c.buyersOf('plank'),r=c.sellToCompany(key,'plank',q,c.companyCounter(key));assert(r.ok,r.reason);ticks(c,2);}
 min=(c.getClock()-t0)*.4/60;assert(min<15,min.toFixed(1)+' min');console.log('    de R$ 0 a uma mineradora (R$ '+price+'), só com tábuas:',min.toFixed(1),'min de bancada');
});

// Depósito com esteira até outro depósito: mede só o que sai.
function store(){
 const c=make(undefined,{size:64,sandbox:true,decorativeCompanies:false,roadPlanner:undefined,progression:false});
 const free=(x,z)=>[0,1,2,3].every(n=>c.plan(n%3?'belt':'storage',x+n,z,0,false,-2).ok);
 const o=c.grid.map((_,i)=>c.coords(i)).find(p=>p.x<58&&free(p.x,p.z));
 const a=c.grid[c.build('storage',o.x,o.z,0).index];for(const n of [1,2])assert(c.build('belt',o.x+n,o.z,0).ok);const b=c.grid[c.build('storage',o.x+3,o.z,0).index];
 return {c,a,b,o};
}
test('reserva do Depósito: guarda a quantidade, solta o resto e a retirada à mão pega tudo',()=>{
 const {c,a,b,o}=store();a.stock={plate:50};assert.equal(c.setStorageKeep(o.x,o.z,20),true);assert(c.setStorageExport(o.x,o.z,true));
 ticks(c,300);assert.equal(a.stock.plate,20);assert.equal(b.stock.plate,30);assert.equal(c.storageInfo(o.x,o.z).keep,20);
 const state=JSON.parse(JSON.stringify(c.exportState())),again=make(state,{size:64,sandbox:true,decorativeCompanies:false,roadPlanner:undefined,progression:false});
 assert.equal(again.storageInfo(o.x,o.z).keep,20);ticks(again,100);assert.equal(again.storageInfo(o.x,o.z).stock.plate,20);
 for(const bad of [-1,1.5,1e6,'20'])assert.equal(c.setStorageKeep(o.x,o.z,bad),false,String(bad));assert.equal(c.storageInfo(o.x,o.z).keep,20);
 const before=c.inv.plate;c.transferStorage(o.x,o.z,'plate',Infinity,true);assert.equal(c.inv.plate-before,20);
 a.stock={plate:30};assert(c.setStorageKeep(o.x,o.z,0));ticks(c,300);assert.equal(a.stock.plate||0,0);assert.equal(c.exportState().grid.some(m=>m&&'keep'in m),false);
});
test('reserva maior que o espaço cede e a linha não trava',()=>{
 const {c,a,b,o}=store();a.stock={crate:100};assert(c.setStorageKeep(o.x,o.z,100));assert(c.setStorageExport(o.x,o.z,true));ticks(c,200);
 assert((b.stock.crate||0)>0);assert(a.stock.crate<100);
});
test('evoluir o Depósito mantém a quantidade guardada',()=>{
 const {c,a,o}=store();a.stock={plate:50};assert(c.setStorageKeep(o.x,o.z,20));const r=c.evolveStorage(o.x,o.z);
 if(!r.ok){console.log('    evolução recusada aqui:',r.reason);assert.equal(c.storageInfo(o.x,o.z).keep,20);return;}
 const m=c.inspectAt(o.x,o.z);assert.equal(m.keep,undefined);assert.equal(m.rules.plate.min,20);
});
