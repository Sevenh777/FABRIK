// Os 29 microtutoriais avançados (documento 11, seção 8). Cada tema é oferecido uma vez, no primeiro
// contato, pode ficar para depois e continua na Central. Só lê o núcleo. Sem DOM.
// Etapa: {id,title,text,help,read(w),goal,since,open,build,find}
//  open: painel aberto pelo botão do cartão · build: estrutura que falta · find: máquina a mostrar.
import {createTraining} from './training-engine-001.js?v=005';

const ends=(m,re)=>re.test(m?.status||'');
const on=m=>ends(m,/^(Operando|Gerando|Carregando|Fornecendo|Carga completa)/);
// Estruturas de alguns tipos, com o índice de cada uma.
export function placed(c,...types){const list=[];for(let i=0;i<c.grid.length;i++){const m=c.grid[i];if(m&&types.includes(m.type)&&c.unlocked(i))list.push({i,m});}return list;}
const have=(...types)=>({core})=>placed(core,...types).length;
const some=(types,test)=>w=>placed(w.core,...types).some(x=>test(x.m,x.i,w));
const total=o=>Object.values(o||{}).reduce((n,v)=>n+v,0);
const made=(...items)=>({core})=>{const {produced}=core.counters();return items.reduce((n,k)=>n+(produced[k]||0),0);};
const screen=(...names)=>w=>names.includes(w.view?.screen);
const companies=c=>[['timber',c.lumberOrder()],['vertice',c.verticeOrder()],['infin',c.infinOrder()],['nexus',c.nexusOrder()],['atlas',c.atlasOrder()],['ferrum',c.ferrumOrder()]].filter(([,o])=>o&&!o.locked);
const offered=(c,type)=>companies(c).find(([,o])=>o.offer?.type===type);
const offering=c=>companies(c).find(([,o])=>o.offer);
const running=c=>companies(c).reduce((n,[,o])=>n+o.contracts.length,0);
const typed=(c,type)=>companies(c).some(([,o])=>o.contracts.some(a=>a.type===type));
const companyScreen={timber:'yard',vertice:'vertice',infin:'infin',nexus:'nexus',atlas:'atlas',ferrum:'ferrum'};
const cells=(c,i)=>c.groupCells([i]);
const steps=[[1,0],[0,1],[-1,0],[0,-1]];
const back=(c,i,d)=>{const p=c.coords(i);return c.idx(p.x-steps[d][0],p.z-steps[d][1]);},ahead=(c,i,d)=>{const p=c.coords(i);return c.idx(p.x+steps[d][0],p.z+steps[d][1]);};
const fed=(c,i,d)=>{const j=back(c,i,d);return j>=0&&c.canConnectOutput(j,d);},empties=(c,i,d)=>{const j=ahead(c,i,d);return j>=0&&c.canConnectInput(j,d);};
// Todas as bocas ligadas: a entrada e as duas saídas do divisor, ou as duas entradas e a saída do combinador.
const joined=(m,i,{core:c})=>{const list=cells(c,i),ins=list.filter(j=>fed(c,j,m.dir)).length,outs=list.filter(j=>empties(c,j,m.dir)).length;return m.type==='split'?ins>=1&&outs>=2:ins>=2&&outs>=1;};
// Temas do sistema de manutenção avançada não aparecem no modo simplificado.
const advanced=c=>c.upkeepMode?.()!=='simple';
const electric=c=>Object.keys(c.ELECTRIC_BASE),towers=['steelpole','substation'],stores=['warehouse','silo','smartwarehouse'],stations=['maintenance1','maintenance2','maintenance3'];
const sameNet=(c,a,b)=>{const {byNode}=c.powerNetworks();return byNode.has(a)&&byNode.get(a)===byNode.get(b);};
const night=['generator','advgenerator','battery','advbattery'];
const tanks=c=>placed(c,'tank','industrialtank').map(x=>x.m.fluids||{});
const holds=(...fluids)=>({core})=>tanks(core).some(f=>fluids.some(k=>f[k]>0));
const weak=c=>c.machineConditions().filter(m=>m.integrity!==null&&m.integrity<.1);
const loaded=c=>{for(const {i} of placed(c,'pole',...towers)){const s=c.powerNodeState(i);if(s&&(s.load??0)>=.85*(s.capacity??s.cap??Infinity))return true;}return false;};
const rich=c=>{const {sold}=c.counters();return new Set([...Object.keys(sold.manual),...Object.keys(sold.auto)]).size;};
const wide=c=>c.regions.filter(r=>r.owned&&!['all','wood'].includes(r.k)&&r.price);

