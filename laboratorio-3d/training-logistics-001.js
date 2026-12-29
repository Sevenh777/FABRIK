// Capítulo C04 — Automação logística (documento 11). Só leitura do estado: não dá dinheiro nem item.
// view.lines: linhas do jogador (training-lines-001.js). view.start: linha cuja saída o jogador já marcou.
// A ordem da lista é a de jogo: C04-22 a C04-24 são do depósito na saída da fornalha; C04-19 a C04-21
// (plano B) substituem as da rota até a Expedição, e C04-18 fecha os dois.
import {view,enter,counter,trouble,FERRUM} from './training-chapters-001.js?v=008';
import {isFurnace,isMiner,fuelOf,lineNeeds,lineTrouble} from './training-lines-001.js?v=006';
import {keepStart} from './storage-rules-001.js?v=002';

// Quantidades da lição. Preços e receitas vêm sempre do jogo.
export const lesson={ore:16,coal:4,iron:16,keep:6,fuel:15};
const lines=w=>view(w).lines||{};
const sold=w=>w.core.counters().sold;
const has=(w,k)=>w.core.inv[k]||0;
const kits=(c,k)=>(c.kit[k]||0)+(c.kit[c.ELECTRIC_UPGRADES?.[k]]||0);
const mined=w=>w.core.grid.some((m,i)=>isMiner(w.core,m)&&w.core.unlocked(i));
const owned=w=>kits(w.core,'mine')>0||mined(w);
// Só quem não tem mineradora, no inventário ou na jazida, precisa comprar.
const needsMine=w=>owned(w)?null:'mine';
const ferrum=w=>!!w.core.sellerOf('mine')&&!w.core.canHandBuild('mine');
const price=c=>c.companyPrice('ferrum','mine',1);
const gap=w=>Math.max(0,price(w.core)-w.core.getCash());
const machine=(w,k)=>w.core.grid[lines(w)[k]];
const fedByLine=w=>w.core.tutorialStatus().ironDelivered;
const autoSold=w=>(sold(w).auto.plate||0)>0;
const lab={touch:'Toque em × para continuar',mouse:'Clique em × para continuar',pad:'Pressione B para continuar'};
const leave={touch:'Toque em Voltar ao mapa',mouse:'Pressione Esc para voltar ao mapa',pad:'Pressione Select para voltar ao mapa'};
const hand={touch:'Escolha Coletar',mouse:'Escolha Coletar',pad:'Direcional ← escolhe Coletar'};
const catalog=(group,name)=>w=>view(w).screen==='build'?group+' → '+name:{touch:'Construir → '+group+' → '+name,mouse:'Construir → '+group+' → '+name,pad:'Y → '+group+' → '+name};

// Bancada: unidades de k por sair e a espera por elas.
const benched=(w,k)=>{const b=w.core.benchStatus();return b?.k===k?b.pending:0;};
const benchWait=w=>{const b=w.core.benchStatus();return b?'Aguarde a bancada: '+w.core.I[b.k][0]+' · '+b.seconds+' s':null;};

// O que falta antes de qualquer ação no mapa.
const onMap=text=>w=>view(w).visiting?leave:typeof text==='function'?text(w):text;
// Botão que abre o painel da etapa: fica no cartão da instrução ou, no Modo operacional, dentro dele.
export const byButton=(label,w)=>view(w).screen?lab:view(w).visiting?{touch:'Toque neste cartão e em '+label,mouse:'Clique neste cartão e em '+label,pad:'Pressione Start e escolha '+label}:{touch:'Toque em '+label+', ao lado deste cartão',mouse:'Clique em '+label+', ao lado deste cartão',pad:'Pressione Start e escolha '+label};
// A instrução da etapa já trata qualquer painel aberto.
export const any=w=>view(w).screen;
const names={iron:'minério de ferro',copper:'minério de cobre',coal:'carvão',wood:'madeira',stone:'pedra'};
const gather=(w,k,have,goal)=>view(w).screen&&view(w).screen!=='training'?'Feche e colete '+(goal-have)+' × '+names[k]
 :(view(w).tool==='hand'?'Toque e segure na jazida de '+({iron:'ferro',copper:'cobre'}[k]??names[k]):'Localizar → colete '+names[k])+' · '+have+'/'+goal;

