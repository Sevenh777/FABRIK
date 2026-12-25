// Cada exercício usa a simulação do Modo Teste. Nenhum item é dado à Campanha.
const make=(type,text,check,action='inspect')=>({type,text,check,action});
const built=(type,text)=>make(type,text,null,'build');
const chapter=(name,goal,steps,tip,keys,practice=[])=>({name,goal,steps,tip,keys:keys.split(' ').filter(Boolean),practice});
export const lessons=[
 chapter('Leia a tela e explore','Sua primeira entrega vai para a TIMBER. Antes, aprenda a se orientar.',[
 'Arraste o chão para mover a visão. Afaste dois dedos para aproximar ou use a roda do mouse. Gire com dois dedos, com o botão direito do mouse ou com Q e E. No controle, use os analógicos e os gatilhos.',
 'No topo ficam o dinheiro, a hora e a energia fornecida em relação à demanda. 0 / 0 é normal antes de instalar máquinas elétricas.',
 'Toque no objetivo para abrir a explicação. Localizar leva a câmera ao ponto de interesse. A engrenagem no topo abre as opções. Fábrica traz a câmera de volta.'
 ],'O livro abre o Guia industrial. Use a engrenagem e escolha Escola industrial para rever qualquer aula.',''),
 chapter('Coleta e inventário','Aprenda a diferença entre uma jazida, seu estoque e o estoque de uma máquina.',[
 'Escolha Coletar e toque em uma jazida, ou mantenha pressionado para continuar coletando. Pinheiros de madeira podem ser colhidos e crescem de novo com o tempo; os minérios não voltam. Árvores de enfeite não dão recursos.',
 'Abra Inventário na lateral. Confira a quantidade que você carrega. Um minério de ferro ainda precisa ser fundido para virar Ferro.',
 'Toque em uma máquina com Coletar para retirar a produção. Com Interagir, toque duas vezes para abrir o painel e enviar materiais do inventário.'
 ],'Os botões +1 e +10 transferem até essa quantidade. Se faltar uma linha no painel, confira a receita e o inventário.','wood stone iron coal plate'),
 chapter('Construir e corrigir','Coloque uma máquina e aprenda a reposicioná-la.',[
 'Em Construir, Estruturas abre a ferramenta de colocação. Produtos faz componentes simples à mão, um lote por toque. Máquinas são compradas nas empresas; o cartão informa quem vende. Esteiras, depósitos, postes e tubulações também podem ser feitos com materiais.',
 'Toque numa área livre para ver a prévia. Gire a seta de saída, confira o espaço e confirme em ✓. Vermelho indica um impedimento. Cancelar abandona a prévia.',
 'A ferramenta continua ativa. Para encerrar, escolha Interagir. Um toque na estrutura abre as ações laterais. Use Mover para corrigir a posição ou Girar para mudar a saída.'
 ],'A engrenagem lateral abre a máquina. A lixeira remove a estrutura. Confira a seleção antes de confirmar.','furnace storage',[
 built('storage','Posicione um depósito e confirme em ✓.'),
 make('storage','Escolha Interagir e toque duas vezes no depósito.',(m,ctx)=>ctx.open===m)]),
 chapter('Seleção e projetos','Trabalhe com várias estruturas sem refazer a fábrica.',[
 'Escolha Selecionar. Arraste sobre uma área ou toque em cada estrutura. Toque outra vez para retirá-la do grupo.',
 'Mover troca o grupo de lugar. Copiar cria uma prévia de uma nova construção. Na Campanha, exige os equipamentos comprados e os materiais das estruturas simples. Confirme apenas em terreno livre.',
 'Para esteiras, o botão + separa linhas do mesmo projeto. Use ↶ para desfazer a linha e segure ✓ para consultar o custo. O toque curto confirma o projeto.'
 ],'Pratique a seleção em dois depósitos antes de mover uma linha que está produzindo.','storage belt',[
 built('storage','Construa um depósito.'),
 make('storage','Coloque outro depósito ao lado.',(m,ctx)=>ctx.count>=2,'build'),
 make('storage','Use Selecionar e marque os dois depósitos.',(m,ctx)=>ctx.selected?.filter(j=>ctx.core.grid[j]?.type==='storage'&&!ctx.original.has(ctx.core.grid[j])).length>=2,'select')]),
 chapter('Do minério ao ferro','Faça a primeira fundição sem precisar de eletricidade.',[
 'Venda minérios na FERRUM.INC e compre uma fornalha, no Modo operacional. Construa perto do ferro, deixando a jazida livre e duas casas para a esteira.',
 'Use Interagir e toque duas vezes na fornalha. Em Receita, escolha Ferro. Toque em +10 ao lado de Min. ferro. Em Carvão mineral, toque três vezes em +1.',
 'A fornalha inicia sozinha. Feche o painel, aguarde e recolha com Coletar. Reserve seis ferros. Dois viram uma engrenagem em Construir → Produtos. Venda o excedente para comprar a mineradora.'
 ],'Cada carvão mineral alimenta quatro ciclos. Saída cheia pede coleta ou uma esteira.','iron coal plate gear furnace',[
 built('furnace','Construa a fornalha em terreno livre.'),
 make('furnace','Abra a fornalha, escolha Ferro e envie minério e carvão. Aguarde sair Ferro.',m=>m.out?.plate>0)]),
 chapter('Mineração e esteiras','Automatize o transporte sem carregar minério à mão.',[
 'Cubra uma jazida de ferro com a base 2 × 2 da mineradora. Aponte a saída para a fornalha e abasteça a mineradora com carvão.',
 'Escolha Esteira. Toque na origem e no destino ou segure e arraste. Na Campanha, Guiar marca 1 na saída e 2 na entrada. Veja as setas e confirme em ✓.',
 'Confira se o minério chega e se a fornalha produz Ferro. Uma esteira transporta itens em um único sentido. O custo por trecho é uma madeira e um ferro.'
 ],'Se o minério parar, confira a direção, o carvão nas duas máquinas, a receita e o espaço na saída.','mine belt furnace',[
 make('mine','Coloque a mineradora na jazida de ferro.',(m,ctx)=>ctx.core.deposits[m.depositId]?.k==='iron','iron'),
 built('furnace','Coloque a fornalha à frente da saída, com duas casas livres.'),
 built('belt','Abasteça a mineradora e ligue sua saída à fornalha com esteiras.'),make('furnace','Aguarde a chegada de minério pela esteira.',m=>m.tutorialBeltIron)]),
 chapter('Dividir, unir e cruzar','Organize linhas que precisam se encontrar ou se separar.',[
 'Use o Divisor para distribuir uma linha entre duas saídas. Use o Combinador para juntar duas entradas. Deixe espaço para a segunda faixa e ajuste a orientação.',
 'Abra a configuração para definir filtros. Um filtro aceita apenas o produto escolhido. Confira o destino antes de misturar itens na mesma esteira.',
 'Para cruzar um obstáculo, escolha Subterrânea. Toque em duas casas livres alinhadas, separadas por 2 a 6 células. Confirme e conecte as pontas respeitando as setas.'
 ],'Verifique os terminais com Interagir. Se o fluxo estiver invertido, inverta o par.','split merge tunnel',[
 built('split','Posicione o divisor e identifique as duas saídas.'),built('merge','Posicione o combinador com duas entradas.'),built('tunnel','Marque dois terminais alinhados e confirme.')]),
 chapter('Depósitos, braços e filtros','Guarde excedentes e alimente uma linha a partir do inventário.',[
 'Abra um Depósito e confira Receber. Chegue perto dele no Modo operacional e, em Transferência manual, escolha o item, digite a quantidade e toque em Guardar quantidade. Retirar faz o caminho inverso.',
 'Aponte a saída para a esteira e ative Saída automática. Ligue o braço à rede elétrica e posicione-o entre a origem e o destino. Confira alcance, seta e filtro.',
 'O Armazém Industrial guarda volumes maiores. O Inteligente ocupa 4 × 4, exige eletricidade e permite escolher o produto de cada saída.'
 ],'Um depósito pode estar cheio mesmo quando seu inventário está vazio. Confira onde o material ficou.','storage inserter longinserter warehouse smartwarehouse',[
 built('storage','Coloque um depósito com a saída livre.'),make('storage','Abra o depósito e ative Saída automática.',m=>m.export),built('inserter','Coloque um braço com a seta voltada ao destino.')]),
 chapter('Eletricidade e apagões','Monte uma rede que continue funcionando à noite.',[
 'Coloque um gerador e abasteça com carvão. Painéis solares ajudam durante o dia. A bateria guarda energia excedente para quando a geração cair.',
 'Coloque um poste perto da fonte. A área de cobertura é 7 × 7. Entre postes, some os passos horizontais e verticais. O limite é seis.',
 'Posicione uma máquina elétrica na cobertura. No painel Rede, compare oferta e procura. Para adaptar uma máquina existente, procure Converter e confira o custo antes de confirmar. A conversão exige o projeto técnico correspondente, pesquisado no Laboratório Industrial ou comprado em uma empresa.'
 ],'Se a produção parar à noite, confira o carvão e a carga. Geração suficiente em outra rede não alimenta um poste isolado.','generator pole solar battery electricfurnace',[
 built('generator','Instale um gerador em terreno livre.'),make('generator','Interagir → abra o gerador e coloque carvão mineral com +10.',m=>m.buf?.coal>0||m.heat>0),
 built('pole','Ponha um poste ao lado do gerador.'),
 built('battery','Coloque uma bateria no alcance do mesmo poste.'),
 make('battery','Confira a ligação e abasteça o gerador até a bateria carregar.',m=>m.charge>0)]),
 chapter('Madeira e montagem','Descubra como transformar recursos em componentes.',[
 'Posicione a Extratora sobre uma jazida de madeira. Para fazer tábuas, abasteça a Serraria com madeira e carvão. Uma madeira rende duas tábuas.',
 'Escolha Caixa na Montadora e alimente com quatro tábuas por caixa. Para lotes pequenos, procure Tábua e Caixa em Construir → Produtos.',
 'Abra o livro e busque o produto final. Toque nos ingredientes para rastrear a cadeia. Se o cartão indicar uma máquina obrigatória, compre-a na empresa indicada e monte essa etapa no mapa.'
 ],'Cada máquina precisa da receita correta. Confira o produto selecionado antes de ligar as esteiras.','forest saw plank assembler crate',[
 built('saw','Coloque uma serraria.'),make('saw','Use a receita Tábua, adicione madeira e carvão e aguarde.',m=>m.out?.plank>0),make('assembler','Construa a montadora e escolha Caixa em Receita.',m=>m.recipe==='crate')]),
 chapter('Aço, fios e peças','Leia uma cadeia industrial da matéria-prima ao componente.',[
 'No Britador, moa minério de ferro. Para ferro-gusa, o Alto-forno usa dois minérios moídos, calcário e carvão. A Aciaria converte o gusa em aço.',
 'A Laminadora transforma metais em barras e chapas. A Trefiladora produz fios. A Conformadora faz peças como parafusos, molas e tubos.',
 'Para o vidro, faça areia de pedra no Britador e use a Fornalha. Confira no livro as entradas antes de escolher cada receita.'
 ],'Separe combustível de matéria-prima. Confira a orientação das entradas laterais e use Espelhar quando disponível.','crusher blast steelworks rolling drawing forming glass',[
 make('crusher','Instale um britador e selecione a receita de minério moído.',m=>m.recipe==='crushed'),built('blast','Instale o alto-forno com espaço para os insumos.'),built('steelworks','Reserve uma saída do alto-forno para a aciaria.')]),
 chapter('Água, petróleo e gás','Monte redes de fluidos sem misturar produtos.',[
 'Aponte a Bomba de água para um Reservatório. Ligue a saída à tubulação e forneça energia. Tubos carregam líquidos e gases. Esteiras levam itens sólidos.',
 'A Extratora de petróleo vai sobre uma jazida de petróleo. Ligue o óleo à Refinaria. Separe diesel, nafta e resíduo em redes próprias. A nafta alimenta o Reator para produzir plástico ou borracha.',
 'O Eletrolisador recebe água. Encaminhe hidrogênio ao forno de redução e oxigênio a um destino próprio ou à válvula de descarte. O forno também recebe minério moído.'
 ],'Uma saída sem destino pode parar a máquina inteira. Confira os volumes, as portas, a energia e possíveis misturas antes de drenar.','pump pipe tank underpipe oilrig refinery reactor electrolyzer hydrogenfurnace vent',[
 built('generator','Instale um gerador.'),make('generator','Abra o gerador e use +10 em Carvão mineral.',m=>m.buf?.coal>0||m.heat>0),built('pole','Posicione o poste ao lado do gerador.'),built('pump','Coloque a bomba no alcance do poste e observe a seta.'),built('tank','Ponha um reservatório à frente com espaço para tubos.'),built('pipe','Ligue as duas estruturas com tubulação.'),make('tank','Forneça energia à bomba e espere a água chegar.',m=>m.fluids?.water>0)]),
 chapter('Venda e expansão','Ganhe o dinheiro da primeira região.',[
 'Ligue a saída de Ferro da fornalha a uma entrada lateral da Expedição. No painel dela, confira Vendas automáticas. Cada produto recebido gera uma venda.',
 'Em Mercado industrial, compare preço e vendas. Em Regiões, veja o preço atual da região Florestal. Continue produzindo até juntar o valor.',
 'Reserve ferro e madeira para a próxima linha. Selecione a região e confirme Desbloquear. A Campanha não tem loja universal.'
 ],'Selecione a Expedição com Interagir. Se o saldo não subir, confira se há produtos chegando e se as vendas estão ativas.','plate belt'),
 chapter('Seu primeiro contrato','Entregue o lote certo e receba da TIMBER.',[
 'Abra a TIMBER e aceite a oferta antes do fim do relógio. Depois de aceitar, você pode entregar aos poucos. Confira produto e quantidade antes de fabricar.',
 'Ligue a saída da Serraria ou Montadora a uma das três entradas marcadas. Se produziu no inventário, use o Depósito com Saída automática e Transferência manual, de perto.',
 'Confira o contador. Conforme a encomenda, cada entrega já paga sua parte ou o valor sai com o lote completo. A reputação chega no fim. No Modo operacional, junto à empresa, também dá para entregar do inventário. A TIMBER também compra produtos do catálogo, mas uma venda avulsa não completa uma encomenda.'
 ],'Se a oferta vencer, espere a próxima e confira o novo produto. Para caixas, reserve quatro tábuas por unidade.','plank crate saw storage belt'),
 chapter('Empresas e reputação','Planeje os próximos contratos.',[
 'Explore as regiões e identifique as empresas físicas. A TIMBER trabalha com madeira. A Ferrum.inc é a referência de mineração e metalurgia: compra minérios e metais e vende as máquinas do setor.',
 'Na VÉRTICE, consulte os pedidos de automação e eletrônica. Na INFIN ENERGY, procure os de energia. A NEXUS encomenda plástico e borracha sintética. Confira o desbloqueio e o produto antes de construir. No Modo operacional, junto à empresa, venda itens do inventário e compre equipamentos do setor dela. Esteiras, automação e a Fabricadora de Equipamentos, que transforma componentes em kits de máquinas, e o Laboratório Industrial ficam na VÉRTICE, energia na INFIN, fluidos na NEXUS, armazéns na ATLAS, corte de madeira na TIMBER e gasolina no Posto Aurora.',
 'Em cada painel, localize as entradas. VÉRTICE, INFIN e NEXUS recebem os contratos ativos e compram o restante do catálogo delas pelo preço de mercado. No painel, escolha se as esteiras atendem encomendas, venda ou os dois. Você pode manter vários contratos por empresa: o de cima recebe primeiro. Cancelar ou atrasar um urgente custa um pouco de reputação. Encomendas urgentes pagam mais e têm prazo. As recorrentes pedem o mesmo lote a cada período: mantenha uma linha só para elas. Acompanhe o progresso e a reputação de cada empresa: vendas e encomendas aumentam a reputação, que dá descontos, libera equipamentos exclusivos e projetos técnicos e melhora as novas encomendas. Sem reputação, pesquise o projeto no Laboratório Industrial e faça os kits na Fabricadora.'
 ],'Use as entradas indicadas pela empresa. A fachada inteira não recebe itens.','motor coil battery'),
 chapter('Operação, veículos e drone','Explore o mundo em primeira pessoa e opere seus veículos.',[
 'Na engrenagem do topo, escolha Modo operacional. Mova-se com o analógico ou WASD, arraste para olhar e use Interagir perto das estruturas.',
 'Na Oficina Mecânica, entregue componentes nas entradas traseiras, forneça energia e escolha Montar. Localize a moto em Veículos. Aproxime-se e toque em Montar. O tanque leva 8 L e usa gasolina do inventário.',
 'Monte o DR-01 na Oficina, recolha-o e instale-o na estação energizada. Abra Operação aérea. Um analógico controla o deslocamento e o outro ajusta a altura e o giro. Volte à estação para pousar.'
 ],'No Modo Teste você pode experimentar a moto. Na Campanha, confira a disponibilidade de gasolina antes de planejar viagens.','workshop motoFrame dr01 droneStation',[
 built('workshop','Instale a oficina deixando as entradas traseiras livres.'),built('droneStation','Posicione a estação de drones perto de um poste.')]),
 chapter('Salvar e experimentar','Proteja o progresso e teste novas ideias.',[
 'Abra a engrenagem e escolha Salvar partida. Exportar save cria uma cópia para guardar fora do navegador.',
 'Antes de usar Importar save, exporte a partida atual. Importar substitui a partida ativa. Nova partida reinicia o progresso.',
 'O Modo Teste trabalha numa cópia com construção gratuita. Saia dele para restaurar a Campanha. Em Qualidade gráfica, ajuste o desempenho. Em Controle, consulte os comandos.'
 ],'As aulas práticas usam essa cópia. O que você construir nela será descartado ao voltar à Campanha.','')
];

export function nextPractice(lesson,core,original,ui={}){
 const groups=new Map(),types=new Set(lesson.practice.map(t=>t.type));
 for(const m of core.grid){
  if(!m||original.has(m)||!types.has(m.type))continue;
  if(!groups.has(m.type))groups.set(m.type,[]);
  groups.get(m.type).push(m);
 }
 return lesson.practice.findIndex((t,i)=>{
  if(i<(ui.done||0))return false;
  const machines=groups.get(t.type)||[];
  return !machines.some(m=>!t.check||t.check(m,{...ui,core,original,count:machines.length}));
 });
}
