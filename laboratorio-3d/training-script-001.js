// Roteiro do treinamento como dados. C01 a C03 vêm de training-chapters-001.js. As etapas seguintes
// ainda são as do tutorial anterior, com texto e leitura em training-002.js.
// O save identifica a etapa pelo ID: nunca reaproveite nem renomeie um.
import {trainingTasks} from './training-002.js?v=009';
import {chapterSteps,buildingSteps} from './training-chapters-001.js?v=002';
// 1: LAB 0.3.108, vinte etapas. 2: 0.3.109, C01 e C02 no lugar das seis primeiras.
// 3: 0.3.110, C03 no lugar das cinco da fornalha.
export const SCRIPT_VERSION=3;
export const LEGACY_END=trainingTasks.length;
export const chapterNames={1:'Primeiros passos',2:'Extração e primeiro dinheiro',3:'Construção',4:'Automação logística',5:'Primeira encomenda'};

// chapter e skill: capítulo e competência mostrados. lesson: aula da Escola.
// legacy: etapa equivalente na numeração de 0 a 20, que continua gravada para versões antigas.
// buy: equipamento comprado antes. build: item do catálogo. tool: ferramenta da barra.
// find: atalhos de busca no painel. belt: ligação guiada. quick: instrução curta.
const previous=[
 {id:'reservar-ferro',chapter:4,lesson:4,tool:'hand',pickup:true,find:['iron'],quick:'Recolha mais ferro na fornalha'},
 {id:'engrenagem',chapter:4,lesson:9,build:'gear',quick:'Construir → Produtos → Engrenagem'},
 {id:'comprar-mineradora',chapter:4,lesson:5,buy:'mine',quick:'Compre a mineradora na FERRUM.INC'},
 {id:'montar-mineradora',chapter:4,lesson:5,buy:'mine',build:'mine',quick:'Construir → Extração → Mineradora'},
 {id:'ligar-mineradora',chapter:4,lesson:5,tool:'inspect',open:'mine',find:['coal'],quick:'Interagir → 2 toques na mineradora → Carvão +10'},
 {id:'esteira-fornalha',chapter:4,lesson:5,build:'belt',belt:'feed',find:['wood','furnace','coal'],quick:{touch:'Toque em Guiar para ligar a mineradora à fornalha por esteira',mouse:'Clique em Guiar para ligar a mineradora à fornalha por esteira',pad:'Y → Logística → Esteira, da mineradora à fornalha'}},
 {id:'conferir-linha',chapter:4,lesson:5,find:['coal'],quick:'Minério recebido! Aguarde a produção de ferro.'},
 {id:'esteira-expedicao',chapter:4,lesson:12,build:'belt',belt:'sale',find:['wood','furnace','coal'],quick:{touch:'Toque em Guiar para ligar a fornalha à Expedição',mouse:'Clique em Guiar para ligar a fornalha à Expedição',pad:'Y → Logística → Esteira, da fornalha à Expedição'}},
 {id:'entrega-timber',chapter:5,lesson:13,delivery:true},
];
const FIRST=LEGACY_END-previous.length,skills={3:'Construção',4:'Automação',5:'Contratos'};
export const trainingSteps=[...chapterSteps,...buildingSteps,...previous.map((s,i)=>{
 const [title,text,read,goal=1,target,item]=trainingTasks[FIRST+i],[action,help]=text.split('\n');
 return {...s,skill:skills[s.chapter],legacy:FIRST+i,title,action,help,goal,target,item,read:w=>read(w.core)};
})];

const at=id=>trainingSteps.findIndex(s=>s.id===id);
// Etapas retiradas do roteiro e o número de cada uma. Os IDs continuam reservados.
const camera=['camera-mover','camera-zoom','coletar-madeira','coletar-pedra','coletar-ferro','coletar-carvao'];
const smelting=['montar-fornalha','fornalha-minerio','fornalha-carvao','primeiro-ferro','recolher-ferro'];
const smeltingEntry=['C03-01','C03-07','C03-10','C03-11','C03-12'];
// Posição no roteiro para quem vem só com o número de 0 a 20 (documento 11, seção 10.3).
export function legacyEntry(n){
 if(n>=LEGACY_END)return trainingSteps.length;
 if(n>=FIRST)return at(previous[n-FIRST].id);
 if(n>=camera.length)return at(smeltingEntry[n-camera.length]);
 return at(n>=2?'C02-01':'C01-01');
}
// Ordem das etapas nas versões anteriores do roteiro.
const kept=previous.map(s=>s.id);
const orders={1:[...camera,...smelting,...kept],2:[...chapterSteps.map(s=>s.id),...smelting,...kept]};
// Traz o progresso de uma versão anterior: a posição equivalente e os resultados das etapas que
// continuam existindo. As lições novas que ficaram para trás constam como não aplicáveis.
export function upgradeProgress(raw){
 const order=orders[raw?.script];
 if(!order||!raw.steps||typeof raw.steps!=='object')return raw;
 const n=Object.keys(raw.steps).length;
 if(n>order.length||!order.slice(0,n).every(id=>Object.hasOwn(raw.steps,id))||(raw.active??order[n]??null)!==(order[n]??null))return null;
 const id=order[n],same=at(id);
 const index=id===undefined?trainingSteps.length:same>=0?same:smelting.includes(id)?legacyEntry(camera.length+smelting.indexOf(id)):-1;
 if(index<0)return null; // câmera ou coleta da versão 1: vale o número gravado
 const {from,...rest}=raw;
 return {...rest,script:SCRIPT_VERSION,active:same>=0?raw.active??null:null,...(same>=0&&from!==undefined?{from}:{}),
  steps:Object.fromEntries(trainingSteps.slice(0,index).map(s=>[s.id,raw.steps[s.id]??'off']))};
}
export const trainingScript={steps:trainingSteps,version:SCRIPT_VERSION,entry:legacyEntry,end:LEGACY_END,upgrade:upgradeProgress};

const swap=(find,replace)=>text=>text.replace(find,replace);
// As instruções são escritas para toque. Aqui muda só o gesto.
const verbs={
 touch:[],
 mouse:[swap(/2 toques/g,'2 cliques'),swap(/\bToque\b/g,'Clique'),swap(/\btoque\b/g,'clique')],
 pad:[
  swap(/^Toque em Interagir para/,'Pressione B para'),
  swap(/^Interagir → 2 toques n([ao]) (\S+) →/,'B → A duas vezes n$1 $2 →'),
  swap(/^Construir →/,'Y →'),
  swap(/([Cc]ada|\bum) toque/g,'$1 aperto de A'),
  swap(/^Toque na engrenagem lateral/,'Pressione A de novo na máquina'),
  swap(/^Coletar → toque/,'Direcional ← → pressione A'),
  swap(/^Localizar → colete/,'Direcional ← para coletar'),
  swap(/Toque e segure/g,'Segure A'),swap(/toque em Inspecionar/g,'pressione A'),
  swap(/Toque duas vezes/g,'Pressione A duas vezes'),
  swap(/toque em ✓/g,'pressione RT'),swap(/confirme em ✓/g,'confirme com RT'),
  swap(/\bToque\b/g,'Pressione A'),swap(/\btoque\b/g,'pressione A')],
};
export function forDevice(text,device='touch'){
 if(text&&typeof text==='object')return text[device]??text.touch;
 return (verbs[device]||[]).reduce((s,change)=>change(s),text||'');
}
