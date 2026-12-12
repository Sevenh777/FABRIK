let machineEfficiency = new WeakMap();
let electricStatus = { generation: 0, demand: 0, supplied: 0, active: 0 };
let energyHistory = new Map();
function energyKey(g) {
  return g.nodes.join(',');
}
function energySample(g, solar, running, used, work, burn) {
  const key = energyKey(g);
  let h = energyHistory.get(key) || [];
  h.push({
    clock,
    solar,
    gen: running * 4,
    used,
    work,
    burn,
    charge: g.bats.reduce((n, i) => n + (grid[i].charge || 0), 0)
  });
  while (h.length && clock - h[0].clock >= 750) h.shift();
  energyHistory.set(key, h);
}
function renderEnergy() {
  const groups = electricNetworks().groups,
    sel = $('energyNetwork'),
    old = sel.value;
  const options = groups
    .map((g, i) => '<option value="' + i + '">Rede ' + (i + 1) + ' · ' + g.nodes.length + ' estruturas</option>')
    .join('');
  if (sel.innerHTML !== options) {
    sel.innerHTML = options;
    sel.value = old;
    if (sel.selectedIndex < 0) sel.selectedIndex = 0;
  }
  const g = groups[Number(sel.value)],
    el = $('energyBody');
  if (!g) {
    el.textContent = 'Nenhuma rede elétrica.';
    return;
  }
  const h = energyHistory.get(energyKey(g)) || [],
    last = h[h.length - 1] || { solar: 0, gen: 0, used: 0, work: 0, charge: 0 },
    recent = h.filter((v) => clock - v.clock < 150),
    avg = (k) => (recent.length ? recent.reduce((n, v) => n + v[k], 0) / recent.length : 0),
    fmt = (n) => Number(n).toFixed(1),
    cap = g.bats.length * 100,
    charge = g.bats.reduce((n, i) => n + (grid[i].charge || 0), 0),
    pct = cap ? (charge / cap) * 100 : 0,
    net = avg('used') - avg('solar') - avg('gen'),
    autonomy = net > 0 ? Math.floor((charge / net) * 0.4) : null;
  el.innerHTML =
    '<p>Geração solar: <b>' +
    fmt(last.solar) +
    '</b> · Geradores: <b>' +
    fmt(last.gen) +
    '</b> /tick</p><p>Demanda potencial: ' +
    fmt(last.work) +
    ' · Consumo médio: ' +
    fmt(avg('used')) +
    '/tick</p><p>Saldo médio: ' +
    fmt(-net) +
    '/tick · Solar: ' +
    Math.round(weatherFactor() * 100) +
    '%</p><p>Baterias: ' +
    fmt(charge) +
    ' / ' +
    cap +
    ' (' +
    fmt(pct) +
    '%)</p><progress max="100" value="' +
    pct +
    '" style="width:100%"></progress><p>Autonomia estimada: ' +
    (autonomy === null ? 'Sem déficit médio' : Math.floor(autonomy / 60) + ' min ' + (autonomy % 60) + ' s') +
    '</p><p>Solar: ' +
    g.solars.length +
    ' · Baterias: ' +
    g.bats.length +
    ' · Geradores ativos: ' +
    g.gens.filter((i) => grid[i].status === 'Gerando energia').length +
    '/' +
    g.gens.length +
    '</p><p>Combustível/min: ' +
    fmt((recent.reduce((n, v) => n + v.burn, 0) * 150) / Math.max(1, recent.length)) +
    ' · Máquinas sem energia: ' +
    g.machines.filter((i) => !grid[i].electricOn).length +
    '</p><p>Máquinas desconectadas (mapa): ' +
    activeMachineIndices().filter((i) => isElectricConsumer(grid[i]) && !electricNetworks().byNode.has(i)).length +
    '</p>';
  const cv = $('energyChart'),
    ctx = cv.getContext('2d');
  cv.width = 600;
  cv.height = 180;
  ctx.clearRect(0, 0, 600, 180);
  const max = Math.max(1, ...h.map((v) => Math.max(v.solar + v.gen, v.used)));
  for (const [color, fn] of [
    ['#e2b95c', (v) => v.solar + v.gen],
    ['#67d6d0', (v) => v.used],
    ['#8ed19a', (v) => (cap ? (v.charge / cap) * max : 0)]
  ]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.beginPath();
    h.forEach((v, i) => {
      const x = 10 + ((750 - (clock - v.clock)) / 750) * 580,
        y = 170 - (fn(v) / max) * 155;
      i ? ctx.lineTo(x, y) : ctx.moveTo(x, y);
    });
    ctx.stroke();
  }
  const gen = grid[g.gens[0]];
  for (const [id, k, def] of [
    ['energyLow', 'backupLow', 20],
    ['energyHigh', 'backupHigh', 80]
  ]) {
    const input = $(id);
    if (document.activeElement !== input) input.value = gen?.[k] ?? def;
    input.disabled = !gen;
  }
}
function setEnergyLimits() {
  const g = electricNetworks().groups[Number($('energyNetwork').value)],
    lo = Number($('energyLow').value),
    hi = Number($('energyHigh').value);
  if (!g || !Number.isInteger(lo) || !Number.isInteger(hi) || lo < 0 || hi > 100 || lo >= hi) {
    msg('Limites inválidos', true);
    return;
  }
  for (const i of g.gens) {
    grid[i].backupLow = lo;
    grid[i].backupHigh = hi;
  }
  autosave();
  renderEnergy();
}

