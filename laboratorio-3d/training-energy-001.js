// Capítulo C09 — Energia (documento 11). Só leitura do estado: quem gera, distribui e consome é o núcleo.
// view.lines.plant: braço, gerador, postes e fornalha de cobre, com os lugares calculados (training-plant-001.js).
import {view} from './training-chapters-001.js?v=008';
import {fuelOf,lineTrouble} from './training-lines-001.js?v=006';
import {has,kits,lab,leave,onMap,gather,insideAt,atDepot,placing,placeFocus,catalog,any,byButton,belt,laying,needs,missing,lineTarget,benched,benchWait} from './training-logistics-001.js?v=009';
import {plant,price,purchase,saving,savingSeller,savingTarget,ironNear,ironTarget,ironTool,fetchIron} from './training-fabrication-001.js?v=008';

export const lesson={coal:40,start:5,hand:20,batch:6};
const INFIN='INFIN ENERGY',VERTICE='VÉRTICE',FERRUM='FERRUM.INC';
const L=w=>view(w).lines||{};
const at=(w,i,more)=>({...w.core.coords(i),radius:1.4,...more});
const spotAt=p=>p&&{x:p.x,z:p.z,radius:1.4,keep:true};
const arm=w=>plant(w).arm,power=w=>plant(w).power,poles=w=>plant(w).poles,copper=w=>plant(w).copper;
const M=(w,i)=>i==null?null:w.core.grid[i];
const armed=w=>M(w,arm(w).arm),gen=w=>M(w,power(w).generator);
const on=w=>!!gen(w)&&gen(w).on!==false;
const wired=w=>poles(w).linked;
const stocked=w=>M(w,arm(w).depot)?.stock?.coal||0;
const targetName=w=>['assembler','electricassembler'].includes(M(w,arm(w).target)?.type)?'montadora':'fornalha';

// Compras: um item por vez, na ordem.
const boughtGenerator=w=>kits(w.core,'generator')>0||power(w).generator!==null;
const boughtArm=w=>kits(w.core,'inserter')>0||arm(w).arm!==null||arm(w).loose!==null||!!arm(w).turn;
const mineReady=w=>kits(w.core,'mine')>0||power(w).mine!==null||power(w).byHand;
const furnaceReady=w=>kits(w.core,'furnace')>0||copper(w).index!==null;
const pairItem=w=>mineReady(w)?'furnace':'mine';
const either=name=>w=>{const s=pair[pairItem(w)];return typeof s[name]==='function'?s[name](w):s[name];};
const pair={mine:purchase('ferrum',FERRUM,'mine','Mineradora',{}),furnace:purchase('ferrum',FERRUM,'furnace','Fornalha',{})};

// O que sumiu volta a ser pedido, com o lugar onde construir.
const lostArm=w=>arm(w).depot===null?'Falta o depósito de carvão: construa em Logística → Depósito':arm(w).arm===null?'Falta o braço entre o depósito e a '+targetName(w)+': construa de novo':null;
const lostGen=w=>gen(w)?null:kits(w.core,'generator')?'Falta o gerador: construa em Energia → Gerador a carvão':'Falta o gerador: compre outro na '+INFIN;

const c09=s=>({chapter:9,lesson:8,legacy:19,skill:'Energia',fresh:true,guided:true,item:'generator',tool:'inspect',panel:any,find:['coal','iron','furnace'],...s});
// Construção em lugar marcado.
const put=(type,group,groupKey,name,spot,s)=>c09({skill:'Posicionamento',spot:type,mark:spot,frame:true,panel:'build',item:type,build:w=>view(w).tool===type?null:type,focus:placeFocus(type,groupKey),target:w=>spotAt(spot(w))??at(w,L(w).furnace??0),prompt:placing(type,group,name),...s});
const noRoom=(w,spot,text)=>spot?text(w):'Sem espaço livre para isso: remova ou mova o que estiver em volta';

