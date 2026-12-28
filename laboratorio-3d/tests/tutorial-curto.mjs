// Tutorial de 25 etapas e aulas opcionais: roteiro, instruções, saves e ofertas (LAB 0.3.131).
import test from 'node:test';
import assert from 'node:assert/strict';
import {createTraining} from '../training-engine-001.js';
import {createSession} from '../training-session-001.js';
import {trainingScript,scriptFor,tutorialFor} from '../training-script-001.js';
import {required,planB,inTutorial,tutorialAt,createLessons,lessonNeeds,LAST_TUTORIAL_CHAPTER} from '../training-path-001.js';
import {forgePhase} from '../training-logistics-001.js';
import {createGuide} from '../guide-positions-001.js';
import {make,world,player,factory,ticks,said,copy,by,checkTexts,playChapter} from './apoio/treinamento.mjs';

const at=id=>trainingScript.steps.findIndex(s=>s.id===id);
const main=(c,saved,n=saved?by(saved.active).legacy??at(saved.active):0)=>createTraining({...tutorialFor(c),saved,legacyIndex:n});
const session=(c,saved,n)=>{const m=main(c,saved,n);return createSession({main:m,build:()=>createTraining(scriptFor(c)),version:trainingScript.version,saved,optional:n=>n>LAST_TUTORIAL_CHAPTER});};
const old=(c,id,result='done')=>({v:1,script:trainingScript.version,active:id,steps:Object.fromEntries(trainingScript.steps.slice(0,at(id)).map(s=>[s.id,result]))});
const smithy=()=>{for(;;){const guide=createGuide(),c=make(),plan=guide.get(c);if(!plan?.mine||!plan.route)continue;const s=world(c,guide);c.kit.furnace=1;const f=plan.furnace;assert(c.build('furnace',f.x,f.z,f.dir).ok);s.f=f;return s;}};

