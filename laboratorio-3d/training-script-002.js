// Roteiro 2: capítulos C01 e C02 do documento 11, seguidos das etapas atuais da fornalha em diante.
// O save identifica a etapa pelo ID: nunca reaproveite nem renomeie um.
import {trainingTasks} from './training-002.js?v=009';
import {trainingSteps as firstSteps,SCRIPT_VERSION as FIRST_VERSION} from './training-script-001.js?v=001';
import {readProgress} from './training-engine-001.js?v=002';

export const SCRIPT_VERSION=2;
export const chapterNames={1:'Primeiros passos',2:'Primeiro dinheiro',3:'Construção',4:'Automação',5:'Primeira entrega'};
// Mínimos dos gestos de câmera (células, razão de distância e radianos) e da caminhada (células).
export const lessonRules={move:3,zoom:1.15,turn:.35,walk:8,arrive:2};
// Quantidades do roteiro. Preços são sempre lidos do jogo.
export const lessonAmounts={iron:35,coal:20,wood:10,sellIron:25,sellCoal:12};

const SELLER='ferrum',A=lessonAmounts;
const owned=c=>c.kit.furnace+c.kit.electricfurnace>0||c.grid.some((m,i)=>['furnace','electricfurnace'].includes(m?.type)&&c.unlocked(i));
export const furnacePrice=c=>c.companyPrice(SELLER,'furnace',1);
const paid=c=>c.getCash()>=furnacePrice(c);
// Num mapa sem a FERRUM.INC a fornalha é feita com materiais, na etapa seguinte.
const buying=w=>!!w.core.companyTrade(SELLER)&&!owned(w.core);
const near=w=>!!w.core.companyTrade(SELLER,w.position)?.near;
const sold=(c,k)=>c.tutorialStatus().sales.manual[k]||0;
// O que já foi colhido vale mesmo depois de gasto; em saves antigos, vale o inventário ou o ferro já feito.
const gathered=k=>({core:c})=>c.tutorialStatus().platesProduced?A[k]:Math.max(c.inv[k]||0,c.activity().collected[k]||0);
export const expeditionIndex=c=>c.grid.findIndex((m,i)=>m?.type==='shiplarge'&&c.regionAt(i).id===4);

