// Capítulos C01 e C02, contadores do núcleo e coleta contínua (Fase 06.3).
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {trainingScript} from '../training-script-001.js';
import {createTraining} from '../training-engine-001.js';
import {expedition,furnacePrice,walkMark,markSide} from '../training-chapters-001.js';
import {createHold,holdRules} from '../hold-collect-001.js';

const make=state=>createFabrik3DCore({progression:false,empty:true,size:192,state,roadPlanner:createVillageRoads});
const engine=(saved,n)=>createTraining({...trainingScript,saved,legacyIndex:n});
const spot=(c,k)=>{const d=c.deposits.find(d=>d.k===k&&d.n>0&&d.cells.some(i=>c.unlocked(i)&&!c.grid[i]));return c.coords(d.cells.find(i=>c.unlocked(i)&&!c.grid[i]));};
const take=(c,k,n)=>{for(let i=0;i<n;i++){const p=spot(c,k);assert(c.collect(p.x,p.z).ok,k);}};
const door=c=>c.companySpot('ferrum');
// Tela simulada.
function player(c){
 const w={core:c,pan:false,zoom:false,view:{turn:0,selected:null,tool:'inspect',tab:'sell',screen:null,visiting:false,near:false,mark:null}};
 const go=()=>{Object.assign(w.view,{visiting:true,near:!!c.companyTrade('ferrum',door(c))?.near});assert(w.view.near);};
 return {w,v:w.view,go};
}

test('C01 inteiro: cada etapa espera o seu resultado e nada altera a partida',()=>{
 const c=make(),{w,v}=player(c),t=engine(),before=JSON.stringify(c.exportState());
 const step=(id,change)=>{t.update(w);assert.equal(t.id,id);t.update(w);assert.equal(t.id,id,'não avança sozinha');change();};
 step('C01-01',()=>w.pan=true);step('C01-02',()=>w.zoom=true);
 step('C01-03',()=>{v.turn=.1;t.update(w);assert.equal(t.id,'C01-03','giro mínimo');v.turn=.5;});
 step('C01-04',()=>{assert(expedition(c)>=0);v.selected=expedition(c);});
 step('C01-05',()=>v.screen='inventory');step('C01-06',()=>v.screen=null);step('C01-07',()=>v.visiting=true);
 step('C01-08',()=>{v.mark={distance:6,side:'à frente'};t.update(w);assert.equal(t.id,'C01-08');v.mark={distance:1.4,side:'à frente'};});
 step('C01-09',()=>v.visiting=false);
 t.update(w);assert.equal(t.id,'C02-01');
 assert.equal(JSON.stringify(c.exportState()),before);
});

test('C02 inteiro a partir de R$ 0: vende, compra a fornalha e sobra para o primeiro ferro',()=>{
 let c=make();const p=player(c),{w,v}=p;let t=engine(undefined,2);
 const now=id=>{t.update(w);assert.equal(t.id,id);};
 assert.equal(c.getCash(),0);
 now('C02-01');v.tool='hand';
 now('C02-02');take(c,'iron',34);now('C02-02');assert.equal(t.progress(w),34);take(c,'iron',1);
 now('C02-03');take(c,'coal',20);now('C02-04');take(c,'wood',10);
 now('C02-05');v.screen='inventory';now('C02-06');v.screen=null;p.go();now('C02-07');v.screen='ferrum';
 now('C02-08');assert(c.sellToCompany('ferrum','iron',10,door(c)).ok);c.tick();now('C02-08');assert.equal(t.progress(w),10);
 // Recarregar no meio da venda não perde nem repete o que já foi vendido.
 c=make(JSON.parse(JSON.stringify(c.exportState())));w.core=c;t=engine(JSON.parse(JSON.stringify(t.save())),t.legacy);
 now('C02-08');assert.equal(t.progress(w),10);
 assert(c.sellToCompany('ferrum','iron',15,door(c)).ok);c.tick();now('C02-09');
 assert(c.sellToCompany('ferrum','coal',12,door(c)).ok);c.tick();assert(c.getCash()>=furnacePrice(c));now('C02-10');
 v.tab='buy';now('C02-11');assert(c.buyFromCompany('ferrum','furnace',1,door(c)).ok);now('C02-12');
 v.visiting=false;v.near=false;v.screen=null;now('C03-01');
 assert.equal(c.inv.iron,10);assert.equal(c.inv.coal,8);assert.equal(c.inv.wood,10);assert.equal(c.kit.furnace,1);assert(c.getCash()>=0);
});