// Topologia única: postes, geradores e baterias conduzem energia; consumidores não unem redes.
const electricNear = (a, b) =>
  Math.max(Math.abs((a % W) - (b % W)), Math.abs(Math.floor(a / W) - Math.floor(b / W))) <= 3;
const electricPoleNear = (a, b) => Math.abs((a % W) - (b % W)) + Math.abs(Math.floor(a / W) - Math.floor(b / W)) <= 6;
let electricNetworkCache = { version: -1, groups: [], byNode: new Map(), links: [] };
function electricNetworks(active = activeMachineIndices()) {
  if (electricNetworkCache.version === gridVersion) return electricNetworkCache;
  const nodes = active.filter((i) => ['pole', 'generator', 'battery', 'solar'].includes(grid[i]?.type));
  const parent = new Map(nodes.map((i) => [i, i])),
    root = (i) => {
      while (parent.get(i) !== i) {
        parent.set(i, parent.get(parent.get(i)));
        i = parent.get(i);
      }
      return i;
    };
  const links = [];
  for (let a = 0; a < nodes.length; a++)
    for (let b = a + 1; b < nodes.length; b++) {
      const i = nodes[a],
        j = nodes[b],
        ti = grid[i].type,
        tj = grid[j].type;
      const connected = ti === 'pole' && tj === 'pole' ? electricPoleNear(i, j) : electricNear(i, j);
      if (!connected) continue;
      parent.set(root(j), root(i));
      links.push([i, j]);
    }
  const groups = [],
    byRoot = new Map(),
    byNode = new Map();
  for (const i of nodes) {
    const r = root(i);
    if (!byRoot.has(r)) {
      const g = { nodes: [], poles: [], gens: [], solars: [], bats: [], machines: [] };
      byRoot.set(r, g);
      groups.push(g);
    }
    const g = byRoot.get(r);
    g.nodes.push(i);
    if (grid[i].type === 'pole') g.poles.push(i);
    if (grid[i].type === 'generator') g.gens.push(i);
    if (grid[i].type === 'solar') g.solars.push(i);
    if (grid[i].type === 'battery') g.bats.push(i);
    byNode.set(i, g);
  }
  for (const i of active)
    if (isElectricConsumer(grid[i])) {
      // Máquinas 2x2 conectam por qualquer célula ocupada, não só pela âncora.
      const cells = footprint(i, grid[i].type, grid[i].dir, grid[i].flip).filter((j) => j >= 0);
      const candidates = groups.filter((g) => g.nodes.some((j) => cells.some((cell) => electricNear(cell, j))));
      if (candidates.length) {
        const g = candidates.sort(
          (a, b) =>
            b.gens.length - a.gens.length ||
            b.bats.reduce((n, j) => n + (grid[j].charge || 0), 0) -
              a.bats.reduce((n, j) => n + (grid[j].charge || 0), 0)
        )[0];
        g.machines.push(i);
        byNode.set(i, g);
      }
    }
  return (electricNetworkCache = { version: gridVersion, groups, byNode, links });
}

