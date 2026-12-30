// Parâmetros econômicos do FABRIK 3D. Só números: as fórmulas e a classificação dos
// produtos ficam em fabrik-regiao-043.js, e as receitas, nos seus catálogos.
// Um tick dura 0,4 s (150 por minuto).

// Preço-base dos itens. Componentes da Oficina e o DR-01 não aparecem aqui: o preço
// deles é o custo dos insumos vezes pricing.componentMargin.
export const itemPrices = Object.freeze({
  gasoline: 6, wood: 2, stone: 2, coal: 3, charcoal: 4, copper: 4, iron: 3, plate: 7, cuplate: 11,
  brick: 6, gear: 22, wire: 7, plank: 3, crate: 14, gravel: 3, sheet: 13, limestone: 2, crushed: 7,
  pig: 29, steel: 46, bar: 36, steelwire: 29, bolt: 12, slag: 2, cusheet: 15, steelsheet: 36,
  housing: 28, motor: 125, dri: 28, oil: 8, rubber: 45, plastic: 45, limepowder: 2, quicklime: 7,
  sand: 5, glass: 20, beam: 85, nail: 5, staple: 6, rivet: 8, nut: 12, washer: 6, spring: 20,
  steelpipe: 85, copperpipe: 21, terminal: 5, bearing: 90, coil: 35, pallet: 60,
  reinforcedcrate: 62, structure: 250, woodbeam: 7, plywood: 16, woodpanel: 27, woodspool: 35,
  industrialcrate: 52, shaft: 85, piston: 85, industrialvalve: 190, chassis: 950,
  dieselengine: 1800, truckcab: 1200, scrap: 6,
});

// Preço-base das máquinas. As versões elétricas usam o da convencional mais
// pricing.electricSurcharge; só a fornalha elétrica tem preço próprio.
export const machinePrices = Object.freeze({
  mine: 45, forest: 45, belt: 10, furnace: 15, assembler: 95, workshop: 4800, storage: 10,
  warehouse: 300, silo: 500, smartwarehouse: 1400, split: 35, merge: 35, saw: 45, tunnel: 20, crusher: 50,
  inserter: 30, longinserter: 55, blast: 240, steelworks: 260, rolling: 180, drawing: 150,
  forming: 150, generator: 350, pole: 35, electricfurnace: 260, battery: 300, solar: 400,
  steelpole: 420, substation: 1100, advgenerator: 1700, advbattery: 1500, pump: 220,
  well: 300, pipe: 12, underpipe: 24, tank: 100, industrialtank: 600, electrolyzer: 650, hydrogenfurnace: 850, vent: 65,
  oilrig: 1800, refinery: 4500, reactor: 1200, droneStation: 2800,
  fabricator: 300, laboratory: 900, maintenance1: 1200, maintenance2: 3600, maintenance3: 5000,
});

export const pricing = Object.freeze({
  electricSurcharge: 140,
  electricBaseFallback: 100, // convencional sem preço cadastrado
  componentMargin: 1.25, // preço-base de componentes sobre o custo dos insumos
  inputCostMargin: 1.25, // compra nunca abaixo do custo dos insumos vezes este fator
  // Multiplicador de compra sobre o preço-base.
  markup: Object.freeze({ raw: 2.5, gear: 2, standard: 4, advanced: 6, machine: 6, electricMachine: 10 })
});

