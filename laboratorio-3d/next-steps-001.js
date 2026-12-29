// Próximo passo: do fim do tutorial aos contratos, uma linha de produção de cada vez. É sugestão: sai do
// estado da partida, aceita qualquer ordem e pode ser recolhido. Só lê o núcleo. Sem DOM.
import {varietyRules} from './economy-001.js?v=025';
import {placed} from './training-micro-001.js?v=005';
import {fuelOf,follow} from './training-lines-001.js?v=006';

// Fica concluído com varietyRules.units unidades vendidas por esteira.
export const nextSteps=[
 {product:'cuplate',title:'Linha de cobre',why:'O preço do ferro cai quando você vende muito. O cobre é uma segunda renda.'},
 {product:'gear',title:'Linha de engrenagens',why:'Dois ferros viram uma engrenagem, que vale mais que eles.'},
 {product:'plank',title:'Linha de tábuas',why:'Cada madeira vira duas tábuas, e a floresta volta a crescer.'},
];
const goal=varietyRules.units,needed=varietyRules.contracts.linesNeeded;
const auto=(c,k)=>c.counters().sold.auto[k]||0;
const finished=(c,s)=>auto(c,s.product)>=goal;
// Da jazida à Expedição: extratora, máquina e esteiras. name: como a instrução chama cada uma.
const sources={
 cuplate:{raw:'copper',rawName:'minério',source:'mine',sourceName:'mineradora',on:'na jazida de cobre',machine:'furnace',name:'fornalha',near:'perto da mineradora de cobre',recipe:'Na fornalha, escolha Cobre refinado',flow:'O cobre'},
 plank:{raw:'wood',rawName:'madeira',source:'forest',sourceName:'extratora',on:'na jazida de madeira',machine:'saw',name:'serraria',near:'perto da extratora',recipe:'Na serraria, escolha Tábua',flow:'A tábua'},
};
const variants=(c,type)=>[type,c.ELECTRIC_UPGRADES[type]].filter(Boolean);
// kind, o que o botão faz: collect, build, place (em spot ou perto dele), open (a máquina), locate ou guide.
// target: item, estrutura ou posição.
const act=(text,label,kind,target,item)=>({text,label,kind,target,item});
const belts=text=>act(text,'Construir','build','belt','belt');
function buy(c,type,label,where,at){
 const owned=variants(c,type).find(t=>c.kit[t]>0);
 if(owned)return {...act('Coloque a '+label+' '+where,'Colocar','place',owned,type),spot:at};
 const seller=c.sellerOf(type),price=seller?c.companyPrice(seller.key,type,1):0,cash=Math.max(0,c.getCash());
 if(cash<price)return act('Junte R$ '+price+' para a '+label+' · '+Math.floor(cash)+'/'+price,'','',null,type);
 return act('Compre a '+label,'Comprar','build',type,type);
}
const refuel=(c,o,label)=>c.inv.coal>0||c.inv.charcoal>0?act('Coloque carvão na '+label,'Abrir','open',c.coords(o.i),'coal')
 :act('Colete 20 carvões para a '+label,'Localizar','collect','coal','coal');
const running=(c,o)=>!!c.ELECTRIC_BASE[o.m.type]||fuelOf(o.m)>0;
const atShip=(c,o)=>c.grid[follow(c,o.i)?.end]?.type==='shiplarge';
// Já vende e nada está parado: vale a ligação que o jogador escolheu, como um braço ou outra empresa.
const flowing=(c,k,o)=>auto(c,k)>0&&o.m.status!=='Saída bloqueada';
const selling=(c,k,flow,o)=>act(auto(c,k)?flow+' já vende por esteira · '+auto(c,k)+'/'+goal:flow+' está a caminho da Expedição','Ver','open',c.coords(o.i),k);

