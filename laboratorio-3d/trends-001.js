// Em alta: a cada dia do jogo, um produto que o jogador já fabrica e um que ele ainda não fabrica
// pagam mais. O bônus é só da venda; encomendas usam o preço-base e não mudam.
import {trendRules} from './economy-001.js?v=023';
import {dayRules} from './power-rules-001.js?v=002';

// O dia vira à meia-noite do relógio da partida.
const dayOf=clock=>Math.floor((clock+dayRules.startHour/24*dayRules.ticks)/dayRules.ticks);
// Ordem fixa para cada dia: a mesma partida recarregada chega à mesma escolha.
function rank(day,k){
 let h=2166136261;for(const c of day+':'+k)h=Math.imul(h^c.charCodeAt(0),16777619);
 h=Math.imul(h^h>>>15,2246822507);return (h^h>>>13)>>>0;
}
// products: tudo o que é fabricado. sold(): produtos diferentes vendidos. made(k): já fabricou.
// reachable(): testes do que dá para fabricar, do mais próximo ao mais distante.
export function createTrends({products,sold,made,reachable}){
 const list=new Set(products);let day=null,picks=[],opened=false;
 const choose=(options,now,last)=>{
  const other=options.filter(k=>!last.includes(k));
  return [...(other.length?other:options)].sort((a,b)=>rank(now,a)-rank(now,b))[0];
 };
 function draw(now){
  const last=picks,old=products.filter(made),rest=products.filter(k=>!made(k));
  let fresh=[];for(const ready of rest.length?reachable():[]){fresh=rest.filter(ready);if(fresh.length)break;}
  const first=choose(old,now,last),second=choose(fresh.length?fresh:rest.length?rest:old.filter(k=>k!==first),now,last);
  opened||=day===null;day=now;picks=[first,second].filter(Boolean);
 }
 return {
  // Uma vez por dia. Antes da liberação, confere a cada 10 segundos.
  tick(clock){
   const now=dayOf(clock);if(now===day||day===null&&(clock%25||sold()<trendRules.products))return;
   draw(now);
  },
  bonus:k=>picks.includes(k)?1+trendRules.bonus:1,
  picks:()=>[...picks],
  takeOpened(){const o=opened;opened=false;return o;},
  snapshot:()=>day===null?null:{day,picks:[...picks]},
  // Um bônus diário não vale um save recusado: o que não serve é descartado e sorteado de novo.
  restore(raw){
   day=null;picks=[];opened=false;
   if(!raw||!Number.isSafeInteger(raw.day)||!Array.isArray(raw.picks)||raw.picks.length>2||new Set(raw.picks).size!==raw.picks.length||!raw.picks.every(k=>list.has(k)))return;
   day=raw.day;picks=[...raw.picks];
  },
 };
}