// ATENÇÃO: floor, ceiling e retailMax também validam o save. Estreitar esses limites
// faz saves existentes serem recusados; exige migração.
export const marketRules = Object.freeze({
  floor: 0.25, // multiplicador mínimo e máximo sobre o preço-base
  ceiling: 1.6,
  targetFloor: 0.8, // menor valor para o qual o preço se recupera
  oscillation: 0.15,
  oscillationTicks: 4500,
  constructionGrowth: 0.35, // alta gradual dos materiais de construção
  constructionGrowthTicks: 9000,
  recoveryMinutes: Object.freeze({ raw: 2.5, processed: 4, standard: 6.5, complex: 10 }),
  recoveryResidual: 0.05, // desvio que resta após recoveryMinutes
  saleImpact: 0.2,
  // Pressão de compra: retailUnits unidades levam do zero ao máximo.
  retailMax: 2,
  retailUnits: Object.freeze({ raw: 300, item: 100, bulkMachine: 100, machine: 20 }),
  retailResidual: 0.01, // pressão que resta após retailDecayTicks
  retailDecayTicks: 900,
  // Vendas sustentáveis por minuto.
  defaultCapacity: 100,
  capacities: Object.freeze({
    wood: 180, stone: 200, coal: 180, charcoal: 120, copper: 150, iron: 180, limestone: 160,
    plate: 150, cuplate: 130, brick: 180, gravel: 200, sheet: 150, plank: 180, crate: 100, gear: 100,
    wire: 180, crushed: 150, pig: 100, steel: 130, bar: 150, steelwire: 180, bolt: 220, slag: 80,
    cusheet: 130, steelsheet: 150, housing: 70, motor: 20, dri: 100, limepowder: 150, quicklime: 120,
    beam: 100, nail: 240, staple: 220, rivet: 220, nut: 200, washer: 240, spring: 110, steelpipe: 100,
    copperpipe: 100, terminal: 180, bearing: 70, coil: 80, pallet: 100, reinforcedcrate: 90,
    structure: 55, woodbeam: 150, plywood: 120, woodpanel: 100, woodspool: 90, industrialcrate: 70,
    shaft: 90, piston: 80, gearbox: 40, industrialvalve: 60, chassis: 20, tire: 60, dieselengine: 20,
    motoFrame: 30, compactEngine: 25, wheel: 60, suspension: 55, fuelTank: 40, compactBattery: 50,
    wiringKit: 45, truckcab: 20, scrap: 60,
  })
});

// Quanto cada máquina guarda na entrada, por item. fuel: combustível que não é insumo da receita.
// Aumentar é seguro para os saves; reduzir só impede novas cargas até o estoque baixar.
export const inputRules = Object.freeze({ item: 20, fuel: 100 });

// Encomendas das empresas: preço-base × quantidade × rewardMultiplier.
// Produtos: entram na oferta os que o jogador tem tecnologia para fabricar, na ordem do
// catálogo. São basePool, mais poolPerTier por nível de reputação ou um por encomenda concluída.
// Lote: minLot a minLot + lotStep × (lotSteps - 1), sorteado. Cada nível de reputação soma
// lotPerTier, até o que as máquinas instaladas para o produto fazem em capacityTicks.
// O maior lote possível não pode passar de 180, limite que valida o save.
export const contractRules = Object.freeze({
  rewardMultiplier: 1.8, basePool: 2, poolPerTier: 1.5,
  minLot: 20, lotStep: 5, lotSteps: 17, lotPerTier: 20, capacityTicks: 4500,
});

// Variedade de produtos. units: unidades vendidas de um produto fabricado para ele pagar, uma só
// vez, reward × units × preço base. contracts: o que libera os contratos; uma linha conta quando
// vende lineUnits unidades por esteira. regular: até lá (contratos concluídos ou produtos
// vendidos) só há ofertas comuns, uma empresa por vez.
export const varietyRules = Object.freeze({
  // reward: na unidade units vendida por esteira. contracts: produtos com lineUnits vendidos por esteira.
  units: 10, reward: 1, lineUnits: 10,
  contracts: Object.freeze({ linesNeeded: 4 }),
  // Regra até a 0.3.141: quem já a cumpria continua com os contratos abertos.
  before: Object.freeze({ products: 5, linesNeeded: 2 }),
  regular: Object.freeze({ completed: 5, products: 10 }),
});

// Prêmios de variedade, pagos uma única vez. Conta cada produto com varietyRules.units unidades
// vendidas. products: null exige todos os do catálogo. id fica no save: não renomear.
export const varietyPrizes = Object.freeze([
  { id: 'twenty', products: 20, reward: 10000 },
  { id: 'all', products: null, reward: 250000 },
].map(Object.freeze));

