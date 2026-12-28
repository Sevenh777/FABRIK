// Variedade de produtos: o prêmio de produto novo e a liberação dos contratos. Só lê as vendas
// já contadas pelo núcleo; no save fica apenas a lista de prêmios pagos.
import {varietyRules} from './economy-001.js?v=021';

// products: tudo o que é fabricado. sold(): {manual,auto} com as unidades vendidas por produto.
export function createVariety({products,sold,price}){
 const list=new Set(products),paid=new Set(),events=[];
 const units=k=>(sold().manual[k]||0)+(sold().auto[k]||0);
 const kinds=()=>products.filter(k=>units(k)>0).length;
 const lines=()=>products.filter(k=>(sold().auto[k]||0)>=varietyRules.lineUnits).length;
 return {
  units,products,
  // Chamada depois de cada venda. Devolve o prêmio, ou 0; cada produto paga uma única vez.
  award(k){
   if(!list.has(k)||paid.has(k)||units(k)<varietyRules.units)return 0;
   paid.add(k);const reward=Math.round(price(k)*varietyRules.units*varietyRules.reward);
   events.push({product:k,reward});return reward;
  },
  takeEvents:()=>events.splice(0),
  status:()=>({sold:kinds(),total:products.length,lines:lines(),needed:{...varietyRules.contracts}}),
  ready:()=>kinds()>=varietyRules.contracts.products&&lines()>=varietyRules.contracts.linesNeeded,
  veteran:()=>kinds()>=varietyRules.regular.products,
  snapshot:()=>paid.size?{paid:[...paid]}:null,
  // Sem o campo, o save é anterior à 0.3.128: o que já foi vendido não paga prêmio atrasado.
  restore(raw){
   paid.clear();
   if(raw===undefined){for(const k of products)if(units(k)>=varietyRules.units)paid.add(k);return true;}
   if(!raw||!Array.isArray(raw.paid)||new Set(raw.paid).size!==raw.paid.length||!raw.paid.every(k=>typeof k==='string'))return false;
   for(const k of raw.paid)paid.add(k);return true;
  },
 };
}
