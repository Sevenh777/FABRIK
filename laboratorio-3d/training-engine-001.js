// Motor do treinamento: estados por ID, validação idempotente, save e migração. Sem DOM.
// Os estados gravados formam sempre um trecho contínuo desde a primeira etapa; a primeira sem
// estado é a ativa, e as seguintes estão bloqueadas.
export const TRAINING_SAVE=1;
// done: concluída · known: já estava feita ao chegar nela · skipped: pulada · off: não se aplica
export const RESULTS=['done','known','skipped','off'];

const plain=v=>!!v&&typeof v==='object'&&!Array.isArray(v);
const count=v=>Number.isFinite(v)&&v>=0;

// Devolve o progresso validado, ou null se ele não servir para este roteiro.
function readProgress(raw,steps,version){
 if(!plain(raw)||raw.v!==TRAINING_SAVE||raw.script!==version||!plain(raw.steps))return null;
 const ids=Object.keys(raw.steps),n=ids.length;
 if(n>steps.length||!steps.slice(0,n).every(s=>Object.hasOwn(raw.steps,s.id)&&RESULTS.includes(raw.steps[s.id])))return null;
 const active=steps[n]?.id??null;
 if((raw.active??null)!==null&&raw.active!==active)return null;
 if(raw.from!==undefined&&(!raw.active||!count(raw.from)))return null;
 return {steps:{...raw.steps},active:raw.active??null,from:raw.from};
}

// steps: [{id,chapter,read(ctx),goal,since,applies(ctx,status),legacy,fresh}]
//  goal: número ou goal(ctx). status(id): resultado de uma etapa anterior.
//  read: medida atual. since: conta só o que acontecer depois de a etapa começar.
//  legacy: número equivalente nos saves até a 0.3.107. fresh: etapa que não existia neles.
// legacyIndex: esse número, no save aberto. entry(n): posição correspondente no roteiro atual.
// only(id): só estas etapas são jogadas; as outras constam como não aplicáveis.
// end: número de quem terminou. upgrade(saved): traz o progresso de um roteiro anterior.
export function createTraining({steps,version,saved,legacyIndex=0,entry=n=>n,end=steps.length,upgrade=x=>x,only=null}){
 const known=new Set(steps.map(s=>s.id));
 if(known.size!==steps.length)throw Error('ID de etapa repetido');
 let results={},active=null,from,interrupted=null;
 const index=()=>Object.keys(results).length;
 const legacyAt=i=>i>=steps.length?end:steps[i].legacy??i;

 function start(state,position){
  const p=readProgress(upgrade(state),steps,version);
  // Uma versão anterior do jogo não conhece este campo; na divergência, vale o índice.
  // Num roteiro anterior, o índice é o de lá: vale a etapa em que ele entra no atual.
  const at=p&&Object.keys(p.steps).length,agrees=p&&(position===undefined||legacyAt(at)===position||state.script!==version&&entry(position)===at);
  if(agrees){results=p.steps;active=p.active;from=p.from;return;}
  const n=Math.max(0,Math.min(steps.length,Number.isInteger(position)?entry(Math.max(0,position)):0));
  results=Object.fromEntries(steps.slice(0,n).map(s=>[s.id,s.fresh?'off':'done']));active=null;from=undefined;
 }
 const current=()=>steps[index()]??null;
 const finish=result=>{results[current().id]=result;active=null;from=undefined;};
 // Etapas fora do roteiro que ficaram em aberto num save anterior.
 function open(state,position){
  start(state,position);interrupted=null;
  if(index()&&only&&current()&&!only(current().id))interrupted=current().chapter;
  while(only&&current()&&!only(current().id))finish('off');
 }
 open(saved,legacyIndex);
 const status=id=>!known.has(id)?null:results[id]??(id===current()?.id?'active':'locked');
 const goal=ctx=>{const g=current()?.goal??1;return typeof g==='function'?g(ctx):g;};
 function progress(ctx){
  const s=current();if(!s)return 0;
  const value=Number(s.read(ctx))||0;
  return Math.max(0,Math.min(goal(ctx),s.since?value-(active===s.id?from??value:value):value));
 }
 // Avança todas as etapas cujo resultado já existe. Repetir a chamada não muda nada.
 function update(ctx){
  const changed=[];
  for(let s;(s=current());){
   const seen=active===s.id;
   if(only&&!only(s.id)||s.applies&&!s.applies(ctx,status)){changed.push([s.id,'off']);finish('off');continue;}
   if(!seen){active=s.id;from=s.since?Number(s.read(ctx))||0:undefined;}
   // O contador voltou atrás (outro mundo ou save restaurado): conta de novo a partir daqui.
   else if(s.since)from=Math.min(from??Infinity,Number(s.read(ctx))||0);
   if(progress(ctx)<goal(ctx))break;
   const result=seen?'done':'known';changed.push([s.id,result]);finish(result);
  }
  return changed;
 }
 return {
  steps,update,progress,goal,status,
  get index(){return index();},
  get legacy(){return legacyAt(index());},
  // Posição dentro do capítulo ativo.
  get chapter(){
   const n=current()?.chapter,list=steps.filter(s=>s.chapter===n);
   return current()?{id:n,at:list.indexOf(current())+1,of:list.length}:null;
  },
  get step(){return current();},
  // Capítulo que estava em curso ao abrir um save, se o roteiro já não passa por ele.
  get interrupted(){return interrupted;},
  get id(){return current()?.id??null;},
  get finished(){return !current();},
  is:(...ids)=>ids.includes(current()?.id),
  // Já chegou ou passou da etapa.
  reached(id){
   if(!known.has(id))throw Error('Etapa desconhecida: '+id);
   return index()>=steps.findIndex(s=>s.id===id);
  },
  // Capítulo retomado depois: melhora o resultado de uma etapa que já ficou para trás.
  mark(id,result){if(!Object.hasOwn(results,id)||results[id]==='done'||!RESULTS.includes(result))return false;results[id]=result;return true;},
  skip(id){if(!id||current()?.id!==id)return false;finish('skipped');return true;},
  // Pula o que falta do capítulo ativo. Não entrega dinheiro nem item.
  skipChapter(n){
   if(n===undefined||current()?.chapter!==n)return false;
   while(current()?.chapter===n)finish('skipped');
   return true;
  },
  reset(){open(null,0);},
  restore(state){open(state,undefined);},
  save:()=>({v:TRAINING_SAVE,script:version,active,steps:{...results},...(from===undefined?{}:{from})}),
 };
}
