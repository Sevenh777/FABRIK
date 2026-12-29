// Variedade de produtos: os prêmios de produto novo e por quantidade de produtos e a liberação dos contratos. Só lê as vendas
// já contadas pelo núcleo; no save ficam apenas os prêmios pagos.
import {varietyRules,varietyPrizes} from './economy-001.js?v=024';

// products: tudo o que é fabricado. sold(): {manual,auto} com as unidades vendidas por produto.
export function createVariety({products,sold,price}){
 const list=new Set(products),paid=new Set(),won=new Set(),events=[];
 const units=k=>(sold().manual[k]||0)+(sold().auto[k]||0);
 const kinds=()=>products.filter(k=>units(k)>0).length;
 const lines=()=>products.filter(k=>(sold().auto[k]||0)>=varietyRules.lineUnits).length;
 const counted=()=>products.filter(k=>units(k)>=varietyRules.units).length;
 const goal=p=>p.products??products.length,firstReward=k=>Math.round(price(k)*varietyRules.units*varietyRules.reward);
 function prizes(){
  if(won.size===varietyPrizes.length)return 0;
  const count=counted();let total=0;
  for(const p of varietyPrizes)if(!won.has(p.id)&&count>=goal(p)){won.add(p.id);events.push({milestone:goal(p),reward:p.reward});total+=p.reward;}
  return total;
 }
 return {
  units,products,
  // Chamada depois de cada venda. Devolve o total em prêmios, ou 0; cada um é pago uma única vez.
  award(k){
   if(!list.has(k)||units(k)<varietyRules.units)return 0;
   let reward=0;
   if(!paid.has(k)){paid.add(k);reward=firstReward(k);events.push({product:k,reward});}
   return reward+prizes();
  },
  // Próximo prêmio por quantidade de produtos, ou null.
  nextPrize(){const p=varietyPrizes.find(p=>!won.has(p.id));return p?{count:counted(),needed:goal(p),units:varietyRules.units,reward:p.reward}:null;},
  takeEvents:()=>events.splice(0),
  status:()=>({sold:kinds(),total:products.length,lines:lines(),needed:{...varietyRules.contracts},earned:[...paid].reduce((n,k)=>n+firstReward(k),0)}),
  ready:()=>kinds()>=varietyRules.contracts.products&&lines()>=varietyRules.contracts.linesNeeded,
  veteran:()=>kinds()>=varietyRules.regular.products,
  snapshot:()=>paid.size||won.size?{paid:[...paid],...(won.size?{prizes:[...won]}:{})}:null,
  // Sem o campo, o save é anterior à 0.3.128: o que já foi vendido não paga prêmio atrasado.
  restore(raw){
   paid.clear();won.clear();
   if(raw===undefined){for(const k of products)if(units(k)>=varietyRules.units)paid.add(k);return true;}
   if(!raw||!Array.isArray(raw.paid)||new Set(raw.paid).size!==raw.paid.length||!raw.paid.every(k=>typeof k==='string'))return false;
   for(const k of raw.paid)paid.add(k);
   // Antes da 0.3.134 não havia prizes: quem já passou de um marco recebe na próxima venda.
   if(Array.isArray(raw.prizes))for(const p of varietyPrizes)if(raw.prizes.includes(p.id))won.add(p.id);
   return true;
  },
 };
}
