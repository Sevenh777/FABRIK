// Capítulo C10 — Progressão e pesquisa (documento 11). Só leitura do estado.
// As etapas 06 a 12 são opcionais (P3): comprar a região e atender um contrato regular não bloqueia C11.
import {view,shopAt,screenOf} from './training-chapters-001.js?v=008';
import {has,lab,gather,onMap,catalog,any,byButton,leave,benched,benchWait} from './training-logistics-001.js?v=009';

export const lesson={region:3,project:'industrialStorage',page:'laboratory',batch:{plank:20,crate:5}};
const money=n=>'R$ '+n;
// Empresa que atende cada região: a encomenda é da empresa da região comprada.
const companies=[['timber','TIMBER',3],['vertice','VÉRTICE',8],['infin','INFIN ENERGY',5],['nexus','PETROQUÍMICA NEXUS',7],['atlas','ATLAS',0],['ferrum','FERRUM.INC',2]];
const orders={timber:'lumberOrder',vertice:'verticeOrder',infin:'infinOrder',nexus:'nexusOrder',atlas:'atlasOrder',ferrum:'ferrumOrder'};
const owned=w=>w.core.regions.filter(r=>r.owned&&r.id!==4);
const expanded=w=>owned(w).length>0;
const gap=w=>Math.max(0,w.core.regionPrice(lesson.region)-w.core.getCash());
export const contract=w=>{
 for(const [key,name,id] of companies){
  if(!w.core.regions[id]?.owned)continue;
  const o=w.core[orders[key]]?.();if(!o?.available||o.locked)continue;
  return {key,name,offer:o.offer,active:o.contracts[0]??null,completed:o.completed,next:o.next};
 }
 return null;
};
const product=w=>{const o=contract(w);return (o?.active??o?.offer)?.product??null;};
// Lote integral (só em saves de versões anteriores) não aceita entrega em partes: essas etapas são dispensadas.
const handmade=w=>contract(w)?.active?.partial!==false&&(Object.hasOwn(lesson.batch,product(w)??''));
const remaining=w=>{const a=contract(w)?.active;return a?Math.max(0,a.quantity-a.delivered):0;};
const batch=w=>Math.max(1,Math.min(lesson.batch[product(w)]??1,remaining(w)));
const delivered=w=>Object.values(w.core.counters().delivered.manual).reduce((n,x)=>n+x,0);
const project=w=>w.core.companyProjects?.('atlas',null)?.find(p=>p.id===lesson.project);

const c10=s=>({chapter:10,lesson:12,legacy:19,skill:'Progressão',fresh:true,guided:true,item:'plank',tool:'inspect',panel:any,find:[],...s});
const optional=s=>c10({optional:true,...s});
const deal=s=>optional({lesson:13,skill:'Contratos',applies:w=>!!contract(w),...s});
const opener=w=>contract(w)?.key==='timber'?'order':contract(w)?.key;
const on=(screen,here,label)=>w=>view(w).screen===screen?typeof here==='function'?here(w):here:byButton(label,w);
const atOrder=here=>w=>{const c=contract(w);return on(screenOf(c.key),here,c.key==='timber'?'Ver TIMBER':'Ver '+c.name)(w);};

// Fabricação do lote: tábua sai de madeira; caixa, de tábuas.
const lacking=w=>Math.max(0,batch(w)-has(w,product(w))-benched(w,product(w)));
const planks=w=>product(w)==='crate'?Math.max(0,lacking(w)*4-has(w,'plank')-benched(w,'plank')):lacking(w);
const making=w=>product(w)==='crate'&&has(w,'plank')>=4&&lacking(w)?'crate':'plank';
// A bancada já tem tudo o que falta, ou está com outra receita.
const benchBusy=w=>{const b=w.core.benchStatus();return !!b&&(b.k!==making(w)||!lacking(w)||making(w)==='plank'&&!planks(w));};
const woodless=w=>making(w)==='plank'&&has(w,'wood')<1&&!benchBusy(w);