export const types={furnace:isFurnace,mine:t=>t==='mine'||t==='electricmine',storage:t=>t==='storage',assembler:t=>t==='assembler'||t==='electricassembler',inserter:t=>t==='inserter'||t==='longinserter',generator:t=>t==='generator',pole:t=>t==='pole'};
const called={furnace:'fornalha',mine:'mineradora',storage:'depósito',assembler:'montadora',inserter:'braço',generator:'gerador',pole:'poste'},art=k=>['furnace','mine','assembler'].includes(k)?'na':'no';
// Abrir o painel de uma máquina e agir nele.
const inside=(k,text)=>onMap(w=>{
 const v=view(w);
 if(v.screen==='machine'&&types[k](v.machine))return typeof text==='function'?text(w):text;
 if(v.screen)return lab;
 if(v.tool!=='inspect')return 'Toque em Interagir para sair da construção.';
 return types[k](v.selectedType)?'Toque na engrenagem lateral para abrir o painel.':'Toque duas vezes '+art(k)+' '+called[k]+'.';
});
// O mesmo, para uma máquina determinada: outra do mesmo tipo não serve.
export const insideAt=(k,i,text,where='')=>w=>{const v=view(w),j=typeof i==='function'?i(w):i;return v.screen==='machine'&&v.open!==j?{touch:'Este é outro equipamento. Toque em × e abra o marcado',mouse:'Este é outro equipamento. Clique em × e abra o marcado',pad:'Este é outro equipamento. Pressione B e abra o marcado'}
 :v.screen!=='machine'&&where&&!v.visiting&&!v.screen&&v.selectedType===null?{touch:'Toque duas vezes '+art(k)+' '+called[k]+' '+where,mouse:'Clique duas vezes '+art(k)+' '+called[k]+' '+where,pad:'Pressione A duas vezes '+art(k)+' '+called[k]+' '+where}:inside(k,text)(w);};
// Guardar e retirar: abrir o depósito, no mapa ou mirando nele no Modo operacional.
export const atDepot=(w,i,text)=>{
 const v=view(w);
 if(!v.visiting)return insideAt('storage',i,text)(w);
 return v.screen==='machine'&&v.open===i?text:v.screen?lab:{touch:'Mire no depósito e toque duas vezes em Interagir',mouse:'Mire no depósito e pressione E duas vezes',pad:'Mire no depósito e pressione A duas vezes'};
};
const fuelling=k=>inside(k,w=>has(w,'coal')?'Carvão mineral → +10, até perto de 20':fuelOf(machine(w,k==='mine'?'miner':k))?{touch:'O carvão acabou. Toque em × para continuar',mouse:'O carvão acabou. Clique em × para continuar',pad:'O carvão acabou. Pressione B para continuar'}:'Falta carvão · Feche e colete mais');
// Abastecida: carga completa, ou alguma carga e o painel já fechado.
const fuelled=(w,k)=>{const n=fuelOf(machine(w,k));return n>=lesson.fuel||view(w).screen!=='machine'&&n>(has(w,'coal')?4:0);};
const lacksCoal=(w,k)=>!fuelOf(machine(w,k))&&!has(w,'coal');
const collectIron=text=>onMap(w=>{
 const f=machine(w,'furnace'),v=view(w);
 if(f?.out?.plate>0)return v.screen?lab:v.tool==='hand'?{touch:'Toque na fornalha para recolher',mouse:'Clique na fornalha para recolher',pad:'Mire na fornalha e pressione A'}:hand;
 return typeof text==='function'?text(w):text;
});
// Fundir à mão: carregar, esperar e recolher antes de a saída encher.
const smelting=left=>onMap(w=>{
 const v=view(w),f=machine(w,'furnace'),ore=f?.buf?.iron||0,open=v.screen==='machine'&&isFurnace(v.machine),n=left(w)-(f?.out?.plate||0)-(f?.t>0?1:0);
 if(!f)return trouble(w)||'Aguarde';
 const wantOre=ore<n&&has(w,'iron')>0,wantCoal=fuelOf(f)*4<Math.min(n,Math.max(ore,1))&&has(w,'coal')>0;
 if(open)return wantOre?'Min. ferro → +10':wantCoal?'Carvão mineral → +1':f.out?.plate?'Saída / estoque → Recolher':'Fundindo · a saída guarda até '+w.core.outputCapacity(f)+' ferros';
 if(f.out?.plate>=w.core.outputCapacity(f))return collectIron('')(w);
 if(wantOre||wantCoal)return inside('furnace','')(w);
 if(f.out?.plate)return collectIron('')(w);
 return trouble(w)||'Fundindo · recolha antes de a saída encher';
});
const smeltTarget=w=>{const f=machine(w,'furnace');return !f||f.out?.plate||(f.buf?.iron||f.t)&&fuelOf(f)?'furnace':!f.buf?.iron&&!has(w,'iron')?'iron':!fuelOf(f)&&!has(w,'coal')?'coal':'furnace';};
// Ciclo até ter o que vender: colher um lote, fundir, recolher e vender. A fase sai do que o jogador tem.
export const forgePhase=w=>{
 const f=machine(w,'furnace'),v=view(w),ore=oreOf(w),busy=!!f&&(f.t>0||!!f.out?.plate||f.buf?.iron>0),gathering=v.tool==='hand'&&!f?.out?.plate;
 if(spare(w)||has(w,'plate')>lesson.keep&&(v.visiting||v.screen==='ferrum'))return 'sell';
 if(ore<lesson.ore&&(gathering||!busy))return 'iron';
 const coal=Math.ceil(ore/4);
 if(ore&&coalOf(w)<coal&&(gathering||!coalOf(w)))return 'coal';
 return 'smelt';
};
const selling16=w=>counter('Vender → Ferro → quantidade '+Math.max(1,has(w,'plate')-lesson.keep)+' → Vender')(w);
const forge=w=>{
 const k=forgePhase(w);
 return k==='sell'?selling16(w):k==='iron'?onMap(w=>gather(w,'iron',oreOf(w),lesson.ore))(w):k==='coal'?onMap(w=>gather(w,'coal',coalOf(w),Math.ceil(oreOf(w)/4)))(w):smelting(()=>lesson.ore)(w);
};
// Campos da etapa que acompanham a fase. busy: enquanto o ciclo é o assunto da etapa.
const forging=(busy=()=>true,done={})=>{
 const pick=(w,name,value)=>busy(w)?value():done[name];
 return {
  seller:w=>pick(w,'seller',()=>forgePhase(w)==='sell'?'ferrum':null),panel:w=>pick(w,'panel',()=>forgePhase(w)==='sell'?'ferrum':'machine'),
  tool:w=>pick(w,'tool',()=>({iron:'hand',coal:'hand',smelt:smeltTool(w)})[forgePhase(w)]??null),pickup:w=>!!pick(w,'pickup',()=>forgePhase(w)==='smelt'&&smeltTool(w)==='hand'),
  target:w=>pick(w,'target',()=>({iron:'iron',coal:'coal',smelt:smeltTarget(w)})[forgePhase(w)]??'ferrum'),
  focus:w=>pick(w,'focus',()=>{const f=machine(w,'furnace'),k=forgePhase(w);return k==='sell'?['[data-tab=sell]:not(.active)','[data-trade="sale-plate"] .buyAction']:k!=='smelt'?[]:(f?.buf?.iron||0)<6&&has(w,'iron')?['[data-feed=iron] [data-n="10"]']:!fuelOf(f)?['[data-feed=coal] [data-n="1"]']:[];}),
 };
};
const after=(lead,text)=>typeof text==='string'?lead+text:Object.fromEntries(Object.entries(text).map(([k,v])=>[k,lead+v]));
const smeltTool=w=>machine(w,'furnace')?.out?.plate?'hand':'inspect';

