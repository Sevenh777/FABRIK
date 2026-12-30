// Tutorial obrigatório (28 etapas) e aulas opcionais, oferecidas quando o assunto aparece. Sem DOM.
// As outras etapas do roteiro continuam existindo, com os mesmos IDs: fazem parte das aulas.
import {inCrisis,placed} from './training-micro-001.js?v=006';

export const required=['C01-01','C01-02','C02-01','C02-02','C02-03','C02-06','C02-08','C02-09','C02-11',
 'C03-01','C03-02','C03-06','C03-07','C03-08','C03-10','C03-13','C04-03','C04-05','C04-06','C04-07','C04-10','C04-11','C04-22','C04-15','C04-23','C04-16','C04-24','C04-17'];
// Sem caminho até a Expedição, estas três entram no lugar das seis últimas.
export const planB=['C04-19','C04-20','C04-21'];
export const inTutorial=id=>required.includes(id)||planB.includes(id);
// Posição mostrada ao jogador, de 1 a 28.
export const tutorialAt=id=>planB.includes(id)?required.length-planB.length+planB.indexOf(id)+1:required.indexOf(id)+1;
export const LAST_TUTORIAL_CHAPTER=4;

const depot=w=>w.view.lines?.depot?.store!=null;
const owns=(c,...types)=>types.some(k=>c.kit[k]>0)||placed(c,...types).length>0;
const generator=c=>placed(c,'generator').length>0;
// O Mapa abre desde o começo: a aula de expansão só aparece quando uma região bloqueada é tocada.
const lockedRegion=w=>w.view.screen==='regions'&&w.view.item!=null&&w.core.regions[w.view.item]?.owned===false;
// when: o assunto apareceu. needs: aula que vem antes, enquanto fizer falta. C11 só pela Ajuda.
export const lessonRules=[
 // O depósito da saída da fornalha é do tutorial: a aula espera o segundo.
 {n:5,when:w=>placed(w.core,'storage','warehouse').length>(w.view.lines?.sale?.depot!=null?1:0)},
 {n:6,when:w=>w.core.varietyStatus().contracts,needs:w=>{const o=w.core.firstTimberOrder?.();return o&&!o.completed&&!depot(w)?5:null;}},
 {n:7,when:w=>w.core.upkeepMode()==='advanced'&&w.core.machineConditions().some(m=>m.integrity<.5)},
 {n:8,when:w=>owns(w.core,'assembler','electricassembler')},
 {n:9,when:w=>owns(w.core,'generator')},
 {n:10,when:w=>lockedRegion(w)||w.core.regions.some(r=>r.owned&&r.id!==4)||owns(w.core,'laboratory')},
 {n:11,when:()=>false,needs:w=>generator(w.core)?null:9},
];
export const lessonNeeds=(n,w)=>lessonRules.find(r=>r.n===n)?.needs?.(w)??null;

// saved: {capítulo:'new'|'seen'}. undefined: save anterior às aulas; o que ele já usa não gera oferta.
// interrupted: capítulo opcional que estava em curso num save anterior; é oferecido de novo.
export function createLessons(saved,interrupted=null){
 let state,first;
 function load(raw,open=null){
  state={};first=!raw||typeof raw!=='object'||Array.isArray(raw);
  if(!first)for(const {n} of lessonRules)if(['new','seen'].includes(raw[n]))state[n]=raw[n];
  if(first&&lessonRules.some(r=>r.n===open))state[open]='new';
 }
 load(saved,interrupted);
 return {
  // Chamada depois do tutorial.
  scan(w){for(const r of lessonRules)if(!state[r.n]&&r.when(w))state[r.n]=first?'seen':'new';first=false;},
  // chapters: situação de cada capítulo na sessão. Uma oferta por vez.
  offer(w,chapters){
   const open=n=>['new','paused'].includes(chapters.find(c=>c.n===n)?.state);
   for(const {n} of lessonRules){
    if(state[n]!=='new'||!open(n)||inCrisis(w.core,n===7?'MT-23':''))continue;
    const before=lessonNeeds(n,w);
    if(before===null)return n;
    if(state[before]!=='seen'&&open(before))return before;
   }
   return null;
  },
  dismiss(n){state[n]='seen';},
  restore:load,reset(){load({});},
  save:()=>({...state}),
 };
}