// Guardar carvão no depósito do braço.
const coalLeft=w=>Math.max(0,lesson.coal-stocked(w));
const storing=w=>lostArm(w)??(has(w,'coal')?atDepot(w,arm(w).depot,'Carvão mineral → '+Math.min(has(w,'coal'),coalLeft(w))+' → Guardar quantidade'):gather(w,'coal',0,coalLeft(w)));

// Carvão do gerador: pela mineradora própria ou, sem lugar para ela, à mão.
const burning=w=>!!gen(w)&&fuelOf(gen(w))>0;
const fuelling=w=>{
 const lost=lostGen(w);if(lost)return lost;
 if(!fuelOf(gen(w))){
  if(!power(w).byHand){const t=lineTrouble(w.core,L(w),'coal');if(!t)return onMap(w=>view(w).screen==='machine'&&view(w).open===power(w).generator?'Carvão a caminho · aguarde alguns segundos':view(w).screen?lab:'Carvão a caminho do gerador')(w);if(!has(w,'coal'))return gather(w,'coal',0,lesson.start);}
  return has(w,'coal')?insideAt('generator',power(w).generator,'Carvão mineral → +10','')(w):gather(w,'coal',0,lesson.hand);
 }
 return null;
};
const genCoal=w=>!!gen(w)&&!fuelOf(gen(w))&&!has(w,'coal');

// Cobre, fios e ferro para os postes que faltam.
const rule=w=>w.core.C.pole;
const left=w=>Math.max(0,(poles(w).list?.length||0)-(w.core.kit.pole||0));
const wires=w=>left(w)*rule(w).wire,irons=w=>left(w)*rule(w).plate;
const copperGoal=w=>Math.ceil(wires(w)/w.core.R.wire[1]);
const copperHas=w=>has(w,'cuplate')+Math.floor((has(w,'wire')+benched(w,'wire'))/w.core.R.wire[1]);
// Outra receita na bancada ou fios já encomendados: é esperar.
const benchWire=w=>w.core.benchStatus()&&(!benched(w,'wire')||has(w,'wire')+benched(w,'wire')>=wires(w))?benchWait(w):null;
const oven=w=>M(w,copper(w).index);
const ovenOk=w=>oven(w)?.recipe==='cuplate';
const lostOven=w=>!oven(w)?'Falta a fornalha de cobre: construa outra perto da linha':!ovenOk(w)?insideAt('furnace',copper(w).index,'Em Receita, escolha '+w.core.I.cuplate[0],'')(w):null;
const smelting=w=>{const m=oven(w);return (m?.buf?.copper||0)+(m?.t>0?1:0)+(m?.out?.cuplate||0);};
const copperNeed=w=>{const n=Math.max(0,copperGoal(w)-copperHas(w)-smelting(w)),m=oven(w);return {ore:n,coal:fuelOf(m)*4>=smelting(w)+n?0:Math.ceil((smelting(w)+n)/4)};};
const copperText=w=>{
 const lost=lostOven(w);if(lost)return lost;
 const m=oven(w),n=copperNeed(w),v=view(w),open=v.screen==='machine'&&v.open===copper(w).index;
 if(m.out?.cuplate&&(smelting(w)===m.out.cuplate||m.out.cuplate>=w.core.outputCapacity(m)))return open?'Saída / estoque → Recolher':v.screen?lab:v.tool==='hand'?{touch:'Toque na fornalha de cobre para recolher',mouse:'Clique na fornalha de cobre para recolher',pad:'Mire na fornalha de cobre e pressione A'}:'Escolha Coletar e recolha o cobre da fornalha marcada';
 if(n.ore&&!has(w,'copper'))return gather(w,'copper',0,n.ore);
 if(n.coal&&!has(w,'coal'))return gather(w,'coal',0,n.coal);
 return n.ore?insideAt('furnace',copper(w).index,'Min. cobre → coloque '+n.ore,'')(w):n.coal?insideAt('furnace',copper(w).index,'Carvão mineral → coloque '+n.coal,'')(w):open?'Fundindo o cobre · aguarde':v.screen?lab:'Fundindo o cobre · aguarde';
};
const copperTarget=w=>{if(!oven(w))return spotAt(copper(w).place)??'furnace';const n=copperNeed(w),m=oven(w);return ovenOk(w)&&!m.out?.cuplate?n.ore&&!has(w,'copper')?'copper':n.coal&&!has(w,'coal')?'coal':at(w,copper(w).index):at(w,copper(w).index,{collect:!!m.out?.cuplate});};
const copperTool=w=>{if(!ovenOk(w))return 'inspect';const n=copperNeed(w);return oven(w).out?.cuplate||n.ore&&!has(w,'copper')||n.coal&&!has(w,'coal')?'hand':'inspect';};
const copperFocus=w=>{if(!oven(w))return [];if(!ovenOk(w))return ['select[aria-label=Receita]'];const n=copperNeed(w);return n.ore?['[data-feed=copper] [data-n="'+(n.ore>=10?10:1)+'"]']:n.coal?['[data-feed=coal] [data-n="1"]']:[];};
const wiring=s=>c09({skill:'Planejamento',item:'pole',...s});