// Primeira causa de parada. text: o que dizer quando está tudo certo.
const watching=(kind,text)=>onMap(w=>{
 if(view(w).screen&&view(w).screen!=='machine')return lab;
 return lineTrouble(w.core,lines(w),kind)?.text??(typeof text==='function'?text(w):text);
});
const watched=kind=>w=>{const t=lineTrouble(w.core,lines(w),kind)?.at,l=lines(w);return t?{...t,radius:1.4}:kind==='feed'?'furnace':kind==='sale'||kind==='timber'?'shiplarge':l.store?{...w.core.coords(l.store.target),radius:1.3}:'furnace';};
const needs=(w,kind)=>lineNeeds(w.core,lines(w)[kind]);
const missing=(w,kind)=>{
 const n=needs(w,kind),list=[['wood','madeira'],['plate','ferro']].map(([k,name])=>[n[k]-has(w,k),name]).filter(([n])=>n>0);
 return list.length?'Falta '+list.map(([n,name])=>n+' × '+name).join(' e '):null;
};
const laying=(kind,text)=>onMap(w=>{
 const l=lines(w)[kind];
 if(!l)return lineTrouble(w.core,lines(w),kind)?.text||'Falta uma das pontas da linha';
 if(l.turn!==undefined)return 'Gire '+(kind==='timber'||l.depot!=null?'o depósito':'a fornalha')+' até a SAÍDA apontar para a seta amarela';
 if(l.clear)return 'Suas esteiras fecham o caminho: remova o trecho marcado e refaça';
 if(!l.path)return l.bad?'Esteira virada ou solta: remova o trecho marcado':'Sem caminho livre: mova ou gire a máquina';
 if(missing(w,kind))return missing(w,kind)+' · '+(needs(w,kind).wood>has(w,'wood')?'colete na jazida':l.depot!=null?'retire do depósito':'recolha na fornalha');
 if(view(w).tool!=='belt')return catalog('Logística','Esteira')(w);
 return text;
});

