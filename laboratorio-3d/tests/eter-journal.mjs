// DOM integration test. Requires jsdom; renders the actual journal functions from the game.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {ETER_CHAPTERS} from '../eter-story-001.js';

test('diário: botões, capítulos ocultos, encomenda, localização e registro do Aurora',()=>{
 const source=readFileSync(new URL('../construcao-01.html',import.meta.url),'utf8');
 const ui=source.slice(source.indexOf('function eterCompanyAction('),source.indexOf('const energyUI=',source.indexOf('function eterCompanyAction(')));
 const helpers=['button','element'].map(name=>source.split('\n').find(line=>line.startsWith('function '+name+'('))).join('\n');
 const dom=new JSDOM('<button id="eterJournal"></button><dialog id="economy"><h3 id="economyTitle"></h3><div id="economyBody"></div></dialog>',{runScripts:'outside-only'});
 const w=dom.window;
 const make=state=>createFabrik3DCore({empty:true,size:192,state,roadPlanner:createVillageRoads});
 w.initialCore=make();
 w.eval(`
  var core=window.initialCore;
  var dlg=document.querySelector('#economy'),body=document.querySelector('#economyBody');
  dlg.showModal=()=>dlg.open=true;dlg.close=()=>dlg.open=false;
  ${helpers}
  function panelStart(screen,title){dlg.dataset.screen=screen;body.replaceChildren();document.querySelector('#economyTitle').textContent=title;}
  function line(text){body.append(element('p','',text));}
  var uiName=k=>core.I[k]?.[0]||k;
  var roboticsUI={key:'vertice',order:()=>core.verticeOrder()},energyUI={key:'infin',order:()=>core.infinOrder()},nexusUI={key:'nexus',order:()=>core.nexusOrder()},atlasUI={key:'atlas',order:()=>core.atlasOrder()};
  var companyOrders=()=>[{key:'timber',order:()=>core.lumberOrder()},...[roboticsUI,energyUI,nexusUI,atlasUI]];
  var notice=(...x)=>window.lastNotice=x,saveGame=()=>window.lastSave=core.exportState(),renderHUD=()=>updateEterJournal();
  var showTraining=()=>window.lastAction='training',showCompany=ui=>window.lastAction=ui.key,openRegions=id=>window.lastAction='region-'+id,openIndustrialGuide=k=>window.lastAction='recipe-'+k;
  function showAurora(){panelStart('aurora','Posto Aurora');appendEterContext('aurora');if(!dlg.open)dlg.showModal();}
  var visitCamera=null,setTool=()=>{},frameArea=(x,z)=>window.lastLocation={x,z};
  ${ui}
 `);
 const click=text=>{
  const b=[...w.document.querySelectorAll('button')].find(b=>b.textContent===text);
  assert(b,'Botão ausente: '+text);assert(!b.disabled);b.click();
 };
 const load=(chapter,progress=0,owned=true)=>{
  const s=w.core.exportState();s.eterStory={version:1,chapter,progress,read:ETER_CHAPTERS.slice(0,chapter).map(c=>c.id)};
  s.regions.fill(owned);s.regions[4]=true;w.core=make(s);w.showEterJournal();
 };
 w.showEterJournal();assert(w.dlg.open);
 assert(!w.body.textContent.includes('As estruturas metálicas ficaram'));
 click('Continuar tutorial da TIMBER');assert.equal(w.lastAction,'training');
 load(0,1);assert(w.body.textContent.includes('Ordem de fornecimento'));
 assert(w.body.querySelector('.eterDocument'));
 assert(!w.body.querySelector('progress'));assert(!w.body.textContent.includes('Como produzir'));
 const text=[...w.body.querySelectorAll('.eterDocument p')].map(p=>p.textContent).join(' ');
 assert.equal(text,ETER_CHAPTERS[0].evidence);
 const before=w.core.exportState();w.showEterJournal();assert.deepEqual(w.core.exportState(),before);
 click('Registrar descoberta e continuar');assert.equal(w.core.eterStatus().current.id,'ferrum');
 click('Localizar Expedição da região Ferro');assert(w.lastLocation);assert(!w.dlg.open);
 load(2);
 const reading=w.body.querySelector('.eterDocument');w.dlg.scrollTop=120;
 w.updateEterJournal.core=w.core;w.updateEterJournal.key='outdated';w.updateEterJournal();
 assert.equal(w.body.querySelector('.eterDocument'),reading);assert.equal(w.dlg.scrollTop,120);
 click('Arquivo · 2');
 const first=w.body.querySelectorAll('.eterArchiveEntry')[1];first.click();
 assert(w.body.textContent.includes('Ordem de fornecimento'));
 assert(!w.body.textContent.includes('Registrar descoberta e continuar'));
 click('Objetivo');click('Aceitar encomenda do capítulo · 20 × '+w.core.I.coil[0]);
 assert.equal(w.lastAction,'vertice');assert.equal(w.core.verticeOrder().quantity,20);
 assert(w.lastSave.villageRoads.sites.find(s=>s.id===8).company.contracts.length);
 load(4);click('Objetivo');click('Abrir POSTO AURORA');click('Consultar livro de passagem');
 assert(w.body.textContent.includes('última evacuação'));
 click('Registrar descoberta e continuar');assert.equal(w.core.eterStatus().current.id,'infin');
 load(4,0,false);click('Objetivo');click('Ver região para desbloquear');assert.equal(w.lastAction,'region-6');
 load(7);click('Arquivo · 7');assert.equal(w.body.querySelectorAll('.eterArchiveEntry').length,7);
 click('Objetivo');assert(w.body.textContent.includes('Os registros das empresas foram reunidos'));
 assert(![...w.body.querySelectorAll('button')].some(b=>b.textContent==='Registrar descoberta e continuar'));
 dom.window.close();
});