// skill: competência no cartão. mark: alvo indicado no mundo. panel: painel em que a instrução se repete.
// task: título, texto, leitura, meta, alvo do Localizar e ícone (mesma forma de training-002.js).
const step=(id,skill,title,text,read,quick,extra={})=>{
 const {goal=1,target=null,icon,...rest}=extra;
 return {id,chapter:+id.slice(1,3),skill,lesson:id<'C02'?0:1,quick,goal,read,task:[title,text,read,goal,target,icon],...rest};
};
const all=text=>({touch:text,mouse:text,pad:text});
const chapters=[
 step('C01-01','Câmera','Mova a visão','Arraste o chão para olhar em volta.\nO botão Fábrica, na engrenagem do topo, traz a visão de volta ao início.',
  w=>w.camera.moved>=lessonRules.move,{touch:'Arraste com um dedo para mover a visão',mouse:'Arraste com o botão esquerdo para mover a visão',pad:'Mova a visão com o analógico esquerdo'}),
 step('C01-02','Câmera','Aproxime e afaste','Aproxime para posicionar máquinas. Afaste para planejar linhas.\nFaça os dois movimentos para continuar.',
  w=>w.camera.closer>=lessonRules.zoom&&w.camera.farther>=lessonRules.zoom,{touch:'Abra e feche dois dedos: aproxime e afaste',mouse:'Gire a roda do mouse: aproxime e afaste',pad:'Use RT para aproximar e LT para afastar'}),
 step('C01-03','Câmera','Gire a visão','Olhe a fábrica por outro lado.\nNo mouse, use o botão direito e arraste. No teclado, segure Q ou E.',
  w=>w.camera.turned>=lessonRules.turn,{touch:'Gire com dois dedos na tela',mouse:'Arraste com o botão direito, ou segure Q ou E',pad:'Gire com o analógico direito'}),
 step('C01-04','Seleção','Selecione a Expedição','Ela vende a produção que chega por esteira.\nCom Interagir, um toque seleciona uma estrutura e mostra as ações dela.',
  w=>w.selection>=0&&w.selection===expeditionIndex(w.core),{touch:'Toque em Localizar e depois na Expedição',mouse:'Clique em Localizar e depois na Expedição',pad:'Siga a seta, centralize a Expedição e pressione A'},{tool:'inspect',mark:'shiplarge',target:'shiplarge'}),
 step('C01-05','Interface','Abra o inventário','O inventário guarda o que você coleta e compra.\nEle fica no ícone de caixa, na lateral da tela.',
  w=>w.panel==='inventory',{touch:'Toque na caixa, na lateral: Inventário',mouse:'Clique na caixa, na lateral: Inventário',pad:'Pressione R3 para abrir o inventário'},{cue:'inventory'}),
 step('C01-06','Interface','Feche o painel','O jogo continua enquanto um painel está aberto.\nFeche em × para voltar ao mapa.',
  w=>!w.panel,{touch:'Toque em × para fechar',mouse:'Clique em × para fechar',pad:'Pressione B para fechar'},{cue:'close',panel:'inventory'}),
 step('C01-07','Modos','Entre no Modo operacional','Nele você anda pela fábrica e negocia com as empresas.\nAbra a engrenagem do topo e escolha Modo operacional.',
  w=>w.visiting,{touch:'Engrenagem → Modo operacional',mouse:'Engrenagem → Modo operacional',pad:'Pressione Select: Modo operacional'},{cue:'visit'}),
 step('C01-08','Movimento','Ande até a marca','Siga a seta amarela até o círculo no chão.\nArraste a tela para olhar em volta. Se ficar preso, volte ao mapa e entre de novo.',
  w=>!!w.position&&!!w.mark&&Math.hypot(w.position.x-w.mark.x,w.position.z-w.mark.z)<=lessonRules.arrive,
  {touch:'Ande até a marca com o direcional da tela',mouse:'Ande até a marca com WASD ou as setas',pad:'Ande até a marca com o analógico esquerdo'},{mark:'walk'}),
 step('C01-09','Modos','Volte ao mapa','A visão de cima é a melhor para construir.\nVocê pode alternar entre os dois modos quando quiser.',
  w=>!w.visiting,{touch:'Toque em Voltar ao mapa',mouse:'Clique em Voltar ao mapa, ou pressione Esc',pad:'Pressione Select para voltar ao mapa'},{cue:'exit'}),

 step('C02-01','Extração','Escolha Coletar','A ferramenta Coletar fica na barra de baixo.\nCom ela, você retira recursos das jazidas e produtos das máquinas.',
  w=>w.selected==='hand',{touch:'Toque em Coletar, na barra de baixo',mouse:'Clique em Coletar, na barra de baixo',pad:'Direcional ← escolhe Coletar'},{tool:'hand'}),
 step('C02-02','Extração','Colete minério de ferro','Segure sobre a jazida para coletar sem parar.\nUma parte paga a fornalha. A outra vira o seu primeiro ferro. Se a jazida estiver coberta, use uma célula livre.',
  gathered('iron'),'',{goal:A.iron,gather:'iron',tool:'hand',target:'iron',mark:'iron',icon:'iron'}),
 step('C02-03','Extração','Colete carvão','Segure sobre a jazida de carvão mineral.\nUma parte vai à venda. O resto acende a fornalha.',
  gathered('coal'),'',{goal:A.coal,gather:'coal',tool:'hand',target:'coal',mark:'coal',icon:'coal'}),
 step('C02-04','Extração','Colete madeira','Segure sobre um pinheiro da jazida.\nEles crescem de novo. Árvores de enfeite não dão madeira.',
  gathered('wood'),'',{goal:A.wood,gather:'wood',tool:'hand',target:'wood',mark:'wood',icon:'wood'}),
 step('C02-05','Inventário','Confira o que coletou','Abra o inventário e veja as quantidades.\nMin. ferro é a matéria-prima. Ferro é o produto que sai da fornalha.',
  w=>w.panel==='inventory',{touch:'Abra o Inventário e confira a coleta',mouse:'Abra o Inventário e confira a coleta',pad:'Pressione R3 e confira a coleta'},{cue:'inventory'}),
 step('C02-06','Comércio','Vá até a FERRUM.INC','Ela compra minérios e vende a fornalha.\nToque em Ir à loja, ou entre no Modo operacional e siga a seta amarela.',
  near,{touch:'Toque em Ir à loja para chegar à FERRUM.INC',mouse:'Clique em Ir à loja para chegar à FERRUM.INC',pad:'Siga a seta até a FERRUM.INC e pressione Select'},{applies:buying,seller:SELLER,mark:SELLER}),
 step('C02-07','Comércio','Abra o balcão','Mire na empresa e use Inspecionar.\nCada empresa compra e vende produtos diferentes.',
  w=>w.panel===SELLER&&near(w),{touch:'Mire na empresa e toque em Inspecionar',mouse:'Mire na empresa e clique, ou pressione E',pad:'Mire na empresa e pressione A'},{applies:buying,seller:SELLER,mark:SELLER,cue:'use'}),
 step('C02-08','Comércio','Venda minério de ferro','Escolha a quantidade, confira a estimativa e venda.\nGuarde o restante para fundir. Vender muito de uma vez reduz o preço.',
  ({core:c})=>paid(c)?A.sellIron:sold(c,'iron'),'',{goal:A.sellIron,applies:buying,seller:SELLER,sell:'iron',panel:SELLER,icon:'iron'}),
 step('C02-09','Comércio','Venda carvão','Complete o dinheiro da fornalha.\nGuarde o restante: a fornalha precisa de carvão para funcionar.',
  ({core:c})=>paid(c)?A.sellCoal:sold(c,'coal'),'',{goal:A.sellCoal,applies:buying,seller:SELLER,sell:'coal',panel:SELLER,icon:'coal'}),
 step('C02-10','Comércio','Confira o saldo','O saldo precisa cobrir o preço da fornalha.\nSe faltar, colete e venda mais dez minérios por vez.',
  ({core:c})=>paid(c),'',{applies:buying,seller:SELLER,panel:SELLER}),
 step('C02-11','Comércio','Compre a fornalha','Abra Comprar e escolha Fornalha.\nO equipamento vai para o inventário e não gasta materiais ao ser construído.',
  ({core:c})=>owned(c),'',{applies:buying,seller:SELLER,purchase:'furnace',panel:SELLER,icon:'furnace'}),
 step('C02-12','Modos','Volte ao mapa','A fornalha está no inventário.\nAgora volte à visão de cima para construir.',
  w=>!w.visiting,{touch:'Feche o balcão e toque em Voltar ao mapa',mouse:'Feche o balcão e clique em Voltar ao mapa',pad:'Pressione B e depois Select'},{cue:'exit',panel:SELLER})
];