export const progressSteps=[
 c10({id:'C10-01',skill:'Reputação',title:'Abra a ficha da TIMBER',action:'Abra o painel da TIMBER e veja a Reputação.',help:'Cada empresa guarda a própria reputação com você. O botão ao lado da instrução abre o painel.',open:'order',focus:['[data-reputation]'],quick:'Abra o painel da TIMBER',
  prompt:on('yard','Esta é a ficha da TIMBER','Ver TIMBER'),read:w=>+(view(w).screen==='yard')}),
 c10({id:'C10-02',skill:'Reputação',title:'Leia o próximo nível',action:'Toque na linha do próximo nível.',help:'Contratos aumentam a reputação, e vendas também contam. Cada nível dá desconto e encomendas melhores.',open:'order',field:'reputation',focus:['[data-field=reputation]'],quick:'Toque na linha do próximo nível',
  prompt:on('yard',{touch:'Toque na linha Próximo nível',mouse:'Clique na linha Próximo nível',pad:'Escolha a linha Próximo nível e pressione A'},'Ver TIMBER'),read:w=>+(view(w).read==='reputation'||!w.core.companyReputation('timber')?.next)}),
 c10({id:'C10-03',lesson:14,skill:'Projetos',title:'Veja um projeto técnico',action:'Na RECONSTRUTORA ATLAS, toque em Armazenamento industrial.',help:'Projetos liberam equipamentos novos na fabricadora. Aqui é só para conhecer: nada é cobrado.',item:'warehouse',seller:'atlas',target:'atlas',field:lesson.project,focus:['[data-tab=buy]:not(.active)','[data-field='+lesson.project+']'],quick:'Veja os Projetos técnicos da ATLAS',applies:w=>!!project(w),
  prompt:shopAt('atlas','ATLAS',w=>'Comprar → Projetos técnicos → escolha o nome Armazenamento industrial, sem comprar'),read:w=>+(view(w).read===lesson.project||project(w).unlocked)}),
 c10({id:'C10-04',lesson:14,skill:'Pesquisa',title:'Veja o caminho da pesquisa',action:'No Guia industrial, abra a página do Laboratório Industrial.',help:'Um projeto pode ser comprado na empresa ou pesquisado no laboratório, com componentes. O laboratório é um investimento para mais tarde.',item:'laboratory',open:'lab',focus:['#guideShortcut'],quick:'Guia industrial → Laboratório Industrial',
  prompt:on('guide',{touch:'Busque Laboratório e toque no cartão',mouse:'Busque Laboratório e clique no cartão',pad:'Busque Laboratório e pressione A no cartão'},'Ver laboratório'),read:w=>+(view(w).screen==='guide'&&view(w).item===lesson.page)}),
 c10({id:'C10-05',skill:'Expansão',title:'Abra o Mapa',action:'Abra o Mapa, na lateral da tela.',help:'O mapa tem nove regiões. Cada uma mostra os recursos e o preço. Só dá para comprar as vizinhas das suas.',item:'wood',open:'regions',focus:['#sideRegions'],quick:'Abra o Mapa, na lateral',
  prompt:on('regions','Este é o mapa de regiões','Abrir mapa'),read:w=>+(view(w).screen==='regions')}),
 optional({id:'C10-06',skill:'Expansão',title:'Escolha a região Florestal',action:'No Mapa, toque em Florestal.',help:'Ela tem madeira de sobra. Pode escolher outra, se preferir.',item:'wood',open:'regions',focus:['[data-region="'+lesson.region+'"]'],quick:'Mapa → Florestal',applies:w=>!expanded(w),
  prompt:on('regions',w=>({touch:'Toque em Florestal · '+money(w.core.regionPrice(lesson.region)),mouse:'Clique em Florestal · '+money(w.core.regionPrice(lesson.region)),pad:'Escolha Florestal · '+money(w.core.regionPrice(lesson.region))}),'Abrir mapa'),
  read:w=>{const r=w.core.regions[view(w).item];return +(view(w).screen==='regions'&&!!r&&!r.owned);}}),
 optional({id:'C10-07',skill:'Economia',title:'Junte o preço da região',action:'Mantenha a fábrica rendendo até juntar o preço da região.',help:'Explore à vontade enquanto a linha vende. Não quer esperar? Abra a ajuda e escolha Seguir sem a região.',item:'wood',target:'furnace',tool:null,quick:'Junte o preço da região',applies:w=>!expanded(w),
  prompt:w=>gap(w)?'Faltam '+money(gap(w))+' para a região · reabasteça a linha enquanto espera':'Você já tem o dinheiro',read:w=>+(expanded(w)||!gap(w))}),
 optional({id:'C10-08',skill:'Expansão',title:'Desbloqueie a região',action:'Em Mapa → Florestal, toque em Desbloquear.',help:'A compra é única e abre os recursos da região.',item:'wood',open:'regions',focus:['[data-unlock]','[data-region="'+lesson.region+'"]'],quick:'Mapa → Florestal → Desbloquear',
  prompt:on('regions',w=>gap(w)&&view(w).item===String(lesson.region)?'Faltam '+money(gap(w)):view(w).item===String(lesson.region)?'Escolha Desbloquear · '+money(w.core.regionPrice(lesson.region)):'Escolha Florestal','Abrir mapa'),read:w=>+expanded(w)}),
 deal({id:'C10-09',title:'Aceite uma encomenda',action:'Abra o painel da empresa e aceite a encomenda.',help:'Encomendas regulares pagam conforme a entrega e não têm prazo, a não ser que o cartão diga Urgente.',open:opener,focus:['[data-accept]'],quick:'Aceite uma encomenda',
  prompt:atOrder(w=>contract(w).offer||contract(w).active?'Confira o pedido e escolha Aceitar encomenda':'Sem oferta agora · uma nova aparece em instantes'),read:w=>+!!contract(w)?.active}),
 deal({id:'C10-10',lesson:1,skill:'Fabricação manual',title:'Prepare um lote parcial',action:'Fabrique uma parte do pedido em Construir → Produtos.',help:'O pedido pode ser entregue aos poucos. Para o resto, uma serraria faz as tábuas sozinha.',goal:batch,quick:'Fabrique uma parte do pedido',
  applies:w=>!!contract(w)?.active&&handmade(w),target:w=>woodless(w)?'wood':undefined,tool:w=>woodless(w)?'hand':null,build:w=>woodless(w)||benchBusy(w)?null:making(w),focus:w=>['[data-build='+making(w)+']','[data-mode=products]:not(.active)','#bar [data-tool=build]'],
  prompt:w=>!contract(w)?.active?'Pedido encerrado: aceite outro no painel da empresa':benchBusy(w)?benchWait(w):woodless(w)?gather(w,'wood',0,Math.ceil(planks(w)/2)):onMap(w=>view(w).screen==='build'?'Produtos → '+(making(w)==='crate'?'Caixa':'Tábua')+' · faltam '+lacking(w)+(product(w)==='crate'?' caixas':' tábuas'):catalog('Produtos',making(w)==='crate'?'Caixa':'Tábua')(w))(w),
  read:w=>has(w,product(w))}),
 deal({id:'C10-11',title:'Entregue na empresa',action:'Abra a empresa e entregue o que preparou.',help:'O pagamento parcial entra na hora. A entrega à mão é feita no painel da empresa; por esteira, em qualquer momento.',since:true,seller:w=>contract(w)?.key,quick:'Entregue uma parte do pedido',applies:w=>!!contract(w)?.active&&handmade(w),target:w=>contract(w)?.key,
  focus:['[data-trade^=delivery-] .buyAction'],prompt:w=>{const c=contract(w);return !has(w,product(w))?'Falta o produto: fabrique mais em Construir → Produtos':shopAt(c.key,c.name,'Entregar → '+w.core.I[product(w)][0]+' → quantidade → Entregar')(w);},read:delivered}),
 deal({id:'C10-12',title:'Acompanhe o contrato',action:'No painel da empresa, toque na linha do pagamento do contrato.',help:'O contrato continua valendo enquanto você explora. Termine quando quiser.',open:opener,field:'reward',focus:['[data-contract] [data-field=reward]'],quick:'Confira quanto falta do contrato',applies:w=>!!contract(w)?.active,
  prompt:w=>view(w).visiting&&!view(w).screen?leave:atOrder(w=>'Faltam '+remaining(w)+' × '+w.core.I[product(w)][0]+' · escolha a linha do pagamento')(w),read:w=>+(view(w).read==='reward'||!contract(w)?.active)}),
];