// Bancada: segundos por lote feito à mão. A máquina equivalente leva 1,6 s. queue: lotes, no máximo.
export const handRules = Object.freeze({
  tickSeconds: 0.4, queue: 200,
  seconds: Object.freeze({ plank: 5, wire: 5, gear: 12, crate: 12 }),
});

// Conquistas: unidades vendidas por esteira em cada fase (bronze, prata, ouro). special: metas dos
// produtos caros e, em variety, produtos diferentes que já vendem por esteira.
export const achievementRules = Object.freeze({
  goals: Object.freeze([50, 250, 1000]),
  special: Object.freeze({ controlModule: Object.freeze([10, 50, 200]), dieselengine: Object.freeze([5, 25, 100]), variety: Object.freeze([5, 15, 30]) }),
});

// Em alta. products: produtos diferentes vendidos para liberar. bonus: acréscimo na venda dos dois
// produtos do dia, sobre o preço de mercado do momento.
export const trendRules = Object.freeze({ products: 3, bonus: 0.5 });

// Personalização das ofertas. Entre o que o jogador já fabrica (ou tem máquina para fabricar),
// a chance de cada produto é proporcional a 1 + productionWeight × parte já fabricada +
// capacityWeight × parte da capacidade instalada; as partes vão de 0 a 1, em relação ao maior
// do grupo. exploreChance: probabilidade de a oferta comum pedir algo que ele ainda não
// fabrica, para outros caminhos continuarem abertos.
export const offerRules = Object.freeze({ productionWeight: 2, capacityWeight: 2, exploreChance: 0.4 });

// Histórico de encomendas. limit: registros convencionais (comuns, urgentes e recorrentes)
// guardados por empresa; além dele saem os mais antigos. Especiais e narrativos não contam no
// limite e nunca saem. page: registros por página na interface.
export const contractHistoryRules = Object.freeze({ limit: 500, page: 10 });

// Condições de pagamento por tipo de contrato.
// partial: true paga a parte da recompensa correspondente a cada entrega; false exige o lote
// integral e paga tudo no último item. completionBonus: acréscimo pago só na conclusão, em
// fração da recompensa (0 desliga). Valores iniciais, a calibrar.
// As condições são gravadas em cada oferta: mudar aqui só afeta contratos novos.
// Urgentes e recorrentes só pedem produtos que o jogador já fabricou.
// chance: probabilidade de a oferta ser deste tipo, quando ele é possível; o resto é comum.
// minReputation: reputação mínima na empresa. rewardBonus: acréscimo sobre a recompensa comum.
// ticks e craftFactor: prazo do urgente ou duração do ciclo do recorrente = ticks fixos +
// quantidade × tempo de fabricação da unidade em uma máquina × craftFactor.
// cancelReputation: reputação perdida ao cancelar. lateReputation: perdida quando o prazo do
// urgente acaba; não há multa. Os dois devem ser iguais no urgente, para cancelar na última
// hora não sair mais barato que atrasar.
export const contractTypes = Object.freeze({
  common: Object.freeze({ partial: true, completionBonus: 0.1, cancelReputation: 1 }),
  urgent: Object.freeze({ partial: true, completionBonus: 0.1, rewardBonus: 0.3,
    chance: 0.25, minReputation: 0, ticks: 1200, craftFactor: 3,
    cancelReputation: 2, lateReputation: 2 }),
  // Cada ciclo é uma entrega completa; o seguinte só abre quando o período acaba.
  recurring: Object.freeze({ partial: true, completionBonus: 0.1, rewardBonus: 0,
    chance: 0.35, minReputation: 75, ticks: 1500, craftFactor: 3, cancelReputation: 1 }),
  // chance: probabilidade de a oferta ser uma predefinida (special-contracts-001.js, fora as da
  // história), quando há alguma com os requisitos atendidos. As predefinidas usam as condições de
  // common, para não se distinguirem; partial e completionBonus valem só para as do capítulo antigo.
  special: Object.freeze({ partial: false, completionBonus: 0, chance: 0.2, cancelReputation: 1 }),
});

