// Capítulo C06 — Contratos (documento 11). Só leitura do estado: quem paga o pedido é o núcleo.
// view.read: campo que o jogador tocou. view.item: assunto do painel aberto (empresa, no histórico).
// Pedido de apresentação da TIMBER; com a região dela já comprada, vale uma encomenda regular (seção 5.4).
import {view,shopAt} from './training-chapters-001.js?v=008';
import {lineTrouble} from './training-lines-001.js?v=006';
import {has,lab,onMap,gather,atDepot,placeFocus,watching,watched,laying,belt,needs,missing,collectIron,catalog,autoSold,any,byButton,benched,benchWait} from './training-logistics-001.js?v=009';
import {store,built,at,info,opened,using,target} from './training-storage-001.js?v=008';

export const lesson={iron:5};
export const orderOf=w=>{
 const first=w.core.firstTimberOrder?.();
 if(first)return {...first,first:true};
 const o=w.core.lumberOrder?.();if(!o?.available)return null; // antes de os contratos abrirem, o capítulo não se aplica
 const a=o.contracts?.[0],shown=a??o.offer;
 return {first:false,locked:o.locked,product:shown?.product??null,quantity:shown?.quantity??0,reward:shown?.reward??0,gain:shown?.gain??0,serial:shown?.serial,
  accepted:!!a||o.completed>0,completed:o.completed>0,delivered:a?a.delivered:o.completed>0?shown?.quantity??0:0,next:o.next};
};
const first=w=>!!orderOf(w)?.first;
const byHand=w=>['plank','crate'].includes(orderOf(w)?.product);
const plural=(n,k)=>k==='crate'?n===1?'1 caixa':n+' caixas':n===1?'1 tábua':n+' tábuas';
const left=w=>{const o=orderOf(w);return Math.max(0,o.quantity-o.delivered);};
// Em trânsito entre o depósito e a Expedição.
const moving=(w,k)=>{const l=view(w).lines?.timber;return l?l.path?.reduce((n,p)=>{const m=w.core.grid[w.core.idx(p.x,p.z)];return n+(m?.type==='belt'&&m.item===k);},0)??0:0;};
const stocked=(w,k)=>first(w)?(info(w)?.stock[k]||0)+moving(w,k):0;
// Prontas para o pedido: em mãos, guardadas, a caminho ou já entregues.
const ready=w=>{const o=orderOf(w);return Math.min(o.quantity,o.delivered+has(w,o.product)+stocked(w,o.product));};
// O que ainda precisa entrar na bancada.
const lacking=w=>Math.max(0,orderOf(w).quantity-ready(w)-benched(w,orderOf(w).product));
const woodFor=w=>{const n=lacking(w);return orderOf(w).product==='crate'?Math.ceil(Math.max(0,n*4-has(w,'plank')-benched(w,'plank'))/2):Math.ceil(n/2);};
const linked=w=>!!view(w).lines?.timber?.linked;
const beltWood=w=>!first(w)||linked(w)?0:built(w)&&view(w).lines?.timber?.path?needs(w,'timber').wood:2;
const woodGoal=w=>woodFor(w)+beltWood(w);
const crafting=w=>{
 const o=orderOf(w).product,n=lacking(w),k=!n?null:o==='crate'&&has(w,'plank')<4?woodFor(w)?'plank':null:o,b=w.core.benchStatus();
 return b&&b.k!==k?null:k;
};
const craft=onMap(w=>{
 const k=crafting(w);if(!k)return benchWait(w)??lab;
 if(has(w,'wood')<1&&k==='plank')return gather(w,'wood',0,woodFor(w));
 const name=k==='crate'?'Caixa':'Tábua',v=view(w);
 return v.screen==='build'?'Produtos → '+name+' → faltam '+(k==='plank'&&orderOf(w).product==='crate'?plural(woodFor(w)*2,'plank'):plural(lacking(w),orderOf(w).product)):catalog('Produtos',name)(w);
});
const orderPanel=text=>w=>{
 const v=view(w);
 return v.screen==='yard'?typeof text==='function'?text(w):text:byButton('Ver TIMBER',w);
};
const pay=w=>{const o=orderOf(w);return o.quantity+' × '+w.core.I[o.product][0]+' · R$ '+o.reward+' · reputação +'+o.gain;};
const waiting=w=>{const o=orderOf(w);return !o.product?'Sem pedido agora. Um novo aparece aqui em instantes':o.locked?'A oferta espera a região Florestal':null;};

const c06=s=>({chapter:6,lesson:13,legacy:19,skill:'Contratos',fresh:true,guided:true,item:'plank',tool:'inspect',find:['wood','iron'],...s});
const card=s=>c06({panel:'yard',open:'order',applies:w=>!!orderOf(w),...s});
// Faixa do depósito até a Expedição: só o pedido de apresentação é retirado nela.
const lane=s=>c06({applies:first,target,panel:'machine',item:'storage',find:['wood','iron','furnace'],...s});
const near=s=>lane({near:l=>l.depot?.store,...s});
const complete=w=>orderOf(w).delivered>=orderOf(w).quantity;
const toStore=w=>Math.max(0,orderOf(w).quantity-orderOf(w).delivered-stocked(w,'plank'));