// Prévia de uma construção guiada.
const placing=(k,group,name,free)=>onMap(w=>{
 const v=view(w),p=types[k](v.pending?.type)?v.pending:null,s=v.spot;
 if(!types[k](v.tool)){
  if(k==='storage'&&!kits(w.core,k)){const n=Object.entries(w.core.C.storage).find(([a,n])=>has(w,a)<n);if(n)return gather(w,n[0],has(w,n[0]),n[1]);}
  return catalog(group,name)(w);
 }
 const mark={touch:'Toque na posição marcada',mouse:'Clique na posição marcada',pad:'Leve a mira até a marca e pressione A'};
 if(!p)return s?mark:k==='mine'?'Toque na jazida de ferro':free??'Toque em chão livre perto da fornalha';
 if(p.reason)return p.reason;
 if(s&&(p.x!==s.x||p.z!==s.z))return mark;
 if(s&&p.dir!==s.dir)return {touch:'Toque em Girar até a SAÍDA combinar com a seta amarela',mouse:'Clique em Girar até a SAÍDA combinar com a seta amarela',pad:'Pressione LB até a SAÍDA combinar com a seta amarela'};
 return {touch:'Toque em ✓ Construir',mouse:'Clique em ✓ Construir',pad:'Pressione RT para construir'};
});
const placeFocus=(k,group)=>w=>{
 const v=view(w),p=v.pending,s=v.spot;
 if(v.visiting)return ['#visitExit'];
 if(!types[k](v.tool))return ['[data-build='+k+']','[data-category='+group+']:not(.active)','[data-mode=structures]:not(.active)','#bar [data-tool=build]'];
 return !p?[]:s&&p.x===s.x&&p.z===s.z&&p.dir!==s.dir?['#previewRotate']:['#buildConfirm:not(:disabled)'];
};

const c04=s=>({chapter:4,lesson:5,skill:'Logística',fresh:true,guided:true,find:['iron','coal','wood','furnace'],...s});
const shop=s=>c04({lesson:1,skill:'Comércio',seller:'ferrum',panel:'ferrum',...s});
const buying=w=>ferrum(w)&&!owned(w);
const work=(k,s)=>c04({lesson:4,skill:'Abastecimento',panel:'machine',item:'coal',tool:'inspect',buy:k==='mine'?needsMine:undefined,
 target:w=>lacksCoal(w,k==='mine'?'miner':k)?'coal':k,focus:['[data-feed=coal] [data-n="10"]'],prompt:fuelling(k),...s});
// Etapas da rota até a Expedição. Sem ela, valem as do plano B.
const routed=w=>lines(w).route||autoSold(w);
const direct=s=>c04({legacy:18,lesson:12,applies:routed,...s});
// Depósito na saída da fornalha. Quem já ligou a fornalha direto, num save anterior, segue sem ele.
const hubOf=w=>lines(w).sale?.depot??null;
const hubAt=w=>{const i=hubOf(w);return i===null?'furnace':{...w.core.coords(i),radius:1.4};};
const hubInfo=w=>{const i=hubOf(w);if(i===null)return null;const {x,z}=w.core.coords(i);return w.core.storageInfo(x,z);};
const hubStock=w=>hubInfo(w)?.stock.plate||0;
// Já há um depósito ali: só falta girar.
const turning=w=>hubOf(w)!==null||!!lines(w).hub?.turn;
const buyWood=w=>!turning(w)&&!kits(w.core,'storage')&&has(w,'wood')<w.core.C.storage.wood;
const hub=s=>direct({applies:w=>routed(w)&&hubOf(w)!==null,...s});
const planB=s=>c04({legacy:18,lesson:12,applies:(w,status)=>status('C04-17')==='off',...s});
const belt=(kind,s)=>({belt:kind,line:kind,pickup:true,build:w=>view(w).tool==='belt'||missing(w,kind)||!lines(w)[kind]?.path||lines(w)[kind].linked?null:'belt',target:lineTarget(kind),item:'belt',
 focus:w=>view(w).tool==='belt'?[]:['[data-build=belt]','[data-category=logistics]:not(.active)','[data-mode=structures]:not(.active)','#bar [data-tool=build]'],...s});
// Antes da esteira vêm o material que falta e o trecho errado.
const lineTarget=kind=>w=>{
 const l=lines(w)[kind],need=needs(w,kind),at=p=>({...p,radius:1.4});
 if(!l||l.turn!==undefined)return lines(w).furnace===null?'iron':at(w.core.coords(l?.depot??lines(w).furnace));
 if(l.linked&&kind==='store')return watched('store')(w);
 if(!l.path)return l.bad?at(l.bad):l.source!==undefined?at(w.core.coords(l.source)):'furnace';
 return need.wood>has(w,'wood')?'wood':need.plate>has(w,'plate')?l.depot!=null?at(w.core.coords(l.depot)):'furnace':'line';
};
const helpBelt='Cada célula custa uma madeira e um ferro. Errou? Remova o trecho: as esteiras voltam ao inventário.';