test('quem já tem a fornalha não repete coleta nem vendas; o texto usa o preço do jogo',()=>{
 const c=make(),{w,v}=player(c);c.kit.furnace=1;take(c,'wood',10);
 const t=engine(undefined,2);t.update(w);
 assert.equal(t.id,'C03-01');assert.equal(t.status('C02-08'),'known');
 const d=make(),{w:x,v:y}=player(d),buy=trainingScript.steps.find(s=>s.id==='C02-11');
 assert.match(buy.prompt(x).touch,/Toque na FERRUM/);y.visiting=true;assert.match(buy.prompt(x),/Vá até/);y.near=true;assert.match(buy.prompt(x).touch,/Mire/);y.screen='ferrum';
 assert.equal(buy.prompt(x),'Faltam R$ '+furnacePrice(d)+' · Venda mais, ou colete e volte');
 const source=readFileSync(new URL('../training-chapters-001.js',import.meta.url),'utf8');
 assert.doesNotMatch(source,/R\$ \d/,'nenhum preço copiado no roteiro');
 assert(v);
});

test('sem empresa no mapa, as etapas do balcão não se aplicam',()=>{
 const c=createFabrik3DCore({progression:false,empty:true,size:192}),{w,v}=player(c),t=engine(undefined,2);
 assert(c.canHandBuild('furnace'));v.tool='hand';take(c,'iron',35);take(c,'coal',20);take(c,'wood',10);t.update(w);
 v.screen='inventory';t.update(w);
 assert.equal(t.id,'C03-01');assert.equal(t.status('C02-08'),'off');
});

test('contadores: coleta, produção, venda e entrega, iguais após recarregar',()=>{
 const c=make();
 assert.equal(c.exportState().activity,undefined,'partida nova não ganha campo vazio');
 assert.deepEqual(c.counters().collected,{});
 take(c,'iron',5);assert.equal(c.counters().collected.iron,5);
 c.counters().collected.iron=99;assert.equal(c.counters().collected.iron,5,'a leitura é uma cópia');
 const p=door(c);assert(c.sellToCompany('ferrum','iron',3,p).ok);c.tick();assert.equal(c.counters().sold.manual.iron,3);
 const copy=make(JSON.parse(JSON.stringify(c.exportState())));assert.deepEqual(copy.counters(),c.counters());
 // Acelerado ou não, os mesmos ticks dão os mesmos números.
 for(let i=0;i<50;i++)c.tick();for(let i=0;i<50;i++)copy.tick();
 assert.deepEqual(copy.counters(),c.counters());
});

test('contadores: a primeira encomenda da TIMBER conta tábua por tábua',()=>{
 const c=make();assert(c.acceptFirstTimberOrder());
 const s=c.exportState();s.timberIntro.delivered=9;
 const i=s.grid.findIndex((m,i)=>m?.type==='shiplarge'&&c.regionAt(i)?.id===4),{x,z}=c.coords(i);
 const d=make(s);
 // Esteira encostada na entrada da Expedição, com a última tábua.
 const dirs=[[1,0],[0,1],[-1,0],[0,-1]];let fed=false;
 for(let zz=z-3;zz<=z+4&&!fed;zz++)for(let xx=x-3;xx<=x+5&&!fed;xx++)for(let q=0;q<4&&!fed;q++){
  const j=d.idx(xx,zz);if(d.grid[j]||!d.unlocked(j)||!d.canConnectInput(d.idx(xx+dirs[q][0],zz+dirs[q][1]),q,'plank'))continue;
  d.kit.belt=1;d.inv.plate=d.inv.wood=5;if(!d.build('belt',xx,zz,q).ok)continue;
  d.grid[j].item='plank';fed=true;
 }
 assert(fed);for(let n=0;n<20;n++)d.tick();
 assert(d.firstTimberOrder()?.completed??true);assert.equal(d.counters().delivered.auto.plank,1);
});

