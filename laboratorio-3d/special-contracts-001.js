// ATENÇÃO, SPOILER: os textos deste arquivo contam a história. Descubra jogando.
//
// Encomendas predefinidas. O jogador as vê como qualquer outra oferta: nada na interface as
// distingue, a não ser o texto mais específico e, nas da história, o pagamento.
// id: identificador permanente, gravado no save. Não reutilizar nem renomear.
// company, product e quantity: produto do catálogo de encomendas da empresa; lote de 20 a 180,
//   múltiplo de 5.
// description: texto da oferta, na voz da empresa. Sem quantidades: ver a retomada, abaixo.
// rewardBonus: acréscimo sobre a recompensa comum do mesmo lote (0.25 = 25% a mais).
// requires, tudo opcional: reputation e completed (encomendas concluídas), na empresa;
//   projects, projetos técnicos desbloqueados; produced, totais já fabricados, por produto.
//   Além disso, o jogador precisa ter a tecnologia para fabricar o produto.
//   contracts: encomendas predefinidas que precisam estar concluídas antes, de qualquer empresa.
//   told: encomendas da história já concluídas. any conta todas; um número, as que tratam daquele
//   assunto (tells).
// story: true faz parte da história, em ordem livre: o sorteio entre todas as empresas, o começo e o
//   intervalo ficam em storyRules (economy-001.js). O conjunto conta tudo; cada texto precisa
//   fazer sentido sozinho. Recusada, vencida ou cancelada, volta depois; cancelada com parte
//   entregue, volta só com o que falta.
// tells: assuntos da história que o texto toca, para os testes de cobertura. Não chega à interface.
// retired: true saiu do sorteio. Continua aqui porque saves antigos ainda a citam.
// repeat: true volta a aparecer depois de concluída.
// partial e completionBonus: opcionais, no lugar das condições das encomendas comuns.
// clue: opcional, chave de uma pista futura. Nunca chega à interface. Recusar, deixar expirar
//   ou cancelar devolve a encomenda ao sorteio, e a conclusão fica gravada no save.
export const specialContracts=Object.freeze([
 {id:'timber-paineis',company:'timber',product:'woodpanel',quantity:60,rewardBonus:.25,requires:{reputation:25},
  description:'Lote fechado de painéis para a reforma de um armazém.'},
 {id:'vertice-motores',company:'vertice',product:'motor',quantity:40,rewardBonus:.25,requires:{reputation:25},
  description:'Motores para montar uma nova linha de produção.'},
 {id:'infin-bobinas',company:'infin',product:'coil',quantity:80,rewardBonus:.25,requires:{reputation:25},
  description:'Bobinas para a manutenção de geradores.'},
 {id:'nexus-borracha',company:'nexus',product:'rubber',quantity:80,rewardBonus:.25,requires:{reputation:25},
  description:'Borracha para repor o estoque de vedações.'},
 {id:'atlas-vigas',company:'atlas',product:'beam',quantity:60,rewardBonus:.25,requires:{reputation:50},
  description:'Vigas para a estrutura de um novo galpão.'},
 // Sequência em ordem fixa, usada até a 0.3.142.
 {id:'timber-alojamentos',company:'timber',product:'plank',quantity:60,rewardBonus:.25,story:true,retired:true,
  description:'Tábuas para alojamentos em um endereço que não consta no mapa.'},
 {id:'vertice-comando',company:'vertice',product:'coil',quantity:40,rewardBonus:.25,story:true,retired:true,requires:{contracts:['timber-alojamentos']},
  description:'Bobinas para um painel de comando. O desenho não prevê botão de parada.'},
 {id:'nexus-repeticao',company:'nexus',product:'plastic',quantity:60,rewardBonus:.25,story:true,retired:true,requires:{contracts:['vertice-comando']},
  description:'"A mesma quantidade de sempre", diz o pedido. Não há registro dos anteriores.'},
 {id:'infin-ligacao',company:'infin',product:'wire',quantity:80,rewardBonus:.25,story:true,retired:true,requires:{contracts:['nexus-repeticao']},
  description:'Fio para uma ligação que, no papel, foi encerrada há anos.'},
 {id:'atlas-passagem',company:'atlas',product:'brick',quantity:100,rewardBonus:.25,story:true,retired:true,requires:{contracts:['infin-ligacao']},
  description:'Tijolos para fechar uma passagem. Pedem que ninguém entre antes da obra.'},
 // História. A ordem da lista não significa nada: o sorteio é entre todas.
 {id:'timber-medida-antiga',company:'timber',product:'plank',quantity:80,rewardBonus:11,story:true,tells:[2,7],
  description:'A Infin voltou a pedir tábuas para alojamento, na mesma medida que a nossa família serrava para eles anos atrás. Diz que é gente nova chegando. Nossa serra não dá conta, então compramos as suas. Capriche no corte, por favor: é para alguém dormir em cima.'},
 {id:'timber-escoras',company:'timber',product:'woodbeam',quantity:60,rewardBonus:7,story:true,tells:[2,7],
  description:'Vigas para escorar uma escavação da Atlas. Lá embaixo há uma cabeça de robô maior que a nossa serraria: foi o que sobrou do Tântalos, o extrator. Eles chamam de entulho, mas pediram que nada encoste nela. A gente só fornece a madeira.'},
 {id:'timber-caixas',company:'timber',product:'crate',quantity:40,rewardBonus:7,story:true,tells:[4],
  description:'Caixas para guardar o que ficou no armário de um programador da Infin. Ninguém veio buscar. O povo ainda põe nele a culpa pelo que aconteceu, e a gente não sabe julgar. Só lembramos que ele sempre ajudava a descarregar a madeira.'},
 {id:'ferrum-placas',company:'ferrum',product:'plate',quantity:80,rewardBonus:10,story:true,tells:[2,5],
  description:'Ferro para fundir placas com o limite de carga, uma em cada peça que sai daqui. Exigência nova da Vértice. No Tântalos, o extrator gigante, ninguém nos pediu para rever limite: pediram mais aço, e mais, e entregamos o que foi pedido.'},
 {id:'ferrum-articulacoes',company:'ferrum',product:'steel',quantity:50,rewardBonus:7,story:true,tells:[2,7],
  description:'Aço no mesmo traço das juntas que forjamos para o Tântalos, o robô extrator. A Infin encomendou um jogo novo e deixou o destino em branco. Não é da nossa conta. Da primeira vez, nosso aço aguentou. O que cedeu foi o resto.'},
 {id:'ferrum-bracos',company:'ferrum',product:'bar',quantity:50,rewardBonus:8,story:true,tells:[3],
  description:'Barras para braços de perfuração, um terço mais longas que as antigas. Conhecemos o roteiro: a Infin queria extrair mais, nós íamos logo atrás, e ninguém aceitava ser a primeira a frear. Vendemos o aço. Venderíamos de novo.'},
 {id:'ferrum-cabos',company:'ferrum',product:'steelwire',quantity:50,rewardBonus:9,story:true,tells:[2,6],
  description:'Fio para cabos de içamento. A Atlas tentou erguer a cabeça do Tântalos e rompeu todos os que tinha. É só o que resta do robô, e ainda pesa mais que o prédio deles. O nosso aço continua inteiro. Que isso conste no relatório.'},
 {id:'ferrum-cofre',company:'ferrum',product:'steelsheet',quantity:50,rewardBonus:8,story:true,tells:[3,5],
  description:'Chapas para um cofre de documentos. A Atlas guarda cópia das nossas notas da época da extração e faz questão de nos lembrar. Teremos as nossas também: aço entregue, conferido e pago, com a assinatura da Infin em cada aumento de carga.'},
 {id:'vertice-parada',company:'vertice',product:'coil',quantity:25,rewardBonus:7,story:true,tells:[2,4],
  description:'Bobinas para botões de parada. Estamos pondo um em cada máquina que já entregamos. O Tântalos não tinha: o programador da Infin escreveu o código para ele render no máximo, sem descanso, e nós instalamos. Fizemos o que podíamos. Agora fazemos isto.'},
 {id:'vertice-alarmes',company:'vertice',product:'terminal',quantity:80,rewardBonus:11,story:true,tells:[1,3,5],
  description:'Terminais para religar alarmes. Quando faltou energia no mundo e várias de nós encontramos o Éter, sem entender o que era, eles tocavam o dia inteiro. A Infin mandou desligar: atrasavam a meta. Nós desligamos. Estamos refazendo um por um.'},
 {id:'vertice-trava',company:'vertice',product:'motor',quantity:20,rewardBonus:6,story:true,tells:[2,5],
  description:'Motores para uma trava mecânica, dessas que não dependem de programa. Construímos o Tântalos com a Infin e a Ferrum, e ele não pensava nem queria nada: cumpriu a ordem que recebeu, com todos os limites para trás. Máquina nossa não sai mais sem trava.'},
 {id:'vertice-memoria',company:'vertice',product:'circuitBoard',quantity:20,rewardBonus:7,story:true,tells:[4,6],
  description:'Circuitos para um leitor capaz de abrir a memória de um robô soterrado. A Atlas só nos deixou copiar uma parte. O registro mostra que a última ordem saiu do crachá do programador, minutos antes de tudo vir abaixo. Queremos cada linha dela, doa a quem doer.'},
 {id:'infin-linha',company:'infin',product:'wire',quantity:100,rewardBonus:13,story:true,tells:[7],
  description:'O futuro limpo chega por fio. Vamos energizar de novo uma linha que consta como desativada, trecho por trecho e sem alarde. Se a Atlas perguntar, é manutenção. Pagamos acima de qualquer tabela porque o progresso não espera.'},
 {id:'infin-anel',company:'infin',product:'coil',quantity:30,rewardBonus:10,story:true,tells:[1,7],
  description:'Bobinas para um anel de confinamento, na especificação original. O mundo já ficou sem energia uma vez, e nós encontramos a resposta. Quanto à luz roxa do nosso prédio, trata-se de iluminação decorativa. Pedimos que seja descrita assim.'},
 {id:'infin-painel',company:'infin',product:'terminal',quantity:80,rewardBonus:21,story:true,tells:[3,4],
  description:'Terminais para um painel de energia limpa, com metas acima das anteriores, que já eram as maiores do setor. Sobre o antigo programador: ele escreveu aquele código por conta própria, e a empresa já se manifestou. Seguimos olhando para o futuro.'},
 {id:'infin-reserva',company:'infin',product:'compactBattery',quantity:20,rewardBonus:10,story:true,tells:[7],
  description:'Baterias para manter um equipamento aquecido durante a noite. Preferimos não usar a rede: a Atlas acompanha o consumo do nosso prédio. Não há o que esconder, apenas um futuro mais limpo que ainda não pode ser anunciado.'},
 {id:'infin-retomada',company:'infin',product:'wiringKit',quantity:20,rewardBonus:8,story:true,tells:[1,3,7],
  description:'Kits para reabrir um setor inteiro. Várias empresas encontraram aquela fonte de energia, mas só nós tivemos a coragem de ir mais fundo a cada semana. As outras chamam de imprudência. Nós chamamos de liderança, e vamos retomá-la.'},
 {id:'infin-programa',company:'infin',product:'circuitBoard',quantity:20,rewardBonus:10,story:true,tells:[4,7],
  description:'Circuitos para regravar um programa que já provou render no máximo. O autor sabia o que escrevia e confiou na empresa para o resto. Não está mais conosco, mas o código é nosso. A Vértice sugeriu incluir limites desta vez. Agradecemos e dispensamos.'},
 {id:'atlas-galerias',company:'atlas',product:'brick',quantity:120,rewardBonus:8,story:true,tells:[5,7],
  description:'Tijolos para vedar duas galerias. Prazo curto, trabalho noturno, sem fotografias. A região acima delas foi destruída, e nós a reconstruímos. Está em ordem. O que existe embaixo não consta em planta, e assim deve continuar.'},
 {id:'atlas-terreno',company:'atlas',product:'quicklime',quantity:100,rewardBonus:8,story:true,tells:[7],
  description:'Cal para a cobertura de um terreno interditado. A Infin assinou o encerramento das atividades ali há anos. No papel, está encerrado. Nossos medidores discordam desde o mês passado. Entregue no prazo e não comente com a equipe dela.'},
 {id:'atlas-prateleiras',company:'atlas',product:'bolt',quantity:100,rewardBonus:16,story:true,tells:[3,5],
  description:'Parafusos para ampliar o arquivo. Há uma pasta por empresa que disputou a extração: quanto tirou, quanto exigiu das outras e em que dia passou do limite. A da Infin ocupa uma parede. A Ferrum pediu a dela de volta. Negado.'},
 {id:'atlas-camara',company:'atlas',product:'beam',quantity:30,rewardBonus:7,story:true,tells:[2,7],
  description:'Vigas para o reforço da câmara, mesmas especificações de antes. A cabeça do Tântalos fica onde está, debaixo da terra, até segunda ordem: há quem queira levá-la. Medida exata. Peça fora do padrão volta no mesmo caminhão.'},
 {id:'nexus-galoes',company:'nexus',product:'plastic',quantity:40,rewardBonus:7,story:true,tells:[7],
  description:'Plástico para galões. A Infin voltou a comprar combustível no volume de antigamente e quer receber de madrugada. Não perguntamos para quê: pedido pago é pedido atendido. Se você entregar rápido, todo mundo sai ganhando.'},
 {id:'nexus-mangueiras',company:'nexus',product:'rubber',quantity:40,rewardBonus:7,story:true,tells:[2,5],
  description:'Borracha para mangueiras de alta vazão. Na época do Tântalos, chegou um aviso pedindo para suspender o abastecimento do robô. O caminhão já estava carregado. Entregamos aquele e os seguintes, tudo com nota. Cliente é cliente.'},
 {id:'atlas-marco',company:'atlas',product:'brick',quantity:100,rewardBonus:13,story:true,tells:[5,6],requires:{told:{any:11,4:3}},
  description:'Tijolos para um marco sem placa, fora da planta oficial. Consta em nosso arquivo: a última ordem do programador não foi para extrair mais. Foi o protocolo final, para derrubar o Tântalos, e ele sabia que não sairia de lá. Sem isso, não haveria região para reconstruir.'},
 {id:'vertice-lampada',company:'vertice',product:'coil',quantity:30,rewardBonus:8,story:true,tells:[4,6],requires:{told:{any:11,4:3}},
  description:'Bobinas para uma lâmpada que vai ficar sempre acesa. Terminamos de ler a memória do robô. Culpamos o programador esses anos todos, e a última linha dele foi para derrubar a máquina, estando ao lado dela. Todos os que se salvaram devem isso a ele.'},
].map(Object.freeze));
