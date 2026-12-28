// Compra pela tela Construir: item sem kit abre a confirmação; comprou, já posiciona.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {JSDOM} from 'jsdom';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';

const html=readFileSync(new URL('../construcao-01.html',import.meta.url),'utf8');
const cut=(a,b)=>{const i=html.indexOf(a),j=html.indexOf(b,i);assert(i>0&&j>i,a);return html.slice(i,j);};
const make=(o={})=>createFabrik3DCore({upkeep:'advanced',empty:true,size:192,roadPlanner:createVillageRoads,...o});
// Partida com saldo, ganho como no jogo: vendendo na FERRUM.
const funded=()=>{const c=make();for(let i=0;i<200&&c.getCash()<8000;i++){c.inv.plate=200;assert(c.sellToCompany('ferrum','plate',200,c.companyCounter('ferrum')).ok);c.tick();}assert(c.getCash()>=8000);return c;};

// As funções reais da página; só a moldura da tela é simulada.
function page(core){
 const {window}=new JSDOM('<dialog id="d"><div id="b"></div></dialog>'),document=window.document,log=[];
 const dlg=document.querySelector('#d'),body=document.querySelector('#b');
 dlg.showModal=()=>{dlg.open=true;};dlg.close=()=>{dlg.open=false;};
 const api=new Function('core','document','dlg','body','log',`
  const element=(t,c='',x='')=>{const e=document.createElement(t);e.className=c;e.textContent=x;return e;};
  const button=(t,f)=>{const e=element('button','',t);e.onclick=f;return e;};
  const money=n=>'R$ '+n,uiName=k=>k,numberBR={format:String},shareBR=String;
  const marketDelta=()=>{},markTrend=()=>{},buildThumb=()=>element('i'),fabricatorRoute=()=>'';
  const notice=m=>log.push('aviso '+m),renderHUD=()=>{},saveGame=()=>log.push('salvo'),setTool=k=>log.push('posicionar '+k);
  const panelStart=s=>{dlg.dataset.screen=s;body.replaceChildren();};
  const mapCompanies=Object.fromEntries(['ferrum','timber','vertice','infin','nexus','atlas'].map(k=>[k,[k,'',()=>log.push('empresa '+k+' '+tradeTab)]]));
  let tradeTab='sell',saleRefresh=null;
  ${cut('const tradePosition=','let tradeUpdates=[];')}
  let tradeUpdates=[];
  ${cut('const soldInPairs=','function fabricatorRoute(').replace(/\/\/[^\n]*\s*$/,'')}
  return {purchaseSeller,confirmPurchase,refresh:()=>saleRefresh()};`)(core,document,dlg,body,log);
 const find=t=>[...body.querySelectorAll('button')].find(b=>b.textContent===t);
 return {...api,dlg,body,log,find};
}

test('quem precisa comprar: sem kit, não feita à mão e com vendedor',()=>{
 const c=make(),p=page(c);
 assert.equal(p.purchaseSeller('furnace').key,'ferrum');assert.equal(p.purchaseSeller('assembler').key,'vertice');
 c.kit.furnace=1;assert.equal(p.purchaseSeller('furnace'),null);
 for(const k of c.TYPES.filter(k=>c.canHandBuild(k)))assert.equal(p.purchaseSeller(k),null,k);
 const lab=page(make({sandbox:true}));assert.equal(lab.purchaseSeller('assembler'),null);
});

test('confirmar cobra o preço da empresa uma vez, guarda o kit e já posiciona',()=>{
 const c=funded(),p=page(c),cash=c.getCash(),price=c.companyPrice('ferrum','furnace',1);
 p.confirmPurchase('furnace',()=>{});
 assert(p.dlg.open);assert.equal(c.getCash(),cash,'abrir não cobra');assert.match(p.body.textContent,/Comprar na FERRUM\.INC\?/);assert(p.find('Ver FERRUM.INC').hidden);
 p.find('Comprar').onclick();
 assert.equal(c.getCash(),cash-price);assert.equal(c.kit.furnace,1);assert(!p.dlg.open);
 assert(p.log.includes('posicionar furnace')&&p.log.includes('salvo'));
});

test('cancelar volta ao catálogo sem cobrar',()=>{
 const c=funded(),p=page(c),cash=c.getCash();let back=0;
 p.confirmPurchase('furnace',()=>back++);p.find('Cancelar').onclick();
 assert.equal(back,1);assert.equal(c.getCash(),cash);assert.equal(c.kit.furnace||0,0);
});

test('sem saldo ou sem reputação: não compra e mostra o caminho',()=>{
 const poor=make(),p=page(poor);p.confirmPurchase('assembler',()=>{});
 assert.equal(p.find('Comprar').disabled,true);assert.match(p.body.textContent,/Faltam R\$ /);
 p.find('Ver VÉRTICE').onclick();assert.equal(p.log.at(-1),'empresa vertice sell');
 const rich=funded(),q=page(rich);q.confirmPurchase('droneStation',()=>{});
 assert.equal(q.find('Comprar').disabled,true);assert.match(q.body.textContent,/Requer 50 de reputação/);
 q.find('Ver VÉRTICE').onclick();assert.equal(q.log.at(-1),'empresa vertice buy');
});

test('dinheiro que entra com a confirmação aberta libera a compra',()=>{
 const c=make(),p=page(c);p.confirmPurchase('furnace',()=>{});assert.equal(p.find('Comprar').disabled,true);
 for(let i=0;i<20;i++){c.inv.plate=200;c.sellToCompany('ferrum','plate',200,c.companyCounter('ferrum'));c.tick();}
 p.refresh();assert.equal(p.find('Comprar').disabled,false);assert(p.find('Ver FERRUM.INC').hidden);
});

test('toda estrutura à venda abre a confirmação',()=>{
 const c=funded(),p=page(c);let n=0;
 for(const k of c.TYPES)if(p.purchaseSeller(k)){p.confirmPurchase(k,()=>{});assert(p.find('Comprar'),k);n++;}
 assert(n>20);
});