function electricOverlay() {
  const source = sel >= 0 ? anchor(sel) : -1,
    selected = grid[source];
  if (!selected || !['pole', 'generator', 'battery', 'solar'].includes(selected.type)) return;
  const network = electricNetworks(),
    group = network.byNode.get(source);
  if (!group) return;
  const scale = cv.width / cols,
    px = (i) => ((i % W) - vx - panFractionX + 0.5) * scale,
    py = (i) => (Math.floor(i / W) - vy - panFractionY + 0.5) * scale;
  const dist = (i, j) => ((i % W) - (j % W)) ** 2 + (Math.floor(i / W) - Math.floor(j / W)) ** 2;
  g.save();
  g.beginPath();
  for (const i of group.poles) {
    const r = 3.5 * scale;
    g.rect(px(i) - r, py(i) - r, 7 * scale, 7 * scale);
  }
  g.fillStyle = 'rgba(71,225,217,.075)';
  g.fill();
  const members = new Set(group.nodes),
    parent = new Map(group.nodes.map((i) => [i, i]));
  const root = (i) => {
    while (parent.get(i) !== i) i = parent.get(i);
    return i;
  };
  const edges = network.links
    .filter(([i, j]) => members.has(i) && members.has(j))
    .sort(([a, b], [c, d]) => dist(a, b) - dist(c, d));
  g.strokeStyle = 'rgba(118,246,226,.55)';
  g.lineWidth = 1.4;
  g.beginPath();
  for (const [i, j] of edges) {
    const a = root(i),
      b = root(j);
    if (a === b) continue;
    parent.set(a, b);
    g.moveTo(px(i), py(i));
    g.lineTo(px(j), py(j));
  }
  g.stroke();
  for (const i of group.machines) {
    const m = grid[i],
      cells = footprint(i, m.type, m.dir, m.flip).filter((j) => j >= 0);
    const candidates = group.nodes.filter((j) => cells.some((c) => electricNear(c, j)));
    const origin = candidates.sort(
      (a, b) => Number(grid[b].type === 'pole') - Number(grid[a].type === 'pole') || dist(i, a) - dist(i, b)
    )[0];
    if (origin === undefined) continue;
    g.strokeStyle = m.electricOn ? 'rgba(131,255,192,.45)' : 'rgba(255,181,107,.8)';
    g.lineWidth = 1.2;
    g.setLineDash([4, 5]);
    g.beginPath();
    g.moveTo(px(origin), py(origin));
    g.lineTo(px(i), py(i));
    g.stroke();
    g.setLineDash([]);
  }
  for (const i of group.nodes) {
    g.beginPath();
    g.arc(px(i), py(i), i === source ? 4 : 2.5, 0, Math.PI * 2);
    g.fillStyle = i === source ? '#fff0a0' : '#7af2df';
    g.fill();
  }
  g.restore();
}
function electricTick(active) {
  const network = electricNetworks(active);
  let generation = 0,
    demand = 0,
    supplied = 0,
    connected = 0;
  for (const i of active)
    if (isElectricConsumer(grid[i]) && !network.byNode.has(i)) {
      grid[i].electricOn = false;
      grid[i].status = 'Sem conexão';
    }
  for (const group of network.groups) {
    const ready = [];
    for (const i of group.machines) {
      const m = grid[i],
        recipe = R[m.recipe],
        inputs = recipeInputs(m),
        amount = recipe?.[1] || 1;
      const deposit = extract(m) ? extractionDeposit(i, m) : null;
      const canWork =
        m.type === 'dock'
          ? true
          : ['inserter', 'longinserter', 'steaminserter', 'longsteaminserter'].includes(m.type)
            ? !!armSource(i, m)
            : fluidMachine(m)
              ? fluidReady(m)
              : extract(m)
                ? !!deposit &&
                  deposit.n > 0 &&
                  sum(m.out) + Math.min(deposit.n, ['electricmine', 'electricforest'].includes(m.type) ? 2 : 1) <=
                    outputCapacity(m)
                : !!recipe &&
                  Object.entries(inputs).every(([k, n]) => (m.buf[k] || 0) >= n) &&
                  sum(m.out) + amount + (waste[m.recipe] || 0) <= outputCapacity(m);
      if (canWork) ready.push(i);
      else m.electricOn = true;
    }
    const batteries = group.bats.map((i) => grid[i]);
    for (const m of batteries) m.charge = Math.min(100, Math.max(0, Number.isFinite(m.charge) ? m.charge : 0));
    const chargeRoom = batteries.reduce((n, m) => n + 100 - m.charge, 0);
    // A demanda existe desde o início do ciclo; o débito ocorre apenas ao concluí-lo.
    const workDemand = ready.reduce((n, i) => n + (ELECTRIC_POWER[grid[i].type] || 1), 0);
    const solarPower = group.solars.length * solarOutput();
    for (const i of group.solars)
      grid[i].status = solarDay() ? 'Gerando energia solar · ' + weatherAt(clock).name : 'Sem luz solar';
    const storedEnergy = batteries.reduce((n, b) => n + b.charge, 0);
    const chargeRatio = batteries.length ? storedEnergy / (100 * batteries.length) : 0;
    let backup = !!(batteries.length && group.gens.some((i) => grid[i].backupCharging === true));
    const settings = grid[group.gens[0]];
    if (chargeRatio <= (settings?.backupLow ?? 20) / 100) backup = true;
    if (chargeRatio >= (settings?.backupHigh ?? 80) / 100 || !batteries.length) backup = false;
    for (const i of group.gens) grid[i].backupCharging = backup;
    const cycleDemand = ready.reduce(
      (n, i) =>
        n +
        (['dock', 'inserter', 'longinserter', 'steaminserter', 'longsteaminserter'].includes(grid[i].type) ||
        grid[i].t >= machineDef(grid[i].type).craftTicks - 1
          ? ELECTRIC_POWER[grid[i].type] || 1
          : 0),
      0
    );
    const immediate = Math.max(0, cycleDemand - solarPower - storedEnergy);
    const startup = Math.max(0, ...ready.map((i) => (ELECTRIC_POWER[grid[i].type] || 1) - solarPower - storedEnergy));
    const need = backup
      ? Math.max(immediate, startup, cycleDemand + Math.min(chargeRoom, batteries.length) - solarPower)
      : Math.max(immediate, startup);
    let running = 0,
      burn = 0,
      usedBefore = supplied;
    for (const i of group.gens) {
      const m = grid[i];
      if (need > running * 4) {
        if (m.heat <= 0) {
          const k = Object.keys(fuel).find((k) => (m.buf[k] || 0) > 0);
          if (k) {
            m.buf[k]--;
            burn++;
            m.heat = fuel[k] * 4;
          }
        }
        if (m.heat > 0) {
          m.heat--;
          running++;
          m.status = 'Gerando energia';
        } else m.status = 'Sem combustível';
      } else m.status = 'Em espera';
    }
    let available = running * 4 + solarPower;
    generation += available;
    demand += workDemand;
    // Energia é debitada somente no ciclo produtivo concluído.
    for (const i of ready) {
      const m = grid[i];
      const power = ELECTRIC_POWER[m.type] || 1;
      if (
        !['dock', 'inserter', 'longinserter', 'steaminserter', 'longsteaminserter'].includes(m.type) &&
        m.t < machineDef(m.type).craftTicks - 1
      ) {
        m.electricOn = available + batteries.reduce((n, b) => n + b.charge, 0) >= power;
        if (!m.electricOn) m.status = 'Sem energia';
        continue;
      }
      const stored = batteries.reduce((n, b) => n + b.charge, 0);
      if (available + stored >= power) {
        const direct = Math.min(available, power);
        available -= direct;
        let remainder = power - direct;
        for (const b of batteries) {
          const used = Math.min(remainder, b.charge);
          b.charge = Math.max(0, Math.round((b.charge - used) * 1000000) / 1000000);
          remainder = Math.max(0, remainder - used);
          if (remainder < 1e-8) break;
        }
        m.electricOn = true;
        supplied += power;
      } else {
        m.electricOn = false;
        m.status = 'Sem energia';
      }
    }
    // Carregamento sem desperdício artificial: até 1 unidade por bateria e tick.
    for (const m of batteries) {
      if (available > 0 && m.charge < 100) {
        const stored = Math.min(1, available, 100 - m.charge);
        m.charge = Math.min(100, Math.round((m.charge + stored) * 1000000) / 1000000);
        available -= stored;
        m.status = 'Carregando';
      } else m.status = m.charge === 100 ? 'Carga completa' : m.charge > 0 ? 'Em espera' : 'Descarregada';
    }
    energySample(group, solarPower, running, supplied - usedBefore, workDemand, burn);
    for (const i of group.poles) {
      grid[i].status =
        available > 0 || solarPower > 0 || running > 0 || batteries.some((b) => b.charge > 0)
          ? 'Conectado'
          : 'Sem energia';
      if (grid[i].status === 'Conectado') connected++;
    }
  }
  electricStatus = { generation, demand, supplied, active: connected };
  if (generation > 0) earn('energy');
}
function recordMachineEfficiency(m, units = 0) {
  let h = machineEfficiency.get(m);
  if (!h) {
    h = [];
    machineEfficiency.set(m, h);
  }
  h.push({ clock, status: m.status, units });
  while (h.length && clock - h[0].clock >= 150) h.shift();
}
function machineEfficiencyStats(m) {
  const h = machineEfficiency.get(m) || [];
  const ticks = h.length,
    produced = h.reduce((a, e) => a + e.units, 0),
    running = h.filter((e) => e.status === 'Operando').length,
    waiting = h.filter((e) => e.status === 'Saída bloqueada').length;
  return { ticks, produced, running, waiting, efficiency: ticks ? Math.round((100 * running) / ticks) : null };
}
// Carvão de mineradoras: bruto = todo carvão extraído; autoconsumo = carvão queimado pela própria mineradora (contado ao queimar); líquido = bruto − autoconsumo, que chega à saída.
