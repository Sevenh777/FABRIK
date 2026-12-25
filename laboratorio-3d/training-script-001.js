// Roteiro do treinamento como dados. C01 e C02 vêm de training-chapters-001.js. As etapas seguintes
// ainda são as do tutorial anterior, com texto e leitura em training-002.js.
// O save identifica a etapa pelo ID: nunca reaproveite nem renomeie um.
import {trainingTasks} from './training-002.js?v=009';
import {chapterSteps} from './training-chapters-001.js?v=001';
// 1: LAB 0.3.108, vinte etapas. 2: C01 e C02 no lugar das seis primeiras.
export const SCRIPT_VERSION=2;
export const LEGACY_END=trainingTasks.length;
export const chapterNames={1:'Primeiros passos',2:'Extração e primeiro dinheiro',3:'Construção',4:'Automação logística',5:'Primeira encomenda'};

// chapter e skill: capítulo e competência mostrados. lesson: aula da Escola.
// legacy: etapa equivalente na numeração de 0 a 20, que continua gravada para versões antigas.
// buy: equipamento comprado antes. build: item do catálogo. tool: ferramenta da barra.
// find: atalhos de busca no painel. belt: ligação guiada. quick: instrução curta.
const previous=[
 {id:'montar-fornalha',chapter:3,lesson:2,buy:'furnace',build:'furnace',quick:'Construir → Produção → Fornalha'},
 {id:'fornalha-minerio',chapter:3,lesson:4,tool:'inspect',open:'furnace',find:['coal','iron'],quick:'Interagir → 2 toques na fornalha → Min. ferro +10'},
 {id:'fornalha-carvao',chapter:3,lesson:4,tool:'inspect',open:'furnace',find:['coal'],quick:'Carvão mineral → toque 3 vezes em +1'},
 {id:'primeiro-ferro',chapter:3,lesson:4,find:['coal','iron'],quick:'Aguarde o primeiro ferro'},
 {id:'recolher-ferro',chapter:3,lesson:4,tool:'hand',pickup:true,find:['iron'],quick:'Coletar → toque na fornalha'},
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
export const trainingSteps=[...chapterSteps,...previous.map((s,i)=>{
 const [title,text,read,goal=1,target,item]=trainingTasks[FIRST+i],[action,help]=text.split('\n');
 return {...s,skill:skills[s.chapter],legacy:FIRST+i,title,action,help,goal,target,item,read:w=>read(w.core)};
})];

const at=id=>trainingSteps.findIndex(s=>s.id===id);
// Posição no roteiro para quem vem só com o número de 0 a 20 (documento 11, seção 10.3).
export const legacyEntry=n=>n>=LEGACY_END?trainingSteps.length:n>=FIRST?at(previous[n-FIRST].id):at(n>=2?'C02-01':'C01-01');
// Progresso gravado pela versão 1. Daqui saem os resultados das etapas que continuam existindo.
export function upgradeProgress(raw){
 if(raw?.script!==1||!raw.steps||typeof raw.steps!=='object')return raw;
 const kept=previous.filter(s=>Object.hasOwn(raw.steps,s.id));
 if(!kept.length&&raw.active!==previous[0].id)return null; // câmera ou coleta: vale o número gravado
 return {...raw,script:SCRIPT_VERSION,steps:Object.fromEntries([...chapterSteps.map(s=>[s.id,'off']),...kept.map(s=>[s.id,raw.steps[s.id]])])};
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
