// Partida integral: de R$ 0 em mapa novo, pelo tutorial de 28 etapas e por todas as aulas até C11, só com ações reais,
// passando pelo arquivo de save entre os capítulos. Nenhum item, dinheiro ou equipamento é dado.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createTraining} from '../training-engine-001.js';
import {createSession} from '../training-session-001.js';
import {createMicro,topics} from '../training-micro-001.js';
import {trainingScript,scriptFor,tutorialFor} from '../training-script-001.js';
import {required,lessonNeeds,LAST_TUTORIAL_CHAPTER} from '../training-path-001.js';
import {trainingTasks} from '../training-002.js';
import {createGuide} from '../guide-positions-001.js';
import {buildSaveFile,serializeSaveFile,parseSaveFile} from '../save-transfer-001.js';
import {expedition} from '../training-chapters-001.js';
import {actions as later,make as raw,world,player,ticks,said,copy} from './apoio/treinamento.mjs';
import {follow} from './apoio/proximo-passo.mjs';

const make=state=>raw(state,{progression:true,upkeep:undefined});
const furnace=s=>s.L().furnace,burn=(s,p,i,n=20)=>{const q=s.c.coords(i);p.need('coal',n);for(let k=n;k&&!s.c.feed(q.x,q.z,'coal',k);)k--;};
// Funde n ferros à mão na única fornalha.
function smelt(s,p,n){
 const {c}=s,i=furnace(s),q=c.coords(i),m=c.grid[i];
 for(let g=0;c.inv.plate<n;g++){assert(g<400,'fundição parada: '+m.status);if((m.buf.iron||0)<2){p.need('iron',8);c.feed(q.x,q.z,'iron',8);}if((m.buf.coal||0)<2){p.need('coal',4);c.feed(q.x,q.z,'coal',4);}ticks(c,8);if(m.out.plate)c.collect(q.x,q.z);}
}
const line=(s,p,path)=>{const {c}=s,n=path.filter(q=>!c.grid[c.idx(q.x,q.z)]).length;p.need('wood',n);if(c.inv.plate<n)smelt(s,p,n);const r=c.buildBeltPath(path,0);assert(r.ok,r.reason);};
const first={
 'C01-01':s=>{s.w.pan=true;},'C01-02':s=>{s.w.zoom=true;},'C01-03':s=>{s.v.turn=.6;},'C01-04':s=>{s.v.selected=expedition(s.c);},'C01-05':s=>{s.v.screen='inventory';},'C01-06':s=>{s.v.screen=null;},
 'C01-07':s=>{s.v.visiting=true;},'C01-08':s=>{s.v.mark={distance:1.4,side:'à frente'};},'C01-09':s=>{s.v.visiting=false;},
 'C02-01':s=>{s.v.tool='hand';},'C02-02':(s,p)=>p.collect('iron',35),'C02-03':(s,p)=>p.collect('coal',20),'C02-04':(s,p)=>p.collect('wood',10),
 'C02-05':s=>{s.v.screen='inventory';},'C02-06':(s,p)=>{p.visit('ferrum');s.v.screen=null;},'C02-07':s=>{s.v.screen='ferrum';},
 'C02-08':(s,p)=>{p.sell('ferrum','iron',25);s.v.tab='sell';s.c.tick();},'C02-09':(s,p)=>{p.sell('ferrum','coal',12);s.v.tab='sell';s.c.tick();},'C02-10':s=>{s.v.tab='buy';},
 'C02-11':(s,p)=>{assert(s.c.buyFromCompany('ferrum','furnace',1,p.visit('ferrum')).ok);},'C02-12':s=>s.back(),
 'C03-01':s=>{s.v.screen='build';},'C03-02':s=>{s.back();s.v.tool='furnace';s.v.spot=s.plan.furnace;},'C03-03':s=>{const f=s.plan.furnace;s.v.pending={type:'furnace',x:f.x,z:f.z,dir:(f.dir+3)%4};},
 'C03-04':s=>{s.v.port='out';},'C03-05':s=>{s.v.pending.dir=s.plan.furnace.dir;},'C03-06':(s,p)=>{p.need('wood',0);const f=s.plan.furnace;assert(s.c.build('furnace',f.x,f.z,f.dir).ok);s.back();},
 'C03-07':s=>{Object.assign(s.v,{screen:'machine',machine:'furnace',open:furnace(s)});},'C03-08':(s,p)=>{p.need('iron',6);const q=s.c.coords(furnace(s));s.c.feed(q.x,q.z,'iron',6);},
 'C03-09':s=>{ticks(s.c,5);s.v.stateRead=true;},'C03-10':(s,p)=>{const q=s.c.coords(furnace(s));p.need('coal',2);s.c.feed(q.x,q.z,'coal',2);},'C03-11':s=>{for(let i=0;i<40&&!s.c.counters().produced.plate;i++)s.c.tick();},
 'C03-12':s=>{s.v.screen=null;s.v.tool='hand';},'C03-13':s=>{ticks(s.c,80);const q=s.c.coords(furnace(s));assert(s.c.collect(q.x,q.z).ok);},
 'C04-01':(s,p)=>{s.back();p.need('iron',16);p.need('coal',4);},'C04-02':(s,p)=>smelt(s,p,s.c.inv.plate+16),'C04-03':(s,p)=>{p.sell('ferrum','plate',10);ticks(s.c,2);},
 'C04-04':(s,p)=>{for(let g=0;s.c.getCash()<s.c.companyPrice('ferrum','mine',1);g++){assert(g<40);smelt(s,p,10);p.sell('ferrum','plate',s.c.inv.plate);ticks(s.c,2);}},
 'C04-05':(s,p)=>{assert(s.c.buyFromCompany('ferrum','mine',1,p.visit('ferrum')).ok);},'C04-06':(s,p)=>{s.back();const m=s.L().spot;p.build('mine',m);},
 'C04-07':(s,p)=>burn(s,p,s.L().miner),'C04-08':(s,p)=>{smelt(s,p,3);p.need('wood',3);s.v.tool='belt';},'C04-09':s=>{s.v.start='feed';},
 'C04-10':(s,p)=>{s.v.start=null;line(s,p,s.L().feed.path);s.v.tool='inspect';},'C04-11':(s,p)=>burn(s,p,furnace(s)),'C04-12':s=>{for(let i=0;i<400&&!s.c.tutorialStatus().ironDelivered;i++)s.c.tick();},
 'C04-13':(s,p)=>{for(let i=0;i<800&&s.c.grid[furnace(s)].status!=='Saída bloqueada';i++){if(i%100===99)p.refuel();s.c.tick();}Object.assign(s.v,{screen:'machine',machine:'furnace',open:furnace(s),stateRead:true});},
 'C04-14':(s,p,t)=>{s.back();const q=s.c.coords(furnace(s));for(let g=0;s.c.inv.plate<t.goal(s.w);g++){assert(g<200);p.refuel();ticks(s.c,20);s.c.collect(q.x,q.z);}},'C04-15':(s,p,t)=>p.need('wood',t.goal(s.w)),
 'C04-22':(s,p)=>{s.back();p.need('wood',4);const h=s.L().hub;assert(h,'sem lugar para o depósito');p.build('storage',h);},
 'C04-23':(s,p,t)=>{const q=s.c.coords(s.L().sale.depot);for(let g=0;s.c.inv.plate<t.goal(s.w);g++){assert(g<200);p.refuel();ticks(s.c,20);s.c.transferStorage(q.x,q.z,'plate',Infinity,true);}},
 'C04-24':s=>{const q=s.c.coords(s.L().sale.depot);assert(s.c.setStorageKeep(q.x,q.z,20));assert(s.c.setStorageExport(q.x,q.z,true));},
 'C04-16':(s,p)=>{line(s,p,s.L().sale.path);},'C04-17':(s,p)=>{for(let g=0;g<80&&!s.c.counters().sold.auto.plate;g++)p.wait(50);},
 'C04-18':(s,p)=>{burn(s,p,s.L().miner);burn(s,p,furnace(s));},
 'C05-01':(s,p)=>{p.need('wood',4);p.need('stone',5);},'C05-02':(s,p)=>p.build('storage',s.D().place),'C05-03':(s,p)=>p.open(s.D().store),
 'C05-06':(s,p)=>{assert.equal(p.store(s.D().store,'stone',5),5);},
 'C05-07':s=>{const q=s.c.coords(s.D().store);assert.equal(s.c.transferStorage(q.x,q.z,'stone',5,true,{position:q}),5);s.v.withdrawn.stone=5;},
 'C05-08':s=>{const q=s.c.coords(s.D().store);assert(s.c.setStorageExport(q.x,q.z,true));assert(s.c.setStorageExport(q.x,q.z,false));s.v.exportOff=s.D().store;},'C05-09':s=>s.back(),
};
const acts={...first,...later};
// Tutorial de 28 etapas: as que juntam o que antes eram várias.
const tutorial={...acts,
 'C02-06':(s,p)=>p.visit('ferrum'),'C03-06':s=>{const f=s.plan.furnace;assert(s.c.build('furnace',f.x,f.z,f.dir).ok);s.back();},
 'C03-01':s=>{s.back();s.v.screen='build';},
 'C04-03':(s,p)=>{s.back();smelt(s,p,22);p.sell('ferrum','plate',16);ticks(s.c,2);s.v.screen='ferrum';},
 'C04-05':(s,p)=>{acts['C04-04'](s,p);acts['C04-05'](s,p);},
 'C04-10':(s,p)=>{smelt(s,p,3);acts['C04-10'](s,p);},'C04-11':(s,p)=>{s.back();burn(s,p,furnace(s));},
};
const engine=(c,saved)=>{const main=createTraining({...tutorialFor(c),saved});if(saved)main.restore(saved);return createSession({main,build:()=>createTraining(scriptFor(c)),version:trainingScript.version,saved,optional:n=>n>LAST_TUTORIAL_CHAPTER});};
// Grava e reabre pelo formato de arquivo do jogo.
function reopen(s,t,micro){
 const state={schema:1,savedAt:1,camera:{position:[110,20,110],target:[96,0,96]},core:s.c.exportState(),trainingStep:t.legacy,trainingPan:true,trainingZoom:true,training:{...t.save(),plan:s.guide.save(),auto:s.w.autonomy.save(),micro:micro.save()}};
 const r=parseSaveFile(serializeSaveFile(buildSaveFile(state,{labVersion:'0.3.122'})),{trainingTaskCount:trainingTasks.length,createCore:createFabrik3DCore});assert(r.ok,r.error);
 const f=r.file.state,next=world(make(copy(f.core)),createGuide(f.training.plan));Object.assign(next,{plan:s.plan,second:s.second});
 // electricOn e o texto de situação da TIMBER são refeitos ao carregar.
 const still=c=>JSON.parse(JSON.stringify(c.exportState(),(k,v)=>k==='electricOn'?undefined:v?.type==='lumberyard'?{...v,status:''}:v));assert.deepEqual(still(next.c),still(s.c),'a fábrica volta igual');
 return [next,engine(next.c,f.training),createMicro(f.training.micro)];
}
function play(lessons=true){
 let c,guide,plan;for(let n=0;;n++){assert(n<200);c=make();guide=createGuide();plan=guide.get(c);if(!plan?.mine||!plan.route)continue;break;}
 let s=world(c,guide);s.plan=plan;s.w.pan=s.w.zoom=false;let t=engine(c),micro=createMicro({v:1,state:{}}),p=player(s),n=1,done=null;const seen=[];
 assert.equal(c.getCash(),0);assert.equal(Object.values(c.inv).reduce((a,b)=>a+b,0),0);
 t.update(s.w);
 for(let g=0,next=[5,8,9,10,11];t.step||next.length;g++){
  if(!t.step){ // aulas, na ordem em que o assunto costuma aparecer
   if(g&&!done)done={cash:s.c.getCash(),steps:seen.length,min:s.c.getClock()*.4/60};
   if(!lessons)return {s,c:s.c,p,done};
   s.back();[s,t,micro]=reopen(s,t,micro);p=player(s);n=next.shift();assert.equal(lessonNeeds(n,s.w),null);assert(t.startChapter(n),'aula '+n);if(n===11)s.w.autonomy.observe(s.c);t.update(s.w);continue;
  }
  assert(g<200);const id=t.id,cash=s.c.getCash(),act=(t.extra?acts:tutorial)[id];assert(act,'sem ação para '+id);
  try{act(s,p,t);}catch(e){e.message=id+': '+e.message;throw e;}
  if(t.step?.chapter===11)s.w.autonomy.observe(s.c,t.id==='C11-05');
  t.update(s.w);micro.scan(s.w);assert.notEqual(t.id,id,id+' não terminou · '+said(t.step??{prompt:()=>''},s.w)+' · '+cash);seen.push(id);s.v.read=null;s.v.withdrawn={};s.v.stateRead=false;
  if(t.step&&!t.extra&&t.step.chapter!==n){n=t.step.chapter;s.back();[s,t,micro]=reopen(s,t,micro);p=player(s);t.update(s.w);}
 }
 return {s,t,micro,seen,done};
}
test('de R$ 0 ao fim das aulas, com save entre os capítulos e tudo pago pela própria fábrica',()=>{
 let r;for(let tries=0;!r;tries++)try{r=play();}catch(e){if(tries>=2||!/^C(04-06|04-1|05-02|09-05|11-01|11-03)/.test(e.message))throw e;} // mapa sem lugar para o jogador automático
 const {s,t,micro,seen,done}=r;
 assert(seen.slice(0,done.steps).every(id=>required.includes(id)));assert(done.steps>=26,'quem já tem carvão na fornalha não refaz essa etapa');assert(required.every(id=>['done','known'].includes(t.status(id))));
 assert(t.finished);assert.equal(t.index,145);// Os contratos ainda não abriram ao passar por C06: o capítulo não se aplica e não trava os seguintes.
 assert.deepEqual(t.chapters().filter(c=>c.state!=='done').map(c=>c.n),[6,7]);assert(t.chapters().every(c=>c.state==='done'||c.state==='off'));
 assert(!trainingScript.steps.some(x=>t.status(x.id)==='skipped'));
 assert(seen.length>75,seen.length+' etapas jogadas');assert(s.c.getCash()>0);
 // Depois do roteiro, os temas encontrados no caminho ficam disponíveis, um por vez.
 assert(micro.list().filter(x=>x.state==='new').length<=topics.length);
 console.log('    fim do tutorial:',done.steps,'etapas ·',done.min.toFixed(1),'min simulados · R$',done.cash);
 console.log('   ',seen.length,'etapas jogadas · saldo final R$',s.c.getCash(),'·',Math.round(s.c.getClock()*.4/60),'min simulados · produtos vendidos:',s.c.varietyStatus().sold,'· linhas:',s.c.varietyStatus().lines,'· contratos:',s.c.varietyStatus().contracts,'· temas encontrados:',micro.list().filter(x=>x.state==='new').map(x=>x.id).join(' '));
});
test('de R$ 0 aos contratos: o tutorial e depois só o que o cartão pede',()=>{
 let r,f;for(let n=0;!r;n++){
  assert(n<10,'nenhum mapa com lugar para o jogador automático');
  try{f=play(false);}catch(e){if(!/^C(04-06|04-1)/.test(e.message))throw e;continue;}
  f.s.back();assert(!f.s.c.varietyStatus().contracts);r=follow(f);
 }
 const c=f.s.c;assert(c.varietyStatus().contracts);
 console.log('    tutorial:',f.done.min.toFixed(1),'min · R$',f.done.cash,'· depois, até os contratos:',r.min.toFixed(1),'min · R$',c.getCash());
});
