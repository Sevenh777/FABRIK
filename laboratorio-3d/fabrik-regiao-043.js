import {createEterStory} from './eter-story-001.js?v=001';
import {createEtherSafe} from './ether-safe-001.js?v=002';
import {AURORA_ID,AURORA_NAME} from './aurora-site-001.js?v=001';
import {companyCatalogs,handmade} from './company-catalogs-001.js?v=009';
import {contractNote} from './contract-notes-001.js?v=001';
import {FERRUM_ID,FERRUM_NAME,selectFerrumFit,selectFerrumSign} from './ferrum-site-001.js?v=002';
import {ATLAS_ID,ATLAS_NAME} from './atlas-site-001.js?v=001';
import {NEXUS_ID,NEXUS_NAME} from './nexus-site-001.js?v=001';
import {INFIN_ID} from './infin-site-001.js?v=001';
import {VERTICE_ID} from './vertice-site-001.js?v=001';
import {DOCK,createDock,installDockDrone,removeDockDrone,restoreDock} from './drone-dock-state-001.js?v=002';
import {timberAcceptsSide} from './timber-intakes-001.js?v=001';
import {createFleet,restoreAssembly} from './vehicle-state-001.js?v=056';
import {WORKSHOP_SIZE,workshopCells,componentRecipes,dr01,workshopMaterials,workshopInputs,workshopOutput} from './workshop-data-003.js?v=056';
import {handRules} from './economy-001.js?v=026';
import {storyRules,storageProjects,itemPrices,machinePrices,pricing,marketRules,contractRules,offerRules,contractHistoryRules,contractTypes,deliveryPriorities,companySaleRules,reputationLevels,exclusiveEquipment,fabricatorRules,laboratoryRules,introOrder,regionPricing,forestRegrowth,scrapRules,varietyRules,inputRules} from './economy-001.js?v=026';
import {createProjects,equipmentReleased,technicalProjects,newResearch,advanceResearch} from './technical-projects-001.js?v=020';
import {specialContracts} from './special-contracts-001.js?v=003';
import {powerRules,powerNodes,powerUse} from './power-rules-001.js?v=002';
import {createPowerGrid,isPowerNode,isGenerator,newPowerNode,validPowerNode} from './power-grid-001.js?v=006';
import {createMachineWear} from './machine-wear-001.js?v=004';
import {createMaintenance,serviceNeed} from './maintenance-001.js?v=007';
import {maintenanceRules,serviceKits,fullKits,kitFor,stationRules,isStationType,maintenanceCategory,maintenanceCategories} from './maintenance-rules-001.js?v=003';
import {depots,isDepotType,isTankType,storageRules,itemVolume,bulkProducts} from './storage-rules-001.js?v=002';
import {isDepot,isTank,isPassive,contents,depotUsed,depotRoom,heldProduct,storable,reserveOf,releasable,portCell,portAt,portCount,portState,createFlow,passiveAccepts,passiveReleases,passiveOutputs,rotate,alertLevel,validLimits,createAlertSettings,setRule,setKeep,setPassivePort,validDepot,depotSettings} from './storage-001.js?v=002';
import {createUpkeep} from './upkeep-001.js?v=001';
import {createBench} from './hand-bench-001.js?v=002';
import {createVariety} from './variety-001.js?v=008';
import {createTrends} from './trends-001.js?v=006';
import {createEvolution} from './storage-evolution-001.js?v=002';

const I = {
  gasoline: ['Gasolina (1 L)', '#c6432d', itemPrices.gasoline],
  wood: ['Madeira', '#a67a48', itemPrices.wood],
  stone: ['Pedra', '#b2b4ac', itemPrices.stone],
  coal: ['Carvão mineral', '#242a30', itemPrices.coal],
  charcoal: ['Carvão vegetal', '#626269', itemPrices.charcoal],
  copper: ['Min. cobre', '#bd7950', itemPrices.copper],
  iron: ['Min. ferro', '#83a8c0', itemPrices.iron],
  plate: ['Ferro', '#d0e0e4', itemPrices.plate],
  cuplate: ['Cobre', '#dc9a68', itemPrices.cuplate],
  brick: ['Tijolo', '#b96e54', itemPrices.brick],
  gear: ['Engrenagem', '#c4c9cc', itemPrices.gear],
  wire: ['Fio', '#e9ad60', itemPrices.wire],
  plank: ['Tábua', '#c49a62', itemPrices.plank],
  crate: ['Caixa', '#b38b53', itemPrices.crate],
  gravel: ['Brita', '#96998e', itemPrices.gravel],
  sheet: ['Chapa', '#aabfc9', itemPrices.sheet]
};
const N = {
  mine: 'Mineradora',
  forest: 'Extratora',
  belt: 'Esteira',
  furnace: 'Fornalha',
  assembler: 'Montadora',
  workshop: 'Oficina Mecânica',
  storage: 'Depósito',
  silo: 'Silo Industrial',
  warehouse: 'Armazém Industrial',
  smartwarehouse: 'Armazém Inteligente',
  split: 'Divisor',
  merge: 'Combinador',
  saw: 'Serraria',
  tunnel: 'Subterrânea',
  crusher: 'Britador',
  inserter: 'Braço mecânico',
  longinserter: 'Braço mecânico longo'
};
const C = {
  furnace: { stone: 5 },
  belt: { wood: 1, plate: 1 },
  mine: { stone: 4, plate: 4, gear: 1 },
  forest: { stone: 4, plate: 4, gear: 1 },
  assembler: { plate: 5, gear: 2 },
  workshop: { structure: 24, steelsheet: 32, motor: 4, wire: 20, gear: 8 },
  storage: { wood: 4 },
  warehouse: { structure: 1, plank: 10 },
  silo: { structure: 1, steelsheet: 6 },
  smartwarehouse: { structure: 3, steelsheet: 8, motor: 2, circuitBoard: 2, controlModule: 1 },
  split: { plate: 3, gear: 1 },
  merge: { plate: 3, gear: 1 },
  saw: { stone: 3, plate: 3, gear: 1 },
  tunnel: { plate: 2, stone: 2 },
  crusher: { stone: 5, plate: 3, gear: 1 },
  inserter: { plate: 2, gear: 1 },
  longinserter: { plate: 4, gear: 2 }
};
const R = {
  plate: [{ iron: 1 }, 1],
  cuplate: [{ copper: 1 }, 1],
  brick: [{ stone: 2 }, 1],
  gear: [{ plate: 2 }, 1],
  wire: [{ cuplate: 1 }, 2],
  plank: [{ wood: 1 }, 2],
  crate: [{ plank: 4 }, 1],
  charcoal: [{ wood: 1 }, 1],
  gravel: [{ stone: 1 }, 1],
  sheet: [{ plate: 1 }, 1]
};
const recipes = {
    furnace: ['plate', 'cuplate', 'brick', 'charcoal'],
    assembler: ['gear', 'wire', 'crate', 'sheet'],
    saw: ['plank'],
    crusher: ['gravel']
  },
  P = { ...machinePrices },
  fuel = { coal: 4, charcoal: 3, wood: 2 };
Object.assign(I, {
  limestone: ['Calcário', '#ded4ad', itemPrices.limestone],
  crushed: ['Min. ferro britado', '#8598a3', itemPrices.crushed],
  pig: ['Ferro-gusa', '#7d8389', itemPrices.pig],
  steel: ['Aço', '#aebdc8', itemPrices.steel],
  bar: ['Barra de aço', '#b7c6ce', itemPrices.bar],
  steelwire: ['Fio de aço', '#9baab4', itemPrices.steelwire],
  bolt: ['Parafuso', '#c3cbd0', itemPrices.bolt],
  slag: ['Escória', '#8a7864', itemPrices.slag],
  cusheet: ['Chapa de cobre', '#e49a69', itemPrices.cusheet],
  steelsheet: ['Chapa de aço', '#b3c6d0', itemPrices.steelsheet]
});
I.sheet[0] = 'Chapa de ferro';
I.cuplate[0] = 'Cobre refinado';
I.wire[0] = 'Fio de cobre';
Object.assign(N, {
  blast: 'Alto-forno',
  steelworks: 'Aciaria',
  rolling: 'Laminadora',
  drawing: 'Trefiladora',
  forming: 'Conformadora'
});
Object.assign(C, {
  blast: { stone: 20, plate: 12, gear: 4 },
  steelworks: { stone: 15, plate: 15, gear: 5 },
  rolling: { plate: 12, gear: 4 },
  drawing: { plate: 10, gear: 3 },
  forming: { plate: 10, gear: 3 }
});
Object.assign(R, {
  crushed: [{ iron: 1 }, 1],
  pig: [{ crushed: 2, limestone: 1, coal: 1 }, 1],
  steel: [{ pig: 1 }, 1],
  bar: [{ steel: 1 }, 2],
  steelwire: [{ bar: 1 }, 2],
  bolt: [{ steelwire: 1 }, 4],
  cusheet: [{ cuplate: 1 }, 1],
  steelsheet: [{ steel: 1 }, 2]
});
Object.assign(recipes, {
  blast: ['pig'],
  steelworks: ['steel'],
  rolling: ['bar', 'steelsheet', 'cusheet', 'sheet'],
  drawing: ['steelwire', 'wire'],
  forming: ['bolt'],
  crusher: ['gravel', 'crushed'],
  assembler: ['gear', 'crate']
});
Object.assign(I, { housing: ['Carcaça metálica', '#91a6af', itemPrices.housing], motor: ['Motor elétrico', '#d6b879', itemPrices.motor] });
Object.assign(R, { housing: [{ sheet: 2 }, 1], motor: [{ wire: 4, housing: 2, bolt: 4 }, 1] });
recipes.forming.push('housing');
recipes.assembler.push('motor');
const waste = { pig: 1, steel: 1 };
Object.assign(N, {
  generator: 'Gerador a carvão',
  pole: 'Poste elétrico',
  electricfurnace: 'Fornalha elétrica',
  battery: 'Bateria industrial', solar: 'Painel solar',
  steelpole: 'Torre de transmissão', substation: 'Subestação',
  advgenerator: 'Gerador avançado', advbattery: 'Banco de baterias'
});
Object.assign(C, {
  generator: { plate: 12, gear: 4, motor: 1 },
  pole: { plate: 2, wire: 2 },
  electricfurnace: { plate: 8, gear: 3, motor: 1 },
  battery: { steelsheet: 4, wire: 8, motor: 1 }, solar: {cuplate:8,wire:12,steel:4},
  steelpole: { beam: 2, steelsheet: 2, wire: 6 },
  substation: { structure: 2, steelsheet: 6, coil: 8, wire: 16 },
  advgenerator: { steelsheet: 12, gear: 8, motor: 4, piston: 4, shaft: 2 },
  advbattery: { steelsheet: 10, coil: 6, wire: 24, compactBattery: 4 }
});
recipes.electricfurnace = [...recipes.furnace];
const ELECTRIC_UPGRADES = {
  furnace: 'electricfurnace',
  blast: 'electricblast',
  steelworks: 'electricsteelworks',
  rolling: 'electricrolling',
  drawing: 'electricdrawing',
  forming: 'electricforming',
  assembler: 'electricassembler',
  saw: 'electricsaw',
  crusher: 'electriccrusher',
  mine: 'electricmine',
  forest: 'electricforest'
};
const ELECTRIC_BASE = Object.fromEntries(Object.entries(ELECTRIC_UPGRADES).map(([base, electric]) => [electric, base]));
// Velocidade produtiva das máquinas elétricas com equivalente convencional: 1/0,75 = +33,3% (ciclo reduzido em 25%).
const ELECTRIC_SPEED = 4 / 3;
const electricSpeed = (t) => (ELECTRIC_BASE[t] ? ELECTRIC_SPEED : 1);
const ELECTRIC_POWER = {...powerUse}; // kW, com a máquina trabalhando
for (const [base, type] of Object.entries(ELECTRIC_UPGRADES)) {
  if (base === 'furnace') continue;
  N[type] = N[base] + ' elétrica';
  C[type] = { ...C[base], motor: 1, wire: 4 };
  P[type] = (P[base] || pricing.electricBaseFallback) + pricing.electricSurcharge;
  if (recipes[base]) recipes[type] = [...recipes[base]];
}

Object.assign(N, {
  pump: 'Bomba de água',
  well: 'Poço elétrico',
  pipe: 'Tubulação',
  underpipe: 'Tubulação subterrânea',
  tank: 'Reservatório',
  electrolyzer: 'Eletrolisador',
  hydrogenfurnace: 'Forno de redução H₂'
});
Object.assign(C, {
  pump: { plate: 8, motor: 1 },
  well: { plate: 12, motor: 1 },
  pipe: { plate: 1 },
  underpipe: { plate: 2, stone: 1 },
  tank: { plate: 8 },
  electrolyzer: { steel: 4, motor: 2, wire: 8 },
  hydrogenfurnace: { steel: 8, motor: 2, plate: 10 }
});
Object.assign(I, { dri: ['Ferro reduzido', '#a5b7bd', itemPrices.dri] });
R.dri = [{ crushed: 2 }, 1];
recipes.hydrogenfurnace = ['dri'];
N.hsteel = 'Aço de redução direta';
R.hsteel = [{ dri: 1 }, 1];
recipes.electricsteelworks.push('hsteel');
Object.assign(N, { vent: 'Válvula de descarte' });
Object.assign(C, { vent: { plate: 3, gear: 1 } });
// Diversificação industrial 0.22.0
for (const [k, name, color, type, inputs, quantity] of [
  ['limepowder', 'Calcário moído', '#d6cfaa', 'crusher', { limestone: 1 }, 2],
  ['quicklime', 'Cal virgem', '#e8e6d7', 'furnace', { limepowder: 2 }, 1],
  ['sand', 'Areia', '#d8b674', 'crusher', { stone: 1 }, 2],
  ['glass', 'Vidro', '#a8d7db', 'furnace', { sand: 2 }, 1],
  ['beam', 'Viga de aço', '#91a8b8', 'rolling', { bar: 2 }, 1],
  ['nail', 'Prego', '#b8c5cd', 'forming', { steelwire: 1 }, 8],
  ['staple', 'Grampo', '#9eafb9', 'forming', { steelwire: 1 }, 6],
  ['rivet', 'Rebite', '#c5b9a9', 'forming', { bar: 1 }, 6],
  ['nut', 'Porca', '#a8b5c1', 'forming', { bar: 1 }, 4],
  ['washer', 'Arruela', '#d1d6db', 'forming', { steelsheet: 1 }, 8],
  ['spring', 'Mola', '#899fb2', 'forming', { steelwire: 1 }, 2],
  ['steelpipe', 'Tubo de aço', '#849ba7', 'forming', { steelsheet: 2 }, 1],
  ['copperpipe', 'Tubo de cobre', '#d18c60', 'forming', { cusheet: 1 }, 1],
  ['terminal', 'Terminal elétrico', '#edb477', 'forming', { cusheet: 1 }, 4],
  ['bearing', 'Rolamento', '#b3c6d0', 'assembler', { bar: 2 }, 1],
  ['coil', 'Bobina elétrica', '#c68b49', 'assembler', { wire: 4 }, 1],
  ['pallet', 'Palete', '#b58a55', 'assembler', { plank: 4, nail: 8 }, 1],
  ['reinforcedcrate', 'Caixa reforçada', '#a47b49', 'assembler', { crate: 1, nail: 8 }, 1],
  ['structure', 'Estrutura metálica', '#788e9e', 'assembler', { beam: 2, rivet: 8 }, 1],
  ['woodbeam', 'Viga de madeira', '#b68b56', 'saw', { wood: 2 }, 1],
  ['plywood', 'Compensado', '#c6a16e', 'assembler', { plank: 4 }, 1],
  ['woodpanel', 'Painel de madeira', '#b99561', 'assembler', { plank: 4, nail: 2 }, 1],
  ['woodspool', 'Carretel de madeira', '#a98050', 'assembler', { plank: 6, nail: 2 }, 1],
  ['industrialcrate', 'Caixa industrial', '#ad8658', 'assembler', { plywood: 2, nail: 3 }, 1],
  ['shaft', 'Eixo de transmissão', '#a6bac5', 'forming', { bar: 2 }, 1],
  ['piston', 'Pistão', '#c1cbd0', 'assembler', { bar: 1, steelsheet: 1 }, 1],
  ['industrialvalve', 'Válvula industrial', '#879fa9', 'assembler', { steelpipe: 1, steelsheet: 2 }, 1],
  ['chassis', 'Chassi', '#718b99', 'assembler', { structure: 2, beam: 4 }, 1],
  ['dieselengine', 'Motor a diesel', '#788c95', 'assembler', { piston: 4, shaft: 2, steelsheet: 4 }, 1],
  ['truckcab', 'Cabine de caminhão', '#7796a4', 'assembler', { steelsheet: 6, structure: 2 }, 1]
]) {
  I[k] = [name, color, itemPrices[k]];
  R[k] = [inputs, quantity];
  recipes[type].push(k);
  recipes[ELECTRIC_UPGRADES[type]].push(k);
}

// bonus: acréscimo do dia sobre a venda (Em alta); não entra nos multiplicadores do mercado.
function createMarket(basePrice, bonus = () => 1) {
  const multipliers = Object.create(null);
  const pending = [];
  const retail = Object.create(null);
  const { floor: FLOOR, ceiling: CEIL, retailMax, capacities } = marketRules;
  const raw = new Set(['wood', 'stone', 'coal', 'copper', 'iron', 'limestone']);
  const processed = new Set([
    'charcoal',
    'plate',
    'cuplate',
    'brick',
    'gravel',
    'sheet',
    'plank',
    'crushed',
    'pig',
    'steel',
    'bar',
    'steelwire',
    'slag',
    'cusheet',
    'steelsheet',
    'dri',
    'limepowder',
    'quicklime',
    'sand',
    'glass'
  ]);
  const complex = new Set([
    ...Object.keys(componentRecipes),
    'motor',
    'bearing',
    'coil',
    'structure',
    'reinforcedcrate',
    'shaft',
    'piston',
    'gearbox',
    'industrialvalve',
    'chassis',
    'tire',
    'dieselengine',
    'truckcab'
  ]);
  const recoveryMinutes = (k) => {
    const minutes = marketRules.recoveryMinutes;
    return raw.has(k) ? minutes.raw : processed.has(k) ? minutes.processed : complex.has(k) ? minutes.complex : minutes.standard;
  };
  const recoveryRate = (k) => 1 - Math.pow(marketRules.recoveryResidual, 1 / (recoveryMinutes(k) * 150));
  const construction = new Set(['brick', 'gravel', 'sheet', 'beam', 'structure', 'quicklime', 'steelpipe']);
  const phase = (k) => (Array.from(k).reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 360, 0) * Math.PI) / 180;
  const target = (k, clock) =>
    Math.min(
      CEIL,
      Math.max(
        marketRules.targetFloor,
        1 +
          marketRules.oscillation * Math.sin((clock / marketRules.oscillationTicks) * 2 * Math.PI + phase(k)) +
          (construction.has(k) ? Math.min(marketRules.constructionGrowth, (marketRules.constructionGrowth * clock) / marketRules.constructionGrowthTicks) : 0)
      )
    );
  const demand = (k, clock) => (capacities[k] ?? marketRules.defaultCapacity) * target(k, clock);
  const quote = (k, quantity = 1) => {
    if (!Number.isSafeInteger(quantity) || quantity < 0) throw Error('Quantidade de mercado inválida');
    const unit = basePrice(k);
    if (!Number.isFinite(unit) || unit < 0) throw Error('Preço-base inválido');
    const multiplier = multipliers[k] ?? 1;
    const unitPrice = Math.max(1, Math.round(unit * multiplier * bonus(k)));
    return { product: k, quantity, unitPrice, total: unitPrice * quantity };
  };
  const trade = (k, quantity, side) => {
    if (side !== 'buy' && side !== 'sell') throw Error('Operação de mercado inválida');
    return { ...quote(k, quantity), side }; // preview only; no inventory or cash mutation
  };
  const enqueue = (k, quantity, source = 'manual', machine = -1) => {
    const order = trade(k, quantity, 'sell');
    if (!Number.isSafeInteger(machine) || machine < -1 || !['manual', 'auto'].includes(source))
      throw Error('Origem de venda inválida');
    if (quantity > 0) pending.push({ product: k, quantity, source, machine });
    return order;
  };
  // Cada unidade é liquidada pelo preço após o impacto das anteriores.
  // Isso impede o prêmio artificial de vender tudo em um único lote.
  const saleStep = (product, clock) =>
    // Calibrate continuous sales against the recovery rate: capacity is sustainable units/min.
    (recoveryRate(product) * 150 * marketRules.saleImpact) / Math.max(1, demand(product, clock));
  const saleTotal = (product, quantity, current, step) => {
    const base = basePrice(product) * bonus(product);
    let total = 0;
    for (let j = 0; j < quantity; j++) total += Math.max(1, Math.round(base * Math.max(FLOOR, current - step * j)));
    return total;
  };
  // Preview only: the settled value can differ slightly, as the market moves until the next tick.
  const estimate = (product, quantity, clock) => {
    const step = saleStep(product, clock);
    const queued = pending.reduce((n, o) => n + (o.product === product ? o.quantity : 0), 0);
    return saleTotal(product, quantity, (multipliers[product] ?? 1) - step * queued, step);
  };
  const tick = (settle, clock = 0) => {
    if (!Number.isSafeInteger(clock) || clock < 0) throw Error('Relógio de mercado inválido');
    // Snapshot first: newly enqueued orders always wait until the following tick.
    for (const k of Object.keys(retail)) {
      retail[k] *= Math.pow(marketRules.retailResidual, 1 / marketRules.retailDecayTicks);
      if (retail[k] < 0.005) delete retail[k];
    }
    const batch = pending.splice(0);
    const groups = new Map();
    for (const order of batch) {
      if (!groups.has(order.product)) groups.set(order.product, []);
      groups.get(order.product).push(order);
    }
    // Construction demand grows for the first 9000 simulation ticks (one hour).
    for (const product of new Set([...Object.keys(multipliers), ...construction])) {
      if (!Number.isFinite(basePrice(product))) continue; // isolated catalogs may omit construction products
      const desired = target(product, clock);
      const current = multipliers[product] ?? 1;
      multipliers[product] = Math.min(CEIL, Math.max(FLOOR, current + recoveryRate(product) * (desired - current)));
    }
    for (const [product, orders] of groups) {
      const quantity = orders.reduce((n, o) => n + o.quantity, 0);
      const current = multipliers[product] ?? 1;
      const step = saleStep(product, clock);
      const total = saleTotal(product, quantity, current, step);
      multipliers[product] = Math.max(FLOOR, Math.min(CEIL, current - step * quantity));
      // Largest-remainder allocation: exact conservation of integer revenue.
      // Equal-sized orders are independent of arrival order; machine ID is a stable tie-break.
      const allocations = orders.map((o, i) => {
        const exact = (total * o.quantity) / quantity;
        return { order: o, i, amount: Math.floor(exact), fraction: exact - Math.floor(exact) };
      });
      let remaining = Math.round(total) - allocations.reduce((n, a) => n + a.amount, 0);
      const ranked = [...allocations].sort(
        (a, b) =>
          b.fraction - a.fraction ||
          a.order.source.localeCompare(b.order.source) ||
          a.order.machine - b.order.machine ||
          a.i - b.i
      );
      for (let j = 0; j < remaining; j++) ranked[j % ranked.length].amount++;
      for (const a of allocations) settle({ ...a.order, unitPrice: total / quantity, total: a.amount });
    }
  };
  const retailPressure = (k) => retail[k] || 0;
  const retailStep = (k) => {
    const units = marketRules.retailUnits;
    return retailMax / (C[k] ? (['belt', 'pipe', 'pole'].includes(k) ? units.bulkMachine : units.machine) : SHOP_RAW.has(k) ? units.raw : units.item);
  };
  const purchase = (k, n, base) => {
    const step = retailStep(k),
      p = retailPressure(k),
      r = Math.min(n, Math.max(0, Math.ceil((retailMax - p) / step)));
    let total = 0;
    for (let j = 0; j < r; j++) total += Math.ceil(base * (1 + Math.min(retailMax, p + j * step)));
    return total + (n - r) * Math.ceil(base * (1 + retailMax));
  };
  const recordPurchase = (k, n) => {
    retail[k] = Math.min(retailMax, retailPressure(k) + n * retailStep(k));
  };
  const snapshot = () => ({
    multipliers: { ...multipliers },
    retail: { ...retail },
    pending: pending.map((p) => ({ ...p }))
  });
  const restore = (state) => {
    if (!state || typeof state !== 'object' || Array.isArray(state)) throw Error('Estado de mercado inválido');
    if (
      !state.multipliers ||
      !Array.isArray(state.pending) ||
      Object.entries(state.multipliers).some(
        ([k, v]) => !Number.isFinite(basePrice(k)) || !Number.isFinite(v) || v < FLOOR || v > CEIL
      )
    )
      throw Error('Estado de mercado inválido');
    const orders = state.pending.map((o) => {
      if (
        !o ||
        typeof o !== 'object' ||
        typeof o.product !== 'string' ||
        !Number.isSafeInteger(o.quantity) ||
        o.quantity <= 0 ||
        !['manual', 'auto'].includes(o.source) ||
        !Number.isSafeInteger(o.machine) ||
        o.machine < -1
      )
        throw Error('Venda pendente inválida');
      quote(o.product, o.quantity);
      return { product: o.product, quantity: o.quantity, source: o.source, machine: o.machine };
    });
    if (
      state.retail !== undefined &&
      (!state.retail ||
        typeof state.retail !== 'object' ||
        Array.isArray(state.retail) ||
        Object.entries(state.retail).some(
          ([k, v]) => !Number.isFinite(basePrice(k)) || !Number.isFinite(v) || v < 0 || v > retailMax
        ))
    )
      throw Error('Demanda de compra inválida');
    for (const k of Object.keys(retail)) delete retail[k];
    Object.assign(retail, state.retail || {});
    pending.splice(0, pending.length, ...orders);
    for (const k of Object.keys(multipliers)) delete multipliers[k];
    for (const [k, v] of Object.entries(state.multipliers)) multipliers[k] = v;
  };
  // Vendas automáticas de um navio que saiu da posição (remoção/movimento) viram manuais,
  // para não creditar receita a outra máquina que ocupe o mesmo índice.
  const detachMachine = (i) => {
    for (const o of pending)
      if (o.source === 'auto' && o.machine === i) {
        o.source = 'manual';
        o.machine = -1;
      }
  };
  return {
    quote,
    estimate,
    trade,
    enqueue,
    tick,
    snapshot,
    restore,
    demand,
    detachMachine,
    retailPressure,
    purchase,
    recordPurchase
  };
}
const SHOP_RAW = new Set(['wood', 'stone', 'coal', 'copper', 'iron', 'limestone']);
const SHOP_ADVANCED = new Set([
  'motor',
  'bearing',
  'coil',
  'structure',
  'reinforcedcrate',
  'housing',
  'beam',
  'steel',
  'steelsheet',
  'bar',
  'steelwire',
  'bolt',
  'steelpipe',
  'copperpipe',
  'dri',
  'shaft',
  'piston',
  'gearbox',
  'industrialvalve',
  'chassis',
  'tire',
  'dieselengine',
  'truckcab'
]);
const shopMarkup = (k) =>
  serviceKits[k]
    ? serviceKits[k].tier === 'conventional' ? pricing.markup.machine : pricing.markup.electricMachine // como as máquinas que atendem
    : C[k]
    ? k.startsWith('electric') || ['solar', 'battery', 'advbattery', 'advgenerator', 'substation', 'electrolyzer', 'hydrogenfurnace', 'well', 'pump', 'fabricator', 'laboratory', ...Object.keys(stationRules)].includes(k)
      ? pricing.markup.electricMachine
      : pricing.markup.machine
    : k === 'gear'
      ? pricing.markup.gear
      : SHOP_RAW.has(k)
        ? pricing.markup.raw
        : SHOP_ADVANCED.has(k)
          ? pricing.markup.advanced
          : pricing.markup.standard;


