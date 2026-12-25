// Integridade individual das máquinas de produção, extração e geração.
// O registro fica em m.wear={h,extra?,fail?} e só existe depois do primeiro desgaste:
// h: integridade; extra: fração acumulada de combustível a mais; fail: ticks até a falha acabar.
// Recolhida, a máquina leva o registro para used[type]; reinstalada, volta com ele.
import {wearRules,efficiency,consumption,wearPerTick,effortOf,failChance,conditionOf} from './wear-rules-001.js?v=001';

export const WEAR_STATUS=Object.freeze({fail:'Falha temporária',stopped:'Integridade esgotada'});
export const integrity=m=>m.wear?.h??1;
// Sorteio fixo por instante e lugar: recarregar o save não muda o resultado.
function roll(clock,i){
 let n=Math.imul(clock^0x9e3779b9,0x85ebca6b)^Math.imul(i+1,0xc2b2ae35);
 n=Math.imul(n^n>>>15,0x2c1b3c6d);n=Math.imul(n^n>>>12,0x297a2d39);
 return ((n^n>>>15)>>>0)/2**32;
}
// wears(m): se a máquina desgasta. kit: máquinas guardadas por tipo.
export function createMachineWear({wears,kit}){
 const used={};
 function validRecord(w){
  return !!w&&typeof w==='object'&&!Array.isArray(w)&&Number.isFinite(w.h)&&w.h>=0&&w.h<=1&&
   (w.extra===undefined||Number.isFinite(w.extra)&&w.extra>=0&&w.extra<2)&&
   (w.fail===undefined||Number.isSafeInteger(w.fail)&&w.fail>0&&w.fail<=wearRules.failTicks);
 }
 return {
  wears,integrity,validRecord,
  efficiency:m=>m.wear?efficiency(m.type,m.wear.h):1,
  consumption:m=>m.wear?consumption(m.type,m.wear.h):1,
  // Motivo da parada ou null.
  blocked:m=>!m.wear?null:m.wear.h<=0?WEAR_STATUS.stopped:m.wear.fail?WEAR_STATUS.fail:null,
  // Início do tick: as falhas terminam sozinhas.
  advance(active,grid){for(const i of active){const w=grid[i].wear;if(w?.fail&&!--w.fail)delete w.fail;}},
  // Um tick de trabalho efetivo. load: fração da potência usada, só nos geradores.
  work(m,i,clock,load){
   const h=integrity(m),done=load??efficiency(m.type,h),w=m.wear??={h:1};
   w.h=Math.max(0,h-wearPerTick(m.type,done,load===undefined?1:effortOf(load)));
   if(w.h>0&&roll(clock,i)<failChance(w.h))w.fail=wearRules.failTicks;
  },
  // Combustível a mais de uma máquina convencional, em pontos inteiros.
  extraFuel(m){
   if(!m.wear)return 0;
   const n=(m.wear.extra||0)+consumption(m.type,m.wear.h)-1,whole=Math.min(Math.floor(n),m.heat);
   m.wear.extra=Math.min(1,n-whole);return whole;
  },
  store(m){if(m.wear)(used[m.type]??=[]).push(m.wear);},
  // A última guardada sai primeiro. Só máquinas usadas têm registro; as novas começam em 100%.
  fetch(type){const list=used[type],w=list?.pop();if(list&&!list.length)delete used[type];return w;},
  used:type=>(used[type]||[]).map(w=>w.h),
  // Unidades novas entre as guardadas: só elas podem virar carga.
  fresh:type=>Math.max(0,(kit[type]||0)-(used[type]?.length||0)),
  snapshot:()=>Object.keys(used).length?used:undefined,
  restore(s,stored,types){
   if(s===undefined)return true;
   if(!s||typeof s!=='object'||Array.isArray(s))return false;
   for(const [type,list] of Object.entries(s)){
    if(!types.includes(type)||!wears({type})||!Array.isArray(list)||!list.length||list.length>(stored[type]||0)||!list.every(validRecord))return false;
    used[type]=list;
   }
   return true;
  },
  condition:m=>conditionOf(integrity(m)),
 };
}