// Todos os itens feitos com a saída da trefiladora ou da conformadora.
function secondStage(c){
 const first=new Set([...c.recipes.drawing,...c.recipes.forming]);
 return Object.keys(c.R).filter(k=>c.I[k]&&Object.keys(c.R[k][0]||{}).some(x=>first.has(x)));
}
const step=(title,text,help,read,extra={})=>({title,text,help,read,...extra});
const topic=(id,name,lesson,test,list)=>({id,name,lesson,test,steps:list.map((s,n)=>({...s,id:id+'-'+(n+1),chapter:id}))});

// types(w): estruturas que o jogador já teve, no terreno ou guardadas.
export const topics=[
 topic('MT-01','Divisor e combinador',6,w=>w.had('split','merge'),[
  step('Coloque na linha','Coloque o divisor ou o combinador no meio de uma esteira','O divisor recebe uma linha e a reparte em duas. O combinador junta duas linhas em uma. Os dois ocupam duas células.',have('split','merge'),{build:'split'}),
  step('Ligue as três bocas','Ligue uma esteira em cada boca, seguindo as setas','No divisor: uma entrada e duas saídas. No combinador: duas entradas e uma saída. Uma boca solta não passa carga.',some(['split','merge'],joined),{find:['split','merge']}),
  step('Escolha um filtro','Abra a estrutura e escolha um item em um dos filtros','Com filtro, só o item escolhido segue por aquele lado. Sem filtro, a carga se alterna.',some(['split','merge'],m=>m.filters?.some(k=>k!=='all')),{find:['split','merge']}),
 ]),
 topic('MT-02','Esteira subterrânea',6,w=>w.had('tunnel'),[
  step('Coloque o par','Marque a entrada e a saída da esteira subterrânea','As duas bocas ficam na mesma reta. O que estiver entre elas não é tocado.',some(['tunnel'],m=>Number.isInteger(m.link)),{build:'tunnel'}),
  step('Confira as duas bocas','Ligue esteiras na entrada e na saída, no sentido das setas','A linha chega pela entrada e sai pela outra boca. Se estiver ao contrário, use Inverter na estrutura.',some(['tunnel'],(m,i,{core})=>{const s=core.tunnelStatus(i);return s?.input&&s.output;}),{find:['tunnel']}),
  step('Veja a carga passar','Espere um item atravessar a passagem','A carga some na entrada e reaparece na saída.',some(['tunnel'],(m,i,{core})=>{const s=core.tunnelStatus(i);return s?.input&&s.output&&!!(s.entryItem||s.exitItem);}),{find:['tunnel']}),
 ]),
 topic('MT-03','Braço longo e filtro',7,w=>w.had('longinserter'),[
  step('Coloque o braço longo','Coloque o braço longo com uma célula livre entre ele e cada ponta','Ele pega a duas células e entrega a duas células. Serve para passar por cima de uma esteira.',have('longinserter'),{build:'longinserter'}),
  step('Escolha o item','Abra o braço e escolha o item que ele leva','Sem filtro, ele leva qualquer item que o destino aceite.',some(['longinserter','inserter'],m=>m.filter&&m.filter!=='all'),{find:['longinserter','inserter']}),
  step('Ligue à energia','Leve energia ao braço longo e veja a transferência','Braços precisam de um poste por perto. Sem energia, eles param.',some(['longinserter'],m=>m.electricOn),{find:['longinserter'],open:'power'}),
 ]),
 topic('MT-04','Máquinas elétricas',8,w=>w.had(...electric(w.core)),[
  step('Coloque a máquina elétrica','Coloque a máquina elétrica ou converta uma a carvão','A versão elétrica não gasta carvão na máquina. O gasto passa para a rede.',({core})=>placed(core,...electric(core)).length,{build:'electricfurnace'}),
  step('Some o consumo','Abra Energia e compare o que a rede gera com o que ela usa','Cada máquina soma o consumo dela. A geração precisa ficar acima do total.',screen('power'),{open:'power'}),
  step('Faça trabalhar','Deixe a máquina elétrica ligada e abastecida','Ela precisa de poste por perto, geração sobrando e matéria-prima.',({core})=>placed(core,...electric(core)).some(({m})=>on(m)&&m.electricOn!==false),{find:c=>electric(c)}),
 ]),
 topic('MT-05','Baterias',8,w=>w.had('battery','advbattery'),[
  step('Ligue a bateria','Coloque a bateria perto de um poste da sua rede','Ela só guarda energia que sobra. Sem sobra, não carrega.',have('battery','advbattery'),{build:'battery'}),
  step('Guarde a sobra','Espere a bateria começar a carregar','Se não carregar, a rede está usando tudo o que gera.',some(['battery','advbattery'],m=>m.charge>0),{find:['battery','advbattery'],open:'power'}),
  step('Atravesse uma queda','Desligue um gerador e veja a bateria segurar a rede','No painel de Energia, a bateria aparece fornecendo. Depois, religue o gerador.',({core})=>core.getPowerStatus().dischargePower>0,{find:['generator','advgenerator'],open:'power'}),
 ]),
 topic('MT-06','Energia solar',8,w=>w.had('solar'),[
  step('Coloque o painel','Coloque o painel solar perto de um poste da rede','Ele não gasta combustível, mas só gera de dia.',have('solar'),{build:'solar'}),
  step('Veja gerar de dia','Espere o painel gerar energia com luz do sol','No começo e no fim do dia ele gera menos.',some(['solar'],m=>ends(m,/^Gerando/)),{find:['solar']}),
  step('Garanta a noite','Deixe uma bateria ou um gerador na mesma rede do painel','À noite o painel para. Sem outra fonte, as máquinas param junto.',({core})=>{const others=placed(core,...night);return placed(core,'solar').some(s=>others.some(o=>sameNet(core,s.i,o.i)));},{build:'battery',open:'power'}),
 ]),
 topic('MT-07','Torres, subestação e sobrecarga',8,w=>w.had(...towers)||w.loaded(),[
  step('Leia a capacidade','Abra Energia e veja quanto cada poste aguenta','O poste comum passa 1.500 kW. Acima do limite, ele desliga o trecho.',screen('power'),{open:'power'}),
  step('Reforce o caminho','Coloque uma torre de aço ou uma subestação no trecho mais carregado','A torre passa mais energia e vai mais longe. A subestação também cobre uma área maior.',have(...towers),{build:'steelpole'}),
  step('Tire a sobrecarga','Deixe todos os postes ligados e abaixo do limite','Divida os consumidores entre dois caminhos ou crie outra rede.',({core})=>core.getPowerStatus().overloads===0&&!core.getPowerStatus().blackout&&placed(core,...towers).some(({m})=>m.status==='Conectado'),{find:towers,open:'power'}),
 ]),
 topic('MT-08','Cobre, fios e componentes',10,w=>w.had('drawing','forming'),[
  step('Coloque a máquina','Coloque a trefiladora ou a conformadora','A trefiladora faz fios. A conformadora faz peças, como parafusos e carcaças.',have('drawing','forming','electricdrawing','electricforming'),{build:'drawing'}),
  step('Faça a primeira peça','Escolha a receita, abasteça e espere a primeira peça','Fio de cobre usa cobre refinado. Parafuso usa fio de aço.',({core})=>made(...core.recipes.drawing,...core.recipes.forming)({core}),{find:['drawing','forming','electricdrawing','electricforming']}),
  step('Use em outra máquina','Leve a peça a uma segunda máquina e faça um componente','A saída de uma máquina é a entrada da outra. O Guia industrial mostra quem usa cada peça.',({core})=>made(...secondStage(core))({core}),{open:'guide',find:['assembler','electricassembler']}),
 ]),
 topic('MT-09','Aço',10,w=>w.had('blast','electricblast'),[
  step('Coloque o alto-forno','Coloque o alto-forno, com espaço para as outras etapas','O aço passa por três máquinas: alto-forno, aciaria e laminadora.',have('blast','electricblast'),{build:'blast'}),
  step('Faça ferro-gusa','Abasteça o alto-forno e espere o ferro-gusa','Veja na máquina o que falta. Se um insumo sobra e outro falta, a linha para.',made('pig'),{find:['blast','electricblast']}),
  step('Faça aço','Leve o ferro-gusa à aciaria','A aciaria transforma ferro-gusa em aço.',made('steel'),{build:'steelworks',find:['steelworks','electricsteelworks']}),
  step('Dê forma ao aço','Leve o aço à laminadora e faça uma barra, chapa ou viga','Barra, chapa e viga abrem as próximas receitas.',made('bar','steelsheet','beam'),{build:'rolling',find:['rolling','electricrolling']}),
 ]),
 topic('MT-10','Madeira automática',9,w=>w.had('forest','saw','electricforest','electricsaw'),[
  step('Extraia madeira','Coloque a extratora de madeira sobre uma área de árvores','Ela corta e deixa a área crescer de novo. Não esgota a floresta.',have('forest','electricforest'),{build:'forest'}),
  step('Serre tábuas','Leve a madeira à serraria e faça tábuas','A serraria também faz vigas de madeira.',made('plank'),{build:'saw',find:['saw','electricsaw']}),
  step('Respeite o crescimento','Abra a extratora e confira o ritmo das árvores','Árvore jovem ainda não rende. Mais extratoras na mesma área não aceleram o crescimento.',w=>['forest','electricforest'].includes(w.view?.machine),{find:['forest','electricforest']}),
 ]),
 topic('MT-11','Armazém, silo e armazém inteligente',7,w=>w.had(...stores)||['industrialStorage','bulkStorage','smartStorage'].some(p=>w.core.projects.has(p)),[
  step('Coloque o armazém','Construa um armazém, um silo ou um armazém inteligente','O armazém guarda muitos itens. O silo guarda granel. O inteligente separa as saídas.',have(...stores),{build:'warehouse'}),
  step('Defina uma regra','No Armazenamento, dê um mínimo ou um máximo a um item','O mínimo fica reservado. O máximo impede que um item ocupe todo o espaço.',some(['storage',...stores],m=>!!m.rules),{find:stores,open:'storage'}),
  step('Ligue um alerta','No Armazenamento, ligue um alerta de volume','O jogo avisa quando ele enche ou esvazia demais.',some(['storage',...stores],m=>!!m.alert),{find:stores,open:'storage'}),
 ]),
 topic('MT-12','Laboratório e pesquisa',14,w=>w.had('laboratory'),[
  step('Coloque o laboratório','Coloque o Laboratório Industrial perto da rede','Ele consome 225 kW enquanto pesquisa.',have('laboratory'),{build:'laboratory'}),
  step('Leve energia','Ligue o laboratório à rede de energia','Sem energia, a pesquisa para e continua de onde estava.',some(['laboratory'],m=>m.electricOn||ends(m,/^(Pesquisando|Operando|Aguardando pesquisa)/)||!!m.research),{find:['laboratory'],open:'power'}),
  step('Comece uma pesquisa','Abra o laboratório, escolha uma pesquisa e entregue os itens','Pesquisar gasta itens. Comprar o mesmo projeto na empresa gasta dinheiro.',some(['laboratory'],m=>!!m.research),{find:['laboratory']}),
  step('Acompanhe até o fim','Conclua a pesquisa','O projeto libera a fabricação e a compra das máquinas dele.',w=>w.core.projects.list().filter(p=>p.unlocked).length,{since:true,find:['laboratory']}),
 ]),
 topic('MT-13','Fabricadora de equipamentos',14,w=>w.had('fabricator'),[
  step('Coloque a fabricadora','Coloque a fabricadora perto da rede','Ela faz máquinas a partir de peças. Consome 300 kW.',have('fabricator'),{build:'fabricator'}),
  step('Escolha e abasteça','Abra a fabricadora, escolha um equipamento e entregue as peças','A máquina mostra cada peça que falta.',some(['fabricator'],on),{find:['fabricator']}),
  step('Retire o equipamento','Espere terminar e recolha o equipamento','Ele vai para o inventário, pronto para construir.',({core})=>{const {produced}=core.counters();return core.recipes.fabricator.reduce((n,k)=>n+(produced[k]||0),0);},{find:['fabricator']}),
 ]),
 topic('MT-14','Água e tubulações',11,w=>w.had('pump'),[
  step('Coloque a bomba','Coloque a bomba na margem da água','Ela precisa de energia e fica encostada na água.',have('pump'),{build:'pump'}),
  step('Ligue as portas','Leve tubos da bomba até um reservatório','As portas de fluido são azuis. Um tubo só carrega um fluido por vez.',({core})=>placed(core,'tank','industrialtank').some(({i})=>core.getFluidInfo(i)?.fluid==='water'),{build:'pipe',find:['pump']}),
  step('Guarde a sobra','Veja a água subir no reservatório','O reservatório segura a vazão quando o consumo muda.',holds('water'),{find:['tank','industrialtank']}),
 ]),
 topic('MT-15','Petróleo e refinaria',11,w=>w.had('oilrig','refinery'),[
  step('Extraia petróleo','Coloque a extratora sobre uma área de petróleo e ligue à energia','O petróleo segue por tubos até a refinaria.',some(['oilrig'],on),{build:'oilrig',find:['oilrig']}),
  step('Refine','Leve o petróleo à refinaria','Ela separa diesel, nafta e resíduo. Cada um sai por uma porta.',some(['refinery'],on),{build:'refinery',find:['refinery']}),
  step('Dê saída a cada produto','Ligue um reservatório para cada produto da refinaria','Se um produto não tem para onde ir, a refinaria inteira para.',({core})=>new Set(tanks(core).flatMap(f=>Object.keys(f).filter(k=>f[k]>0&&['diesel','naphtha','residue'].includes(k)))).size,{goal:3,build:'tank',find:['refinery']}),
 ]),
 topic('MT-16','Reator químico',11,w=>w.had('reactor'),[
  step('Coloque o reator','Coloque o reator perto da refinaria e da rede','Ele junta um fluido da refinaria com um item sólido.',have('reactor'),{build:'reactor'}),
  step('Combine as entradas','Escolha a receita e leve o fluido e o sólido','O fluido entra por tubo. O sólido entra por esteira, braço ou à mão.',some(['reactor'],on),{find:['reactor']}),
  step('Recolha o produto','Espere a primeira borracha ou plástico','A saída sólida segue por esteira.',made('rubber','plastic'),{find:['reactor']}),
 ]),
 topic('MT-17','Hidrogênio',11,w=>w.had('electrolyzer','hydrogenfurnace'),[
  step('Separe a água','Ligue o eletrolisador à água e à energia','Ele separa a água em hidrogênio e oxigênio.',some(['electrolyzer'],on),{build:'electrolyzer',find:['electrolyzer']}),
  step('Dê saída aos dois gases','Guarde o hidrogênio e ligue o oxigênio a um respiro ou reservatório','Se o oxigênio não sai, o hidrogênio também para.',({core})=>holds('hydrogen')({core})&&(placed(core,'vent').length>0||holds('oxygen')({core})),{build:'vent',find:['electrolyzer']}),
  step('Reduza o ferro','Leve hidrogênio e minério ao forno de redução','O ferro sai sem usar carvão.',made('dri'),{build:'hydrogenfurnace',find:['hydrogenfurnace']}),
 ]),
 topic('MT-18','Contratos urgentes e recorrentes',14,w=>!!offered(w.core,'urgent')||!!offered(w.core,'recurring'),[
  step('Leia a oferta','Abra a empresa que fez a oferta','Urgente paga mais, tem prazo e tira reputação se atrasar. Recorrente se repete a cada período.',w=>{const o=offered(w.core,'urgent')??offered(w.core,'recurring');return !o||w.view?.screen===companyScreen[o[0]];},{open:w=>(offered(w.core,'urgent')??offered(w.core,'recurring'))?.[0]}),
  step('Decida','Aceite se a sua produção dá conta. Se não, recuse','Compare a quantidade com o que você faz por minuto. Recusar uma oferta não tira reputação.',({core})=>!offered(core,'urgent')&&!offered(core,'recurring')||typed(core,'urgent')||typed(core,'recurring'),{open:w=>(offered(w.core,'urgent')??offered(w.core,'recurring'))?.[0]}),
 ]),
 topic('MT-19','Vários contratos e entrega por esteira',14,w=>running(w.core)>1,[
  step('Veja a fila','Abra uma empresa com contrato e veja a ordem das entregas','A empresa atende um contrato por vez, na ordem da lista. Você pode mudar a prioridade.',w=>companies(w.core).some(([k,o])=>o.contracts.length&&w.view?.screen===companyScreen[k]),{open:w=>companies(w.core).find(([,o])=>o.contracts.length)?.[0]}),
  step('Entregue por esteira','Leve uma linha até a entrada da empresa que fez o pedido','O que chega conta para os contratos e a sobra é vendida. A FERRUM recebe na Expedição da região Ferro.',({core})=>total(core.counters().delivered.auto),{since:true,build:'belt'}),
 ]),
 topic('MT-20','Escolher encomendas',14,w=>companies(w.core).some(([,o])=>o.offer&&o.completed>0),[
  step('Leia a oferta','Abra uma empresa com oferta e veja produto, lote e pagamento','Cada empresa oferece uma encomenda por vez. A oferta expira, mas depois vem outra.',w=>companies(w.core).every(([,o])=>!o.offer)||companies(w.core).some(([k,o])=>o.offer&&w.view?.screen===companyScreen[k]),{open:w=>offering(w.core)?.[0]}),
  step('Decida','Aceite se você já produz o item. Se não, recuse','Recusar não tira reputação. Depois de aceita, a encomenda comum não tem prazo.',({core})=>!offering(core)||running(core)>0,{open:w=>offering(w.core)?.[0]}),
 ]),
 topic('MT-21','Estações de manutenção',8,w=>advanced(w.core)&&(w.had(...stations)||w.core.projects.has('maintenance')),[
  step('Coloque a estação','Coloque a estação perto das máquinas que mais trabalham','Ela cuida das máquinas dentro da área dela.',have(...stations),{build:'maintenance1'}),
  step('Leve energia','Ligue a estação à rede','Uma MK1 consome 150 kW.',some(stations,m=>m.electricOn),{find:stations,open:'power'}),
  step('Guarde kits','Coloque kits de manutenção dentro da estação','Sem kit, ela não tem com o que trabalhar.',some(stations,m=>total(m.stock)>0),{find:stations}),
  step('Veja trabalhar','Peça uma manutenção em Condição e espere a estação concluir','A ordem vai para a estação que cobre a máquina.',({core})=>total(core.counters().services),{since:true,open:'condition'}),
 ]),
 topic('MT-22','Manutenção preventiva e preditiva',8,w=>advanced(w.core)&&placed(w.core,...stations).some(x=>x.m.electricOn),[
  step('Defina o limite','Em Condição, ligue a manutenção automática e escolha o limite','Preventiva: abaixo de uma integridade. Preditiva: antes da data prevista para a falha.',({core})=>{const s=core.maintenance.settings();return s.preventive!==null||s.predictive!==null;},{open:'condition'}),
  step('Escolha a prioridade','Em Condição, mude a prioridade de uma categoria','As máquinas mais importantes são atendidas primeiro.',({core})=>Object.keys(core.maintenance.settings().priorities).length,{open:'condition'}),
 ]),
 topic('MT-23','Falha e integridade esgotada',8,w=>advanced(w.core)&&weak(w.core).length>0,[
  step('Reconheça','Abra Condição e ache a máquina com integridade baixa','Máquina gasta trabalha mais devagar. Com zero, ela para.',screen('condition'),{open:'condition'}),
  step('Recupere','Faça a manutenção até nenhuma máquina ficar abaixo de 10%','Leve um kit até ela ou espere a estação. A máquina não se perde.',({core})=>weak(core).length===0,{open:'condition'}),
 ]),
 topic('MT-24','Veículos e Posto Aurora',15,w=>w.core.fleet.vehicles.length>0,[
  step('Monte','No Modo operacional, chegue perto do veículo e monte','O botão de montar aparece quando você está ao lado dele.',({core})=>!!core.fleet.rider,{open:'fleet'}),
  step('Dirija','Dirija um pouco pela estrada','A moto gasta gasolina conforme a distância.',({core})=>core.fleet.vehicles.reduce((n,v)=>n+v.distance,0),{since:true,goal:40}),
  step('Abasteça','Compre gasolina no Posto Aurora e abasteça a moto','O posto fica à beira da estrada. A gasolina também cabe no inventário.',w=>w.fuelled,{open:'aurora'}),
 ]),
 topic('MT-25','Oficina Mecânica',15,w=>w.had('workshop'),[
  step('Coloque a oficina','Coloque a Oficina Mecânica num lugar com frente livre','O veículo pronto sai pela frente dela.',have('workshop'),{build:'workshop'}),
  step('Junte as peças','Abra a oficina e veja as peças de um modelo','As peças vêm da montadora ou da empresa. A oficina mostra o que falta.',w=>w.view?.machine==='workshop',{find:['workshop']}),
  step('Monte','Entregue as peças e inicie a montagem','A montagem leva um tempo. Você pode seguir com a fábrica.',({core})=>placed(core,'workshop').some(({m})=>!!m.assembly)||core.fleet.vehicles.length>0||(core.inv.dr01||0)>0,{find:['workshop']}),
 ]),
 topic('MT-26','Drone',15,w=>w.had('droneStation')||w.core.inv.dr01>0,[
  step('Coloque a estação','Coloque a Estação de Drones perto da rede','O drone pousa e recarrega nela.',have('droneStation'),{build:'droneStation'}),
  step('Instale o drone','Abra a estação e instale o DR-01','O drone é montado na Oficina Mecânica.',some(['droneStation'],m=>!!m.drone),{find:['droneStation']}),
  step('Voe','Abra a estação e inicie um voo','Ele mostra a fábrica do alto. Volte antes de a carga acabar.',w=>!!w.view?.flying,{find:['droneStation']}),
 ]),
 topic('MT-27','Sucata industrial',12,w=>w.core.inv.scrap>0||(w.core.counters().collected.scrap||0)>0,[
  step('Recolha','Toque num monte de sucata, no mapa ou no Modo operacional','Os montes ficam perto de construções antigas. Eles não voltam a aparecer.',({core})=>(core.inv.scrap||0)+(core.counters().sold.manual.scrap||0)),
  step('Venda na FERRUM','Venda a sucata no balcão da FERRUM','Só a FERRUM compra sucata.',w=>w.scrapSold,{open:'ferrum'}),
 ]),
 topic('MT-28','Expansão para outra região',12,w=>wide(w.core).length>0,[
  step('Compare','Abra o Mapa e compare recurso e preço das regiões','Cada compra aumenta o preço da próxima em 50%. Escolha pelo recurso que falta.',screen('regions'),{open:'regions'}),
  step('Use a região nova','Coloque uma extratora numa região comprada','Leve o recurso à fábrica por esteira. Ou monte a linha lá mesmo.',({core})=>{const own=new Set(wide(core).map(r=>r.id));return placed(core,'mine','electricmine','forest','electricforest','oilrig','pump').some(({i})=>own.has(core.regionAt(i)?.id));},{build:'mine'}),
 ]),
 topic('MT-29','Seleção, cópia e mercado',3,w=>(w.view?.marked||0)>1||rich(w.core)>2,[
  step('Selecione um trecho','Use Selecionar e arraste sobre duas ou mais estruturas','A seleção pega tudo dentro da área.',w=>w.view?.marked||0,{goal:2,open:'select'}),
  step('Copie','Use Copiar, posicione e confirme','A cópia gasta os mesmos materiais de uma construção nova.',w=>w.view?.copied||0,{since:true,open:'select'}),
  step('Compare preços','Abra o Mercado e veja qual produto paga melhor','Vender muito do mesmo item baixa o preço dele por um tempo.',screen('market'),{open:'market'}),
 ]),
];
export const topicBy=id=>topics.find(t=>t.id===id)??null;
export const MICRO_SAVE=1;
for(const t of topics)if(['MT-21','MT-22','MT-23'].includes(t.id))t.advanced=true;
const states=['new','later','done','skipped'];

