// Índices estáveis nos saves. As orientações dentro de cada etapa vêm do estado atual.
const resource=k=>c=>c.inv[k]||0;
const fuel=m=>m.electricOn||m.heat>0||['coal','charcoal','wood'].some(k=>m.buf?.[k]>0);
const furnace=m=>m?.type==='furnace'||m?.type==='electricfurnace';
const miner=(m,c)=>(m?.type==='mine'||m?.type==='electricmine')&&c.deposits[m.depositId]?.k==='iron';
const has=(kind,check=()=>true)=>c=>+c.grid.some((m,i)=>kind(m,c)&&c.unlocked(i)&&check(m));
const iron=c=>c.tutorialStatus().platesProduced;
const smelting=check=>c=>+(iron(c)>0||has(furnace,check)(c));
export const trainingTasks=[
 ['Conheça sua fábrica','Arraste o chão com um dedo ou o mouse. No controle, use o analógico esquerdo.\nSua missão é entregar uma encomenda à TIMBER. Primeiro vamos vender minérios, comprar uma fornalha e produzir ferro. Toque no objetivo sempre que precisar de ajuda.',(_,pan)=>+pan],
 ['Aproxime a câmera','Faça uma pinça com dois dedos, use a roda do mouse ou LT e RT.\nAproxime para posicionar máquinas. Afaste para ver a distância entre elas e planejar as esteiras.',(_,pan,zoom)=>+zoom],
 ['Colete 10 madeiras','Toque em Localizar e depois nos pinheiros dentro do círculo. Repita até juntar 10.\nLocalizar já seleciona Coletar. Cada toque na jazida guarda o recurso no inventário. Árvores decorativas não dão madeira.',resource('wood'),10,'wood','wood'],
 ['Colete 10 pedras','Use Localizar e toque várias vezes nas pedras marcadas.\nUma jazida é um ponto de onde você pode retirar recursos. A FERRUM.INC compra pedras, minérios e metais.',resource('stone'),10,'stone','stone'],
 ['Colete 25 minérios de ferro','Use Localizar e toque no minério até chegar a 25.\nParte dele paga a fornalha. O resto será fundido. Min. ferro é a matéria-prima. Ferro é o produto que sai da fornalha e serve para construir esteiras.',resource('iron'),25,'iron','iron'],
 ['Colete 20 carvões','Localize a jazida de carvão mineral e colete 20 unidades.\nCarvão fornece calor e também pode ser vendido. Guarde três unidades para a primeira leva de ferro.',resource('coal'),20,'coal','coal'],
 ['Monte a fornalha','Em Construir → Estruturas → Produção, escolha Fornalha. Toque no chão e confirme.\nLocalize o ferro antes. Deixe a jazida livre para a base 2 × 2 da mineradora e um pequeno corredor para a esteira. A saída indica para onde o ferro vai sair. Gire antes de confirmar.',has(furnace),1,'iron','furnace'],
 ['Coloque minério na fornalha','Use Interagir e toque duas vezes na fornalha. Em Receita, confira Ferro.\nNo painel, procure Min. ferro e toque em +10. Esse botão transfere minério do inventário para a máquina. Se a linha sumiu, colete mais minério. Também dá para abrir o painel com um toque na máquina e outro na engrenagem lateral.',smelting(m=>m.buf?.iron>0),1,'furnace','plate'],
 ['Acenda a fornalha','No mesmo painel, encontre Carvão mineral e toque três vezes em +1.\nCada carvão alimenta quatro ciclos. Se fechou o painel, use Interagir e toque duas vezes na fornalha. A produção começa sozinha com minério e combustível.',smelting(fuel),1,'furnace','coal'],
 ['Aguarde o primeiro ferro','Feche o painel para acompanhar a fornalha. Aguarde um ciclo.\nSe ela parar, abra com Interagir e confira o estado, a receita Ferro, a entrada Min. ferro e o carvão. Não precisa de rede elétrica para esta máquina.',iron,1,'furnace','plate'],
 ['Recolha 5 ferros','Escolha Coletar e toque na fornalha para levar o ferro ao inventário.\nO produto fica na saída até você buscá-lo. Se recolheu menos de cinco, aguarde mais ciclos e toque de novo. Uma saída cheia interrompe a produção.',resource('plate'),5,'furnace','plate'],
 // Keep this step at the legacy index. An old manual sale still satisfies it.
 ['Reserve 6 ferros','Continue recolhendo até ter seis ferros juntos no inventário.\nDois viram uma engrenagem e os outros servem para as esteiras. O que sobrar pode ser vendido para pagar a mineradora. Se faltar, reponha minério e carvão com Interagir.',c=>c.tutorialStatus().sales.manual.plate?6:resource('plate')(c),6,'furnace','plate'],
 ['Fabrique uma engrenagem','Em Construir → Produtos, busque Engrenagem e toque uma vez no cartão.\nÀ mão, você faz componentes simples: engrenagem, fio, tábua e caixa. Engrenagens entram em máquinas e pesquisas. Faltou ferro? Recolha a produção da fornalha antes de voltar.',resource('gear'),1,'furnace','gear'],
 ['Compre a mineradora','Venda ferro e minérios na FERRUM.INC e compre uma mineradora.\nO equipamento vai para o inventário.',c=>+(has(miner)(c)||(c.kit.mine||0)+(c.kit.electricmine||0)>0||(c.canHandBuild?.('mine')??true)&&c.inv.stone>=4),1,'iron','mine'],
 ['Instale a mineradora','Localize o ferro. Em Construir → Estruturas → Extração, escolha Mineradora.\nPosicione a base 2 × 2 sobre a jazida. Gire a saída na direção da fornalha, deixe espaço para uma esteira e confirme. Interagir encerra a colocação de novas máquinas.',has(miner),1,'iron','mine'],
 ['Ligue a mineradora','Use Interagir e toque duas vezes na mineradora. Em Carvão mineral, toque em +10.\nA mineradora extrai o minério sozinha. Se a linha de carvão não aparecer, colete mais na jazida. Deixe o minério na saída para a próxima etapa.',has(miner,m=>fuel(m)||m.out?.iron>0),1,'mine','mine'],
 ['Ligue a mineradora à fornalha','Toque em Guiar para selecionar Esteira. Toque em 1 na saída laranja da mineradora e em 2 na entrada azul da fornalha.\nConfira se as setas apontam para a fornalha e toque em ✓. Cada trecho custa uma madeira e um ferro. Se faltar, produza ferro manualmente. A etapa avança quando o primeiro minério entra.',c=>+c.tutorialStatus().ironDelivered,1,'mine','belt'],
 ['Confira a linha automática','Espere a fornalha transformar o minério que chegou pela esteira.\nSe a esteira parar, confira o carvão nas duas máquinas, a receita Ferro e o sentido das setas. Use Coletar na fornalha para liberar espaço e reservar ferro.',c=>+c.tutorialStatus().ironProduced,1,'furnace','plate'],
 ['Leve ferro à Expedição','Toque em Guiar. Toque em 1 na saída laranja da fornalha e em 2 na entrada azul da Expedição. Confira a prévia e toque em ✓ para construir.\nA venda acontece quando o ferro chega. Em Interagir, abra a Expedição e ative as vendas automáticas se estiverem pausadas. Ficou longe? Compre outra fornalha na FERRUM.INC, monte perto da entrada e abasteça à mão.',c=>c.tutorialStatus().sales.auto.plate||0,1,'shiplarge','belt'],
 ['Entregue à TIMBER','Abra a região da TIMBER e aceite uma encomenda.\nAcompanhe os itens recebidos até o pagamento do lote.',c=>Number(c.lumberOrder()?.completed>0||!!c.firstTimberOrder?.()?.completed),1,'lumberyard']
];
export function trainingTarget(core,key){
 if(!key)return null;
 if(typeof key==='object')return key;
 if(core.I[key]){
  for(const d of core.deposits){
   if(d.k!==key||!d.n)continue;
   const i=d.cells.find(j=>core.unlocked(j)&&!core.grid[j]);
   if(i!==undefined)return {...core.coords(i),collect:true,radius:1.55};
  }
  return null;
 }
 const id=core.grid.findIndex((m,i)=>{
  if(!m)return false;
  if(key==='lumberyard')return m.type===key;
  if(key==='shiplarge')return m.type===key&&core.regionAt(i).id===4;
  return core.unlocked(i)&&(key==='furnace'?furnace(m):key==='mine'&&miner(m,core));
 });
 if(id<0)return null;
 const p=core.coords(id),offset=key==='lumberyard'?2:key==='shiplarge'?1:key==='mine'?.5:0;
 return {x:p.x+offset,z:p.z+(key==='shiplarge'?.5:offset),radius:1+offset*1.25};
}

