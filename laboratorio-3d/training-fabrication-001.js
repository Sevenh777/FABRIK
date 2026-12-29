// Capítulo C08 — Fabricação (documento 11). Só leitura do estado: não dá dinheiro nem item.
// view.lines.plant.gear: montadora do jogador e lugares calculados (training-plant-001.js). view.item: produto do mercado aberto.
import {view,shopAt} from './training-chapters-001.js?v=008';
import {fuelOf,lineTrouble} from './training-lines-001.js?v=006';
import {has,kits,lab,leave,onMap,gather,insideAt,atDepot,placing,placeFocus,catalog,machine,sold,any,byButton,selling,stock,benched,benchWait} from './training-logistics-001.js?v=009';
import {advanced} from './training-maintenance-001.js?v=008';
import {store,built,info,opened,target as depotTarget} from './training-storage-001.js?v=008';

export const lesson={plate:12,coal:3,gears:6,kits:10,fuel:20,enough:15};
const VERTICE='VÉRTICE';
const L=w=>view(w).lines||{};
const at=(w,i)=>({...w.core.coords(i),radius:1.4});
const N=(w,k)=>w.core.I[k][0];
const collected=w=>w.core.counters().collected;
export const plant=w=>L(w).plant;
const gear=w=>plant(w).gear;
const unit=w=>w.core.grid[gear(w).index];
const have=w=>gear(w).index!==null;
const owns=w=>have(w)||kits(w.core,'assembler')>0;
export const price=(w,key,k)=>w.core.companyPrice(key,k,1);

// Ferro da fábrica: da fornalha, da esteira ou, no plano B, do depósito que recebe a produção.
const planB=w=>!L(w).sale?.linked&&!!L(w).store;
const fromStore=w=>(planB(w)||L(w).sale?.depot!=null)&&stock(w)>0;
export const ironNear=l=>(!l.sale?.linked||l.sale.depot!=null)&&l.store?l.store.target:null;
export const ironTarget=w=>fromStore(w)?at(w,L(w).store.target):lineTrouble(w.core,L(w),planB(w)?'store':'sale')?.machine==='mine'?'mine':L(w).furnace==null?'furnace':{...at(w,L(w).furnace),collect:true};
export const ironTool=w=>fromStore(w)?'inspect':'hand';
export const fetchIron=(w,n)=>{
 if(fromStore(w))return atDepot(w,L(w).store.target,'Guardar e retirar → Ferro → Retirar material');
 const t=lineTrouble(w.core,L(w),planB(w)?'store':'sale'),f=machine(w,'furnace');
 if(t&&!f?.out?.plate)return onMap(t.text)(w);
 return onMap(w=>view(w).screen&&view(w).screen!=='training'?'Feche e recolha '+n+' × ferro':view(w).tool==='hand'?'Toque e segure na fornalha ou nas esteiras com ferro · faltam '+n:'Escolha Coletar e recolha ferro na fornalha ou na esteira · faltam '+n)(w);
};
// Juntar dinheiro: a linha rende sozinha; no plano B, é preciso vender o ferro guardado.
export const saving=(w,gap)=>{
 const v=view(w),lead='Faltam R$ '+gap+' · ';
 if(planB(w)){
  if(selling(w))return shopAt('ferrum','FERRUM.INC','Vender → Ferro → escolha a quantidade → Vender')(w);
  if(stock(w))return atDepot(w,L(w).store.target,'Guardar e retirar → Ferro → Retirar material');
 }
 const t=lineTrouble(w.core,L(w),planB(w)?'store':'sale');
 return v.screen&&v.screen!=='training'?lab:lead+(t?t.text:'a linha rende sozinha enquanto houver carvão');
};
export const savingSeller=w=>planB(w)&&selling(w)?'ferrum':null;
export const savingTarget=w=>{const t=lineTrouble(w.core,L(w),planB(w)?'store':'sale');return t?.at?{...t.at,radius:1.4}:planB(w)&&stock(w)?at(w,L(w).store.target):'shiplarge';};

// Compra numa empresa. Se o dinheiro acabar antes, volta a pedir para juntar.
export const purchase=(key,shop,k,label,s)=>{
 const gap=w=>Math.max(0,price(w,key,k)-w.core.getCash());
 return {lesson:14,skill:'Comércio',item:k,seller:w=>gap(w)?savingSeller(w):key,panel:w=>gap(w)?any(w):key,near:l=>ironNear(l),target:w=>gap(w)?savingTarget(w):key,
  focus:['[data-tab=buy]:not(.active)','[data-trade="equipment-'+k+'"] .buyAction'],prompt:w=>gap(w)?saving(w,gap(w)):shopAt(key,shop,'Comprar → '+label+' · R$ '+price(w,key,k))(w),...s};
};

