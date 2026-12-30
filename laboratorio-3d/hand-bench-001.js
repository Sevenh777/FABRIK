// Bancada: fabricação manual com tempo, uma receita por vez (LAB 0.3.142). Os insumos saem ao entrar
// na fila e voltam ao cancelar o que ainda não ficou pronto. Só mexe no inventário. Sem DOM.
import {handRules} from './economy-001.js?v=026';

export const benchTicks=k=>Math.ceil(handRules.seconds[k]/handRules.tickSeconds);
const count=n=>Number.isSafeInteger(n)&&n>0;

// recipes: {produto:[insumos,quantidade por lote]}. can(k): feito à mão nesta partida.
export function createBench({recipes,inv,can}){
 let job=null; // {k,left,t}: lotes que faltam e ciclos já gastos no atual
 const inputs=k=>Object.entries(recipes[k][0]);
 const most=k=>can(k)?Math.max(0,Math.min(...inputs(k).map(([a,n])=>Math.floor((inv[a]||0)/n)))):0;
 return {
  most,
  // Lotes que já estão na fila deste produto contam para o limite.
  add(k,n=1){
   if(!can(k)||!count(n))return {ok:false,reason:'Este produto não é feito à mão'};
   if(job&&job.k!==k)return {ok:false,busy:job.k,reason:'A bancada está ocupada'};
   if(most(k)<n)return {ok:false,reason:'Materiais insuficientes'};
   if((job?.left||0)+n>handRules.queue)return {ok:false,reason:'A bancada aceita até '+handRules.queue+' lotes'};
   for(const [a,q] of inputs(k))inv[a]-=q*n;
   if(job)job.left+=n;else job={k,left:n,t:0};
   return {ok:true};
  },
  cancel(){
   if(!job)return false;
   for(const [a,q] of inputs(job.k))inv[a]=(inv[a]||0)+q*job.left;
   job=null;return true;
  },
  tick(){
   if(!job||++job.t<benchTicks(job.k))return null;
   const {k}=job;inv[k]=(inv[k]||0)+recipes[k][1];job.t=0;
   if(!--job.left)job=null;
   return k;
  },
  // pending: unidades por sair. seconds: até o último lote.
  status:()=>job&&{k:job.k,lots:job.left,pending:job.left*recipes[job.k][1],t:job.t,ticks:benchTicks(job.k),
   seconds:Math.ceil((job.left*benchTicks(job.k)-job.t)*handRules.tickSeconds)},
  snapshot:()=>job?{...job}:undefined,
  // Sem o campo, o save é anterior à 0.3.142: a bancada começa vazia.
  restore(raw){
   job=null;if(raw===undefined)return true;
   if(!raw||typeof raw!=='object'||!can(raw.k)||!count(raw.left)||raw.left>handRules.queue||!Number.isSafeInteger(raw.t)||raw.t<0||raw.t>=benchTicks(raw.k))return false;
   job={k:raw.k,left:raw.left,t:raw.t};return true;
  },
 };
}