test('contadores inválidos no save são recusados; saves antigos abrem com zero',()=>{
 const s=make().exportState();
 for(const bad of [null,[],{},{collected:{},delivered:{manual:{}}},{collected:{iron:-1},delivered:{manual:{},auto:{}}},{collected:{nada:1},delivered:{manual:{},auto:{}}}])
  assert.throws(()=>make({...JSON.parse(JSON.stringify(s)),activity:bad}),JSON.stringify(bad));
 assert.deepEqual(make(s).counters().delivered,{manual:{},auto:{}});assert.deepEqual(make(s).counters().built,{});
 // Save da 0.3.109: activity sem construção.
 const old=make({...JSON.parse(JSON.stringify(s)),activity:{collected:{iron:4},delivered:{manual:{},auto:{}}}});
 assert.equal(old.counters().collected.iron,4);assert.deepEqual(old.counters().built,{});
 for(const built of [null,{nada:1},{furnace:-1},{furnace:'2'}])assert.throws(()=>make({...JSON.parse(JSON.stringify(s)),activity:{collected:{},delivered:{manual:{},auto:{}},built}}));
});

test('coleta contínua: rende o mesmo por unidade, para ao soltar e quando acaba',()=>{
 let clock=0,jobs=[];
 const later=(fn,ms)=>{const j={fn,at:clock+ms};jobs.push(j);return j;},cancel=j=>{jobs=jobs.filter(x=>x!==j);};
 const run=ms=>{const end=clock+ms;for(;;){jobs.sort((a,b)=>a.at-b.at);if(!jobs.length||jobs[0].at>end)break;const j=jobs.shift();clock=j.at;j.fn();}clock=end;};
 const c=make(),p=spot(c,'iron'),d=c.deposits[c.land[c.idx(p.x,p.z)]],n=d.n;
 const hold=createHold({act:q=>c.collect(q.x,q.z).ok,later,cancel});
 hold.start(p);run(holdRules.delay-1);assert(!hold.take(),'toque curto continua sendo toque');assert.equal(c.inv.iron,0);
 hold.start(p);run(2000);assert(hold.take());const got=c.inv.iron;run(2000);
 assert.equal(c.inv.iron,got);assert.equal(d.n,n-got,'mesma jazida, uma por vez');
 assert(got>=5&&got<=10&&1000/holdRules.every<=5,'não supera toques rápidos');
 let left=2;const end=createHold({act:()=>left-->0,later,cancel});end.start();run(3000);assert(!end.active);assert.equal(left,-1);
});

test('marca no chão: alcançável, a cerca de 8 células e refeita com obstáculos',()=>{
 const free=()=>true,m=walkMark({x:10,z:10},{x:0,z:-1},free);
 assert(Math.abs(Math.hypot(m.x-10,m.z-10)-8)<.6);assert(m.z<10);
 assert.equal(markSide({x:10,z:10},{x:0,z:-1},m),'à frente');
 assert.equal(markSide({x:0,z:0},{x:0,z:-1},{x:5,z:0}),'à direita');assert.equal(markSide({x:0,z:0},{x:0,z:-1},{x:-5,z:0}),'à esquerda');assert.equal(markSide({x:0,z:0},{x:0,z:-1},{x:0,z:5}),'atrás de você');
 const wall=walkMark({x:10,z:10},{x:0,z:-1},(x,z)=>z>8);assert(wall.z>8);
 assert.equal(walkMark({x:10,z:10},{x:0,z:-1},(x,z)=>Math.hypot(x-10,z-10)<2),null);
});
