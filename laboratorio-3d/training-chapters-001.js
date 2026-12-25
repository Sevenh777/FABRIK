// Capítulos C01 e C02 do roteiro (documento 11). Só leitura do estado: não dão dinheiro nem item.
// world: {core,pan,zoom,view}. view descreve a tela: {turn,selected,tool,screen,tab,visiting,near,mark}.
const view=w=>w.view||{};
const owned=c=>(c.kit.furnace||0)+(c.kit.electricfurnace||0)>0||c.grid.some(m=>m?.type==='furnace'||m?.type==='electricfurnace');
export const furnacePrice=c=>c.companyPrice('ferrum','furnace',1);
const missing=c=>Math.max(0,furnacePrice(c)-c.getCash());
const sells=w=>!w.core.canHandBuild('furnace');
const FERRUM='FERRUM.INC';

export function expedition(c){return c.grid.findIndex((m,i)=>m?.type==='shiplarge'&&c.regionAt(i)?.id===4);}
// Quem já tem a fornalha não refaz a coleta e as vendas que serviam para comprá-la.
const funding=(goal,read)=>w=>owned(w.core)?goal:read(w);
const gathered=(k,goal)=>funding(goal,w=>Math.max(w.core.inv[k]||0,w.core.counters().collected[k]||0));

const enter={touch:'Engrenagem → Modo operacional',mouse:'Engrenagem → Modo operacional',pad:'Pressione Select para entrar no Modo operacional'};
const inspect={touch:'Mire na '+FERRUM+' e toque em Inspecionar',mouse:'Mire na '+FERRUM+' e pressione E',pad:'Mire na '+FERRUM+' e pressione A'};
// Instrução das etapas do balcão, conforme onde o jogador está.
const counter=text=>w=>{
 const v=view(w);
 if(!v.near)return 'Vá até a '+FERRUM;
 if(v.screen!=='ferrum')return inspect;
 return typeof text==='function'?text(w):text;
};
const short=w=>missing(w.core)?'Faltam R$ '+missing(w.core)+' · Venda mais, ou colete e volte':null;

const c01=s=>({chapter:1,legacy:2,lesson:0,fresh:true,...s});
const c02=s=>({chapter:2,legacy:2,lesson:1,fresh:true,...s});
const shop=s=>c02({skill:'Comércio',seller:'ferrum',panel:'ferrum',applies:sells,...s});

