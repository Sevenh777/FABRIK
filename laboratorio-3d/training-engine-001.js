// Motor do treinamento: estados por ID, validação idempotente, save e migração. Sem DOM.
// Os estados gravados formam sempre um trecho contínuo desde a primeira etapa; a primeira sem
// estado é a ativa, e as seguintes estão bloqueadas.
export const TRAINING_SAVE=1;
// done: concluída · known: já estava feita ao chegar nela · skipped: pulada · off: não se aplica
export const RESULTS=['done','known','skipped','off'];

const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const count=v=>Number.isFinite(v)&&v>=0;

// Devolve o progresso validado, ou null se ele não servir para este roteiro.
export function readProgress(raw,steps,version){
 if(!plain(raw)||raw.v!==TRAINING_SAVE||raw.script!==version||!plain(raw.steps))return null;
 const ids=Object.keys(raw.steps),n=ids.length;
 if(n>steps.length||!steps.slice(0,n).every(s=>Object.hasOwn(raw.steps,s.id)&&RESULTS.includes(raw.steps[s.id])))return null;
 const active=steps[n]?.id??null;
 if((raw.active??null)!==null&&raw.active!==active)return null;
 if(raw.from!==undefined&&(!raw.active||!count(raw.from)))return null;
 return {steps:{...raw.steps},active:raw.active??null,from:raw.from};
}

// steps: [{id,chapter,read(ctx),goal,since,applies(ctx)}]
//  read: medida atual. since: conta só o que acontecer depois de a etapa começar.
// legacyIndex: progresso dos saves até a 0.3.107 (quantas etapas ficaram para trás).
// position(índice): valor equivalente gravado em trainingStep. migrate(save,trainingStep): traz o
// progresso de um roteiro anterior, já com os IDs deste, ou null.
export function createTraining({steps,version,saved,legacyIndex=0,position:toLegacy=i=>i,migrate}){
 const known=new Set(steps.map(s=>s.id));
 if(known.size!==steps.length)throw Error('ID de etapa repetido');
 let results={},active=null,from;
 const index=()=>Object.keys(results).length;

 function start(state,position){
  const p=readProgress(state,steps,version);
  // Uma versão anterior do jogo não conhece este campo; na divergência, vale o índice.
  const agrees=p&&(position===undefined||toLegacy(Object.keys(p.steps).length)===position);
  const old=agrees?p:migrate?.(state,position);
  if(old){results=old.steps;active=old.active;from=old.from;return;}
  const n=Math.max(0,Math.min(steps.length,Number.isInteger(position)?position:0));
  results=Object.fromEntries(steps.slice(0,n).map(s=>[s.id,'done']));active=null;from=undefined;
 }
 start(saved,legacyIndex);

 const current=()=>steps[index()]??null;
 const finish=result=>{results[current().id]=result;active=null;from=undefined;};
 function progress(ctx){
  const s=current();if(!s)return 0;
  const value=Number(s.read(ctx))||0;
  return Math.max(0,Math.min(s.goal??1,s.since?value-(active===s.id?from??value:value):value));
 }
 // Avança todas as etapas cujo resultado já existe. Repetir a chamada não muda nada.
 function update(ctx){
  const changed=[];
  for(let s;(s=current());){
   const seen=active===s.id;
   // O resultado vale antes da condição: comprar o que a etapa pede não a torna inaplicável.
   if(s.applies&&!s.applies(ctx)&&progress(ctx)<(s.goal??1)){changed.push([s.id,'off']);finish('off');continue;}
   if(!seen){active=s.id;from=s.since?Number(s.read(ctx))||0:undefined;}
   // O contador voltou atrás (outro mundo ou save restaurado): conta de novo a partir daqui.
   else if(s.since)from=Math.min(from??Infinity,Number(s.read(ctx))||0);
   if(progress(ctx)<(s.goal??1))break;
   const result=seen?'done':'known';changed.push([s.id,result]);finish(result);
  }
  return changed;
 }
 return {
  steps,update,progress,
  get index(){return index();},
  // Equivalente gravado em trainingStep.
  get position(){return toLegacy(index());},
  get step(){return current();},
  get id(){return current()?.id??null;},
  get finished(){return !current();},
  is:(...ids)=>ids.includes(current()?.id),
  // Já chegou ou passou da etapa.
  reached(id){
   if(!known.has(id))throw Error('Etapa desconhecida: '+id);
   return index()>=steps.findIndex(s=>s.id===id);
  },
  status:id=>!known.has(id)?null:results[id]??(id===current()?.id?'active':'locked'),
  skip(id){if(!id||current()?.id!==id)return false;finish('skipped');return true;},
  // Pula o que falta do capítulo em curso (P5). Não entrega nada: o capítulo seguinte confere o mundo real.
  skipChapter(){
   const chapter=current()?.chapter;if(chapter===undefined)return false;
   while(current()?.chapter===chapter)finish('skipped');
   return true;
  },
  reset(){start(null,0);},
  restore(state){start(state,undefined);},
  save:()=>({v:TRAINING_SAVE,script:version,active,steps:{...results},...(from===undefined?{}:{from})}),
 };
}

// Capítulo do roteiro novo por onde continua quem está no tutorial atual (documento 11, 10.3).
// null: tutorial concluído, que permanece concluído.
export function entryChapter(training,{orderAccepted=false}={}){
 const s=training.step;
 return s?s.delivery&&orderAccepted?s.chapter+1:s.chapter:null;
}