const KEPT='montar-fornalha',kept=firstSteps.findIndex(s=>s.id===KEPT);
export const trainingSteps=[...chapters,...firstSteps.slice(kept).map((s,i)=>{
 const task=trainingTasks[kept+i];
 return {...s,task,goal:task[3]||1,read:w=>task[2](w.core,true,true)};
})];

// Etapa equivalente do roteiro 1: é o que o save grava em trainingStep e o que as versões anteriores leem.
export function firstIndex(index){
 const s=trainingSteps[index];
 if(!s)return firstSteps.length;
 return index>=chapters.length?kept+index-chapters.length:s.chapter===2?2:index?1:0;
}

// Capítulo de entrada (documento 11, 10.3): 0 e 1 entram em C01; 2 a 5, em C02; as demais seguem onde estavam.
// O que o jogador já tinha feito ou pulado é mantido. Lição que não existia fica "não se aplica".
const same={'camera-mover':'C01-01','camera-zoom':'C01-02','coletar-ferro':'C02-02','coletar-carvao':'C02-03','coletar-madeira':'C02-04'};
export function migrate(raw,position){
 let old=readProgress(raw,firstSteps,FIRST_VERSION);
 if(!old||position!==undefined&&Object.keys(old.steps).length!==position){
  if(!Number.isInteger(position))return null;
  old={active:null,steps:Object.fromEntries(firstSteps.slice(0,Math.max(0,position)).map(s=>[s.id,'done']))};
 }
 const past=Object.keys(old.steps).length,before={};
 for(const [from,to] of Object.entries(same))if(old.steps[from])before[to]=old.steps[from];
 const entry=past<2?past:past<kept?chapters.findIndex(s=>s.chapter===2):chapters.length+past-kept;
 const steps=Object.fromEntries(trainingSteps.slice(0,entry).map(s=>[s.id,old.steps[s.id]??before[s.id]??'off']));
 return {steps,active:past>=kept?old.active:null,from:past>=kept?old.from:undefined};
}

