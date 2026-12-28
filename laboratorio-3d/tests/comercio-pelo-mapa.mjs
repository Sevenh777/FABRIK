// Comércio pelo mapa: tocar na empresa abre o balcão, sem o Modo operacional. Nada exige presença.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {trainingScript} from '../training-script-001.js';
import {createTraining} from '../training-engine-001.js';

const make=(extra={})=>createFabrik3DCore({upkeep:'advanced',empty:true,size:192,roadPlanner:createVillageRoads,...extra});
const companies=['ferrum','timber','vertice','infin','nexus','atlas','aurora'];
const source=readFileSync(new URL('../construcao-01.html',import.meta.url),'utf8');
// As funções reais da página, com a tela simulada.
function page(core){
 const from=source.indexOf('const companyPosition='),to=source.indexOf('function tradeSection(',from);
 assert(from>0&&to>from);
 const ui={visit:null,ride:null,flying:false,open:false,screen:null};
 const api=new Function('core','ui',`
  const visitCamera={get active(){return !!ui.visit;}},droneFlight={get active(){return ui.flying;}};
  const camera={position:{get x(){return ui.visit.x;},get z(){return ui.visit.z;}}},ride={get active(){return !!ui.ride;}};
  const dlg={get open(){return ui.open;},dataset:{get screen(){return ui.screen;}}};
  ${source.slice(from,to)}
  return {companyHere,tradePosition,canTrade};`)(core,ui);
 return {ui,...api};
}

test('negocia com as sete empresas de qualquer lugar, no mapa e no Modo operacional',()=>{
 const c=make(),{ui,canTrade,companyHere}=page(c);
 for(const visit of [null,{x:1,z:1},c.companyCounter('ferrum')]){
  ui.visit=visit;ui.open=false;
  for(const key of companies)assert(canTrade(key),key);
  for(const key of companies){ui.open=true;ui.screen=key==='timber'?'yard':key;assert.equal(companyHere(),key);}
 }
 // Painel fechado: vale a empresa ao lado de quem está a pé.
 ui.open=false;assert.equal(companyHere(),'ferrum');ui.visit={x:1,z:1};assert.equal(companyHere(),null);ui.visit=null;assert.equal(companyHere(),null);
 ui.open=true;ui.screen='inventory';assert.equal(companyHere(),null);
 const lab=page(make({sandbox:true}));for(const key of companies)assert(!lab.canTrade(key),'Modo Teste');
});

test('depósito, sucata e manutenção sem exigência de presença',()=>{
 for(const old of ['storageAccess','setWorker(companyPosition','chegue perto para coletar'])assert(!source.includes(old),old);
 assert(source.includes('core.maintenance.setWorker(true)')&&source.includes('core.collectScrap(p.x,p.z,p)'));
 // Depósito: sem posição, guarda e retira.
 const c=make();let at=null;c.kit.storage=1;
 for(let i=0;i<c.grid.length&&!at;i++){const p=c.coords(i);if(c.unlocked(i)&&c.build('storage',p.x,p.z,0).ok)at=p;}
 c.inv.stone=5;assert.equal(c.transferStorage(at.x,at.z,'stone',5,false,{withReserve:false}),5);assert.equal(c.transferStorage(at.x,at.z,'stone',5,true,{withReserve:false}),5);
 // Manutenção manual: uma máquina por vez, com kits, de qualquer lugar.
 const list=[];c.kit.furnace=2;
 for(let i=0;i<c.grid.length&&list.length<2;i++){const r=c.coords(i);if(c.unlocked(i)&&c.build('furnace',r.x,r.z,0).ok)list.push(c.idx(r.x,r.z));}
 for(const i of list)c.grid[i].wear={...c.grid[i].wear,h:.9};
 assert(c.maintenance.order(list,{mode:'manual'}).ok);
 c.maintenance.setWorker(true);c.tick();assert.equal(c.maintenance.hand(),null,'sem kit não há serviço');
 c.inv.mechanicalKit=50;c.tick();assert(c.maintenance.hand());assert.equal(c.maintenance.orders().filter(o=>o.status==='service').length,1);
 for(let i=0;i<2000&&c.maintenance.size();i++)c.tick();
 assert.equal(c.maintenance.size(),0);assert(c.inv.mechanicalKit<50);
 for(const i of list)assert(c.grid[i].wear.h>.99);
});

test('capítulo 2 inteiro sem sair do mapa',()=>{
 const c=make(),{ui,companyHere,tradePosition}=page(c);
 const v={turn:0,selected:null,tool:'hand',visiting:false,mark:null,get tab(){return tab;},get screen(){return ui.open?ui.screen:null;},get company(){return companyHere();},get near(){return this.company==='ferrum';}};
 let tab='sell';
 const w={core:c,view:v},t=createTraining({...trainingScript,legacyIndex:2});
 const now=id=>{t.update(w);assert.equal(t.id,id);};
 const take=(k,n)=>{for(let i=0;i<n;i++){const d=c.deposits.find(d=>d.k===k&&d.n>0&&d.cells.some(i=>c.unlocked(i)&&!c.grid[i])),p=c.coords(d.cells.find(i=>c.unlocked(i)&&!c.grid[i]));assert(c.collect(p.x,p.z).ok);}};
 take('iron',35);take('coal',20);take('wood',10);
 ui.open=true;ui.screen='inventory';now('C02-06');ui.open=false;now('C02-06');
 const step=trainingScript.steps.find(s=>s.id==='C02-06');
 assert.match(step.prompt(w).touch,/Toque na FERRUM\.INC ou em Localizar/);
 ui.open=true;ui.screen='ferrum';now('C02-08');
 assert.match(t.step.prompt(w),/Min\. ferro/);
 const sell=(k,n)=>{assert(c.sellToCompany('ferrum',k,n,tradePosition('ferrum')).ok);c.tick();};
 sell('iron',25);now('C02-09');
 ui.open=false;t.update(w);assert.match(t.step.prompt(w).touch,/Toque na FERRUM/,'fechou o balcão no meio');ui.open=true;
 sell('coal',12);now('C02-10');tab='buy';now('C02-11');
 assert(c.buyFromCompany('ferrum','furnace',1,tradePosition('ferrum')).ok);
 t.update(w);assert.equal(t.step.chapter,3);assert.equal(c.kit.furnace,1);
});

test('mapa: localizar não troca de modo e todas as empresas têm lugar, painel e resumo',()=>{
 const code=source.match(/function visitSeller\(key\)\{[\s\S]*?\n\}/)[0];
 for(const walking of [false,true]){
  const seen=[],visitCamera={active:walking,start(){this.active=true;}},core={companySpot:()=>({x:1,z:2})};
  const locateTraining=p=>{seen.push([p.x,p.z]);visitCamera.active=false;};
  new Function('core','visitCamera','locateTraining','notice','say',code+';visitSeller("ferrum");')(core,visitCamera,locateTraining,()=>{},x=>x);
  assert.deepEqual(seen,[[1,2]]);assert.equal(visitCamera.active,walking);
 }
 const list=source.match(/const mapCompanies=\{([\s\S]*?)\n\};/)[1],keys=[...list.matchAll(/(\w+):\['/g)].map(m=>m[1]);
 assert.deepEqual(keys.sort(),['atlas','aurora','ferrum','infin','nexus','timber','vertice']);
 const c=make();for(const k of keys){const p=c.companySpot(k);assert(p&&p.x>=0&&p.x<c.W&&p.z>=0&&p.z<c.H,k);}
});