// Material que falta em mãos para a etapa: {k,n}. null: tem tudo.
const supply=(w,need)=>{const e=Object.entries(need).find(([k,n])=>n>has(w,k));return e?{k:e[0],n:e[1]-has(w,e[0]),goal:e[1]}:null;};
const fetching=(w,s)=>s.k==='plate'?fetchIron(w,s.n):s.k==='gear'?benched(w,'gear')?benchWait(w):has(w,'plate')<2?fetchIron(w,2-has(w,'plate')):benchWait(w)??catalog('Produtos','Engrenagem')(w):gather(w,s.k,has(w,s.k),s.goal);
const noIron=w=>has(w,'plate')<2&&!benched(w,'gear');
const lost=w=>have(w)?null:owns(w)?place(w):'Falta a montadora: compre outra na '+VERTICE;
const inUnit=(w,text)=>lost(w)??insideAt('assembler',gear(w).index,text,'')(w);
const recipe=(k,name)=>w=>inUnit(w,'Em Receita, escolha '+name);

// Carga já recebida pela montadora nesta lição.
const loaded=w=>{const m=unit(w);return m?(m.buf?.plate||0)+2*((m.out?.gear||0)+(m.t>0?1:0)+(collected(w).gear||0)):0;};
const gearNeed=w=>({plate:Math.max(0,Math.min(lesson.plate,lesson.gears*2)-loaded(w)),coal:fuelOf(unit(w))?0:lesson.coal});
const kitNeed=w=>{const m=unit(w),busy=m?.t>0||m?.out?.mechanicalKit;return busy||collected(w).mechanicalKit>=lesson.kits?{}:{gear:1-Math.min(1,m?.buf?.gear||0),plate:1-Math.min(1,m?.buf?.plate||0),coal:fuelOf(m)?0:1};};
const names={plate:'Ferro',gear:'Engrenagem',coal:'Carvão mineral'};
// Abastecer e recolher na montadora.
const running=(k,need,busyText)=>w=>{
 const m=unit(w),v=view(w);if(!m)return lost(w);
 if(m.recipe!==k)return recipe(k,N(w,k))(w);
 if(m.out?.[k])return v.screen==='machine'&&v.open===gear(w).index?'Saída / estoque → Recolher':v.screen?lab:v.tool==='hand'?{touch:'Toque na montadora para recolher',mouse:'Clique na montadora para recolher',pad:'Mire na montadora e pressione A'}:inUnit(w,'Saída / estoque → Recolher');
 const list=need(w),s=supply(w,list);if(s)return fetching(w,s);
 const e=Object.entries(list).find(([,n])=>n>0);
 return e?inUnit(w,names[e[0]]+' → '+(e[1]>1?'+10 e +1, até '+e[1]:'+1')):busyText(w);
};
const source=(w,need)=>{const s=have(w)&&unit(w).out&&Object.values(unit(w).out).some(n=>n)?null:supply(w,need(w));return s;};
const unitTarget=need=>w=>{if(!have(w))return owns(w)&&gear(w).place?{...gear(w).place,radius:1.4,keep:true}:'vertice';const s=need&&source(w,need);return s?s.k==='plate'||s.k==='gear'?ironTarget(w):s.k:at(w,gear(w).index);};
const unitTool=need=>w=>{const s=need&&source(w,need);return s?s.k==='plate'||s.k==='gear'?ironTool(w):'hand':'inspect';};
const feedFocus=need=>w=>{const m=unit(w);if(!m)return [];const e=Object.entries(need(w)).find(([,n])=>n>0);return Object.values(m.out||{}).some(n=>n)||!e?[]:['[data-feed='+e[0]+'] [data-n="'+(e[1]>=10?10:1)+'"]'];};
const pick=['select[aria-label=Receita]'];

const place=placing('assembler','Produção','Montadora','Toque em chão livre perto da Expedição');

const c08=s=>({chapter:8,lesson:10,legacy:19,skill:'Fabricação',fresh:true,guided:true,item:'assembler',tool:'inspect',panel:any,find:['furnace','iron','coal'],...s});
const work=(need,s)=>c08({target:unitTarget(need),tool:unitTool(need),near:l=>ironNear(l),pickup:w=>unitTool(need)(w)==='hand',focus:need?feedFocus(need):pick,build:w=>source(w,need||(()=>({})))?.k==='gear'&&has(w,'plate')>=2&&!w.core.benchStatus()?'gear':null,...s});