// Por que o braço ainda não trabalha.
const armCause=w=>{
 const lost=lostArm(w)??lostGen(w);if(lost)return {text:lost,target:spotAt(arm(w).depot===null?arm(w).depotPlace:arm(w).armPlace)};
 if(!wired(w))return {text:'O braço está fora da rede: coloque os postes que faltam',target:spotAt(poles(w).list?.[0]),build:'pole'};
 if(!on(w))return {text:'O gerador está desligado: abra e toque em Ligar',target:at(w,power(w).generator)};
 if(!fuelOf(gen(w)))return {text:fuelling(w),target:genCoal(w)&&power(w).byHand?'coal':at(w,power(w).generator)};
 if(!stocked(w)&&!armed(w).electricOn)return {text:'A rede leva 2 segundos para religar'};
 return stocked(w)||armed(w).transferTick>=0?null:{text:storing(w),target:has(w,'coal')?at(w,arm(w).depot):'coal',near:true};
};
const working=w=>!!armed(w)?.electricOn&&armed(w).transferTick>=0;
const toggle=text=>w=>lostGen(w)??insideAt('generator',power(w).generator,text,'')(w);
const kw=n=>Math.round(n)+' kW';
const tapMeter=t=>({touch:'Toque no indicador ⚡, no topo'+t,mouse:'Clique no indicador ⚡, no topo'+t,pad:'Pressione Start e escolha Ver energia'+t});
const status=w=>w.core.getPowerStatus();