Object.assign(N,{oilrig:'Extratora de petróleo',refinery:'Refinaria de petróleo',reactor:'Reator químico'});
Object.assign(C,{oilrig:{motor:2,shaft:2,industrialvalve:2,structure:4},refinery:{steelpipe:8,industrialvalve:4,motor:2,steelsheet:8,structure:4},reactor:{steelpipe:4,industrialvalve:2,motor:1,steelsheet:4}});
Object.assign(I,{oil:['Petróleo bruto','#302a24',itemPrices.oil],rubber:['Borracha sintética','#41484b',itemPrices.rubber]});
R.rubber=[{naphtha:2},2];
I.plastic=['Plástico','#e3e6e6',itemPrices.plastic];
I.scrap=['Sucata industrial','#a0623f',itemPrices.scrap];
R.plastic=[{naphtha:2},2];
recipes.reactor=['rubber','plastic'];
const REACTOR_TICKS=10; // 10 × 0,4 s; os insumos só são debitados ao concluir.
const componentTimes={};
for(const [key,[name,color,seconds,inputs]] of Object.entries(componentRecipes)){
 const cost=Object.entries(inputs).reduce((total,[k,n])=>total+I[k][2]*n,0);
 I[key]=[name,color,Math.ceil(cost*pricing.componentMargin)];
 R[key]=[inputs,1];componentTimes[key]=seconds;
 recipes.assembler.push(key);recipes.electricassembler.push(key);
 SHOP_ADVANCED.add(key);
}
// Kits de manutenção: preço e fabricação como os dos demais componentes.
for(const [key,{name,color,craftSeconds,batch,inputs}] of Object.entries(serviceKits)){
 I[key]=[name,color,Math.ceil(Object.entries(inputs).reduce((n,[k,q])=>n+I[k][2]*q,0)*pricing.componentMargin/batch)];
 R[key]=[inputs,batch];componentTimes[key]=craftSeconds;
 recipes.assembler.push(key);recipes.electricassembler.push(key);
}
I.dr01=[dr01.name,'#d8a745',Math.ceil(Object.entries(dr01.inputs).reduce((n,[k,q])=>n+I[k][2]*q,0)*pricing.componentMargin)];
SHOP_ADVANCED.add('dr01');
Object.assign(N,{[DOCK.type]:DOCK.name});
Object.assign(C,{[DOCK.type]:DOCK.cost});
// Estações de manutenção: só a fabricadora as faz, com o projeto técnico.
for(const [key,{name}] of Object.entries(stationRules))N[key]=name;
Object.assign(C,{
 maintenance1:{structure:1,steelsheet:6,gear:12,motor:2,wire:12},
 maintenance2:{structure:2,steelsheet:10,motor:4,bearing:6,circuitBoard:4,wire:20},
 maintenance3:{structure:4,steelsheet:16,motor:6,gearbox:4,controlModule:4,circuitBoard:6},
});
N.industrialtank='Reservatório Industrial';
C.industrialtank={structure:1,steelsheet:8,industrialvalve:1,steelpipe:2};
// Fabricadora: a receita de cada kit é o próprio custo da estrutura.
N.fabricator='Fabricadora de Equipamentos';
C.fabricator={steelsheet:6,gear:8,motor:2,wire:12};
recipes.fabricator=Object.keys(fabricatorRules.equipment);
for(const k of recipes.fabricator){
 R[k]=[C[k],1];
 componentTimes[k]=Object.values(C[k]).reduce((a,b)=>a+b,0)*fabricatorRules.secondsPerComponent;
}
// Laboratório: a energia o mantém recebendo componentes e pesquisando.
N.laboratory='Laboratório Industrial';
C.laboratory={structure:2,steelsheet:8,glass:8,circuitBoard:4,controlModule:2,wire:16};
// O que circula em esteiras, braços e depósitos: itens e os kits que a fabricadora faz.
// Um kit não é item: não tem preço de venda e, recolhido, volta ao estoque de kits.
const cargoKeys=[...Object.keys(I),...recipes.fabricator];
const isCargo=k=>Object.hasOwn(I,k)||recipes.fabricator.includes(k);
const cargoName=k=>I[k]?.[0]||'Kit · '+N[k];
const TYPES=[DOCK.type,'mine','forest','belt','split','merge','furnace','assembler','workshop','storage','saw','crusher','blast','steelworks','rolling','drawing','forming','warehouse','silo','smartwarehouse','inserter','longinserter','generator','pole','battery','solar','steelpole','substation','advgenerator','advbattery','tunnel','pump','pipe','tank','industrialtank','oilrig','refinery','reactor','underpipe','electrolyzer','hydrogenfurnace','vent','fabricator','laboratory',...Object.keys(stationRules),...Object.values(ELECTRIC_UPGRADES)];
// Nenhum produto entra em depósito sem volume definido.
for(const k of cargoKeys)if(!(Number.isSafeInteger(itemVolume[k])&&itemVolume[k]>0))throw Error('Produto sem volume de armazenamento: '+k);
// Port coordinates are relative to the top-left cell of the 4x4 footprint.
// d is the direction of travel, including at entrances. The preview, model,
// connection tests and simulation all read the same rotated layout.
const smartLayouts=Array.from({length:8},(_,key)=>{
 const dir=key%4,opposite=key>=4;
 const port=(x,z,d)=>{
  for(let turns=(dir+3)%4;turns>0;turns--)[x,z]=[3-z,x];
  return Object.freeze({x,z,d:(d+dir+3)%4});
 };
 return Object.freeze({
  inputs:Object.freeze([0,1,2].map(j=>opposite?port(j+1,0,1):port(0,j,0))),
  outputs:Object.freeze([0,1,2].map(j=>port(j+1,3,1)))
 });
});
export const smartLayout=(dir,opposite=false)=>smartLayouts[dir+(opposite?4:0)];
const DEPOSIT_RESERVE_VERSION=2;
const isSmart=m=>m?.type==='smartwarehouse';
const isWorkshop=m=>m?.type==='workshop';
const isLab=m=>m?.type==='laboratory';
const isStation=m=>!!m&&isStationType(m.type);
const newStation=(type,dir,on=true,filter='all')=>({type,dir,on,stock:{},filter,electricOn:false,status:on?'Sem conexão':'Desligada'});
// Laboratório e estações recebem só os itens da própria lista e não têm saída logística.
const isIntake=m=>isLab(m)||isStation(m);
const serviceKitKeys=Object.keys(serviceKits);
const intakeAccepts=m=>isLab(m)?laboratoryRules.accepts:serviceKitKeys;
const hasStorage=m=>isWorkshop(m)||isIntake(m)||isDepot(m)&&!isTank(m);
// Depósitos medem em UV; laboratório, estações e oficina, em itens.
const capacity=m=>isDepot(m)?depots[m.type].capacity:isLab(m)?laboratoryRules.capacity:isStation(m)?stationRules[m.type].capacity:100;
function newWorkshop(dir,lights=true,stock={},exportDrone=false){
 return {type:'workshop',dir,lights,stock,export:exportDrone,filter:'all',electricOn:false,status:lights?'Sem conexão':'Desligada'};
}
// Os componentes reservados para a pesquisa ocupam espaço: ao cancelar, sempre cabem de volta.
const storageUsed=m=>isDepot(m)?depotUsed(m):[m.stock,m.research?.left??{}].flatMap(Object.values).reduce((a,b)=>a+b,0);
// Espaço livre para um material: o laboratório também limita cada componente.
const storageRoom=(m,k)=>isDepot(m)?depotRoom(m,k):Math.max(0,Math.min(capacity(m)-storageUsed(m),isLab(m)?laboratoryRules.perItem-(m.stock[k]||0)-(m.research?.left[k]||0):isStation(m)?stationRules[m.type].perItem-(m.stock[k]||0):Infinity));
const newLaboratory=(dir,on=true,filter='all')=>({type:'laboratory',dir,on,stock:{},filter,electricOn:false,status:on?'Sem conexão':'Desligado'});
function newSmartWarehouse(dir,flip,source){
 return {type:'smartwarehouse',dir,flip:!!flip,stock:{},filter:source?.filter||'all',
  outputs:source?source.outputs.map(o=>({...o})):
    Array.from({length:3},()=>({enabled:false,filter:'all'})),
  nextOutput:0,outputState:['off','off','off'],electricOn:false,status:'Sem conexão',...(source?depotSettings(source):{})};
}
export function createFabrik3DCore(options={}){
const sandbox=options.sandbox===true;
const W=options.size===192?192:options.size===64?64:32,H=W,OFFSET_X=0,OFFSET_Z=0,grid=Array(W*H).fill(null),deposits=[],land=Array(W*H).fill(null);
const specialOrders=options.specialContracts??specialContracts;
const storyOrders=specialOrders.filter(d=>d.story&&!d.retired);
const eterStory=createEterStory({enabled:!sandbox&&W===192,state:options.state?.eterStory});
const eterStatus=()=>eterStory.status();
const etherSafe=createEtherSafe(options.state?.etherSafe);
const projects=createProjects(options.state?.projects);
// Ponto único de liberação da fabricadora: básicos e projetos já desbloqueados.
const fabricationUnlocked=k=>sandbox?Object.hasOwn(fabricatorRules.equipment,k):equipmentReleased(fabricatorRules.equipment,k,projects);
// Projeto que libera k na fabricadora ou, para a máquina convencional, a sua conversão elétrica.
const projectOf=k=>{const id=fabricatorRules.equipment[k];return id?{id,...technicalProjects[id]}:null;};
const conversionProject=type=>projectOf(ELECTRIC_UPGRADES[type]);
const conversionUnlocked=type=>fabricationUnlocked(ELECTRIC_UPGRADES[type]);
const etherSafeStatus=()=>etherSafe.status();
const openEtherSafe=code=>etherSafe.open(code);
const collectEtherDiary=()=>etherSafe.collect();
const readEterRecord=id=>eterStory.read(id);
function consultAuroraRecord(){
 return !!station&&regions[AURORA_ID].owned&&eterStory.record('record','aurora');
}
// Células reservadas a cenários decorativos (Estação de Lançamento): a geração de mapa as evita e o jogador não constrói nelas. Nunca vão ao save.
const sceneryReserved=options.sceneryReserved instanceof Set?options.sceneryReserved:new Set();
// The grid remains the source of truth. Record root membership only when
// writing slots; idle or blocked machines stay in the simulation.
const power=createPowerGrid({grid,coords:i=>coords(i),idx:(x,z)=>idx(x,z),use:ELECTRIC_POWER,fuel,
 sizeOf:m=>isWorkshop(m)?WORKSHOP_SIZE:isSmart(m)?4:isWide(m.type)?2:1,
 generation:{blocked:m=>halted(m),yieldOf:m=>wear.efficiency(m),worked:(i,load)=>wear.work(grid[i],i,clock,load)}});
const machineRoots=new Set(),depotRoots=new Set(); // depotRoots: depósitos e reservatórios
let activeRoots=null;
function writeGrid(i,m){
 const had=machineRoots.has(i),has=!!m&&m.type!=='part';
 if(affectsPower(grid[i])||affectsPower(m))power.invalidate();
 const old=grid[i];grid[i]=m;maintenance.placed(i,old,m);
 if(isDepot(m))depotRoots.add(i);else depotRoots.delete(i);
 if(had===has)return;
 if(has)machineRoots.add(i);else machineRoots.delete(i);
 activeRoots=null;
}
const inv=Object.fromEntries(Object.keys(I).map(k=>[k,0])),kit=Object.fromEntries(TYPES.map(k=>[k,0])),produced={},selfUse={},coalUseNotice=new Map();
// Manutenção da partida: simples (cobrada do saldo) ou avançada (desgaste, kits e estações).
// options.upkeep: modo de uma partida nova, para testes do sistema avançado.
const upkeep=createUpkeep({mode:options.upkeep??'simple',price:k=>costOf(k)});
const halted=m=>upkeep.advanced?maintenance.halted(m):null;
const wear=createMachineWear({kit,on:()=>upkeep.advanced,charge:(m,load)=>upkeep.work(m.type,load),wears:m=>productive(m)||fluidMachine(m)||isGenerator(m)||isStation(m)||isSmart(m)});
const flow=createFlow(m=>isSmart(m)?wear.efficiency(m):1),storageAlerts=createAlertSettings();
let ticking=false; // a vazão só é gasta pela simulação, nunca pelas consultas da interface
const maintenance=createMaintenance({grid,coords:i=>coords(i),idx:(x,z)=>idx(x,z),sizeOf:m=>isSmart(m)?4:isWide(m.type)?2:1,unlocked:i=>unlocked(i),
 inv,wear,sandbox,onService:mode=>tally(activity.services,mode),power:{ready:()=>power.ready(),slack:i=>power.slack(i),claim:p=>power.claim(p),claimed:i=>power.claimed(i),sustains:i=>power.sustains(i),asked:i=>power.asked(i),load:(m,on)=>isElectricConsumer(m)?electricLoad(m,on):null}});
const market=createMarket(k=>I[k]?.[2]||P[k],k=>trends.bonus(k));let cash=0;
function costOf(k){const base=I[k]?.[2]||P[k],r=R[k]?.[0]||C[k];return Math.max(Math.ceil(base*shopMarkup(k)),Math.round(base*marketRules.ceiling)+1,r?Math.ceil(Object.entries(r).reduce((s,[a,n])=>s+n*(I[a]?.[2]||P[a]||0),0)/(R[k]?.[1]||1)*pricing.inputCostMargin)+1:0);}
// Contadores acumulados da partida. Coleta e entrega contam a partir da 0.3.109; construção e
// produto recolhido das máquinas, a partir da 0.3.110; manutenções concluídas, a partir da 0.3.114.
// Mover ou evoluir não conta como construir.
const activity={collected:{},delivered:{manual:{},auto:{}},built:{},services:{}};
const tally=(o,k,n=1)=>{o[k]=(o[k]||0)+n;};
const counters=()=>structuredClone({collected:activity.collected,produced,sold:tutorialSales,delivered:activity.delivered,built:activity.built,services:activity.services});
const tutorialSales={manual:{},auto:{}},salesByProduct={},marketHistory=[];
// progression:false deixa contratos e prêmios como antes da 0.3.128, para simulações isoladas.
const progression=options.progression!==false&&!sandbox;
// Tudo o que é fabricado conta: a Expedição vende o que nenhuma empresa compra. Kits de manutenção ficam fora.
const variety=createVariety({products:Object.keys(I).filter(k=>R[k]&&I[k][2]&&!Object.hasOwn(serviceKits,k)),sold:()=>tutorialSales,price:k=>I[k][2]});
const trends=createTrends({products:variety.products,sold:()=>variety.status().sold,made:k=>produced[k]>0,reachable:()=>[producible(),producible(true)]});
// Quem já aceitou ou concluiu um contrato em versões anteriores continua com eles.
// Empresas que fazem encomendas.
const contractors=()=>[grid[lumberIndex],robotics,powerSite,petro,builder,ferrumSite];
const companySitesList=()=>contractors().map(m=>m?.company).filter(Boolean);
const contractsOpen=()=>!progression||variety.ready()||!!timberIntro||companySitesList().some(c=>c.contracts.length||c.completed||c.history?.length);
const contractsRegular=()=>!progression||variety.veteran()||companySitesList().reduce((n,c)=>n+c.completed,0)>=varietyRules.regular.completed;
// Próxima receita sugerida, entre as que o jogador pode alcançar e que rendem mais que os insumos.
// Primeiro o que exige menos máquinas novas (a bancada não conta: o assunto são as linhas); entre iguais,
// o que paga mais rápido as que faltam, para não saltar do fio de cobre ao motor a diesel. k: produto recém-vendido, cujos usos têm preferência. Numa partida nova, o ferro.
const buyersOf=k=>Object.keys(companyCatalogs).filter(key=>companyCatalogs[key].buys.includes(k)&&companyEntity(key));
// have: produto que o jogador acabou de vender; ele já sabe como consegui-lo.
function missingMachines(have){
 const owned=new Set([...machineRoots].map(i=>grid[i].type)),memo=new Map([[have,new Set()]]),prices=new Map();
 const price=type=>{
  if(!prices.has(type)){const seller=sellerOf(type);prices.set(type,owned.has(type)||kit[type]>0?0:seller?companyPrice(seller.key,type,1):Infinity);}
  return prices.get(type);
 };
 // Máquinas que faltam para fazer k desde os recursos; null se não há como.
 function need(k){
  if(memo.has(k))return memo.get(k);
  memo.set(k,null); // receitas em ciclo não se sustentam sozinhas
  const types=new Set(),add=(type,inputs)=>{
   if(price(type)===Infinity)return false;if(price(type)>0)types.add(type);
   return inputs.every(a=>{const n=need(a);n?.forEach(t=>types.add(t));return !!n;});
  };
  let ok=true;
  if(fluidSources[k])ok=add(fluidSources[k][0],fluidSources[k].slice(1));
  else if(R[k]){
   const inputs=Object.keys(R[k][0]);
   const type=Object.keys(recipes).filter(t=>recipes[t].includes(k)).sort((a,b)=>price(a)-price(b))[0];ok=!!type&&add(type,inputs);
  }
  memo.set(k,ok?types:null);return memo.get(k);
 }
 return k=>{const n=need(k);return n&&{count:n.size,cost:[...n].reduce((sum,type)=>sum+price(type),0)};};
}
const recipeGain=k=>I[k][2]-Object.entries(R[k][0]).reduce((n,[a,q])=>n+(I[a]?.[2]||0)*q,0)/R[k][1];
// Mesmo insumo único de algo já vendido, sem render mais por unidade dele.
function outdone(k){
 const list=Object.entries(R[k][0]);if(list.length!==1)return false;
 const [a,n]=list[0],worth=(p,q)=>I[p][2]*R[p][1]/q;
 return variety.products.some(p=>p!==k&&variety.units(p)>0&&Object.keys(R[p][0]).length===1&&R[p][0][a]&&worth(p,R[p][0][a])>=worth(k,n));
}
function nextRecipe(k){
 const open=variety.products.filter(p=>!variety.byBelt(p)&&recipeGain(p)>0);
 if(!k&&open.includes('plate')&&!variety.status().sold)return 'plate';
 const ready=producible(true),missing=missingMachines(k);
 // Sem empresa que compre, só vende por esteira: vale metade.
 const list=open.filter(ready).map(p=>({p,...missing(p),gain:recipeGain(p)*(buyersOf(p).length?1:.5),uses:!!k&&!!R[p][0][k],weak:outdone(p)})).filter(o=>o.count>=0);
 const best=list.sort((a,b)=>a.weak-b.weak||a.count-b.count||b.uses-a.uses||a.cost/a.gain-b.cost/b.gain||b.gain-a.gain||I[a.p][2]-I[b.p][2])[0];
 return best?.p??null;
}
// next é calculado só quando alguém lê.
const varietyStatus=()=>({...variety.status(),contracts:contractsOpen(),prize:variety.nextPrize(),get next(){return nextRecipe();}});
const takeVarietyEvents=()=>variety.takeEvents().map(e=>({...e,next:e.product?nextRecipe(e.product):null}));
let nextDockId=1,clock=0,beltVisualMoves=new Map(),tutorialIronProduced=false,tutorialIronDelivered=false;
const {quantity:INTRO_TIMBER_COUNT,reward:INTRO_TIMBER_PAY,reputation:INTRO_TIMBER_REP}=introOrder;
let timberIntro=null, introShipIndex;
const idx=(x,y)=>x<0||y<0||x>=W||y>=H?-1:y*W+x;
const coords=i=>({x:i%W,z:Math.floor(i/W)});
const resourceKeys=['coal','iron','wood','stone','copper','limestone','oil'];
const regional=W===192,regionSize=regional?64:W,regionCols=regional?3:1;
const water=new Uint8Array(W*H);const waterAt=i=>water[i]||0;
const regionKinds=regional?['stone','coal','iron','wood','all','copper','limestone','oil','all']:['all'];
const regionNames={stone:'Rochosa',coal:'Carvão',iron:'Ferro',wood:'Florestal',all:'Mista',copper:'Cobre',limestone:'Calcário',oil:'Petróleo'};
const regions=regionKinds.map((k,id)=>({id,k,name:regional&&id===4?'Inicial':regional&&id===8?'Expansão':regionNames[k],x:id%regionCols*regionSize,z:Math.floor(id/regionCols)*regionSize,owned:!regional||id===4,price:regionPricing.base+(id%regionCols+Math.floor(id/regionCols))*regionPricing.distanceStep}));
function regionAt(i){return i>=0&&i<W*H?regions[Math.floor(i/W/regionSize)*regionCols+Math.floor(i%W/regionSize)]:null;}
const unlocked=i=>!!regionAt(i)&&(sandbox||regionAt(i).owned);
const fleet=createFleet({grid,land,idx,coords,anchor,unlocked,waterAt,inv,sandbox,storeWorkshopProduct(m,k){
 if(sum(m.stock)>=capacity(m))return false;
 m.stock[k]=(m.stock[k]||0)+1;produced[k]=(produced[k]||0)+1;
 return true;
}});
function regionPrice(id){const r=regions[id];return r?Math.round(r.price*Math.pow(regionPricing.growth,Math.max(0,regions.filter(q=>q.owned).length-1))/regionPricing.rounding)*regionPricing.rounding:0;}
function regionAdjacent(id){const r=regions[id];return !!r&&regions.some(q=>q.owned&&Math.abs(q.x-r.x)+Math.abs(q.z-r.z)===regionSize);}
function unlockRegion(id){const r=regions[id];if(!r||r.owned)return {ok:false,reason:'Região já liberada ou inválida'};if(!sandbox&&!regionAdjacent(id))return {ok:false,reason:'Desbloqueie primeiro uma região vizinha'};const price=regionPrice(id);if(!sandbox&&cash<price)return {ok:false,reason:'Saldo insuficiente'};if(!sandbox)cash-=price;r.owned=true;activeRoots=null;power.invalidate();maintenance.invalidate();if(lumberIndex>=0&&regionAt(lumberIndex)===r)lumberTick();if(r.id===VERTICE_ID)verticeTick();if(r.id===INFIN_ID)infinTick();if(r.id===NEXUS_ID)nexusTick();if(r.id===ATLAS_ID)atlasTick();return {ok:true,price:sandbox?0:price};}
function generateRegion(r){
 for(const k of resourceKeys){
  const count=r.k===k?7:1;
  for(let n=0;n<count;n++){
   let cells;
   const starter=r.k==='all'&&(!regional||r.id===4)&&['coal','iron','wood','oil'].includes(k)&&regionSize===64;
   const lo=starter?20:3,hi=starter?44:regionSize-3;
   for(let t=0;t<500&&!cells;t++){const x=r.x+lo+Math.floor(Math.random()*(hi-lo)),z=r.z+lo+Math.floor(Math.random()*(hi-lo)),a=[[0,0],[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dz])=>idx(x+dx,z+dz));if(a.every(i=>i>=0&&land[i]===null&&!grid[i]&&!sceneryReserved.has(i)))cells=a;}
   if(!cells)throw Error('Geração de recursos');
   const id=deposits.length,reserve=r.k===k?27000:13500;deposits.push({k,n:reserve,max:reserve,cells});for(const i of cells)land[i]=id;
  }
 }
}
const shipCells=(x,z)=>[[0,0],[1,0],[2,0],[0,1],[1,1],[2,1]].map(([a,b])=>idx(x+a,z+b));
const lumberCells=(x,z)=>Array.from({length:25},(_,n)=>idx(x+n%5,z+Math.floor(n/5)));
function placeShip(r){
 let best=null,score=Infinity;
 // Keep the isolated 32/64 benchmark layout unchanged; randomize the regional world.
 const tx=r.x+Math.floor(regionSize/2)+9,tz=r.z+Math.floor(regionSize/2)+9;
 let candidates=0;
 for(let z=r.z+1;z<=r.z+regionSize-3;z++)for(let x=r.x+1;x<=r.x+regionSize-4;x++){
  const cells=shipCells(x,z);if(cells.some(i=>i<0||grid[i]||land[i]!==null||sceneryReserved.has(i)))continue;
  if(regional){
   // Reservoir sampling: every valid footprint has equal probability.
   if(Math.random()<1/++candidates)best=cells;
  }else{
   const d=Math.abs(x-tx)+Math.abs(z-tz);if(d<score){best=cells;score=d;}
  }
 }
 if(!best)throw Error('Sem espaço para expedição');
 writeGrid(best[0],{type:'shiplarge',dir:0,revenue:0});for(const j of best.slice(1))writeGrid(j,{type:'part',owner:best[0]});
}
if(!options.state){for(const r of regions){generateRegion(r);placeShip(r);}}
// Stable hydrology: route between opposite edges using a weighted, four-neighbor search.
function generateHydrology(){
 if(!regional)return;
 water.fill(0);
 // Reserve a generous dry working area around every deposit and permanent
 // building. A river may approach the area but cannot split its footprint.
 const reserved=new Uint8Array(W*H);
 for(let i=0;i<grid.length;i++)if(grid[i]||land[i]!==null){
  const p=coords(i),radius=land[i]!==null?3:1;
  for(let dz=-radius;dz<=radius;dz++)for(let dx=-radius;dx<=radius;dx++){
   const j=idx(p.x+dx,p.z+dz);if(j>=0)reserved[j]=1;
  }
 }
 for(const i of sceneryReserved)reserved[i]=1;
 const blocked=i=>i<0||i>=W*H||reserved[i]!==0;
 const hash=(x,z,k)=>{let n=Math.imul(x+12345,374761393)^Math.imul(z+6789,668265263)^k;n=Math.imul(n^(n>>>13),1274126177);return ((n^(n>>>16))>>>0)/4294967296;};
 function river(vertical,key){
  const ideal=t=>Math.round(W*(vertical?.69:.29)+W*.065*Math.sin(t/W*6.2+key)+W*.025*Math.sin(t/W*16+key));
  const dist=new Float64Array(W*H).fill(Infinity),parent=new Int32Array(W*H).fill(-1),heap=[];
  function push(i,d){let n=heap.length;heap.push([i,d]);while(n){const p=(n-1)>>1;if(heap[p][1]<=d)break;heap[n]=heap[p];n=p;}heap[n]=[i,d];}
  function pop(){const top=heap[0],last=heap.pop();if(heap.length){let n=0;while(n*2+1<heap.length){let j=n*2+1;if(j+1<heap.length&&heap[j+1][1]<heap[j][1])j++;if(heap[j][1]>=last[1])break;heap[n]=heap[j];n=j;}heap[n]=last;}return top;}
  for(let a=0;a<W;a++){const i=vertical?idx(a,0):idx(0,a);if(blocked(i))continue;const d=Math.abs(a-ideal(0))*2;dist[i]=d;push(i,d);}
  let end=-1;
  while(heap.length){const [i,d]=pop();if(d!==dist[i])continue;const p=coords(i);if((vertical?p.z:p.x)===W-1){end=i;break;}
   for(const j of [near(i,0),near(i,1),near(i,2),near(i,3)]){if(blocked(j))continue;const q=coords(j),t=vertical?q.z:q.x,a=vertical?q.x:q.z;
    const cost=d+1+Math.abs(a-ideal(t))*.16+hash(q.x,q.z,key)*.23;
    if(cost<dist[j]){dist[j]=cost;parent[j]=i;push(j,cost);}
   }
  }
  if(end<0)return false;
  for(let i=end;i>=0;i=parent[i]){water[i]=1;const p=coords(i);
   // Widen locally without ever overwriting existing structures or deposits.
   for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1]]){const j=idx(p.x+dx,p.z+dz);if(!blocked(j))water[j]=1;}
  }return true;
 }
 river(false,17);river(true,43);
 // Several irregular lakes, accepted only when the whole footprint is free.
 for(const r of regions){if(r.id===4)continue;let placed=false;
  for(let t=0;t<80&&!placed;t++){
   const cx=r.x+10+Math.floor(hash(r.id,t,91)*(regionSize-20)),cz=r.z+10+Math.floor(hash(r.id,t,113)*(regionSize-20)),rx=5+Math.floor(hash(r.id,t,131)*4),rz=3+Math.floor(hash(r.id,t,151)*4),cells=[];
   for(let z=cz-rz-1;z<=cz+rz+1;z++)for(let x=cx-rx-1;x<=cx+rx+1;x++)if(((x-cx)/rx)**2+((z-cz)/rz)**2<=.84+hash(x,z,173)*.30)cells.push(idx(x,z));
   if(cells.length<30||cells.some(i=>blocked(i)||water[i]))continue;
   for(const i of cells)water[i]=2;placed=true;
  }
 }
}
function near(i,d){if(i<0)return -1;const x=i%W,z=Math.floor(i/W);return idx(x+(d===0?1:d===2?-1:0),z+(d===1?1:d===3?-1:0));}
function side(i,d,f){return near(i,(d+(f?1:3))%4)}
function anchor(i){if(i<0||i>=grid.length)return -1;const m=grid[i];return m?.type==='part'?m.owner:i}
function activeMachineIndices(){
 if(activeRoots===null)activeRoots=[...machineRoots].filter(unlocked).sort((a,b)=>a-b);
 return activeRoots;
}
function sum(o){return Object.values(o||{}).reduce((a,b)=>a+(b||0),0)}
const baseType=t=>ELECTRIC_BASE[t]||t;
const isExtractor=t=>['mine','forest'].includes(baseType(t));
const isWide=t=>isExtractor(t)||['warehouse','silo','industrialtank','substation','advgenerator','advbattery'].includes(t)||t==='oilrig'||t==='laboratory'||isStationType(t)||t===DOCK.type;
const flippable=t=>['smartwarehouse','split','merge','assembler','blast','crusher','rolling','drawing','forming','saw'].includes(baseType(t));
function extract(m){return isExtractor(m?.type)}
function fluidMachine(m){return ['pump','oilrig','refinery','reactor','electrolyzer','hydrogenfurnace'].includes(m?.type)}
const craftTicksOf=m=>componentTimes[m.recipe]/.4||machineDef(m.type).craftTicks;
function machineDef(type){return {recipes:recipes[type]||[],craftTicks:baseType(type)==='furnace'?6:4}}
function isElectricConsumer(m){return !!ELECTRIC_POWER[m?.type]}
function affectsPower(m){return isPowerNode(m)||isElectricConsumer(m)}
function extractionDeposit(i,m){return deposits[m.depositId]}
function recipeInputs(m){return R[m.recipe]?.[0]||{}}
function outputCapacity(m){return Math.max(6,(R[m.recipe]?.[1]||1)+(waste[m.recipe]||0))}
function productive(m){return extract(m)||!!recipes[m?.type]?.length}
function powered(m){return productive(m)&&!isElectricConsumer(m)}
function machineFuelKeys(){return ['coal','charcoal','wood']}

