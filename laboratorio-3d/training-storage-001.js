// Capítulo C05 — Armazenamento (documento 11). Só leitura do estado: não dá dinheiro nem item.
// view.lines.depot: depósito da faixa da TIMBER (training-lines-001.js). view.open: máquina do painel aberto.
// view.withdrawn: itens retirados de depósitos nesta etapa. view.exportOff: o jogador desligou a saída dele.
import {view} from './training-chapters-001.js?v=005';
import {has,kits,lab,leave,onMap,gather,inside,atDepot,within,placing,placeFocus} from './training-logistics-001.js?v=003';

export const lesson={stone:5};
const depot=w=>view(w).lines?.depot||{};
const store=w=>depot(w).store??null;
const built=w=>store(w)!==null;
const at=(w,i)=>{const {x,z}=w.core.coords(i);return {x,z,radius:1.4};};
const info=w=>{const i=store(w);if(i===null)return null;const {x,z}=w.core.coords(i);return w.core.storageInfo(x,z);};
const stored=w=>info(w)?.stock.stone||0;
const taken=w=>view(w).withdrawn?.stone||0;
const wood=w=>w.core.C.storage.wood;
const uv=w=>w.core.itemVolume.stone;
const opened=w=>view(w).screen==='machine'&&built(w)&&view(w).open===store(w);

// Falta de madeira só conta para quem ainda vai construir o depósito.
const ready=w=>built(w)||depot(w).turn!==undefined||kits(w.core,'storage')>0;
const lacksWood=w=>!ready(w)&&has(w,'wood')<wood(w);
const stones=w=>has(w,'stone')+stored(w);

const place=placing('storage','Logística','Depósito','Toque em chão livre perto da Expedição');
const setting=onMap(w=>{
 const d=depot(w);
 if(d.turn!==undefined)return 'Selecione o depósito e use Girar até a SAÍDA apontar para a Expedição';
 if(!kits(w.core,'storage')&&has(w,'wood')<wood(w)&&d.astray!=null&&view(w).tool!=='storage')return 'Selecione o depósito e use Mover até a marca';
 return place(w);
});
// Sem o depósito, nenhuma etapa seguinte tem onde acontecer: volta a pedir a construção.
const using=text=>w=>built(w)?text(w):setting(w);
const target=w=>built(w)?at(w,store(w)):depot(w).turn!==undefined?at(w,depot(w).astray):depot(w).place?{...depot(w).place,radius:1.4,keep:true}:'shiplarge';

// Guardar: pedra em mãos, saída desligada, material aceito e espaço livre.
const missingStone=(w,n)=>n>0&&!has(w,'stone');
const storing=n=>w=>{
 const left=n(w),d=info(w);
 if(missingStone(w,left))return opened(w)?lab:gather(w,'stone',0,left);
 return atDepot(w,store(w),d.export?'Desative a Saída automática: ligada, ela manda a pedra embora'
  :d.filter!=='all'&&d.filter!=='stone'?'Em Receber, escolha Todos os materiais'
  :d.capacity-d.used<uv(w)?'Depósito cheio: retire algum material'
  :'Pedra → '+left+' → Guardar quantidade');
};
const toStore=w=>lesson.stone-stored(w);
// Faltou pedra no depósito para completar a retirada: guarda de novo.
const again=w=>Math.max(0,lesson.stone-taken(w)-stored(w));
const storeFocus=(w,button)=>info(w)?.export?['[data-export]']:['[data-transfer]:not([open]) summary',button];

const c05=s=>({chapter:5,lesson:7,legacy:19,skill:'Armazenamento',fresh:true,guided:true,panel:'machine',item:'storage',tool:'inspect',find:['wood','stone'],target,...s});
const present=s=>c05({near:l=>l.depot?.store,...s});