test('25 etapas, na ordem do roteiro, com os IDs de sempre',()=>{
 assert.equal(required.length,25);assert.equal(new Set([...required,...planB]).size,28);
 const order=required.map(at);assert(order.every((n,i)=>n>=0&&(!i||n>order[i-1])));assert.equal(trainingScript.steps.length,142);
 assert.deepEqual(required.map(tutorialAt),required.map((_,i)=>i+1));assert.deepEqual(planB.map(tutorialAt),[23,24,25]);
 const c=make(),t=main(c);assert.equal(t.id,'C01-01');const seen=[];while(t.id){seen.push(t.id);t.skip(t.id);t.update({core:c,view:{lines:{route:true}}});}
 assert(t.finished);assert(seen.every(inTutorial));assert.equal(t.legacy,20);assert.equal(Object.keys(t.save().steps).length,142);
});
test('ciclo guiado: seguir só as fases leva de 6 ferros à mineradora, sem parar',()=>{
 const s=smithy(),{c,w,v,f}=s,p=player(s),t=main(c,old(c,'C04-03'));Object.assign(c.inv,{iron:4,coal:6,plate:6});assert.equal(t.id,'C04-03');
 const phases=new Set();t.update(w);
 for(let g=0;t.id!=='C04-06';g++){
  assert(g<900,t.id+' preso em '+forgePhase(w)+' '+JSON.stringify(c.inv));const step=t.step,k=t.id==='C04-05'&&c.getCash()>=c.companyPrice('ferrum','mine',1)?'buy':forgePhase(w);phases.add(k);
  const text=said(step,w);assert(text&&text.length<=95&&!/undefined|NaN/.test(text),text);
  if(k==='buy'){assert.equal(step.target(w),'ferrum');assert(c.buyFromCompany('ferrum','mine',1,p.visit('ferrum')).ok);s.back();}
  else if(k==='sell'){assert.equal(step.seller(w),'ferrum');p.sell('ferrum','plate',c.inv.plate-6);assert(c.inv.plate>=6,'a reserva das esteiras fica');s.back();}
  else if(k==='smelt'){v.tool=step.tool(w);const m=c.grid[c.idx(f.x,f.z)];if(v.tool==='hand')c.collect(f.x,f.z);else{if(c.inv.iron)c.feed(f.x,f.z,'iron',Math.min(10,c.inv.iron));if(c.inv.coal&&(m.buf.coal||0)<1)c.feed(f.x,f.z,'coal',1);}ticks(c,4);}
  else{assert.equal(step.target(w),k);v.tool=step.tool(w);assert.equal(v.tool,'hand');p.collect(k,1);}
  t.update(w);
 }
 assert.deepEqual([...phases].sort(),['buy','coal','iron','sell','smelt']);assert.equal(t.status('C04-05'),'done');
});
test('instruções das etapas reunidas: posição, giro, recolher e os dois pontos da esteira',()=>{
 const s=smithy(),{w,v,c,f}=s;let step=by('C04-10');c.kit.mine=1;const m=s.L().spot;assert(c.build('mine',m.x,m.z,m.dir).ok);Object.assign(c.inv,{wood:9,plate:9});v.tool='belt';
 assert.match(said(step,w),/em 1/);v.start='feed';assert.match(said(step,w),/em 2/);
 s.back();step=by('C03-13');v.screen='machine';v.machine='furnace';Object.assign(c.inv,{iron:6,coal:2});c.feed(f.x,f.z,'iron',6);c.feed(f.x,f.z,'coal',2);c.tick();assert.match(said(step,w),/Fundindo/);ticks(c,20);assert.match(said(step,w),/Recolher/);
 const e=world(make());step=by('C03-06');Object.assign(e.v,{tool:'furnace',spot:{x:5,z:5,dir:1},pending:{type:'furnace',x:5,z:5,dir:0,reason:null}});
 assert.match(said(step,e.w),/Girar/);assert.deepEqual(step.focus(e.w),['#previewRotate']);e.v.pending.dir=1;assert.match(said(step,e.w),/Construir/);
 for(const id of ['C03-01','C03-02','C03-06'])assert.match(said(by(id),{...e.w,get view(){return {...e.w.view,tool:'inspect',visiting:true};}}),/Voltar ao mapa/,id);
 checkTexts(s,required.map(by).filter(x=>x.prompt),['ferrum','inventory'],['furnace','mine']);
});
test('saves anteriores: quem passou do tutorial termina; quem está no meio segue na etapa certa',()=>{
 const c=make();
 for(const [from,to] of [['C01-05','C02-01'],['C02-04','C02-06'],['C03-04','C03-06'],['C04-01','C04-03'],['C04-12','C04-15'],['C03-08','C03-08']]){const t=main(c,old(c,from));assert.equal(t.id,to,from);assert.equal(t.interrupted,from===to?null:by(from).chapter);}
 for(const id of ['C05-03','C08-06','C11-02']){const t=session(c,old(c,id));assert(t.main.finished,id);assert.equal(t.main.interrupted,by(id).chapter);assert.equal(t.id,null);
  const state=n=>t.chapters().find(x=>x.n===n).state;assert.equal(state(1),'done');assert.equal(state(by(id).chapter),'paused');
  // O mesmo registro serve ao motor sem tutorial curto, como nas versões anteriores.
  const back=createTraining({...scriptFor(c),saved:copy(t.save()),legacyIndex:t.legacy});assert(back.finished);assert.equal(back.status('C01-01'),'done');}
 assert.equal(main(c,undefined,19).interrupted,5);assert.equal(main(c,undefined,20).interrupted,null);assert(main(c,undefined,20).finished);
 const kept=session(c,{...old(c,'C05-03'),paused:true});assert(!kept.pending);assert(kept.startChapter(8));assert.match(kept.id,/^C08/);
});
test('aulas: oferecidas uma vez, quando o assunto aparece, e lembradas no save',()=>{
 const c=make(undefined,{progression:true}),s=world(c),{w}=s;let o=createLessons({});const ch=[5,6,7,8,9,10,11].map(n=>({n,state:'new'})),offer=()=>{o.scan(w);return o.offer(w,ch);};
 assert.equal(offer(),null);c.kit.assembler=1;assert.equal(offer(),8);
 o=createLessons(copy(o.save()));assert.equal(offer(),8,'continua depois de recarregar');o.dismiss(8);assert.equal(offer(),null);
 o=createLessons(copy(o.save()));assert.equal(offer(),null,'recusada não volta');
 c.kit.generator=1;assert.equal(offer(),9);ch[4].state='done';assert.equal(offer(),null,'aula feita não é oferecida');
 s.v.screen='regions';assert.equal(offer(),null,'abrir o mapa não oferece a aula');s.v.item='3';assert.equal(offer(),10);
 // Save anterior às aulas: o que já é usado não vira oferta; a aula em curso, sim.
 o=createLessons(undefined);assert.equal(offer(),null);o=createLessons(undefined,8);assert.equal(offer(),8);
 for(const bad of [7,[],{5:'x',99:'new'}]){o=createLessons(bad);assert.doesNotThrow(offer);}
});
test('pré-requisitos: Contratos pede o depósito; Operação independente pede o gerador',()=>{
 const f=factory();assert.equal(lessonNeeds(6,f.w),null);assert.equal(lessonNeeds(11,f.w),9);
 const s=smithy();assert.equal(lessonNeeds(6,s.w),5);
 const o=createLessons({});o.scan(s.w);const ch=[{n:5,state:'new'},{n:6,state:'new'}];assert.equal(o.offer(s.w,ch),5);o.dismiss(5);assert.equal(o.offer(s.w,ch),null);
});
test('cada aula pode ser feita sem as anteriores, logo depois do tutorial',()=>{
 for(const n of [6,8,9,10]){
  const s=factory(),t=session(s.c,undefined,20);assert(t.main.finished);
  if(n>6){const q=s.c.coords(s.D().store);assert(s.c.removeAt(q.x,q.z).ok);assert.equal(s.D().store,null);}
  assert(t.startChapter(n));
  playChapter(s,t,n);assert.equal(t.extra,null,String(n));assert.equal(t.chapters().find(c=>c.n===n).state,'done',String(n));
 }
});
