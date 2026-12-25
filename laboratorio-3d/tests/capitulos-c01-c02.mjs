// Fase 06.3: contadores do núcleo, capítulos C01 e C02, migração, coleta contínua e marca da caminhada.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads,companySites} from '../village-roads-001.js';
import {createActivity} from '../activity-001.js';
import {createTraining} from '../training-engine-001.js';
import {trainingSteps as firstSteps} from '../training-script-001.js';
import {trainingTarget} from '../training-002.js';
import {trainingSteps,SCRIPT_VERSION,chapterPrompt,firstIndex,migrate,lessonAmounts,furnacePrice,expeditionIndex} from '../training-script-002.js';
import {createHoldCollect,holdRules} from '../hold-collect-001.js';
import {walkMark,edgeArrow} from '../training-mark-001.js';

const copy=x=>JSON.parse(JSON.stringify(x));
const make=(saved,legacyIndex)=>createTraining({steps:trainingSteps,version:SCRIPT_VERSION,saved,legacyIndex,position:firstIndex,migrate});
const at=id=>trainingSteps.findIndex(s=>s.id===id);
const newCore=saved=>createFabrik3DCore({empty:true,size:192,state:saved,roadPlanner:createVillageRoads});
const world=(core,extra={})=>({core,camera:{moved:0,closer:1,farther:1,turned:0},selected:'inspect',selection:-1,panel:null,visiting:false,position:null,mark:null,...extra});
const gather=(core,k,n)=>{const t=trainingTarget(core,k);for(let i=0;i<n;i++)assert(core.collect(t.x,t.z).ok,k);};
const shop=core=>{const p=core.companySpot('ferrum');for(let r=0;r<12;r++)for(let a=0;a<16;a++){const q={x:p.x+r*Math.cos(a*Math.PI/8),z:p.z+r*Math.sin(a*Math.PI/8)};if(core.companyTrade('ferrum',q)?.near)return q;}throw Error('sem acesso');};

test('contadores: contam o que aconteceu, passam pelo save e recusam valor inválido',()=>{
 const core=newCore();
 assert.equal(core.exportState().activity,undefined); // partida nova não ganha campo vazio
 gather(core,'iron',3);gather(core,'coal',2);
 assert.equal(core.collect(0,0).ok,false);
 assert.deepEqual([core.activity().collected.iron,core.activity().collected.coal],[3,2]);
 const saved=copy(core.exportState()),again=newCore(saved);
 assert.deepEqual(again.activity(),core.activity());
 assert.deepEqual(copy(again.exportState()).activity,saved.activity);
 const old=copy(saved);delete old.activity;
 assert.equal(newCore(old).activity().collected.iron,undefined); // save anterior: começa em zero
 for(const bad of [{collected:{iron:-1}},{collected:{iron:1.5}},{collected:{nada:1}},{outro:{}},[],7])
  assert.throws(()=>newCore({...copy(saved),activity:bad}),JSON.stringify(bad));
 assert.equal(createActivity({}).snapshot(),null);
});

test('roteiro 2: IDs únicos, textos nos três dispositivos e nenhuma etapa sem saída',()=>{
 assert.equal(trainingSteps.length,35);
 assert.equal(new Set(trainingSteps.map(s=>s.id)).size,35);
 assert.deepEqual(trainingSteps.slice(0,21).map(s=>s.id),
  [...Array.from({length:9},(_,i)=>'C01-0'+(i+1)),...Array.from({length:12},(_,i)=>'C02-'+String(i+1).padStart(2,'0'))]);
 assert.deepEqual(trainingSteps.slice(21).map(s=>s.id),firstSteps.slice(6).map(s=>s.id));
 const core=newCore();
 for(const s of trainingSteps.slice(0,21)){
  assert(s.skill&&s.task[0]&&s.task[1].split('\n').length===2,s.id);
  for(const w of [world(core),world(core,{selected:'hand'}),world(core,{visiting:true,position:shop(core)}),world(core,{panel:'ferrum',visiting:true,position:shop(core)})]){
   const p=chapterPrompt(s,w)||s.quick;
   for(const d of ['touch','mouse','pad']){const t=typeof p==='string'?p:p[d];assert(t&&t.length<=62&&!/undefined|NaN|null/.test(t),s.id+' '+d+': '+t);}
  }
 }
});

