// Próximo passo: do fim do tutorial aos contratos, um de cada vez. É sugestão: sai do estado da
// partida, aceita qualquer ordem e pode ser recolhido. Só lê o núcleo. Sem DOM.
import {varietyRules} from './economy-001.js?v=024';
import {placed} from './training-micro-001.js?v=005';
import {fuelOf,follow} from './training-lines-001.js?v=005';

const names={plank:['tábua','tábuas'],crate:['caixa','caixas'],wire:['fio de cobre','fios de cobre'],cuplate:['cobre','cobres'],wood:['madeira','madeiras'],coal:['carvão','carvões'],copper:['minério de cobre','minérios de cobre']};
const many=(n,k)=>n+' '+names[k][n===1?0:1];
// line: também precisa vender por esteira.
export const nextSteps=[
 {product:'plank',company:'timber',title:'Tábuas',why:'Tábua sai à mão e vale mais que a madeira.'},
 {product:'crate',company:'timber',title:'Caixas',why:'Quatro tábuas viram uma caixa, que vale mais que elas.'},
 {product:'cuplate',company:'ferrum',line:true,title:'Linha de cobre',why:'O preço do ferro cai quando você vende muito. O cobre é uma segunda renda.'},
 {product:'wire',company:'infin',title:'Fio de cobre',why:'Cada cobre vira dois fios.'},
];
const goal=varietyRules.units;
const sold=(c,k)=>{const {manual,auto}=c.counters().sold;return {all:(manual[k]||0)+(auto[k]||0),auto:auto[k]||0};};
function finished(c,s,status){
 return sold(c,s.product).all>=goal&&(!s.line||status.lines>=varietyRules.contracts.linesNeeded);
}
// kind, o que o botão faz: collect, pick (recolher), craft, sell, build, place (perto de at), open (a máquina)
// ou guide. target: item, estrutura, empresa ou posição.
const act=(text,label,kind,target,item)=>({text,label,kind,target,item});
const collect=(n,k,end='')=>act('Colete '+many(n,k)+end,'Localizar','collect',k,k);
const craft=(n,k)=>act('Faça '+many(n,k),'Fazer','craft',k,k);
function sell(c,company,n,k){
 const name=c.companyNames[company];
 return c.companySpot(company)?act('Venda '+many(n,k)+' na '+name,'Localizar '+name,'sell',company,k):act('Venda '+many(n,k)+' por esteira, na Expedição','Localizar','open',{station:true},k);
}
function buy(c,type,where,at){
 const label={mine:'mineradora',furnace:'fornalha'}[type];
 if(c.kit[type]>0)return {...act('Coloque a '+label+' '+where,'Colocar','place',type,type),at};
 const seller=c.sellerOf(type),price=seller?c.companyPrice(seller.key,type,1):0,cash=Math.max(0,c.getCash());
 if(cash<price)return act('Junte R$ '+price+' para outra '+label+' · '+Math.floor(cash)+'/'+price,'','',null,type);
 return act('Compre uma '+label,'Comprar','build',type,type);
}
function refuel(c,o,label){
 const at=c.coords(o.i);
 return c.inv.coal>0||c.inv.charcoal>0?act('Coloque carvão na '+label,'Abrir','open',at,'coal'):collect(goal*2,'coal',' para a '+label);
}
const running=(c,o)=>!!c.ELECTRIC_BASE[o.m.type]||fuelOf(o.m)>0;
// Fornalha para o cobre: a que já o faz ou, com duas, a que está sem ferro.
function copperFurnace(c){
 const list=placed(c,'furnace','electricfurnace'),own=list.find(o=>o.m.recipe==='cuplate');
 if(own)return {own};
 return {free:list.length>1?list.find(o=>!o.m.buf?.iron&&!o.m.out?.plate)??list.at(-1):null};
}
const choose=(c,o)=>act('Na fornalha, escolha Cobre refinado','Abrir','open',c.coords(o.i),'cuplate');
function copperLine(c){
 const mine=placed(c,'mine','electricmine').find(o=>c.deposits[o.m.depositId]?.k==='copper');
 if(!mine)return buy(c,'mine','na jazida de cobre','copper');
 const {own,free}=copperFurnace(c);
 if(!own)return free?choose(c,free):buy(c,'furnace','perto da mineradora de cobre',c.coords(mine.i));
 if(!running(c,mine))return refuel(c,mine,'mineradora de cobre');
 // Uma linha ligada por outros meios, como um braço, vale quando já vende e nada está bloqueado.
 const {auto}=sold(c,'cuplate'),blocked=o=>o.m.status==='Saída bloqueada',ends=o=>follow(c,o.i)?.end;
 const belts=text=>act(text,'Construir','build','belt','belt');
 if(ends(mine)!==own.i&&(!auto||blocked(mine)))return belts('Leve o minério até a fornalha com esteiras');
 if((own.m.buf?.copper||0)>0&&!running(c,own))return refuel(c,own,'fornalha de cobre');
 if(c.grid[ends(own)]?.type!=='shiplarge'&&(!auto||blocked(own)))return belts('Ligue a fornalha de cobre à Expedição com esteiras');
 if(auto>=goal)return belts('Monte mais uma linha automática até a Expedição');
 return act(auto?'O cobre já vende sozinho · '+auto+'/'+goal:'O cobre está a caminho da Expedição','Ver','open',c.coords(own.i),'cuplate');
}
// Cobre feito sem linha própria: a segunda linha automática do jogador é de outro produto.
function copperByHand(c,n){
 const have=c.inv.cuplate||0;if(have>=n)return sell(c,'ferrum',n,'cuplate');
 const {own,free}=copperFurnace(c),o=own??free??placed(c,'furnace','electricfurnace')[0];
 if(!o)return buy(c,'furnace','em chão livre',null);
 if(!own)return choose(c,o);
 const inside=(o.m.buf?.copper||0)+(o.m.out?.cuplate||0),left=n-have-inside;
 if(left>0)return c.inv.copper>=left?act('Coloque '+many(left,'copper')+' na fornalha','Abrir','open',c.coords(o.i),'copper'):collect(left-(c.inv.copper||0),'copper');
 if((o.m.buf?.copper||0)>0&&!running(c,o))return refuel(c,o,'fornalha');
 return act('Recolha o cobre da fornalha','Abrir','open',c.coords(o.i),'cuplate');
}
function instruction(c,s,status){
 const k=s.product,n=Math.max(0,goal-sold(c,k).all),have=c.inv[k]||0;
 if(s.line)return status.lines>=varietyRules.contracts.linesNeeded?copperByHand(c,n):copperLine(c);
 if(have>=n)return sell(c,s.company,n,k);
 const missing=n-have;
 if(k==='wire'){
  const metal=Math.ceil(missing/2)-(c.inv.cuplate||0);
  if(metal<=0)return craft(missing,k);
  const {own}=copperFurnace(c);
  return own?act('Recolha '+many(metal,'cuplate')+' da fornalha ou da esteira','Localizar','pick',c.coords(own.i),'cuplate'):copperByHand(c,metal+(c.inv.cuplate||0));
 }
 const planks=k==='plank'?missing:missing*4-(c.inv.plank||0);
 if(planks>0){
  const wood=Math.ceil(planks/2)-(c.inv.wood||0);
  return wood>0?collect(wood,'wood'):craft(planks,'plank');
 }
 return craft(missing,k);
}
// Passos já cumpridos, com os contratos abertos ou não.
export function stepsDone(c){const status=c.varietyStatus();return nextSteps.filter(s=>finished(c,s,status)).map(s=>s.product);}
// saved: 'off' quando o jogador recolheu o cartão.
export function createNextSteps(saved){
 let off=saved==='off';
 return {
  get off(){return off;},
  dismiss(){off=true;},resume(){off=false;},reset(){off=false;},
  save:()=>off?'off':undefined,
  // null: contratos abertos, nada a sugerir. at: passo atual, de 1 a of.
  view(c){
   const status=c.varietyStatus();
   if(status.contracts)return null;
   const list=nextSteps.map(s=>({...s,done:finished(c,s,status),reward:Math.round(c.I[s.product][2]*goal*varietyRules.reward)}));
   const at=list.findIndex(s=>!s.done),step=list[at];
   if(step)return {...step,...instruction(c,step,status),at:at+1,of:list.length,list,count:Math.min(goal,sold(c,step.product).all),goal};
   // Fez os quatro e ainda falta algo: um produto do tutorial pulado, por exemplo.
   const need=status.needed.products-status.sold;
   return {title:'Contratos',why:'Os contratos abrem com '+status.needed.products+' produtos e '+status.needed.linesNeeded+' linhas automáticas.',at:list.length,of:list.length,list,reward:0,goal:0,count:0,
    ...act(need>0?'Venda mais '+(need===1?'1 produto diferente':need+' produtos diferentes'):'Monte mais uma linha automática até a Expedição',need>0?'Ver receitas':'Construir',need>0?'guide':'build',need>0?null:'belt',null)};
  },
 };
}