// C08-12: a esteira da marca sai, a montadora entra no lugar dela.
const moving=onMap(w=>{
 const g=gear(w),v=view(w),s=g.line;
 if(!have(w)||g.inLine)return lost(w)??'A montadora está na linha';
 if(!s)return 'Sem trecho reto livre: a montadora fica onde está';
 if(v.tool==='move'){
  const p=v.pending;if(!p)return {touch:'Toque na posição marcada',mouse:'Clique na posição marcada',pad:'Leve a mira até a marca e pressione A'};
  if(p.x!==s.x||p.z!==s.z)return {touch:'Toque na posição marcada',mouse:'Clique na posição marcada',pad:'Leve a mira até a marca e pressione A'};
  if(p.reason)return p.reason;
  return p.dir!==s.dir?{touch:'Toque em Girar até a SAÍDA seguir a linha',mouse:'Clique em Girar até a SAÍDA seguir a linha',pad:'Pressione LB até a SAÍDA seguir a linha'}:{touch:'Toque em ✓ Mover',mouse:'Clique em ✓ Mover',pad:'Pressione RT para mover'};
 }
 if(v.screen)return lab;
 if(v.tool!=='inspect')return 'Toque em Interagir para sair da construção.';
 if(s.belt!==null)return v.selected===s.belt?'Toque em Remover, ao lado: a esteira volta ao inventário':{touch:'Toque na esteira marcada',mouse:'Clique na esteira marcada',pad:'Mire na esteira marcada e pressione A'};
 return v.selected===g.index?'Toque em Mover, ao lado':{touch:'Agora toque na montadora',mouse:'Agora clique na montadora',pad:'Agora mire na montadora e pressione A'};
});
// C08-14 fora da linha: as engrenagens vão à Expedição pelo depósito de C05.
const handled=w=>{
 const m=unit(w);if(!m)return lost(w);
 const t=built(w)&&(info(w).stock.gear||has(w,'gear'))&&lineTrouble(w.core,L(w),'timber');if(t)return onMap(t.text)(w);
 if(info(w)?.stock.gear)return info(w).export?'Engrenagens a caminho da Expedição':'Abra o depósito da Expedição e ligue a Saída automática';
 if(has(w,'gear'))return built(w)?atDepot(w,store(w),'Engrenagem → '+has(w,'gear')+' → Guardar quantidade'):'Falta o depósito perto da Expedição: construa outro';
 return running('gear',w=>({plate:unit(w).buf?.plate>=2||unit(w).t>0?0:2,coal:fuelOf(unit(w))?0:lesson.coal}),()=>'Aguarde a engrenagem ficar pronta')(w);
};
const loose=w=>!gear(w).inLine;