// Quanto falta vender, já contando a venda que ainda será paga no próximo tick.
export const sellLeft=(s,c)=>Math.max(0,s.goal-sold(c,s.sell)-c.pendingSale(s.sell));
// Quanto minério ainda precisa ser coletado para completar a venda pedida.
export const missingOre=(s,c)=>Math.max(0,sellLeft(s,c)-(c.inv[s.sell]||0));

// Instrução curta conforme a situação real. '' mantém a instrução da etapa.
const names={iron:'minério de ferro',coal:'carvão',wood:'madeira'};
export function chapterPrompt(s,w){
 const c=w.core,money=n=>'R$ '+n;
 if(s.gather){
  const where=s.gather==='wood'?'um pinheiro':'a jazida de '+names[s.gather];
  return w.selected!=='hand'?{touch:'Toque em Coletar, na barra de baixo',mouse:'Clique em Coletar, na barra de baixo',pad:'Direcional ← escolhe Coletar'}:
   {touch:'Segure o dedo sobre '+where,mouse:'Segure o clique sobre '+where,pad:'Mire n'+where+' e segure A'};
 }
 if(s.id==='C01-04'&&w.selected!=='inspect')return {touch:'Toque em Interagir, na barra de baixo',mouse:'Clique em Interagir, na barra de baixo',pad:'Pressione B para voltar a Interagir'};
 if(s.id==='C01-08'&&!w.visiting)return {touch:'Engrenagem → Modo operacional',mouse:'Engrenagem → Modo operacional',pad:'Pressione Select: Modo operacional'};
 if(s.id==='C02-12'&&!w.panel)return {touch:'Toque em Voltar ao mapa',mouse:'Clique em Voltar ao mapa, ou pressione Esc',pad:'Pressione Select para voltar ao mapa'};
 if(!s.seller||s.id==='C02-06')return '';
 const short=Math.max(0,furnacePrice(c)-c.getCash());
 if(s.sell){
  const lack=missingOre(s,c);
  if(lack)return all('Colete mais '+lack+' de '+names[s.sell]+' e volte para vender');
 }
 if(s.id==='C02-10'&&c.inv.iron+c.inv.coal===0)return all('Faltam '+money(short)+': colete e venda mais minério');
 if(!near(w))return {touch:'Toque aqui para voltar à FERRUM.INC',mouse:'Clique aqui para voltar à FERRUM.INC',pad:'Siga a seta até a FERRUM.INC e pressione Select'};
 if(s.id!=='C02-07'&&w.panel!==SELLER)return {touch:'Mire na empresa e toque em Inspecionar',mouse:'Mire na empresa e clique, ou pressione E',pad:'Mire na empresa e pressione A'};
 if(s.sell){
  const left=sellLeft(s,c);
  if(!left)return all('Venda feita: aguarde o pagamento');
  return all('Vender → '+names[s.sell]+': '+left+' × '+money(c.sellPrice(s.sell)));
 }
 if(s.id==='C02-10')return all('Faltam '+money(short)+': venda mais minério');
 if(s.purchase)return all(short?'Faltam '+money(short)+' para a fornalha':'Comprar → Fornalha · '+money(furnacePrice(c)));
 return '';
}