test('C01: cada leitura exige o resultado, e girar não vale por mover',()=>{
 const core=newCore(),t=make(null,0),w=world(core);
 t.update(w);assert.equal(t.id,'C01-01');
 w.camera.turned=2;w.camera.closer=3;t.update(w);assert.equal(t.id,'C01-01');
 w.camera.turned=0;w.camera.moved=3;t.update(w);assert.equal(t.id,'C01-02'); // só aproximou
 w.camera.farther=1.2;t.update(w);assert.equal(t.id,'C01-03');
 w.camera.turned=.4;t.update(w);assert.equal(t.id,'C01-04');
 w.selection=5;t.update(w);assert.equal(t.id,'C01-04');
 w.selection=expeditionIndex(core);assert(w.selection>=0);t.update(w);assert.equal(t.id,'C01-05');
 w.panel='school';t.update(w);assert.equal(t.id,'C01-05');
 w.panel='inventory';t.update(w);assert.equal(t.id,'C01-06');
 w.panel=null;t.update(w);assert.equal(t.id,'C01-07');
 w.visiting=true;w.position={x:50,z:50};t.update(w);assert.equal(t.id,'C01-08');
 w.mark={x:58,z:50};t.update(w);assert.equal(t.id,'C01-08');
 w.position={x:56.5,z:50};t.update(w);assert.equal(t.id,'C01-09');
 w.visiting=false;t.update(w);assert.equal(t.id,'C02-01');
});

test('C02: de R$ 0 à fornalha, com sobra para acendê-la, recarregando em cada etapa',()=>{
 let core=newCore(),t=make(null,0);t.skipChapter();assert.equal(t.id,'C02-01');
 const w=world(core,{selected:'hand'}),reload=()=>{core=newCore(copy(core.exportState()));w.core=core;t=make(copy(t.save()),t.position);};
 const go=id=>{t.update(w);assert.equal(t.id,id);reload();t.update(w);assert.equal(t.id,id);};
 const A=lessonAmounts;
 go('C02-02');gather(core,'iron',A.iron-1);go('C02-02');gather(core,'iron',1);
 go('C02-03');gather(core,'coal',A.coal);go('C02-04');gather(core,'wood',A.wood);go('C02-05');
 w.panel='inventory';t.update(w);assert.equal(t.id,'C02-06');w.panel=null;go('C02-06');
 w.visiting=true;w.position=shop(core);go('C02-07');
 w.panel='ferrum';go('C02-08');
 const sell=(k,n)=>{const r=core.sellToCompany('ferrum',k,n,w.position);assert(r.ok,r.reason);
  assert.match(chapterPrompt(t.step,w).touch,/^Venda feita/);core.tick(.4);};
 sell('iron',A.sellIron);go('C02-09');
 assert.equal(t.progress(w),0);
 sell('coal',A.sellCoal);t.update(w);assert.equal(t.id,'C02-11'); // saldo conferido sozinho
 assert(core.getCash()>=furnacePrice(core));
 const b=core.buyFromCompany('ferrum','furnace',1,w.position);assert(b.ok,b.reason);go('C02-12');
 w.panel=null;w.visiting=false;go('montar-fornalha');
 assert(core.inv.iron>=5&&core.inv.coal>=1,JSON.stringify(core.inv));
 assert.equal(core.activity().bought.furnace,1);
});

test('C02: vender tudo antes não trava; quem já tem fornalha não vai à loja',()=>{
 const core=newCore(),p=shop(core);gather(core,'iron',10);
 assert(core.sellToCompany('ferrum','iron',10,p).ok);core.tick(.4);
 const t=make({v:1,script:2,active:null,steps:Object.fromEntries(trainingSteps.slice(0,at('C02-08')).map(s=>[s.id,'done']))},2);
 const w=world(core,{visiting:true,position:p,panel:'ferrum'});t.update(w);
 assert.equal(t.id,'C02-08');assert.match(chapterPrompt(t.step,w).touch,/^Colete mais 15 /);
 gather(core,'iron',15);assert.match(chapterPrompt(t.step,w).touch,/^Vender → /);
 core.kit.furnace=1;const u=make(null,0);u.skipChapter();
 const v=world(core,{selected:'hand'});gather(core,'iron',35);gather(core,'coal',20);gather(core,'wood',10);u.update(v);
 v.panel='inventory';u.update(v);v.panel=null;u.update(v);assert.equal(u.id,'montar-fornalha');
 assert.equal(u.save().steps['C02-06'],'off');
});

