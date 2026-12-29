// Variedade de produtos: os prêmios de produto novo e por quantidade de produtos e a liberação dos contratos. Só lê as vendas
// já contadas pelo núcleo; no save ficam apenas os prêmios pagos.
import {varietyRules,varietyPrizes} from './economy-001.js?v=025';

// products: tudo o que é fabricado. sold(): {manual,auto} com as unidades vendidas por produto.
export function createVariety({products,sold,price}){
 const list=new Set(products),paid=new Set(),won=new Set(),events=[];
 const units=k=>(sold().manual[k]||0)+(sold().auto[k]||0);
 const kinds=()=>products.filter(k=>units(k)>0).length;
 const lines=()=>products.filter(k=>(sold().auto[k]||0)>=varietyRules.lineUnits).length;
 const counted=()=>products.filter(k=>units(k)>=varietyRules.units).length;
 const beltUnits=k=>sold().auto[k]||0;
 let kept=false; // contratos abertos pela regra anterior
 const ready=()=>kept||lines()>=varietyRules.contracts.linesNeeded;
 const goal=p=>p.products??products.length,firstReward=k=>Math.round(price(k)*varietyRules.units*varietyRules.reward);
 function prizes(){
  if(won.size===varietyPrizes.length)return 0;
  const count=counted();let total=0;
  for(const p of varietyPrizes)if(!won.has(p.id)&&count>=goal(p)){won.add(p.id);events.push({milestone:goal(p),reward:p.reward});total+=p.reward;}
  return total;
 }
 return {
  units,products,
  byBelt:k=>beltUnits(k)>0,
  // Chamada depois de cada venda. Devolve o total em prêmios, ou 0; cada um é pago uma única vez.
  // Produto novo pede venda por esteira; os prêmios por quantidade contam qualquer venda.
  award(k){
   if(!list.has(k)||units(k)<varietyRules.units)return 0;
   let reward=0;
   if(!paid.has(k)&&beltUnits(k)>=varietyRules.units){paid.add(k);reward=firstReward(k);events.push({product:k,reward});}
   return reward+prizes();
  },
  // Próximo prêmio por quantidade de produtos, ou null.
  nextPrize(){const p=varietyPrizes.find(p=>!won.has(p.id));return p?{count:counted(),needed:goal(p),units:varietyRules.units,reward:p.reward}:null;},
  takeEvents:()=>events.splice(0),
  status:()=>({sold:kinds(),total:products.length,lines:lines(),needed:{...varietyRules.contracts},paid:[...paid],earned:[...paid].reduce((n,k)=>n+firstReward(k),0)}),
  ready,
  veteran:()=>kinds()>=varietyRules.regular.products,
  // contracts: mostra ao carregar que o save já é da regra por linhas.
  snapshot:()=>paid.size||won.size||kinds()?{paid:[...paid],...(won.size?{prizes:[...won]}:{}),contracts:ready()}:null,
  // Sem o campo, o save é anterior à 0.3.128: o que já foi vendido não paga prêmio atrasado.
  restore(raw){
   paid.clear();won.clear();
   kept=raw?.contracts===undefined?kinds()>=varietyRules.before.products&&lines()>=varietyRules.before.linesNeeded:raw.contracts===true;
   if(raw===undefined){for(const k of products)if(units(k)>=varietyRules.units)paid.add(k);return true;}
   if(!raw||!Array.isArray(raw.paid)||new Set(raw.paid).size!==raw.paid.length||!raw.paid.every(k=>typeof k==='string'))return false;
   for(const k of raw.paid)paid.add(k);
   // Antes da 0.3.134 não havia prizes: quem já passou de um marco recebe na próxima venda.
   if(Array.isArray(raw.prizes))for(const p of varietyPrizes)if(raw.prizes.includes(p.id))won.add(p.id);
   return true;
  },
 };
}
