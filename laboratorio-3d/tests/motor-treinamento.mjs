// Motor do treinamento (Fases 06.2 a 06.4): roteiro com IDs, validação, save, migração e dispositivo.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {trainingTasks} from '../training-002.js';
import {trainingSteps,trainingScript,forDevice,scriptFor} from '../training-script-001.js';
import {createTraining} from '../training-engine-001.js';
import {createInputDevice} from '../input-device-001.js';
import {buildSaveFile,serializeSaveFile,parseSaveFile} from '../save-transfer-001.js';

const copy=x=>JSON.parse(JSON.stringify(x));
const real=(saved,legacyIndex)=>createTraining({...trainingScript,saved,legacyIndex});
const old=trainingSteps.filter(s=>!s.fresh);
// Roteiro curto e controlado para as regras do motor.
const short=(saved,legacyIndex,extra={})=>createTraining({version:1,saved,legacyIndex,steps:[
 {id:'a',read:w=>w.a},{id:'b',goal:3,since:true,read:w=>w.b},{id:'c',read:w=>w.c,applies:w=>!w.noC},{id:'d',read:w=>w.d}],...extra});
const retired=['camera-mover','camera-zoom','coletar-madeira','coletar-pedra','coletar-ferro','coletar-carvao','montar-fornalha','fornalha-minerio','fornalha-carvao','primeiro-ferro','recolher-ferro','reservar-ferro','engrenagem','comprar-mineradora','montar-mineradora','ligar-mineradora','esteira-fornalha','conferir-linha','esteira-expedicao','entrega-timber'];
const zero=extra=>({a:0,b:0,c:0,d:0,...extra});

test('roteiro: IDs únicos e permanentes, na ordem',()=>{
 assert.equal(new Set(trainingSteps.map(s=>s.id)).size,trainingSteps.length);
 const chapter=(c,n)=>Array.from({length:n},(_,i)=>c+'-'+String(i+1).padStart(2,'0'));
 // IDs gravados em saves: mudar esta lista quebra partidas.
 assert.deepEqual(trainingSteps.map(s=>s.id),[...chapter('C01',9),...chapter('C02',12),...chapter('C03',13),...chapter('C04',13),'C04-22','C04-14','C04-15','C04-23','C04-16','C04-24','C04-17','C04-19','C04-20','C04-21','C04-18',...chapter('C05',9),...chapter('C06',12),...chapter('C07',10),...chapter('C08',14),...chapter('C09',23),...chapter('C10',12),...chapter('C11',7)]);
 assert(!trainingSteps.some(s=>retired.includes(s.id)),'ID aposentado não volta');
 for(const s of trainingSteps){assert(Number.isInteger(s.lesson)&&s.title&&s.action&&s.help&&s.skill,s.id);assert(s.quick,s.id);}
});