export const fabricationSteps=[
 c08({id:'C08-01',lesson:1,skill:'Fabricação manual',title:'Faça 1 engrenagem à mão',action:'Em Construir → Produtos, toque em Engrenagem.',help:'Dois ferros viram uma engrenagem em 12 segundos. A montadora leva menos de 2. Sem ferro? Recolha na fornalha ou direto da esteira da linha.',item:'gear',
  target:w=>noIron(w)?ironTarget(w):undefined,tool:w=>noIron(w)?ironTool(w):null,near:(l,x,w)=>noIron(w)?ironNear(l):null,pickup:w=>noIron(w)&&ironTool(w)==='hand',build:w=>noIron(w)||w.core.benchStatus()?null:'gear',
  focus:w=>noIron(w)?[]:['[data-build=gear]','[data-mode=products]:not(.active)','#bar [data-tool=build]'],quick:'Construir → Produtos → Engrenagem',prompt:w=>noIron(w)?fetchIron(w,2-has(w,'plate')):benchWait(w)??catalog('Produtos','Engrenagem')(w),read:w=>+(has(w,'gear')>0||collected(w).gear>0)}),
 c08({id:'C08-02',lesson:12,skill:'Economia',title:'Compare os preços',action:'No Mercado industrial, escolha Engrenagem.',help:'Compare o preço de venda: transformar antes de vender rende mais que vender a matéria-prima.',item:'gear',open:'market',quick:'Mercado industrial → Engrenagem',
  focus:['select[aria-label=Produto]'],prompt:w=>view(w).screen==='market'?'Dois ferros valem R$ '+2*w.core.marketInfo('plate').sell+' · agora escolha Engrenagem na lista':byButton('Ver mercado',w),read:w=>+(view(w).screen==='market'&&view(w).item==='gear')}),
 c08({id:'C08-03',lesson:12,skill:'Economia',title:'Junte o preço da montadora',action:'Espere a linha render o preço da montadora.',help:'Cada engrenagem vale mais que os dois ferros usados nela. Enquanto espera, explore à vontade e reponha carvão.',item:'assembler',quick:'Junte o preço da montadora',
  seller:savingSeller,near:l=>ironNear(l),target:savingTarget,prompt:w=>saving(w,Math.max(0,price(w,'vertice','assembler')-w.core.getCash())),read:w=>+(owns(w)||w.core.getCash()>=price(w,'vertice','assembler'))}),
 c08(purchase('vertice',VERTICE,'assembler','Montadora',{id:'C08-04',title:'Compre a montadora',action:'Na '+VERTICE+', compre uma montadora.',help:'A '+VERTICE+' vende máquinas de montagem e braços. O botão ao lado da instrução leva você até ela.',quick:'Compre a montadora na '+VERTICE,read:w=>+owns(w)})),
 c08({id:'C08-05',skill:'Posicionamento',title:'Coloque a montadora',action:'Coloque a montadora na marca amarela.',help:'Por enquanto ela fica solta, com espaço em volta, para você testar receitas.',panel:'build',spot:'assembler',mark:w=>gear(w).place,frame:true,build:w=>view(w).tool==='assembler'?null:'assembler',
  focus:placeFocus('assembler','production'),quick:'Coloque a montadora na marca',prompt:w=>owns(w)?place(w):lost(w),read:w=>+have(w)}),
 work(null,{id:'C08-06',skill:'Receitas',title:'Confira a receita Engrenagem',action:'Abra a montadora e deixe a receita em Engrenagem.',help:'A receita define o que entra e o que sai. Trocar devolve ao inventário o que estava dentro.',quick:'Montadora → Receita → Engrenagem',
  prompt:w=>unit(w)?.recipe==='gear'?inUnit(w,'Receita: Engrenagem'):recipe('gear','Engrenagem')(w),read:w=>+(unit(w)?.recipe==='gear'&&(view(w).open===gear(w).index||loaded(w)>0))}),
 work(gearNeed,{id:'C08-07',lesson:4,skill:'Produção',title:'Coloque 12 ferros e 3 carvões',action:'No painel da montadora, coloque 12 ferros e 3 carvões.',help:'Recolha o ferro na fornalha ou na esteira. Pode levar em partes: a conta soma tudo o que ela recebeu.',item:'plate',goal:lesson.plate,quick:'Coloque 12 ferros e 3 carvões',
  prompt:running('gear',gearNeed,()=>'Carregada'),read:w=>fuelOf(unit(w))||loaded(w)>=lesson.plate&&unit(w)?.t>0||(collected(w).gear||0)>=lesson.gears?loaded(w):Math.min(loaded(w),lesson.plate-1)}),
 work(gearNeed,{id:'C08-08',lesson:4,skill:'Produção',title:'Recolha 6 engrenagens',action:'Recolha 6 engrenagens da montadora.',help:'Cada uma leva pouco mais de um segundo e meio. Se parar, veja se falta ferro ou carvão.',item:'gear',goal:lesson.gears,quick:'Recolha 6 engrenagens',
  prompt:running('gear',gearNeed,()=>'Montando · aguarde'),read:w=>collected(w).gear||0}),
 work(null,{id:'C08-09',applies:advanced,skill:'Receitas',title:'Mude a receita para Kit mecânico',action:'Na montadora, escolha a receita Kit mecânico.',help:'Uma engrenagem e um ferro rendem 10 kits. À mão, os mesmos 10 custam 12 minérios e 4 madeiras.',item:'mechanicalKit',quick:'Montadora → Receita → Kit mecânico',
  prompt:recipe('mechanicalKit','Kit mecânico'),read:w=>+(unit(w)?.recipe==='mechanicalKit'||(collected(w).mechanicalKit||0)>=lesson.kits)}),
 work(kitNeed,{id:'C08-10',applies:advanced,skill:'Fabricação de kits',title:'Faça 10 kits na montadora',action:'Coloque 1 engrenagem e 1 ferro, espere e recolha os kits.',help:'Trocar a receita devolveu o carvão: coloque 1 de novo se a máquina pedir. Os kits servem para a manutenção.',item:'mechanicalKit',goal:lesson.kits,quick:'Faça 10 kits na montadora',
  prompt:running('mechanicalKit',kitNeed,()=>'Montando os kits · aguarde'),read:w=>collected(w).mechanicalKit||0}),
 work(null,{id:'C08-11',applies:advanced,skill:'Receitas',title:'Volte para Engrenagem',action:'Na montadora, volte à receita Engrenagem.',help:'Agora ela vai trabalhar para a linha, transformando o ferro antes da venda.',item:'gear',quick:'Montadora → Receita → Engrenagem',prompt:recipe('gear','Engrenagem'),read:w=>+(unit(w)?.recipe==='gear')}),
 c08({id:'C08-12',lesson:3,skill:'Planejamento',title:'Mova a montadora para a linha',action:'Remova a esteira marcada e mova a montadora para o lugar dela.',help:'Com uma esteira antes e outra depois, no mesmo sentido, o ferro entra por trás e a engrenagem sai pela frente. Mover não custa nada.',spot:'assembler',mark:w=>gear(w).line,move:true,frame:true,
  applies:w=>gear(w).inLine||!!gear(w).line,panel:any,tool:w=>view(w).tool==='move'?null:'inspect',quick:'Mova a montadora para a linha',focus:w=>{const v=view(w),g=gear(w);return v.tool==='move'?!v.pending||!g.line||v.pending.x!==g.line.x||v.pending.z!==g.line.z?[]:v.pending.dir!==g.line.dir?['#previewRotate']:['#buildConfirm:not(:disabled)']:v.selected===g.index?['#structureMove']:g.line&&v.selected===g.line.belt?['#structureRemove']:[];},
  target:w=>{const g=gear(w);return g.line&&g.line.belt===null&&have(w)&&view(w).tool!=='move'?at(w,g.index):g.line?{x:g.line.x,z:g.line.z,radius:1.4,keep:true}:'shiplarge';},prompt:moving,read:w=>+gear(w).inLine}),
 work(w=>({coal:fuelOf(unit(w))>=lesson.enough?0:lesson.fuel-Math.floor(fuelOf(unit(w)))}),{id:'C08-13',lesson:4,skill:'Abastecimento',title:'Coloque 20 carvões na montadora',action:'Coloque 20 carvões na montadora.',help:'O ferro agora chega sozinho; o carvão ainda é por sua conta.',item:'coal',quick:'Coloque 20 carvões na montadora',
  prompt:w=>{if(!have(w))return lost(w);const n=lesson.fuel-Math.floor(fuelOf(unit(w)));return has(w,'coal')?inUnit(w,'Carvão mineral → +10, até perto de 20'):gather(w,'coal',0,n);},target:w=>!have(w)?unitTarget(null)(w):has(w,'coal')?at(w,gear(w).index):'coal',tool:w=>have(w)&&!has(w,'coal')?'hand':'inspect',focus:['[data-feed=coal] [data-n="10"]'],read:w=>+(fuelOf(unit(w))>=lesson.enough)}),
 c08({id:'C08-14',lesson:12,skill:'Comércio',title:'Veja engrenagens sendo vendidas',action:'Acompanhe a primeira engrenagem até a Expedição.',help:'A linha passa a vender engrenagens no lugar do ferro. Se parar, a instrução aponta a causa.',item:'gear',line:'sale',quick:'Acompanhe as engrenagens até a Expedição',
  build:w=>loose(w)&&(info(w)?.stock.gear||has(w,'gear'))&&!built(w)?'storage':loose(w)&&has(w,'gear')&&!L(w).timber?.linked?'belt':null,near:(l,x,w)=>!loose(w)?null:has(w,'gear')||info(w)?.stock.gear?store(w):ironNear(l),tool:w=>loose(w)&&!has(w,'gear')&&!info(w)?.stock.gear&&(unit(w)?.out?.gear||has(w,'plate')<2)&&!fromStore(w)?'hand':'inspect',pickup:w=>loose(w)&&!has(w,'gear'),
  target:w=>{if(loose(w))return has(w,'gear')||info(w)?.stock.gear?depotTarget(w):!have(w)?'vertice':unit(w).out?.gear||has(w,'plate')>=2||unit(w).buf?.plate>=2?at(w,gear(w).index):ironTarget(w);const t=lineTrouble(w.core,L(w),'sale');return t?.at?{...t.at,radius:1.4}:'shiplarge';},
  focus:w=>opened(w)?info(w).export?['[data-transfer]:not([open]) summary','[data-store]']:['[data-export]']:[],
  prompt:w=>loose(w)?handled(w):view(w).visiting?view(w).screen?lab:leave:view(w).screen&&view(w).screen!=='machine'?lab:lineTrouble(w.core,L(w),'sale')?.text??'Engrenagens a caminho da Expedição',read:w=>+((sold(w).auto.gear||0)>0)}),
];