function recordMachineEfficiency(){}
function earn(){}
function minePorts(i,d){const right=near(i,0),bottom=near(i,1),corner=near(right,1);return (d===0?[right,corner]:d===1?[bottom,corner]:d===2?[i,bottom]:[i,right]).map(j=>near(j,d)).filter(j=>j>=0)}
function minePort(i,d){return minePorts(i,d)[0]}
function activeMinePorts(i,m){return minePorts(i,m.dir).slice(0,ELECTRIC_BASE[m.type]?2:1)}
function workshopIndices(x,z){return workshopCells(x,z).map(p=>idx(p.x,p.z));}
function workshopOutputCell(i,m){const p=workshopOutput[m.dir];return i+p.x+p.z*W;}
function setWorkshopLights(x,z,on){
 const m=grid[anchor(idx(x,z))];
 if(m?.type!=='workshop'||typeof on!=='boolean')return false;
 m.lights=on;m.electricOn=false;m.status=on?'Aguardando energia':'Desligada';
 return true;
}
function setGeneratorOn(x,z,on){
 const m=grid[anchor(idx(x,z))];
 if(!isGenerator(m)||typeof on!=='boolean')return false;
 if(on)delete m.on;else m.on=false; // ligado é o padrão e não vai ao save
 m.status=on?'Em espera':'Desligado';
 return true;
}
function setLabPower(x,z,on){
 const m=grid[anchor(idx(x,z))];
 if(!isLab(m)||typeof on!=='boolean')return false;
 m.on=on;m.electricOn=false;m.status=on?'Aguardando energia':'Desligado';
 return true;
}
const stationAt=(x,z)=>{const m=grid[anchor(idx(x,z))];return isStation(m)?m:null;};
function setStationPower(x,z,on){
 const m=stationAt(x,z);if(!m||typeof on!=='boolean')return false;
 m.on=on;m.electricOn=false;m.status=on?'Aguardando energia':'Desligada';maintenance.invalidate();
 return true;
}
const labAt=(x,z)=>{const m=grid[anchor(idx(x,z))];return isLab(m)?m:null;};
const requirementReason=id=>{const need=projects.missing(id);return need.length?'Requer '+need.map(k=>technicalProjects[k].name).join(' e '):null;};
// Um projeto por laboratório, e cada projeto em um só laboratório. Os componentes saem do estoque.
function researchCheck(x,z,id){
 const m=labAt(x,z),no=reason=>({ok:false,reason});
 if(!m||!projects.known(id))return no('Pesquisa indisponível');
 if(projects.has(id))return no('Projeto já desbloqueado');
 if(m.research)return no('Este laboratório já tem uma pesquisa');
 const requires=requirementReason(id);if(requires)return no(requires);
 if(grid.some(o=>isLab(o)&&o.research?.id===id))return no('Em pesquisa em outro laboratório');
 const missing=Object.entries(technicalProjects[id].cost).filter(([k,n])=>(m.stock[k]||0)<n);
 if(missing.length)return no('Faltam componentes no laboratório');
 return {ok:true,m};
}
function startResearch(x,z,id){
 const check=researchCheck(x,z,id);if(!check.ok)return check;
 const {m}=check;m.research=newResearch(id);
 for(const [k,n] of Object.entries(m.research.left)){m.stock[k]-=n;if(!m.stock[k])delete m.stock[k];}
 return {ok:true};
}
// Devolve ao estoque o que ainda não foi consumido; o progresso se perde.
function stopResearch(m){
 for(const [k,n] of Object.entries(m.research.left))m.stock[k]=(m.stock[k]||0)+n;
 delete m.research;
}
function cancelResearch(x,z){const m=labAt(x,z);if(!m?.research)return false;stopResearch(m);return true;}
function smartCells(x,z){
 return Array.from({length:16},(_,j)=>idx(x+j%4,z+Math.floor(j/4)));
}
function smartPortIndex(i,m,raw,d,group){
 const p=coords(i),x=raw%W-p.x,z=Math.floor(raw/W)-p.z;
 return smartLayout(m.dir,m.flip)[group].findIndex(q=>q.d===d&&q.x===x&&q.z===z);
}
// Portas físicas compartilhadas pela construção, simulação e desenho.
function outputPorts(i,m=grid[i]){
 if(!m)return [];
 if(isWorkshop(m))return m.export?[near(workshopOutputCell(i,m),m.dir)].filter(j=>j>=0):[];
 if(['reactor','hydrogenfurnace'].includes(m.type))return [near(i,m.dir)].filter(j=>j>=0);
 if(m.type==='tunnel')return m.role==='out'?[near(i,m.dir)].filter(j=>j>=0):[];
 if(extract(m))return activeMinePorts(i,m);
 if(isSmart(m)){
  const p=coords(i);
  return smartLayout(m.dir,m.flip).outputs.map(q=>near(idx(p.x+q.x,p.z+q.z),q.d)).filter(j=>j>=0);
 }
 if(isPassive(m))return depotLinks(i,m).map(l=>l.target);
 if(m.type==='split')return [near(i,m.dir),near(side(i,m.dir,m.flip),m.dir)].filter(j=>j>=0);
 if(['belt','merge'].includes(m.type)||recipes[m.type]?.length)return [near(i,m.dir)].filter(j=>j>=0);
 return [];
}
// Saídas com a direção de cada uma: um depósito pode ter saída em mais de um lado.
function depotLinks(i,m){
 const p=coords(i);
 return passiveOutputs(m).map(q=>{const cell=idx(p.x+q.x,p.z+q.z);return {...q,cell,target:near(cell,q.d)};}).filter(l=>l.target>=0);
}
function outputLinks(i,m=grid[i]){
 if(isPassive(m))return depotLinks(i,m);
 if(isSmart(m)){const p=coords(i);return smartLayout(m.dir,m.flip).outputs.map(q=>({d:q.d,target:near(idx(p.x+q.x,p.z+q.z),q.d)})).filter(l=>l.target>=0);}
 return outputPorts(i,m).map(target=>({target,d:m.dir}));
}
// Junction filters belong to physical output lanes, not to incoming items.
const junctionAllows=(m,j,k)=>m.filters[j]==='all'||m.filters[j]===k;
// The forest company follows the 2D offer cycle. Deadlines use simulation ticks.
const lumberProducts=companyCatalogs.timber.orders.filter(k=>I[k]&&R[k]);
const lumberBuys=companyCatalogs.timber.buys;
const companyTier=rep=>reputationLevels.filter(l=>rep>=l.rep).length-1;
const companyGain=a=>Math.max(2,Math.min(15,Math.round(2+Math.sqrt(a.quantity)/3+Math.log2(Math.max(1,I[a.product][2]))/2)));
const companyPay=(k,n,tier=0)=>Math.ceil(I[k][2]*n*contractRules.rewardMultiplier*(1+reputationLevels[tier].contractBonus));
// Condições gravadas na oferta e levadas ao contrato aceito. Sem partial nem bonus, como nos
// saves anteriores: lote integral, pago só na conclusão.
function contractTerms(type,reward,terms={}){
 const {partial,completionBonus}={...contractTypes[type],...terms},bonus=Math.ceil(reward*completionBonus);
 return {...(partial?{partial:true}:{}),...(bonus>0?{bonus}:{})};
}
// Total já pago por n unidades. Sai do progresso gravado, então recarregar não paga de novo,
// e a soma das parcelas é exatamente a recompensa prometida.
const contractPaid=(a,n)=>n>=a.quantity?a.reward+(a.bonus||0):a.partial?Math.floor(a.reward*n/a.quantity):0;
// Ticks por unidade em uma máquina.
const unitTicks=k=>Math.max(1,(recipes.reactor.includes(k)?REACTOR_TICKS:componentTimes[k]?componentTimes[k]/.4:machineDef('assembler').craftTicks)/R[k][1]);
// Tempo, em ticks, para fornecer a quantidade; arredondado para 10 segundos.
function contractDuration(type,k,n){
 const {ticks,craftFactor}=contractTypes[type];
 return 25*Math.ceil((ticks+n*unitTicks(k)*craftFactor)/25);
}
// O jogador consegue fabricar o produto: já fabricou, ou tem uma máquina para ele (própria, sem
// projeto exigido ou com o projeto desbloqueado) e para cada insumo. Recursos naturais passam.
// buying: vale também a máquina que alguma empresa já vende para a reputação do jogador.
const fluidSources={oil:['oilrig'],naphtha:['refinery','oil'],water:['pump'],hydrogen:['electrolyzer','water']};
function producible(buying=false){
 const owned=new Set([...machineRoots].map(i=>grid[i].type)),known=new Map();
 const sold=type=>{
  const seller=sellerOf(type);
  return !!seller&&(companyEntity(seller.key).company?.rep??0)>=(exclusiveEquipment[type]||0);
 };
 const machine=type=>owned.has(type)||kit[type]>0||
  (Object.hasOwn(fabricatorRules.equipment,type)?fabricationUnlocked(type):!exclusiveEquipment[type])||(buying&&sold(type));
 return function ready(k){
  if(fluidSources[k]){const [type,input]=fluidSources[k];return machine(type)&&(!input||ready(input));}
  if(!R[k]||produced[k]>0||handmade.items.includes(k))return true;
  if(!known.has(k)){
   known.set(k,false); // receitas em ciclo não se sustentam sozinhas
   known.set(k,Object.keys(recipes).some(type=>recipes[type].includes(k)&&machine(type))&&Object.keys(R[k][0]).every(ready));
  }
  return known.get(k);
 };
}
// Lote que as máquinas instaladas para o produto fazem em contractRules.capacityTicks.
function capacityLot(k){
 let n=0;for(const i of machineRoots)if(grid[i].recipe===k)n++;
 return contractRules.lotStep*Math.floor(n*contractRules.capacityTicks/unitTicks(k)/contractRules.lotStep);
}
// Sorteia o tipo da oferta. made: produtos do catálogo que o jogador já fabricou.
function offerType(rep,made){
 if(!made.length||!contractsRegular())return 'common';
 let draw=Math.random();
 for(const type of ['urgent','recurring']){
  const {chance,minReputation}=contractTypes[type];
  if(rep<minReputation)continue;
  if(draw<chance)return type;
  draw-=chance;
 }
 return 'common';
}
// Entre dois ciclos, o contrato recorrente existe mas não recebe entregas.
const contractOpen=a=>a.start===undefined||clock>=a.start;
const contractRule=a=>contractTypes[a.type??(a.special?'special':'common')];
// Unidades que já deixaram a esteira para este contrato e ainda não chegaram à doca.
const reserved=(m,a)=>m.transit?.filter(t=>t.contract===a.id).length||0;
// Primeiro contrato da fila que ainda precisa do produto. A ordem da lista é a prioridade.
const contractFor=(m,k)=>m.company.contracts.find(a=>a.product===k&&contractOpen(a)&&a.delivered+reserved(m,a)<a.quantity);
const companyKey=m=>m===grid[lumberIndex]?'timber':m===robotics?'vertice':m===powerSite?'infin':m===petro?'nexus':m===builder?'atlas':m===ferrumSite?'ferrum':null;
// Conclusões e atrasos para a interface avisar. Não vão para o save.
const contractEvents=[];
const takeContractEvents=()=>contractEvents.splice(0);
function contractEvent(m,event){
 contractEvents.push({key:companyKey(m),...event});if(contractEvents.length>50)contractEvents.shift();
}
const offerEnd=tier=>clock+Math.floor((450+Math.floor(Math.random()*901))*(1+reputationLevels[tier].offerTime));
// Encomenda narrativa recusada, vencida ou cancelada: volta depois de um intervalo, nunca se perde.
function postponeStory(c,a){
 if(storyOrders.some(d=>d.id===a.order)&&!c.done?.includes(a.order))(c.wait??={})[a.order]=clock+storyRules.retryTicks;
}
// Cancelada com parte já entregue e paga: a próxima oferta pede só o que falta, para a mesma parte
// não ser paga duas vezes.
function keepStoryPart(c,a){
 if(a.partial&&a.delivered&&storyOrders.some(d=>d.id===a.order))(c.part??={})[a.order]=(c.part[a.order]||0)+a.delivered;
}
function scheduleCompany(c){
 c.offer=null;c.next=clock+75+Math.floor(Math.random()*526);
}
// Até a 0.3.97 havia um só contrato por empresa, em active, e as docas guardavam só o número.
function migrateCompany(c,site=null){
 if(!c||typeof c!=='object')return;
 if(c.contracts===undefined&&c.active!==undefined){
  c.contracts=c.active===null?[]:[{id:c.serial,...c.active}];delete c.active;
 }
 if(c.offer&&c.offer.id===undefined)c.offer.id=c.serial;
 if(Array.isArray(site?.transit))site.transit=site.transit.map(t=>Number.isInteger(t)?{dock:t,contract:c.contracts?.[0]?.id}:t);
}
// A saved order keeps the reward it promised; current prices only apply to new orders.
function validCompany(c,products=lumberProducts){
 migrateCompany(c);
 const count=n=>Number.isSafeInteger(n)&&n>=0;
 if(!c||typeof c!=='object'||!count(c.next)||!count(c.completed)||!count(c.rep)||c.rep>100||
    !count(c.serial)||(c.last!==null&&!products.includes(c.last))||
    c.active!==undefined||!Array.isArray(c.contracts)||new Set(c.contracts.map(a=>a?.id)).size!==c.contracts.length||
    (c.offer&&c.contracts.some(a=>a?.id===c.offer.id))||
    (c.priority!==undefined&&!Object.hasOwn(deliveryPriorities,c.priority))||
    (c.mix!==undefined&&!(Number.isFinite(c.mix)&&c.mix>=0&&c.mix<1))||
    (c.done!==undefined&&(!Array.isArray(c.done)||new Set(c.done).size!==c.done.length||!c.done.every(id=>typeof id==='string'&&id)))||
    (c.wait!==undefined&&(!c.wait||typeof c.wait!=='object'||Array.isArray(c.wait)||!Object.values(c.wait).every(count)))||
    (c.part!==undefined&&(!c.part||typeof c.part!=='object'||Array.isArray(c.part)||!Object.values(c.part).every(count)))||
    (c.storyAt!==undefined&&!count(c.storyAt))||
    (c.saleRep!==undefined&&!(Number.isFinite(c.saleRep)&&c.saleRep>=0&&c.saleRep<1)))return false;
 if(!validHistory(c,count))return false;
 for(const a of [c.offer,...c.contracts]){
  const accepted=a!==c.offer;
  if(a===null&&!accepted)continue;
  if(!a||!count(a.id)||a.id>c.serial||!products.includes(a.product)||(!accepted&&a.product!==c.last)||(a.special!==undefined&&a.special!==true)||
     (a.order!==undefined&&(typeof a.order!=='string'||!a.order||!a.special))||!count(a.quantity)||
     a.quantity<20||a.quantity>180||a.quantity%5!==0||!count(a.reward)||a.reward===0||
     (a.partial!==undefined&&typeof a.partial!=='boolean')||[a.at,a.gained].some(n=>n!==undefined&&!count(n))||
     (a.description!==undefined&&(typeof a.description!=='string'||!a.description))||
     (a.bonus!==undefined&&(!count(a.bonus)||!count(a.reward+a.bonus))))return false;
  if(!accepted&&a.end!==null&&!count(a.end))return false;
  if(accepted&&(!count(a.delivered)||a.delivered>=a.quantity))return false;
  // Sem type: contratos comuns, especiais e os de saves anteriores, sem prazo.
  if(a.type===undefined)continue;
  if(!['urgent','recurring'].includes(a.type)||!count(a.duration)||a.duration===0||(a.late!==undefined&&!count(a.late)))return false;
  if(accepted&&(!count(a.end)||
     (a.type==='recurring'&&(!count(a.start)||a.end!==a.start+a.duration||!count(a.cycle)||a.cycle<1||typeof a.renew!=='boolean'))))return false;
 }
 return true;
}
const newCompany=()=>({next:0,last:null,offer:null,contracts:[],completed:0,rep:0,serial:0});
function initLumber(){
 if(lumberIndex<0)return;
 const m=grid[lumberIndex];
 if(!m.company){
  const c=m.company=newCompany();
  // An accepted 0.3.6 order keeps its original lot and price, even at zero delivered.
  if(m.trainingPlanks!==undefined){
   const a={product:'plank',quantity:20,reward:companyPay('plank',20),delivered:m.trainingPlanks};
   c.last='plank';c.serial=1;
   if(a.delivered===20){c.completed=1;c.rep=companyGain(a);scheduleCompany(c);}
   else c.contracts.push({id:1,...a});
   delete m.trainingPlanks;
  }
 }
 if(!sandbox)lumberTick();
}
function lumberTick(){
 if(sandbox||lumberIndex<0)return;
 companyTick(grid[lumberIndex],lumberIndex,lumberProducts);
}
function verticeTick(){
 if(!sandbox&&robotics&&unlocked(verticeIndex)&&clock>=robotics.company.next)companyTick(robotics,verticeIndex,companyCatalogs.vertice.buys);
}
function atlasTick(){
 if(!sandbox&&builder&&unlocked(atlasIndex)&&clock>=builder.company.next)companyTick(builder,atlasIndex,companyCatalogs.atlas.buys);
}
function atlasOrder(){
 return !builder||sandbox?null:companyOrder(builder,atlasIndex,companyCatalogs.atlas.buys);
}
function nexusTick(){
 if(!sandbox&&petro&&unlocked(nexusIndex)&&clock>=petro.company.next)companyTick(petro,nexusIndex,companyCatalogs.nexus.buys);
}
function nexusOrder(){
 return !petro||sandbox?null:companyOrder(petro,nexusIndex,companyCatalogs.nexus.buys);
}
function infinTick(){
 if(!sandbox&&powerSite&&unlocked(infinIndex)&&clock>=powerSite.company.next)companyTick(powerSite,infinIndex,companyCatalogs.infin.buys);
}
// A FERRUM não tem docas: o que chega por esteira é recebido na Expedição da região dela.
function ferrumTick(){
 if(!sandbox&&ferrumSite&&unlocked(ferrumIndex)&&clock>=ferrumSite.company.next)companyTick(ferrumSite,ferrumIndex,companyCatalogs.ferrum.orders);
}
function ferrumOrder(){
 return !ferrumSite||sandbox?null:companyOrder(ferrumSite,ferrumIndex,companyCatalogs.ferrum.buys);
}
function infinOrder(){
 return !powerSite||sandbox?null:companyOrder(powerSite,infinIndex,companyCatalogs.infin.buys);
}
// Credita a carga que já entrou nas docas para este contrato.
function settleArriving(m,a){
 const n=reserved(m,a);if(!n)return;
 m.transit=m.transit.filter(t=>t.contract!==a.id);creditDelivery(m,a,n,'auto');
}
// Sem outro contrato, uma oferta já aberta aparece no lugar da mensagem, como na próxima atualização.
const closedStatus=(m,text)=>{m.status=!m.company.contracts.length&&m.company.offer?'Encomenda disponível':text;};
// Especiais e narrativos ficam para sempre. A 0.3.100 não gravava special: lá, o lote integral
// sem bônus nem prazo é o que distingue os do capítulo.
const keptRecord=r=>!!r.special||!!r.order||(!r.partial&&!r.bonus&&!r.type);
// Guarda o contrato encerrado: as condições aceitas e o desfecho. O que foi pago sai delas. Um
// recorrente gera um registro só, com o total de ciclos entregues.
function recordContract(c,a,result,lost=0){
 const {id,product,quantity,reward,partial,bonus,type,special,order,at}=a,recurring=type==='recurring',done=a.delivered===quantity;
 const text=contractText(a),list=c.history??=[];
 // Dos recorrentes aceitos antes do histórico, a reputação dos ciclos anteriores é desconhecida.
 const rep=recurring&&at===undefined?undefined:(a.gained||0)-lost;
 list.push({id,product,quantity,reward,...(partial?{partial}:{}),...(bonus?{bonus}:{}),...(type?{type}:{}),...(special?{special}:{}),...(order?{order}:{}),
  ...(text?{description:text}:{}),delivered:recurring&&done||!partial&&!done?0:a.delivered,
  ...(recurring?{cycles:a.cycle-(done?0:1)}:{}),...(rep===undefined?{}:{rep}),...(at===undefined?{}:{at}),end:clock,result});
 let extra=list.filter(r=>!keptRecord(r)).length-contractHistoryRules.limit;
 if(extra>0)c.history=list.filter(r=>keptRecord(r)||extra--<=0);
}
// Texto original da encomenda. As aceitas antes do histórico não o têm no save.
const contractText=a=>a?.description??(a?.order&&specialOrders.find(d=>d.id===a.order)?.description)??'';
// Registros da empresa, do mais novo ao mais antigo. Não expõe a origem da encomenda.
// earlier: conclusões sem registro, de versões anteriores ou já descartadas.
function contractHistory(key,{result,product,offset=0,limit=contractHistoryRules.page}={}){
 const c=!sandbox&&companySite(key)?.m?.company;if(!c)return null;
 const saved=c.history??[],all=[...saved],intro=key==='timber'&&introRecord();
 if(intro){const next=all.findIndex(r=>r.end>(intro.end??-1));all.splice(next<0?all.length:next,0,intro);}
 const found=all.filter(r=>(!result||r.result===result)&&(!product||r.product===product)).reverse();
 const count=r=>r.cycles??(r.result==='done'?1:0);
 return {total:found.length,products:[...new Set(all.map(r=>r.product))],
  earlier:Math.max(0,c.completed-[...saved.map(count),...c.contracts.map(a=>(a.cycle||1)-1)].reduce((a,b)=>a+b,0)),
  records:found.slice(offset,offset+limit).map(r=>({serial:r.id,product:r.product,quantity:r.quantity,reward:r.reward,
   type:r.type??'common',description:r.description??'',note:contractNote(key,r.id),result:r.result,cycles:r.cycles??null,
   delivered:(r.cycles||0)*r.quantity+r.delivered,paid:(r.cycles||0)*(r.reward+(r.bonus||0))+contractPaid(r,r.delivered),
   bonus:count(r)*(r.bonus||0),rep:r.rep??null,accepted:r.at??null,ended:r.end??null}))};
}
// O primeiro pedido da TIMBER vive em timberIntro, e o registro sai dele: vale também para quem
// o concluiu em versões anteriores, sem as datas. Os contratos da empresa começam no número 1.
function introRecord(){
 if(timberIntro?.delivered!==INTRO_TIMBER_COUNT)return null;
 return {id:0,product:'plank',quantity:INTRO_TIMBER_COUNT,reward:INTRO_TIMBER_PAY,description:'Primeira encomenda da TIMBER.',
  delivered:INTRO_TIMBER_COUNT,rep:INTRO_TIMBER_REP,at:timberIntro.at,end:timberIntro.end,result:'done'};
}
const contractResults=['done','cancelled','late'];
function validHistory(c,count){
 if(c.history===undefined)return true;
 const list=c.history,text=t=>t===undefined||typeof t==='string'&&t!=='';
 return Array.isArray(list)&&new Set([...list,...c.contracts,c.offer].filter(Boolean).map(r=>r.id)).size===list.length+c.contracts.length+(c.offer?1:0)&&
  list.every(r=>r&&count(r.id)&&r.id<=c.serial&&Object.hasOwn(I,r.product)&&count(r.quantity)&&r.quantity>0&&count(r.reward)&&
   count(r.delivered)&&r.delivered<=r.quantity&&(r.partial===undefined||r.partial===true)&&(r.bonus===undefined||count(r.bonus))&&
   (r.type===undefined||['urgent','recurring'].includes(r.type))&&(r.type==='recurring'?count(r.cycles):r.cycles===undefined)&&
   (r.special===undefined||r.special===true)&&text(r.order)&&text(r.description)&&(r.rep===undefined||Number.isSafeInteger(r.rep))&&
   (r.at===undefined||count(r.at))&&count(r.end)&&contractResults.includes(r.result));
}
// Retira o contrato da lista. No lote integral, o que foi entregue e não pago volta ao inventário.
function closeContract(m,a,text,result,lost=0){
 recordContract(m.company,a,result,lost);
 m.company.contracts=m.company.contracts.filter(b=>b!==a);
 const returned=a.partial?0:a.delivered;
 inv[a.product]+=returned;closedStatus(m,text);return returned;
}
function loseReputation(c,n){
 const lost=Math.min(c.rep,n);c.rep-=lost;return lost;
}
// Encerra urgentes e ciclos vencidos. O que já foi pago fica com o jogador; sem conclusão,
// não há bônus nem reputação. late fica gravado no contrato: os aceitos sem ele não perdem.
function contractDeadlines(){
 if(sandbox)return;
 for(const m of contractors())for(const a of [...m?.company?.contracts??[]]){
  if(a.end===undefined||clock<a.end)continue;
  settleArriving(m,a); // saiu da esteira antes do fim do prazo
  if(!m.company.contracts.includes(a)||clock<a.end)continue;
  const lost=loseReputation(m.company,a.late||0);
  closeContract(m,a,'Prazo encerrado','late',lost);
  contractEvent(m,{kind:'late',product:a.product,lost});
 }
}
const companyDoor=m=>m===grid[lumberIndex]?lumberIndex:m===robotics?verticeIndex:m===powerSite?infinIndex:m===petro?nexusIndex:m===builder?atlasIndex:ferrumIndex;
// Contrato aceito pelo identificador; sem ele, o primeiro da fila.
function findContract(key,id){
 const m=!sandbox&&companySite(key)?.m,list=m?.company?.contracts??[];
 return {m,a:id===undefined?list[0]:list.find(a=>a.id===id)};
}
// Renovação do contrato recorrente. Desligada entre dois ciclos, encerra o contrato na hora.
function setContractRenewal(key,renew,id){
 const {m,a}=findContract(key,id);
 if(a?.type!=='recurring'||typeof renew!=='boolean')return false;
 a.renew=renew;
 if(!renew&&!contractOpen(a))closeContract(m,a,'Fornecimento encerrado','done');
 return true;
}
// Leva o contrato ao início da fila de entregas.
function prioritizeContract(key,id){
 const {m,a}=findContract(key,id);if(id===undefined||!a)return false;
 m.company.contracts=[a,...m.company.contracts.filter(b=>b!==a)];return true;
}
// Desistência: perde um pouco de reputação e mantém o que já foi pago. Entre dois ciclos não há
// entrega devida, então não há perda.
const cancelLoss=a=>contractOpen(a)?contractRule(a).cancelReputation:0;
function cancelContract(key,id){
 const {m,a}=findContract(key,id);if(id===undefined||!a)return {ok:false,reason:'Encomenda não encontrada'};
 settleArriving(m,a);
 if(!m.company.contracts.includes(a))return {ok:false,reason:'A encomenda acabou de ser concluída'};
 // A carga que chegava pode ter fechado o ciclo: aí nada fica devendo, como ao desligar a renovação.
 const open=contractOpen(a),lost=loseReputation(m.company,cancelLoss(a));
 postponeStory(m.company,a);keepStoryPart(m.company,a);
 const returned=open?closeContract(m,a,'Encomenda cancelada','cancelled',lost):closeContract(m,a,'Fornecimento encerrado','done');
 return {ok:true,lost,returned};
}
function setDeliveryPriority(key,priority){
 const {m}=findContract(key);
 if(!m?.company||!m.company.contracts||!companyKey(m)||!Object.hasOwn(deliveryPriorities,priority))return false;
 delete m.company.mix;
 if(priority==='contracts')delete m.company.priority;else m.company.priority=priority;
 return true;
}
// true quando a próxima unidade da esteira cabe aos contratos, conforme a prioridade.
function contractTurn(c){
 const share=deliveryPriorities[c.priority??'contracts'];
 if(share>=1||share<=0)return share>=1;
 const mix=Math.round(((c.mix||0)+share)*1e6)/1e6,turn=mix>=1;
 c.mix=turn?mix-1:mix;return turn;
}
function companyTick(m,index,products){
 const c=m.company;
 const open=unlocked(index),tier=companyTier(c.rep);
 if(!contractsOpen()){if(!c.contracts.length)m.status='Compra permanente';return;}
 if(c.offer&&open){
  c.offer.end??=offerEnd(tier);
  if(clock>=c.offer.end){postponeStory(c,c.offer);scheduleCompany(c);}
 }
 // No começo, só uma empresa liberada oferece contrato por vez.
 const busy=!c.offer&&!contractsRegular()&&open&&[[grid[lumberIndex],lumberIndex],[robotics,verticeIndex],[powerSite,infinIndex],[petro,nexusIndex],[builder,atlasIndex],[ferrumSite,ferrumIndex]].some(([o,i])=>o!==m&&o?.company?.offer&&unlocked(i));
 if(!c.offer&&clock>=c.next&&!busy){
  c.offer=storyOffer(m,products,tier)??specialOffer(m,products,tier)??generatedOffer(c,products,tier);
  if(c.offer){c.last=c.offer.product;c.offer.end=open?offerEnd(tier):null;}
  else scheduleCompany(c); // nada ao alcance do jogador ainda
 }
 if(!c.contracts.length)m.status=c.offer?'Encomenda disponível':m===grid[lumberIndex]?'Compra permanente':'Aguardando encomenda';
}
// Sorteio entre produtos habituais, com mais chance para o que o jogador mais fabrica e para o
// que tem mais máquinas instaladas.
function usualProduct(list){
 if(list.length<2)return list[0];
 const {productionWeight,capacityWeight}=offerRules,share=values=>{const top=Math.max(...values);return values.map(n=>top?n/top:0);};
 const made=share(list.map(k=>produced[k]||0)),lots=share(list.map(capacityLot));
 const weights=list.map((k,i)=>1+productionWeight*made[i]+capacityWeight*lots[i]);
 let draw=Math.random()*weights.reduce((a,b)=>a+b,0);
 return list.find((k,i)=>(draw-=weights[i])<0)??list.at(-1);
}
// Oferta procedural: comum, urgente ou recorrente. Só pede o que está ao alcance: primeiro o que
// o jogador já consegue fabricar; sem nada assim, o que faria com máquinas já à venda para ele.
function generatedOffer(c,products,tier){
  const {basePool,poolPerTier,minLot,lotStep,lotSteps,lotPerTier}=contractRules;
  let ready=products.filter(producible());
  if(!ready.length)ready=products.filter(producible(true));
  if(!ready.length)return null;
  // Os produtos novos se abrem com a reputação e as conclusões; os habituais valem sempre.
  const pool=ready.slice(0,Math.max(basePool+Math.ceil(tier*poolPerTier),basePool+c.completed));
  const i=pool.indexOf(c.last),others=pool.slice(i+1).concat(pool.slice(0,Math.max(0,i)));
  const usual=ready.filter(k=>produced[k]>0||capacityLot(k)>0),made=usual.filter(k=>produced[k]>0);
  const known=usual.filter(k=>k!==c.last),fresh=others.filter(k=>!usual.includes(k)),type=offerType(c.rep,made);
  let product;
  if(type!=='common')product=usualProduct(made.length>1?made.filter(k=>k!==c.last):made);
  else if(!usual.length)product=others[0]??pool[i]; // nada fabricado ainda: segue o catálogo
  else if(fresh.length&&(!known.length||Math.random()<offerRules.exploreChance))
   product=fresh[fresh.length>1?Math.floor(Math.random()*fresh.length):0];
  else product=usualProduct(known.length?known:usual);
  const quantity=minLot+lotStep*Math.floor(Math.random()*lotSteps)+Math.min(tier*lotPerTier,capacityLot(product));
  const timed=type!=='common',reward=Math.round(companyPay(product,quantity,tier)*(1+(contractTypes[type].rewardBonus||0)));
  const late=contractTypes[type].lateReputation;
  return {id:++c.serial,product,quantity,reward,...contractTerms(type,reward),
   ...(timed?{type,duration:contractDuration(type,product,quantity)}:{}),...(late?{late}:{})};
}
const doneOrders=()=>new Set(companySitesList().flatMap(q=>q.done??[]));
// Requisitos de uma encomenda predefinida na empresa m. ready: o que o jogador consegue fabricar.
function specialReady(m,{id,product,repeat,requires:{reputation=0,completed=0,projects:needs=[],produced:made={},contracts:before=[],told={}}={}},ready,finished=doneOrders()){
 const c=m.company;
 return (repeat||!c.done?.includes(id))&&!c.contracts.some(a=>a.order===id)&&
  c.rep>=reputation&&c.completed>=completed&&needs.every(p=>projects.has(p))&&Object.entries(made).every(([k,n])=>produced[k]>=n)&&
  before.every(q=>finished.has(q))&&
  Object.entries(told).every(([key,n])=>storyOrders.filter(d=>finished.has(d.id)&&(key==='any'||d.tells?.includes(+key))).length>=n)&&ready(product);
}
// As condições são as das encomendas comuns, para a oferta não se distinguir das outras.
function presetOffer(c,{id:order,product,quantity,description,rewardBonus=0,partial,completionBonus},tier){
 // Retomada de uma cancelada: só o que falta, com o acréscimo proporcional.
 const {minLot,lotStep}=contractRules,rest=Math.max(0,quantity-(c.part?.[order]||0));
 const lot=rest===quantity?quantity:Math.max(minLot,lotStep*Math.ceil(rest/lotStep));
 const reward=Math.round(companyPay(product,lot,tier)*(1+rewardBonus*Math.min(1,rest/lot)));
 return {id:++c.serial,product,quantity:lot,reward,special:true,order,description,
  ...contractTerms('common',reward,{...(partial===undefined?{}:{partial}),...(completionBonus===undefined?{}:{completionBonus})})};
}
// Encomenda predefinida com os requisitos atendidos, ou null. Não sorteia sem candidatas.
function specialOffer(m,products,tier){
 const c=m.company,key=companyKey(m),ready=producible();
 const open=specialOrders.filter(d=>!d.story&&!d.retired&&d.company===key&&products.includes(d.product)&&specialReady(m,d,ready));
 if(!open.length||Math.random()>=contractTypes.special.chance)return null;
 return presetOffer(c,open[Math.floor(Math.random()*open.length)],tier);
}
// Número fixo entre 0 e 1 para um texto, para o mapa decidir o sorteio sem gravar nada.
function textDraw(text){
 let h=2166136261;for(let i=0;i<text.length;i++)h=Math.imul(h^text.charCodeAt(i),16777619);
 h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return (((h^h>>>16)>>>0)+.5)/2**32;
}
// Próxima encomenda da história: sorteia a empresa e, nela, o pedido. Depende do mapa, do que o
// jogador produz e do que já concluiu; não da ordem em que as empresas são atualizadas nem de
// quantos pedidos cada uma tem.
function nextStory(){
 const ready=producible(),finished=doneOrders(),told=storyOrders.filter(d=>finished.has(d.id));
 const map=(publicRoads?.sites??[]).map(p=>p.x+','+p.z).join(';')+'|'+lumberIndex+'|'+told.length+'|';
 const firms=new Map(),made=d=>produced[d.product]>0;
 for(const d of storyOrders){
  const m=companyEntity(d.company);
  if(m?.company&&unlocked(companyDoor(m))&&clock>=(m.company.wait?.[d.id]??0)&&specialReady(m,d,ready,finished))firms.set(d.company,[...firms.get(d.company)??[],d]);
 }
 const draw=(list,id,weight)=>{
  let best,score=Infinity;
  for(const x of list){const s=-Math.log(textDraw(map+id(x)))/weight(x);if(s<score){best=x;score=s;}}
  return best;
 };
 // Quem já pediu mais vezes dá lugar às outras.
 const key=draw([...firms.keys()],k=>k,k=>(firms.get(k).some(made)?storyRules.producedWeight:1)/(1+told.filter(d=>d.company===k).length));
 const list=firms.get(key)??[];
 return draw(list.some(made)?list.filter(made):list,d=>d.id,()=>1)??null;
}
function storyOffer(m,products,tier){
 if(!storyOrders.length)return null;
 const c=m.company,list=companySitesList();
 if(list.reduce((n,q)=>n+q.completed,0)<storyRules.minCompleted||contractors().filter(q=>q?.company&&unlocked(companyDoor(q))).length<storyRules.minCompanies||
    list.some(q=>q.offer&&storyOrders.some(d=>d.id===q.offer.order)||q.storyAt!==undefined&&clock<q.storyAt+storyRules.gapTicks))return null;
 const next=nextStory();
 if(!next||next.company!==companyKey(m)||!products.includes(next.product)||Math.random()>=storyRules.chance)return null;
 c.storyAt=clock;return presetOffer(c,next,tier);
}
// Pistas das encomendas predefinidas já concluídas, para uso futuro da investigação. Sai do que
// está no save, então vale também para o que foi concluído antes de alguém consultar.
function contractClues(){
 const done=doneOrders();
 return specialOrders.filter(d=>d.clue&&done.has(d.id)).map(d=>d.clue);
}
function lumberOrder(){
 if(lumberIndex<0||sandbox)return null;
 return companyOrder(grid[lumberIndex],lumberIndex,lumberBuys);
}
function firstTimberOrder(){
 if(sandbox||!publicRoads?.timber||lumberIndex<0||!contractsOpen())return null;
 const m=grid[lumberIndex]?.company;
 if(!m||(!timberIntro&&(unlocked(lumberIndex)||m.completed||m.contracts.length)))return null;
 const index=introShipIndex??=grid.findIndex((q,i)=>q?.type==='shiplarge'&&regionAt(i)?.id===4);
 if(index<0||!unlocked(index))return null;
 const delivered=timberIntro?.delivered??0;
 return {index,product:'plank',quantity:INTRO_TIMBER_COUNT,reward:INTRO_TIMBER_PAY,gain:INTRO_TIMBER_REP,
  accepted:!!timberIntro,completed:delivered===INTRO_TIMBER_COUNT,delivered};
}
function acceptFirstTimberOrder(){
 if(timberIntro||!firstTimberOrder())return false;
 timberIntro={delivered:0,at:clock};return true;
}
function receiveFirstTimber(i,k,dry){
 if(!timberIntro||k!=='plank'||timberIntro.delivered>=INTRO_TIMBER_COUNT||firstTimberOrder()?.index!==i)return false;
 if(dry)return true;
 tally(activity.delivered.auto,k);
 if(++timberIntro.delivered===INTRO_TIMBER_COUNT){
  cash+=INTRO_TIMBER_PAY;timberIntro.end=clock;
  const c=grid[lumberIndex].company;c.rep=Math.min(100,c.rep+INTRO_TIMBER_REP);
  eterStory.record('contract','timber');
 }
 return true;
}
function verticeOrder(){
 if(!robotics||sandbox)return null;
 return companyOrder(robotics,verticeIndex,companyCatalogs.vertice.buys);
}
function contractView(m,a,accepted){
 const c=m.company;
 return {serial:a?.id??c.serial,accepted,product:a?.product,quantity:a?.quantity,reward:a?.reward,
  partial:!!a?.partial,bonus:a?.bonus||0,paid:accepted?contractPaid(a,a.delivered):0,
  delivered:accepted?a.delivered:0,gain:a?Math.min(100-c.rep,companyGain(a)):0,
  type:a?.type??'common',duration:a?.duration??null,deadline:accepted?a.end??null:null,
  open:!accepted||contractOpen(a),start:accepted?a.start??null:null,cycle:accepted?a.cycle??1:1,renew:accepted&&!!a.renew,
  description:contractText(a),note:a?contractNote(companyKey(m),a.id):'',
  cycles:accepted&&a.type==='recurring'?a.cycle-1:0,
  late:a?.late||0,cancelLoss:a?Math.min(c.rep,cancelLoss(a)):0,end:accepted?null:a?.end??null};
}
// Os campos do topo descrevem o primeiro contrato da fila ou, sem nenhum, a oferta.
function companyOrder(m,index,buys){
 const c=m.company,tier=companyTier(c.rep),contracts=c.contracts.map(a=>contractView(m,a,true));
 const available=contractsOpen(),offer=available&&c.offer?contractView(m,c.offer,false):null;
 return {index,available,completed:c.completed,rep:c.rep,tier,level:reputationLevels[tier].name,buys,
  recurringReputation:contractTypes.recurring.minReputation,next:c.next,locked:!unlocked(index),
  priority:c.priority??'contracts',
  ...(contracts[0]??offer??contractView(m,null,false)),contracts,offer};
}
// Explicit chapter request: small lot, normal payment, no deadline after acceptance.
// It joins the other contracts; any of them can also recover the record.
function eterRequest(){
 const s=eterStory.status(),c=s.current;
 if(!s.enabled||s.ready||c?.kind!=='contract')return null;
 const m={timber:grid[lumberIndex],vertice:robotics,nexus:petro,infin:powerSite,atlas:builder}[c.id];
 // Contratos do capítulo aceitos em versões anteriores não têm special.
 if(!m?.company||!regions[c.region].owned||m.company.contracts.some(a=>!a.order&&(a.special||(!a.partial&&a.product===c.orderProduct))))return null;
 return {m,product:c.orderProduct};
}
function acceptEterOrder(){
 const request=eterRequest();if(!request)return false;
 const {m,product}=request,c=m.company,quantity=20,reward=companyPay(product,quantity,companyTier(c.rep));
 c.contracts.push({id:++c.serial,product,quantity,reward,...contractTerms('special',reward),special:true,delivered:0,at:clock});
 m.status='Aguardando entrega';return true;
}
function decideCompany(m,index,serial,accept){
 if(sandbox||!m||!unlocked(index))return false;
 const c=m.company,a=c.offer;
 if(!a||(serial!==undefined&&serial!==a.id)||(a.end!=null&&clock>=a.end))return false;
 if(accept){
  const {end,...terms}=a,contract={...terms,delivered:0,at:clock};
  if(a.type)contract.end=clock+a.duration;
  if(a.type==='recurring')Object.assign(contract,{start:clock,cycle:1,renew:true});
  // Urgentes entram depois dos urgentes do início da fila; os demais, no fim.
  const i=a.type==='urgent'?c.contracts.findIndex(b=>b.type!=='urgent'):-1;
  c.contracts.splice(i<0?c.contracts.length:i,0,contract);
  m.status='Aguardando entrega';
 }else{
  postponeStory(c,a);
  if(!c.contracts.length)m.status=m===grid[lumberIndex]?'Compra permanente':'Aguardando encomenda';
 }
 scheduleCompany(c);
 return true;
}
function companyReceive(m,k){
 const a=nextContract(m,k);
 if(a)creditDelivery(m,a,1,'auto');else beltSale(m,k);
}
// Contrato que fica com a próxima unidade da esteira; undefined quando ela vai para a venda.
function nextContract(m,k){
 const a=contractFor(m,k);return a&&contractTurn(m.company)?a:undefined;
}
// Venda por esteira: preço de mercado, no mesmo caminho da Expedição, e a reputação da empresa.
function beltSale(m,k){
 market.enqueue(k,1,'auto',companyDoor(m));
 saleReputation(m,saleGain(k,1)*companySaleRules.beltReputation);
}
// Único ponto que avança e paga um contrato, para entregas por esteira e do inventário.
function creditDelivery(m,a,n,source){
 const c=m.company,k=a.product,before=a.delivered,paid=contractPaid(a,before);
 a.delivered+=n;tally(activity.delivered[source],k,n);
 m.status=I[k][0]+' · '+a.delivered+' / '+a.quantity;
 const done=a.delivered===a.quantity,total=contractPaid(a,a.delivered)-paid;
 cash+=total;
 if(a.partial||done){
  // No lote integral, o que já estava entregue veio por esteira e só entra nas vendas agora.
  const earlier=a.partial?0:before,row=salesByProduct[k]??={quantity:0,revenue:0,manual:0,auto:0};
  row.quantity+=n+earlier;row.auto+=earlier;row[source]+=n;row.revenue+=total;
 }
 if(!done)return total;
 const rep=c.rep,tier=companyTier(rep);
 if(a.order&&!c.done?.includes(a.order))(c.done??=[]).push(a.order);
 if(c.part){delete c.part[a.order];if(!Object.keys(c.part).length)delete c.part;}
 if(c.wait){delete c.wait[a.order];if(!Object.keys(c.wait).length)delete c.wait;}
 c.completed++;c.rep=Math.min(100,c.rep+companyGain(a));
 eterStory.record('contract',companyKey(m));
 contractEvent(m,{kind:'done',product:k,cycle:a.type==='recurring'?a.cycle:0,total:a.reward+(a.bonus||0),partial:!!a.partial,
  gained:c.rep-rep,completed:c.completed,level:companyTier(c.rep)>tier?reputationLevels[companyTier(c.rep)].name:''});
 a.gained=(a.gained||0)+c.rep-rep;
 if(a.type==='recurring'&&a.renew){
  // O próximo ciclo espera o fim deste período: adiantar o lote não acelera os pagamentos.
  a.cycle++;a.delivered=0;a.start=a.end;a.end+=a.duration;m.status='Ciclo concluído';
 }else{recordContract(c,a,'done');c.contracts=c.contracts.filter(b=>b!==a);closedStatus(m,'Encomenda concluída');}
 return total;
}
// O pátio da FERRUM se ajusta às construções em volta; este é o mesmo cálculo do cenário.
function ferrumLot(){
 const world={regions,grid,land,waterAt,fleet,idx,coords};
 const fit=selectFerrumFit(world,ferrumSite,publicRoads)||selectFerrumSign(world,ferrumSite,publicRoads);
 return [idx(ferrumSite.x,ferrumSite.z),...(fit?.lot??fit?.clear??[])];
}
// Comércio presencial: exige estar junto ao lote, mas não encomenda nem posse da região,
// para que extrair e vender à mão continue possível sem dinheiro.
const COMPANY_REACH=4;
const companyNames={timber:'TIMBER',ferrum:FERRUM_NAME,vertice:'VÉRTICE',infin:'INFIN ENERGY',nexus:NEXUS_NAME,atlas:ATLAS_NAME,aurora:AURORA_NAME};
const companyEntity=key=>({timber:grid[lumberIndex],ferrum:ferrumSite,vertice:robotics,infin:powerSite,nexus:petro,atlas:builder,aurora:station})[key]??null;
// Empresa presente neste mapa que vende k, ou null.
function sellerOf(k){
 const key=Object.keys(companyCatalogs).find(key=>companyCatalogs[key].sells.includes(k));
 return key&&companyEntity(key)?{key,name:companyNames[key]}:null;
}
// Estruturas que o jogador pode fazer com materiais. O Modo Teste constrói de graça.
const canHandBuild=(k,free=sandbox)=>TYPES.includes(k)&&(free||handmade.structures.includes(k)||!sellerOf(k)&&!isStationType(k));
const canHandCraft=k=>I[k]?handmade.items.includes(k):canHandBuild(k);
// Kits que faltam para n unidades que só existem à venda; 0 quando dá para fazer à mão.
const kitsMissing=(k,n)=>canHandBuild(k)?0:Math.max(0,n-(kit[k]||0));
// Categorias de armazenamento só são vendidas com o projeto técnico já desbloqueado.
const sellProject=k=>isDepotType(k)&&storageProjects.includes(projectOf(k)?.id)&&!fabricationUnlocked(k)?projectOf(k):null;
const buyReason=(k,n=1)=>sellProject(k)?'Exige o projeto '+sellProject(k).name:isStationType(k)?'Faça '+(n>1?n+' kits de ':'o kit de ')+N[k]+' na fabricadora'+(fabricationUnlocked(k)?'':', com o projeto '+projectOf(k).name):'Compre '+(n>1?n+' × ':'')+(N[k]||k)+' na '+sellerOf(k).name+
 (fabricationUnlocked(k)&&grid.some(m=>m?.type==='fabricator')?' ou faça o kit na fabricadora':'');