// Usados também nos capítulos seguintes.
export {benched,benchWait,selling,stock,enter,has,kits,lab,leave,onMap,gather,inside,placing,placeFocus,watching,watched,laying,belt,lineTarget,needs,missing,collectIron,catalog,machine,sold,autoSold};
export const logisticsSteps=[
 c04({id:'C04-01',legacy:11,lesson:1,skill:'Extração',title:'Colete 16 minérios e 4 carvões',action:'Junte 16 minérios de ferro e 4 carvões.',help:'É a carga de um lote de 16 ferros. Vender ferro pronto paga a mineradora mais depressa que vender minério.',
  item:'iron',tool:'hand',target:w=>oreOf(w)<lesson.ore?'iron':'coal',quick:'Colete 16 minérios e 4 carvões',
  prompt:onMap(w=>oreOf(w)<lesson.ore?gather(w,'iron',oreOf(w),lesson.ore):gather(w,'coal',coalOf(w),lesson.coal)),
  read:w=>+(owned(w)||oreOf(w)>=lesson.ore&&coalOf(w)>=lesson.coal)}),
 c04({id:'C04-02',legacy:11,lesson:4,skill:'Produção',title:'Funda 16 ferros',action:'Carregue a fornalha com 16 minérios e 4 carvões e recolha o ferro conforme sai.',help:'A saída guarda poucos ferros. Cheia, ela para a fornalha até você recolher.',
  item:'plate',panel:'machine',tool:smeltTool,pickup:w=>smeltTool(w)==='hand',target:smeltTarget,applies:w=>!owned(w),goal:lesson.iron,since:true,quick:'Funda 16 ferros',
  focus:w=>{const f=machine(w,'furnace');return (f?.buf?.iron||0)<6&&has(w,'iron')?['[data-feed=iron] [data-n="10"]']:!fuelOf(f)?['[data-feed=coal] [data-n="1"]']:[];},
  prompt:smelting(w=>lesson.iron),read:w=>w.core.counters().produced.plate||0}),
 shop({id:'C04-03',legacy:11,title:'Funda e venda 16 ferros',action:'Colete 16 minérios e 4 carvões, funda e venda o ferro na '+FERRUM+'.',help:'O ferro pronto vale mais que o minério. Guarde 6: três deles viram as primeiras esteiras.',item:'plate',applies:buying,since:true,quick:'Funda e venda 16 ferros',
  ...forging(),prompt:forge,
  read:w=>sold(w).manual.plate||0}),
 shop({id:'C04-04',legacy:13,skill:'Economia',title:'Junte o preço da mineradora',action:'Repita: colete, funda e venda até pagar a mineradora.',help:'Venda também o minério que sobrar. Se o preço cair, alterne minério, carvão e ferro: ele volta em menos de um minuto.',item:'mine',
  applies:ferrum,seller:w=>view(w).visiting||spare(w)?'ferrum':null,panel:w=>view(w).visiting?'ferrum':'machine',tool:w=>view(w).visiting?null:smeltTool(w),pickup:w=>smeltTool(w)==='hand',target:smeltTarget,quick:'Junte o preço da mineradora',
  prompt:w=>'Faltam R$ '+gap(w)+' · '+(view(w).visiting||spare(w)?spare(w)?'venda ferro e minério':'volte ao mapa e funda mais':has(w,'iron')||machine(w,'furnace')?.buf?.iron||machine(w,'furnace')?.out?.plate?'funda, recolha e venda':'colete minério e carvão e funda mais'),
  read:w=>+(owned(w)||!gap(w))}),
 shop({id:'C04-05',legacy:13,title:'Compre a mineradora',action:'Em Comprar, compre uma mineradora.',help:'Ela extrai minério sozinha, enquanto tiver carvão. Falta dinheiro? Repita: colete, funda e venda.',item:'mine',applies:ferrum,quick:'Compre a mineradora',
  ...forging(gap,{seller:'ferrum',panel:'ferrum',target:'ferrum',focus:['[data-tab=buy]:not(.active)','[data-trade="equipment-mine"] .buyAction']}),prompt:w=>gap(w)?after('Faltam R$ '+gap(w)+' · ',forge(w)):counter('Comprar → Mineradora · R$ '+price(w.core))(w),read:w=>+owned(w)}),
 c04({id:'C04-06',legacy:14,skill:'Posicionamento',title:'Coloque a mineradora na jazida',action:'Coloque a mineradora na marca amarela, com a SAÍDA virada para onde aponta a seta.',help:'Ela ocupa 2 × 2 células sobre a jazida de ferro. As setas no chão mostram por onde o minério vai seguir. Outro lugar também serve, se a linha alcançar a fornalha.',
  item:'mine',panel:'build',buy:needsMine,spot:'mine',frame:true,line:'feed',build:w=>view(w).tool==='mine'?null:'mine',focus:placeFocus('mine','extract'),quick:'Coloque a mineradora na jazida de ferro',
  prompt:w=>lines(w).furnace===null?'Falta a fornalha: construa outra perto do ferro':mined(w)?'A saída não alcança a fornalha: selecione a mineradora e use Girar ou Mover':placing('mine','Extração','Mineradora')(w),read:w=>+(!!lines(w).feed?.path||fedByLine(w)&&mined(w))}),
 work('mine',{id:'C04-07',legacy:15,title:'Abasteça a mineradora',action:'Abra a mineradora e coloque 20 carvões.',help:'Sem carvão, a máquina para. Com 20 ela trabalha por um bom tempo.',quick:'Coloque 20 carvões na mineradora',read:w=>+(fedByLine(w)&&mined(w)||fuelled(w,'miner'))}),
 c04(belt('feed',{id:'C04-08',legacy:16,belt:undefined,panel:'build',title:'Escolha a esteira',action:'Em Logística, escolha Esteira.',help:helpBelt,quick:'Construir → Logística → Esteira',
  prompt:laying('feed','Esteira escolhida'),read:w=>+(view(w).tool==='belt'&&!missing(w,'feed')||done(w,'feed'))})),
 c04(belt('feed',{id:'C04-09',legacy:16,panel:'build',skill:'Portas',title:'Marque a saída da mineradora',action:'Marque o ponto 1, na SAÍDA da mineradora.',help:'A linha começa sempre na saída de uma máquina. As setas amarelas no chão mostram o percurso e o sentido.',quick:'Marque a saída da mineradora',
  prompt:laying('feed',{touch:'Toque em 1, na saída da mineradora',mouse:'Clique em 1, na saída da mineradora',pad:'Mire na saída da mineradora e pressione A'}),read:w=>+(view(w).start==='feed'||done(w,'feed'))})),
 c04(belt('feed',{id:'C04-10',legacy:16,panel:'build',title:'Leve a esteira à fornalha',action:'Marque 1 na SAÍDA da mineradora, 2 na ENTRADA da fornalha e confirme em ✓.',help:'Confira se as setas apontam para a fornalha antes de confirmar. '+helpBelt,quick:'Leve a esteira até a fornalha',
  prompt:w=>laying('feed',view(w).start!=='feed'?{touch:'Toque em 1, na saída da mineradora',mouse:'Clique em 1, na saída da mineradora',pad:'Mire na saída da mineradora e pressione A'}:{touch:'Toque em 2, na entrada da fornalha, e em ✓',mouse:'Clique em 2, na entrada da fornalha, e em ✓',pad:'Mire na entrada da fornalha, pressione A e depois RT'})(w),read:w=>+done(w,'feed')})),
 work('furnace',{id:'C04-11',legacy:16,title:'Abasteça a fornalha',action:'Abra a fornalha e coloque 20 carvões.',help:'O minério agora chega sozinho, mas o carvão ainda é por sua conta.',quick:'Coloque 20 carvões na fornalha',read:w=>+fuelled(w,'furnace')}),
 c04({id:'C04-12',legacy:16,skill:'Diagnóstico',title:'Veja o minério chegar',action:'Acompanhe o minério da mineradora até a fornalha.',help:'Se parar, a instrução aponta a causa: carvão, sentido da esteira ou linha incompleta.',item:'iron',line:'feed',target:watched('feed'),quick:'Acompanhe o minério',
  prompt:watching('feed','Minério a caminho da fornalha'),read:w=>+(!!lines(w).feed?.linked&&fedByLine(w))}),
 c04({id:'C04-13',legacy:17,lesson:4,skill:'Diagnóstico',title:'Veja a fornalha encher',action:'Abra a fornalha e leia o Estado quando ela parar.',help:'Saída bloqueada quer dizer que há ferro pronto sem ter para onde ir. Recolher ou ligar a saída libera a máquina.',item:'plate',panel:'machine',target:'furnace',tool:'inspect',reading:'Saída bloqueada',
  focus:['[data-state]'],quick:'Veja por que a fornalha parou',
  prompt:onMap(w=>{const f=machine(w,'furnace');if(f?.status==='Saída bloqueada'){const text=inside('furnace',{touch:'Ela parou de novo. Toque no Estado para ver o motivo',mouse:'Ela parou de novo. Clique no Estado para ver o motivo',pad:'Ela parou de novo. Escolha o Estado e pressione A'})(w);return text==='Toque duas vezes na fornalha.'?'A fornalha parou. '+text:text;}
   return lineTrouble(w.core,lines(w),'feed')?.text??'Espere sem recolher: a saída está enchendo · '+(f?.out?.plate||0)+'/'+(f?w.core.outputCapacity(f):0);}),
  read:w=>+(!!view(w).stateRead||!!lines(w).sale?.linked||!!lines(w).store?.linked||autoSold(w))}),
 hub({id:'C04-22',lesson:7,skill:'Armazenamento',applies:w=>routed(w)&&(!!lines(w).hub||hubOf(w)!==null&&!done(w,'sale')),title:'Coloque um depósito na saída da fornalha',action:'Coloque o depósito na marca amarela, com a SAÍDA virada para onde aponta a seta.',help:'O ferro cai no depósito em vez de parar na fornalha. Depois você retira a quantidade que quiser, de uma vez. Custa 4 madeiras.',item:'storage',panel:'build',spot:'storage',mark:w=>lines(w).hub?.turn?null:lines(w).hub??null,frame:true,
  tool:w=>buyWood(w)?'hand':null,target:w=>buyWood(w)?'wood':hubOf(w)!==null?hubAt(w):lines(w).hub?{x:lines(w).hub.x,z:lines(w).hub.z,radius:1.4,keep:true}:'furnace',
  build:w=>view(w).tool==='storage'||buyWood(w)||turning(w)?null:'storage',focus:w=>buyWood(w)||turning(w)?[]:placeFocus('storage','logistics')(w),quick:'Coloque o depósito na saída da fornalha',
  prompt:w=>turning(w)?onMap('Selecione o depósito e use Girar até a SAÍDA apontar para a seta amarela')(w):placing('storage','Logística','Depósito','Toque na saída da fornalha')(w),read:w=>+(hubOf(w)!==null&&!!lines(w).sale.path&&lines(w).sale.turn===undefined)}),
 direct({id:'C04-14',lesson:4,applies:w=>routed(w)&&hubOf(w)===null,skill:'Planejamento',title:'Recolha ferro para a rota',action:'Junte um ferro para cada esteira do percurso marcado.',help:'As setas amarelas mostram o caminho até a Expedição. A linha continua produzindo: recolha a cada poucos segundos.',item:'plate',line:'sale',tool:smeltTool,pickup:true,target:watched('feed'),
  goal:w=>needs(w,'sale').plate,quick:'Recolha ferro para as esteiras',prompt:collectIron(w=>lineTrouble(w.core,lines(w),'feed')?.text??'Percurso de '+needs(w,'sale').cells+' esteiras · aguarde mais ferro'),read:w=>has(w,'plate')}),
 direct({id:'C04-15',lesson:1,skill:'Planejamento',title:'Colete madeira para a rota',action:'Junte uma madeira para cada esteira do percurso.',help:'Cada esteira usa uma madeira e um ferro. A jazida de madeira volta a crescer.',item:'wood',line:'sale',tool:'hand',target:'wood',
  goal:w=>needs(w,'sale').wood,quick:'Colete madeira para as esteiras',prompt:onMap(w=>view(w).tool==='hand'?'Toque e segure na jazida de madeira':'Localizar → colete madeira'),read:w=>has(w,'wood')}),
 hub({id:'C04-23',lesson:7,skill:'Armazenamento',title:'Retire o ferro das esteiras',action:'Abra o depósito e retire um ferro para cada esteira do percurso.',help:'Enquanto você colhia madeira, o ferro se juntou aqui. Retire a quantidade de uma vez. Se faltar, espere: a fornalha continua enchendo.',item:'plate',panel:'machine',near:l=>l.sale?.depot??null,tool:'inspect',target:hubAt,
  goal:w=>needs(w,'sale').plate,quick:'Retire o ferro do depósito',focus:['[data-transfer]:not([open]) summary','[data-take]'],
  prompt:w=>{const left=needs(w,'sale').plate-has(w,'plate'),held=hubStock(w);return held>=Math.min(left,5)?atDepot(w,hubOf(w),'Ferro → '+Math.min(left,held)+' → Retirar quantidade'):onMap(lineTrouble(w.core,lines(w),'feed')?.text??'Aguarde o ferro encher o depósito · '+held+'/'+left)(w);},read:w=>has(w,'plate')}),
 direct(belt('sale',{id:'C04-16',panel:'build',title:'Ligue a linha à Expedição',action:'Marque 1 na SAÍDA onde começam as setas amarelas, 2 na entrada da Expedição e confirme em ✓.',help:'Siga as setas amarelas. Pode construir em trechos: a linha continua de onde parou. '+helpBelt,quick:'Ligue a linha à Expedição',
  prompt:w=>{const from=hubOf(w)!==null?'no depósito':'na fornalha';return laying('sale',{touch:'Toque em 1 '+from+', em 2 na Expedição e em ✓',mouse:'Clique em 1 '+from+', em 2 na Expedição e em ✓',pad:'Pressione A '+from+', A na Expedição e RT'})(w);},read:w=>+done(w,'sale')})),
 hub({id:'C04-24',lesson:7,skill:'Armazenamento',title:'Guarde 20 e venda o resto',action:'No depósito, toque em Guardar 20 e ligue a Saída automática.',help:'Os 20 ferros guardados ficam à sua disposição para construir. O que passar disso segue para a Expedição.',item:'storage',panel:'machine',near:l=>l.sale?.depot??null,tool:'inspect',target:hubAt,goal:2,quick:'Guardar 20 → Saída automática',
  focus:w=>hubInfo(w)?.keep?['[data-export]']:['[data-keep="'+keepStart+'"]'],prompt:w=>atDepot(w,hubOf(w),hubInfo(w)?.keep?'Agora ligue a Saída automática':'Em Guardar no depósito, escolha '+keepStart),read:w=>{const d=hubInfo(w);return +!!d?.keep+ +!!d?.export;}}),
 direct({id:'C04-17',skill:'Comércio',title:'Veja a primeira venda automática',action:'Acompanhe o ferro até a Expedição.',help:'Cada ferro que chega é vendido, e o valor entra no saldo sem você fazer nada.',item:'plate',line:'sale',target:watched('sale'),quick:'Acompanhe o ferro até a Expedição',
  prompt:watching('sale',w=>{const d=hubInfo(w),held=d?.stock.plate||0;return d?.keep>held?'Aguarde: o depósito guarda os primeiros '+d.keep+' · '+held+'/'+d.keep:'Ferro a caminho da Expedição · o pagamento entra no saldo';}),read:w=>+autoSold(w)}),
 planB({id:'C04-19',title:'Coloque o depósito no fim da linha',action:'Coloque um depósito na marca amarela.',help:'Neste mapa o terreno não deixa a esteira chegar à Expedição. O ferro ficará guardado aqui, e você o vende na '+FERRUM+'.',item:'storage',panel:'build',spot:'storage',frame:true,line:'store',
  build:w=>view(w).tool==='storage'?null:'storage',focus:placeFocus('storage','logistics'),quick:'Coloque o depósito na marca',prompt:placing('storage','Logística','Depósito'),read:w=>+!!lines(w).store}),
 planB(belt('store',{id:'C04-20',panel:'build',title:'Ligue a fornalha ao depósito',action:'Marque 1 na saída da fornalha, 2 na entrada do depósito e confirme em ✓.',help:'A etapa termina quando o primeiro ferro chega. '+helpBelt,quick:'Ligue a fornalha ao depósito',
  prompt:w=>done(w,'store')?watching('store','Ferro a caminho do depósito')(w):laying('store',{touch:'Toque em 1 na fornalha, em 2 no depósito e em ✓',mouse:'Clique em 1 na fornalha, em 2 no depósito e em ✓',pad:'Pressione A na fornalha, A no depósito e RT'})(w),read:w=>+(done(w,'store')&&stock(w)>0)})),
 planB({id:'C04-21',lesson:1,skill:'Comércio',title:'Retire e venda o ferro',action:'Abra o depósito, retire o ferro e venda na '+FERRUM+'.',help:'Use Guardar e retirar → Retirar material. Depósito cheio só pausa a linha; retirar libera.',item:'plate',applies:(w,status)=>status('C04-17')==='off'&&ferrum(w),since:true,
  seller:w=>selling(w)?'ferrum':null,panel:w=>selling(w)?'ferrum':'machine',near:(l,withdrawn)=>withdrawn?.plate?null:l.store?.target,tool:'inspect',target:w=>stock(w)?{...w.core.coords(lines(w).store.target),radius:1.3}:watched('store')(w),quick:'Retire o ferro e venda',
  focus:w=>selling(w)?['[data-tab=sell]:not(.active)','[data-trade="sale-plate"] .buyAction']:['[data-transfer]:not([open]) summary','[data-withdraw]'],
  prompt:w=>selling(w)?counter('Vender → Ferro → escolha a quantidade → Vender')(w):stock(w)?atDepot(w,lines(w).store.target,'Guardar e retirar → Ferro → Retirar material'):watching('store','Aguarde o ferro chegar ao depósito')(w),read:w=>sold(w).manual.plate||0}),
 c04({id:'C04-18',legacy:18,lesson:4,skill:'Operação',title:'Reponha carvão nas duas máquinas',action:'Complete o carvão da mineradora e da fornalha.',help:'O abastecimento ainda é manual. A linha volta sozinha quando há carvão.',item:'coal',panel:'machine',tool:'inspect',buy:needsMine,
  target:w=>lowest(w)==='mine'&&has(w,'coal')?'mine':has(w,'coal')?'furnace':'coal',focus:['[data-feed=coal] [data-n="10"]'],quick:'Reponha carvão nas duas máquinas',
  prompt:onMap(w=>{const k=lowest(w),v=view(w);if(!machine(w,k==='mine'?'miner':k))return lineTrouble(w.core,lines(w),'feed')?.text??'Falta uma máquina';if(!has(w,'coal'))return gather(w,'coal',0,lesson.fuel);
   return v.screen==='machine'&&!types[k](v.machine)&&(isFurnace(v.machine)||types.mine(v.machine))?{touch:'Esta está abastecida. Toque em × e vá à '+called[k],mouse:'Esta está abastecida. Clique em × e vá à '+called[k],pad:'Esta está abastecida. Pressione B e vá à '+called[k]}:inside(k,'Carvão mineral → +10')(w);}),
  read:w=>+(['miner','furnace'].every(k=>fuelOf(machine(w,k))>=lesson.fuel)&&!!lines(w).feed?.linked)}),
];
function oreOf(w){return has(w,'iron')+(machine(w,'furnace')?.buf?.iron||0);}
function coalOf(w){return has(w,'coal')+Math.ceil(fuelOf(machine(w,'furnace')));}
// Há o que vender sem gastar a reserva das esteiras?
function spare(w){return has(w,'plate')>=lesson.keep+lesson.iron/2||has(w,'plate')>lesson.keep&&!machine(w,'furnace')?.buf?.iron;}
// Ferro em mãos depois da retirada: agora é vender, mesmo que o depósito continue enchendo.
function selling(w){return has(w,'plate')>0&&(!!view(w).taken||!stock(w));}
function done(w,kind){return !!lines(w)[kind]?.linked;}
function stock(w){const l=lines(w).store;return l?w.core.grid[l.target]?.stock?.plate||0:0;}
function lowest(w){return fuelOf(machine(w,'miner'))<lesson.fuel?'mine':'furnace';}