test('interface: nenhuma etapa é identificada por número',()=>{
 const html=readFileSync(new URL('../construcao-01.html',import.meta.url),'utf8');
 assert.doesNotMatch(html,/training\.index\s*[<>=!]/);
 assert.doesNotMatch(html,/trainingTasks\[\d/);
 const ids=new Set(trainingSteps.map(s=>s.id)),used=[...html.matchAll(/training\.(?:is|reached)\('([^']+)'/g)].map(m=>m[1]);
 assert(used.length>6);for(const id of used)assert(ids.has(id),id);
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

const smelting=['montar-fornalha','fornalha-minerio','fornalha-carvao','primeiro-ferro','recolher-ferro'];
// IDs aposentados: continuam reservados e não voltam a ser usados.
const mining=['reservar-ferro','engrenagem','comprar-mineradora','montar-mineradora','ligar-mineradora','esteira-fornalha','conferir-linha','esteira-expedicao'],previous=[...mining,'entrega-timber'];
const entryId=n=>n===20?null:n>=11?['C04-01','C04-01','C04-04','C04-06','C04-07','C04-08','C04-12','C04-14','C05-01'][n-11]:n>=6?['C03-01','C03-07','C03-10','C03-11','C03-12'][n-6]:n>=2?'C02-01':'C01-01';
test('migração: cópias de saves antigos nas posições 0 a 20 entram no ponto certo',()=>{
 const base=oldState(0);
 for(let n=0;n<=20;n++){
  const original={...copy(base),trainingStep:n},before=JSON.stringify(original);
  const s=parse(original);assert(s.ok,s.error);
  const state=s.file.state,t=real(state.training,state.trainingStep);
  assert.equal(t.id,entryId(n));assert.equal(t.finished,n===20);
  assert.equal(JSON.stringify(original),before,'a cópia não é alterada');
  if(n>=6)assert(t.legacy<=n&&t.legacy>=n-2);
  // Lição nova que o jogador não viu fica como não aplicável, e não como feita.
  if(n>=2)assert.equal(t.status('C01-03'),'off');
  const next={...state,trainingStep:t.legacy,training:t.save()},again=parse(next);
  assert(again.ok,again.error);
  const r=real(again.file.state.training,again.file.state.trainingStep);
  assert.equal(r.id,t.id);assert.deepEqual(r.save(),t.save());
  assert.deepEqual(again.file.state.core,state.core,'a fábrica não muda');
 }
});

test('migração: progresso da 0.3.108 mantém os resultados das etapas que continuam',()=>{
 const ids=['camera-mover','camera-zoom','coletar-madeira','coletar-pedra','coletar-ferro','coletar-carvao',...smelting,...previous];
 for(let n=0;n<=20;n++){
  const raw={v:1,script:1,active:ids[n]??null,steps:Object.fromEntries(ids.slice(0,n).map((k,i)=>[k,i%2?'skipped':'done']))},before=JSON.stringify(raw);
  const t=real(raw,n);
  assert.equal(t.id,entryId(n),String(n));
  if(n>6)assert.equal(t.status('C03-01'),'off');
  assert.equal(JSON.stringify(raw),before);
 }
 for(const bad of [{v:1,script:1,steps:null},{v:1,script:1,steps:{x:'done'}},{v:1,script:1,steps:{'fornalha-minerio':'done'}}])assert.equal(real(bad,8).id,'C03-10');
});

test('migração: progresso da 0.3.109 mantém C01, C02 e a etapa em curso',()=>{
 const news=trainingSteps.filter(s=>s.chapter<3).map(s=>s.id),ids=[...news,...smelting,...previous];
 const number=i=>i>=ids.length?20:i<21?trainingSteps[i].legacy:i-21+6;
 for(let n=0;n<=ids.length;n++){
  const raw={v:1,script:2,active:ids[n]??null,steps:Object.fromEntries(ids.slice(0,n).map((k,i)=>[k,i%2?'known':'done']))},before=JSON.stringify(raw);
  const t=real(raw,number(n));
  assert.equal(t.id,n<21?ids[n]:entryId(n-21+6),String(n));
  for(const [i,k] of news.entries())if(i<n)assert.equal(t.status(k),i%2?'known':'done');
  assert.equal(JSON.stringify(raw),before);
  assert.deepEqual(real(copy(t.save()),t.legacy).save(),t.save(),'gravar e abrir de novo não muda nada');
 }
 // Versão 2 divergente ou incompleta: vale o número.
 assert.equal(real({v:1,script:2,active:'C01-01',steps:{'C01-01':'done'}},7).id,'C03-07');
 assert.equal(real({v:1,script:2,active:'primeiro-ferro',steps:{'montar-fornalha':'done'}},9).id,'C03-11');
});

test('migração: progresso da 0.3.110 mantém C01 a C03 e entra em C04 pelo ponto equivalente',()=>{
 const news=trainingSteps.filter(s=>s.chapter<4),ids=[...news.map(s=>s.id),...previous];
 for(let n=0;n<=ids.length;n++){
  const legacy=n<34?news[n].legacy:n-34+11,since=n<34&&news[n].since;
  const raw={v:1,script:3,active:ids[n]??null,steps:Object.fromEntries(ids.slice(0,n).map((k,i)=>[k,i%2?'known':'done'])),...(since?{from:4}:{})},before=JSON.stringify(raw);
  const t=real(raw,legacy);
  assert.equal(t.id,n<34?ids[n]:entryId(legacy),String(n));
  for(const [i,s] of news.entries())if(i<n)assert.equal(t.status(s.id),i%2?'known':'done');
  if(n>34&&n<43)assert(['off','active'].includes(t.status('C04-01')));
  if(since)assert.equal(t.save().from,4,'a contagem em curso continua');
  assert.equal(JSON.stringify(raw),before);
  assert.deepEqual(real(copy(t.save()),t.legacy).save(),t.save());
 }
});

test('migração: progresso da 0.3.111 mantém C01 a C04; a entrega depende do pedido da TIMBER',()=>{
 const news=trainingSteps.filter(s=>s.chapter<5&&!/^C04-2[234]$/.test(s.id)),ids=[...news.map(s=>s.id),'entrega-timber'];
 for(const ordered of [false,true])for(let n=0;n<=ids.length;n++){
  const legacy=n<55?news[n].legacy:n-55+19,since=n<55&&news[n].since;
  const raw={v:1,script:4,active:ids[n]??null,steps:Object.fromEntries(ids.slice(0,n).map((k,i)=>[k,i%2?'known':'done'])),...(since?{from:4}:{})},before=JSON.stringify(raw);
  const script=scriptFor({firstTimberOrder:()=>({accepted:ordered})}),open=(saved,legacyIndex)=>createTraining({...script,saved,legacyIndex}),t=open(raw,legacy);
  assert.equal(t.id,n===56?null:n===55?ordered?'C06-01':'C05-01':ids[n],String(n));
  for(const [i,s] of news.entries())if(i<n)assert.equal(t.status(s.id),i%2?'known':'done');
  if(n===56||n===55&&ordered)assert.equal(t.status('C05-06'),'off');
  if(since)assert.equal(t.save().from,4);
  assert.equal(JSON.stringify(raw),before);assert.deepEqual(open(copy(t.save()),t.legacy).save(),t.save());
 }
});

test('número gravado para versões antigas nunca passa do que elas aceitam',()=>{
 const t=real(undefined,0),seen=[];
 while(!t.finished){seen.push(t.legacy);assert(t.skip(t.id));}
 assert.equal(t.legacy,20);
 assert(seen.every((n,i)=>n>=0&&n<20&&(!i||n>=seen[i-1])));
});

test('pular capítulo: só o ativo, e segue no próximo',()=>{
 const t=real(undefined,0);
 assert.deepEqual(t.chapter,{id:1,at:1,of:9});assert(!t.skipChapter(2)&&!t.skipChapter());
 assert(t.skipChapter(1));assert.equal(t.id,'C02-01');assert(t.skipChapter(2));assert.equal(t.id,'C03-01');assert(t.skipChapter(3));assert.equal(t.id,'C04-01');
 assert(t.skipChapter(4));assert.equal(t.id,'C05-01');assert(t.skipChapter(5));assert.equal(t.id,'C06-01');
 assert.equal(t.status('C02-11'),'skipped');
});

test('capítulo de entrada segue a tabela aprovada; quem concluiu continua concluído',()=>{
 const at=(n,o=false)=>createTraining({...scriptFor({firstTimberOrder:()=>({accepted:o})}),legacyIndex:n}).step?.chapter??null;
 assert.deepEqual(Array.from({length:21},(_,n)=>at(n)),[1,1,2,2,2,2,3,3,3,3,3,4,4,4,4,4,4,4,4,5,null]);
 assert.equal(at(19,true),6);assert.equal(at(18,true),4);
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
 for(const text of trainingSteps.flatMap(s=>[s.action,s.help]))for(const d of ['mouse','pad'])assert.doesNotMatch(forDevice(text,d),/\btoques? (?!uma)|cada pressione|um pressione/i);
 assert.equal(forDevice('Toque duas vezes na fornalha.','pad'),'Pressione A duas vezes na fornalha.');
 assert.equal(forDevice('Deixe a jazida livre e confirme em ✓.','pad'),'Deixe a jazida livre e confirme com RT.');
 assert.equal(forDevice('Toque nas pedras'),'Toque nas pedras');assert.equal(forDevice(undefined,'pad'),'');
});