// Todas as formas de obter uma estrutura, para as telas mostrarem o mesmo caminho.
// reputation: o que ainda falta alcançar na empresa, ou 0. project: null nos kits básicos.
function equipmentRoutes(k){
 const seller=sellerOf(k),required=exclusiveEquipment[k]||0,project=projectOf(k);
 return {handmade:canHandBuild(k,false),seller,
  reputation:seller&&(companyEntity(seller.key).company?.rep??0)<required?required:0,
  fabricator:Object.hasOwn(fabricatorRules.equipment,k)?{unlocked:fabricationUnlocked(k),project}:null};
}
function companySite(key){
 const [m,lot]=key==='timber'?[grid[lumberIndex],()=>publicRoads?.timber?.lot??lumberCells(lumberIndex%W,Math.floor(lumberIndex/W))]:
  key==='vertice'?[robotics,()=>vertice.lot]:key==='nexus'?[petro,()=>nexus.lot]:
  key==='infin'?[powerSite,()=>infin.lot]:key==='atlas'?[builder,()=>atlas.lot]:
  key==='aurora'?[station,()=>aurora.lot]:key==='ferrum'?[ferrumSite,ferrumLot]:[];
 return m?{m,lot:lot(),...companyCatalogs[key]}:null;
}
// companyGain por unidade diminui com o lote; 180 é o maior e o menos generoso.
const saleGain=(k,n)=>n*companySaleRules.reputationShare*companyGain({product:k,quantity:180})/180;
function companyTrade(key,position=null){
 const site=!sandbox&&companySite(key);
 if(!site)return null;
 const near=!!position&&[...site.lot].some(i=>{
  const p=coords(i);return Math.hypot(p.x-position.x,p.z-position.z)<=COMPANY_REACH;
 });
 const {rep,saleRep=0,contracts}=site.m.company??newCompany(),tier=companyTier(rep);
 return {near,rep,tier,level:reputationLevels[tier].name,saleRep,ordered:contracts.map(a=>a.product),products:site.buys.map(k=>({product:k,stock:inv[k]||0,
  price:market.quote(k).unitPrice,base:I[k][2]})),
  equipment:site.sells.map(k=>({product:k,stock:(I[k]?inv:kit)[k]||0,base:costOf(k),
   required:exclusiveEquipment[k]||0,project:sellProject(k)?.name??null,locked:rep<(exclusiveEquipment[k]||0)||!!sellProject(k)}))};
}
// Centro do lote, para a câmera e o treinamento.
function companySpot(key){
 const lot=[...(companySite(key)?.lot??[])].map(coords);
 return lot.length?{x:lot.reduce((s,p)=>s+p.x,0)/lot.length,z:lot.reduce((s,p)=>s+p.z,0)/lot.length}:null;
}
// Balcão: um ponto do lote, usado quando o jogador negocia pelo mapa.
function companyCounter(key){
 const [first]=companySite(key)?.lot??[];return first===undefined?null:coords(first);
}
// Preço de mercado com o desconto do nível de reputação do jogador na empresa.
function companyPrice(key,k,n){
 const tier=companyTier(companyEntity(key)?.company?.rep??0);
 return Math.ceil(market.purchase(k,n,costOf(k))*(1-reputationLevels[tier].discount));
}
// Benefícios atuais e do próximo nível, para a interface.
function companyReputation(key){
 const site=!sandbox&&companySite(key);if(!site)return null;
 const rep=site.m.company?.rep??0,tier=companyTier(rep);
 const next=reputationLevels[tier+1],from=reputationLevels[tier].rep;
 return {rep,tier,...reputationLevels[tier],rep,
  next:next?{...next,unlocks:site.sells.filter(k=>exclusiveEquipment[k]>from&&exclusiveEquipment[k]<=next.rep),
   projects:projects.list().filter(p=>!p.unlocked&&p.offer?.company===key&&p.offer.reputation>from&&p.offer.reputation<=next.rep).map(p=>p.name)}:null};
}
// Preço da loja com desconto, e a mesma pressão de demanda; máquinas entram no inventário como kits.
function buyFromCompany(key,k,n,position){
 const trade=companyTrade(key,position);
 if(!trade)return {ok:false,reason:'Empresa indisponível'};
 if(!trade.near)return {ok:false,reason:'Vá até a empresa para comprar'};
 const item=trade.equipment.find(p=>p.product===k);
 if(!item)return {ok:false,reason:'A empresa não vende este produto'};
 if(trade.rep<item.required)return {ok:false,reason:'Requer '+item.required+' de reputação na empresa'};
 if(item.project)return {ok:false,reason:'Requer o projeto '+item.project};
 if(!Number.isSafeInteger(n)||n<1)return {ok:false,reason:'Quantidade inválida'};
 const total=companyPrice(key,k,n);
 return acquire(k,n,total)?{ok:true,total}:{ok:false,reason:'Saldo insuficiente'};
}
// Projetos vendidos pela empresa. A compra é única e o desbloqueio, permanente.
const projectPrice=(key,offer)=>Math.ceil(offer.price*(1-reputationLevels[companyTier(companyEntity(key)?.company?.rep??0)].discount));
function companyProjects(key,position=null){
 const trade=companyTrade(key,position);if(!trade)return [];
 return projects.list().filter(p=>p.offer?.company===key).map(p=>({id:p.id,name:p.name,unlocked:p.unlocked,price:projectPrice(key,p.offer),
  reason:p.unlocked?'Projeto já desbloqueado':requirementReason(p.id)??(trade.rep<p.offer.reputation?'Requer '+p.offer.reputation+' de reputação na empresa':null)}));
}
function buyProject(key,id,position){
 const trade=companyTrade(key,position);
 if(!trade)return {ok:false,reason:'Empresa indisponível'};
 if(!trade.near)return {ok:false,reason:'Vá até a empresa para comprar'};
 const item=companyProjects(key,position).find(p=>p.id===id);
 if(!item)return {ok:false,reason:'A empresa não vende este projeto'};
 if(item.reason)return {ok:false,reason:item.reason};
 if(cash<item.price)return {ok:false,reason:'Saldo insuficiente'};
 cash-=item.price;projects.unlock(id);
 // A pesquisa do mesmo projeto perde a razão de ser: devolve o que não foi consumido.
 for(const m of grid)if(isLab(m)&&m.research?.id===id)stopResearch(m);
 return {ok:true,total:item.price};
}
const saleEstimate=(k,n)=>({total:market.estimate(k,n,clock),reputation:saleGain(k,n)});
function sellToCompany(key,k,n,position){
 const trade=companyTrade(key,position);
 if(!trade)return {ok:false,reason:'Empresa indisponível'};
 if(!trade.near)return {ok:false,reason:'Vá até a empresa para vender'};
 if(!trade.products.some(p=>p.product===k))return {ok:false,reason:'A empresa não compra este produto'};
 if(!Number.isSafeInteger(n)||n<1)return {ok:false,reason:'Quantidade inválida'};
 const {total,reputation}=saleEstimate(k,n);
 if(!sell(k,n))return {ok:false,reason:'Estoque insuficiente'};
 return {ok:true,total,gained:saleReputation(companySite(key).m,reputation)};
}
// rep continua inteiro no save; a fração aguarda em saleRep.
function saleReputation(m,reputation){
 const c=m.company??=newCompany(),before=c.rep;
 const sum=Math.round(((c.saleRep||0)+reputation)*1e6)/1e6,whole=Math.floor(sum);
 c.rep=Math.min(100,before+whole);
 c.saleRep=c.rep===100?0:Math.round((sum-whole)*1e6)/1e6;
 return c.rep-before;
}
// Entrega do inventário para uma encomenda ativa, junto à empresa. Independe da venda: usa a
// condição do contrato e nunca passa do que falta, descontada a carga que já entra nas docas.
// Sem id, atende o primeiro contrato da fila que esteja recebendo.
function companyDelivery(key,position=null,id){
 const trade=companyTrade(key,position),m=trade&&companySite(key).m;
 const a=m?.company?.contracts.find(a=>contractOpen(a)&&(id===undefined||a.id===id));
 if(!a)return null;
 const transit=reserved(m,a),remaining=a.quantity-a.delivered-transit,stock=inv[a.product]||0;
 return {near:trade.near,id:a.id,product:a.product,partial:!!a.partial,transit,remaining,stock,
  max:a.partial?Math.min(stock,remaining):!transit&&stock>=remaining?remaining:0,
  payment:n=>contractPaid(a,a.delivered+n)-contractPaid(a,a.delivered)};
}
function deliverToCompany(key,n,position,id){
 const d=companyDelivery(key,position,id);
 if(!d)return {ok:false,reason:findContract(key,id).a?'O próximo ciclo ainda não começou':'Nenhuma encomenda ativa nesta empresa'};
 if(!d.near)return {ok:false,reason:'Vá até a empresa para entregar'};
 if(!Number.isSafeInteger(n)||n<1)return {ok:false,reason:'Quantidade inválida'};
 if(n>d.remaining)return {ok:false,reason:'A encomenda só precisa de mais '+d.remaining};
 if(d.stock<n)return {ok:false,reason:'Estoque insuficiente'};
 if(!d.partial&&d.transit)return {ok:false,reason:'Aguarde a carga que está entrando na empresa'};
 if(!d.partial&&n<d.remaining)return {ok:false,reason:'Esta encomenda exige os '+d.remaining+' itens que faltam de uma vez'};
 const {m,a}=findContract(key,d.id),before=m.company.completed;
 inv[d.product]-=n;
 const total=creditDelivery(m,a,n,'manual');
 return {ok:true,product:d.product,total,completed:m.company.completed>before};
}
function inputPort(raw,travel,k=null,fromArm=false){
 const dock=infin?.inputs.get(raw)??nexus?.inputs.get(raw)??atlas?.inputs.get(raw);
 if(dock){
  const site=atlas?.inputs.has(raw)?builder:nexus?.inputs.has(raw)?petro:powerSite;
  if(travel!==dock.dir||fromArm||!unlocked(raw))return false;
  if(k===null)return true;
  return !sandbox&&!site.transit.some(t=>t.dock===dock.id)&&companyCatalogs[companyKey(site)].buys.includes(k);
 }
 const port=vertice?.inputs.get(raw);
 if(port)return travel===port.dir&&unlocked(raw)&&(k===null||(!sandbox&&companyCatalogs.vertice.buys.includes(k)));
 const i=anchor(raw),m=grid[i];if(!unlocked(raw)||!m||m.type==='part')return false;
 if(isWorkshop(m)){
  if(travel!==m.dir||(k!==null&&!workshopMaterials.has(k)))return false;
  return workshopInputs[m.dir].some(p=>raw===i+p.x+p.z*W);
 }
 if(m.type==='lumberyard'){
  if(sandbox||(k!==null&&!lumberBuys.includes(k)))return false;
  const p=coords(raw),q=coords(i);
  return timberAcceptsSide(p.x-q.x,p.z-q.z,travel);
 }
 if(m.type==='shiplarge'){
  const p=coords(raw),q=coords(i),x=p.x-q.x,z=p.z-q.z;
  return (travel===0&&x===0)||(travel===2&&x===2)||(((travel===1&&z===0)||(travel===3&&z===1))&&x!==1);
 }
 if(m.type==='tunnel')return m.role==='in'&&travel===m.dir;
 if(m.type==='hydrogenfurnace')return travel===m.dir&&(k===null||k==='crushed');
 if(fluidMachine(m)||m.type==='vent')return false;
 if(['split','merge'].includes(m.type))return travel===m.dir&&(raw===i||raw===side(i,m.dir,m.flip))&&(m.type!=='merge'||k===null||junctionAllows(m,0,k));
 if(isSmart(m)){
  const j=smartPortIndex(i,m,raw,travel,'inputs'),port=m.inputs?.[j];
  if(j<0)return false;
  return k===null||smartRuns(m)&&(!port||port.enabled&&(port.filter==='all'||port.filter===k))&&(m.filter==='all'||m.filter===k);
 }
 if(isPassive(m)){const p=coords(raw),q=coords(i);return passiveAccepts(m,p.x-q.x,p.z-q.z,travel,k,fromArm);}
 if(m.type==='advgenerator'||isIntake(m)){
  const p=coords(raw),q=coords(i),x=p.x-q.x,z=p.z-q.z;
  if(!((travel===0&&x===0)||(travel===2&&x===1)||(travel===1&&z===0)||(travel===3&&z===1)))return false;
 }
 if((!fromArm||isIntake(m))&&travel===(m.dir+2)%4)return false;
 if(isIntake(m))return k===null||(planning||m.electricOn)&&intakeAccepts(m).includes(k)&&(m.filter==='all'||m.filter===k);
 if(m.type==='belt')return true;
 if(isGenerator(m))return k===null||Object.prototype.hasOwnProperty.call(fuel,k);
 if(!productive(m))return false;
 if(ELECTRIC_BASE[m.type]||m.type==='fabricator'){
  if(extract(m))return false;
  const base=baseType(m.type),side=(travel-m.dir+4)%4;
  if(['assembler','blast','crusher','rolling','drawing','forming','saw'].includes(base)&&side!==0){
   if(!(base==='assembler'&&[1,3].includes(side))&&!(base==='blast'&&[1,3].includes(side)&&(k===null||k==='coal'||k==='limestone')))return false;
  }
  return k===null||!!recipeInputs(m)[k];
 }
 if(['assembler','blast','crusher','rolling','drawing','forming','saw'].includes(m.type)){
  const fuelSide=(m.dir+(m.flip?1:3))%4,isFuel=k===null||Object.prototype.hasOwnProperty.call(fuel,k);
  if(travel!==m.dir&&!(travel===fuelSide&&isFuel)&&!(m.type==='assembler'&&travel===(fuelSide+2)%4&&(k===null||!isFuel))&&!(m.type==='blast'&&[1,3].includes((travel-m.dir+4)%4)&&(isFuel||k==='limestone')))return false;
 }
 return k===null||Object.prototype.hasOwnProperty.call(fuel,k)||(!extract(m)&&!!R[m.recipe]?.[0][k]);
}
function canConnectOutput(raw,d){
 const i=anchor(raw),m=grid[i],target=near(raw,d);
 return !!m&&target>=0&&outputLinks(i,m).some(l=>l.target===target&&l.d===d);
}
function canConnectInput(raw,d,item=null){return raw>=0&&inputPort(raw,d,item);}
function accept(i,k,travel,fromArm=false,dry=false){
 const raw=i;i=anchor(i);const m=grid[i];
 if(!inputPort(raw,travel,k,fromArm))return false;
 const dock=infin?.inputs.get(raw)??nexus?.inputs.get(raw)??atlas?.inputs.get(raw);
 if(dock){
  const site=atlas?.inputs.has(raw)?builder:nexus?.inputs.has(raw)?petro:powerSite;
  const from=near(raw,(travel+2)%4);
  if(grid[from]?.type!=='belt'||grid[from].dir!==travel)return false;
  if(!dry){
   const a=nextContract(site,k);
   site.transit.push({dock:dock.id,...(a?{contract:a.id}:{product:k})});
   beltVisualMoves.set(raw,{from,item:k});
  }
  return true;
 }
 if(vertice?.inputs.has(raw)){
  if(!dry){
   companyReceive(robotics,k);
   beltVisualMoves.set(raw,{from:near(raw,(travel+2)%4),item:k});
  }
  return true;
 }
 if(m.type==='lumberyard'){if(!dry)companyReceive(m,k);return true;}
 if(m.type==='shiplarge'){
  if(receiveFirstTimber(i,k,dry))return true;
  // Na região Ferro, a Expedição também recebe as encomendas da FERRUM. Com a venda pausada, só elas.
  const yard=!sandbox&&regionAt(i).id===FERRUM_ID&&ferrumSite?.company;
  if(m.salesPaused&&!(yard&&contractFor(ferrumSite,k))||!I[k])return false;
  if(!dry){
   const a=yard&&(m.salesPaused?contractFor(ferrumSite,k):nextContract(ferrumSite,k));
   if(a)creditDelivery(ferrumSite,a,1,'auto');else market.enqueue(k,1,'auto',i);
   if(regionAt(i).id===FERRUM_ID)eterStory.record('shipment','ferrum',k);
  }
  return true;
 }
 if(hasStorage(m)){
  if(storageRoom(m,k)<1)return false;
  if(ticking&&!planning&&isDepot(m)){const port=raw*4+travel;if(!flow.ready(m,0,port,clock))return false;if(!dry)flow.use(m,0,port,clock);}
  if(!dry)m.stock[k]=(m.stock[k]||0)+1;return true;
 }
 if(m.type==='merge'){if(m.item)return false;if(!dry){m.item=k;m.turn=raw===i?1:0;}return true;}
 if(m.type==='split'||m.type==='belt'||m.type==='tunnel'){if(m.item)return false;if(!dry)m.item=k;return true;}
 if((m.buf[k]||0)<bufferLimit(m,k)){if(!dry)m.buf[k]=(m.buf[k]||0)+1;return true;}return false;
}
const pocket=k=>I[k]?inv:kit;
// Entrada por insumo (inputRules), ou o que o kit da fabricadora exigir a mais.
const bufferLimit=(m,k)=>Math.max(fuel[k]&&(powered(m)||isGenerator(m))&&!R[m.recipe]?.[0][k]?inputRules.fuel:inputRules.item,m.type==='fabricator'?R[m.recipe]?.[0][k]||0:0);
function take(o){for(const [k,n] of Object.entries(o||{})){const p=pocket(k);p[k]=(p[k]||0)+n;o[k]=0;}}
// Distância do jogador até a borda de uma estrutura quadrada.
function edgeDistance(i,p){const a=coords(i),s=depots[grid[i].type].size-1;return Math.hypot(Math.max(0,a.x-.5-p.x,p.x-a.x-s-.5),Math.max(0,a.z-.5-p.z,p.z-a.z-s-.5));}
// Transferência manual: exige o jogador perto, no Modo operacional. position ausente: chamada interna, sem jogador.
function manualAccess(x,z,{position}={}){
 const i=anchor(idx(x,z)),m=grid[i];
 if(sandbox||position===undefined||!isDepot(m))return {ok:true};
 if(!position)return {ok:false,reason:'Entre no Modo operacional e chegue perto para transferir materiais'};
 return edgeDistance(i,position)<=storageRules.reach?{ok:true}:{ok:false,reason:'Chegue mais perto da estrutura para transferir materiais'};
}
// Recolhe tudo que está acima das reservas mínimas.
function collectDepot(x,z,m,access){
 const near=manualAccess(x,z,access);if(!near.ok)return near;
 let moved=0;for(const k of Object.keys(m.stock))moved+=transferStorage(x,z,k,Infinity,true);
 return moved?{ok:true,reason:'Produtos recolhidos'}:{ok:false,reason:sum(m.stock)?'Só resta a reserva mínima. Use Transferência manual para retirar':'Nada para coletar'};
}
function collect(x,z,access){const i=idx(x,z),m=grid[anchor(i)],d=deposits[land[i]];if(!unlocked(i))return {ok:false,reason:'Região bloqueada'};if(isDepot(m)&&!isTank(m))return collectDepot(x,z,m,access);if(m?.item){const k=m.item;pocket(k)[k]++;m.item=null;return {ok:true,reason:'+1 '+cargoName(k)};}if(m&&(sum(m.out)||sum(m.stock))){for(const [k,n] of Object.entries(m.out||{}))if(n>0&&I[k])tally(activity.collected,k,n);take(m.out);take(m.stock);return {ok:true,reason:'Produtos recolhidos'};}if(!m&&d?.n&&d.k!=='oil'){d.n--;inv[d.k]++;tally(activity.collected,d.k);return {ok:true,reason:'+1 '+I[d.k][0]};}return {ok:false,reason:!m&&d?.k==='wood'?'Madeira em regeneração. Volte em instantes.':'Nada para coletar'};}
// Pontos de sucata: célula -> unidades (0 = já coletado). null: partida ainda sem sorteio.
// Uma estrutura sobre o ponto só o esconde; nada no grid muda.
let scrap=null;
const scrapCells=()=>scrap;
const scrapPoints=()=>scrap?[...scrap].filter(([i,n])=>n&&!grid[i]).map(([index,units])=>({index,units})):[];
function scrapSpotFree(x,z){
 for(let dz=-1;dz<=1;dz++)for(let dx=-1;dx<=1;dx++){
  const i=idx(x+dx,z+dz);
  if(i<0||grid[i]||land[i]!==null||waterAt(i)||sceneryReserved.has(i)||publicRoads?.clear[i]||publicRoads?.buildings[i]||fleet.collision.occupied(i))return false;
 }
 scrapLots??=new Set([...(ferrumSite?ferrumLot():[]),...(publicRoads?.timber?.clear??[])]);
 return !scrapLots.has(idx(x,z));
}
let scrapLots=null;
// Só distribui uma vez por partida: o que já veio do save nunca é refeito.
function placeScrap(points){
 if(scrap)return false;
 scrap=new Map(points);return true;
}
function collectScrap(x,z,position){
 const i=idx(x,z),n=scrap?.get(i);
 if(!n||grid[i])return {ok:false,reason:'Nada para coletar'};
 if(!position||Math.hypot(x-position.x,z-position.z)>scrapRules.reach)return {ok:false,reason:'Chegue mais perto da sucata'};
 scrap.set(i,0);inv.scrap+=n;return {ok:true,units:n,reason:'+'+n+' '+I.scrap[0]};
}
function storageAt(x,z){const m=grid[anchor(idx(x,z))];return hasStorage(m)?m:null;}
function storageInfo(x,z){
 const m=storageAt(x,z);if(!m)return null;
 const info={type:m.type,capacity:capacity(m),used:storageUsed(m),filter:m.filter||'all',export:!!m.export,stock:{...m.stock}};
 if(isLab(m))Object.assign(info,{on:m.on,electricOn:m.electricOn,status:m.status,perItem:laboratoryRules.perItem,
  research:m.research?{id:m.research.id,t:m.research.t,ticks:technicalProjects[m.research.id].ticks,left:{...m.research.left}}:null});
 if(isStation(m)){
  const i=anchor(idx(x,z)),rule=stationRules[m.type];
  Object.assign(info,{on:m.on,electricOn:m.electricOn,status:m.status,perItem:rule.perItem,rule,covered:maintenance.covered(i).length,
   services:maintenance.assigned(i).map(maintenance.order),next:rule.next});
 }
 if(isSmart(m))Object.assign(info,{electricOn:m.electricOn,status:m.status,opposite:m.flip,
  outputs:m.outputs.map((o,j)=>({...o,state:m.outputState[j]}))});
 if(isDepot(m))Object.assign(info,depotInfo(anchor(idx(x,z)),m));
 return info;
}
function setSmartOutput(x,z,j,enabled,filter){
 const m=storageAt(x,z);
 if(!isSmart(m)||!Number.isInteger(j)||j<0||j>=3||typeof enabled!=='boolean'||
    typeof filter!=='string'||(filter!=='all'&&!isCargo(filter)))return false;
 m.outputs[j]={...m.outputs[j],enabled,filter};m.outputState[j]=enabled?'waiting':'off';return true;
}
function setJunctionFilter(x,z,j,k){
 const i=anchor(idx(x,z)),m=grid[i];
 if(!m||!['split','merge'].includes(m.type)||!unlocked(i)||!Number.isInteger(j)||j<0||j>=(m.type==='split'?2:1)||(k!=='all'&&!isCargo(k)))return false;
 m.filters[j]=k;return true;
}
function setStorageFilter(x,z,k){const m=storageAt(x,z);if(!m||isWorkshop(m)||(k!=='all'&&!(isIntake(m)?intakeAccepts(m).includes(k):m.type==='silo'?bulkProducts.includes(k):isCargo(k))))return false;
 if(m.type==='silo'&&k!=='all'&&!storable(m,k))return false; // só troca de produto vazio
 m.filter=k;return true;}