// Usados também em C06 (training-contracts-001.js).
export {depot,store,built,at,info,opened,setting,using,target};
export const storageSteps=[
 c05({id:'C05-01',lesson:1,skill:'Extração',title:'Colete madeira e pedra',action:'Junte 4 madeiras e 5 pedras.',help:'A madeira vira o depósito, montado à mão. As pedras servem para praticar: você guarda e retira, sem gastar.',item:'stone',panel:null,tool:'hand',
  target:w=>lacksWood(w)?'wood':'stone',quick:'Colete madeira e pedra',
  prompt:onMap(w=>lacksWood(w)?gather(w,'wood',has(w,'wood'),wood(w)):gather(w,'stone',stones(w),lesson.stone)),
  read:w=>+(!lacksWood(w)&&stones(w)>=lesson.stone)}),
 c05({id:'C05-02',skill:'Posicionamento',title:'Coloque o depósito na marca',action:'Coloque um depósito na marca amarela, com a SAÍDA virada para a Expedição.',help:'As duas células livres até a entrada são para a esteira do próximo pedido. Qualquer entrada da Expedição serve.',
  panel:'build',spot:'storage',frame:true,build:w=>view(w).tool==='storage'||depot(w).turn!==undefined?null:'storage',focus:w=>depot(w).turn!==undefined?[]:placeFocus('storage','logistics')(w),quick:'Coloque o depósito na marca',prompt:setting,read:w=>+built(w)}),
 c05({id:'C05-03',skill:'Inspeção',title:'Veja o que há no depósito',action:'Abra o depósito pelo mapa.',help:'O painel mostra a capacidade, o que está guardado e o que ele recebe.',quick:'Abra o depósito',
  prompt:using(inside('storage','Este é outro depósito. Feche e abra o da Expedição')),read:w=>+opened(w)}),
 present({id:'C05-04',skill:'Acesso presencial',title:'Chegue perto do depósito',action:'Entre no Modo operacional e ande até o depósito.',help:'Consultar e configurar dá para fazer pelo mapa. Guardar e retirar exige estar a até 3 células. Se não alcançar, volte ao mapa, toque em Localizar e entre de novo.',
  focus:['#visitModeButton','#close'],quick:'Chegue perto do depósito',
  // O painel acabou de abrir: é a hora de ler a capacidade.
  prompt:using(w=>opened(w)&&!view(w).visiting?{touch:capacity(w)+' Toque em × e chegue perto',mouse:capacity(w)+' Clique em × e chegue perto',pad:capacity(w)+' Pressione B e chegue perto'}:atDepot(w,store(w),lab)),
  read:w=>+(built(w)&&within(w,store(w)))}),
 present({id:'C05-05',skill:'Acesso presencial',title:'Abra o depósito de perto',action:'Mire no depósito e use Interagir duas vezes.',help:'De perto, a Transferência manual fica liberada.',quick:'Abra o depósito',
  prompt:using(w=>atDepot(w,store(w),'Depósito aberto')),read:w=>+(opened(w)&&within(w,store(w)))}),
 present({id:'C05-06',title:'Guarde 5 pedras',action:'Em Transferência manual, escolha Pedra, quantidade 5 e Guardar quantidade.',help:'Cada material ocupa um volume, em UV. A pedra sai do inventário e passa a ocupar espaço no depósito.',item:'stone',goal:lesson.stone,quick:'Guarde 5 pedras',
  tool:w=>missingStone(w,toStore(w))?'hand':'inspect',target:w=>built(w)&&missingStone(w,toStore(w))?'stone':target(w),focus:w=>storeFocus(w,'[data-store]'),prompt:using(storing(toStore)),read:stored}),
 present({id:'C05-07',title:'Retire 5 pedras',action:'Na mesma Transferência manual, toque em Retirar quantidade.',help:'A pedra volta ao inventário e o espaço fica livre. Nada se perde.',item:'stone',goal:lesson.stone,quick:'Retire 5 pedras',
  tool:w=>missingStone(w,again(w))?'hand':'inspect',target:w=>built(w)&&missingStone(w,again(w))?'stone':target(w),focus:w=>storeFocus(w,again(w)?'[data-store]':'[data-take]'),
  prompt:using(w=>again(w)?storing(again)(w):atDepot(w,store(w),info(w).export?'Desative a Saída automática: ligada, ela manda a pedra embora':'Pedra → '+(lesson.stone-taken(w))+' → Retirar quantidade')),read:taken}),
 present({id:'C05-08',title:'Desative a saída automática',action:'Use o botão da Saída automática e termine em DESATIVADA.',help:'Ligada, o depósito manda os materiais pela saída laranja. Desligada, eles ficam guardados até você retirar.',quick:'Saída automática: DESATIVADA',
  focus:['[data-export]'],prompt:using(w=>{
   const text=info(w).export?'ATIVADA: os itens saem sozinhos. Toque de novo para desativar':'DESATIVADA: nada sai sozinho. Toque para ligar e veja a diferença';
   return opened(w)?text:view(w).visiting?atDepot(w,store(w),text):inside('storage',text)(w);}),
  read:w=>+(built(w)&&!info(w).export&&view(w).exportOff===store(w))}),
 c05({id:'C05-09',lesson:15,skill:'Modos',title:'Volte ao mapa',action:'Volte ao mapa.',help:'As pedras ficam com você. O depósito será usado no próximo pedido.',focus:['#economyClose','#visitExit'],panel:null,quick:'Volte ao mapa',
  prompt:w=>view(w).screen?lab:leave,read:w=>+!view(w).visiting}),
];
function capacity(w){const s=info(w);return 'Cabem '+s.capacity+' UV. Cada pedra ocupa '+uv(w)+', então 5 usam '+uv(w)*lesson.stone+'.';}
