// Comércio pelo mapa: tocar na empresa abre o balcão, sem o Modo operacional.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {trainingScript} from '../training-script-001.js';
import {createTraining} from '../training-engine-001.js';

const make=(extra={})=>createFabrik3DCore({empty:true,size:192,roadPlanner:createVillageRoads,...extra});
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

test('no mapa negocia com as sete empresas; a pé, só com a que está perto',()=>{
 const c=make(),{ui,canTrade,companyHere}=page(c);
 for(const key of companies){
  assert(canTrade(key),key);
  assert.equal(companyHere(),null,'painel fechado');
  ui.open=true;ui.screen=key==='timber'?'yard':key;assert.equal(companyHere(),key);ui.open=false;
 }
 ui.open=true;ui.screen='inventory';assert.equal(companyHere(),null);ui.open=false;
 ui.visit=c.companyCounter('ferrum');
 assert(canTrade('ferrum'));assert.equal(companyHere(),'ferrum');assert(!canTrade('vertice'));
 ui.visit={x:1,z:1};for(const key of companies)assert(!canTrade(key),key);
 ui.visit=c.companyCounter('ferrum');ui.ride=true;assert(!canTrade('ferrum'),'em veículo');
 ui.visit=ui.ride=null;ui.flying=true;assert(!canTrade('ferrum'),'em voo');
 const lab=page(make({sandbox:true}));for(const key of companies)assert(!lab.canTrade(key),'Modo Teste');
});

test('depósito e manutenção continuam exigindo presença',()=>{
 assert.match(source,/const storageAccess=\(\)=>\(\{position:companyPosition\(\)\}\)/);
 assert.match(source,/core\.maintenance\.setWorker\(companyPosition\(\)\)/);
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
 assert.match(step.prompt(w).touch,/Toque na FERRUM\.INC, no mapa/);
 ui.open=true;ui.screen='ferrum';now('C02-08');
 assert.match(t.step.prompt(w),/Min\. ferro/);
 const sell=(k,n)=>{assert(c.sellToCompany('ferrum',k,n,tradePosition('ferrum')).ok);c.tick();};
 sell('iron',25);now('C02-09');
 ui.open=false;t.update(w);assert.match(t.step.prompt(w).touch,/Toque na FERRUM/,'fechou o balcão no meio');ui.open=true;
 sell('coal',12);now('C02-10');tab='buy';now('C02-11');
 assert(c.buyFromCompany('ferrum','furnace',1,tradePosition('ferrum')).ok);
 t.update(w);assert.equal(t.step.chapter,3);assert.equal(c.kit.furnace,1);
});