// Encomendas da história (story, em special-contracts-001.js). minCompleted: contratos concluídos,
// em qualquer empresa, antes da primeira: o jogador já sabe quanto costuma receber. minCompanies:
// empresas em regiões liberadas, para a história não abrir sempre pela primeira que ele alcança.
// gapTicks: intervalo mínimo entre duas ofertas, de qualquer empresa (um dia de fábrica, 12 minutos).
// chance: probabilidade de a empresa sorteada usar a próxima oferta para ela. producedWeight: peso,
// no sorteio, da empresa que pede algo que o jogador já fabrica (a que só pede o que ele poderia
// fabricar vale 1).
// retryTicks: espera até a recusada, vencida ou cancelada voltar ao sorteio (dois dias, 24 minutos).
export const storyRules = Object.freeze({
  minCompleted: 3, minCompanies: 2, gapTicks: 1800, chance: 0.5, producedWeight: 4, retryTicks: 3600,
});

// Destino do que chega por esteira às empresas com entradas físicas (TIMBER, VÉRTICE, INFIN,
// NEXUS e ATLAS) ou, no caso da FERRUM, à Expedição da região Ferro: fração das unidades pedidas por
// algum contrato que vai para os contratos; o resto é vendido pelo mercado. O excedente dos contratos é sempre vendido. Os nomes ficam no save.
export const deliveryPriorities = Object.freeze({ contracts: 1, balanced: 0.5, market: 0 });

// Venda nas empresas. reputationShare: cada unidade rende esta fração da menor reputação por
// unidade que uma encomenda do mesmo produto pode pagar. beltReputation: parte disso que vale
// para o que chega por esteira (1 = igual à venda manual, 0 = nenhuma).
export const companySaleRules = Object.freeze({ reputationShare: 0.25, beltReputation: 1 });

// Níveis de reputação de cada empresa, em ordem crescente de rep (0 a 100). Valores
// iniciais, a calibrar. A recompensa e o prazo entram na oferta quando ela é criada:
// ofertas e encomendas já salvas não mudam. O primeiro nível precisa ter rep 0 e nenhum
// benefício. O nível também aumenta o lote das encomendas (20 por nível, até 180, limite
// que valida o save): não passe de cinco níveis.
export const reputationLevels = Object.freeze([
  // discount: desconto nas compras; contractBonus: acréscimo na recompensa das novas
  // encomendas; offerTime: acréscimo no prazo para aceitá-las.
  { name: 'Desconhecido', rep: 0, discount: 0, contractBonus: 0, offerTime: 0 },
  { name: 'Fornecedor iniciante', rep: 25, discount: 0.03, contractBonus: 0.03, offerTime: 0.1 },
  { name: 'Fornecedor confiável', rep: 50, discount: 0.06, contractBonus: 0.06, offerTime: 0.2 },
  { name: 'Fornecedor preferencial', rep: 75, discount: 0.09, contractBonus: 0.09, offerTime: 0.3 },
  { name: 'Parceiro estratégico', rep: 100, discount: 0.12, contractBonus: 0.12, offerTime: 0.4 },
].map(Object.freeze));

// Equipamentos exclusivos: reputação mínima na empresa que os vende. O que não está aqui é
// vendido sem reputação. Só entram versões avançadas, nunca o único meio de uma produção
// que a empresa exija para ganhar reputação.
export const exclusiveEquipment = Object.freeze({
  electricforest: 25, electricsaw: 25, // TIMBER
  electricblast: 50, electricsteelworks: 50, hydrogenfurnace: 75, // FERRUM.INC
  droneStation: 50, // VÉRTICE
  solar: 50, advgenerator: 25, advbattery: 50, // INFIN ENERGY
  electrolyzer: 50, // NEXUS
  smartwarehouse: 50, // ATLAS
});