export const chapterSteps=[
 c01({id:'C01-01',legacy:0,skill:'Câmera',title:'Mova a visão',action:'Mova a visão pelo mapa.',
  help:'Se você se perder, a engrenagem tem o botão Fábrica, que volta ao ponto inicial.',
  quick:{touch:'Arraste o mapa com um dedo',mouse:'Arraste o mapa com o botão esquerdo',pad:'Mova o analógico esquerdo'},read:w=>+!!w.pan}),
 c01({id:'C01-02',legacy:1,skill:'Câmera',title:'Aproxime e afaste',action:'Aproxime a visão e depois afaste.',
  help:'De perto fica mais fácil construir. De longe dá para planejar as esteiras.',
  quick:{touch:'Abra e feche dois dedos no mapa',mouse:'Use a roda do mouse para aproximar e afastar',pad:'RT aproxima e LT afasta. Use os dois'},read:w=>+!!w.zoom}),
 c01({id:'C01-03',skill:'Câmera',title:'Gire a visão',action:'Gire a visão para ver a fábrica de outro lado.',
  help:'Girar ajuda a enxergar entradas e saídas que ficam atrás das máquinas.',
  quick:{touch:'Gire com dois dedos no mapa',mouse:'Arraste com o botão direito, ou use Q e E',pad:'Mova o analógico direito para os lados'},read:w=>+(view(w).turn>=.35)}),
 c01({id:'C01-04',skill:'Seleção',title:'Selecione a Expedição',action:'Selecione a Expedição, onde seus produtos serão vendidos.',
  help:'Use Interagir. Uma estrutura selecionada mostra os botões dela ao lado.',tool:'inspect',target:'shiplarge',
  quick:{touch:'Toque na Expedição',mouse:'Clique na Expedição',pad:'Leve a mira até a Expedição e pressione A'},
  read:w=>+(expedition(w.core)<0||view(w).selected===expedition(w.core))}),
 c01({id:'C01-05',skill:'Interface',title:'Abra o inventário',action:'Abra o inventário.',
  help:'O botão é a caixa na lateral da tela. Tudo o que você coleta fica ali.',panel:'inventory',focus:['#sideInventory'],
  quick:{touch:'Toque na caixa, na lateral: é o inventário',mouse:'Clique na caixa, na lateral: é o inventário',pad:'Direcional ↑ abre o inventário'},
  read:w=>+(view(w).screen==='inventory')}),
 c01({id:'C01-06',skill:'Interface',title:'Feche o painel',action:'Feche o painel.',help:'Os painéis fecham sempre do mesmo jeito.',
  focus:['#economyClose'],quick:{touch:'Toque em × para fechar',mouse:'Clique em × para fechar',pad:'Pressione B para fechar'},read:w=>+!view(w).screen}),
 c01({id:'C01-07',skill:'Modos',title:'Entre no Modo operacional',action:'Entre no Modo operacional.',
  help:'Nele você anda pela fábrica e negocia com as empresas. No mapa, você constrói.',focus:['#visitModeButton','#close'],quick:enter,read:w=>+!!view(w).visiting}),
 c01({id:'C01-08',skill:'Movimento',title:'Ande até o círculo',action:'Ande até o círculo amarelo no chão.',
  help:'No celular, use o direcional virtual e arraste a tela para olhar. No teclado, WASD ou setas, e Shift para correr. No controle, os analógicos. Se ficar preso, volte ao mapa e entre de novo.',
  focus:['#visitModeButton','#close'],
  prompt:w=>{const {visiting,mark}=view(w);return !visiting?enter:!mark?'Volte ao mapa e entre de novo':'Ande até o círculo · '+Math.round(mark.distance)+' m '+mark.side;},
  quick:'Ande até o círculo amarelo',read:w=>+(!!view(w).visiting&&view(w).mark?.distance<=2)}),
 c01({id:'C01-09',skill:'Modos',title:'Volte ao mapa',action:'Volte ao mapa.',help:'Você pode trocar de modo quando quiser.',
  focus:['#visitExit'],quick:{touch:'Toque em Voltar ao mapa',mouse:'Pressione Esc para voltar ao mapa',pad:'Pressione Select para voltar ao mapa'},read:w=>+!view(w).visiting}),

 c02({id:'C02-01',skill:'Extração',title:'Escolha Coletar',action:'Escolha a ferramenta Coletar.',help:'Com ela você retira recursos das jazidas.',tool:'hand',
  quick:{touch:'Toque em Coletar',mouse:'Clique em Coletar',pad:'Direcional ← escolhe Coletar'},read:funding(1,w=>+(view(w).tool==='hand'||(w.core.inv.iron||0)>=35))}),
 c02({id:'C02-02',skill:'Extração',title:'Colete 35 minérios de ferro',action:'Mantenha pressionado sobre a jazida de ferro até juntar 35.',
  help:'Localizar mostra a jazida. Você vai vender 25 e guardar 10 para fundir. Também dá para coletar uma unidade por toque.',
  tool:'hand',collect:'ferro',target:'iron',item:'iron',quick:'Colete minério de ferro',goal:35,read:gathered('iron',35)}),
 c02({id:'C02-03',skill:'Extração',title:'Colete 20 carvões',action:'Mantenha pressionado sobre a jazida de carvão até juntar 20.',
  help:'Você vai vender 12 e guardar 8 para acender a fornalha.',tool:'hand',collect:'carvão',target:'coal',item:'coal',quick:'Colete carvão',goal:20,read:gathered('coal',20)}),
 c02({id:'C02-04',skill:'Extração',title:'Colete 10 madeiras',action:'Mantenha pressionado sobre os pinheiros da jazida até juntar 10.',
  help:'Use Localizar: árvores decorativas não dão madeira. A madeira da jazida volta a crescer. Ela será usada nas esteiras.',tool:'hand',collect:'madeira',target:'wood',item:'wood',quick:'Colete madeira',goal:10,
  read:w=>Math.max(w.core.inv.wood||0,w.core.counters().collected.wood||0)}),
 c02({id:'C02-05',skill:'Inventário',title:'Confira o que coletou',action:'Abra o inventário e confira o Min. ferro.',help:'Min. ferro é a matéria-prima. Ferro é o produto que sai da fornalha.',
  panel:'inventory',focus:['#sideInventory'],quick:{touch:'Abra o inventário, na lateral',mouse:'Abra o inventário, na lateral',pad:'Direcional ↑ abre o inventário'},
  read:funding(1,w=>+(view(w).screen==='inventory'))}),
 shop({id:'C02-06',panel:undefined,title:'Vá até a FERRUM.INC',action:'Vá até a FERRUM.INC.',help:'Ela compra minérios e metais e vende equipamentos. O botão Ir à loja leva você até a porta, no Modo operacional.',
  prompt:()=>'Vá até a '+FERRUM,quick:'Vá até a '+FERRUM,read:funding(1,w=>+!!view(w).near)}),
 shop({id:'C02-07',title:'Abra o balcão',action:'Mire na FERRUM.INC e interaja.',help:'O balcão só negocia com você por perto.',focus:['#visitInspect'],
  prompt:counter('Balcão aberto'),quick:inspect,read:funding(1,w=>+(!!view(w).near&&view(w).screen==='ferrum'))}),
 shop({id:'C02-08',title:'Venda 25 minérios de ferro',action:'Em Vender, escolha 25 em Min. ferro e confirme.',help:'Guarde 10 para fundir. O preço cai um pouco quando se vende muito de uma vez.',
  item:'iron',focus:['[data-tab=sell]:not(.active)','[data-trade="sale-iron"] .buyAction'],goal:25,prompt:counter(w=>(w.core.inv.iron||0)?'Vender → Min. ferro → quantidade 25 → Vender':'O minério acabou. Colete mais e volte'),
  quick:'Venda 25 minérios de ferro',read:funding(25,w=>w.core.counters().sold.manual.iron||0)}),
 shop({id:'C02-09',title:'Venda 12 carvões',action:'Em Vender, escolha 12 em Carvão mineral e confirme.',help:'Guarde 8 para acender a fornalha. A etapa termina quando o saldo paga a fornalha.',
  item:'coal',focus:['[data-tab=sell]:not(.active)','[data-trade="sale-coal"] .buyAction'],
  prompt:counter(w=>(w.core.inv.coal||0)>8?'Vender → Carvão mineral → quantidade 12 → Vender':short(w)||'Venda recebida'),
  quick:'Venda 12 carvões',read:funding(1,w=>+!missing(w.core))}),
 shop({id:'C02-10',title:'Confira o saldo',action:'Abra Comprar e compare o saldo com o preço da fornalha.',help:'O saldo também aparece no topo do mapa.',item:'furnace',focus:['[data-tab=buy]:not(.active)'],
  prompt:counter(w=>short(w)||'Abra Comprar e compare saldo e preço'),quick:'Abra Comprar e compare saldo e preço',
  read:funding(1,w=>+(!!view(w).near&&view(w).screen==='ferrum'&&view(w).tab==='buy'&&!missing(w.core)))}),
 shop({id:'C02-11',title:'Compre a fornalha',action:'Em Comprar, compre uma fornalha.',help:'O equipamento vai para o inventário. Você vai montá-lo no mapa.',item:'furnace',
  focus:['[data-tab=buy]:not(.active)','[data-trade="equipment-furnace"] .buyAction'],
  prompt:counter(w=>short(w)||'Comprar → Fornalha · R$ '+furnacePrice(w.core)),quick:'Compre uma fornalha',read:w=>+owned(w.core)}),
 c02({id:'C02-12',skill:'Modos',title:'Volte ao mapa',action:'Volte ao mapa para construir.',help:'As construções são feitas no mapa.',
  focus:['#visitExit'],quick:{touch:'Toque em Voltar ao mapa',mouse:'Pressione Esc para voltar ao mapa',pad:'Pressione Select para voltar ao mapa'},read:w=>+!view(w).visiting}),
];

