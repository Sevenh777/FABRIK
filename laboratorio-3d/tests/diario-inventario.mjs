// O Projeto Éter não aparece nos menus. O diário do programador, coletado no cofre,
// fica no Inventário e pode ser lido. Usa jsdom com as funções reais do jogo.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';

const source=readFileSync(new URL('../construcao-01.html',import.meta.url),'utf8');
const make=state=>createFabrik3DCore({empty:true,size:192,state});

test('menus: nenhum texto, tela ou atalho do Projeto Éter',()=>{
 assert.doesNotMatch(source,/projeto éter/i);
 assert.doesNotMatch(source,/eterJournal|eterStatus|eterContext|acceptEterOrder|readEterRecord|consultAuroraRecord|eter-journal/i);
 const dom=new JSDOM(source);
 const labels=[...dom.window.document.querySelectorAll('button')].map(b=>b.textContent);
 assert(labels.includes('Salvar partida'));
 assert(!labels.some(t=>/éter|diário/i.test(t)));
 dom.window.close();
});

test('inventário: o diário só aparece depois de coletado, abre para leitura e volta com o save',()=>{
 const start=source.indexOf('function openShop(){'),ui=source.slice(start,source.indexOf("const sideShop=",start));
 const line=name=>source.split('\n').find(l=>l.startsWith('function '+name+'('));
 const dom=new JSDOM('<dialog id="economy"><div id="economyBody"></div></dialog>',{runScripts:'outside-only'}),w=dom.window;
 w.core=make();w.opened=0;
 w.eval(`
  var dlg=document.querySelector('#economy'),body=document.querySelector('#economyBody');
  dlg.showModal=()=>dlg.open=true;dlg.close=()=>dlg.open=false;
  ${['button','element','uiSelect'].map(line).join('\n')}
  var panelStart=screen=>{dlg.dataset.screen=screen;body.replaceChildren();};
  var shopTab='inventory',shopQuery='',shopCategory='all',shopPriceRefresh,itemCategories=[],shoppingCart=new Map();
  var conditionNeeded=false,simpleUpkeep=()=>false,training={step:null},menuShown=()=>true,openStoragePanel=()=>{};
  var canUseUniversalShop=()=>false,renderHUD=()=>{},cartBadge=()=>{},cartCount=()=>0,stockCount=()=>0,money=String;
  var numberBR={format:String},uiNorm=String,uiName=String,itemCategory=()=>'other',buildThumb=()=>element('i');
  var diaryBook={open:()=>window.opened++};
  ${ui}
 `);
 const read=()=>{w.openShop();return w.document.querySelector('#readDiary');};
 assert.equal(read(),null);
 assert(w.core.openEtherSafe([7,4,6]));assert.equal(read(),null,'cofre aberto, diário ainda na prateleira');
 assert(w.core.collectEtherDiary());
 for(const core of [w.core,make(w.core.exportState())]){
  w.core=core;w.opened=0;
  for(let times=1;times<=2;times++){
   const button=read();
   assert(w.document.querySelector('#diarySpecial').textContent.includes('Diário do programador'));
   button.click();
   assert.equal(w.opened,times);assert(!w.dlg.open);
  }
 }
 dom.window.close();
});

test('saves com a investigação em andamento abrem e conservam o progresso gravado',()=>{
 const state=make().exportState();
 state.eterStory={version:1,chapter:2,progress:1,read:['timber','ferrum']};
 assert.deepEqual(make(state).exportState().eterStory,state.eterStory);
});
