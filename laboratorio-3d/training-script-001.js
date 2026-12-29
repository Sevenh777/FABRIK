// Roteiro do treinamento como dados. C01 a C03 vêm de training-chapters-001.js, C04 de
// training-logistics-001.js, C05 de training-storage-001.js e C06 de training-contracts-001.js.
// O save identifica a etapa pelo ID: nunca reaproveite nem renomeie um.
import {trainingTasks} from './training-002.js?v=013';
import {chapterSteps,buildingSteps} from './training-chapters-001.js?v=008';
import {logisticsSteps} from './training-logistics-001.js?v=009';
import {storageSteps} from './training-storage-001.js?v=008';
import {contractSteps} from './training-contracts-001.js?v=007';
import {maintenanceSteps} from './training-maintenance-001.js?v=008';
import {autonomySteps} from './training-autonomy-001.js?v=008';
import {progressSteps} from './training-progress-001.js?v=008';
import {energySteps} from './training-energy-001.js?v=008';
import {inTutorial} from './training-path-001.js?v=003';
import {fabricationSteps} from './training-fabrication-001.js?v=008';
// 1: LAB 0.3.108, vinte etapas. 2: 0.3.109, C01 e C02 no lugar das seis primeiras.
// 3: 0.3.110, C03 no lugar das cinco da fornalha.
// 4: 0.3.111, C04 no lugar das oito da mineradora e das esteiras.
// 5: 0.3.112, C05 antes da entrega à TIMBER.
// 6: 0.3.113, C06 a C11 no lugar da entrega à TIMBER.
// 7: 0.3.142, depósito na saída da fornalha (C04-22 a C04-24).
export const SCRIPT_VERSION=7;
export const LEGACY_END=trainingTasks.length;
export const chapterNames={1:'Primeiros passos',2:'Extração e primeiro dinheiro',3:'Construção',4:'Automação logística',5:'Armazenamento',6:'Contratos',7:'Manutenção',8:'Fabricação',9:'Energia',10:'Progressão e pesquisa',11:'Operação independente'};

// chapter e skill: capítulo e competência mostrados. lesson: aula da Escola.
// legacy: etapa equivalente na numeração de 0 a 20, que continua gravada para versões antigas.
// buy: equipamento comprado antes. build: item do catálogo. tool: ferramenta da barra.
// find: atalhos de busca no painel. belt: linha guiada. quick: instrução curta.
export const trainingSteps=[...chapterSteps,...buildingSteps,...logisticsSteps,...storageSteps,...contractSteps,...maintenanceSteps,...fabricationSteps,...energySteps,...progressSteps,...autonomySteps];
const FIRST=LEGACY_END-1; // entrega à TIMBER, a última etapa do tutorial anterior

const at=id=>trainingSteps.findIndex(s=>s.id===id);
// Etapas retiradas do roteiro e o número de cada uma. Os IDs continuam reservados.
const camera=['camera-mover','camera-zoom','coletar-madeira','coletar-pedra','coletar-ferro','coletar-carvao'];
const smelting=['montar-fornalha','fornalha-minerio','fornalha-carvao','primeiro-ferro','recolher-ferro'];
const mining=['reservar-ferro','engrenagem','comprar-mineradora','montar-mineradora','ligar-mineradora','esteira-fornalha','conferir-linha','esteira-expedicao'];
const delivery='entrega-timber';
const removed=[...camera,...smelting,...mining];
const entries=[...camera.map((_,n)=>n>=2?'C02-01':'C01-01'),'C03-01','C03-07','C03-10','C03-11','C03-12','C04-01','C04-01','C04-04','C04-06','C04-07','C04-08','C04-12','C04-14'];
// Posição no roteiro para quem vem só com o número de 0 a 20 (documento 11, seção 10.3).
// ordered: o primeiro pedido já foi aceito. Nesse caso, segue a entrega em curso, sem voltar a C05.
export function legacyEntry(n,ordered=false){
 if(n>=LEGACY_END)return trainingSteps.length;
 if(n===FIRST&&!ordered)return at('C05-01');
 return at(n>=FIRST?'C06-01':entries[n]);
}
// Ordem das etapas nas versões anteriores do roteiro.
const added=['C04-22','C04-23','C04-24'],ids=list=>list.map(s=>s.id).filter(id=>!added.includes(id)),kept=[delivery];
const orders={1:[...removed,...kept],2:[...ids(chapterSteps),...smelting,...mining,...kept],3:[...ids(chapterSteps),...ids(buildingSteps),...mining,...kept],
 4:[...ids(chapterSteps),...ids(buildingSteps),...ids(logisticsSteps),...kept],5:[...ids(chapterSteps),...ids(buildingSteps),...ids(logisticsSteps),...ids(storageSteps),...kept],6:ids(trainingSteps)};
// Traz o progresso de uma versão anterior: a posição equivalente e os resultados das etapas que
// continuam existindo. As lições novas que ficaram para trás constam como não aplicáveis.
export function upgradeProgress(raw,ordered=false){
 const order=orders[raw?.script];
 if(!order||!raw.steps||typeof raw.steps!=='object')return raw;
 const n=Object.keys(raw.steps).length;
 if(n>order.length||!order.slice(0,n).every(id=>Object.hasOwn(raw.steps,id))||(raw.active??order[n]??null)!==(order[n]??null))return null;
 const id=order[n],same=at(id);
 const index=id===undefined?trainingSteps.length:same>=0?same:camera.includes(id)?-1:id===delivery?at(ordered||raw.script===5?'C06-01':'C05-01'):legacyEntry(removed.indexOf(id));
 if(index<0)return null; // câmera ou coleta da versão 1: vale o número gravado
 const {from,...rest}=raw;
 return {...rest,script:SCRIPT_VERSION,active:same>=0?raw.active??null:null,...(same>=0&&from!==undefined?{from}:{}),
  steps:Object.fromEntries(trainingSteps.slice(0,index).map(s=>[s.id,raw.steps[s.id]??'off']))};
}
export const trainingScript={steps:trainingSteps,version:SCRIPT_VERSION,entry:legacyEntry,end:LEGACY_END,upgrade:upgradeProgress};
// O mesmo roteiro, com a conversão de saves antigos ajustada ao pedido da TIMBER desta partida.
export function scriptFor(core){
 const first=core.firstTimberOrder?.(),order=core.lumberOrder?.(),ordered=!!(first?.accepted||order?.accepted||order?.completed);
 return {...trainingScript,entry:n=>legacyEntry(n,ordered),upgrade:raw=>upgradeProgress(raw,ordered)};
}
// Roteiro principal: só o tutorial obrigatório. As aulas usam o roteiro inteiro.
export const tutorialFor=core=>({...scriptFor(core),only:inTutorial});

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