function sourceLine(c,k){
 const s=sources[k],{source,machine}=s,label=s.sourceName+(k==='cuplate'?' de cobre':'');
 const from=placed(c,...variants(c,source)).find(o=>c.deposits[o.m.depositId]?.k===s.raw);
 if(!from)return buy(c,source,label,s.on,s.raw);
 // Máquina da receita ou, na falta, uma livre: a última fornalha sem ferro nem linha própria.
 const list=placed(c,...variants(c,machine)),own=list.find(o=>o.m.recipe===k);
 const free=own?null:machine!=='furnace'?list[0]:list.length>1?list.find(o=>!o.m.buf?.iron&&!o.m.out?.plate)??list.at(-1):null;
 if(!own)return free?act(s.recipe,'Abrir','open',c.coords(free.i),k):buy(c,machine,s.name,s.near,c.coords(from.i));
 if(!running(c,from))return refuel(c,from,label);
 if(follow(c,from.i)?.end!==own.i&&!flowing(c,k,from))return belts('Leve '+(k==='cuplate'?'o ':'a ')+s.rawName+' até a '+s.name+' com esteiras');
 if((own.m.buf?.[s.raw]||0)>0&&!running(c,own))return refuel(c,own,s.name+(k==='cuplate'?' de cobre':''));
 if(!atShip(c,own)&&!flowing(c,k,own))return belts('Ligue a '+s.name+(k==='cuplate'?' de cobre':'')+' à Expedição com esteiras');
 return selling(c,k,s.flow,own);
}
// A montadora entra na linha de ferro, no lugar de uma esteira. lines: training-lines-001.js.
function gearLine(c,lines){
 const list=placed(c,...variants(c,'assembler')),spot=lines?.plant?.gear?.line??null;
 const inLine=(lines?.sale?.linked&&lines.sale.via||[]).map(i=>list.find(o=>o.i===i)).find(Boolean);
 const own=inLine??list.find(o=>o.m.recipe==='gear'&&(auto(c,'gear')||o.m.buf?.plate||follow(c,o.i)?.end!=null));
 if(!own){
  const kit=variants(c,'assembler').some(t=>c.kit[t]>0);
  if(!kit&&!list.length)return buy(c,'assembler','montadora','',null);
  if(!spot&&kit)return buy(c,'assembler','montadora','perto da Expedição',lines?.plant?.gear?.place??null);
  if(!spot)return belts('Leve o ferro até a montadora e dela até a Expedição');
  const at={x:spot.x,z:spot.z,dir:spot.dir};
  if(spot.belt!==null)return act('Selecione a esteira marcada e use Remover: a montadora entra ali','Mostrar','locate',at,'belt');
  if(kit)return {...buy(c,'assembler','montadora','no espaço que ficou na linha',at)};
  return act('Mova a montadora para o espaço que ficou na linha','Mostrar','locate',at,'assembler');
 }
 if(own.m.recipe!=='gear')return act('Na montadora, escolha Engrenagem','Abrir','open',c.coords(own.i),'gear');
 if(!running(c,own))return refuel(c,own,'montadora');
 if(!inLine&&!atShip(c,own)&&!flowing(c,'gear',own))return belts('Ligue a montadora à Expedição com esteiras');
 return selling(c,'gear','A engrenagem',own);
}
// Passos já cumpridos, com os contratos abertos ou não.
export function stepsDone(c){return nextSteps.filter(s=>finished(c,s)).map(s=>s.product);}
// saved: 'off' quando o jogador recolheu o cartão.
export function createNextSteps(saved){
 let off=saved==='off';
 return {
  get off(){return off;},
  dismiss(){off=true;},resume(){off=false;},reset(){off=false;},
  save:()=>off?'off':undefined,
  // null: contratos abertos, nada a sugerir. at: passo atual, de 1 a of.
  view(c,lines=null){
   const status=c.varietyStatus();
   if(status.contracts)return null;
   const list=nextSteps.map(s=>({...s,done:finished(c,s),reward:status.paid.includes(s.product)?0:Math.round(c.I[s.product][2]*goal*varietyRules.reward)}));
   const at=list.findIndex(s=>!s.done),step=list[at];
   if(step)return {...step,...(step.product==='gear'?gearLine(c,lines):sourceLine(c,step.product)),at:at+1,of:list.length,list,count:Math.min(goal,auto(c,step.product)),goal};
   // Fez os três e ainda falta uma linha: a de ferro, se o tutorial foi pulado, por exemplo.
   return {title:'Contratos',why:'Os contratos abrem com '+needed+' produtos vendidos por esteira.',at:list.length,of:list.length,list,reward:0,goal:0,count:0,
    ...act(auto(c,'plate')<goal?'Venda ferro por esteira · '+auto(c,'plate')+'/'+goal:'Venda mais um produto por esteira','Ver receitas','guide',null,null)};
  },
 };
}