// Fabricadora de equipamentos. As receitas são os custos das estruturas, já cadastrados no
// núcleo: aqui só se define o que ela pode fazer. null: básico, liberado desde a compra da
// máquina. Os demais trazem o projeto técnico (projectRules) que os libera. O projeto de uma
// versão elétrica libera também a conversão da máquina convencional correspondente.
// Não incluir a própria fabricadora nem equipamento exclusivo sem projeto.
// ATENÇÃO: retirar um equipamento faz saves com o kit dele numa máquina, esteira ou
// depósito serem recusados.
export const fabricatorRules = Object.freeze({
  secondsPerComponent: 2, // tempo do kit: soma dos componentes × este valor
  equipment: Object.freeze({
    furnace: null, mine: null, forest: null, saw: null, crusher: null, assembler: null,
    rolling: null, drawing: null, forming: null,
    split: null, merge: null, inserter: null, longinserter: null, generator: null,
    electricfurnace: 'electrification', electricmine: 'electrification', electricforest: 'electrification',
    electricsaw: 'electrification', electriccrusher: 'electrification', electricassembler: 'electrification',
    electricrolling: 'electrification', electricdrawing: 'electrification', electricforming: 'electrification',
    blast: 'metallurgy', steelworks: 'metallurgy', electricblast: 'metallurgy', electricsteelworks: 'metallurgy',
    pump: 'fluids', tank: 'fluids', vent: 'fluids', oilrig: 'fluids', refinery: 'fluids', reactor: 'fluids',
    solar: 'renewable', battery: 'renewable', advbattery: 'renewable',
    advgenerator: 'electrification', steelpole: 'electrification', substation: 'electrification',
    warehouse: 'industrialStorage', silo: 'bulkStorage', industrialtank: 'bulkStorage', smartwarehouse: 'smartStorage',
    electrolyzer: 'hydrogenReduction', hydrogenfurnace: 'hydrogenReduction',
    maintenance1: 'maintenance', maintenance2: 'maintenanceAdvanced', maintenance3: 'maintenanceIndustrial',
  }),
});

// Laboratório industrial. Guarda componentes e pesquisa projetos técnicos, um por vez.
// ATENÇÃO: reduzir capacity faz saves com laboratórios mais cheios serem recusados. As demais
// mudanças são seguras: o que já estiver guardado pode ser retirado.
export const laboratoryRules = Object.freeze({
  capacity: 400, // total de componentes
  perItem: 40, // limite por componente, para um só não ocupar tudo
  secondsPerComplexity: 120, // duração da pesquisa: complexidade × este valor
  accepts: Object.freeze([
    'gear', 'wire', 'coil', 'terminal', 'motor', 'bearing', 'shaft', 'piston', 'gearbox',
    'industrialvalve', 'housing', 'steelsheet', 'glass', 'plastic', 'rubber', 'compactBattery',
    'circuitBoard', 'controlModule', 'cameraModule',
  ]),
});

