let operating = { total: 0, debt: 0, remainder: 0 };
let inv,
  kit,
  land,
  deposits,
  grid,
  cash,
  produced,
  selfUse,
  sold,
  autoSold,
  salesByProduct = {},
  clock,
  dir = 0,
  flip = false,
  tool = 'hand',
  sel = -1,
  moving = -1,
  pending = -1,
  vx = 0,
  vy = 0,
  cols = 24,
  rows = 16,
  paused = false,
  drag = null,
  phase = 0,
  alertTimer;
// Mercado (0.13.5): ativo. Preço de venda, liquidação e vendas pendentes passam por aqui; compra usa preço-base com markup.
const MARKET_PRICE_CEILING = 1.6;
function createMarket(basePrice) {
  const multipliers = Object.create(null);
  const pending = [];
  const retail = Object.create(null);
  const GAMMA = 0.45,
    DEMAND = 100,
    FLOOR = 0.25,
    CEIL = MARKET_PRICE_CEILING;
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
    'quicklime'
  ]);
  const complex = new Set([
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
  const recoveryMinutes = (k) => (raw.has(k) ? 2.5 : processed.has(k) ? 4 : complex.has(k) ? 10 : 6.5);
  const recoveryRate = (k) => 1 - Math.pow(0.05, 1 / (recoveryMinutes(k) * 150));
  // Capacidades relativas: commodities e componentes de alto volume têm mercados maiores.
  const capacities = {
    wood: 180,
    stone: 200,
    coal: 180,
    charcoal: 120,
    copper: 150,
    iron: 180,
    limestone: 160,
    plate: 150,
    cuplate: 130,
    brick: 180,
    gravel: 200,
    sheet: 150,
    plank: 180,
    crate: 100,
    gear: 100,
    wire: 180,
    crushed: 150,
    pig: 100,
    steel: 130,
    bar: 150,
    steelwire: 180,
    bolt: 220,
    slag: 80,
    cusheet: 130,
    steelsheet: 150,
    housing: 70,
    motor: 20,
    dri: 100,
    limepowder: 150,
    quicklime: 120,
    beam: 100,
    nail: 240,
    staple: 220,
    rivet: 220,
    nut: 200,
    washer: 240,
    spring: 110,
    steelpipe: 100,
    copperpipe: 100,
    terminal: 180,
    bearing: 70,
    coil: 80,
    pallet: 100,
    reinforcedcrate: 90,
    structure: 55,
    woodbeam: 150,
    plywood: 120,
    woodpanel: 100,
    woodspool: 90,
    industrialcrate: 70,
    shaft: 90,
    piston: 80,
    gearbox: 40,
    industrialvalve: 60,
    chassis: 20,
    tire: 60,
    dieselengine: 20,
    truckcab: 20
  };
  const construction = new Set(['brick', 'gravel', 'sheet', 'beam', 'structure', 'quicklime', 'steelpipe']);
  const phase = (k) => (Array.from(k).reduce((n, c) => (n * 31 + c.charCodeAt(0)) % 360, 0) * Math.PI) / 180;
  const target = (k, clock) =>
    Math.min(
      CEIL,
      Math.max(
        0.8,
        1 +
          0.15 * Math.sin((clock / 4500) * 2 * Math.PI + phase(k)) +
          (construction.has(k) ? Math.min(0.35, (0.35 * clock) / 9000) : 0)
      )
    );
  const demand = (k, clock) => (capacities[k] ?? DEMAND) * target(k, clock);
  const quote = (k, quantity = 1) => {
    if (!Number.isSafeInteger(quantity) || quantity < 0) throw Error('Quantidade de mercado inválida');
    const unit = basePrice(k);
    if (!Number.isFinite(unit) || unit < 0) throw Error('Preço-base inválido');
    const multiplier = multipliers[k] ?? 1;
    const unitPrice = Math.max(1, Math.round(unit * multiplier));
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
  const tick = (settle, clock = 0) => {
    if (!Number.isSafeInteger(clock) || clock < 0) throw Error('Relógio de mercado inválido');
    // Snapshot first: newly enqueued orders always wait until the following tick.
    for (const k of Object.keys(retail)) {
      retail[k] *= Math.pow(0.01, 1 / 900);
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
      // Calibrate continuous sales against the recovery rate: capacity is sustainable units/min.
      const sustainable = demand(product, clock);
      const step = (recoveryRate(product) * 150 * 0.2) / Math.max(1, sustainable);
      const base = basePrice(product);
      // Cada unidade é liquidada pelo preço após o impacto das anteriores.
      // Isso impede o prêmio artificial de vender tudo em um único lote.
      let total = 0;
      for (let j = 0; j < quantity; j++) total += Math.max(1, Math.round(base * Math.max(FLOOR, current - step * j)));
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
  const retailStep = (k) =>
    2 / (C[k] ? (['belt', 'pipe', 'pole'].includes(k) ? 100 : 20) : SHOP_RAW.has(k) ? 300 : 100);
  const purchase = (k, n, base) => {
    const step = retailStep(k),
      p = retailPressure(k),
      r = Math.min(n, Math.max(0, Math.ceil((2 - p) / step)));
    let total = 0;
    for (let j = 0; j < r; j++) total += Math.ceil(base * (1 + Math.min(2, p + j * step)));
    return total + (n - r) * Math.ceil(base * 3);
  };
  const recordPurchase = (k, n) => {
    retail[k] = Math.min(2, retailPressure(k) + n * retailStep(k));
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
          ([k, v]) => !Number.isFinite(basePrice(k)) || !Number.isFinite(v) || v < 0 || v > 2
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
const market = createMarket((k) => I[k]?.[2] || P[k]);
function marketStatus(k) {
  const state = market.snapshot(),
    base = I[k]?.[2];
  if (base === undefined) return '';
  const multiplier = state.multipliers[k] ?? 1;
  const trend = multiplier > 1.005 ? '↑' : multiplier < 0.995 ? '↓' : '→';
  const demand = Math.round(market.demand(k, clock));
  const queued = state.pending.filter((o) => o.product === k).reduce((n, o) => n + o.quantity, 0);
  return `Preço-base: ${multiplier >= 1 ? '+' : ''}${((multiplier - 1) * 100).toFixed(1)}% · Demanda sustentável ${demand}/min · Vendas pendentes ${queued}`;
}

// Retail premiums encourage local production while preserving the initial gear purchase.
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
  C[k]
    ? k.startsWith('electric') || ['solar', 'battery', 'electrolyzer', 'hydrogenfurnace', 'well', 'pump'].includes(k)
      ? 10
      : 6
    : k === 'gear'
      ? 2
      : SHOP_RAW.has(k)
        ? 2.5
        : SHOP_ADVANCED.has(k)
          ? 6
          : 4;

const idx = (x, y) => (x >= 0 && x < W && y >= 0 && y < H ? y * W + x : -1),
  near = (i, d) => (i < 0 ? -1 : idx((i % W) + D[d][0], Math.floor(i / W) + D[d][1])),
  side = (i, d, f = false) => near(i, (d + (f ? 3 : 1)) % 4),
  sum = (o) => Object.values(o || {}).reduce((a, b) => a + b, 0),
  label = (k) => I[k]?.[0] || N[k] || k,
  price = (k) => (I[k] ? market.quote(k).unitPrice : P[k]),
  baseBuyprice = (k) => {
    const base = I[k]?.[2] || P[k];
    const standard = Math.max(Math.ceil(base * shopMarkup(k)), Math.round(base * MARKET_PRICE_CEILING) + 1);
    // O produto pronto sempre carrega um prêmio sobre os insumos comprados a preço-base.
    // Não inclui energia, combustível, investimento em máquinas ou pressão dinâmica de varejo.
    const recipe = R[k]?.[0] || C[k],
      yieldCount = R[k]?.[1] || 1;
    if (!recipe) return standard;
    const materials =
      Object.entries(recipe).reduce((total, [part, qty]) => total + qty * (I[part]?.[2] || P[part] || 0), 0) /
      yieldCount;
    return Math.max(standard, Math.ceil(materials * 1.25) + 1);
  },
  buyprice = (k) => market.purchase(k, 1, baseBuyprice(k)),
  dep = (i) => (land[i] == null ? null : deposits[land[i]]),
  extract = (m) => m && ['oilrig', 'mine', 'forest', 'electricmine', 'electricforest'].includes(m.type),
  anchor = (i) => (grid[i]?.type === 'part' ? grid[i].owner : i);
let msgTimer;
function msg(s, warn = false) {
  clearTimeout(msgTimer);
  clearTimeout(alertTimer);
  $('msg').textContent = s;
  $('alert').hidden = true;
  msgTimer = setTimeout(
    () => {
      if ($('msg').textContent === s) $('msg').textContent = '';
    },
    warn ? 4500 : 2500
  );
}
function make(type, d, f = false) {
  return {
    type,
    dir: d,
    flip: f,
    buf: {},
    out: {},
    stock: {},
    item: null,
    heat: 0,
    t: 0,
    recipe: machineDef(type)?.recipes[0] || null,
    export: false,
    filter: 'all',
    filters: ['all', 'all'],
    turn: 0,
    status: 'Aguardando',
    link: -1,
    role: null,
    revenue: 0
  };
}
