// Validação integrada da simplificação (0.3.128 a 0.3.134): uma campanha só atravessa todos os marcos em
// ordem e passa pelo save a cada etapa. A produção é simulada pondo itens no inventário; vendas,
// contratos, prêmios, dívida e prazos são os do jogo.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {companyCatalogs} from '../company-catalogs-001.js';
import {specialContracts} from '../special-contracts-001.js';
import {storyRules} from '../economy-001.js';

const make=state=>createFabrik3DCore({size:192,empty:true,state,roadPlanner:createVillageRoads}),copy=x=>structuredClone(x);
const keys=['timber','vertice','nexus','infin','atlas','ferrum'],site={timber:'Lumber',vertice:'Vertice',nexus:'Nexus',infin:'Infin',atlas:'Atlas',ferrum:'Ferrum'};
const order=(c,k)=>c[site[k].toLowerCase()+'Order']();
const seller=k=>Object.keys(companyCatalogs).find(q=>companyCatalogs[q].buys.includes(k));

test('campanha: marcos na ordem, prêmios uma única vez, narrativa completa e dívida, com save a cada etapa',()=>{
 let c=make();const log=[],prizes=[];
 const all=Object.keys(c.I).filter(k=>c.R[k]&&c.I[k][2]&&!/^(mechanical|electrical|advanced)Kit$/.test(k));
 const events=()=>{for(const e of c.takeVarietyEvents())prizes.push(e.product??e.milestone);if(c.takeTrendsOpened())log.push('em alta');};
 const ticks=n=>{while(n--)c.tick();events();};
 const reopen=()=>{events();const s=copy(c.exportState()),cash=c.getCash(),hot=c.trending();c=make(copy(s));
  assert.equal(c.getCash(),cash);assert.deepEqual(c.trending(),hot);assert.deepEqual(c.exportState().variety,s.variety);assert.equal(c.takeTrendsOpened(),false);};
 const produce=(k,n)=>{const s=copy(c.exportState());s.inv[k]=(s.inv[k]||0)+n;s.produced[k]=(s.produced[k]||0)+n;c=make(s);};
 // Venda à mão na empresa; o que nenhuma compra sai pela Expedição, como venda automática.
 const sell=(k,n=10,auto=false)=>{const to=!auto&&seller(k);
  if(to){produce(k,n);assert(c.sellToCompany(to,k,n,c.companyCounter(to)).ok,k);}
  else{events();const s=copy(c.exportState());s.produced[k]=(s.produced[k]||0)+n;const ship=s.grid.findIndex(m=>m?.type==='shiplarge');s.market.pending.push({product:k,quantity:n,source:'auto',machine:ship});c=make(s);}
  ticks(2);};
 const offers=()=>keys.filter(k=>order(c,k)?.offer);

 // 1. Começo: sem contratos e sem Em alta.
 sell('plate');sell('plank');ticks(300);assert.deepEqual(log,[]);assert.deepEqual(offers(),[]);assert.equal(c.varietyStatus().contracts,false);
 // 2. Três produtos: Em alta.
 sell('wire');ticks(30);assert.deepEqual(log,['em alta']);assert.equal(c.trending().length,2);assert.equal(c.varietyStatus().contracts,false);reopen();
 // 3. Dívida da manutenção: vendas abatem, contratos e marcos continuam.
 {const s=copy(c.exportState());s.cash=-500;c=make(s);const before=c.getCash();sell('brick',10);assert(c.getCash()>before);reopen();assert(c.getCash()<0);}
 // 4. Vender à mão não abre contratos; quatro produtos por esteira, sim.
 sell('coil');assert.equal(c.varietyStatus().sold,5);assert.equal(c.varietyStatus().contracts,false);
 for(const k of ['plate','plank','wire']){sell(k,10,true);assert.equal(c.varietyStatus().contracts,false);}sell('coil',10,true);assert.equal(c.varietyStatus().contracts,true);reopen();
 // 5. TIMBER primeiro; as demais regiões entram depois, pagas.
 assert(c.firstTimberOrder());assert(c.acceptFirstTimberOrder());reopen();assert(c.firstTimberOrder().accepted);
 {const s=copy(c.exportState());s.cash=5000;s.regions=s.regions.map(()=>true);s.timberIntro={delivered:10,at:s.clock,end:s.clock};for(const {product:k} of specialContracts)s.produced[k]||=1;c=make(s);}
 // 6. Contratos comuns e a história inteira, em ordem livre, recusando a primeira aparição de cada uma.
 const stories=specialContracts.filter(d=>d.story&&!d.retired).map(d=>d.id),done=[],refused=new Map(),shown=[];let common=0;
 for(let guard=0;done.length<stories.length;guard++){
  assert(guard<6000,'a narrativa parou em '+done);ticks(150);
  for(const k of keys){
   const o=order(c,k)?.offer;if(!o)continue;
   const m=k==='timber'?c.grid.find(q=>q?.type==='lumberyard'):c.publicRoads.sites.find(q=>q.id==={vertice:8,nexus:7,infin:5,atlas:0,ferrum:2}[k]);
   const id=m.company.offer?.order,story=stories.includes(id);
   if(story){assert(!done.includes(id),'repetida');assert(common+done.length>=storyRules.minCompleted);shown.push(id);
    if(!refused.has(id)){assert(c['refuse'+site[k]+'Order'](o.serial));refused.set(id,c.getClock());reopen();continue;}
    assert(c.getClock()-refused.get(id)>=storyRules.retryTicks,'voltou cedo');}
   if(o.type==='urgent'||o.type==='recurring')assert(c.varietyStatus().sold>=10||done.length+common>=5,'tipo antes da hora');
   assert(c['accept'+site[k]+'Order'](o.serial));produce(o.product,o.quantity);
   const cash=c.getCash(),r=c.deliverToCompany(k,o.quantity,c.companyCounter(k),o.serial);assert(r.ok,r.reason);assert(c.getCash()-cash>=o.reward);
   if(story){done.push(id);reopen();}else common++;
  }
 }
 assert.deepEqual(done.slice().sort(),stories.slice().sort());assert.equal(shown.length,stories.length*2);assert(common>0);
 // 7. Todos os produtos: cada prêmio de produto novo uma vez, e os marcos de 20 e de todos.
 for(const k of all)if(!prizes.includes(k)){sell(k,10,true);if(prizes.length%9===0)reopen();}
 assert.deepEqual(prizes.filter(p=>typeof p==='number'),[20,all.length]);
 const products=prizes.filter(p=>typeof p==='string');assert.equal(new Set(products).size,products.length);assert.equal(products.length,all.length);
 assert.equal(c.varietyStatus().prize,null);assert.equal(c.varietyStatus().next,null);assert.equal(c.trending().length,2);
 // 8. Nada é pago de novo depois.
 const n=prizes.length;reopen();for(const k of all.slice(0,12))sell(k,10);ticks(4000);assert.equal(prizes.length,n);assert.deepEqual(log,['em alta']);
});