// Causa da parada, na ordem em que o jogador consegue resolver.
const cause=w=>{
 if(!built(w))return {text:'Falta o depósito: coloque outro na marca',target:target(w)};
 const t=lineTrouble(w.core,view(w).lines,'timber');if(t)return {text:t.text,target:t.at?{...t.at,radius:1.4}:target(w),build:'belt'};
 const d=info(w),k=orderOf(w).product;
 if(!lacking(w)&&benched(w,k)&&!stocked(w,k))return {text:benchWait(w),craft:true};
 if(lacking(w))return {text:'Faltam '+plural(lacking(w),k)+': fabrique mais',craft:true};
 if(has(w,k)&&!stocked(w,k))return {text:'Guarde '+plural(Math.min(left(w),has(w,k)),k)+' no depósito',target:target(w),store:true};
 if(!d.export)return {text:'Saída automática DESATIVADA: abra o depósito e ligue',target:target(w)};
 return null;
};
const delivering=w=>{
 const o=orderOf(w),c=o.first?cause(w):null,v=view(w);
 if(!o.first)return shopAt('timber','TIMBER','Entregar → '+w.core.I[o.product]?.[0]+' → Entregar')(w);
 if(!c)return v.screen==='machine'||v.screen==='build'?lab:'Tábuas a caminho da Expedição';
 if(c.craft)return craft(w);
 if(c.store)return atDepot(w,store(w),'Tábua → '+left(w)+' → Guardar quantidade');
 return v.screen&&v.screen!=='machine'?lab:c.text;
};

