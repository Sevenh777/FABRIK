// Capítulos C01 a C03 do roteiro (documento 11). Só leitura do estado: não dão dinheiro nem item.
// world: {core,pan,zoom,view}. view descreve a tela: {turn,selected,tool,screen,tab,visiting,near,mark}
// e, em C03, {selectedType,machine,stateRead,port,pending,spot}: spot é a posição marcada para a fornalha.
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

const leaving={touch:'Toque em Voltar ao mapa',mouse:'Pressione Esc para voltar ao mapa',pad:'Pressione Select para voltar ao mapa'};
const enter={touch:'Engrenagem → Modo operacional',mouse:'Engrenagem → Modo operacional',pad:'Pressione Select para entrar no Modo operacional'};
const inspect={touch:'Mire na '+FERRUM+' e toque em Inspecionar',mouse:'Mire na '+FERRUM+' e pressione E',pad:'Mire na '+FERRUM+' e pressione A'};
// No mapa, tocar na empresa abre o mesmo balcão.
export const tapShop=name=>({touch:'Toque na '+name+' ou em Localizar',mouse:'Clique na '+name+' ou em Localizar',pad:'Leve a mira até a '+name+' e pressione A'});
// Instrução das etapas do balcão, conforme onde o jogador está.
const counter=text=>w=>{
 const v=view(w);
 if(!v.near)return v.visiting?'Vá até a '+FERRUM:tapShop(FERRUM);
 if(v.screen!=='ferrum')return inspect;
 return typeof text==='function'?text(w):text;
};
// O mesmo, para qualquer empresa. A TIMBER abre o painel do pátio.
export const screenOf=key=>key==='timber'?'yard':key;
export const shopAt=(key,name,text)=>w=>{
 const v=view(w);
 if(v.company!==key)return v.visiting?v.screen?{touch:'Toque em × e vá até a '+name,mouse:'Clique em × e vá até a '+name,pad:'Pressione B e vá até a '+name}:'Vá até a '+name:tapShop(name);
 if(v.screen!==screenOf(key))return {touch:'Mire na '+name+' e toque em Inspecionar',mouse:'Mire na '+name+' e pressione E',pad:'Mire na '+name+' e pressione A'};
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
  help:'Nele você anda pela fábrica e vê tudo de perto. No mapa, você constrói e negocia.',focus:['#visitModeButton','#close'],quick:enter,read:w=>+!!view(w).visiting}),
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
 shop({id:'C02-06',panel:undefined,title:'Vá até a FERRUM.INC',action:'Vá até a FERRUM.INC.',help:'Ela compra minérios e metais e vende equipamentos. Localizar mostra onde ela fica, e o Mapa, na lateral, mostra todas as empresas. Toque nela para negociar.',
  prompt:w=>view(w).visiting?'Vá até a '+FERRUM:tapShop(FERRUM),quick:tapShop(FERRUM),read:funding(1,w=>+!!view(w).near)}),
 shop({id:'C02-07',title:'Abra o balcão',action:'Abra o balcão da FERRUM.INC.',help:'No mapa, toque na empresa. A pé, chegue perto, mire nela e interaja.',focus:['#visitInspect'],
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

// C03: a fornalha que serve é qualquer uma do jogador; a posição marcada orienta, não obriga (5.2).
const smelter=t=>t==='furnace'||t==='electricfurnace';
const furnaces=c=>c.grid.filter((m,i)=>smelter(m?.type)&&c.unlocked(i));
const placed=w=>furnaces(w.core).length>0;
const smelted=w=>w.core.counters().produced.plate>0;
const best=(c,f)=>Math.max(0,...furnaces(c).map(f));
const ore=m=>m.buf?.iron||0;
const fuel=m=>['coal','charcoal','wood'].reduce((n,k)=>n+(m.buf?.[k]||0),0)+(m.heat>0||m.electricOn?1:0);
const picked=w=>Math.max(w.core.inv.plate||0,w.core.counters().collected.plate||0);
const ORE=6,COALS=2,IRON=6;
const pending=w=>smelter(view(w).pending?.type)?view(w).pending:null;
const spotted=w=>{const p=pending(w),s=view(w).spot;return !!p&&(!s||p.x===s.x&&p.z===s.z);};
const turned=w=>spotted(w)&&(!view(w).spot||view(w).pending.dir===view(w).spot.dir);
const catalog={touch:'Construir → Produção → Fornalha',mouse:'Construir → Produção → Fornalha',pad:'Y → Produção → Fornalha'};
// Enquanto a prévia não existe, a orientação volta ao passo que falta.
const placing=text=>w=>{
 const v=view(w);
 if(v.visiting)return leaving;
 if(!smelter(v.tool))return v.screen==='build'?'Produção → Fornalha':catalog;
 if(!pending(w))return v.spot?{touch:'Toque na posição marcada',mouse:'Clique na posição marcada',pad:'Leve a mira até a marca e pressione A'}:'Toque em chão livre perto do ferro';
 if(!spotted(w))return {touch:'Arraste a prévia até a marca, ou toque nela',mouse:'Arraste a prévia até a marca, ou clique nela',pad:'Leve a mira até a marca e pressione A'};
 if(v.pending.reason)return v.pending.reason;
 return typeof text==='function'?text(w):text;
};
// Etapas dentro do painel da fornalha.
const inside=text=>w=>{
 const v=view(w);
 if(!placed(w))return owned(w.core)?catalog:'Falta uma fornalha · Compre na '+FERRUM;
 if(v.screen==='machine'&&smelter(v.machine))return typeof text==='function'?text(w):text;
 if(v.screen)return {touch:'Toque em × para continuar',mouse:'Clique em × para continuar',pad:'Pressione B para continuar'};
 if(v.tool!=='inspect')return 'Toque em Interagir para sair da construção.';
 return v.selectedType&&smelter(v.selectedType)?'Toque na engrenagem lateral para abrir o painel.':'Toque duas vezes na fornalha.';
};
const lacking=(w,k,name,n)=>(w.core.inv[k]||0)>0?null:'Falta '+name+' · Feche e colete '+n;
const c03=s=>({chapter:3,lesson:2,skill:'Construção',fresh:true,guided:true,item:'furnace',...s});
const site=s=>c03({legacy:6,buy:'furnace',spot:'furnace',build:w=>smelter(view(w).tool)?null:'furnace',...s});
const work=s=>c03({legacy:7,lesson:4,skill:'Produção',panel:'machine',target:'furnace',tool:'inspect',...s});

export {view,enter,counter,trouble,FERRUM};
export const buildingSteps=[
 site({id:'C03-01',title:'Abra Construir',action:'Abra Construir.',help:'Ali ficam todas as estruturas, separadas por categoria.',focus:w=>view(w).visiting?['#visitExit']:['#bar [data-tool=build]'],
  prompt:w=>view(w).visiting?leaving:{touch:'Toque em Construir',mouse:'Clique em Construir',pad:'Y abre Construir'},quick:{touch:'Toque em Construir',mouse:'Clique em Construir',pad:'Y abre Construir'},read:w=>+(placed(w)||smelter(view(w).tool)||view(w).screen==='build')}),
 site({id:'C03-02',title:'Escolha a fornalha',action:'Em Produção, escolha Fornalha.',help:'O cartão mostra quantos kits você tem. Quem comprou não gasta materiais ao construir.',panel:'build',
  focus:['[data-build=furnace]','[data-category=production]:not(.active)','[data-mode=structures]:not(.active)','#bar [data-tool=build]'],
  prompt:w=>view(w).visiting?leaving:view(w).screen==='build'?'Produção → Fornalha':catalog,quick:catalog,read:w=>+(placed(w)||smelter(view(w).tool))}),
 site({id:'C03-03',skill:'Posicionamento',title:'Use a posição marcada',action:'Coloque a prévia da fornalha na marca amarela.',
  help:'A marca deixa espaço para a mineradora e para as esteiras que virão. Ela só orienta: a fornalha funciona em qualquer chão livre, e dá para movê-la depois sem custo.',
  prompt:placing('Prévia no lugar'),quick:'Coloque a fornalha na marca amarela',read:w=>+(placed(w)||spotted(w))}),
 site({id:'C03-04',skill:'Portas',title:'Encontre a saída',action:'Mostre onde fica a saída da fornalha: selecione a seta laranja, SAÍDA.',
  help:'A seta azul, ENTRADA, mostra por onde o minério chega. A laranja, SAÍDA, mostra por onde o ferro sai.',
  prompt:placing(w=>view(w).port==='in'?{touch:'Essa é a ENTRADA. Toque na seta laranja, SAÍDA',mouse:'Essa é a ENTRADA. Clique na seta laranja, SAÍDA',pad:'Essa é a ENTRADA. Mire na seta laranja, SAÍDA, e pressione A'}
   :{touch:'Toque na seta laranja, SAÍDA',mouse:'Clique na seta laranja, SAÍDA',pad:'Mire na seta laranja, SAÍDA, e pressione A'}),
  quick:'Encontre a seta laranja, SAÍDA',read:w=>+(placed(w)||!!pending(w)&&view(w).port==='out')}),
 site({id:'C03-05',skill:'Orientação',title:'Gire até a seta combinar',action:'Gire a prévia até a SAÍDA apontar para onde aponta a seta amarela.',
  help:'O ferro sai por esse lado. Apontar para a Expedição deixa a esteira mais curta.',focus:['#previewRotate'],
  prompt:placing({touch:'Toque em Girar até combinar com a seta amarela',mouse:'Clique em Girar até combinar com a seta amarela',pad:'Pressione LB até combinar com a seta amarela'}),
  quick:'Gire até combinar com a seta amarela',read:w=>+(placed(w)||spotted(w)&&(!view(w).spot||view(w).pending.dir===view(w).spot.dir))}),
 site({id:'C03-06',title:'Coloque a fornalha na marca',action:'Coloque a fornalha na marca amarela e confirme em ✓.',help:'A seta laranja é a SAÍDA: vire-a para onde aponta a seta amarela. A marca só orienta; dá para mover a fornalha depois, sem custo.',frame:true,
  focus:w=>turned(w)?['#buildConfirm:not(:disabled)']:spotted(w)?['#previewRotate']:[],
  prompt:placing(w=>!turned(w)?{touch:'Toque em Girar até a seta laranja combinar com a amarela',mouse:'Clique em Girar até a seta laranja combinar com a amarela',pad:'Pressione LB até a seta laranja combinar com a amarela'}:{touch:'Toque em ✓ Construir',mouse:'Clique em ✓ Construir',pad:'Pressione RT para construir'}),quick:'Confirme a construção',read:w=>+placed(w)}),
 work({id:'C03-07',skill:'Inspeção',title:'Abra a fornalha',action:'Use Interagir e toque duas vezes na fornalha.',help:'Também dá para tocar uma vez nela e depois na engrenagem lateral.',
  prompt:inside('Fornalha aberta'),quick:'Toque duas vezes na fornalha.',read:w=>+(smelted(w)||smelter(view(w).machine)&&view(w).screen==='machine')}),
 work({id:'C03-08',title:'Coloque 6 minérios',action:'No painel da fornalha, em Min. ferro, use +10 ou +1.',help:'O botão leva o minério do inventário para a entrada da máquina. +10 coloca até dez, conforme o que você tem.',item:'iron',
  focus:['[data-feed=iron] [data-n="10"]'],target:w=>best(w.core,ore)+(w.core.inv.iron||0)<ORE?'iron':'furnace',
  prompt:inside(w=>lacking(w,'iron','minério de ferro',ORE-best(w.core,ore))||'Min. ferro → +10'),quick:'Coloque 6 minérios na fornalha',goal:ORE,read:w=>smelted(w)?ORE:best(w.core,ore)}),
 work({id:'C03-09',skill:'Diagnóstico',title:'Leia o estado da máquina',action:'No painel, encontre o Estado e selecione-o.',help:'O Estado diz por que uma máquina parou. Agora ela tem minério, mas falta o que queimar: Sem combustível.',
  focus:['[data-state]'],prompt:inside({touch:'A fornalha parou. Toque no Estado para ver o motivo',mouse:'A fornalha parou. Clique no Estado para ver o motivo',pad:'A fornalha parou. Escolha o Estado e pressione A'}),
  quick:'Veja no painel por que a fornalha parou',read:w=>+(smelted(w)||best(w.core,fuel)>0||view(w).stateRead)}),
 work({id:'C03-10',legacy:8,skill:'Abastecimento',title:'Coloque 2 carvões',action:'Em Carvão mineral, use +1 duas vezes.',help:'Cada carvão funde quatro ferros. Sem combustível, a produção para. Madeira também serve.',item:'coal',
  focus:['[data-feed=coal] [data-n="1"]'],target:w=>best(w.core,fuel)+(w.core.inv.coal||0)<COALS?'coal':'furnace',
  prompt:inside(w=>lacking(w,'coal','carvão',COALS-best(w.core,fuel))||'Carvão mineral → +1, duas vezes'),quick:'Coloque 2 carvões na fornalha',goal:COALS,read:w=>smelted(w)?COALS:best(w.core,fuel)}),
 work({id:'C03-11',legacy:9,title:'Aguarde o primeiro ferro',action:'Espere a fornalha transformar o minério.',help:'Um minério vira um ferro em poucos segundos. Se ela parar, o Estado diz o que falta.',item:'plate',focus:['[data-machine]'],
  prompt:w=>trouble(w)||'Fundindo · 1 minério vira 1 ferro',quick:'Aguarde o primeiro ferro',read:w=>+smelted(w)}),
 work({id:'C03-12',legacy:10,skill:'Interface',panel:undefined,title:'Escolha Coletar',action:'Feche o painel e escolha Coletar.',help:'Coletar também retira produtos prontos das máquinas.',item:'plate',tool:'hand',
  quick:{touch:'Toque em Coletar',mouse:'Clique em Coletar',pad:'Direcional ← escolhe Coletar'},read:w=>+(picked(w)>=IRON||!view(w).screen&&view(w).tool==='hand')}),
 work({id:'C03-13',legacy:10,skill:'Coleta de produção',panel:'machine',title:'Recolha 6 ferros',action:'Espere fundir e leve o ferro ao inventário: Recolher, no painel, ou Coletar, no mapa.',help:'O produto fica na saída até você buscá-lo. Se vieram menos de seis, espere mais um pouco e recolha de novo.',item:'plate',tool:'hand',pickup:true,focus:['[data-collect]'],
  prompt:w=>{
   const ready=furnaces(w.core).some(m=>m.out?.plate>0);
   if(view(w).visiting)return leaving;
   if(view(w).screen==='machine'&&(ready||!trouble(w)))return ready?{touch:'Toque em Recolher',mouse:'Clique em Recolher',pad:'Escolha Recolher e pressione A'}:'Fundindo · aguarde o ferro';
   if(view(w).screen==='machine')return {touch:'Toque em × e recolha o ferro no mapa',mouse:'Clique em × e recolha o ferro no mapa',pad:'Pressione B e recolha o ferro no mapa'};
   if(ready)return view(w).tool==='hand'?{touch:'Toque na fornalha para recolher',mouse:'Clique na fornalha para recolher',pad:'Mire na fornalha e pressione A'}:{touch:'Escolha Coletar',mouse:'Escolha Coletar',pad:'Direcional ← escolhe Coletar'};
   return trouble(w)||'Aguarde mais ferro';
  },quick:'Recolha 6 ferros na fornalha',goal:IRON,read:picked}),
];
// Por que a fornalha não está produzindo. null: está tudo certo.
function trouble(w){
 const c=w.core;
 if(!placed(w))return inside('')(w);
 if(best(c,m=>Math.min(1,ore(m)||m.t)*Math.min(1,fuel(m)))>0)return null;
 if(!best(c,m=>ore(m)||m.t))return (c.inv.iron||0)?'Falta minério: abra a fornalha e use +10':'Falta minério: colete mais na jazida de ferro';
 return (c.inv.coal||0)?'Falta combustível: abra a fornalha e coloque carvão':'Falta combustível: colete mais carvão';
}
// Lado da prévia que o jogador apontou: 'out', 'in' ou null.
export function portSide(p,at){
 const [dx,dz]=[[1,0],[0,1],[-1,0],[0,-1]][p.dir],x=at.x-p.x,z=at.z-p.z,front=x*dx+z*dz,across=Math.abs(x*dz-z*dx);
 return Math.abs(front)>across&&Math.abs(front)<=3?front>0?'out':'in':null;
}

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
