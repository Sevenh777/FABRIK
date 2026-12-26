// Pausar, retomar capítulos pulados ou não vistos e estados da Central.
import test from 'node:test';
import assert from 'node:assert/strict';
import {createTraining} from '../training-engine-001.js';
import {createSession} from '../training-session-001.js';
import {copy,factory,playChapter,engine} from './apoio/treinamento.mjs';

const steps=[1,1,2,2,3].map((chapter,n)=>({id:'S'+n,chapter,goal:1,read:w=>w[n]||0}));
const build=()=>createTraining({steps,version:7}),session=saved=>{const main=createTraining({steps,version:7,saved,legacyIndex:undefined});if(saved)main.restore(saved);return createSession({main,build,version:7,saved});};
const states=s=>s.chapters().map(c=>c.state).join();
test('pausa: nada fica ativo, nada avança e a retomada volta à mesma etapa',()=>{
 const s=session();s.update({0:1});assert.equal(s.id,'S1');assert(s.pause());
 assert.deepEqual([s.id,s.step,s.chapter,s.finished,s.is('S1')],[null,null,null,true,false]);assert.deepEqual(s.update({0:1,1:1}),[]);assert(!s.skip('S1'));assert(s.pending);assert.equal(s.current,1);assert(s.reached('S1'));
 const back=session(copy(s.save()));assert(back.paused);back.resume();assert.equal(back.id,'S1');assert.equal(back.save().paused,undefined);
});
test('capítulo pulado é retomado sem perder o lugar do roteiro',()=>{
 const s=session();s.skipChapter(1);s.update({});assert.equal(s.id,'S2');assert.equal(states(s),'skipped,active,locked');
 assert(!s.startChapter(2),'o ativo não é retomado');assert(!s.startChapter(3),'nem o que está por vir');assert(s.startChapter(1));assert.equal(s.id,'S0');assert.equal(s.extra,1);
 s.update({0:1});assert.equal(s.id,'S1');
 const back=session(copy(s.save()));assert.equal(back.extra,1);assert.equal(back.id,'S1');assert.equal(back.index,2,'o roteiro principal não mudou');
 s.update({0:1,1:1});assert.equal(s.extra,null);assert.equal(s.id,'S2');assert.equal(states(s),'done,active,locked');assert.equal(s.save().extra,undefined);
});
test('largar o capítulo retomado, ou pular de novo, não piora o que já estava feito',()=>{
 const s=session();s.update({0:1});s.skipChapter(1);s.startChapter(1);assert.equal(s.id,'S0');s.skipChapter(1);assert.equal(s.extra,null);assert.equal(s.status('S0'),'known');assert.equal(s.status('S1'),'skipped');
 s.startChapter(1);s.leaveChapter();assert.equal(s.id,'S2');assert.equal(states(s),'skipped,active,locked');
});
test('outro tema em curso segura o roteiro; um registro inválido é ignorado',()=>{
 const s=session();let on=true;s.holdWhile(()=>on);assert.equal(s.id,null);on=false;assert.equal(s.id,'S0');
 const base=createTraining({steps,version:7}).save();for(const extra of [{chapter:9},{chapter:3},{},7,{chapter:1,v:1}])assert.equal(session({...base,extra}).extra,null);
});
test('partida antiga concluída: capítulos novos disponíveis, sem obrigação',()=>{
 const f=factory(),main=engine(f.c,undefined,99),s=createSession({main,build:()=>engine(f.c,undefined,0),version:main.save().script});
 assert(s.finished);const list=s.chapters();assert.equal(list.length,11);assert(!list.some(c=>['active','locked'].includes(c.state)));assert(list.filter(c=>c.state==='new').length>=6,JSON.stringify(list));
 assert.equal(s.id,null);assert(s.startChapter(6));assert.match(s.id,/^C06/);
 playChapter(f,s,6);assert.equal(s.extra,null);assert.equal(s.chapters().find(c=>c.n===6).state,'done');assert(s.finished);
 const again=engine(f.c,undefined,0);again.restore(copy(s.save()));assert(again.finished,'o motor anterior lê o mesmo save');
});