function setStorageKeep(x,z,n){const m=storageAt(x,z);return !!m&&isDepot(m)&&setKeep(m,n);}
function setStorageExport(x,z,on){const m=storageAt(x,z);if(!m||isSmart(m)||isIntake(m)||typeof on!=='boolean')return false;m.export=on;return true;}
// Depósitos: withReserve autoriza passar da reserva mínima; access informa onde está o jogador.
function transferStorage(x,z,k,n,withdraw=false,{withReserve=false,...access}={}){
 const m=storageAt(x,z);if(!m||!isCargo(k)||!(n===Infinity||Number.isSafeInteger(n)&&n>0))return 0;
 if(isDepot(m)&&(!manualAccess(x,z,access).ok||!withdraw&&!storable(m,k)))return 0;
 if(isWorkshop(m)&&!workshopMaterials.has(k)&&!(withdraw&&k===dr01.product))return 0;
 if(isIntake(m)&&!withdraw&&!intakeAccepts(m).includes(k))return 0;
 if(!withdraw&&m.filter!=='all'&&m.filter!==k)return 0;
 const own=pocket(k),stored=isDepot(m)&&!withReserve?Math.max(0,(m.stock[k]||0)-reserveOf(m,k)):m.stock[k]||0;
 const moved=Math.min(n,withdraw?stored:Math.min(own===kit?wear.fresh(k):own[k]||0,storageRoom(m,k)));
 if(moved<=0)return 0;
 if(withdraw){m.stock[k]-=moved;if(!m.stock[k])delete m.stock[k];own[k]=(own[k]||0)+moved;}
 else{own[k]-=moved;m.stock[k]=(m.stock[k]||0)+moved;}
 return moved;
}
// Configuração dos depósitos. É remota: não move materiais nem mexe no que já está nas esteiras.
const depotAt=(x,z)=>{const m=grid[anchor(idx(x,z))];return isDepot(m)?m:null;};
const storesKey=m=>k=>isTank(m)?Object.hasOwn(FLUID_NAMES,k):m.type==='silo'?bulkProducts.includes(k):isCargo(k);
function setStorageRule(x,z,k,rule={}){const m=depotAt(x,z);return !!m&&setRule(m,k,rule,storesKey(m));}
function setStorageMode(x,z,mode){
 const m=depotAt(x,z);if(!m||isTank(m)||!depots[m.type].configurable||!['balanced','priority'].includes(mode))return false;
 if(mode==='priority')m.mode=mode;else delete m.mode;return true;
}
function setStorageAlert(x,z,limits){
 const m=depotAt(x,z);if(!m||limits!==null&&!validLimits(limits))return false;
 if(limits)m.alert={...limits};else delete m.alert;return true;
}
// Portas numeradas: nas passivas, em volta da estrutura; no inteligente, E1 a E3 e S1 a S3.
function storagePorts(x,z){
 const i=anchor(idx(x,z)),m=grid[i];if(!isDepot(m)||isTank(m))return [];
 const p=coords(i),list=isSmart(m)?['inputs','outputs'].flatMap((group,g)=>smartLayout(m.dir,m.flip)[group].map((q,j)=>{
  const own=m[group]?.[j]??{enabled:true,filter:'all'};
  return {p:g*3+j,label:(g?'S':'E')+(j+1),modes:[g?'out':'in','off'],mode:own.enabled?g?'out':'in':'off',filter:own.filter,priority:own.priority??storageRules.defaultPriority,x:q.x,z:q.z,d:g?q.d:(q.d+2)%4};
 })):Array.from({length:portCount(m)},(_,n)=>({p:n,label:'P'+(n+1),modes:['in','out','off'],...portState(m,n),...portCell(m,n)}));
 return list.map(q=>{
  const cell=idx(p.x+q.x,p.z+q.z),c=near(cell,q.d),e=anchor(c),back=(q.d+2)%4;
  const linked=q.mode==='out'?canConnectInput(c,q.d):q.mode==='in'&&e>=0&&!!grid[e]&&outputLinks(e).some(l=>l.target===cell&&l.d===back);
  return {...q,x:p.x+q.x,z:p.z+q.z,linked};
 });
}
function setStoragePort(x,z,p,change){
 const m=depotAt(x,z);if(!m||!change||typeof change!=='object')return false;
 if(!isSmart(m))return setPassivePort(m,p,change,storesKey(m));
 const {mode,filter,priority}=change;
 if(!Number.isInteger(p)||p<0||p>5||mode!==undefined&&!['off',p<3?'in':'out'].includes(mode)||filter!==undefined&&filter!=='all'&&!isCargo(filter)||
  priority!==undefined&&(p<3||!storageRules.priorities.includes(priority)))return false;
 if(p<3)m.inputs??=Array.from({length:3},()=>({enabled:true,filter:'all'}));
 const own=(p<3?m.inputs:m.outputs)[p%3];
 if(mode!==undefined)own.enabled=mode!=='off';
 if(filter!==undefined)own.filter=filter;
 if(priority!==undefined){if(priority===storageRules.defaultPriority)delete own.priority;else own.priority=priority;}
 if(p>2)m.outputState[p-3]=own.enabled?'waiting':'off';
 return true;
}
function depotInfo(i,m){
 const rule=depots[m.type],limits=storageAlerts.of(m);
 return {index:i,type:m.type,kind:rule.kind,capacity:rule.capacity,used:depotUsed(m),stock:{...contents(m)},flow:rule.flow,configurable:rule.configurable,
  keep:m.keep??0,rules:structuredClone(m.rules??{}),mode:m.mode??'balanced',alert:limits,ownAlert:!!m.alert,...alertLevel(m,limits),next:rule.next,drain:m.drain??null,product:rule.kind==='general'?null:heldProduct(m)};
}
const depotState=(x,z)=>{const i=anchor(idx(x,z));return isDepot(grid[i])?{...depotInfo(i,grid[i]),position:coords(i)}:null;};
// Painel central: só consulta, por meio do registro de depósitos, sem percorrer o mapa.
const storageOverview=()=>[...depotRoots].filter(unlocked).sort((a,b)=>a-b).map(i=>({...depotInfo(i,grid[i]),position:coords(i)}));
function setRecipe(x,z,k){const m=grid[anchor(idx(x,z))];if(!m||!recipes[m.type]?.includes(k)||(m.type==='fabricator'&&!fabricationUnlocked(k)))return false;if(m.recipe!==k){
 // As duas receitas recebem a mesma nafta. Nada é debitado até concluir o lote;
 // a saída sólida conserva os lotes anteriores e escoa pela mesma porta.
 if(m.type==='reactor'){m.electricOn=false;m.status='Aguardando';}
 else{take(m.buf);take(m.out);}
 m.recipe=k;m.t=0;
 }return true;}