test('pular capítulo leva ao começo do seguinte e não entrega nada',()=>{
 const core=newCore(),before=copy(core.exportState()),t=make(null,0);
 assert(t.skipChapter());assert.equal(t.id,'C02-01');assert(t.skipChapter());assert.equal(t.id,'montar-fornalha');
 assert.deepEqual(copy(core.exportState()),before);
 while(!t.finished)t.skipChapter();
 assert.equal(t.skipChapter(),false);assert.equal(t.position,20);
});

test('migração: as 21 posições do roteiro 1, com e sem o campo novo, em cópias',()=>{
 for(let n=0;n<=20;n++)for(const withField of [true,false]){
  const raw=withField?{v:1,script:1,active:null,steps:Object.fromEntries(firstSteps.slice(0,n).map((s,i)=>[s.id,i%2?'skipped':'done']))}:undefined,seen=copy(raw??null);
  const t=make(raw,n),want=n===20?null:n>=6?firstSteps[n].id:n>1?'C02-01':n?'C01-02':'C01-01';
  assert.equal(t.id,want,n+' '+withField);
  assert.deepEqual(raw??null,seen);
  assert.equal(t.position,n===20?20:n>=6?n:Math.min(n,2));
  if(withField&&n>1){const s=t.save().steps;assert.equal(s['C01-01'],'done');assert.equal(s['C01-02'],'skipped');assert.equal(s['C01-03'],'off');}
  if(withField&&n>=6){const s=t.save().steps;assert.equal(s['C02-04'],'done');assert.equal(s['C02-11'],'off');}
  const again=make(copy(t.save()),t.position);assert.equal(again.id,t.id);assert.deepEqual(again.save(),t.save());
 }
 // O jogo anterior avançou a partida e devolveu o campo antigo: vale a posição que ele gravou.
 assert.equal(make(make(null,0).save(),9).id,firstSteps[9].id);
});

test('coleta contínua: uma unidade por vez, no ritmo definido, e para quando falha',()=>{
 let ok=true,on=true,n=0;const h=createHoldCollect({collect:()=>{n++;return ok;},depositAt:()=>on});
 h.start(()=>({x:1,z:1}));h.update(holdRules.delay-.01);assert.equal(n,0);assert.equal(h.stop(),0); // toque curto
 h.start(()=>({x:1,z:1}));h.update(holdRules.delay+.001);
 for(let i=0;i<16;i++)h.update(.125);
 assert.equal(n,1+2/holdRules.every);h.update(5);const m=n;h.update(.01);assert.equal(n,m); // quadro longo: uma só
 assert.equal(h.stop(),m);h.update(9);assert.equal(n,m);
 ok=false;h.start(()=>({x:1,z:1}));h.update(1);h.update(9);h.update(9);assert.equal(n,m+1);assert.equal(h.stop(),0);
 on=false;h.start(()=>({x:1,z:1}));h.update(9);assert.equal(n,m+1);
 // Segurar rende o mesmo que tocar, da mesma jazida.
 const a=newCore(),b=newCore(copy(a.exportState())),t=trainingTarget(a,'iron'),left=c=>c.deposits[c.land[c.idx(t.x,t.z)]].n;
 const c=createHoldCollect({collect:p=>a.collect(p.x,p.z).ok,depositAt:()=>true});c.start(()=>t);
 for(let i=0;i<8;i++)c.update(1);for(let i=0;i<8;i++)b.collect(t.x,t.z);
 assert.deepEqual([a.inv.iron,a.activity(),left(a)],[b.inv.iron,b.activity(),left(b)]);
});

test('marca da caminhada: alcançável, na distância certa e em linha reta quando dá',()=>{
 const m=walkMark({x:0,z:0},()=>true,8,{x:0,z:-1});assert.deepEqual([m.x,Math.abs(m.z)],[0,8]);assert(m.z<0);
 const wall=(x,z)=>z>-3,b=walkMark({x:0,z:0},wall,8,{x:0,z:-1});assert(b.z>-3&&Math.abs(Math.hypot(b.x,b.z)-8)<1.5);
 assert.equal(walkMark({x:0,z:0},()=>false,8),null);
 assert.equal(edgeArrow({x:.1,y:.1,z:.5}).seen,true);
 const r=edgeArrow({x:3,y:0,z:.5});assert.deepEqual([r.seen,r.x,Math.abs(r.angle)],[false,.8,0]);
 assert(edgeArrow({x:.2,y:0,z:1.5}).x<0); // atrás da câmera
});
