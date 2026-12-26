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
].map(Object.freeze));
