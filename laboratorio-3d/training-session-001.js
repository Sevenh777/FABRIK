// Sessão do treinamento: roteiro principal, pausa e retomada de capítulos pulados ou não vistos.
// Tem a mesma interface do motor; com o treinamento em pausa, nenhuma etapa está ativa. Sem DOM.
import {TRAINING_SAVE} from './training-engine-001.js?v=005';

const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
// optional(n): capítulo fora do roteiro principal, feito como aula.
// main: motor do roteiro. build(): outro motor com o mesmo roteiro, no começo.
export function createSession({main,build,version,saved,optional=()=>false}){
 let extra=null,paused=false,hold=()=>false;
 const list=n=>main.steps.filter(s=>s.chapter===n),numbers=[...new Set(main.steps.map(s=>s.chapter))];
 const passed=n=>list(n).every(s=>!['active','locked'].includes(main.status(s.id)));
 const now=()=>paused||hold()?null:extra?.engine??main;

 // O capítulo retomado começa logo depois dos anteriores, com os resultados que eles já têm.
 function open(n,state){
  const before=main.steps.slice(0,main.steps.findIndex(s=>s.chapter===n));
  const engine=build();engine.restore(state??{v:TRAINING_SAVE,script:version,active:null,steps:Object.fromEntries(before.map(s=>[s.id,main.status(s.id)]))});
  if(engine.chapter?.id!==n)return false;
  extra={n,engine};return true;
 }
 function close(){
  // Só melhora o que ficou para trás: o que foi concluído continua concluído.
  for(const s of list(extra.n)){
   const old=main.status(s.id),result=extra.engine.status(s.id);
   if(['done','known'].includes(result)||old==='off'&&result==='skipped')main.mark(s.id,result);
  }
  extra=null;
 }
 function load(raw){
  extra=null;paused=raw?.paused===true;
  const e=raw?.extra;if(plain(e)&&numbers.includes(e.chapter)&&passed(e.chapter)&&!open(e.chapter,e))extra=null;
 }
 load(saved);
 const after=result=>{if(extra&&extra.engine.chapter?.id!==extra.n)close();return result;};
 return {
  main,steps:main.steps,
  // Outro tema em curso ocupa o cartão: o roteiro espera.
  holdWhile(test){hold=test;},
  update:w=>now()?after(now().update(w)):[],
  progress:w=>now()?.progress(w)??0,
  goal:w=>now()?.goal(w)??1,
  status:id=>(extra?.engine??main).status(id),
  reached:id=>main.reached(id),
  get index(){return main.index;},
  get legacy(){return main.legacy;},
  get chapter(){return now()?.chapter??null;},
  get step(){return now()?.step??null;},
  get id(){return now()?.id??null;},
  get finished(){return !now()||now().finished;},
  is:(...ids)=>!!now()&&now().is(...ids),
  skip:id=>now()?after(now().skip(id)):false,
  skipChapter:n=>now()?after(now().skipChapter(n)):false,
  get paused(){return paused;},
  get extra(){return extra?.n??null;},
  // Há o que continuar: capítulo retomado ou roteiro por terminar.
  get pending(){return !!extra||!main.finished;},
  // Capítulo em curso, mesmo com o treinamento em pausa.
  get current(){return extra?.n??main.chapter?.id??null;},
  pause(){if(!extra&&main.finished)return false;paused=true;return true;},
  resume(){paused=false;},
  // Capítulos: active, done, paused (feito em parte), skipped, new (não visto, disponível), locked (ainda por vir) ou off.
  chapters:()=>numbers.map(n=>{
   const steps=list(n),results=steps.map(s=>main.status(s.id)),done=results.filter(r=>r==='done'||r==='known').length;
   const state=extra?extra.n===n?'active':null:main.chapter?.id===n?'active':null;
   return {n,done,of:steps.length,state:state??(!passed(n)?main.chapter?.id===n?'active':'locked':results.includes('skipped')?'skipped':done?optional(n)&&steps.some((s,i)=>results[i]==='off'&&!s.applies)?'paused':'done':steps.every(s=>s.applies)?'off':'new')};
  }),
  // Retoma um capítulo pulado ou não visto. O roteiro principal espera no lugar em que está.
  startChapter(n){if(!numbers.includes(n)||!passed(n)||extra)return false;const ok=open(n);if(ok)paused=false;return ok;},
  leaveChapter(){if(!extra)return false;close();return true;},
  reset(){main.reset();extra=null;paused=false;},
  restore(state){main.restore(state);load(state);},
  save:()=>({...main.save(),...(paused?{paused}:{}),...(extra?{extra:{chapter:extra.n,...extra.engine.save()}}:{})}),
 };
}