// Projetos técnicos. Todos podem ser pesquisados; os que têm offer também são vendidos na
// empresa indicada, com o desconto da reputação. Valores iniciais, a calibrar.
// cost: componentes de laboratoryRules.accepts, cada um até perItem. Devem poder ser produzidos
// com equipamentos à venda sem reputação. requires: projetos anteriores, sem ciclos.
// Mudar custo ou complexidade não invalida pesquisas em andamento.
export const projectRules = Object.freeze({
  electrification: {
    complexity: 1, requires: [],
    cost: { motor: 4, wire: 20, coil: 6, terminal: 8 },
    offer: { company: 'infin', price: 4000, reputation: 0 },
  },
  metallurgy: {
    complexity: 2, requires: ['electrification'],
    cost: { motor: 6, gear: 20, bearing: 6, shaft: 4, steelsheet: 12 },
    offer: { company: 'ferrum', price: 12000, reputation: 50 },
  },
  fluids: {
    complexity: 2, requires: [],
    cost: { industrialvalve: 4, piston: 4, motor: 4, housing: 8, steelsheet: 10 },
    offer: { company: 'nexus', price: 12000, reputation: 25 },
  },
  renewable: {
    complexity: 3, requires: ['electrification'],
    cost: { glass: 24, wire: 40, coil: 12, motor: 6, terminal: 16 },
    offer: { company: 'infin', price: 15000, reputation: 50 },
  },
  // Armazenamento: a ATLAS vende os projetos e, com eles, as estruturas (storageProjects).
  industrialStorage: {
    complexity: 1, requires: [],
    cost: { steelsheet: 8, gear: 8, housing: 4 },
    offer: { company: 'atlas', price: 2500, reputation: 0 },
  },
  bulkStorage: {
    complexity: 2, requires: ['industrialStorage'],
    cost: { steelsheet: 16, housing: 6, piston: 4, industrialvalve: 3 },
    offer: { company: 'atlas', price: 8000, reputation: 25 },
  },
  smartStorage: {
    complexity: 3, requires: ['electrification', 'industrialStorage'],
    cost: { controlModule: 3, circuitBoard: 6, cameraModule: 2, motor: 6, gearbox: 2 },
    offer: { company: 'atlas', price: 18000, reputation: 50 },
  },
  hydrogenReduction: { // só por pesquisa
    complexity: 4, requires: ['metallurgy', 'fluids'],
    cost: { industrialvalve: 6, controlModule: 4, motor: 8, coil: 12, bearing: 8, gearbox: 4 },
  },
  // Estações de manutenção: só por pesquisa.
  maintenance: {
    complexity: 2, requires: ['electrification'],
    cost: { motor: 4, gear: 20, coil: 6, terminal: 10, bearing: 4 },
  },
  maintenanceAdvanced: {
    complexity: 3, requires: ['maintenance'],
    cost: { circuitBoard: 6, controlModule: 2, motor: 6, bearing: 8, gear: 24 },
  },
  maintenanceIndustrial: {
    complexity: 4, requires: ['maintenanceAdvanced'],
    cost: { controlModule: 6, gearbox: 4, industrialvalve: 4, motor: 10, bearing: 10 },
  },
});

// As estruturas destes projetos só são vendidas depois do desbloqueio.
export const storageProjects = Object.freeze(['industrialStorage', 'bulkStorage', 'smartStorage']);

// Primeiro pedido da TIMBER. O save guarda só o total entregue: mudar estes valores
// altera pedidos já aceitos, e reduzir quantity pode invalidar saves.
export const introOrder = Object.freeze({ quantity: 10, reward: 60, reputation: 3 });

// Regeneração das jazidas de madeira, inclusive esgotadas, até a reserva original. A cada
// ticksPerGrowth ticks, cada célula da jazida sem estrutura em cima rende woodPerTree.
// Os demais recursos não se regeneram. stages: frações da reserva em que as árvores
// passam de toco a broto, jovem, média e adulta (só visual).
export const forestRegrowth = Object.freeze({
  ticksPerGrowth: 25, woodPerTree: 1, stages: Object.freeze([0.01, 0.25, 0.5, 0.75]),
});

// Sucata industrial: renda complementar e finita, os pontos não se renovam. O sorteio
// vale para partidas novas e para saves ainda sem sucata; depois, o save guarda os pontos.
// Mudar quantidades aqui não altera partidas que já têm os seus.
export const scrapRules = Object.freeze({
  pointsPerRuin: 4, // em volta de cada ruína
  pointsPerRegion: 2, // espalhados em cada região
  minUnits: 3, maxUnits: 7, // unidades por ponto
  reach: 3, // distância máxima da coleta, em células
});

// Base + distância × distanceStep, vezes growth por região já comprada.
export const regionPricing = Object.freeze({ base: 1500, distanceStep: 500, growth: 1.5, rounding: 100 });