// Situações em que nenhum tema novo é oferecido. O tema da própria crise pode aparecer.
export function inCrisis(c,id){
 const p=c.getPowerStatus();
 if(id!=='MT-07'&&(p.blackout||p.overloads>0))return true;
 return id!=='MT-23'&&c.machineConditions().some(m=>m.integrity===0);
}

// saved: {v,state:{id:estado},active,progress:{id:progresso do motor}}.
export function createMicro(saved){
 let state={},progress={},active=null,engine=null,first=true,scanned=-1,fuel=null,scrap=null,fuelled=0,sold=0;
 const make=id=>{const e=createTraining({steps:topicBy(id).steps,version:MICRO_SAVE});if(progress[id])e.restore(progress[id]);return e;};
 function load(raw){
  state={};progress={};active=null;engine=null;first=true;scanned=-1;fuel=scrap=null;fuelled=sold=0;
  if(raw?.v!==MICRO_SAVE||typeof raw.state!=='object'||!raw.state)return;
  first=false;
  for(const [id,s] of Object.entries(raw.state))if(topicBy(id)&&states.includes(s))state[id]=s;
  for(const [id,p] of Object.entries(raw.progress||{}))if(state[id]==='later'||state[id]==='new')progress[id]=p;
  if(state[raw.active]&&topicBy(raw.active)){active=raw.active;engine=make(active);if(engine.finished){active=engine=null;}}
 }
 load(saved);
 const wrap=(w,types)=>({core:w.core,view:w.view,had:(...t)=>t.some(k=>types.has(k)||w.core.kit[k]>0),loaded:()=>loaded(w.core),fuelled,scrapSold:sold});
 function typesOf(c){
  const set=new Set(Object.keys(c.counters().built));
  for(const m of c.grid)if(m&&m.type!=='part')set.add(m.type);
  return set;
 }
 // Abastecimento e venda de sucata não têm contador próprio no núcleo.
 function notice(c){
  const f=c.fleet.vehicles.reduce((n,v)=>n+v.fuel,0),s=c.counters().sold.manual.scrap||0;
  if(fuel!==null&&f>fuel+1e-6)fuelled++;fuel=f;
  if(scrap===null)sold=s;else if(s>scrap)sold+=s-scrap;scrap=s;
 }
 return {
  // Registra os temas que o jogador acabou de encontrar. Num save anterior a este recurso,
  // o que ele já usa vai direto para a Central, sem oferta.
  scan(w){
   const now=w.core.getClock();notice(w.core);
   if(scanned>=0&&now>=scanned&&now-scanned<3&&!(w.view?.marked>1&&!state['MT-29']))return;scanned=now;
   const missing=topics.filter(t=>!state[t.id]);if(!missing.length){first=false;return;}
   const x=wrap(w,typesOf(w.core));
   for(const t of missing)if(t.test(x))state[t.id]=first?'later':'new';
   first=false;
  },
  offer(c){const id=Object.keys(state).find(id=>state[id]==='new'&&(advanced(c)||!topicBy(id)?.advanced)&&!inCrisis(c,id));return active?null:topicBy(id);},
  start(id){if(!state[id])return false;if(['done','skipped'].includes(state[id]))delete progress[id];if(active&&active!==id)this.leave();active=id;engine=make(id);if(state[id]==='new')state[id]='later';return true;},
  later(id){if(state[id]!=='new')return false;state[id]='later';return true;},
  // Guarda o andamento e volta ao jogo.
  leave(){if(!active)return false;progress[active]=engine.save();active=engine=null;return true;},
  skip(){if(!active)return false;if(state[active]!=='done')state[active]='skipped';delete progress[active];active=engine=null;return true;},
  // Devolve o tema concluído agora, ou null.
  update(w){
   if(!active)return null;
   engine.update(wrap(w,new Set()));if(!engine.finished)return null;
   const t=topicBy(active);state[active]='done';delete progress[active];active=engine=null;return t;
  },
  get active(){return active;},
  get topic(){return topicBy(active);},
  get step(){return engine?.step??null;},
  get at(){return engine?.chapter??null;},
  progress:w=>engine?.progress(wrap(w,new Set()))??0,
  goal:w=>engine?.goal(wrap(w,new Set()))??1,
  // locked: ainda não encontrado; na Central aparece só o nome.
  list:()=>topics.map(t=>({id:t.id,name:t.name,topic:t,state:active===t.id?'active':state[t.id]==='later'&&progress[t.id]?'paused':state[t.id]??'locked'})),
  restore:load,reset(){load(null);first=false;},
  save(){const p={...progress};if(active)p[active]=engine.save();return {v:MICRO_SAVE,state:{...state},...(active?{active}:{}),...(Object.keys(p).length?{progress:p}:{})};},
 };
}
