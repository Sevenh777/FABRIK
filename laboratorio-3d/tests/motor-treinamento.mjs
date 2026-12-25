// Motor do treinamento (Fase 06.2): roteiro com IDs, validação, save, migração e dispositivo.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {trainingTasks} from '../training-002.js';
import {trainingSteps,SCRIPT_VERSION,forDevice} from '../training-script-001.js';
import {trainingSteps as currentSteps} from '../training-script-002.js';
import {createTraining,entryChapter} from '../training-engine-001.js';
import {createInputDevice} from '../input-device-001.js';
import {buildSaveFile,serializeSaveFile,parseSaveFile} from '../save-transfer-001.js';

const copy=x=>JSON.parse(JSON.stringify(x));
const real=(saved,legacyIndex)=>createTraining({version:SCRIPT_VERSION,saved,legacyIndex,
 steps:trainingSteps.map((s,i)=>({...s,goal:trainingTasks[i][3]||1,read:x=>trainingTasks[i][2](x.core,x.pan,x.zoom)}))});
// Roteiro curto e controlado para as regras do motor.
const short=(saved,legacyIndex,extra={})=>createTraining({version:1,saved,legacyIndex,steps:[
 {id:'a',read:w=>w.a},{id:'b',goal:3,since:true,read:w=>w.b},{id:'c',read:w=>w.c,applies:w=>!w.noC},{id:'d',read:w=>w.d}],...extra});
const zero=extra=>({a:0,b:0,c:0,d:0,...extra});

test('roteiro: um ID único e uma aula por etapa, na ordem das leituras',()=>{
 assert.equal(trainingSteps.length,trainingTasks.length);
 assert.equal(new Set(trainingSteps.map(s=>s.id)).size,trainingSteps.length);
 // IDs gravados em saves: mudar esta lista quebra partidas.
 assert.deepEqual(trainingSteps.map(s=>s.id),['camera-mover','camera-zoom','coletar-madeira','coletar-pedra','coletar-ferro','coletar-carvao','montar-fornalha','fornalha-minerio','fornalha-carvao','primeiro-ferro','recolher-ferro','reservar-ferro','engrenagem','comprar-mineradora','montar-mineradora','ligar-mineradora','esteira-fornalha','conferir-linha','esteira-expedicao','entrega-timber']);
 for(const s of trainingSteps){assert(Number.isInteger(s.lesson),s.id);assert(s.quick||s.delivery,s.id);}
 const gear=createFabrik3DCore({empty:true,size:192});
 for(const [id,k,n] of [['coletar-madeira','wood',10],['coletar-pedra','stone',10],['coletar-ferro','iron',25],['coletar-carvao','coal',20]]){
  gear.inv[k]=n;
  const i=trainingSteps.findIndex(s=>s.id===id);
  assert(trainingTasks[i][2](gear)>=trainingTasks[i][3],id+' lê o recurso certo');
 }
});

