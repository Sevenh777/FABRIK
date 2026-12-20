// FABRIK 2D 0.44.11 • 27-interface-complementar. IDs are ordered like the saved step counter.
const resource=k=>c=>c.inv[k]||0;
const fuel=m=>m.electricOn||m.heat>0||['coal','charcoal','wood'].some(k=>m.buf?.[k]>0);
const furnace=m=>m?.type==='furnace'||m?.type==='electricfurnace';
const miner=(m,c)=>(m?.type==='mine'||m?.type==='electricmine')&&c.deposits[m.depositId]?.k==='iron';
const has=(kind,check=()=>true)=>c=>+c.grid.some((m,i)=>kind(m,c)&&c.unlocked(i)&&check(m));
const iron=c=>c.tutorialStatus().platesProduced;
const smelting=check=>c=>+(iron(c)>0||has(furnace,check)(c));
export const trainingTasks=[
 ['Explore o mapa','Arraste o terreno com um dedo ou com o mouse. No controle, mova o analógico esquerdo.',(_,pan)=>+pan],
 ['Ajuste o zoom','Aproxime ou afaste dois dedos, use a roda do mouse ou os gatilhos LT e RT no mapa.',(_,pan,zoom)=>+zoom],
 ['Colete madeira','Use Localizar e toque nas árvores da jazida destacada. Guarde a madeira para as esteiras.',resource('wood'),10,'wood','wood'],
 ['Colete pedras','Toque nas pedras destacadas até reunir as 5 unidades da primeira fornalha.',resource('stone'),5,'stone','stone'],
 ['Colete minério de ferro','Use Localizar e toque na jazida até reunir 10 minérios. É o material que vai entrar na fornalha.',resource('iron'),10,'iron','iron'],
 ['Colete carvão','Reúna 10 unidades de carvão mineral. Reserve parte para a mineradora.',resource('coal'),10,'coal','coal'],
 ['Construa a fornalha','Em Construir, escolha Fornalha. Posicione perto do ferro, deixando espaço para a mineradora e as esteiras. Confira a saída e confirme.',has(furnace),1,'iron','furnace'],
 ['Insira o minério','Inspecione a fornalha e abra a engrenagem lateral, ou toque duas vezes na máquina. Escolha Ferro em Receita e use +10 em Min. ferro.',smelting(m=>m.buf?.iron>0),1,'furnace','plate'],
 ['Abasteça a fornalha','Na fornalha, use +1 em Carvão mineral três vezes. Cada carvão rende quatro ciclos. Se a linha estiver oculta, colete mais carvão.',smelting(fuel),1,'furnace','coal'],
 ['Produza seu primeiro ferro','A fornalha trabalha sozinha. Se parar, confira a receita Ferro, o minério e o combustível.',iron,1,'furnace','plate'],
 ['Recolha cinco ferros','Selecione Coletar e toque na fornalha. Também vale usar Recolher na inspeção. Continue produzindo para ter ferro para a engrenagem e as esteiras.',resource('plate'),5,'furnace','plate'],
 // Keep this step at the legacy index. An old manual sale still satisfies it.
 ['Separe ferro para a mineradora','Produza e recolha 6 ferros. Use 2 na engrenagem e guarde 4 para a mineradora. Você vai vender pela Expedição depois de conectar a produção.',c=>c.tutorialStatus().sales.manual.plate?6:resource('plate')(c),6,'furnace','plate'],
 ['Obtenha uma engrenagem','Reúna 6 ferros no inventário. Em Construir → Produtos, fabrique 1 engrenagem com 2 ferros e reserve os outros 4.',resource('gear'),1,'furnace','gear'],
 ['Prepare a mineradora','Reúna mais 4 pedras. Confira se ainda tem 4 ferros e 1 engrenagem.',resource('stone'),4,'stone','mine'],
 ['Construa a mineradora de ferro','Em Construir, escolha Mineradora. Cubra a jazida de ferro com a base 2 × 2. Gire a saída para a fornalha e confirme. Custa 4 pedras, 4 ferros e 1 engrenagem.',has(miner),1,'iron','mine'],
 ['Abasteça a mineradora','Inspecione a mineradora e adicione carvão com +1 ou +10. Se faltar combustível, use Localizar para coletar mais.',has(miner,m=>fuel(m)||m.out?.iron>0),1,'coal','mine'],
 ['Conecte a produção','Cada esteira custa 1 madeira e 1 ferro. Se faltar ferro, coloque mais minério na fornalha manualmente antes de ligar as máquinas. Em Construir → Logística, escolha Esteira. Segure na mineradora e arraste até a fornalha ou marque os dois pontos. Auto desvia de obstáculos. Confira as setas e confirme.',c=>+c.tutorialStatus().ironDelivered,1,'mine','belt'],
 ['Produza ferro automaticamente','Mantenha as duas máquinas abastecidas e a receita Ferro selecionada. Recolha a produção se a saída estiver cheia. Aguarde a fundição do minério entregue por esteira.',c=>+c.tutorialStatus().ironProduced,1,'furnace','plate'],
 ['Venda automaticamente','Ligue a saída da fornalha à lateral da Expedição com esteiras. Confira se as vendas automáticas estão ativas e aguarde o pagamento do ferro.',c=>c.tutorialStatus().sales.auto.plate||0,1,'shiplarge','belt'],
 ['Primeira encomenda da Madeireira','Desbloqueie a região Florestal, aceite uma oferta e entregue o lote completo pelas esteiras.',c=>Number(c.lumberOrder()?.completed>0),1,'lumberyard']
];
export function trainingTarget(core,key){
 if(!key)return null;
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
