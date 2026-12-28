// Encomendas especiais predefinidas, sorteadas junto das comuns (contractTypes.special.chance,
// em economy-001.js). O jogador as vê como qualquer outra oferta.
// id: identificador permanente, gravado no save. Não reutilizar nem renomear.
// company, product e quantity: produto do catálogo de encomendas da empresa; lote de 20 a 180,
//   múltiplo de 5.
// description: texto da oferta.
// rewardBonus: acréscimo sobre a recompensa comum do mesmo lote (0.25 = 25% a mais).
// requires, tudo opcional: reputation e completed (encomendas concluídas), na empresa;
//   projects, projetos técnicos desbloqueados; produced, totais já fabricados, por produto.
//   Além disso, o jogador precisa ter a tecnologia para fabricar o produto.
//   contracts: encomendas predefinidas que precisam estar concluídas antes, de qualquer empresa.
// story: true faz parte da sequência narrativa. Recusada, vencida ou cancelada, volta ao sorteio só
//   depois de storyRules.retryTicks (economy-001.js). Nada na interface a distingue das outras.
// repeat: true volta a aparecer depois de concluída.
// partial e completionBonus: opcionais, no lugar das condições de contractTypes.special.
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
 // Sequência narrativa: uma de cada vez, sempre opcional. Os textos intrigam, sem contar a história.
 {id:'timber-alojamentos',company:'timber',product:'plank',quantity:60,rewardBonus:.25,story:true,
  description:'Tábuas para alojamentos em um endereço que não consta no mapa.'},
 {id:'vertice-comando',company:'vertice',product:'coil',quantity:40,rewardBonus:.25,story:true,requires:{contracts:['timber-alojamentos']},
  description:'Bobinas para um painel de comando. O desenho não prevê botão de parada.'},
 {id:'nexus-repeticao',company:'nexus',product:'plastic',quantity:60,rewardBonus:.25,story:true,requires:{contracts:['vertice-comando']},
  description:'"A mesma quantidade de sempre", diz o pedido. Não há registro dos anteriores.'},
 {id:'infin-ligacao',company:'infin',product:'wire',quantity:80,rewardBonus:.25,story:true,requires:{contracts:['nexus-repeticao']},
  description:'Fio para uma ligação que, no papel, foi encerrada há anos.'},
 {id:'atlas-passagem',company:'atlas',product:'brick',quantity:100,rewardBonus:.25,story:true,requires:{contracts:['infin-ligacao']},
  description:'Tijolos para fechar uma passagem. Pedem que ninguém entre antes da obra.'},
].map(Object.freeze));