export const contractSteps=[
 card({id:'C06-01',title:'Abra o pedido da TIMBER',action:'Abra o pedido da TIMBER.',help:'Empresas pedem produtos em quantidade e pagam por lote. O botão ao lado da instrução abre o pedido.',quick:'Abra o pedido da TIMBER',
  prompt:orderPanel('Este é o pedido'),read:w=>+(view(w).screen==='yard'||orderOf(w).accepted)}),
 card({id:'C06-02',title:'Confira quantidade e pagamento',action:'Toque na linha do pagamento do pedido.',help:'Antes de aceitar, veja quanto entregar e quanto recebe. Reputação libera descontos e projetos.',quick:'Confira o pagamento',
  field:'reward',focus:['[data-field=reward]'],prompt:orderPanel(w=>waiting(w)??'Toque na linha do pagamento: '+pay(w)),read:w=>+(view(w).read==='reward'||orderOf(w).accepted)}),
 card({id:'C06-03',title:'Aceite o pedido',action:'Aceite o pedido.',help:'Aceite antes de enviar: sem o aceite, a tábua é uma venda comum. Este pedido não tem prazo.',quick:'Aceite o pedido',
  focus:['[data-accept]'],prompt:orderPanel(w=>waiting(w)??'Toque em Aceitar'),read:w=>+orderOf(w).accepted}),
 c06({id:'C06-04',lesson:1,skill:'Planejamento',title:'Colete madeira para o pedido',action:'Junte 7 madeiras: 5 viram tábuas e 2 viram esteiras.',help:'A madeira da jazida volta a crescer. Se já tiver tábuas prontas, a conta diminui.',item:'wood',tool:'hand',target:'wood',
  applies:w=>!!orderOf(w)&&byHand(w),quick:'Colete madeira',goal:w=>Math.max(1,woodGoal(w)),prompt:onMap(w=>gather(w,'wood',has(w,'wood'),woodGoal(w))),read:w=>woodGoal(w)?has(w,'wood'):1}),
 c06({id:'C06-05',lesson:1,skill:'Fabricação manual',title:'Fabrique as tábuas do pedido',action:'Em Construir → Produtos, toque em Tábua até completar o pedido.',help:'Uma madeira rende duas tábuas. Elas ficam no inventário até você enviar.',panel:'build',
  applies:w=>!!orderOf(w)&&byHand(w),goal:w=>orderOf(w).quantity,quick:'Fabrique as tábuas',tool:w=>crafting(w)==='plank'&&!has(w,'wood')?'hand':null,target:w=>crafting(w)==='plank'&&!has(w,'wood')?'wood':undefined,
  build:w=>crafting(w)&&(crafting(w)!=='plank'||has(w,'wood'))?crafting(w):null,focus:w=>['[data-build='+crafting(w)+']','[data-mode=products]:not(.active)','#bar [data-tool=build]'],prompt:craft,read:ready}),
 lane(belt('timber',{id:'C06-06',lesson:5,skill:'Logística',panel:'build',title:'Ligue o depósito à Expedição',action:'Marque 1 na saída do depósito, 2 na entrada da Expedição e confirme em ✓.',help:'São duas células. Cada uma custa uma madeira e um ferro. Faltou ferro? Recolha na fornalha ou direto da esteira da linha.',quick:'Ligue o depósito à Expedição',
  pickup:true,target:w=>!built(w)||view(w).lines.timber?.path===null&&!view(w).lines.timber?.bad?target(w):missing(w,'timber')?needs(w,'timber').wood>has(w,'wood')?'wood':'furnace':view(w).lines.timber?.bad?{...view(w).lines.timber.bad,radius:1.4}:'line',
  prompt:using(w=>complete(w)?'Pedido entregue':missing(w,'timber')&&needs(w,'timber').wood<=has(w,'wood')?collectIron(missing(w,'timber')+' · recolha na fornalha ou na esteira')(w)
   :laying('timber',{touch:'Toque em 1 no depósito, em 2 na Expedição e em ✓',mouse:'Clique em 1 no depósito, em 2 na Expedição e em ✓',pad:'Pressione A no depósito, A na Expedição e RT'})(w)),read:w=>+(linked(w)||complete(w))})),
 near({id:'C06-07',lesson:7,skill:'Armazenamento',title:'Abra o depósito',action:'Abra o depósito da faixa da TIMBER.',help:'Você vai guardar as tábuas nele, como já fez com as pedras.',quick:'Abra o depósito',
  prompt:using(w=>atDepot(w,store(w),'Depósito aberto')),read:w=>+(complete(w)||opened(w))}),
 near({id:'C06-08',lesson:7,panel:any,title:'Guarde as 10 tábuas',action:'Em Guardar e retirar, escolha Tábua, quantidade 10 e Guardar quantidade.',help:'Se o depósito recusar, veja em Receber se ele aceita Todos os materiais.',item:'plank',goal:w=>orderOf(w).quantity,quick:'Guarde as 10 tábuas',
  build:w=>built(w)&&lacking(w)?crafting(w):null,focus:w=>lacking(w)?[]:['[data-transfer]:not([open]) summary','[data-store]'],
  prompt:using(w=>{const d=info(w);return lacking(w)||benched(w,'plank')||!has(w,'plank')?craft(w):atDepot(w,store(w),d.filter!=='all'&&d.filter!=='plank'?'Em Receber, escolha Todos os materiais':d.capacity-d.used<w.core.itemVolume.plank?'Depósito cheio: retire algum material':'Tábua → '+toStore(w)+' → Guardar quantidade');}),
  read:w=>orderOf(w).delivered+stocked(w,'plank')}),
 near({id:'C06-09',lesson:7,skill:'Armazenamento',title:'Ative a saída automática',action:'Toque no botão da Saída automática até aparecer ATIVADA.',help:'Ligada, ela manda as tábuas pela esteira, uma a uma.',quick:'Saída automática: ATIVADA',focus:['[data-export]'],
  prompt:using(w=>opened(w)?'DESATIVADA: toque para ligar e enviar as tábuas':view(w).visiting?atDepot(w,store(w),''):view(w).screen?lab:'Abra o depósito e ligue a Saída automática'),read:w=>+(complete(w)||!!info(w)?.export)}),
 c06({id:'C06-10',title:'Acompanhe a entrega',action:'Acompanhe o contador do pedido até o fim.',help:'Se o contador parar, a instrução diz o que falta. O pagamento sai quando o último item chega.',applies:w=>!!orderOf(w)?.product,goal:w=>orderOf(w).quantity,quick:'Acompanhe a entrega',line:'timber',
  seller:w=>first(w)?null:'timber',panel:any,target:w=>first(w)?cause(w)?.target??'shiplarge':'lumberyard',build:w=>first(w)&&cause(w)?.craft&&has(w,'wood')?crafting(w):null,near:l=>l.depot?.store,
  prompt:delivering,read:w=>orderOf(w).delivered}),
 card({id:'C06-11',title:'Confira o histórico da TIMBER',action:'No painel do pedido, abra o Histórico de encomendas.',help:'O histórico guarda quanto você entregou, o que recebeu e a reputação ganha. Cada pedido é pago uma única vez.',quick:'Abra o histórico da TIMBER',focus:['[data-history]'],
  prompt:orderPanel('Toque em Histórico de encomendas'),read:w=>+(view(w).screen==='contractHistory'&&view(w).item==='timber')}),
 near({id:'C06-12',lesson:12,skill:'Comércio',title:'Venda 5 ferros pelo depósito',action:'Guarde 5 ferros no depósito, com a saída ligada.',help:'O que não faz parte de um pedido é vendido pelo preço do dia assim que chega à Expedição.',item:'plate',quick:'Venda ferro pelo depósito',
  applies:(w,status)=>status('C04-17')==='off'&&built(w)&&linked(w),target:w=>has(w,'plate')||view(w).screen?target(w):'furnace',pickup:w=>!has(w,'plate'),focus:w=>info(w)?.export?['[data-transfer]:not([open]) summary','[data-store]']:['[data-export]'],
  prompt:using(w=>info(w).stock.plate||moving(w,'plate')?info(w).export?'Ferro a caminho da Expedição':'Ligue a Saída automática do depósito':has(w,'plate')?atDepot(w,store(w),info(w).export?'Ferro → '+Math.min(lesson.iron,has(w,'plate'))+' → Guardar quantidade':'Ligue a Saída automática'):collectIron('Recolha ferro na fornalha ou no depósito dela')(w)),read:w=>+autoSold(w)}),
];