test('interface: nenhuma etapa é identificada por número',()=>{
 const html=readFileSync(new URL('../construcao-01.html',import.meta.url),'utf8');
 assert.doesNotMatch(html,/training\.index\s*[<>=!]/);
 assert.doesNotMatch(html,/trainingTasks\[\d/);
 const ids=new Set(currentSteps.map(s=>s.id)),used=[...html.matchAll(/training\.(?:is|reached)\('([^']+)'/g)].map(m=>m[1]);
 assert(used.length>8);for(const id of used)assert(ids.has(id),id);
});

test('validação é idempotente e separa concluída, reconhecida, pulada e não aplicável',()=>{
 const t=short(),w=zero();
 assert.deepEqual(t.update(w),[]);assert.deepEqual(t.update(w),[]);
 assert.equal(t.id,'a');assert.equal(t.status('b'),'locked');assert.equal(t.status('x'),null);
 w.a=1;assert.deepEqual(t.update(w),[['a','done']]);assert.deepEqual(t.update(w),[]);
 assert(!t.skip('a')&&!t.skip('d'),'só a etapa ativa pode ser pulada');assert(t.skip('b'));
 w.noC=true;w.d=1;
 assert.deepEqual(t.update(w),[['c','off'],['d','known']]);
 assert(t.finished);assert.equal(t.id,null);assert.deepEqual(t.update(w),[]);assert(!t.skip(null));
 assert.deepEqual(t.save().steps,{a:'done',b:'skipped',c:'off',d:'known'});
 assert.throws(()=>t.reached('x'));
 t.reset();assert.equal(t.index,0);
});

test('contagem parte do que já existia e sobrevive a recarregar no meio da etapa',()=>{
 const t=short(),w=zero({a:1,b:50});
 t.update(w);assert.equal(t.id,'b');assert.equal(t.progress(w),0,'o que já existia não conta');
 w.b=52;t.update(w);assert.equal(t.progress(w),2);
 const loaded=short(copy(t.save()),t.index);
 assert.equal(loaded.progress(w),2);loaded.update(w);assert.equal(loaded.progress(w),2,'recarregar não perde nem duplica');
 assert.deepEqual(loaded.save(),t.save());
 w.b=10;loaded.update(w);assert.equal(loaded.progress(w),0,'contador reiniciado');
 w.b=13;assert.deepEqual(loaded.update(w),[['b','done']]);
});

test('progresso inválido, de outra versão ou divergente cai no índice, sem erro',()=>{
 const good=short();good.update(zero({a:1}));const s=good.save();
 assert.equal(short(copy(s),1).id,'b');
 const bad=[null,7,'x',[],{},{...s,v:2},{...s,script:9},{...s,steps:{b:'done'}},{...s,steps:{a:'nada'}},{...s,steps:[]},
  {...s,active:'d'},{...s,from:-1},{...s,from:'2'},{...s,active:null,from:3},{...s,steps:{a:'done',x:'done'}},{...s,steps:{...s.steps,b:'done',c:'done',d:'done',e:'done'}}];
 for(const b of bad){const t=short(b,1);assert.equal(t.id,'b',JSON.stringify(b));assert.equal(t.status('a'),'done');}
 assert.equal(short(copy(s),3).id,'d','índice gravado por uma versão anterior tem preferência');
 for(const i of [-3,undefined,1.5,NaN])assert.equal(short(undefined,i).index,0);
 assert(short(undefined,99).finished);
});

// Cópias de um save no formato da 0.3.107: sem o campo "training".
const camera={position:[110,20,110],target:[96,0,96]};
const oldState=n=>({schema:1,savedAt:1,core:createFabrik3DCore({empty:true,size:192}).exportState(),trainingStep:n,trainingPan:n>0,trainingZoom:n>1,camera});
const parse=state=>parseSaveFile(serializeSaveFile(buildSaveFile(state,{labVersion:'0.3.107'})),{trainingTaskCount:trainingTasks.length,createCore:createFabrik3DCore});

test('migração: cópias de saves antigos nas posições 0 a 20 continuam na mesma etapa',()=>{
 const base=oldState(0);
 for(let n=0;n<=20;n++){
  const original={...copy(base),trainingStep:n},before=JSON.stringify(original);
  const s=parse(original);assert(s.ok,s.error);
  const state=s.file.state,t=real(state.training,state.trainingStep);
  assert.equal(t.index,n);assert.equal(t.id,trainingSteps[n]?.id??null);assert.equal(t.finished,n===20);
  assert.equal(JSON.stringify(original),before,'a cópia não é alterada');
  // Grava no formato novo, exporta, importa e abre de novo.
  const next={...state,trainingStep:t.index,training:t.save()},again=parse(next);
  assert(again.ok,again.error);
  const r=real(again.file.state.training,again.file.state.trainingStep);
  assert.equal(r.id,t.id);assert.deepEqual(r.save(),t.save());
  assert.deepEqual(again.file.state.core,state.core,'a fábrica não muda');
  // A 0.3.107 só exige o índice, que segue válido.
  assert(Number.isInteger(next.trainingStep)&&next.trainingStep===n);
 }
});

test('migração: o mundo real decide o que já está feito e nada é refeito',()=>{
 const s=oldState(2);s.core.inv.wood=10;s.core.inv.stone=10;
 const core=createFabrik3DCore({empty:true,size:192,state:s.core}),t=real(undefined,2),before=JSON.stringify(core.exportState());
 assert.deepEqual(t.update({core,pan:true,zoom:true}),[['coletar-madeira','known'],['coletar-pedra','known']]);
 assert.equal(t.id,'coletar-ferro');
 assert.equal(JSON.stringify(core.exportState()),before,'validar não altera a partida');
});

test('capítulo de entrada segue a tabela aprovada; quem concluiu continua concluído',()=>{
 const at=(n,o)=>entryChapter(real(undefined,n),o);
 assert.deepEqual(Array.from({length:21},(_,n)=>at(n)),[1,1,2,2,2,2,3,3,3,3,3,4,4,4,4,4,4,4,4,5,null]);
 assert.equal(at(19,{orderAccepted:true}),6);assert.equal(at(18,{orderAccepted:true}),4);
});

test('dispositivo: vale o último usado, sem eventos sintéticos nem teclado virtual',()=>{
 const on={},changes=[];
 const d=createInputDevice({target:{addEventListener:(k,fn)=>on[k]=fn},coarse:true,onChange:k=>changes.push(k)});
 assert.equal(d.kind,'touch');
 on.pointerdown({pointerType:'touch'});assert.deepEqual(changes,[]);
 on.pointerdown({pointerType:'mouse',isTrusted:false});assert.equal(d.kind,'touch');
 on.keydown({target:{closest:()=>({})}});assert.equal(d.kind,'touch','campo de texto');
 on.keydown({target:{closest:()=>null}});assert.equal(d.kind,'mouse');
 d.use('pad');d.use('pad');on.pointerdown({pointerType:'pen'});on.wheel({});
 assert.deepEqual(changes,['mouse','pad','touch','mouse']);
});

test('textos: só o gesto muda, e nenhum gesto de toque sobra no mouse ou no controle',()=>{
 for(const s of trainingSteps.filter(s=>s.quick))for(const d of ['touch','mouse','pad']){
  const text=forDevice(s.quick,d);assert(text.length>8,s.id);
  if(d!=='touch')assert.doesNotMatch(text,/\btoques?\b|\bdedos?\b/i,s.id+' '+d);
  if(d==='pad')assert.doesNotMatch(text,/\bcliques?\b|mouse/i,s.id);
 }
 for(const [,text] of trainingTasks)for(const d of ['mouse','pad'])assert.doesNotMatch(forDevice(text,d),/\btoques? (?!uma)|cada pressione|um pressione/i);
 assert.equal(forDevice('Toque duas vezes na fornalha.','pad'),'Pressione A duas vezes na fornalha.');
 assert.equal(forDevice('Deixe a jazida livre e confirme em ✓.','pad'),'Deixe a jazida livre e confirme com RT.');
 assert.equal(forDevice('Toque nas pedras'),'Toque nas pedras');assert.equal(forDevice(undefined,'pad'),'');
});