// Uma rota curta e opcional. Não exige uma construção específica para concluir o pedido.
function deliveryLane(c,o){
 const origin=c.coords(o.index);
 const ports=c.publicRoads?.timber?.ports||[1,2,3].map(dx=>({
  connect:{x:origin.x+dx,z:origin.z+5},dir:3
 }));
 const lanes=ports.map(({connect,dir})=>{
  const [dx,dz]=[[1,0],[0,1],[-1,0],[0,-1]][dir];
  const x=connect.x-2*dx,z=connect.z-2*dz;
  const store=c.grid[c.idx(x,z)];
  const belts=[1,2].map(n=>c.grid[c.idx(x+n*dx,z+n*dz)]);
  const linked=belts.every(m=>m?.type==='belt'&&m.dir===dir);
  const free=belts.every(m=>!m);
  return {x,z,dir,store,linked,free,belts};
 });
 return lanes.find(l=>l.store?.type==='storage'&&l.linked)
  ||lanes.find(l=>l.store?.type==='storage'&&l.free)
  ||lanes.find(l=>l.free&&!l.store&&c.plan('storage',l.x,l.z,l.dir,false,-2).ok);
}
export function timberLesson(c){
 const o=c.lumberOrder();
 const lesson=(title,action,help,target='lumberyard',build=null)=>({title,action,help,target,build});
 if(!o)return lesson('TIMBER indisponível','Este mapa não tem a empresa.','Use Pular objetivo para seguir neste mapa.',null);
 if(o.completed)return lesson('Primeira entrega concluída','A TIMBER recebeu seu lote.','Pagamento e reputação registrados.');
 if(o.locked){
  const r=c.regionAt(o.index),price=c.regionPrice(r.id),gap=Math.max(0,price-c.getCash());
  if(gap)return lesson('Faltam R$ '+gap+' para '+r.name,'Mantenha as vendas de ferro pela Expedição.',
   'A região custa R$ '+price+'. Reponha carvão nas duas máquinas. Se o saldo parar, confira a esteira e as vendas automáticas da Expedição. Reserve dois ferros e seis madeiras para a entrega.','shiplarge');
  return lesson('Libere a região '+r.name,'Toque em Ver região e depois em Desbloquear.',
   'A TIMBER fica nessa região. Depois de liberar o terreno, volte aqui para aceitar a oferta antes que o prazo acabe.');
 }
 if(!o.product)return lesson('Aguarde a próxima oferta','Confira a contagem abaixo e volte quando aparecer um pedido.','Uma venda comum não conta como encomenda. Aproveite para juntar madeira e ferro.');
 const k=o.product,name=c.I[k][0],left=o.quantity-o.delivered;
 if(!o.accepted)return lesson('Aceite a encomenda','Confira o pedido de '+o.quantity+' × '+name+' e toque em Aceitar encomenda.',
  'O relógio vale só para aceitar. Depois você pode entregar aos poucos, sem prazo. Espere a confirmação antes de enviar os itens.');
 const lane=deliveryLane(c,o),spot=lane&&{x:lane.x,z:lane.z,radius:1.05};
 const stock=lane?.store?.stock?.[k]||0;
 const moving=lane?.belts.some(b=>b?.item===k);
 const missing=Math.max(0,left-stock-c.inv[k]);
 const route='Use Localizar para ver as entradas. A saída da máquina ou do depósito deve apontar para uma das três setas amarelas.';
 if(moving||(lane?.linked&&lane.store?.export&&lane.store.dir===lane.dir&&stock))
  return lesson('Recebidos '+o.delivered+' de '+o.quantity,'Acompanhe a entrada de '+name+' na TIMBER.',
   'Faltam '+left+'. Se a contagem parar, confira a saída automática, o sentido das esteiras e o estoque. Para repor, fabrique '+name+' em Construir → Produtos e use Transferência manual → Guardar quantidade no depósito. Só o último item libera o pagamento.');
 if(missing&&!stock&&!['plank','crate'].includes(k))return lesson('Produza '+missing+' × '+name,'Consulte '+name+' no Guia industrial para ver a máquina e os materiais.',
  'Este produto não pode ser feito à mão. Compre a máquina indicada na empresa que a vende, no Modo operacional, e recolha a produção.',null);
 if(missing&&!stock){
  const crates=k==='crate',planks=crates?Math.max(0,4*missing-c.inv.plank):missing;
  const wood=Math.ceil(planks/2);
  if(wood>c.inv.wood)return lesson('Colete mais '+(wood-c.inv.wood)+' madeiras','Use Localizar e toque na jazida de madeira.',
   'Uma madeira rende duas tábuas.'+(crates?' Cada caixa usa quatro tábuas.':'')+' Você pode enviar lotes menores se preferir.','wood');
  if(planks)return lesson('Fabrique tábuas','Em Construir → Produtos, toque em Tábua mais '+wood+(wood===1?' vez.':' vezes.'),
   'Cada toque transforma uma madeira em duas tábuas.'+(crates?' Guarde as tábuas para fabricar as caixas.':' Confira a quantidade no estoque antes de sair.'),'lumberyard','plank');
  return lesson('Monte as caixas','Em Produtos, toque em Caixa mais '+missing+(missing===1?' vez.':' vezes.'),'Cada caixa consome quatro tábuas. A TIMBER precisa de caixas prontas para este lote.','lumberyard','crate');
 }
 if(!lane)return lesson('Ligue a produção à TIMBER',route,'Escolha Esteira em Construir → Logística e arraste até a entrada. Para enviar itens do inventário, use um Depósito com Saída automática e Transferência manual → Guardar quantidade.','lumberyard','belt');
 if(!lane.store){
  if(c.inv.wood<4&&!c.kit.storage)return lesson('Colete madeira para o depósito','Reúna quatro madeiras para construir um Depósito.',route,'wood');
  return lesson('Posicione o depósito','Localize o círculo. Em Construir → Logística, escolha Depósito.',
   'Coloque o depósito no centro do círculo, com dois espaços livres até a entrada. Gire a saída para a TIMBER e confirme. O depósito coloca os produtos do inventário na esteira.',spot,'storage');
 }
 if(lane.store.dir!==lane.dir)return lesson('Gire o depósito','Com Interagir, toque uma vez no depósito e use Girar.','A saída precisa apontar para a entrada da TIMBER.',spot);
 if(!lane.linked){
  if(c.inv.wood<2||c.inv.plate<2)return lesson('Separe material para as esteiras','Reserve dois ferros e duas madeiras.',
   'Use Coletar nas árvores ou na fornalha. Se todo o ferro estiver sendo vendido, abasteça outra fornalha manualmente.',c.inv.wood<2?'wood':'furnace');
  return lesson('Conecte o depósito','Escolha Esteira e arraste do depósito até a entrada alinhada.',
   'Preencha os dois espaços. Confira se as setas apontam para a TIMBER e toque em Construir.',spot,'belt');
 }
 if(!lane.store.export)return lesson('Ative a saída automática','Use Interagir e toque duas vezes no depósito.',
  'Em Saída automática, toque em DESATIVADA para mudar para ATIVADA. Assim a esteira pode retirar os produtos.',spot);
 return lesson('Envie '+left+' × '+name,'Chegue perto do depósito no Modo operacional, abra Transferência manual e escolha '+name+'.',
  'Digite '+left+' e toque em Guardar quantidade. Se não couber tudo, repita quando abrir espaço. Deixe Receber em Todos os materiais. Confira o contador na TIMBER.',{...spot,visit:true});
}
