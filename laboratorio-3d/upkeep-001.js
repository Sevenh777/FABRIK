// Modo de manutenção da partida.
// simple: sem desgaste, falhas ou kits. O custo sai do saldo uma vez por minuto, na proporção do
//   trabalho feito, e pode deixar o saldo negativo. advanced: integridade, kits e estações.
// O desgaste já existente fica guardado nas máquinas durante o modo simples e volta com o avançado:
// alternar os modos nunca conserta nada.
// Save: upkeep {mode, due, trade?, ask?}. due: fração de real ainda não cobrada; ask: falta perguntar
// o modo ao jogador. trade: kits e estações que a partida já tinha quando o modo simples surgiu, {item:
// unidades}. Só eles viram dinheiro, uma única vez: fabricar para trocar daria lucro sem limite.
import {wearPerTick,effortOf,lifeTicks} from './wear-rules-001.js?v=003';
import {fullKits,kitFor,serviceKits,isStationType} from './maintenance-rules-001.js?v=003';

export const upkeepRules=Object.freeze({
 billTicks:150, // um minuto de jogo
 // Fração do que os kits comprados custariam para o mesmo trabalho no modo avançado.
 share:1,
});
export const upkeepModes=Object.freeze(['simple','advanced']);
const TICKS_PER_HOUR=9000;
const validTrade=t=>!!t&&typeof t==='object'&&!Array.isArray(t)&&Object.entries(t).every(([k,n])=>
 (Object.hasOwn(serviceKits,k)||isStationType(k))&&Number.isSafeInteger(n)&&n>0);

// price(k): preço de compra de um kit.
export function createUpkeep({mode='simple',price}){
 const state={mode,due:0,trade:null,ask:false};let last=0;
 // Custo da vida inteira da máquina: os kits de uma recuperação completa.
 const life=type=>(fullKits[type]||0)*price(kitFor(type))*upkeepRules.share;
 return {
  state,
  get advanced(){return state.mode==='advanced';},
  // Por hora de trabalho em ritmo pleno.
  hourly:type=>life(type)/lifeTicks(type)*TICKS_PER_HOUR,
  // Um tick de trabalho efetivo. load: fração da potência, só nos geradores.
  work(type,load){state.due+=wearPerTick(type,load??1,load===undefined?1:effortOf(load))*life(type);},
  // Valor inteiro a cobrar agora; a fração fica para o minuto seguinte.
  bill(clock){
   if(clock%upkeepRules.billTicks)return 0;
   last=Math.floor(state.due+1e-9);state.due=Math.max(0,state.due-last);return last;
  },
  last:()=>last,
  snapshot:()=>({mode:state.mode,due:state.due,...(state.trade?{trade:{...state.trade}}:{}),...(state.ask?{ask:true}:{})}),
  restore(s){
   if(!s||typeof s!=='object'||Array.isArray(s)||!upkeepModes.includes(s.mode)||!Number.isFinite(s.due)||s.due<0||s.due>1e9||
    s.ask!==undefined&&s.ask!==true||s.trade!==undefined&&!validTrade(s.trade))return false;
   Object.assign(state,{mode:s.mode,due:s.due,trade:s.trade?{...s.trade}:null,ask:!!s.ask});return true;
  },
 };
}