// Célula a que se chega andando, a cerca de 8 células e de preferência à frente do jogador.
// Um caminho direto vale mais que contornar uma construção.
// clear(x,z): o jogador cabe ali. ahead: direção do olhar {x,z}.
export function walkMark({x,z},ahead,clear,distance=8){
 const from={x:Math.round(x),z:Math.round(z)},seen=new Set([from.x+','+from.z]),queue=[from];
 let best=null,score=-Infinity;
 const direct=(p,d)=>{for(let i=1;i<=d*2;i++)if(!clear(from.x+(p.x-from.x)*i/(d*2),from.z+(p.z-from.z)*i/(d*2)))return false;return true;};
 for(let n=0;n<queue.length;n++){
  const p=queue[n],dx=p.x-from.x,dz=p.z-from.z,d=Math.hypot(dx,dz);
  if(d>=3){
   const s=-2*Math.abs(d-distance)+(dx*ahead.x+dz*ahead.z)/d+(direct(p,d)?4:0);
   if(s>score){score=s;best=p;}
  }
  for(const [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const q={x:p.x+u,z:p.z+v},key=q.x+','+q.z;
   if(seen.has(key)||Math.hypot(q.x-from.x,q.z-from.z)>distance+2)continue;
   seen.add(key);
   if(clear(q.x,q.z)&&clear(p.x+u/2,p.z+v/2))queue.push(q);
  }
 }
 return best;
}
// Onde está a marca em relação ao olhar.
export function markSide(from,ahead,mark){
 const dx=mark.x-from.x,dz=mark.z-from.z,front=dx*ahead.x+dz*ahead.z,right=dz*ahead.x-dx*ahead.z;
 const angle=Math.atan2(right,front);
 return Math.abs(angle)<.6?'à frente':Math.abs(angle)>2.3?'atrás de você':angle>0?'à direita':'à esquerda';
}