export const energySteps=[
 c09({id:'C09-01',lesson:12,skill:'Economia',title:'Junte dinheiro para a energia',action:'Junte o preço do gerador a carvão.',help:'A energia pede quatro compras, e dá para fazer uma por vez: gerador, braço, mineradora e fornalha. Explore enquanto a linha rende.',item:'generator',quick:'Junte o preço do gerador',
  seller:savingSeller,near:l=>ironNear(l),target:savingTarget,prompt:w=>saving(w,Math.max(0,price(w,'infin','generator')-w.core.getCash())),read:w=>+(boughtGenerator(w)||w.core.getCash()>=price(w,'infin','generator'))}),
 c09(purchase('infin',INFIN,'generator','Gerador a carvão',{id:'C09-02',title:'Compre o gerador',action:'Na '+INFIN+', compre um gerador a carvão.',help:'A '+INFIN+' vende geradores, painéis, baterias e postes maiores. O gerador vai para o inventário.',quick:'Compre o gerador na '+INFIN,read:w=>+boughtGenerator(w)})),
 c09(purchase('vertice',VERTICE,'inserter','Braço mecânico',{id:'C09-03',title:'Compre o braço mecânico',action:'Na '+VERTICE+', compre um braço mecânico.',help:'O braço pega de um lado e solta do outro. Ele só funciona com energia.',quick:'Compre o braço na '+VERTICE,read:w=>+boughtArm(w)})),
 c09({...pair.mine,id:'C09-04',title:'Compre mineradora e fornalha',action:'Na '+FERRUM+', compre uma mineradora e uma fornalha.',help:'A mineradora vai extrair carvão para o gerador. A fornalha vai fundir o cobre dos fios.',goal:2,quick:'Compre mineradora e fornalha na '+FERRUM,
  seller:either('seller'),panel:either('panel'),target:either('target'),focus:w=>pair[pairItem(w)].focus,prompt:either('prompt'),read:w=>+mineReady(w)+ +furnaceReady(w)}),
 put('storage','Logística','logistics','Depósito',w=>arm(w).depot===null?arm(w).depotPlace:null,{id:'C09-05',lesson:7,title:'Coloque um depósito de carvão',action:'Coloque um depósito na marca, a duas células da fornalha.',help:'O braço vai ficar no meio, levando carvão do depósito para a máquina.',quick:'Coloque o depósito na marca',
  target:w=>!kits(w.core,'storage')&&has(w,'wood')<w.core.C.storage.wood?'wood':spotAt(arm(w).depotPlace)??'furnace',tool:w=>!kits(w.core,'storage')&&has(w,'wood')<w.core.C.storage.wood?'hand':null,build:w=>view(w).tool==='storage'||!kits(w.core,'storage')&&has(w,'wood')<w.core.C.storage.wood?null:'storage',
  prompt:w=>noRoom(w,arm(w).depotPlace,placing('storage','Logística','Depósito')),read:w=>+(arm(w).depot!==null)}),
 put('inserter','Logística','logistics','Braço mecânico',w=>arm(w).arm===null&&arm(w).depot!==null&&!arm(w).turn?arm(w).armPlace:null,{id:'C09-06',lesson:7,skill:'Orientação',title:'Coloque o braço no meio',action:'Coloque o braço na marca, apontado para a máquina.',help:'A seta mostra onde ele solta. Ele pega do lado de trás, no depósito.',quick:'Coloque o braço entre o depósito e a fornalha',
  target:w=>arm(w).turn?spotAt(arm(w).turn):spotAt(arm(w).depot===null?arm(w).depotPlace:arm(w).armPlace)??'furnace',build:w=>arm(w).turn||view(w).tool==='inserter'?null:arm(w).depot===null?'storage':'inserter',
  prompt:w=>arm(w).turn?'Selecione o braço e use Girar até ele apontar para a '+targetName(w):arm(w).depot===null?lostArm(w):!kits(w.core,'inserter')?arm(w).loose!==null?'Selecione o braço e use Mover até a marca':'Falta o braço: compre outro na '+VERTICE:placing('inserter','Logística','Braço mecânico')(w),read:w=>+(arm(w).arm!==null&&arm(w).depot!==null)}),
 c09({id:'C09-07',lesson:7,skill:'Armazenamento',title:'Guarde 40 carvões no depósito',action:'Colete 40 carvões e guarde no depósito novo.',help:'Pode levar em partes. É deste carvão que o braço vai abastecer a máquina.',item:'coal',goal:lesson.coal,quick:'Guarde 40 carvões no depósito',near:(l,x,w)=>has(w,'coal')?arm(w).depot:null,
  target:w=>arm(w).depot===null?spotAt(arm(w).depotPlace):has(w,'coal')?at(w,arm(w).depot):'coal',tool:w=>has(w,'coal')?'inspect':'hand',focus:['[data-transfer]:not([open]) summary','[data-store]'],prompt:storing,read:w=>armed(w)?.transferTick>=0?lesson.coal:stocked(w)}),
 c09({id:'C09-08',skill:'Diagnóstico',title:'Leia o estado do braço',action:'Abra o braço e toque no Estado.',help:'Sem conexão quer dizer que nenhuma rede elétrica alcança a máquina. Sem energia é outra coisa: há rede, mas falta geração.',item:'inserter',reading:'Sem conexão',readingType:'inserter',focus:['[data-state]'],quick:'Leia o Estado do braço',
  target:w=>arm(w).arm===null?spotAt(arm(w).armPlace):at(w,arm(w).arm),prompt:w=>lostArm(w)??insideAt('inserter',arm(w).arm,{touch:'Toque no Estado para ver o motivo',mouse:'Clique no Estado para ver o motivo',pad:'Escolha o Estado e pressione A'},'')(w),read:w=>+(!!view(w).stateRead||!!armed(w)&&(wired(w)||armed(w).status!=='Sem conexão'))}),
 put('generator','Energia','energy','Gerador a carvão',w=>power(w).generator===null?power(w).place:null,{id:'C09-09',title:'Coloque o gerador',action:'Coloque o gerador na marca amarela.',help:'O lugar fica no fim de uma linha curta de carvão: o combustível vai chegar sozinho.',quick:'Coloque o gerador na marca',
  prompt:w=>!kits(w.core,'generator')?lostGen(w)??'Gerador no lugar':noRoom(w,power(w).place,placing('generator','Energia','Gerador a carvão','Toque em chão livre perto do carvão')),read:w=>+(power(w).generator!==null)}),
 put('mine','Extração','extract','Mineradora',w=>power(w).mine===null?power(w).minePlace:null,{id:'C09-10',lesson:5,skill:'Extração',title:'Coloque a mineradora de carvão',action:'Coloque a mineradora na jazida de carvão e ponha 5 carvões nela.',help:'Depois da partida ela continua precisando de carvão: reponha de vez em quando.',item:'mine',applies:w=>!power(w).byHand,quick:'Coloque a mineradora de carvão e abasteça',
  panel:w=>power(w).mine===null?'build':any(w),build:w=>power(w).mine===null&&view(w).tool!=='mine'?'mine':null,tool:w=>power(w).mine!==null&&!has(w,'coal')?'hand':power(w).mine!==null?'inspect':null,
  target:w=>power(w).mine===null?spotAt(power(w).minePlace)??'coal':has(w,'coal')?at(w,power(w).mine):'coal',focus:w=>power(w).mine===null?placeFocus('mine','extract')(w):['[data-feed=coal] [data-n="1"]'],
  prompt:w=>lostGen(w)??(power(w).mine===null?!kits(w.core,'mine')?'Falta a mineradora: compre outra na '+FERRUM:placing('mine','Extração','Mineradora')(w):has(w,'coal')?insideAt('mine',power(w).mine,'Carvão mineral → +1, cinco vezes','')(w):gather(w,'coal',0,lesson.start)),
  goal:lesson.start,read:w=>{const m=M(w,power(w).mine);return !m?0:m.out?.coal||L(w).coal?.linked&&fuelOf(m)?lesson.start:fuelOf(m);}}),
 c09(belt('coal',{id:'C09-11',lesson:5,skill:'Logística',title:'Ligue a mineradora ao gerador',action:'Marque 1 na saída da mineradora, 2 no gerador e confirme em ✓.',help:'O gerador aceita carvão por trás e pelos lados, nunca pela frente.',panel:'build',applies:w=>!power(w).byHand,quick:'Ligue a mineradora de carvão ao gerador',near:l=>ironNear(l),
  tool:w=>missing(w,'coal')?needs(w,'coal').wood>has(w,'wood')?'hand':ironTool(w):null,target:w=>{const t=lineTarget('coal')(w);return power(w).mine===null?spotAt(power(w).minePlace)??'coal':t==='furnace'?missing(w,'coal')?ironTarget(w):at(w,power(w).mine):t;},
  prompt:w=>{const n=needs(w,'coal');return lostGen(w)??(!L(w).coal?lineTrouble(w.core,L(w),'coal')?.text??'Falta uma das pontas da linha':missing(w,'coal')?n.wood>has(w,'wood')?gather(w,'wood',has(w,'wood'),n.wood):fetchIron(w,n.plate-has(w,'plate')):laying('coal',{touch:'Toque em 1 na mineradora, em 2 no gerador e em ✓',mouse:'Clique em 1 na mineradora, em 2 no gerador e em ✓',pad:'Pressione A na mineradora, A no gerador e RT'})(w));},read:w=>+!!L(w).coal?.linked})),
 c09({id:'C09-12',title:'Veja o gerador ligado',action:'Abra o gerador e confira se ele está queimando carvão.',help:'Ligado, ele gasta carvão o tempo todo, mesmo sem consumo. Para economizar, dá para desligar.',quick:'Abra o gerador',
  target:w=>!gen(w)?'infin':genCoal(w)&&(power(w).byHand||lineTrouble(w.core,L(w),'coal'))?'coal':at(w,power(w).generator),tool:w=>genCoal(w)&&(power(w).byHand||lineTrouble(w.core,L(w),'coal'))?'hand':'inspect',focus:w=>on(w)?['[data-feed=coal] [data-n="10"]']:['[data-power]'],
  prompt:w=>fuelling(w)??toggle(on(w)?'Combustível em queima: o gerador está ligado':'Toque em Ligar')(w),read:w=>+(burning(w)&&on(w)&&(view(w).open===power(w).generator&&view(w).screen==='machine'||working(w)))}),
 put('pole','Energia','energy','Poste elétrico',w=>poles(w).list?.[0]??null,{id:'C09-13',skill:'Planejamento',title:'Veja o caminho dos postes',action:'Escolha Poste elétrico e toque na primeira marca.',help:'Um poste alcança máquinas a até 3 células e outro poste a até 6. Ainda não precisa construir: primeiro vêm os materiais.',quick:'Marque o lugar do primeiro poste',
  prompt:w=>lostGen(w)??lostArm(w)??(poles(w).list===null?'Sem caminho para os postes: aproxime o gerador do braço':view(w).tool==='pole'?left(w)===1?'Falta 1 poste · toque na marca':'Faltam '+left(w)+' postes · toque na primeira marca':catalog('Energia','Poste elétrico')(w)),
  read:w=>{const p=view(w).pending,q=poles(w).list?.[0];return +(wired(w)||w.core.grid.some((m,i)=>m?.type==='pole'&&w.core.unlocked(i))||p?.type==='pole'&&!!q&&p.x===q.x&&p.z===q.z);}}),
 put('furnace','Produção','production','Fornalha',w=>copper(w).index===null?copper(w).place:null,{id:'C09-14',lesson:10,skill:'Construção',title:'Coloque a fornalha de cobre',action:'Coloque a segunda fornalha na marca e mude a receita para '+'cobre.',help:'A primeira continua fazendo ferro. Cada fornalha trabalha com uma receita por vez.',item:'furnace',quick:'Coloque a fornalha e escolha a receita de cobre',
  panel:w=>copper(w).index===null?'build':any(w),build:w=>copper(w).index===null&&view(w).tool!=='furnace'?'furnace':null,tool:w=>copper(w).index===null?null:'inspect',target:w=>copper(w).index===null?spotAt(copper(w).place)??'furnace':at(w,copper(w).index),focus:w=>copper(w).index===null?placeFocus('furnace','production')(w):['select[aria-label=Receita]'],
  prompt:w=>copper(w).index===null?!kits(w.core,'furnace')?'Falta a fornalha: compre outra na '+FERRUM:noRoom(w,copper(w).place,placing('furnace','Produção','Fornalha')):lostOven(w)??'Receita escolhida',read:w=>+(ovenOk(w)||wired(w))}),
 wiring({id:'C09-15',lesson:10,skill:'Produção',title:'Funda 1 cobre por poste',action:'Colete minério de cobre, funda na fornalha nova e recolha.',help:'Cada poste usa dois fios, e um cobre rende dois fios. A jazida de cobre fica na região inicial.',item:'cuplate',goal:w=>Math.max(1,copperGoal(w)),quick:'Funda o cobre dos postes',
  target:copperTarget,tool:copperTool,focus:copperFocus,pickup:w=>copperTool(w)==='hand',prompt:copperText,read:w=>copperGoal(w)?copperHas(w):1}),
 wiring({id:'C09-16',lesson:1,skill:'Fabricação manual',title:'Fabrique os fios',action:'Em Construir → Produtos, toque em Fio de cobre até ter dois por poste.',help:'Um cobre refinado vira dois fios.',item:'wire',panel:w=>copperHas(w)<copperGoal(w)?any(w):'build',goal:w=>Math.max(1,wires(w)),quick:'Construir → Produtos → Fio de cobre',
  target:w=>copperHas(w)<copperGoal(w)?copperTarget(w):undefined,tool:w=>copperHas(w)<copperGoal(w)?copperTool(w):null,build:w=>copperHas(w)<copperGoal(w)||benchWire(w)?null:'wire',focus:w=>copperHas(w)<copperGoal(w)?copperFocus(w):['[data-build=wire]','[data-mode=products]:not(.active)','#bar [data-tool=build]'],
  prompt:w=>copperHas(w)<copperGoal(w)?copperText(w):benchWire(w)??catalog('Produtos','Fio de cobre')(w),read:w=>wires(w)?has(w,'wire'):1}),
 wiring({id:'C09-17',lesson:5,title:'Junte 2 ferros por poste',action:'Recolha dois ferros para cada poste.',help:'A montadora da linha gasta ferro: recolha na fornalha ou na esteira antes dela.',item:'plate',goal:w=>Math.max(1,irons(w)),quick:'Recolha ferro para os postes',near:l=>ironNear(l),
  target:ironTarget,tool:ironTool,pickup:w=>ironTool(w)==='hand',prompt:w=>fetchIron(w,Math.max(1,irons(w)-has(w,'plate'))),read:w=>irons(w)?has(w,'plate'):1}),
 put('pole','Energia','energy','Poste elétrico',w=>poles(w).list?.[0]??null,{id:'C09-18',skill:'Distribuição',title:'Coloque os postes',action:'Coloque um poste em cada marca, até o braço entrar na rede.',help:'A marca seguinte aparece depois de cada poste. Errou? Remova: o poste volta ao inventário.',quick:'Coloque os postes nas marcas',
  target:w=>left(w)&&!enough(w)?short(w).target(w):spotAt(poles(w).list?.[0])??'furnace',tool:w=>left(w)&&!enough(w)?short(w).tool(w):null,near:(l,x,w)=>enough(w)?null:ironNear(l),build:w=>enough(w)&&view(w).tool!=='pole'?'pole':null,
  prompt:w=>lostGen(w)??lostArm(w)??(wired(w)?'Braço ligado à rede':poles(w).list===null?'Sem caminho para os postes: aproxime o gerador do braço':!enough(w)?short(w).text(w):placing('pole','Energia','Poste elétrico')(w)),read:w=>+wired(w)}),
 c09({id:'C09-19',title:'Veja o braço trabalhar',action:'Acompanhe o braço levando carvão para a máquina.',help:'O abastecimento dessa máquina agora é automático, enquanto houver carvão no depósito.',item:'inserter',quick:'Acompanhe o braço',near:(l,x,w)=>armCause(w)?.near&&has(w,'coal')?arm(w).depot:null,
  target:w=>armCause(w)?.target??(arm(w).arm===null?spotAt(arm(w).armPlace):at(w,arm(w).arm)),build:w=>armCause(w)?.build??null,prompt:w=>armCause(w)?.text??(view(w).visiting&&!view(w).screen?leave:view(w).screen&&view(w).screen!=='machine'?lab:armed(w).status==='Saída bloqueada'?'A máquina está cheia de carvão: o braço age quando ela gastar um pouco':'O braço está ligado · aguarde ele pegar o carvão'),read:w=>+working(w)}),
 c09({id:'C09-20',skill:'Capacidade',title:'Compare geração e consumo',action:'Toque no indicador de energia, no topo da tela.',help:'Cada máquina soma ao consumo. Quando ele passa da geração, a rede inteira apaga.',open:'power',focus:['#energyReadout'],quick:'Toque no indicador de energia',
  prompt:w=>{const s=status(w);return view(w).screen==='power'?'Painel aberto':view(w).screen?lab:view(w).visiting?leave:tapMeter(' · '+kw(s.demand)+' de '+kw(s.generation)+' em uso');},read:w=>+(view(w).screen==='power')}),
 c09({id:'C09-21',skill:'Diagnóstico',title:'Desligue o gerador',action:'Abra o gerador e toque em Desligar.',help:'É só um teste: você vai ver um apagão e resolver em seguida.',quick:'Desligue o gerador',focus:['[data-power]'],target:w=>gen(w)?at(w,power(w).generator):'infin',
  prompt:toggle('Toque em Desligar: é um teste, você liga de novo já'),read:w=>+(!!gen(w)&&!on(w)&&!armed(w)?.electricOn)}),
 c09({id:'C09-22',skill:'Diagnóstico',title:'Encontre a causa do apagão',action:'Abra o painel da energia ou o braço e veja o que mudou.',help:'Siga da máquina parada até o gerador: máquina, poste, gerador, combustível.',open:'power',focus:['#energyReadout'],quick:'Abra o painel da energia durante o apagão',
  target:undefined,prompt:w=>lostGen(w)??(on(w)?'O gerador já voltou: desligue de novo para ver o apagão':view(w).screen==='power'||view(w).open===arm(w).arm?'Sem geração, a rede apagou':view(w).screen?lab:view(w).visiting?leave:tapMeter(' · procure a causa')),
  read:w=>+(!!gen(w)&&(!on(w)&&(view(w).screen==='power'||view(w).screen==='machine'&&view(w).open===arm(w).arm)||on(w)&&!!armed(w)?.electricOn&&view(w).screen==='power'))}),
 c09({id:'C09-23',skill:'Recuperação',title:'Ligue o gerador e confira',action:'Abra o gerador, toque em Ligar e espere a rede voltar.',help:'A rede religa sozinha dois segundos depois de a geração voltar.',quick:'Ligue o gerador',focus:w=>on(w)?[]:['[data-power]'],
  target:w=>!gen(w)?'infin':on(w)?armCause(w)?.target??at(w,power(w).generator):at(w,power(w).generator),prompt:w=>!on(w)?toggle('Toque em Ligar')(w):armCause(w)?.text??'Aguarde a rede religar',read:w=>+(on(w)&&!!armed(w)?.electricOn)}),
];
// Material do próximo poste.
function enough(w){const need=rule(w);return left(w)===0||has(w,'wire')>=need.wire&&has(w,'plate')>=need.plate;}
function short(w){
 const need=rule(w);
 return has(w,'wire')<need.wire?{text:w=>benched(w,'wire')?benchWait(w):has(w,'cuplate')?catalog('Produtos','Fio de cobre')(w):copperText(w),target:w=>has(w,'cuplate')?undefined:copperTarget(w),tool:w=>has(w,'cuplate')?null:copperTool(w)}
  :{text:w=>fetchIron(w,need.plate-has(w,'plate')),target:ironTarget,tool:ironTool};
}
