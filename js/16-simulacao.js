function productionTick(active) {
  active.forEach((i) => {
    const m = grid[i];
    if (!m || fluidMachine(m) || (!extract(m) && !machineDef(m.type)?.recipes.length)) return;
    let producedHere = 0;
    try {
      if (isElectricConsumer(m) && !m.electricOn) {
        m.status = 'Sem energia';
        return;
      }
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
      m.t += electricSpeed(m.type);
      if (m.t < machineDef(m.type).craftTicks - 1e-9) return;
      m.t = Math.max(0, m.t - machineDef(m.type).craftTicks);
      if (powered(m)) m.heat--;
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
// Versão do grid: incrementada em qualquer instalação, remoção ou troca do mapa. Os caches abaixo dependem dela.
let gridVersion = 0,
  activeCache = [],
  activeVersion = -1,
  placeKey = '',
  placeCache = new Map();
function touchGrid() {
  gridVersion++;
}
function activeMachineIndices() {
  if (activeVersion !== gridVersion) {
    const active = [];
    for (let i = 0; i < grid.length; i++) {
      const m = grid[i];
      if (m && m.type !== 'part' && m.type !== 'shop') active.push(i);
    }
    activeCache = active;
    activeVersion = gridVersion;
  }
  return activeCache;
}
// Posicionamento válido para a ferramenta atual, cacheado por célula; o cache é limpo a cada tick ou mudança de grid/ferramenta/regiões.
function isPlaceable(i) {
  const key = [clock, tool, dir, flip, regions.filter((r) => r.owned).length, gridVersion].join('|');
  if (key !== placeKey) {
    placeKey = key;
    placeCache.clear();
  }
  let v = placeCache.get(i);
  if (v === undefined) {
    v = !valid(tool, i, dir, flip);
    placeCache.set(i, v);
  }
  return v;
}
function fluidMachine(m) {
  return ['reactor', 'refinery', 'oilrig', 'pump', 'well', 'electrolyzer', 'hydrogenfurnace'].includes(m.type);
}
function fluidPortSides(m) {
  return m.type === 'electrolyzer'
    ? m.fluidPorts || [2, 0, 1]
    : m.type === 'hydrogenfurnace'
      ? m.fluidPorts || [1]
      : [];
}
function fluidReady(m) {
  if (m.type === 'reactor') return (m.fluids?.naphtha || 0) >= 2 && sum(m.out) <= 4;
  if (m.type === 'refinery')
    return (
      (m.fluids?.oil || 0) >= 5 &&
      (m.fluidOut?.diesel || 0) <= 17 &&
      (m.fluidOut?.naphtha || 0) <= 19 &&
      (m.fluidOut?.residue || 0) <= 19
    );
  if (m.type === 'oilrig') return (deposits[m.depositId]?.n || 0) > 0 && (m.fluidOut?.oil || 0) <= 18;
  const b = m.fluids || {},
    o = m.fluidOut || {};
  if (m.type === 'pump' || m.type === 'well') return (o.water || 0) <= 18;
  if (m.type === 'electrolyzer') return (b.water || 0) >= 2 && (o.hydrogen || 0) <= 18 && (o.oxygen || 0) <= 19;
  return (b.hydrogen || 0) >= 2 && (m.buf.crushed || 0) >= 2 && sum(m.out) < 6;
}
const fluidRates = new WeakMap();
function fluidTransportTick(active) {
  const rate = (m, q) => {
    let a = fluidRates.get(m);
    if (!a) {
      a = { samples: [], total: 0 };
      fluidRates.set(m, a);
    }
    while (a.samples.length && a.samples[0][0] <= clock - 150) a.total -= a.samples.shift()[1];
    if (q) {
      a.samples.push([clock, q]);
      a.total += q;
    }
    return a.total;
  };
  const networks = [],
    seen = new Set(),
    byPipe = new Map();
  for (const i of active)
    if (
      ['pipe', 'underpipe', 'reactor', 'vent', 'tank', 'pump', 'well', 'electrolyzer', 'hydrogenfurnace'].includes(
        grid[i].type
      )
    )
      rate(grid[i], 0);
  for (const i of active) {
    if (!['pipe', 'underpipe'].includes(grid[i].type) || seen.has(i)) continue;
    const cells = [i];
    seen.add(i);
    for (let n = 0; n < cells.length; n++) {
      const j = cells[n];
      for (let d = 0; d < 4; d++) {
        const m = grid[j],
          k = m.type === 'underpipe' && d === m.dir ? m.link : near(j, d);
        const q = grid[k];
        if (m.type === 'underpipe' && d !== m.dir && d !== (m.dir + 2) % 4) continue;
        if (q?.type === 'underpipe' && k !== m.link && q.dir !== d) continue;
        if (['pipe', 'underpipe'].includes(q?.type) && !seen.has(k)) {
          seen.add(k);
          cells.push(k);
        }
      }
    }
    const net = { cells, ports: [], k: null };
    networks.push(net);
    for (const j of cells) byPipe.set(j, net);
  }
  const port = (i, d, k, mode) => {
    const j = near(i, d),
      q = grid[j],
      n = byPipe.get(j);
    if (n && (q.type !== 'underpipe' || q.dir === d)) n.ports.push({ m: grid[i], k, mode });
  };
  for (const i of active) {
    const m = grid[i];
    if (
      !['reactor', 'refinery', 'oilrig', 'pump', 'well', 'tank', 'electrolyzer', 'hydrogenfurnace', 'vent'].includes(
        m.type
      )
    )
      continue;
    m.fluids ??= {};
    m.fluidOut ??= {};
    const d = m.dir;
    if (m.type === 'refinery') {
      for (const [offset, k, mode] of [
        [2, 'oil', 'in'],
        [0, 'diesel', 'out'],
        [1, 'naphtha', 'out'],
        [3, 'residue', 'out']
      ]) {
        const side = (d + offset) % 4,
          xy = [
            [3, 1],
            [2, 3],
            [0, 2],
            [1, 0]
          ][side],
          j = near(idx((i % W) + xy[0], Math.floor(i / W) + xy[1]), side),
          q = grid[j],
          n = byPipe.get(j);
        if (n && (q.type !== 'underpipe' || q.dir === side)) n.ports.push({ m, k, mode });
      }
    }
    if (m.type === 'pump' || m.type === 'well') port(i, d, 'water', 'out');
    if (m.type === 'oilrig') {
      const j = minePort(i, d),
        q = grid[j],
        n = byPipe.get(j);
      if (n && (q.type !== 'underpipe' || q.dir === d)) n.ports.push({ m, k: 'oil', mode: 'out' });
    }
    if (m.type === 'electrolyzer') {
      const [w, h, o] = fluidPortSides(m);
      port(i, (d + w) % 4, 'water', 'in');
      port(i, (d + h) % 4, 'hydrogen', 'out');
      port(i, (d + o) % 4, 'oxygen', 'out');
    }
    if (m.type === 'reactor') port(i, (d + 2) % 4, 'naphtha', 'in');
    if (m.type === 'hydrogenfurnace') port(i, (d + fluidPortSides(m)[0]) % 4, 'hydrogen', 'in');
    if (m.type === 'tank') for (let j = 0; j < 4; j++) port(i, j, null, 'tank');
    if (m.type === 'vent') {
      m.status = 'Aguardando oxigênio';
      port(i, (d + 2) % 4, 'oxygen', 'vent');
    }
  }
  for (const n of networks) {
    const kinds = new Set(n.ports.filter((p) => p.mode === 'out').map((p) => p.k));
    for (const p of n.ports)
      if (p.mode === 'tank') for (const k of Object.keys(p.m.fluids)) if (p.m.fluids[k] > 0) kinds.add(k);
    if (kinds.size !== 1) {
      for (const j of n.cells) grid[j].status = kinds.size ? 'Conflito de fluidos' : 'Vazio';
      continue;
    }
    let moved = 0;
    const k = [...kinds][0];
    for (const j of n.cells) grid[j].status = FLUID[k];
    const sources = n.ports.filter((p) => p.mode === 'out' && p.k === k),
      sinks = n.ports.filter((p) => p.mode === 'in' && p.k === k),
      tanks = [...new Set(n.ports.filter((p) => p.mode === 'tank').map((p) => p.m))];
    for (const p of sources) {
      for (const t of [...sinks.map((x) => x.m), ...tanks]) {
        if (Object.entries(t.fluids).some(([key, v]) => key !== k && v > 0)) continue;
        const cap = t.type === 'tank' ? 100 : 20;
        const q = Math.min(p.m.fluidOut[k] || 0, cap - Object.values(t.fluids).reduce((a, b) => a + b, 0));
        if (q > 0) {
          moved += q;
          p.m.fluidOut[k] -= q;
          t.fluids[k] = (t.fluids[k] || 0) + q;
        }
      }
    }
    for (const t of tanks)
      for (const p of sinks) {
        const q = Math.min(t.fluids[k] || 0, 20 - (p.m.fluids[k] || 0));
        if (q > 0) {
          moved += q;
          t.fluids[k] -= q;
          p.m.fluids[k] = (p.m.fluids[k] || 0) + q;
        }
      }
    if (k === 'oxygen') {
      for (const v of n.ports.filter((p) => p.mode === 'vent')) {
        let left = 4;
        const limit = v.m.ventLimit ?? 0;
        const eligible = tanks.filter((t) => !Object.entries(t.fluids).some(([key, val]) => key !== k && val > 0));
        if (eligible.some((t) => (t.fluids[k] || 0) < limit)) {
          v.m.status = 'Preservando reserva';
          continue;
        }
        for (const p of sources) {
          const q = Math.min(left, p.m.fluidOut[k] || 0);
          if (q > 0) {
            p.m.fluidOut[k] -= q;
            left -= q;
            moved += q;
          }
        }
        for (const t of eligible) {
          const q = Math.min(left, Math.max(0, (t.fluids[k] || 0) - limit));
          if (q > 0) {
            t.fluids[k] = (t.fluids[k] || 0) - q;
            left -= q;
            moved += q;
          }
        }
        rate(v.m, 4 - left);
        v.m.status = left < 4 ? 'Descartando oxigênio' : 'Aguardando oxigênio';
      }
    }
    for (const j of n.cells) rate(grid[j], moved);
  }
}
function fluidProductionTick(active) {
  for (const i of active) {
    const m = grid[i];
    if (!fluidMachine(m)) continue;
    if (!fluidReady(m)) {
      m.status =
        m.type === 'reactor'
          ? sum(m.out) > 4
            ? 'Saída bloqueada'
            : 'Sem matéria-prima'
          : 'Aguardando insumos ou saída';
      continue;
    }
    if (!m.electricOn) {
      m.status = 'Sem energia';
      continue;
    }
    m.status = 'Operando';
    if (++m.t < machineDef(m.type).craftTicks) continue;
    m.t = 0;
    const b = (m.fluids ??= {}),
      o = (m.fluidOut ??= {});
    if (m.type === 'reactor') {
      b.naphtha -= 2;
      m.out.rubber = (m.out.rubber || 0) + 2;
      produced.rubber = (produced.rubber || 0) + 2;
    } else if (m.type === 'refinery') {
      b.oil -= 5;
      o.diesel = (o.diesel || 0) + 3;
      o.naphtha = (o.naphtha || 0) + 1;
      o.residue = (o.residue || 0) + 1;
    } else if (m.type === 'oilrig') {
      const p = extractionDeposit(i, m),
        q = Math.min(2, p.n);
      p.n -= q;
      o.oil = (o.oil || 0) + q;
      produced.oil = (produced.oil || 0) + q;
    } else if (m.type === 'pump' || m.type === 'well') o.water = (o.water || 0) + 2;
    else if (m.type === 'electrolyzer') {
      b.water -= 2;
      o.hydrogen = (o.hydrogen || 0) + 2;
      o.oxygen = (o.oxygen || 0) + 1;
    } else {
      b.hydrogen -= 2;
      m.buf.crushed -= 2;
      m.out.dri = (m.out.dri || 0) + 1;
      produced.dri = (produced.dri || 0) + 1;
    }
  }
}
// Custos em pontos inteiros: 150 pontos = $1; 150 ticks = um minuto.

function operatingRate(m) {
  if (m.status !== 'Operando' && !(m.type === 'generator' && m.status === 'Gerando energia')) return 0;
  if (m.type === 'generator') return 4;
  if (fluidMachine(m)) return m.type === 'pump' || m.type === 'well' ? 2 : 5;
  if (extract(m)) return 2;
  if (machineDef(m.type)?.recipes.length) return Math.min(8, Math.max(2, Math.ceil((P[m.type] || 50) / 60)));
  return 0;
}
function operatingTick(active) {
  let points = operating.remainder;
  for (const i of active) points += operatingRate(grid[i]);
  const cost = Math.floor(points / 150);
  operating.remainder = points % 150;
  operating.total += cost;
  operating.debt += cost;
  const paid = Math.min(cash, operating.debt);
  cash -= paid;
  operating.debt -= paid;
}
function tick() {
  if (paused) return;
  clock++;
  simulationStage = 'empresas';
  companyTick();
  simulationStage = 'megaprojeto';
  projectExpire();
  industrialDemand();
  simulationStage = 'interface das empresas';
  if (
    $('companyDialog')?.open &&
    selectedCompany &&
    !selectedCompany.active &&
    selectedCompany.offer?.end != null &&
    clock >= selectedCompany.offer.end
  )
    showCompany(selectedCompany);
  simulationStage = 'interface do megaprojeto';
  if ($('projectDialog')?.open && clock % 5 === 0) renderProject();
  simulationStage = 'contratos';
  contractExpire();
  if ($('contractsDialog')?.open && clock % 5 === 0) renderContracts();
  document.getElementById('solarClock').textContent =
    industrialDate() +
    ' · ' +
    solarPhase() +
    ' ' +
    weatherAt(clock).icon +
    ' ' +
    Math.round(weatherFactor() * 100) +
    '% · ' +
    Math.ceil((450 - (clock % 450)) * 0.4) +
    's';
  document.getElementById('solarClock').title = weatherAt(clock).name + ' · eficiência solar diurna';
  simulationStage = 'mercado';
  market.tick((order) => {
    cash += order.total;
    sold += order.total;
    const row =
      salesByProduct[order.product] ||
      (salesByProduct[order.product] = { quantity: 0, revenue: 0, manual: 0, auto: 0 });
    row.quantity += order.quantity;
    row.revenue += order.total;
    row[order.source] += order.quantity;
    if (order.source === 'auto') {
      autoSold += order.total;
      const m = grid[order.machine];
      if (isShip(m?.type)) m.revenue += order.total;
    }
  }, clock);
  const active = activeMachineIndices();
  simulationStage = 'transporte de fluidos';
  fluidTransportTick(active);
  simulationStage = 'energia';
  electricTick(active);
  simulationStage = 'produção de fluidos';
  fluidProductionTick(active);
  simulationStage = 'produção';
  productionTick(active);
  simulationStage = 'custos';
  operatingTick(active);
  simulationStage = 'braços';
  inserterTick(active);
  simulationStage = 'esteiras';
  transportTick(active);
  simulationStage = 'frota';
  fleetTick();
  simulationStage = 'conquistas';
  achievementCheck();
  phase = 0;
  simulationStage = 'interface';
  refresh();
  simulationStage = 'inspeção';
  live();
  simulationStage = 'renderização';
  draw();
}
function armCell(i, d, reach) {
  let j = i;
  for (let n = 0; n < reach; n++) {
    j = near(j, d);
    if (j < 0) return -1;
  }
  return j;
}
function armSource(i, arm) {
  const reach = ['longinserter', 'longsteaminserter'].includes(arm.type) ? 2 : 1;
  const si = anchor(armCell(i, (arm.dir + 2) % 4, reach)),
    ti = anchor(armCell(i, arm.dir, reach));
  const source = grid[si],
    target = grid[ti];
  if (!source || !target || si === ti) return null;
  if (
    [
      'crusher',
      'electriccrusher',
      'rolling',
      'electricrolling',
      'drawing',
      'electricdrawing',
      'forming',
      'electricforming',
      'saw',
      'electricsaw'
    ].includes(source.type) &&
    arm.dir !== source.dir
  )
    return null;
  if (['belt', 'split', 'merge', 'tunnel'].includes(source.type)) return source.item;
  if (['storage', 'warehouse'].includes(source.type)) return Object.keys(source.stock).find((k) => source.stock[k] > 0);
  return Object.keys(source.out || {}).find((k) => source.out[k] > 0);
}
function inserterTick(active) {
  for (const i of active) {
    const arm = grid[i];
    if (!arm || !['inserter', 'longinserter', 'steaminserter', 'longsteaminserter'].includes(arm.type)) continue;
    const steam = ['steaminserter', 'longsteaminserter'].includes(arm.type);
    if (!steam && !arm.electricOn) {
      arm.status = 'Sem energia';
      continue;
    }
    const reach = ['longinserter', 'longsteaminserter'].includes(arm.type) ? 2 : 1;
    const sourceIndex = armCell(i, (arm.dir + 2) % 4, reach),
      targetIndex = armCell(i, arm.dir, reach);
    if (sourceIndex < 0 || targetIndex < 0) continue;
    const si = anchor(sourceIndex),
      ti = anchor(targetIndex);
    if (si < 0 || ti < 0 || si === ti) continue;
    const source = grid[si],
      target = grid[ti];
    if (
      !source ||
      !target ||
      ['inserter', 'longinserter', 'steaminserter', 'longsteaminserter'].includes(source.type)
    ) {
      arm.status = 'Aguardando origem e destino';
      continue;
    }
    if (
      [
        'crusher',
        'electriccrusher',
        'rolling',
        'electricrolling',
        'drawing',
        'electricdrawing',
        'forming',
        'electricforming',
        'saw',
        'electricsaw'
      ].includes(source.type) &&
      arm.dir !== source.dir
    ) {
      arm.status = 'Aguardando item';
      continue;
    }
    let key = null,
      kind = null;
    if (['belt', 'split', 'merge', 'tunnel'].includes(source.type) && source.item) {
      key = source.item;
      kind = 'item';
    } else if (['storage', 'warehouse'].includes(source.type)) {
      key = Object.keys(source.stock).find((k) => source.stock[k] > 0);
      kind = 'stock';
    } else if (source.out) {
      key = Object.keys(source.out).find((k) => source.out[k] > 0);
      kind = 'out';
    }
    if (steam) {
      if (clock % 2) continue;
      if (!arm.heat) {
        const f = machineFuelKeys(arm).find((k) => (arm.buf[k] || 0) > 0);
        if (f) {
          arm.buf[f]--;
          arm.heat = fuel[f] * 4;
        } else {
          arm.status = 'Sem combustível';
          continue;
        }
      }
      if (key && fuel[key] && arm.heat <= 4 && (arm.buf[key] || 0) < 1) {
        if (kind === 'item') source.item = null;
        else source[kind][key]--;
        arm.buf[key] = (arm.buf[key] || 0) + 1;
        arm.heat--;
        arm.status = 'Operando';
        continue;
      }
    }
    if (!key) {
      arm.status = 'Aguardando item';
      continue;
    }
    const candidates = kind === 'stock' ? Object.keys(source.stock).filter((k) => source.stock[k] > 0) : [key];
    const accepted = candidates.find((k) => accept(targetIndex, k, arm.dir, true));
    if (accepted) {
      key = accepted;
      if (steam) arm.heat--;
      if (kind === 'item') source.item = null;
      else source[kind][key]--;
      arm.item = key;
      arm.t = clock;
      arm.status = 'Operando';
      if (target.type === 'belt') beltVisualMoves.delete(ti);
    } else arm.status = 'Saída bloqueada';
  }
}
function transportTick(active = activeMachineIndices()) {
  beltVisualMoves = new Map();
  const occupied = new Set(),
    moves = [];
  active.forEach((i) => {
    const m = grid[i];
    if (!m) return;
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
    } else if (['storage', 'warehouse'].includes(m.type) && m.export) {
      k = Object.keys(m.stock).find((k) => m.stock[k] > 0);
      s = 'stock';
    } else if (m.out) {
      k = Object.keys(m.out).find((k) => m.out[k] > 0);
      s = 'out';
    }
    if (k) moves.push([i, k, s]);
  });
  moves.sort((a, b) => {
    const ma = grid[a[0]],
      mb = grid[b[0]];
    const targetA = ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(ma?.type)
        ? minePort(a[0], ma.dir)
        : near(a[0], ma.dir),
      targetB = ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(mb?.type)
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
  for (let [i, k, s] of moves) {
    let m = grid[i];
    if (!m || (s === 'item' ? m.item !== k : !(m[s]?.[k] > 0))) continue;
    if (m.type === 'tunnel' && m.role === 'in') {
      let t = grid[m.link];
      if (t?.role === 'out' && !occupied.has(m.link) && !t.item) {
        t.item = k;
        m.item = null;
      }
      continue;
    }
    let ports =
      m.type === 'warehouse'
        ? minePorts(i, m.dir).map((j) => ({ i: j, j: 0 }))
        : ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(m.type)
          ? activeMinePorts(i, m).map((j) => ({ i: j, j: 0 }))
          : [{ i: near(i, m.dir), j: 0 }];
    if (m.type === 'split') {
      let order = [m.turn, 1 - m.turn].filter((j) => m.filters[j] === 'all' || m.filters[j] === k);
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
        if (destination >= 0 && grid[destination]?.type === 'belt')
          beltVisualMoves.set(destination, {
            from:
              m.type === 'split'
                ? port.j
                  ? side(i, m.dir, m.flip)
                  : i
                : ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest', 'dock', 'warehouse'].includes(m.type)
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
}