function feed(x,z,k,n){const m=grid[anchor(idx(x,z))];if(!m?.buf||m.type==='reactor'||!Number.isInteger(n)||n<=0||!(((powered(m)||isGenerator(m))&&fuel[k])||R[m.recipe]?.[0][k]))return false;n=Math.min(n,sandbox?n:(inv[k]||0),bufferLimit(m,k)-(m.buf[k]||0));if(n<=0)return false;if(!sandbox)inv[k]-=n;m.buf[k]=(m.buf[k]||0)+n;return true;}
function sell(k,n){if(!I[k]||!Number.isInteger(n)||n<1||inv[k]<n)return false;inv[k]-=n;market.enqueue(k,n);return true;}
// Bancada: só os componentes simples. No Modo Teste, sai na hora.
const bench=createBench({recipes:R,inv,can:k=>!!I[k]&&handmade.items.includes(k)});
const handSeconds=k=>handRules.seconds[k],benchStatus=bench.status,benchMost=bench.most,cancelBench=bench.cancel;
function craftHand(k,n=1){
 if(!sandbox)return bench.add(k,n);
 for(let j=0;j<n;j++)if(!craftCatalog(k))return {ok:false,reason:'Materiais insuficientes'};
 return {ok:true};
}
// Um lote. Fora do Modo Teste, componentes entram na bancada; kits de estrutura saem na hora.
function craftCatalog(k){
 if(!canHandCraft(k))return false;
 if(!sandbox&&I[k]&&handmade.items.includes(k))return bench.add(k).ok;
 const machine=TYPES.includes(k)&&!!C[k],recipe=R[k],req=machine?C[k]:recipe?.[0];
 if(!req||!Object.keys(req).every(a=>I[a])||(!machine&&(!I[k]||!Number.isInteger(recipe[1])||recipe[1]<1)))return false;
 if(!Object.entries(req).every(([a,n])=>Number.isInteger(n)&&n>0&&(inv[a]||0)>=n))return false;
 for(const [a,n] of Object.entries(req))inv[a]-=n;
 if(machine)kit[k]=(kit[k]||0)+1;else{inv[k]=(inv[k]||0)+recipe[1];if(waste[k])inv.slag=(inv.slag||0)+waste[k];}
 return true;
}
// Fabricação manual de emergência: só recursos coletados à mão ou outros kits.
function craftKit(k,n=1){
 const req=Object.hasOwn(serviceKits,k)&&serviceKits[k].emergency;
 if(!req||!Number.isSafeInteger(n)||n<1)return {ok:false,reason:'Kit inválido'};
 const missing=Object.entries(req).filter(([a,q])=>inv[a]<q*n);
 if(missing.length)return {ok:false,reason:'Faltam: '+missing.map(([a,q])=>(q*n-inv[a])+' '+I[a][0]).join(' · ')};
 for(const [a,q] of Object.entries(req))inv[a]-=q*n;
 const count=n*serviceKits[k].batch;inv[k]+=count;return {ok:true,count};
}
function buy(k,n){if(!Number.isInteger(n)||n<1||(!I[k]&&!TYPES.includes(k)))return false;return acquire(k,n,sandbox?0:market.purchase(k,n,costOf(k)));}
function acquire(k,n,total){if(cash<total)return false;cash-=total;if(!sandbox)market.recordPurchase(k,n);if(I[k])inv[k]+=n;else kit[k]+=n;return true;}
function canBuild(k,n=1){return sandbox||!kitsMissing(k,n)&&Object.entries(C[k]||{}).every(([a,b])=>(inv[a]||0)>=b*Math.max(0,n-(kit[k]||0)));}
// Cobra a estrutura e devolve o registro de desgaste, se a unidade guardada já foi usada.
function pay(k){if(sandbox)return;if(kit[k]>0){kit[k]--;return wear.fetch(k);}for(const [a,b] of Object.entries(C[k]))inv[a]-=b;}
function productionTick(active) {
  active.forEach((i) => {
    const m = grid[i];
    if (!m || fluidMachine(m) || (!extract(m) && !machineDef(m.type)?.recipes.length)) return;
    let producedHere = 0;
    try {
      const stop = halted(m);
      if (stop) {
        m.status = stop;
        return;
      }
      // O motivo da falta de energia já foi definido por electricTick.
      if (isElectricConsumer(m) && !m.electricOn) return;
      let p = extract(m) ? extractionDeposit(i, m) : null,
        rec = extract(m) ? {} : recipeInputs(m),
        n = extract(m)
          ? Math.min(p?.n || 0, ['electricmine', 'electricforest'].includes(m.type) ? 2 : 1)
          : R[m.recipe][1],
        coalMine = (m.type === 'mine' && p?.k === 'coal') || (m.type === 'forest' && p?.k === 'wood');
      if (coalMine && !Object.keys(fuel).some((k) => (m.buf[k] || 0) > 0) && m.out[p.k]) {
        m.out[p.k]--;
        m.buf[p.k] = 1;
        coalUseNotice.set(m, clock + 4);
      }
      if (sum(m.out) + n + (waste[m.recipe] || 0) > outputCapacity(m)) {
        m.status = 'Saída bloqueada';
        return;
      }
      if (extract(m) && !p?.n) {
        m.status = 'Jazida esgotada';
        return;
      }
      if (!Object.entries(rec).every(([k, n]) => (m.buf[k] || 0) >= n)) {
        m.status = 'Sem matéria-prima';
        return;
      }
      if (powered(m) && !m.heat) {
        let k = machineFuelKeys(m).find((k) => (m.buf[k] || 0) > (rec[k] || 0));
        if (k) {
          m.buf[k]--;
          m.heat = fuel[k];
          if (coalMine && k === p.k) selfUse[k] = (selfUse[k] || 0) + 1;
        } else if (coalMine && p.n > 0) {
          m.heat = fuel[p.k];
          m.selfBurn = true;
        } else {
          m.status = 'Sem combustível';
          return;
        }
      }
      m.status = 'Operando';
      // Retain fractional ticks between batches (15 s = 37.5 simulation ticks).
      const duration=craftTicksOf(m);
      m.t += electricSpeed(m.type) * wear.efficiency(m);
      wear.work(m, i, clock);
      if (m.t < duration - 1e-9) return;
      m.t = Math.max(0, m.t - duration);
      if (powered(m)) {
        m.heat--;
        m.heat -= wear.extraFuel(m);
      }
      let k = extract(m) ? p.k : m.recipe === 'hsteel' ? 'steel' : m.recipe;
      if (extract(m)) {
        p.n -= n;
        earn('extract');
      }
      for (let [a, b] of Object.entries(rec)) m.buf[a] -= b;
      if (coalMine && m.selfBurn) {
        m.selfBurn = false;
        selfUse[k] = (selfUse[k] || 0) + 1;
      } else m.out[k] = (m.out[k] || 0) + n;
      if (waste[m.recipe]) m.out.slag = (m.out.slag || 0) + waste[m.recipe];
      produced[k] = (produced[k] || 0) + n;
      if (k === 'plate' && ['furnace', 'electricfurnace'].includes(m.type) && m.tutorialBeltIron) {
        m.tutorialBeltIron = false;
        tutorialIronProduced = true;
        earn('gear');
      }
      producedHere = n;
    } finally {
      recordMachineEfficiency(m, producedHere);
    }
  });
}
const isArm=m=>['inserter','longinserter'].includes(m?.type);
function armCell(i,d,reach){
 for(let n=0;n<reach;n++){i=near(i,d);if(i<0)return -1;}return i;
}
function setArmFilter(x,z,k){
 const m=grid[anchor(idx(x,z))];if(!isArm(m)||!(k==='all'||isCargo(k)))return false;
 m.filter=k;return true;
}
function dockAt(x,z){
 if(!Number.isInteger(x)||!Number.isInteger(z))return null;
 return grid[anchor(idx(x,z))];
}
function installDrone(x,z){
 if(nextDockId>=Number.MAX_SAFE_INTEGER||!installDockDrone(dockAt(x,z),inv,nextDockId))return false;
 nextDockId++;return true;
}
function removeDrone(x,z){return removeDockDrone(dockAt(x,z),inv);}
const powerNetworks=(active=activeMachineIndices())=>power.networks(active);
// Durante o planejamento, armazéns e laboratórios contam como energizados: a demanda num
// apagão é a mesma que haverá ao religar.
let planning=false;
const electricLoad=(m,on)=>ELECTRIC_POWER[m.type]*(on?wear.consumption(m):powerRules.idleShare); // kW
// Decide a energia do tick antes da produção. Quem vai trabalhar pede o consumo nominal; quem
// está ocioso, o residual. Todos têm a mesma prioridade.
function electricTick(active){
 const demand=new Map(),working=(i,on)=>demand.set(i,electricLoad(grid[i],on));
 const arms=new Map(),consumers=powerNetworks(active).consumers;
 for(const i of consumers)if(isSmart(grid[i]))grid[i].outputState=grid[i].outputs.map(o=>o.enabled?'waiting':'off');
 const fluids=fluidPlan(active);
 planning=true;
 for(const i of consumers){
  const m=grid[i],stop=halted(m);
  // Em falha, a máquina só gasta o residual; com a integridade esgotada, nada.
  if(stop){if(isStation(m)||isSmart(m))m.status=stop;if(wear.integrity(m)>0)working(i,false);else demand.set(i,0);continue;}
  if(isArm(m)){const job=armJob(i,m);if(job.key)arms.set(i,job.key);working(i,!!job.key);}
  else if(fluidMachine(m))working(i,!fluids.jobs.get(i).status);
  else if(m.type===DOCK.type)working(i,!!m.drone);
  else if(isWorkshop(m)){if(m.lights)working(i,true);else{m.status='Desligada';demand.set(i,0);}}
  else if(isLab(m)){
   if(m.research&&projects.has(m.research.id))stopResearch(m);
   if(m.on)working(i,!!m.research);else{m.status='Desligado';demand.set(i,0);}
  }
  else if(isStation(m)&&!upkeep.advanced){m.status='Sem uso neste modo';demand.set(i,0);}
  else if(isStation(m)){if(m.on)working(i,maintenance.serving(i)>0);else{m.status='Desligada';demand.set(i,0);}}
  else if(isSmart(m))working(i,smartWorks(i,m));
  else{
   const rec=recipeInputs(m),p=extract(m)?extractionDeposit(i,m):null;
   const amount=extract(m)?Math.min(p?.n||0,2):(R[m.recipe]?.[1]||0);
   working(i,amount>0&&Object.entries(rec).every(([k,n])=>(m.buf[k]||0)>=n)&&sum(m.out)+amount+(waste[m.recipe]||0)<=outputCapacity(m));
  }
 }
 planning=false;
 power.tick(active,i=>demand.get(i),clock);
 for(const i of consumers){
  const m=grid[i];
  if(isWorkshop(m)){if(m.electricOn)m.status='Iluminada';fleet.advance(i,m);}
  if(!m.electricOn)continue;
  if(m.type===DOCK.type)m.status='Energizada';
  else if(isSmart(m)){if(!halted(m))m.status='Operando';}
  else if(isStation(m)){if(upkeep.advanced&&!halted(m)){const n=maintenance.serving(i);m.status=n?'Em serviço · '+n+' de '+stationRules[m.type].slots:'Pronta';}}
  else if(isLab(m)){
   // Sem energia ou desligado, a pesquisa para e guarda o progresso.
   m.status=m.research?'Pesquisando':'Pronto';
   if(m.research&&advanceResearch(m.research)){projects.unlock(m.research.id);delete m.research;m.status='Pronto';}
  }
 }
 return {arms,fluids};
}
// O armazém inteligente funciona com energia e integridade; no planejamento, conta como energizado.
const smartRuns=m=>(planning||m.electricOn)&&!halted(m);
// Terá o que mover neste tick: saída com estoque liberado ou material esperando em uma entrada.
function smartWorks(i,m){
 if(m.outputs.some(o=>o.enabled&&(o.filter==='all'?Object.keys(m.stock).some(k=>releasable(m,k)>0):releasable(m,o.filter)>0)))return true;
 const p=coords(i);
 return smartLayout(m.dir,m.flip).inputs.some(q=>{
  const cell=idx(p.x+q.x,p.z+q.z),e=anchor(near(cell,(q.d+2)%4)),from=grid[e];
  return !!from&&('item' in from?!!from.item&&outputLinks(e).some(l=>l.target===cell)&&accept(cell,from.item,q.d,false,true):
   outputLinks(e).some(l=>l.target===cell)&&[from.out,isPassive(from)&&!from.export?null:from.stock].some(o=>o&&Object.keys(o).some(k=>o[k]>0&&accept(cell,k,q.d,false,true))));
 });
}
// O que o braço faria agora: {status} sem trabalho ou {key,...} com a transferência possível.
function armJob(i,arm,received){
 const reach=arm.type==='longinserter'?2:1;
 const rawSource=armCell(i,(arm.dir+2)%4,reach),rawTarget=armCell(i,arm.dir,reach);
 const si=anchor(rawSource),ti=anchor(rawTarget),source=grid[si],target=grid[ti];
 // Laboratório e estações não têm saída logística: o que guardam fica reservado.
 if(!source||isIntake(source)||isWorkshop(source)&&(source.dir!==arm.dir||rawSource!==workshopOutputCell(si,source))||!target||si===ti||isArm(source)||isArm(target))return {status:'Aguardando origem e destino'};
 if(['crusher','rolling','drawing','forming','saw'].includes(baseType(source.type))&&arm.dir!==source.dir)return {status:'Aguardando saída da máquina'};
 // Um depósito só não repassa o que chegou neste tick; o que já estava guardado pode sair.
 const fresh=isDepot(source)?received?.get(si):null;
 if(!fresh&&received?.has(si)||(source.type==='tunnel'&&source.role==='in'))return {status:'Aguardando item'};
 const smart=isSmart(source),lane=smart?smartPortIndex(si,source,rawSource,arm.dir,'outputs'):-1;
 if(smart&&(!smartRuns(source)||lane<0||!source.outputs[lane].enabled||source.outputState[lane]==='sending'))return {status:'Aguardando saída do armazém'};
 const kind=['belt','split','merge','tunnel'].includes(source.type)?'item':hasStorage(source)?'stock':'out',depot=isDepot(source);
 const from=coords(rawSource),origin=coords(si),lanePort=rawSource*4+arm.dir;
 const lanePriority=!depot?0:smart?source.outputs[lane]?.priority??storageRules.defaultPriority:isPassive(source)?portState(source,portAt(source,from.x-origin.x,from.z-origin.z,arm.dir)).priority:0;
 const candidates=(kind==='item'?(source.item?[source.item]:[]):Object.keys(source[kind]||{}).filter(k=>(depot?releasable(source,k)-(fresh?.[k]||0):source[kind][k])>0)).filter(k=>arm.filter==='all'||arm.filter===k);
 if(!candidates.length)return {status:'Aguardando item'};
 const key=candidates.find(k=>{
  if(isWorkshop(source)&&k!==dr01.product)return false;
  if(isPassive(source)&&!passiveReleases(source,from.x-origin.x,from.z-origin.z,arm.dir,k))return false;
  if(smart&&source.outputs[lane].filter!=='all'&&source.outputs[lane].filter!==k)return false;
  if(source.type==='merge'&&!junctionAllows(source,0,k))return false;
  if(source.type==='split'&&arm.dir===source.dir&&!junctionAllows(source,rawSource===si?0:1,k))return false;
  return accept(rawTarget,k,arm.dir,true,true)&&(!depot||planning||flow.ready(source,1,lanePort,clock,source.mode==='priority'?lanePriority:0,true));
 });
 return key?{key,source,ti,rawTarget,kind,smart,lane,...(depot?{lanePort}:{})}:{status:'Saída bloqueada'};
}
function inserterTick(active,energy){
 const received=new Map(); // célula de origem → produtos recebidos neste tick
 for(const i of active){
  const arm=grid[i];if(!isArm(arm)||!arm.electricOn)continue;
  const job=armJob(i,arm,received);
  // Um item que apareceu neste tick espera o próximo: a energia da transferência é pedida antes.
  if(!job.key||!energy.arms.has(i)){arm.status=job.status??'Aguardando item';continue;}
  const {key,source,ti,rawTarget,kind,smart,lane,lanePort}=job;
  if(!accept(rawTarget,key,arm.dir,true))throw Error('Transferência inconsistente');
  if(kind==='item')source.item=null;else source[kind][key]--;
  if(lanePort!==undefined)flow.use(source,1,lanePort,clock);
  if(smart)source.outputState[lane]='sending';
  arm.transferTick=clock;arm.status='Operando';
  const got=received.get(ti)??{};got[key]=(got[key]||0)+1;received.set(ti,got);
 }
 return received;
}
// Snapshot before belt transfers: at most one item per configured lane and
// no instant forwarding through a row of adjacent warehouses.
function dispatchSmart(i,m,available,occupied){
 const ports=smartLayout(m.dir,m.flip).outputs,p=coords(i),first=m.nextOutput;
 let order=[first,(first+1)%3,(first+2)%3];
 // Os filtros específicos vão antes; entre os iguais, vale o rodízio.
 if(m.mode==='priority')order.sort((a,b)=>(m.outputs[b].priority??storageRules.defaultPriority)-(m.outputs[a].priority??storageRules.defaultPriority));
 else order.sort((a,b)=>Number(m.outputs[a].filter==='all')-Number(m.outputs[b].filter==='all'));
 for(const j of order){
  const o=m.outputs[j];if(!o.enabled||m.outputState[j]==='sending')continue;
  const q=ports[j],cell=idx(p.x+q.x,p.z+q.z),target=near(cell,q.d);
  const choices=o.filter==='all'?Object.keys(available):[o.filter];
  for(const k of choices){
   if(!(available[k]>0))continue;
   m.outputState[j]='blocked';
   if(occupied.has(anchor(target))||!accept(target,k,q.d,false,true)||!flow.ready(m,1,cell*4+q.d,clock,m.mode==='priority'?m.outputs[j].priority??storageRules.defaultPriority:0)||!accept(target,k,q.d))continue;
   flow.use(m,1,cell*4+q.d,clock);
   available[k]--;m.stock[k]--;m.nextOutput=(j+1)%3;m.outputState[j]='sending';
   if(['belt','tunnel'].includes(grid[target]?.type))beltVisualMoves.set(target,{from:cell,item:k});
   break;
  }
 }
}
// Docas de empresas ficam fora do mapa de estruturas.
const outsideDock=i=>!!(infin?.inputs.has(i)||nexus?.inputs.has(i)||atlas?.inputs.has(i)||vertice?.inputs.has(i));
function dispatchDepot(i,m,keys,link,turns,occupied){
 if(occupied.has(anchor(link.target)))return;
 const port=link.cell*4+link.d;
 for(const k of keys){
  if(link.filter!=='all'&&link.filter!==k||!(releasable(m,k)>0)||!accept(link.target,k,link.d,false,true))continue;
  if(!flow.ready(m,1,port,clock,m.mode==='priority'?link.priority:0)||!accept(link.target,k,link.d))return;
  flow.use(m,1,port,clock);m.stock[k]--;if(turns)m.nextPort=link.p+1;
  if(['belt','tunnel'].includes(grid[link.target]?.type))beltVisualMoves.set(link.target,{from:link.cell,item:k});
  return;
 }
}
function transportTick(active = activeMachineIndices(),armReceived=new Map()) {
  beltVisualMoves = new Map();
  // A carga percorre o último trecho durante um tick. Reserva a quantidade
  // ao sair da esteira e credita apenas na chegada ao centro da doca.
  for(const site of [powerSite,petro,builder])if(site?.transit.length){
    for(const a of [...site.company.contracts])settleArriving(site,a);
    for(const {product} of site.transit.splice(0))beltSale(site,product);
  }
  const occupied = new Set(),smartJobs=[],
    moves = [];
  active.forEach((i) => {
    const m = grid[i];
    if (!m) return;
    if(isSmart(m)){
      if(m.electricOn&&smartRuns(m)&&m.outputs.some(o=>o.enabled))smartJobs.push([i,m,Object.fromEntries(Object.keys(m.stock).map(k=>[k,releasable(m,k)]))]);
      return;
    }
    if (m.type === 'dock') {
      if (m.electricOn && m.dockMode === 'unload') {
        for (const p of dockPorts(i, m)) {
          const k = Object.keys(m.stock).find((k) => m.stock[k] > 0 && (m.filter === 'all' || m.filter === k));
          if (k && grid[p.i]?.type === 'belt' && accept(p.i, k, p.d)) m.stock[k]--;
        }
      }
      return;
    }
    let k, s;
    if (['belt', 'split', 'merge', 'tunnel'].includes(m.type)) {
      k = m.item;
      s = 'item';
      if (k) occupied.add(i);
    } else if (isWorkshop(m)&&m.export) {
      k=m.stock[dr01.product]>0?dr01.product:null;s='stock';
    } else if (isPassive(m)) {
      // Uma saída por porta ligada; os produtos são os que havia no início do transporte.
      if (!m.export) return;
      const fresh = armReceived.get(i), keys = Object.keys(m.stock).filter((k) => releasable(m, k) - (fresh?.[k] || 0) > 0);
      if (!keys.length) return;
      const links = depotLinks(i, m).filter((l) => grid[anchor(l.target)] || outsideDock(l.target));
      for (const link of rotate(links, m.nextPort ?? 0, m)) moves.push([i, keys, 'depot', link, links.length > 1]);
      return;
    } else if (m.out) {
      k = Object.keys(m.out).find((k) => m.out[k] > 0);
      s = 'out';
    }
    if (k&&!armReceived.has(i)) moves.push([i, k, s]);
  });
  for(const [i,m,available] of smartJobs)dispatchSmart(i,m,available,occupied);
  moves.sort((a, b) => {
    const ma = grid[a[0]],
      mb = grid[b[0]];
    const targetA = a[3]?a[3].target:isWorkshop(ma)?outputPorts(a[0],ma)[0]:['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(ma?.type)
        ? minePort(a[0], ma.dir)
        : near(a[0], ma.dir),
      targetB = b[3]?b[3].target:isWorkshop(mb)?outputPorts(b[0],mb)[0]:['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(mb?.type)
        ? minePort(b[0], mb.dir)
        : near(b[0], mb.dir);
    const ia = targetA >= 0 ? anchor(targetA) : -1,
      ib = targetB >= 0 ? anchor(targetB) : -1,
      ta = ia >= 0 ? grid[ia] : null,
      tb = ib >= 0 ? grid[ib] : null;
    if (ia === ib && ta?.type === 'merge') {
      const preferred = ta.turn ? side(ia, ta.dir, ta.flip) : ia;
      return Number(targetB === preferred) - Number(targetA === preferred);
    }
    return 0;
  });
  for (let [i, k, s, link, turns] of moves) {
    let m = grid[i];
    if (link) { dispatchDepot(i, m, k, link, turns, occupied); continue; }
    if (!m || (s === 'item' ? m.item !== k : !(m[s]?.[k] > 0))) continue;
    if (m.type === 'tunnel' && m.role === 'in') {
      let t = grid[m.link];
      if (t?.role === 'out' && !occupied.has(m.link) && !t.item) {
        t.item = k;
        m.item = null;
        beltVisualMoves.set(m.link,{from:i,item:k,underground:true});
      }
      continue;
    }
    let ports =
      ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(m.type)
          ? activeMinePorts(i, m).map((j) => ({ i: j, j: 0 }))
          : [{ i: near(i, m.dir), j: 0 }];
    if (m.type !== 'split' && !['oilrig','mine','electricmine','forest','electricforest','dock','tunnel'].includes(m.type)) ports=outputPorts(i,m).map(j=>({i:j,j:0}));
    // A combiner has one output; a material already buffered when changing a
    // filter waits until it is collected or permitted again, without item loss.
    if (m.type === 'merge'&&!junctionAllows(m,0,k)) continue;
    if (m.type === 'split') {
      let order = [m.turn, 1 - m.turn].filter((j) => junctionAllows(m,j,k));
      order.sort((a, b) => Number(m.filters[b] === k) - Number(m.filters[a] === k));
      ports = order.map((j) => ({ i: near(j ? side(i, m.dir, m.flip) : i, m.dir), j }));
    }
    for (let port of ports)
      if (!occupied.has(anchor(port.i)) && accept(port.i, k, m.dir)) {
        const destination = anchor(port.i);
        if (
          destination >= 0 &&
          k === 'iron' &&
          m.type === 'belt' &&
          ['furnace', 'electricfurnace'].includes(grid[destination]?.type)
        ) {
          grid[destination].tutorialBeltIron = true;
          tutorialIronDelivered = true;
          earn('belt');
        }
        if (destination >= 0 && ['belt','tunnel'].includes(grid[destination]?.type))
          beltVisualMoves.set(destination, {
            from:
              m.type === 'split'
                ? port.j
                  ? side(i, m.dir, m.flip)
                  : i
                : ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest', 'dock', 'workshop'].includes(m.type)
                  ? near(port.i, (m.dir + 2) % 4)
                  : i,
            item: k
          });
        if (s === 'item') m.item = null;
        else m[s][k]--;
        if (m.type === 'split') m.turn = 1 - port.j;
        if (!['electricmine', 'electricforest'].includes(m.type) || !m.out[k]) break;
      }
  }
  // O armazém inteligente só desgasta quando os mecanismos movem material.
  for(const i of depotRoots){const m=grid[i];if(isSmart(m)&&flow.moved(m,clock))wear.work(m,i,clock);}
}
// Tubos e reservatórios formam uma rede bidirecional. A bomba tem somente uma saída.
const FLUID_NAMES={water:'Água',oil:'Petróleo',diesel:'Diesel',naphtha:'Nafta',residue:'Resíduo',hydrogen:'Hidrogênio',oxygen:'Oxigênio'};
const TANK_CAPACITY=depots.tank.capacity,PUMP_CAPACITY=20,PUMP_CYCLE=4,PUMP_AMOUNT=2;
const isFluidNode=m=>['pipe','underpipe'].includes(m?.type)||isTank(m);
// Litros que o reservatório recebe ou entrega agora. A reserva não sai para as máquinas; em
// esvaziamento, nada entra nem sai pela rede.
const tankRoom=(m,k)=>m.drain||!storable(m,k)||m.filter&&m.filter!=='all'&&m.filter!==k?0:depotRoom(m,k);
const tankSpare=(m,k)=>m.drain?0:releasable(m,k);
const fluidInfo=new Map();
function fluidPorts(i,m=grid[i]){
 if(!m)return [];
 const port=(cell,d,k,mode)=>({cell,d,k,mode,target:near(cell,d)});
 const d=m.dir;
 if(m.type==='pump')return [port(i,d,'water','out')];
 if(m.type==='oilrig'){
  const target=minePort(i,d);return target<0?[]:[port(near(target,(d+2)%4),d,'oil','out')];
 }
 if(m.type==='refinery')return [[2,'oil','in'],[0,'diesel','out'],[1,'naphtha','out'],[3,'residue','out']].map(([o,k,mode])=>port(i,(d+o)%4,k,mode));
 if(m.type==='reactor')return [port(i,(d+2)%4,'naphtha','in')];
 if(m.type==='electrolyzer')return [port(i,(d+2)%4,'water','in'),port(i,d,'hydrogen','out'),port(i,(d+1)%4,'oxygen','out')];
 if(m.type==='hydrogenfurnace')return [port(i,(d+1)%4,'hydrogen','in')];
 if(m.type==='vent')return [port(i,(d+2)%4,'oxygen','vent')];
 return [];
}
function fluidNodeSide(m,d){return m?.type!=='underpipe'||d===(m.role==='in'?(m.dir+2)%4:m.dir);}
function fluidLinks(i){
 const m=grid[anchor(i)];if(!m)return [];
 if(!isFluidNode(m))return fluidPorts(anchor(i),m).map(p=>p.d);
 return [0,1,2,3].filter(d=>{
  if(!fluidNodeSide(m,d))return false;
  const j=near(i,d),root=anchor(j),n=grid[root];
  return (isFluidNode(n)&&fluidNodeSide(n,(d+2)%4))||fluidPorts(root,n).some(p=>p.target===i&&p.cell===j);
 });
}
// Células de um reservatório ou a do próprio tubo.
function nodeCells(i){
 const p=coords(i),s=isTank(grid[i])?depots[grid[i].type].size:1;
 return Array.from({length:s*s},(_,n)=>idx(p.x+n%s,p.z+Math.floor(n/s)));
}
function fluidNetworks(active=activeMachineIndices()){
 const seen=new Set(),networks=[],byNode=new Map(),byPort=new Map();
 for(const i of active){
  if(!isFluidNode(grid[i])||seen.has(i))continue;
  const nodes=[i],tanks=[],ports=[];seen.add(i);
  for(let n=0;n<nodes.length;n++){
   const j=nodes[n],m=grid[j];if(isTank(m))tanks.push(j);
   const neighbors=nodeCells(j).flatMap(c=>fluidLinks(c).map(d=>anchor(near(c,d))));
   if(m.type==='underpipe')neighbors.push(m.link);
   for(const k of neighbors){
    if(isFluidNode(grid[k])&&!seen.has(k)){seen.add(k);nodes.push(k);}
   }
  }
  const g={nodes,tanks,ports};networks.push(g);for(const j of nodes)for(const c of nodeCells(j))byNode.set(c,g);
 }
 for(const i of active)for(const p of fluidPorts(i)){
  const g=byNode.get(p.target);
  if(g&&fluidNodeSide(grid[anchor(p.target)],(p.d+2)%4)){const q={...p,i};g.ports.push(q);byPort.set(i+':'+p.k+':'+p.mode,g);}
 }
 return {networks,byNode,byPort};
}
function fluidKinds(g){
 const kinds=new Set(g.ports.filter(p=>p.mode==='out').map(p=>p.k));
 for(const i of g.tanks)for(const [k,n] of Object.entries(grid[i].fluids))if(n>0)kinds.add(k);
 return kinds;
}
// Estado de cada máquina de fluido antes da produção: {status} parada ou {inputs,outputs}.
function fluidPlan(active){
 const net=fluidNetworks(active),jobs=new Map();
 for(const i of active)if(fluidMachine(grid[i]))jobs.set(i,fluidJob(net,i,grid[i]));
 return {net,jobs};
}
function fluidJob(net,i,m){
 const ports=fluidPorts(i,m),groups=ports.map(p=>net.byPort.get(i+':'+p.k+':'+p.mode));
 if(groups.some(g=>g&&fluidKinds(g).size>1))return {status:'Conflito de fluidos'};
 if(m.type==='oilrig'&&!deposits[m.depositId]?.n)return {status:'Jazida esgotada'};
 const outputs=m.type==='electrolyzer'?{hydrogen:2,oxygen:1}:m.type==='refinery'?{diesel:3,naphtha:1,residue:1}:m.type==='oilrig'?{oil:Math.min(2,deposits[m.depositId].n)}:m.type==='pump'?{water:2}:{};
 const inputs=m.type==='electrolyzer'?{water:2}:m.type==='hydrogenfurnace'?{hydrogen:2}:m.type==='refinery'?{oil:5}:m.type==='reactor'?recipeInputs(m):{};
 if(m.type==='hydrogenfurnace'&&(m.buf.crushed||0)<2)return {status:'Sem minério moído'};
 if(Object.entries(inputs).some(([k,n])=>(m.fluids[k]||0)<n))return {status:'Sem matéria-prima'};
 if((m.type==='reactor'&&sum(m.out)+R[m.recipe][1]>outputCapacity(m))||(m.type==='hydrogenfurnace'&&sum(m.out)>=6))return {status:'Saída bloqueada'};
 for(const [k,n] of Object.entries(outputs)){
  const g=net.byPort.get(i+':'+k+':out');
  if(!g||(!g.tanks.length&&!g.ports.some(p=>['in','vent'].includes(p.mode)&&p.k===k)))return {status:'Sem destino para '+FLUID_NAMES[k]};
  const room=g.tanks.some(j=>tankRoom(grid[j],k)>0)||g.ports.some(p=>p.k===k&&(p.mode==='vent'||(p.mode==='in'&&sum(grid[p.i].fluids)<PUMP_CAPACITY)));
  if(!room||(m.fluidOut[k]||0)>PUMP_CAPACITY-n)return {status:'Saída bloqueada'};
 }
 return {inputs,outputs};
}
const fluidTicks=m=>m.type==='reactor'?REACTOR_TICKS:m.type==='refinery'?10:4;
function fluidTick(active,{fluids:{net,jobs}}){
 fluidInfo.clear();
 for(const i of active)if(grid[i].type==='vent')grid[i].status='Aguardando oxigênio';
 for(const [i,{status,inputs,outputs}] of jobs){
  const m=grid[i],stop=halted(m);
  if(stop){m.status=stop;continue;}
  if(!m.electricOn)continue;
  if(status){m.status=status;continue;}
  // Outra extratora pode ter esvaziado a mesma jazida neste tick.
  if(m.type==='oilrig')outputs.oil=Math.min(outputs.oil,deposits[m.depositId].n);
  const duration=fluidTicks(m);
  m.status='Operando';m.t+=wear.efficiency(m);wear.work(m,i,clock);
  if(m.t<duration-1e-9)continue;
  m.t=Math.max(0,m.t-duration);
  for(const [k,n] of Object.entries(inputs))m.fluids[k]-=n;
  for(const [k,n] of Object.entries(outputs))m.fluidOut[k]=(m.fluidOut[k]||0)+n;
  if(m.type==='oilrig')deposits[m.depositId].n-=outputs.oil;
  if(m.type==='reactor'){const k=m.recipe,n=R[k][1];m.out[k]=(m.out[k]||0)+n;produced[k]=(produced[k]||0)+n;}
  if(m.type==='hydrogenfurnace'){m.buf.crushed-=2;m.out.dri=(m.out.dri||0)+1;produced.dri=(produced.dri||0)+1;}
 }
 for(const g of net.networks){
  const kinds=fluidKinds(g),conflict=kinds.size>1,k=kinds.size===1?[...kinds][0]:null;
  let moved=0;
  if(k&&!conflict){
   const sinks=g.ports.filter(p=>p.mode==='in'&&p.k===k).map(p=>grid[p.i]);
   const tanks=g.tanks.map(i=>grid[i]);
   const sources=g.ports.filter(p=>p.mode==='out'&&p.k===k);
   const transfer=(from,to,cap)=>{const q=Math.min(from[k]||0,cap-sum(to));if(q>0){from[k]-=q;to[k]=(to[k]||0)+q;moved+=q;return q;}return 0;};
   // Reservatórios: tudo em litros inteiros, dentro da vazão de cada um.
   const store=(from,tank)=>{const q=Math.min(from[k]||0,tankRoom(tank,k),flow.amount(tank,0,0,clock));if(q>0){from[k]-=q;tank.fluids[k]=(tank.fluids[k]||0)+q;flow.use(tank,0,0,clock,q);moved+=q;return q;}return 0;};
   const supply=(tank,to)=>{const q=Math.min(tankSpare(tank,k),PUMP_CAPACITY-sum(to),flow.amount(tank,1,0,clock));if(q>0){tank.fluids[k]-=q;to[k]=(to[k]||0)+q;flow.use(tank,1,0,clock,q);moved+=q;}};
   for(const p of sources){const m=grid[p.i];let sent=0;for(const target of sinks)sent+=transfer(m.fluidOut,target.fluids,PUMP_CAPACITY);for(const target of tanks)sent+=store(m.fluidOut,target);const prev=fluidInfo.get(p.i);fluidInfo.set(p.i,{fluid:k,flow:(prev?.flow||0)+sent,volume:sum(m.fluidOut),capacity:PUMP_CAPACITY,conflict:false});}
   for(const tank of tanks)for(const target of sinks)supply(tank,target.fluids);
   if(k==='oxygen')for(const p of g.ports.filter(p=>p.mode==='vent')){const v=grid[p.i],limit=v.ventLimit||0;let left=4;if(tanks.some(t=>!t.drain&&(t.fluids.oxygen||0)<limit)){v.status='Preservando reserva';continue;}for(const q of sources){const m=grid[q.i],n=Math.min(left,m.fluidOut.oxygen||0);m.fluidOut.oxygen=(m.fluidOut.oxygen||0)-n;left-=n;moved+=n;}for(const tank of tanks){const n=Math.min(left,Math.max(0,(tank.fluids.oxygen||0)-limit),tankSpare(tank,'oxygen'));tank.fluids.oxygen=(tank.fluids.oxygen||0)-n;left-=n;moved+=n;}v.status=left<4?'Descartando oxigênio':'Aguardando oxigênio';fluidInfo.set(p.i,{fluid:'oxygen',flow:4-left,volume:0,capacity:0,conflict:false});}
  }
  for(const i of g.tanks)if(grid[i].drain)moved+=drainTick(grid[i],g);
  const status=conflict?'Conflito de fluidos':k?FLUID_NAMES[k]:'Vazio';
  for(const j of g.nodes){const m=grid[j];if(!m.drain||conflict)m.status=status;fluidInfo.set(j,{fluid:k,flow:moved,volume:isTank(m)?sum(m.fluids):g.tanks.reduce((n,i)=>n+sum(grid[i].fluids),0),capacity:isTank(m)?depots[m.type].capacity:g.tanks.reduce((n,i)=>n+depots[grid[i].type].capacity,0),conflict});}
 }
}
function getFluidInfo(i){
 i=anchor(i);const m=grid[i];if(!m)return null;const cached=fluidInfo.get(i);
 if(isTank(m))return {...cached,volume:sum(m.fluids),capacity:depots[m.type].capacity,fluid:Object.keys(m.fluids).find(k=>m.fluids[k]>0)||cached?.fluid||null,flow:cached?.flow||0};
 if(fluidMachine(m))return {...cached,volume:sum(m.fluidOut),capacity:PUMP_CAPACITY,fluid:m.type==='pump'?'water':m.type==='oilrig'?'oil':cached?.fluid||null,flow:cached?.flow||0};
 return cached||{fluid:null,volume:0,capacity:0,flow:0,conflict:false};
}
function setVentLimit(x,z,n){const m=grid[anchor(idx(x,z))];if(m?.type!=='vent'||!Number.isInteger(n)||n<0||n>100)return false;m.ventLimit=n;return true;}
// Esvaziamento controlado, em litros por tick. transfer: para outros reservatórios da mesma tubulação;
// drain: descarte definitivo. Termina sozinho quando esvazia e pode ser cancelado.
function drainTick(m,g){
 const k=heldProduct(m);if(!k){delete m.drain;return 0;}
 let left=Math.min(depots[m.type].drain,m.fluids[k]),moved=0;
 if(m.drain==='drain'){m.fluids[k]-=left;moved=left;m.status='Drenando';}
 else{
  const kinds=fluidKinds(g);
  if(kinds.size===1)for(const i of g.tanks){
   const to=grid[i];if(to===m)continue;
   const q=Math.min(left,tankRoom(to,k));if(q>0){m.fluids[k]-=q;to.fluids[k]=(to.fluids[k]||0)+q;left-=q;moved+=q;}
  }
  m.status=moved?'Transferindo':'Sem espaço em outro reservatório da rede';
 }
 if(!m.fluids[k]){delete m.fluids[k];delete m.drain;}
 return moved;
}
function drainTank(x,z,mode='drain'){
 const m=grid[anchor(idx(x,z))];
 if(!isTank(m)||!['drain','transfer',null].includes(mode)||mode&&!heldProduct(m))return false;
 if(mode)m.drain=mode;else delete m.drain;return true;
}
function setTankFilter(x,z,k){
 const m=grid[anchor(idx(x,z))];
 if(m?.type!=='industrialtank'||k!=='all'&&(!Object.hasOwn(FLUID_NAMES,k)||!storable(m,k)))return false;
 if(k==='all')delete m.filter;else m.filter=k;return true;
}
function buildPipePath(points,previewOnly=false){
 if(!Array.isArray(points)||!points.length||points.length>256)return {ok:false,reason:'Percurso inválido'};
 const seen=new Set(),jobs=[];let reused=0;
 for(let n=0;n<points.length;n++){
  const p=points[n],prev=points[n-1];
  if(!Number.isInteger(p?.x)||!Number.isInteger(p?.z))return {ok:false,reason:'Célula inválida'};
  const i=idx(p.x,p.z);if(i<0||seen.has(i))return {ok:false,reason:'Percurso fora do mapa ou repetido'};
  if(prev&&Math.abs(p.x-prev.x)+Math.abs(p.z-prev.z)!==1)return {ok:false,reason:'Conecte células vizinhas'};
  seen.add(i);const m=grid[anchor(i)];
  if(m){
   if(m.type==='pipe'){reused++;continue;}
   if((isTank(m)||m.type==='underpipe'||m.type==='vent'||fluidMachine(m))&&(n===0||n===points.length-1)){
    if(points.length>1){const q=points[n===0?1:n-1],j=idx(q.x,q.z);
     if((fluidMachine(m)||m.type==='vent')&&!fluidPorts(anchor(i),m).some(p=>p.cell===i&&p.target===j))return {ok:false,reason:'Conecte à porta de fluido correta'};
     if(m.type==='underpipe'&&!fluidNodeSide(m,[0,1,2,3].find(d=>near(i,d)===j)))return {ok:false,reason:'Conecte ao lado externo do tubo subterrâneo'};
    }
    reused++;continue;
   }
   return {ok:false,reason:'Estrutura bloqueando a tubulação'};
  }
  if(!unlocked(i))return {ok:false,reason:'Região bloqueada'};
  if(vertice?.lot.has(i))return {ok:false,reason:"Área reservada da VÉRTICE"};
  if(infin?.lot.has(i))return {ok:false,reason:"Área reservada da INFIN ENERGY"};
  if(nexus?.lot.has(i))return {ok:false,reason:"Área reservada da PETROQUÍMICA NEXUS"};
  if(atlas?.lot.has(i))return {ok:false,reason:"Área reservada da "+ATLAS_NAME};
  if(aurora?.lot.has(i))return {ok:false,reason:"Área reservada do "+AURORA_NAME};
  if(timberReserved(i))return {ok:false,reason:'Área reservada da TIMBER'};
  if(fleet.collision.occupied(i))return {ok:false,reason:'Veículo ocupando a área'};
  if(waterAt(i))return {ok:false,reason:'Tubulação precisa estar em terra firme'};
  if(protectedWood(i))return woodBlocked();
  jobs.push(p);
 }
 if(!jobs.length)return {ok:false,reason:'Nenhum trecho novo'};
 if(!canBuild('pipe',jobs.length))return {ok:false,reason:'Materiais insuficientes para '+jobs.length+' tubos'};
 if(!previewOnly)for(const p of jobs){const q=build('pipe',p.x,p.z);if(!q.ok)throw Error(q.reason);}
 return {ok:true,built:jobs.length,reused};
}
// Segue o relógio da partida: não precisa de campo próprio no save.
function regrowForest(){
 if(clock%forestRegrowth.ticksPerGrowth)return;
 for(const d of deposits)if(d.k==='wood'&&d.n<d.max)
  d.n=Math.min(d.max,d.n+forestRegrowth.woodPerTree*d.cells.filter(i=>!grid[i]).length);
}
const forestStage=d=>forestRegrowth.stages.filter(s=>d.n>=s*d.max).length;
function tick(){ticking=true;try{step();}finally{ticking=false;}}
// A dívida não para máquinas: as vendas seguintes a abatem. Compras exigem saldo.
function payUpkeep(){const due=upkeep.bill(clock);if(due&&!sandbox)cash-=due;}
function step(){clock++;bench.tick();if(progression)trends.tick(clock);contractDeadlines();regrowForest();lumberTick();verticeTick();infinTick();nexusTick();atlasTick();ferrumTick();market.tick(o=>{cash+=o.total;const sale=salesByProduct[o.product]??=( {quantity:0,revenue:0,manual:0,auto:0} );sale.quantity+=o.quantity;sale.revenue+=o.total;sale[o.source]+=o.quantity;const sales=tutorialSales[o.source];if(sales){sales[o.product]=(sales[o.product]||0)+o.quantity;if(progression)cash+=variety.award(o.product);}if(o.source==='auto'&&grid[o.machine]?.type==='shiplarge')grid[o.machine].revenue+=o.total;},clock);const active=activeMachineIndices();wear.advance(active,grid);if(upkeep.advanced)maintenance.begin(active,clock);const energy=electricTick(active);if(upkeep.advanced)maintenance.end(clock);else payUpkeep();productionTick(active);fluidTick(active,energy);const received=inserterTick(active,energy);transportTick(active,received);if(clock%5===0)sampleMarketHistory();}
function sampleMarketHistory(){
 const products={};for(const k of Object.keys(I)){const v=salesByProduct[k];products[k]=[produced[k]||0,v?.quantity||0,v?.revenue||0,market.quote(k).unitPrice];}
 if(marketHistory.at(-1)?.clock===clock)marketHistory.pop();
 marketHistory.push({clock,products});while(marketHistory.length>1&&clock-marketHistory[0].clock>750)marketHistory.shift();
}
function marketInfo(k){
 if(!Object.hasOwn(I,k)&&!TYPES.includes(k))return null;
 const base=I[k]?.[2]||P[k],buyBase=costOf(k),buy=sandbox?0:market.purchase(k,1,buyBase),state=market.snapshot(),item=!!I[k];
 const result={base,buyBase,buy,buyDelta:sandbox?0:100*(buy-buyBase)/buyBase,retailPressure:market.retailPressure(k),sell:item?market.quote(k).unitPrice:null,pending:state.pending.filter(o=>o.product===k).reduce((a,o)=>a+o.quantity,0)};
 if(item){const last=marketHistory.at(-1),first=marketHistory.find(h=>clock-h.clock<=150)||last,dt=last&&first?last.clock-first.clock:0;
 const rates=dt>0?last.products[k].slice(0,3).map((v,i)=>(v-first.products[k][i])*150/dt):null;
 const demand=market.demand(k,clock);
 Object.assign(result,{sellDelta:100*(result.sell-base)/base,demand,rates,usage:rates?100*rates[1]/demand:null,history:marketHistory.map(h=>({clock:h.clock,price:h.products[k][3]})),sales:{quantity:0,revenue:0,manual:0,auto:0,...salesByProduct[k]}});
 }
 return result;
}
function setSalesPaused(on,i){if(typeof on!=='boolean')return false;const ship=i===undefined?grid.find(m=>m?.type==='shiplarge'):grid[anchor(i)];if(ship?.type!=='shiplarge')return false;ship.salesPaused=on;return true;}
function snapshots(){return {clock,cash,structures:activeMachineIndices().length,coalExtracted:produced.coal||0,platesProduced:produced.plate||0,gearsProduced:produced.gear||0,stored:grid.filter(m=>m?.type==='storage').reduce((n,m)=>n+(m.stock.gear||0),0)};}
const allowedTypes=new Set(TYPES);
// Active wood reserves are protected from ordinary construction; ambient trees are visual only.
// Células já ocupadas ficam fora: a madeira que volta não prende o que foi construído ali.
const protectedWood=i=>i>=0&&!grid[i]&&deposits[land[i]]?.k==='wood'&&deposits[land[i]].n>0;
const woodBlocked=()=>({ok:false,reason:'Jazida de madeira protegida: utilize uma extratora ou construa ao redor'});
// Decorative industrial reservations never become save/grid objects.
 const timberReserved=i=>{
  const timber=publicRoads?.timber;
  return !!timber&&(timber.lot.has(i)||timber.approachSet.has(i));
 };
 function plan(type,x,z,dir=0,flip=false,ignore=-1){
 if(!allowedTypes.has(type))return {ok:false,reason:'Estrutura indisponível neste teste'};
 if(!Number.isInteger(x)||!Number.isInteger(z)||!Number.isInteger(dir))return {ok:false,reason:'Posição inválida'};
 dir=((dir%4)+4)%4;
 const origin=idx(x,z);if(origin<0)return {ok:false,reason:'Fora do mapa'};
 const cells=type==='workshop'?workshopIndices(x,z):type==='smartwarehouse'?smartCells(x,z):[origin];
 if(isWide(type)){for(const [dx,dz] of [[1,0],[0,1],[1,1]])cells.push(idx(x+dx,z+dz));}
 if(['split','merge'].includes(type))cells.push(side(origin,dir,flip));
 if(cells.some(i=>i<0||grid[i]&&!(ignore instanceof Set?ignore.has(anchor(i)):anchor(i)===ignore)))return {ok:false,reason:'Terreno ocupado ou fora do mapa'};
 if(vertice&&cells.some(i=>vertice.lot.has(i)))return {ok:false,reason:"Área reservada da VÉRTICE"};
 if(infin&&cells.some(i=>infin.lot.has(i)))return {ok:false,reason:"Área reservada da INFIN ENERGY"};
 if(nexus&&cells.some(i=>nexus.lot.has(i)))return {ok:false,reason:"Área reservada da PETROQUÍMICA NEXUS"};
 if(atlas&&cells.some(i=>atlas.lot.has(i)))return {ok:false,reason:"Área reservada da "+ATLAS_NAME};
 if(aurora&&cells.some(i=>aurora.lot.has(i)))return {ok:false,reason:"Área reservada do "+AURORA_NAME};
 if(cells.some(timberReserved))return {ok:false,reason:'Área reservada da TIMBER'};
 if(cells.some(i=>sceneryReserved.has(i)))return {ok:false,reason:'Área reservada da Estação de Lançamento'};
 if(cells.some(i=>!unlocked(i)))return {ok:false,reason:'Região bloqueada'};
 if(cells.some(fleet.collision.occupied))return {ok:false,reason:'Veículo ocupando a área'};
 if(cells.some(i=>waterAt(i)))return {ok:false,reason:'Terreno alagado. Construa em terra firme.'};
 if(baseType(type)!=='forest'&&cells.some(protectedWood))return woodBlocked();
 let depositId=null;
 if(isExtractor(type)||type==='oilrig'){
   depositId=deposits.findIndex(d=>d.n>0&&(type==='oilrig'?d.k==='oil':d.k!=='oil'&&(baseType(type)==='forest')===(d.k==='wood'))&&cells.some(i=>d.cells.includes(i)));
   if(depositId<0)return {ok:false,reason:'Mineradora precisa estar sobre uma jazida'};
   if(deposits[depositId].n<=0)return {ok:false,reason:'Jazida esgotada'};
 }
 if(ignore===-1&&!sandbox&&kitsMissing(type,1))return {ok:false,reason:buyReason(type)};
 if(ignore===-1&&!canBuild(type))return {ok:false,reason:'Materiais insuficientes: '+Object.entries(C[type]).map(([k,n])=>I[k][0]+' '+n).join(', ')};
 return {ok:true,index:origin,cells,dir,flip,depositId};
}
const TUNNEL_MIN=2,TUNNEL_MAX=6;
function tunnelConnections(i,j,dir){
 const back=near(i,(dir+2)%4),front=near(j,dir),input=grid[anchor(back)],output=grid[anchor(front)];
 return {input:canConnectOutput(back,dir),output:canConnectInput(front,dir),inputPresent:!!input,outputPresent:!!output};
}
function suggestTunnelDirection(a,b){
 const i=idx(a.x,a.z),j=idx(b.x,b.z),dx=b.x-a.x,dz=b.z-a.z;
 if(i<0||j<0||(dx&&dz)||(!dx&&!dz))return false;
 const dir=dx>0?0:dz>0?1:dx<0?2:3;
 const f=tunnelConnections(i,j,dir),rev=tunnelConnections(j,i,(dir+2)%4);
 // Auto-corrigir somente quando existe alimentação na direção oposta
 // e não existe alimentação na direção escolhida.
 return !f.input&&rev.input;
}
function tunnelStatus(i){
 const m=grid[i];if(m?.type!=='tunnel')return null;
 const a=m.role==='in'?i:m.link,b=m.role==='out'?i:m.link;
 const input=grid[a],output=grid[b],ports=tunnelConnections(a,b,m.dir);
 return {...ports,entry:a,exit:b,dir:m.dir,entryItem:input?.item||null,exitItem:output?.item||null,blocked:!!output?.item&&!accept(near(b,m.dir),output.item,m.dir,false,true)};
}
function reverseTunnel(x,z){
 const i=anchor(idx(x,z)),m=grid[i],p=grid[m?.link];
 if(m?.type!=='tunnel'||p?.type!=='tunnel'||p.link!==i)return {ok:false,reason:'Par inválido'};
 // Itens já presentes permanecem nos terminais, sem perder nem duplicar recursos.
 for(const a of [m,p]){a.dir=(a.dir+2)%4;a.role=a.role==='in'?'out':'in';}
 beltVisualMoves=new Map();return {ok:true,dir:m.dir};
}
function planTunnel(a,b,type='tunnel'){
 if(!a||!b||![a.x,a.z,b.x,b.z].every(Number.isInteger))return {ok:false,reason:'Selecione entrada e saída'};
 const i=idx(a.x,a.z),j=idx(b.x,b.z),dx=b.x-a.x,dz=b.z-a.z,dist=Math.abs(dx)+Math.abs(dz);
 if(i<0||j<0||grid[i]||grid[j])return {ok:false,reason:'Terminais precisam estar em células livres'};
 if(!unlocked(i)||!unlocked(j))return {ok:false,reason:'Região bloqueada'};
 if(vertice?.lot.has(i)||vertice?.lot.has(j))return {ok:false,reason:"Área reservada da VÉRTICE"};
 if(infin?.lot.has(i)||infin?.lot.has(j))return {ok:false,reason:"Área reservada da INFIN ENERGY"};
 if(nexus?.lot.has(i)||nexus?.lot.has(j))return {ok:false,reason:"Área reservada da PETROQUÍMICA NEXUS"};
 if(atlas?.lot.has(i)||atlas?.lot.has(j))return {ok:false,reason:"Área reservada da "+ATLAS_NAME};
 if(aurora?.lot.has(i)||aurora?.lot.has(j))return {ok:false,reason:"Área reservada do "+AURORA_NAME};
 if(timberReserved(i)||timberReserved(j))return {ok:false,reason:'Área reservada da TIMBER'};
 if(fleet.collision.occupied(i)||fleet.collision.occupied(j))return {ok:false,reason:'Veículo ocupando a área'};
 if(waterAt(i)||waterAt(j))return {ok:false,reason:'Terminais precisam estar em terra firme'};
 if(protectedWood(i)||protectedWood(j))return woodBlocked();
 if((dx&&dz)||dist<TUNNEL_MIN||dist>TUNNEL_MAX)return {ok:false,reason:'Linha reta, distância de 2 a 6 células'};
 if(!canBuild(type,2))return {ok:false,reason:'Materiais insuficientes para dois terminais'};
 const dir=dx>0?0:dz>0?1:dx<0?2:3;
 return {ok:true,i,j,dir,dist,...tunnelConnections(i,j,dir)};
}
function buildTunnel(a,b,type='tunnel'){
 const p=planTunnel(a,b,type);if(!p.ok)return p;
 pay(type);pay(type);
 writeGrid(p.i,{type,dir:p.dir,role:'in',link:p.j,...(type==='tunnel'?{item:null}:{status:'Vazio'})});
 writeGrid(p.j,{type,dir:p.dir,role:'out',link:p.i,...(type==='tunnel'?{item:null}:{status:'Vazio'})});
 tally(activity.built,type,2);
 return {...p,count:2};
}
function build(type,x,z,dir=0,flip=false){
 if(['tunnel','underpipe'].includes(type))return {ok:false,reason:'Construa os dois terminais juntos'};
 const check=plan(type,x,z,dir,flip);
 if(!check.ok)return check;
 if(type===DOCK.type&&nextDockId>=Number.MAX_SAFE_INTEGER)return {ok:false,reason:'Limite de estações atingido'};
 const m=type==='belt'?{type,dir:check.dir,item:null}:
 ['inserter','longinserter'].includes(type)?{type,dir:check.dir,filter:'all',status:'Sem conexão',transferTick:-1,electricOn:false}:
 isPowerNode({type})?newPowerNode(type,check.dir):
 ['pump','oilrig','refinery','reactor','electrolyzer','hydrogenfurnace'].includes(type)?{type,dir:check.dir,fluidOut:{},fluids:{},buf:{},out:{},t:0,heat:0,recipe:type==='hydrogenfurnace'?'dri':type==='reactor'?recipes.reactor[0]:null,depositId:check.depositId,electricOn:false,status:'Sem conexão'}:
 type==='vent'?{type,dir:check.dir,ventLimit:0,status:'Aguardando oxigênio'}:
 type==='pipe'?{type,dir:check.dir,status:'Vazio'}:
 isTankType(type)?{type,dir:check.dir,fluids:{},status:'Vazio'}:
 ['split','merge'].includes(type)?{type,dir:check.dir,flip,filters:['all','all'],turn:0,item:null}:
 type===DOCK.type?createDock(check.dir,nextDockId++):
 type==='workshop'?newWorkshop(check.dir):
 type==='smartwarehouse'?newSmartWarehouse(check.dir,flip):
 type==='laboratory'?newLaboratory(check.dir):
 isStationType(type)?newStation(type,check.dir):
 isPassive({type})?{type,dir:check.dir,stock:{},filter:'all',export:false}:
 {type,dir:check.dir,flip,buf:{},out:{},t:0,heat:0,status:'Aguardando',
  depositId:check.depositId,recipe:recipes[type]?.[0]||null};
 const worn=pay(type);if(worn)m.wear=worn;
 writeGrid(check.index,m);
 for(const i of check.cells.slice(1))writeGrid(i,{type:'part',owner:check.index});
 tally(activity.built,type);
 return {ok:true,index:check.index,type,depositId:check.depositId};
}

/**
 * Instala uma rota de esteiras sobre células ortogonais.
 * Os trechos reaproveitados nunca são sobrescritos; valida tudo antes de construir.
 * Pontos de máquinas no começo/fim do gesto são conexões, não construções.
 */
function buildBeltPath(points,defaultDir=0,previewOnly=false){
 if(!Array.isArray(points)||!points.length||points.length>256)
   return {ok:false,reason:'Caminho inválido (máximo 256 células)'};
 const cells=[];
 for(const p of points){
  if(!Number.isInteger(p?.x)||!Number.isInteger(p?.z)||idx(p.x,p.z)<0)
   return {ok:false,reason:'Esteira fora do mapa'};
  const old=cells[cells.length-1];
  if(old?.x===p.x&&old?.z===p.z)continue;
  if(old&&Math.abs(old.x-p.x)+Math.abs(old.z-p.z)!==1)
   return {ok:false,reason:'O caminho precisa ligar células vizinhas'};
  if(cells.some(v=>v.x===p.x&&v.z===p.z))
   return {ok:false,reason:'O caminho não pode cruzar a si mesmo'};
  cells.push({x:p.x,z:p.z});
 }
 const dirs=(p,q)=>q.x>p.x?0:q.z>p.z?1:q.x<p.x?2:3;
 const jobs=[];let reused=0;
 let firstEmpty=-1,lastEmpty=-1;
 const indices=cells.map(p=>idx(p.x,p.z));
 for(let n=0;n<cells.length;n++){
  if(!grid[indices[n]]){if(firstEmpty===-1)firstEmpty=n;lastEmpty=n;}
 }
 if(firstEmpty===-1)return {ok:false,reason:'Nenhuma célula vazia para construir'};
 const firstRoot=anchor(indices[0]),lastRoot=anchor(indices[indices.length-1]);
 const firstMachine=grid[firstRoot],lastMachine=grid[lastRoot];
 const source=firstMachine&&firstMachine.type!=='belt'?firstRoot:-1;
 const target=lastMachine&&lastMachine.type!=='belt'?lastRoot:-1;
 let sourceEnd=-1,targetStart=cells.length;
 if(source>=0){
  while(sourceEnd+1<indices.length&&anchor(indices[sourceEnd+1])===source)sourceEnd++;
  const d=dirs(cells[sourceEnd],cells[sourceEnd+1]);
  if(!canConnectOutput(indices[sourceEnd],d))return {ok:false,reason:'Comece na saída da máquina ('+(N[firstMachine.type]||firstMachine.type)+')'};
 }
 const powerTarget=indices.length>1&&infin?.inputs.has(lastRoot);
 const petroTarget=indices.length>1&&nexus?.inputs.has(lastRoot);
 const atlasTarget=indices.length>1&&atlas?.inputs.has(lastRoot);
 const companyTarget=atlasTarget||powerTarget||petroTarget||indices.length>1&&vertice?.inputs.has(lastRoot);
 if(companyTarget){
  targetStart=indices.length-1;
  if(!canConnectInput(lastRoot,dirs(cells[targetStart-1],cells[targetStart])))return {ok:false,reason:'Ligue a esteira pela frente da '+(powerTarget?'INFIN ENERGY':petroTarget?NEXUS_NAME:atlasTarget?ATLAS_NAME:'VÉRTICE')};
 }
 if(target>=0){
  while(targetStart>0&&anchor(indices[targetStart-1])===target)targetStart--;
  const d=dirs(cells[targetStart-1],cells[targetStart]);
  if(!canConnectInput(indices[targetStart],d))return {ok:false,reason:'Termine em uma entrada da máquina ('+(N[lastMachine.type]||lastMachine.type)+')'};
 }
 const tunnels=[],covered=new Set(),ends=new Set();
 const blocked=n=>{const m=grid[indices[n]];return n>sourceEnd&&n<targetStart&&(m?m.type!=='belt'||(n+1<cells.length&&m.dir!==dirs(cells[n],cells[n+1])):!plan('belt',cells[n].x,cells[n].z,n+1<cells.length?dirs(cells[n],cells[n+1]):defaultDir).ok);};
 for(let n=1;n<cells.length-1;n++){
  if(!blocked(n)||covered.has(n))continue;
  const a=n-1;if(grid[indices[a]]||ends.has(a))continue;
  const d=dirs(cells[a],cells[n]),turned=a>0&&dirs(cells[a-1],cells[a])!==d;
  for(let b=n+1;b<cells.length&&b-a<=TUNNEL_MAX;b++){
   if(dirs(cells[b-1],cells[b])!==d)break;
   if(grid[indices[b]]||blocked(b))continue;
   if(b+1<cells.length&&dirs(cells[b],cells[b+1])!==d)continue;
   const p=planTunnel(cells[a],cells[b]);if(!p.ok)continue;
   // A boca só recebe itens vindos em linha reta: logo depois de uma curva, a linha pararia.
   if(turned)return {ok:false,reason:'Deixe uma esteira reta entre a curva e a subterrânea'};
   tunnels.push({a:cells[a],b:cells[b],dir:d});ends.add(a);ends.add(b);
   for(let k=a;k<=b;k++)covered.add(k);
   break;
  }
 }
 const directions=[];
 for(let n=0;n<cells.length;n++){
  if(covered.has(n)||(companyTarget&&n===targetStart)){directions.push(null);continue;}
  const p=cells[n],i=indices[n],m=grid[i];
  let dir=n+1<cells.length?dirs(p,cells[n+1]):
    n>0?dirs(cells[n-1],p):((defaultDir%4)+4)%4;
  if(m){
   if(m.type==='belt'){
    if(n+1<cells.length&&m.dir!==dir)
     return {ok:false,reason:'Esteira existente segue outra direção na célula '+p.x+', '+p.z};
    if(n>0&&dirs(cells[n-1],p)===(m.dir+2)%4)
     return {ok:false,reason:'Esteira no sentido contrário na célula '+p.x+', '+p.z};
    directions.push(m.dir);reused++;continue;
   }
   if(n<=sourceEnd||n>=targetStart){directions.push(null);reused++;continue;}
   return {ok:false,reason:'Há uma estrutura bloqueando o caminho em '+p.x+', '+p.z};
  }
  const check=plan('belt',p.x,p.z,dir);
  if(!check.ok)return check;
  jobs.push({x:p.x,z:p.z,dir});directions.push(dir);
 }
 if(!sandbox)for(const [type,count] of [['belt',jobs.length],['tunnel',tunnels.length*2]]){const n=kitsMissing(type,count);if(n)return {ok:false,reason:buyReason(type,n)};}
 const costs={};
 for(const [type,count] of [['belt',jobs.length],['tunnel',tunnels.length*2]])for(const [k,v] of Object.entries(C[type]))costs[k]=(costs[k]||0)+v*Math.max(0,count-(kit[type]||0));
 if(!sandbox&&Object.entries(costs).some(([k,v])=>(inv[k]||0)<v))return {ok:false,reason:'Materiais insuficientes para esteiras e subterrâneas'};
 const occupied=[...jobs.map(p=>idx(p.x,p.z)),...tunnels.flatMap(t=>[idx(t.a.x,t.a.z),idx(t.b.x,t.b.z)])];
 if(previewOnly)return {ok:true,built:jobs.length+tunnels.length*2,beltCount:jobs.length,tunnels,occupied,reused,directions,connectedSource:source>=0||firstMachine?.type==='belt',connectedTarget:target>=0||!!companyTarget||lastMachine?.type==='belt'};
 // Transação: nenhuma alteração de mapa até todas as verificações passarem.
 for(const t of tunnels){const result=buildTunnel(t.a,t.b);if(!result.ok)throw Error(result.reason);}
 for(const job of jobs){
  const result=build('belt',job.x,job.z,job.dir);
  if(!result.ok)throw Error('Construção inconsistente no LAB: '+result.reason);
 }
 return {ok:true,built:jobs.length+tunnels.length*2,beltCount:jobs.length,tunnels,occupied,reused,directions,connectedSource:source>=0||firstMachine?.type==='belt',connectedTarget:target>=0||!!companyTarget||lastMachine?.type==='belt'};
}

// Movimento transacional: a estrutura original permanece até a confirmação.
function planMove(source,x,z,dir,flip){
 if(!Number.isInteger(source)||source<0||source>=grid.length)return {ok:false,reason:'Origem inválida'};
 const root=anchor(source),m=grid[root];
 if(!m||!allowedTypes.has(m.type))return {ok:false,reason:'Estrutura não pode ser movida'};
 if(workshopOccupied(root))return {ok:false,reason:'Retire o veículo da oficina antes de mover'};
 if(['tunnel','underpipe'].includes(m.type))return {ok:false,reason:'Selecione o par para mover'};
 const d=dir===undefined?m.dir:dir;
 const f=flippable(m.type)?(flip===undefined?!!m.flip:!!flip):!!m.flip;
 return plan(m.type,x,z,d,f,root);
}
function moveAt(source,x,z,dir,flip){
 const check=planMove(source,x,z,dir,flip);
 if(!check.ok)return check;
 const root=anchor(source),m=grid[root];
 // Reaproveitar o próprio objeto: buffers, estoque, receita e combustível não se perdem.
 for(let j=0;j<grid.length;j++)if(j===root||(grid[j]?.type==='part'&&grid[j].owner===root))writeGrid(j,null);
 m.dir=check.dir;
 if(isSmart(m)||m.type===DOCK.type){m.electricOn=false;m.status='Sem conexão';}
 if(m.type==='workshop')Object.assign(m,newWorkshop(m.dir,m.lights,m.stock,m.export));
 if('flip' in m)m.flip=check.flip;
 if((extract(m)||m.type==='oilrig')&&m.depositId!==check.depositId){
  // Uma jazida diferente exige iniciar um novo ciclo de extração.
  m.depositId=check.depositId;m.t=0;m.selfBurn=false;
 }
 writeGrid(check.index,m);
 for(const j of check.cells.slice(1))writeGrid(j,{type:'part',owner:check.index});
 beltVisualMoves=new Map();
 return {ok:true,index:check.index,type:m.type,dir:m.dir};
}
// Seleção por área: uma estrutura de várias células conta apenas uma vez.
function selectArea(x1,z1,x2,z2){
 if(![x1,z1,x2,z2].every(Number.isInteger))return [];
 const roots=new Set();
 for(let z=Math.max(0,Math.min(z1,z2));z<=Math.min(H-1,Math.max(z1,z2));z++)
  for(let x=Math.max(0,Math.min(x1,x2));x<=Math.min(W-1,Math.max(x1,x2));x++){
   const i=anchor(idx(x,z));if(allowedTypes.has(grid[i]?.type))roots.add(i);
  }
 for(const i of [...roots])if(['tunnel','underpipe'].includes(grid[i]?.type))roots.add(grid[i].link);
 return [...roots].sort((a,b)=>a-b);
}
function groupRoots(sources){
 if(!Array.isArray(sources)||!sources.length||sources.some(i=>!Number.isInteger(i)||i<0||i>=grid.length))return null;
 const roots=new Set(sources.map(anchor));
 for(const i of [...roots])if(['tunnel','underpipe'].includes(grid[i]?.type))roots.add(grid[i].link);
 return [...roots].every(i=>allowedTypes.has(grid[i]?.type))?[...roots]:null;
}
function groupCells(sources){
 const roots=groupRoots(sources);if(!roots)return [];
 const set=new Set(roots);
 return grid.flatMap((m,i)=>m&&set.has(anchor(i))?[i]:[]);
}
function planGroupMove(sources,dx,dz){
 const roots=groupRoots(sources);
 if(!roots)return {ok:false,reason:'Seleção inválida'};
 if(!Number.isInteger(dx)||!Number.isInteger(dz))return {ok:false,reason:'Deslocamento inválido'};
 if(roots.some(workshopOccupied))return {ok:false,reason:'Retire o veículo da oficina antes de mover'};
 const ignore=new Set(roots),dest=new Set(),jobs=[];
 for(const root of roots){
  const m=grid[root],p=coords(root),check=plan(m.type,p.x+dx,p.z+dz,m.dir,!!m.flip,ignore);
  if(!check.ok)return {ok:false,reason:(N[m.type]||m.type)+': '+check.reason};
  for(const i of check.cells){if(dest.has(i))return {ok:false,reason:'Estruturas sobrepostas'};dest.add(i);}
  jobs.push({root,...check});
 }
 return {ok:true,jobs};
}
function moveGroup(sources,dx,dz){
 const check=planGroupMove(sources,dx,dz);if(!check.ok)return check;
 const roots=new Set(check.jobs.map(j=>j.root)),objects=check.jobs.map(j=>grid[j.root]),mapped=new Map(check.jobs.map(j=>[j.root,j.index]));
 for(let i=0;i<grid.length;i++)if(grid[i]&&roots.has(anchor(i)))writeGrid(i,null);
 for(let n=0;n<check.jobs.length;n++){
  const j=check.jobs[n],m=objects[n];
  if(['tunnel','underpipe'].includes(m.type))m.link=mapped.get(m.link);
  if((extract(m)||m.type==='oilrig')&&m.depositId!==j.depositId){m.depositId=j.depositId;m.t=0;m.selfBurn=false;}
  if(isSmart(m)||m.type===DOCK.type){m.electricOn=false;m.status='Sem conexão';}
  if(m.type==='workshop')Object.assign(m,newWorkshop(m.dir,m.lights,m.stock,m.export));
  writeGrid(j.index,m);for(const i of j.cells.slice(1))writeGrid(i,{type:'part',owner:j.index});
 }
 beltVisualMoves=new Map();
 return {ok:true,count:check.jobs.length,indices:check.jobs.map(j=>j.index)};
}
// Copiar somente a configuração, nunca os itens, combustível ou progresso.
function planGroupCopy(sources,dx,dz){
 const roots=groupRoots(sources);
 if(!roots)return {ok:false,reason:'Seleção inválida'};
 if(!Number.isInteger(dx)||!Number.isInteger(dz))return {ok:false,reason:'Deslocamento inválido'};
 const dest=new Set(),jobs=[],needed={},kits={},buy={};
 for(const root of roots){
  const m=grid[root],p=coords(root),check=plan(m.type,p.x+dx,p.z+dz,m.dir,!!m.flip,new Set());
  if(!check.ok)return {ok:false,reason:(N[m.type]||m.type)+': '+check.reason};
  for(const i of check.cells){if(dest.has(i))return {ok:false,reason:'Estruturas sobrepostas'};dest.add(i);}
  jobs.push({root,type:m.type,...check});
  if(!sandbox){
   if((kits[m.type]||0)<(kit[m.type]||0))kits[m.type]=(kits[m.type]||0)+1;
   else if(!canHandBuild(m.type))buy[m.type]=(buy[m.type]||0)+1;
   else for(const [k,n] of Object.entries(C[m.type]||{}))needed[k]=(needed[k]||0)+n;
  }
 }
 if(Object.keys(buy).length)return {ok:false,reason:Object.entries(buy).map(([k,n])=>buyReason(k,n)).join(' · '),needed,kits,buy};
 const missing=Object.fromEntries(Object.entries(needed).filter(([k,n])=>(inv[k]||0)<n).map(([k,n])=>[k,n-(inv[k]||0)]));
 if(Object.keys(missing).length)return {ok:false,reason:'Faltam: '+Object.entries(missing).map(([k,n])=>n+' '+(I[k]?.[0]||k)).join(' · '),needed,kits,missing};
 return {ok:true,jobs,needed,kits};
}
function copyGroup(sources,dx,dz){
 const check=planGroupCopy(sources,dx,dz);if(!check.ok)return check;
 if(!Number.isSafeInteger(nextDockId+check.jobs.filter(j=>j.type===DOCK.type).length))return {ok:false,reason:'Limite de estações atingido'};
 // Criar todos os objetos novos antes de alterar mapa ou inventário.
 const mapped=new Map(check.jobs.map(j=>[j.root,j.index]));
 const copies=check.jobs.map(j=>{
  const m=grid[j.root],type=j.type;
  if(type==='belt')return {type,dir:j.dir,item:null};
  if(['tunnel','underpipe'].includes(type))return {type,dir:j.dir,role:m.role,link:mapped.get(m.link),...(type==='tunnel'?{item:null}:{status:'Vazio'})};
  if(isArm(m))return {type,dir:j.dir,filter:m.filter,status:'Sem conexão',transferTick:-1,electricOn:false};
  if(isPowerNode(m))return newPowerNode(type,j.dir);
  if(['pump','oilrig','refinery','reactor','electrolyzer','hydrogenfurnace'].includes(type))return {type,dir:j.dir,fluidOut:{},fluids:{},buf:{},out:{},t:0,heat:0,recipe:type==='hydrogenfurnace'?'dri':type==='reactor'?m.recipe:null,depositId:j.depositId,electricOn:false,status:'Sem conexão'};
  if(type==='vent')return {type,dir:j.dir,ventLimit:m.ventLimit,status:'Aguardando oxigênio'};
  if(type==='pipe')return {type,dir:j.dir,status:'Vazio'};
  if(isTankType(type))return {type,dir:j.dir,fluids:{},...(m.filter?{filter:m.filter}:{}),status:'Vazio',...depotSettings(m)};
  if(['split','merge'].includes(type))return {type,dir:j.dir,flip:j.flip,filters:[...m.filters],turn:0,item:null};
  if(type===DOCK.type)return createDock(j.dir,nextDockId++);
  if(type==='workshop')return newWorkshop(j.dir,m.lights,{},m.export);
  if(isSmart(m))return newSmartWarehouse(j.dir,j.flip,m);
  if(isLab(m))return newLaboratory(j.dir,m.on,m.filter);
  if(isStation(m))return newStation(type,j.dir,m.on,m.filter);
  if(isPassive(m))return {type,dir:j.dir,stock:{},filter:m.filter||'all',export:!!m.export,...depotSettings(m)};
  return {type,dir:j.dir,flip:j.flip,buf:{},out:{},t:0,heat:0,status:'Aguardando',depositId:j.depositId,recipe:m.recipe};
 });
 if(!sandbox){
  const left={...check.kits};
  for(const [k,n] of Object.entries(check.kits))kit[k]-=n;
  // Unidades já usadas chegam ao novo lugar com o desgaste que tinham.
  for(const m of copies)if(left[m.type]>0){left[m.type]--;const worn=wear.fetch(m.type);if(worn)m.wear=worn;}
  for(const [k,n] of Object.entries(check.needed))inv[k]-=n;
 }
 for(let n=0;n<check.jobs.length;n++){
  const j=check.jobs[n];writeGrid(j.index,copies[n]);tally(activity.built,copies[n].type);
  for(const i of j.cells.slice(1))writeGrid(i,{type:'part',owner:j.index});
 }
 return {ok:true,count:check.jobs.length,indices:check.jobs.map(j=>j.index)};
}
function workshopOccupied(i){
 const m=grid[i];
 if(!isWorkshop(m))return false;
 const {x,z}=coords(i);
 return workshopIndices(x,z).some(fleet.collision.occupied);
}
const workshopBusy=i=>!!grid[i].assembly||workshopOccupied(i);
// Depósito com conteúdo não sai do lugar: primeiro é preciso retirar, transferir ou drenar.
const filledReason=i=>{
 const m=grid[i];if(!isDepot(m)||!depotUsed(m))return null;
 return N[m.type]+' com conteúdo. '+(isTank(m)?'Transfira ou drene o fluido antes de remover':'Retire os materiais antes de remover');
};
function removeGroup(sources){
 const roots=groupRoots(sources);if(!roots)return {ok:false,reason:'Seleção inválida'};
 const filled=roots.map(filledReason).find(Boolean);if(filled)return {ok:false,reason:filled};
 if(roots.some(workshopBusy))return {ok:false,reason:'Conclua a montagem e retire o veículo da oficina'};
 const docked=roots.filter(i=>grid[i].type===DOCK.type&&grid[i].drone).length;
 if(docked&&!Number.isSafeInteger(inv.dr01+docked))return {ok:false,reason:'Inventário cheio'};
 const set=new Set(roots);
 for(const i of roots){
  const m=grid[i];maintenance.cancel(i);removeDockDrone(m,inv);if(m.item)pocket(m.item)[m.item]++;take(m.buf);take(m.out);take(m.stock);take(m.research?.left);kit[m.type]++;wear.store(m);
 }
 for(let i=0;i<grid.length;i++)if(grid[i]&&set.has(anchor(i)))writeGrid(i,null);
 beltVisualMoves=new Map();return {ok:true,count:roots.length};
}
// Condição de uma máquina. null se o tipo não desgasta. As fatias comparam com a máquina nova.
function conditionAt(x,z){
 const i=anchor(idx(x,z)),m=grid[i];if(!upkeep.advanced||!m||!wear.wears(m))return null;
 const h=wear.integrity(m);
 return {index:i,type:m.type,integrity:h,level:wear.condition(m),efficiency:wear.efficiency(m),consumption:isGenerator(m)?1:wear.consumption(m),
  failing:m.wear?.fail||0,forecast:maintenance.forecast(m),order:maintenance.order(i),kit:kitFor(m.type),need:serviceNeed(m.type,h),reachable:maintenance.reachable(i)};
}
// Todas as máquinas que desgastam, da pior para a melhor.
function machineConditions(){
 const list=[];if(!upkeep.advanced)return list;
 for(const i of activeMachineIndices()){const m=grid[i];if(wear.wears(m))list.push({index:i,type:m.type,integrity:wear.integrity(m),level:wear.condition(m),failing:m.wear?.fail||0,forecast:maintenance.forecast(m),category:maintenanceCategory(m.type),ordered:!!m.service});}
 return list.sort((a,b)=>a.integrity-b.integrity||a.index-b.index);
}
// Ordens de manutenção para uma lista de máquinas, por qualquer célula delas.
const orderMaintenance=(list,options)=>!upkeep.advanced?{ok:false,reason:'A manutenção desta partida é automática'}:maintenance.request(Array.isArray(list)?list.map(i=>Number.isInteger(i)?anchor(i):-1):list,options);
const cancelMaintenance=i=>maintenance.cancel(anchor(i));
// Kits de manutenção e estações do jogador: no inventário, nos depósitos, nas estações e reservados
// em ordens. O que está em esteiras ou na saída de máquinas não entra.
function maintenanceGoods(){
 const goods={},add=(k,n)=>{if(n>0)goods[k]=(goods[k]||0)+n;};
 for(const k of serviceKitKeys)add(k,inv[k]);
 for(const k of TYPES)if(isStationType(k))add(k,kit[k]);
 for(const m of grid){
  if(!m||m.type==='part')continue;
  if(isStation(m))add(m.type,1);
  if(isStation(m)||isDepot(m))for(const k of serviceKitKeys)add(k,m.stock?.[k]); // tanques guardam fluidos, sem stock
  const s=m.service;if(s)add(kitFor(m.type),s.kits+(Math.abs(s.open-1/fullKits[m.type])<1e-9?1:0));
 }
 return goods;
}
const goodsValue=goods=>Object.entries(goods).reduce((sum,[k,n])=>sum+n*costOf(k),0);
// Da troca única, o que ainda está com o jogador.
function tradeGoods(){
 const {trade}=upkeep.state;if(!trade||sandbox)return {};
 const have=maintenanceGoods();return Object.fromEntries(Object.entries(trade).map(([k,n])=>[k,Math.min(n,have[k]||0)]).filter(([,n])=>n));
}
// Chamada com as ordens já canceladas: os kits reservados voltaram.
function sellMaintenanceGoods(){
 const goods=tradeGoods(),total=goodsValue(goods);if(!total)return 0;
 const take=(stock,k,n)=>{const got=Math.min(n,stock[k]||0);if(got)stock[k]-=got;return n-got;};
 // Estações primeiro: ao sair do mapa, devolvem os kits ao inventário.
 for(const [k,count] of Object.entries(goods))if(isStationType(k)){
  let n=count;
  for(let i=0;i<grid.length&&n;i++)if(grid[i]?.type===k){const p=coords(i);if(removeAt(p.x,p.z).ok)n--;}
  for(n=count;n&&kit[k];n--){kit[k]--;wear.fetch(k);}
 }
 for(const [k,count] of Object.entries(goods))if(!isStationType(k)){
  let n=take(inv,k,count);
  for(const m of grid)if(n&&(isStation(m)||isDepot(m))&&m.stock?.[k]){n=take(m.stock,k,n);if(!m.stock[k])delete m.stock[k];}
 }
 cash+=total;return total;
}
// Situação da manutenção, para a interface. offer: a troca única por dinheiro, enquanto disponível.
function upkeepStatus(){
 const {mode,ask}=upkeep.state,goods=tradeGoods(),total=goodsValue(goods);
 return {mode,ask,lastMinute:upkeep.last(),offer:total?{goods,total}:null};
}
// O desgaste das máquinas fica guardado e volta com o modo avançado.
function setUpkeep(mode){
 const {state}=upkeep;if(!['simple','advanced'].includes(mode))return {ok:false,reason:'Modo inválido'};
 state.ask=false;if(mode===state.mode)return {ok:true,mode,total:0};
 let total=0;
 if(mode==='simple'){
  maintenance.cancelAll();
  total=sellMaintenanceGoods();if(!sandbox)state.trade=null;
 }else for(const m of grid)if(m?.wear)delete m.wear.trend; // a previsão recomeça
 state.mode=mode;power.invalidate();maintenance.invalidate();
 return {ok:true,mode,total};
}
// Troca a estação pela versão seguinte no lugar, com o kit dela. Estoque, ajustes e ordens ficam.
function upgradeStation(x,z){
 const i=anchor(idx(x,z)),m=grid[i],next=isStation(m)&&stationRules[m.type].next;
 if(!next)return {ok:false,reason:'Não há versão superior'};
 if(!sandbox&&!kit[next])return {ok:false,reason:buyReason(next)};
 maintenance.cancel(i);
 const old={type:m.type,wear:m.wear};delete m.wear;
 if(!sandbox){
  kit[next]--;const worn=wear.fetch(next);if(worn)m.wear=worn;
  kit[old.type]++;wear.store(old);
 }
 m.type=next;m.electricOn=false;m.status=m.on?'Sem conexão':'Desligada';power.invalidate();maintenance.invalidate();
 return {ok:true,type:next,index:i};
}
// Evolução de um depósito no lugar: usa o kit da próxima categoria e devolve o atual. Conteúdo,
// filtros, regras e alertas ficam. Trechos absorvidos voltam ao estoque e a carga deles entra no depósito.
const planEvolution=createEvolution({grid,coords,idx,near,anchor,plan,outputLinks,canConnectInput,smartLayout,isArm,fluidLinks,fluidPorts,isFluidNode});
function evolutionPlan(x,z){
 const i=anchor(idx(x,z)),m=grid[i];if(!isDepot(m)||!depots[m.type].next)return {ok:false,reason:'Não há categoria superior'};
 const {next}=depots[m.type];
 if(m.drain)return {ok:false,type:next,reason:'Aguarde o fim do esvaziamento'};
 if(!sandbox&&!kit[next])return {ok:false,type:next,reason:buyReason(next)};
 return {type:next,...planEvolution(i)};
}
function evolveStorage(x,z){
 const p=evolutionPlan(x,z);if(!p.ok)return p;
 const i=anchor(idx(x,z)),m=grid[i],{size}=depots[p.type],at=coords(p.index),line=isTank(m)?'pipe':'belt';
 if(!sandbox){kit[p.type]--;const worn=wear.fetch(p.type);if(worn)m.wear=worn;kit[m.type]++;}
 const cargo=p.absorbed.map(j=>grid[j].item).filter(Boolean);
 for(const j of depotCells(i))writeGrid(j,null);
 for(const j of p.absorbed){writeGrid(j,null);if(!sandbox)kit[line]++;}
 // A reserva simples vira a regra de cada produto guardado.
 if(m.keep){m.rules=Object.fromEntries(Object.keys(m.stock).filter(k=>m.stock[k]>0).map(k=>[k,{min:m.keep}]));if(!Object.keys(m.rules).length)delete m.rules;delete m.keep;}
 delete m.ports;delete m.nextPort;m.type=p.type;m.dir=p.dir;Object.assign(m,p.config);
 if(isSmart(m)){delete m.export;Object.assign(m,{flip:p.flip,nextOutput:0,outputState:m.outputs.map(o=>o.enabled?'waiting':'off'),electricOn:false,status:'Sem conexão'});}
 writeGrid(p.index,m);
 for(let n=1;n<size*size;n++)writeGrid(idx(at.x+n%size,at.z+Math.floor(n/size)),{type:'part',owner:p.index});
 for(const k of cargo)if(storable(m,k)&&depotRoom(m,k)>0)m.stock[k]=(m.stock[k]||0)+1;else pocket(k)[k]++;
 beltVisualMoves=new Map();fluidInfo.clear();
 return {ok:true,type:p.type,index:p.index,absorbed:p.absorbed.length};
}
function depotCells(i){const p=coords(i),{size}=depots[grid[i].type];return Array.from({length:size*size},(_,n)=>idx(p.x+n%size,p.z+Math.floor(n/size)));}
function upgradeCost(type){return ELECTRIC_UPGRADES[type]?{motor:1,wire:4,...(type==='furnace'?{gear:2}:{})}:null;}
function upgradeAt(x,z){
 const i=anchor(idx(x,z)),m=grid[i],cost=upgradeCost(m?.type);
 if(!cost)return {ok:false,reason:'Estrutura não possui conversão elétrica'};
 if(!conversionUnlocked(m.type))return {ok:false,reason:'Exige o projeto '+conversionProject(m.type).name};
 const missing=Object.entries(cost).filter(([k,n])=>!sandbox&&(inv[k]||0)<n);
 if(missing.length)return {ok:false,reason:'Faltam: '+missing.map(([k,n])=>(n-(inv[k]||0))+' '+I[k][0]).join(' · ')};
 if(!sandbox)for(const [k,n] of Object.entries(cost))inv[k]-=n;
 maintenance.cancel(i); // o kit reservado era da versão convencional
 const recipe=recipeInputs(m);
 for(const k of Object.keys(m.buf))if(!recipe[k]){inv[k]+=m.buf[k];delete m.buf[k];}
 m.type=ELECTRIC_UPGRADES[m.type];m.heat=0;m.selfBurn=false;m.electricOn=false;m.status='Sem conexão';power.invalidate();
 return {ok:true,type:m.type,index:i};
}
function removeAt(x,z){
 const i=idx(x,z),root=anchor(i),m=grid[root];
 if(!m||m.type==='part')return {ok:false,reason:'Não há estrutura aqui'};
 if(['shiplarge','lumberyard'].includes(m.type))return {ok:false,reason:'Estrutura regional permanente'};
 if(workshopBusy(root))return {ok:false,reason:'Conclua a montagem e retire o veículo da oficina'};
 const filled=filledReason(root);if(filled)return {ok:false,reason:filled};
 if(['tunnel','underpipe'].includes(m.type))return removeGroup([root]);
 if(m.type===DOCK.type&&m.drone&&!removeDockDrone(m,inv))return {ok:false,reason:'Inventário cheio'};
 maintenance.cancel(root);
 if(m.item)pocket(m.item)[m.item]++;take(m.buf);take(m.out);take(m.stock);take(m.research?.left);kit[m.type]++;wear.store(m);
 // Remoção deve sempre liberar todas as células, mesmo com a jazida esgotada.
 writeGrid(root,null);
 for(let j=0;j<grid.length;j++)if(grid[j]?.type==='part'&&grid[j].owner===root)writeGrid(j,null);
 return {ok:true,type:m.type};
}
function rotateAt(x,z){
 const root=anchor(idx(x,z)),m=grid[root];
 if(!m||m.type==='part')return {ok:false,reason:'Não há estrutura aqui'};
 if(['tunnel','underpipe'].includes(m.type))return {ok:false,reason:'Reconstrua o par para alterar a direção'};
 const p=coords(root),d=(m.dir+1)%4;
 const check=plan(m.type,p.x,p.z,d,!!m.flip,root);
 if(!check.ok)return check;
 for(let j=0;j<grid.length;j++)if(grid[j]?.type==='part'&&grid[j].owner===root)writeGrid(j,null);
 m.dir=d;
 for(const j of check.cells.slice(1))writeGrid(j,{type:'part',owner:root});
 return {ok:true,dir:d};
}
function flipAt(x,z){
 const root=anchor(idx(x,z)),m=grid[root];
 if(!m||!flippable(m.type))return {ok:false,reason:'Só divisor e montadora permitem espelhar'};
 const p=coords(root),check=plan(m.type,p.x,p.z,m.dir,!m.flip,root);
 if(!check.ok)return check;
 for(let j=0;j<grid.length;j++)if(grid[j]?.type==='part'&&grid[j].owner===root)writeGrid(j,null);
 m.flip=!m.flip;
 for(const j of check.cells.slice(1))writeGrid(j,{type:'part',owner:root});
 return {ok:true,flip:m.flip};
}
function inspectAt(x,z){const j=anchor(idx(x,z)),m=grid[j];return m?{...m,index:j,position:coords(j)}:null;}

 // LAB save schema 1: snapshot of simulation only, independent of rendering.
 const cloneSave=o=>JSON.parse(JSON.stringify(o));
 let publicRoads=null,roadSave=null,deferredVehicles=null;
 function exportState(){
  return cloneSave({schema:1,W,H,eterStory:eterStory.snapshot(),...(etherSafe.snapshot()?{etherSafe:etherSafe.snapshot()}:{}),vehicles:fleet.snapshot(),...(nextDockId>1?{nextDockId}:{}),...(scrap?{scrap:[...scrap]}:{}),...(projects.snapshot()?{projects:projects.snapshot()}:{}),...(power.snapshot()?{power:power.snapshot()}:{}),...(wear.snapshot()?{usedKits:wear.snapshot()}:{}),...(storageAlerts.snapshot()?{storage:storageAlerts.snapshot()}:{}),maintenance:maintenance.snapshot(),upkeep:upkeep.snapshot(),grid,deposits,depositReserveVersion:DEPOSIT_RESERVE_VERSION,inv,kit,produced,selfUse,cash,clock,...(bench.snapshot()?{bench:bench.snapshot()}:{}),
   tutorialIronProduced,tutorialIronDelivered,...(timberIntro?{timberIntro}:{}),...([activity.collected,activity.delivered.manual,activity.delivered.auto,activity.built,activity.services].some(o=>Object.keys(o).length)?{activity}:{}),tutorialSales,...(progression&&variety.snapshot()?{variety:variety.snapshot()}:{}),...(progression&&trends.snapshot()?{trends:trends.snapshot()}:{}),salesByProduct,regions:regions.map(r=>r.owned),hydrologyVersion:2,water:Array.from(water),market:market.snapshot(),...(publicRoads?{villageRoads:publicRoads.snapshot()}: {})});
 }
 function restoreState(raw){
  const s=cloneSave(raw),fail=()=>{throw Error('Save da região inválido');};
  const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const count=v=>Number.isSafeInteger(v)&&v>=0;
  const index=v=>Number.isInteger(v)&&v>=0&&v<W*H;
  const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
  const counts=(o,keys)=>obj(o)&&Object.entries(o).every(([k,v])=>keys.includes(k)&&count(v));
  const items=cargoKeys,dockIds=new Set();
  if(!obj(s)||s.schema!==1||s.W!==W||s.H!==H||!Array.isArray(s.grid)||s.grid.length!==grid.length||
     !Array.isArray(s.deposits)||(regional?!(s.deposits.length===7||s.deposits.length===105):![6,7].includes(s.deposits.length))||!Number.isSafeInteger(s.cash)||!count(s.clock)||
     !counts(s.inv,Object.keys(I))||!counts(s.kit,TYPES)||!counts(s.produced,items)||!counts(s.selfUse,Object.keys(I))||
     !obj(s.tutorialSales)||!counts(s.tutorialSales.manual,items)||!counts(s.tutorialSales.auto,items)||
     typeof s.tutorialIronProduced!=='boolean'||typeof s.tutorialIronDelivered!=='boolean')fail();
  if(s.timberIntro!==undefined){
   if(!obj(s.timberIntro)||!count(s.timberIntro.delivered)||s.timberIntro.delivered>INTRO_TIMBER_COUNT||[s.timberIntro.at,s.timberIntro.end].some(n=>n!==undefined&&!count(n)))fail();
   const {delivered,at,end}=s.timberIntro;
   timberIntro={delivered,...(at===undefined?{}:{at}),...(end===undefined?{}:{end})};
  }
  if(s.activity!==undefined){
   const {collected,delivered,built={},services={}}=obj(s.activity)?s.activity:{};
   if(!counts(collected,items)||!obj(delivered)||!counts(delivered.manual,items)||!counts(delivered.auto,items)||!counts(built,TYPES)||!counts(services,['manual','station']))fail();
   Object.assign(activity.built,built);Object.assign(activity.services,services);Object.assign(activity.collected,collected);Object.assign(activity.delivered.manual,delivered.manual);Object.assign(activity.delivered.auto,delivered.auto);
  }
  if(s.scrap!==undefined){
   if(!Array.isArray(s.scrap)||s.scrap.some(p=>!Array.isArray(p)||p.length!==2||!index(p[0])||!count(p[1])||p[1]>1000)||
      new Set(s.scrap.map(p=>p[0])).size!==s.scrap.length)fail();
   scrap=new Map(s.scrap);
  }
  if(s.power!==undefined&&(!obj(s.power)||typeof s.power.blackout!=='boolean'&&!(Array.isArray(s.power.blackout)&&s.power.blackout.length<=grid.length&&s.power.blackout.every(i=>Number.isSafeInteger(i)&&i>=0&&i<grid.length))||
   s.power.wait!==undefined&&!(Array.isArray(s.power.wait)&&s.power.wait.length<=grid.length&&s.power.wait.every(p=>Array.isArray(p)&&p.length===2&&p.every(n=>Number.isSafeInteger(n)&&n>=0)&&p[0]<grid.length))))fail();
  power.restore(s.power);
  if(!storageAlerts.restore(s.storage))fail();
  if(!wear.restore(s.usedKits,s.kit,TYPES)||!maintenance.restore(s.maintenance))fail();
  nextDockId=s.nextDockId??1;
  if(!Number.isSafeInteger(nextDockId)||nextDockId<1)fail();
  if(s.depositReserveVersion===undefined){
   for(const d of s.deposits){
    if(!obj(d)||!count(d.n)||!count(d.max)||d.n>d.max||d.max>Number.MAX_SAFE_INTEGER/2)fail();
    d.n*=2;d.max*=2;
   }
   s.depositReserveVersion=DEPOSIT_RESERVE_VERSION;
  }else if(s.depositReserveVersion!==DEPOSIT_RESERVE_VERSION)fail();
  const restoredLand=Array(W*H).fill(null);
  const resourceKeys=['coal','iron','wood','stone','copper','limestone','oil'];
  s.deposits.forEach((d,id)=>{
   if(!obj(d)||!(regional?resourceKeys.includes(d.k):d.k===resourceKeys[id])||!count(d.n)||!count(d.max)||!d.max||d.n>d.max||
      !Array.isArray(d.cells)||d.cells.length!==5)fail();
   for(const i of d.cells){if(!index(i)||restoredLand[i]!==null)fail();restoredLand[i]=id;}
  });
  if(s.deposits.length===6){let cells=null;for(let z=2;z<H-2&&!cells;z++)for(let x=2;x<W-2&&!cells;x++){const a=[[0,0],[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dz])=>idx(x+dx,z+dz));if(a.every(i=>restoredLand[i]===null&&!s.grid[i]))cells=a;}if(!cells)fail();for(const i of cells)restoredLand[i]=6;s.deposits.push({k:'oil',n:13500,max:13500,cells});}
  const expectedOwners=new Map();let ships=0,lumberyards=0;
  s.grid.forEach((m,i)=>{
   if(m===null)return;
   if(!obj(m))fail();
   if(m.type==='part'){if(!index(m.owner)||m.owner===i)fail();return;}
   if(![...TYPES,'shiplarge','lumberyard'].includes(m.type)||!Number.isInteger(m.dir)||m.dir<0||m.dir>3)fail();
   if(m.wear!==undefined&&(!wear.wears(m)||!wear.validRecord(m.wear)))fail();
   if(m.service!==undefined&&!maintenance.validService(m,s.grid))fail();
   const p=coords(i);let cells=[i];
   if(m.type==='shiplarge'){ships++;cells=shipCells(p.x,p.z);if(!count(m.revenue))fail();}
   if(m.type==='lumberyard'){lumberyards++;cells=lumberCells(p.x,p.z);
    if(m.company!==undefined&&!validCompany(m.company))fail();
    if(m.trainingPlanks!==undefined&&(m.company!==undefined||!count(m.trainingPlanks)||m.trainingPlanks>20))fail();
    if(m.dir!==1||cells.some(j=>!index(j)||restoredLand[j]!==null))fail();}
   if(m.type==='workshop'){
    if(typeof m.lights!=='boolean')fail();
    cells=workshopIndices(p.x,p.z);
    if(m.export!==undefined&&typeof m.export!=='boolean')fail();
    if(m.stock===undefined)m.stock={}; // LAB 0.3.12–13
    if(!obj(m.stock)||Object.keys(m.stock).some(k=>!workshopMaterials.has(k)&&k!==dr01.product))fail();
    s.grid[i]=newWorkshop(m.dir,m.lights,m.stock,m.export);
    if(m.assembly!==undefined)s.grid[i].assembly=restoreAssembly(m.assembly,fail);
   }
   if(m.type===DOCK.type)s.grid[i]=restoreDock(m,nextDockId,dockIds,fail);
   if(isSmart(m))cells=smartCells(p.x,p.z);
   if(isWide(m.type))cells.push(idx(p.x+1,p.z),idx(p.x,p.z+1),idx(p.x+1,p.z+1));
   if(['split','merge'].includes(m.type)){
    cells.push(side(i,m.dir,!!m.flip));
    if(!Array.isArray(m.filters)||m.filters.length!==2||m.filters.some(k=>k!=='all'&&!isCargo(k))||![0,1].includes(m.turn))fail();
   }
   for(const j of cells.slice(1)){
    if(!index(j)||expectedOwners.has(j)||s.grid[j]?.type!=='part'||s.grid[j].owner!==i)fail();
    expectedOwners.set(j,i);
   }
   if(['belt','split','merge','tunnel'].includes(m.type)&&m.item!==null&&!isCargo(m.item))fail();
   if(['tunnel','underpipe'].includes(m.type)){
    const partner=s.grid[m.link];if(!index(m.link)||!['in','out'].includes(m.role)||partner?.type!==m.type||partner.link!==i||partner.role===(m.role)||partner.dir!==m.dir)fail();
    const a=coords(m.role==='in'?i:m.link),b=coords(m.role==='out'?i:m.link),dx=b.x-a.x,dz=b.z-a.z,dist=Math.abs(dx)+Math.abs(dz);
    if((dx&&dz)||dist<TUNNEL_MIN||dist>TUNNEL_MAX||(dx>0?0:dz>0?1:dx<0?2:3)!==m.dir)fail();
   }
   if(hasStorage(m)){
    // Depósitos podem trazer mais do que a capacidade: o excedente fica e só bloqueia entradas.
    if(!counts(m.stock,items)||!isDepot(m)&&sum(m.stock)>capacity(m)||isDepot(m)&&!validDepot(m,storesKey(m)))fail();
    m.filter??='all';
    if(typeof m.filter!=='string'||(m.filter!=='all'&&!isCargo(m.filter)))fail();
    if(isSmart(m)){
     if(typeof m.flip!=='boolean'||!Array.isArray(m.outputs)||m.outputs.length!==3||
       m.outputs.some(o=>!obj(o)||typeof o.enabled!=='boolean'||typeof o.filter!=='string'||(o.filter!=='all'&&!isCargo(o.filter))||o.priority!==undefined&&!storageRules.priorities.includes(o.priority))||
       ![0,1,2].includes(m.nextOutput))fail();
     m.outputState=m.outputs.map(o=>o.enabled?'waiting':'off');m.status='Sem conexão';
    }else if(isLab(m)){
     const r=m.research;
     if(typeof m.on!=='boolean'||r!==undefined&&(!obj(r)||!projects.known(r.id)||!count(r.t)||!counts(r.left,items)||storageUsed(m)>capacity(m)))fail();
    }
    else if(isStation(m)){if(typeof m.on!=='boolean'||Object.entries(m.stock).some(([k,n])=>!serviceKitKeys.includes(k)||n>stationRules[m.type].perItem))fail();}
    else{m.export??=false;if(typeof m.export!=='boolean')fail();}
   }
   if(isPowerNode(m)&&!validPowerNode(m,fuel))fail();
   if(isTank(m)&&(!counts(m.fluids,Object.keys(FLUID_NAMES))||!validDepot(m,storesKey(m))||m.filter!==undefined&&(m.type!=='industrialtank'||m.filter!=='all'&&!Object.hasOwn(FLUID_NAMES,m.filter))))fail();
   if(fluidMachine(m)){
    if(!counts(m.fluidOut,Object.keys(FLUID_NAMES))||Object.values(m.fluidOut).some(n=>n>PUMP_CAPACITY)||!Number.isFinite(m.t)||m.t<0||m.t>=fluidTicks(m))fail();
    m.fluids??={};m.out??={};if(!counts(m.fluids,Object.keys(FLUID_NAMES))||sum(m.fluids)>PUMP_CAPACITY||!counts(m.out,items))fail();
    if(m.type==='reactor'){m.recipe??=recipes.reactor[0];m.buf??={};m.heat??=0;}
    if(m.type==='oilrig'){const d=s.deposits[m.depositId];if(!d||d.k!=='oil'||!cells.some(j=>d.cells.includes(j)))fail();}
   }
   if(m.type==='vent'&&(!count(m.ventLimit)||m.ventLimit>100))fail();
   if(m.type==='hydrogenfurnace'&&(!counts(m.buf,['crushed'])||sum(m.buf)>20||m.recipe!=='dri'))fail();
   // As estações guardam a situação: assim o serviço salvo continua ou pausa do mesmo jeito.
   if(isElectricConsumer(m))m.electricOn=isStation(m)&&m.electricOn===true;
   if(isArm(m)&&((m.filter!=='all'&&!isCargo(m.filter))||!Number.isSafeInteger(m.transferTick)||m.transferTick< -1||m.transferTick>s.clock))fail();
   if(productive(m)){
    if(!counts(m.buf,items)||!counts(m.out,items)||!Number.isFinite(m.t)||m.t<0||!count(m.heat))fail();
    if(extract(m)){
     const d=s.deposits[m.depositId];
     if(!Number.isInteger(m.depositId)||!d||(baseType(m.type)==='forest')!==(d.k==='wood')||!cells.some(j=>d.cells.includes(j)))fail();
    }else if(!recipes[m.type]?.includes(m.recipe))fail();
   }
  });
  if(ships!==(regional&&s.deposits.length>7?9:1)||lumberyards>1)fail();
  s.grid.forEach((m,i)=>{if(m?.type==='part'&&expectedOwners.get(i)!==m.owner)fail();});
  if(s.salesByProduct!==undefined){if(!obj(s.salesByProduct))fail();for(const [k,v] of Object.entries(s.salesByProduct)){if(!own(I,k)||!obj(v)||!['quantity','revenue','manual','auto'].every(a=>count(v[a]))||v.quantity!==v.manual+v.auto)fail();salesByProduct[k]={...v};}}
  if(s.regions!==undefined){if(!Array.isArray(s.regions)||s.regions.length!==regions.length||s.regions.some(v=>typeof v!=='boolean')||!s.regions[regional?4:0])fail();s.regions.forEach((v,i)=>regions[i].owned=v);}
  if(s.water!==undefined){if(!Array.isArray(s.water)||s.water.length!==W*H||s.water.some((v,i)=>![0,1,2].includes(v)||v&&(s.grid[i]||restoredLand[i]!==null)))fail();water.set(s.water);}
  market.restore(s.market);
  for(let i=0;i<grid.length;i++){writeGrid(i,s.grid[i]);land[i]=restoredLand[i];}
  if(options.roadPlanner&&W===192){
   roadSave=s.villageRoads??null;
   if(s.vehicles!==undefined){if(!Array.isArray(s.vehicles))fail();deferredVehicles=s.vehicles;}
  }else if(s.vehicles!==undefined)fleet.restore(s.vehicles,fail);
  deposits.splice(0,deposits.length,...s.deposits);
  Object.assign(inv,s.inv);Object.assign(kit,s.kit);Object.assign(produced,s.produced);Object.assign(selfUse,s.selfUse);
  Object.assign(tutorialSales.manual,s.tutorialSales.manual);Object.assign(tutorialSales.auto,s.tutorialSales.auto);
  if(progression&&!variety.restore(s.variety))fail();
  if(!bench.restore(s.bench))fail();
  if(progression)trends.restore(s.trends);
  maintenance.resume();
  cash=s.cash;clock=s.clock;tutorialIronProduced=s.tutorialIronProduced;tutorialIronDelivered=s.tutorialIronDelivered;
  if(s.upkeep!==undefined){if(!upkeep.restore(s.upkeep))fail();}
  // Até a 0.3.129 só havia o sistema avançado. Quem tem kits ou estações escolhe; os demais passam ao simples.
  else if(!options.upkeep){
   const trade=maintenanceGoods();
   if(Object.keys(trade).length)Object.assign(upkeep.state,{mode:'advanced',ask:!sandbox,trade});else maintenance.cancelAll();
  }
 }
 if(options.state!==undefined){
  let state=options.state;
  // Translate the entire 64x64 save into the central region. Deposit IDs remain stable.
  if(regional&&state.W===64&&state.H===64){
   state=cloneSave(state);if(!Array.isArray(state.grid)||state.grid.length!==4096||!Array.isArray(state.deposits)||![6,7].includes(state.deposits.length))throw Error('Save legado inválido');
   const translate=i=>{if(!Number.isInteger(i)||i<0||i>=4096)throw Error('Índice legado inválido');return idx(i%64+64,Math.floor(i/64)+64);};
   const next=Array(W*H).fill(null);
   state.grid.forEach((m,i)=>{if(!m)return;if(m.type==='lumberyard'||m.type==='part'&&state.grid[m.owner]?.type==='lumberyard')return;if(m.type==='part')m.owner=translate(m.owner);if(['tunnel','underpipe'].includes(m.type))m.link=translate(m.link);next[translate(i)]=m;});
   state.grid=next;state.W=W;state.H=H;delete state.regions;delete state.water;
   for(const v of state.vehicles||[]){v.x+=64;v.z+=64;}
   for(const d of state.deposits)d.cells=d.cells.map(translate);
   for(const o of state.market.pending)if(o.machine>=0)o.machine=translate(o.machine);
   if(state.deposits.length===6){let cells;for(let z=67;z<125&&!cells;z++)for(let x=67;x<125&&!cells;x++){const a=[[0,0],[1,0],[-1,0],[0,1],[0,-1]].map(([dx,dz])=>idx(x+dx,z+dz));if(a.every(j=>!next[j]&&!state.deposits.some(d=>d.cells.includes(j))))cells=a;}if(!cells)throw Error('Sem espaço para petróleo');state.deposits.push({k:'oil',n:6750,max:6750,cells});}
  }
  restoreState(state);
  if(regional&&deposits.length===7){for(const r of regions)if(r.id!==4){generateRegion(r);placeShip(r);}}
 }
 // In new regional games the road planner chooses the TIMBER site after
 // rivers and other companies, so the three port approaches are guaranteed.
 const placeNewTimber=!options.state&&W===192&&!!options.roadPlanner&&options.decorativeCompanies!==false;
 function putTimber(x,z){
  const cells=lumberCells(x,z);
  if(cells.some(i=>i<0||grid[i]||land[i]!==null||waterAt(i)))return false;
  writeGrid(cells[0],{type:'lumberyard',dir:1,status:'Decorativa'});
  for(const i of cells.slice(1))writeGrid(i,{type:'part',owner:cells[0]});
  return true;
 }
 // Regional company site: place only on free land, never overwrite a factory or resource.
 if(!placeNewTimber&&options.decorativeCompanies!==false&&W>=32&&!grid.some(m=>m?.type==='lumberyard')){
  const forest=regional?regions[3]:regions[0];const wood=coords(deposits.find(d=>d.k==='wood'&&regionAt(d.cells[0])===forest).cells[0]);let best=null,score=Infinity;
  for(let z=forest.z+2;z<=forest.z+regionSize-7;z++)for(let x=forest.x+2;x<=forest.x+regionSize-7;x++){
   const d=Math.hypot(x+2-wood.x,z+2-wood.z),s=Math.abs(d-9)+.08*Math.hypot(x+2-W/2,z+2-H/2);
   if(d<6||s>=score)continue;
   const cells=lumberCells(x,z);if(cells.some(i=>i<0||grid[i]||land[i]!==null))continue;
   best=cells;score=s;
  }
  if(best){writeGrid(best[0],{type:'lumberyard',dir:1,status:'Decorativa'});for(const i of best.slice(1))writeGrid(i,{type:'part',owner:best[0]});}
 }
 if(regional&&(!options.state?.water||options.state.W!==W||options.state.hydrologyVersion!==2))generateHydrology();
 if(options.roadPlanner&&W===192){
  publicRoads=options.roadPlanner({W,H,idx,coords,grid,land,waterAt,regions,regionSize,regionAt,deposits,fleet:{vehicles:deferredVehicles??[]},placeTimber:placeNewTimber?putTimber:null},roadSave);
  fleet.collision.setPublicTransit(publicRoads.allows,publicRoads.buildings);
  if(deferredVehicles)fleet.restore(deferredVehicles,()=>{throw Error('Posição de veículo inválida.');});
 }
 const lumberIndex=grid.findIndex(m=>m?.type==='lumberyard');
 if(placeNewTimber&&lumberIndex<0){
  // A failed layout is never offered as a new game. Retry only while the
  // draft world is disposable; no loaded save may enter this branch.
  const attempt=options.timberGenerationAttempt??0;
  if(attempt>=3)throw Error('Não foi possível gerar um terreno acessível para a TIMBER.');
  return createFabrik3DCore({...options,timberGenerationAttempt:attempt+1});
 }
 const vertice=publicRoads?.vertice;
 const robotics=vertice&&publicRoads.sites.find(s=>s.id===VERTICE_ID);
 const verticeIndex=vertice?idx(vertice.door.x,vertice.door.z):-1;
 if(robotics){
  if(robotics.company===undefined)robotics.company=newCompany();
  else if(!validCompany(robotics.company,companyCatalogs.vertice.buys))throw Error('Encomenda inválida da VÉRTICE');
 }
 const ferrumSite=publicRoads?.sites.find(s=>s.id===FERRUM_ID);
 const ferrumIndex=ferrumSite?idx(ferrumSite.x,ferrumSite.z):-1;
 if(ferrumSite){
  // Até a 0.3.142 ela só comprava, e o registro nascia na primeira venda.
  if(ferrumSite.company===undefined)ferrumSite.company=newCompany();
  else if(!validCompany(ferrumSite.company,companyCatalogs.ferrum.buys))throw Error('Encomenda inválida da FERRUM.INC');
 }
 const infin=publicRoads?.infin;
 const powerSite=infin&&publicRoads.sites.find(s=>s.id===INFIN_ID);
 const infinIndex=infin?idx(infin.door.x,infin.door.z):-1;
 const aurora=publicRoads?.aurora;
 const station=aurora&&publicRoads.sites.find(p=>p.id===AURORA_ID);
 // Gasolina é item de 1 L. Diesel só circula por reservatórios de fluido.
 function auroraTransfer(k,deposit){
  if(!station||!regions[AURORA_ID].owned||typeof deposit!=='boolean'||!['gasoline','diesel'].includes(k))return false;
  const store=station.auroraFuel;
  let other=inv;
  if(k==='diesel'){
   const i=anchor(idx(aurora.inlet.x,aurora.inlet.z)),m=grid[i];
   if(!isTank(m)||m.drain||Object.entries(m.fluids).some(([key,n])=>key!==k&&n>0))return false;
   const network=fluidNetworks().byNode.get(i);
   if(!network||[...fluidKinds(network)].some(key=>key!==k))return false;
   other=m.fluids;
  }
  const from=deposit?other:store,to=deposit?store:other;
  if(!(from[k]>=1)||(deposit?(to[k]||0)>=TANK_CAPACITY:k==='diesel'&&!tankRoom(grid[anchor(idx(aurora.inlet.x,aurora.inlet.z))],k)))return false;
  from[k]--;to[k]=(to[k]||0)+1;
  if(k==='diesel')fluidInfo.clear();
  return true;
 }
 const atlas=publicRoads?.atlas;
 const builder=atlas&&publicRoads.sites.find(s=>s.id===ATLAS_ID);
 const atlasIndex=atlas?idx(atlas.door.x,atlas.door.z):-1;
 const nexus=publicRoads?.nexus;
 const petro=nexus&&publicRoads.sites.find(s=>s.id===NEXUS_ID);
 const nexusIndex=nexus?idx(nexus.door.x,nexus.door.z):-1;
 function restoreDocks(site,pose,index,products,name){
  if(!site)return;
  if(site.company===undefined)site.company=newCompany();
  if(site.transit===undefined)site.transit=[];
  migrateCompany(site.company,site);
  const {company:c,transit}=site;
  if(!validCompany(c,products)||!Array.isArray(transit)||transit.length>3||
     new Set(transit.map(t=>t?.dock)).size!==transit.length||
     transit.some(t=>![1,2,3].includes(t?.dock)||(t.product===undefined?!c.contracts.some(a=>a.id===t.contract):t.contract!==undefined||!products.includes(t.product)))||
     (transit.length&&(sandbox||!unlocked(index)))||c.contracts.some(a=>a.delivered+reserved(site,a)>a.quantity))
   throw Error('Encomenda inválida da '+name);
  for(const t of transit){
   const p=pose.ports[t.dock-1];
   beltVisualMoves.set(p.index,{from:idx(p.connect.x,p.connect.z),item:t.product??c.contracts.find(a=>a.id===t.contract).product});
  }
 }
 restoreDocks(powerSite,infin,infinIndex,companyCatalogs.infin.buys,'INFIN ENERGY');
 restoreDocks(builder,atlas,atlasIndex,companyCatalogs.atlas.buys,ATLAS_NAME);
 restoreDocks(petro,nexus,nexusIndex,companyCatalogs.nexus.buys,NEXUS_NAME);
 initLumber();
 verticeTick();
 infinTick();
 nexusTick();
 atlasTick();
 ferrumTick();
 sampleMarketHistory();


 // Same topology rule as FABRIK: only one connected lateral input makes a curve.
 function beltCurveSide(i,m=grid[i]){
  if(m?.type!=='belt')return 0;
  const inputs=[];
  for(let d=0;d<4;d++){
   if(d===m.dir)continue;
   const j=near(i,d);if(j<0)continue;
   const a=anchor(j),n=grid[a];
   if(n&&outputLinks(a,n).some(l=>l.target===i&&l.d===(d+2)%4))inputs.push(d);
  }
  if(inputs.length!==1)return 0;
  const r=(inputs[0]-m.dir+4)%4;
  return r===1?1:r===3?-1:0;
 }

return {craftTicksOf,outputCapacity,conditionAt,machineConditions,maintenance:{order:orderMaintenance,cancel:cancelMaintenance,cancelAll:maintenance.cancelAll,setPriority:(i,p)=>maintenance.setPriority(anchor(i),p),setCategoryPriority:maintenance.setCategoryPriority,
  setAutomation:maintenance.setAutomation,settings:maintenance.settings,orders:maintenance.orders,size:maintenance.size,missing:maintenance.missing,hand:maintenance.hand,setWorker:maintenance.setWorker,hasTool:maintenance.hasTool,covered:maintenance.covered,
  rules:maintenanceRules,kits:serviceKits,fullKits,kitFor,stations:stationRules,categories:maintenanceCategories,categoryOf:maintenanceCategory},
 upkeepStatus,setUpkeep,upkeepMode:()=>upkeep.state.mode,upkeepAsk:()=>upkeep.state.ask,upkeepHourly:upkeep.hourly,counters,trending:trends.picks,takeTrendsOpened:trends.takeOpened,varietyStatus,takeVarietyEvents,craftHand,handSeconds,cancelBench,benchStatus,benchMost,setStorageKeep,craftKit,setStationPower,upgradeStation,usedKits:wear.used,wearsType:wear.wears,etherSafeStatus,openEtherSafe,collectEtherDiary,acceptEterOrder,eterStatus,readEterRecord,consultAuroraRecord,sceneryReserved,publicRoads,auroraTransfer,fleet,installDrone,removeDrone,sellerOf,buyersOf,bufferLimit,companySpot,companyCounter,canHandBuild,canHandCraft,componentTimes,fabricationUnlocked,equipmentRoutes,companyNames,projectOf,conversionProject,conversionUnlocked,researchCheck,startResearch,cancelResearch,companyProjects,buyProject,projects,laboratoryRules,setLabPower,cargoKeys,cargoName,setWorkshopLights,sandbox,water,waterAt,regions,regionSize,regionAt,regionPrice,regionAdjacent,unlockRegion,unlocked,beltCurveSide,FLUID_NAMES,TANK_CAPACITY,PUMP_CAPACITY,fluidPorts,fluidLinks,getFluidInfo,drainTank,setVentLimit,buildPipePath,previewPipePath:points=>buildPipePath(points,true),planTunnel,buildTunnel,suggestTunnelDirection,tunnelStatus,reverseTunnel,TUNNEL_MIN,TUNNEL_MAX,ELECTRIC_UPGRADES,ELECTRIC_BASE,upgradeCost,upgradeAt,powerNetworks,getPowerStatus:power.status,powerNodeState:power.nodeState,powerConsumerState:power.consumerState,setGeneratorOn,isPowerNode:t=>isPowerNode({type:t}),powerNodes,powerRules,isWide,ELECTRIC_POWER,setArmFilter,getClock:()=>clock,canConnectOutput,canConnectInput,exportState,infinOrder,acceptInfinOrder:serial=>decideCompany(powerSite,infinIndex,serial,true),refuseInfinOrder:serial=>decideCompany(powerSite,infinIndex,serial,false),ferrumOrder,acceptFerrumOrder:serial=>decideCompany(ferrumSite,ferrumIndex,serial,true),refuseFerrumOrder:serial=>decideCompany(ferrumSite,ferrumIndex,serial,false),atlasOrder,acceptAtlasOrder:serial=>decideCompany(builder,atlasIndex,serial,true),refuseAtlasOrder:serial=>decideCompany(builder,atlasIndex,serial,false),nexusOrder,acceptNexusOrder:serial=>decideCompany(petro,nexusIndex,serial,true),refuseNexusOrder:serial=>decideCompany(petro,nexusIndex,serial,false),verticeOrder,acceptVerticeOrder:serial=>decideCompany(robotics,verticeIndex,serial,true),refuseVerticeOrder:serial=>decideCompany(robotics,verticeIndex,serial,false),companyTrade,saleEstimate,forestStage,scrapCells,scrapPoints,scrapSpotFree,placeScrap,collectScrap,sellToCompany,companyDelivery,deliverToCompany,setContractRenewal,prioritizeContract,cancelContract,setDeliveryPriority,takeContractEvents,contractClues,contractHistory,eterOrderAvailable:()=>!!eterRequest(),buyFromCompany,companyPrice,companyReputation,firstTimberOrder,acceptFirstTimberOrder,lumberOrder,acceptLumberOrder:serial=>decideCompany(grid[lumberIndex],lumberIndex,serial,true),refuseLumberOrder:serial=>decideCompany(grid[lumberIndex],lumberIndex,serial,false),tutorialStatus:()=>({platesProduced:produced.plate||0,ironDelivered:tutorialIronDelivered,ironProduced:tutorialIronProduced,sales:tutorialSales}),grid,W,H,OFFSET_X,OFFSET_Z,coords,idx,deposits,land,tick,snapshots,build,buildBeltPath,previewBeltPath:(points,dir)=>buildBeltPath(points,dir,true),removeAt,rotateAt,flipAt,inspectAt,plan,planMove,moveAt,selectArea,groupCells,planGroupMove,moveGroup,planGroupCopy,copyGroup,removeGroup,collect,storageInfo,setSmartOutput,smartLayout,depots,isDepotType,isTankType,storageRules,itemVolume,bulkProducts,storageReach:storageRules.reach,manualAccess,depotState,storageOverview,storagePorts,setStoragePort,setStorageRule,setStorageMode,setStorageAlert,setAlertCategory:storageAlerts.setCategory,alertCategory:storageAlerts.category,setTankFilter,evolutionPlan,evolveStorage,setJunctionFilter,setStorageFilter,setStorageExport,transferStorage,setRecipe,feed,sell,buy,craftCatalog,inv,kit,I,N,C,R,recipes,TYPES,getCash:()=>cash,marketInfo,setSalesPaused,marketSales:()=>Object.fromEntries(Object.entries(salesByProduct).map(([k,v])=>[k,{...v}])),sellPrice:k=>market.quote(k).unitPrice,buyPrice:(k,n=1)=>sandbox?0:market.purchase(k,n,costOf(k)),getMoves:()=>beltVisualMoves};
}
