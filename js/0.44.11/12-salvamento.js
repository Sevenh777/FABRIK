function packCells(cells) {
  let entries = [];
  cells.forEach((v, i) => {
    if (v !== null) entries.push([i, v]);
  });
  return entries;
}
function unpackCells(entries, size) {
  if (!Array.isArray(entries)) throw Error('Save compacto inválido');
  let cells = Array(size).fill(null);
  for (let e of entries) {
    if (
      !Array.isArray(e) ||
      e.length !== 2 ||
      !Number.isInteger(e[0]) ||
      e[0] < 0 ||
      e[0] >= size ||
      e[1] == null ||
      cells[e[0]] !== null
    )
      throw Error('Célula inválida no save');
    cells[e[0]] = e[1];
  }
  return cells;
}
// CRC32 detects accidental corruption; not an anti-cheat signature.
function saveChecksum(state) {
  const raw = JSON.stringify(state);
  let crc = 0xffffffff;
  for (let i = 0; i < raw.length; i++) {
    const c = raw.charCodeAt(i);
    for (const b of [c & 255, c >>> 8]) {
      crc ^= b;
      for (let j = 0; j < 8; j++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
    }
  }
  return ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
}
function verifySaveIntegrity(s) {
  if (s.version !== 11) return;
  const { integrity, ...payload } = s;
  if (typeof integrity !== 'string' || integrity !== saveChecksum(payload))
    throw Error('Integridade do save inválida: arquivo incompleto ou alterado');
}
function snapshot() {
  const state = {
    version: 11,
    regions,
    W,
    H,
    inv,
    kit,
    land: packCells(land),
    deposits,
    grid: packCells(grid),
    cash,
    produced,
    selfUse,
    sold,
    autoSold,
    salesByProduct,
    clock,
    water: water.join(''),
    hydrologyVersion: 2,
    operating: { ...operating },
    contracts,
    project,
    market: market.snapshot(),
    achievements: [...achievements],
    achievementHidden,
    tutorialStep,
    tutorialRevision: 3,
    tutorialIronDelivered,
    tutorialIronProduced,
    tutorialPan,
    tutorialZoom,
    storageV2: true,
    mergeV2: true,
    regionalExpeditions: true,
    companies
  };
  return JSON.stringify({ ...state, integrity: saveChecksum(state) });
}
function saveSignature(raw) {
  let state = JSON.parse(raw);
  delete state.clock;
  delete state.integrity;
  return JSON.stringify(state);
}
let lastSavedSignature = null,
  saveBlocked = false,
  originalSave = null;
function blockSave() {
  saveBlocked = true;
  $('saveWarning').hidden = false;
  $('saveWarningText').textContent =
    '⚠ Não foi possível abrir sua partida. O salvamento está bloqueado para proteger seu progresso. Importe uma partida válida ou inicie uma nova.';
  $('saveOriginal').hidden = originalSave === null;
  $('saveStatus').textContent = 'Salvamento bloqueado.';
}
function pruneBackups(keep = 3) {
  const prefix = 'fabrik0103-backup-';
  const keys = Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)).filter(
    (k) => k && k.startsWith(prefix)
  );
  const time = (k) => Number(k.match(/-(\d{13})$/)?.[1] || 0);
  keys.sort((a, b) => time(b) - time(a) || b.localeCompare(a));
  for (const k of keys.slice(keep)) localStorage.removeItem(k);
}
function writeBackup(key, raw) {
  try {
    localStorage.setItem(key, raw);
  } catch (e) {
    if (e.name !== 'QuotaExceededError') throw e;
    pruneBackups(2);
    localStorage.setItem(key, raw);
  }
  pruneBackups(3);
}
function backupCurrentSave(reason) {
  const raw = localStorage.getItem('fabrik0103');
  if (raw === null) return true;
  try {
    const key = 'fabrik0103-backup-' + reason + '-' + Date.now();
    writeBackup(key, raw);
    return true;
  } catch (e) {
    msg('Não foi possível criar backup: ' + e.message, true);
    return false;
  }
}
function unblockSave() {
  saveBlocked = false;
  lastSavedSignature = null;
  $('saveOriginal').hidden = true;
  $('saveWarningText').textContent = '⚠ Não foi possível salvar. Exporte sua partida antes de fechar o jogo.';
}
function validateSave(s) {
  const fail = (m) => {
      throw Error(m);
    },
    obj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v),
    own = (o, k) => Object.prototype.hasOwnProperty.call(o, k),
    num = (v) => Number.isSafeInteger(v) && v >= 0,
    cell = (v) => num(v) && v < W * H;
  function counts(o, keys, label) {
    if (!obj(o) || Object.entries(o).some(([k, v]) => !own(keys, k) || !num(v))) fail(label + ' inválido');
  }
  if (!obj(s) || ![8, 9, 10, 11].includes(s.version) || s.W !== W || s.H !== H) fail('Save incompatível');
  verifySaveIntegrity(s);
  if (obj(s.kit)) delete s.kit.ship;
  if (
    s.achievements !== undefined &&
    (!Array.isArray(s.achievements) ||
      s.achievements.some((id) => !ACH.some((a) => a[0] === id)) ||
      new Set(s.achievements).size !== s.achievements.length)
  )
    fail('Conquistas inválidas');
  if (s.achievementHidden !== undefined && typeof s.achievementHidden !== 'boolean')
    fail('Preferência de conquistas inválida');
  if (s.project !== undefined) {
    const p = s.project;
    if (
      !obj(p) ||
      !['available', 'active', 'completed', 'failed'].includes(p.state) ||
      !num(p.stage) ||
      p.stage > 3 ||
      !num(p.deadline) ||
      !obj(p.delivered) ||
      (p.state === 'completed') !== (p.stage === 3) ||
      Object.entries(p.delivered).some(
        ([k, n]) => !num(n) || !PROJECT_STAGES[p.stage]?.items[k] || n > PROJECT_STAGES[p.stage].items[k]
      )
    )
      fail('Megaprojeto inválido');
  }
  if (s.contracts !== undefined) {
    const c = s.contracts;
    if (
      !obj(c) ||
      !['serial', 'completed', 'failed', 'revenue'].every((k) => num(c[k])) ||
      c.serial !== c.completed + c.failed
    )
      fail('Contratos inválidos');
    if (
      c.history !== undefined &&
      (!Array.isArray(c.history) ||
        c.history.length > 50 ||
        c.history.some(
          (h) =>
            !obj(h) ||
            !own(I, h.product) ||
            typeof h.success !== 'boolean' ||
            !['quantity', 'delivered', 'reward', 'ended'].every((k) => num(h[k])) ||
            h.delivered > h.quantity
        ))
    )
      fail('Histórico de contratos inválido');
    const a = c.active;
    if (
      a !== null &&
      (!obj(a) ||
        !own(I, a.product) ||
        !['quantity', 'minutes', 'reward', 'delivered', 'deadline'].every((k) => num(a[k])) ||
        a.quantity < 1 ||
        a.delivered >= a.quantity ||
        (a.regional === true
          ? a.deadline !== 0 ||
            a.minutes !== 0 ||
            a.reward !== Math.ceil(I[a.product][2] * a.quantity * 1.8) ||
            !REGIONAL_ORDERS.some(
              ([k, q]) =>
                k === a.product &&
                (a.quantity === q ||
                  (a.quantity % 5 === 0 &&
                    a.quantity >= Math.max(5, Math.round((q * 0.75) / 5) * 5) &&
                    a.quantity <= Math.max(5, Math.round((q * 1.25) / 5) * 5)))
            )
          : a.reward !== Math.ceil(I[a.product][2] * a.quantity * 1.35) ||
            !CONTRACT_TYPES.some(([k, q, m]) => k === a.product && q === a.quantity && m === a.minutes)))
    )
      fail('Contrato ativo inválido');
  }
  if (
    s.operating !== undefined &&
    (!obj(s.operating) ||
      !num(s.operating.total) ||
      !num(s.operating.debt) ||
      !num(s.operating.remainder) ||
      s.operating.remainder >= 150 ||
      s.operating.debt > s.operating.total)
  )
    fail('Custos operacionais inválidos');
  if (s.version === 10 || s.version === 11) {
    if (s.water !== undefined && (typeof s.water !== 'string' || s.water.length !== W * H || /[^0123]/.test(s.water)))
      fail('Mapa hídrico inválido');
    const m = s.market;
    if (!obj(m) || !obj(m.multipliers) || !Array.isArray(m.pending)) fail('Mercado inválido');
    // Save v10: multiplicadores dentro de [FLOOR, CEIL] e vendas pendentes válidas.
    if (
      Object.entries(m.multipliers).some(
        ([k, v]) => !own(I, k) || typeof v !== 'number' || !Number.isFinite(v) || v < 0.25 || v > 1.6
      )
    )
      fail('Mercado inválido');
    for (const o of m.pending) {
      if (
        !obj(o) ||
        !own(I, o.product) ||
        !num(o.quantity) ||
        o.quantity === 0 ||
        !['manual', 'auto'].includes(o.source) ||
        !Number.isInteger(o.machine) ||
        o.machine < -1 ||
        o.machine >= W * H ||
        (o.source === 'manual' && o.machine !== -1) ||
        (o.source === 'auto' && o.machine === -1)
      )
        fail('Venda pendente inválida');
    }
  }
  if (s.version === 9 || s.version === 10 || s.version === 11)
    s = { ...s, version: 8, grid: unpackCells(s.grid, W * H), land: unpackCells(s.land, W * H) };
  if (!Array.isArray(s.grid) || !Array.isArray(s.land) || s.grid.length !== W * H || s.land.length !== W * H)
    fail('Mapa inválido');
  if (s.salesByProduct !== undefined) {
    if (!obj(s.salesByProduct)) fail('Histórico de vendas inválido');
    for (const [k, v] of Object.entries(s.salesByProduct)) {
      if (
        !own(I, k) ||
        !obj(v) ||
        !num(v.quantity) ||
        !num(v.revenue) ||
        !num(v.manual) ||
        !num(v.auto) ||
        v.manual + v.auto !== v.quantity
      )
        fail('Histórico de vendas inválido');
    }
  }
  counts(s.inv, I, 'Inventário');
  counts(s.kit, C, 'Equipamentos');
  counts(s.produced, I, 'Produção');
  counts(s.selfUse || {}, I, 'Autoconsumo');
  for (const k of ['cash', 'sold', 'autoSold', 'clock']) if (!num(s[k])) fail('Indicador inválido: ' + k);
  if (
    !Array.isArray(s.regions) ||
    s.regions.length !== 16 ||
    s.regions.some((r) => !obj(r) || typeof r.owned !== 'boolean' || !num(r.price) || !(r.k === 'all' || own(I, r.k)))
  )
    fail('Regiões inválidas');
  if (!Array.isArray(s.deposits) || s.deposits.length > W * H) fail('Jazidas inválidas');
  const seen = new Set();
  s.deposits.forEach((p, j) => {
    if (
      !obj(p) ||
      !own(I, p.k) ||
      !num(p.n) ||
      !num(p.max) ||
      p.max === 0 ||
      p.n > p.max ||
      !Array.isArray(p.cells) ||
      !p.cells.length
    )
      fail('Jazida inválida');
    for (const i of p.cells) {
      if (!cell(i) || seen.has(i) || s.land[i] !== j) fail('Célula de jazida inválida');
      seen.add(i);
    }
  });
  s.land.forEach((v, i) => {
    if (v !== null && (!num(v) || v >= s.deposits.length || !seen.has(i))) fail('Terreno inválido');
  });
  const legacyShips = new Set(s.grid.map((m, i) => (m?.type === 'ship' ? i : -1)).filter((i) => i >= 0));
  const ng = s.grid.map((m, i) => {
    if (m === null) return null;
    if (m?.type === 'ship' || (m?.type === 'part' && legacyShips.has(m.owner))) return null;
    if (!obj(m)) fail('Máquina inválida');
    if (m.type === 'shop') return { type: 'shop' };
    if (m.type === 'part') {
      if (!cell(m.owner)) fail('Parte inválida');
      return { type: 'part', owner: m.owner };
    }
    if (!own(C, m.type) || !num(m.dir) || m.dir > 3) fail('Tipo ou direção inválida');
    let n = { ...make(m.type, m.dir), ...m };
    if (isShip(n.type) && n.contractEnabled !== undefined && typeof n.contractEnabled !== 'boolean')
      fail('Modo de contrato inválido');
    if (isShip(n.type) && n.salesPaused !== undefined && typeof n.salesPaused !== 'boolean')
      fail('Estado da expedição inválido');
    if (
      (n.backupLow !== undefined || n.backupHigh !== undefined) &&
      (!num(n.backupLow) || !num(n.backupHigh) || n.backupLow >= n.backupHigh || n.backupHigh > 100)
    )
      fail('Limites energéticos inválidos');
    if (n.backupCharging !== undefined && typeof n.backupCharging !== 'boolean') fail('Estado do gerador inválido');
    if (n.fluidPorts !== undefined) {
      const p = n.fluidPorts;
      if (
        !['electrolyzer', 'hydrogenfurnace'].includes(n.type) ||
        !Array.isArray(p) ||
        p.length !== (n.type === 'electrolyzer' ? 3 : 1) ||
        p.some((v) => !num(v) || v > 3) ||
        new Set(p).size !== p.length ||
        (n.type === 'hydrogenfurnace' && p[0] === 0)
      )
        fail('Portas de fluidos inválidas');
    }
    for (const k of ['buf', 'out', 'stock']) {
      if (k === 'stock' && obj(n[k]))
        for (const [item, value] of Object.entries(n[k])) if (own(I, item) && value === null) delete n[k][item];
      counts(n[k], I, k);
    }
    if (
      n.type === 'dock' &&
      (Object.values(n.stock).reduce((a, b) => a + b, 0) > 500 || !['load', 'unload', undefined].includes(n.dockMode))
    )
      fail('Doca inválida');
    if (n.type === 'warehouse' && Object.values(n.stock).reduce((a, b) => a + b, 0) > 1000)
      fail('Armazém acima da capacidade');
    if (n.type === 'electrolyzer' && obj(n.fluidOut) && n.fluidOut.oxygen === null)
      n.fluidOut = { ...n.fluidOut, oxygen: 0 };
    for (const field of ['fluids', 'fluidOut'])
      if (n[field] !== undefined) {
        counts(n[field], FLUID, field);
        if (Object.values(n[field]).reduce((a, b) => a + b, 0) > (n.type === 'tank' ? 100 : 60))
          fail('Volume de fluido inválido');
      }
    for (const k of ['heat', 'revenue']) if (!num(n[k])) fail('Estado de máquina inválido');
    if (!Number.isFinite(n.t) || n.t < -1e-9) fail('Estado de máquina inválido');
    n.t = Math.max(0, n.t);
    if (
      typeof n.flip !== 'boolean' ||
      typeof n.export !== 'boolean' ||
      ![0, 1].includes(n.turn) ||
      !(n.item === null || own(I, n.item)) ||
      !(n.filter === 'all' || own(I, n.filter)) ||
      !Array.isArray(n.filters) ||
      n.filters.length !== 2 ||
      n.filters.some((k) => k !== 'all' && !own(I, k))
    )
      fail('Configuração de máquina inválida');
    if (recipes[n.type] && !recipes[n.type].includes(n.recipe)) n.recipe = recipes[n.type][0];
    return n;
  });
  if (ng.filter((m) => m?.type === 'shop').length > 1) fail('Loja duplicada');
  for (let i = 0; i < ng.length; i++) if (ng[i]?.type === 'shop') ng[i] = null;
  // Migrate the prototype site without overwriting existing infrastructure.
  const sites = ng.map((m, i) => (m?.type === 'projectsite' ? i : -1)).filter((i) => i >= 0);
  for (const i of sites) {
    const cells = footprint(i, 'projectsite', 0, false);
    if (!cells.slice(1).some((j) => ng[j]?.type === 'part' && ng[j].owner === i)) {
      ng[i] = null;
      s.kit.projectsite = (s.kit.projectsite || 0) + 1;
    }
  }
  if (!s.mergeV2) {
    for (let i = 0; i < ng.length; i++) {
      const m = ng[i];
      if (m?.type !== 'merge') continue;
      const j = side(i, m.dir, m.flip);
      if (j >= 0 && ng[j]?.type === 'part' && ng[j].owner === i) continue;
      if (m.item) s.inv[m.item] = (s.inv[m.item] || 0) + 1;
      ng[i] = null;
      s.kit.merge = (s.kit.merge || 0) + 1;
    }
  }
  if (ng.filter((m) => m?.type === 'projectsite').length > 1) fail('Canteiro duplicado');
  for (let i = 0; i < ng.length; i++) {
    const m = ng[i];
    if (!['forest', 'electricforest'].includes(m?.type)) continue;
    const cells = footprint(i, m.type, m.dir, m.flip).slice(1);
    if (cells.every((j) => ng[j]?.type === 'part' && ng[j].owner === i)) continue;
    if (
      cells.every(
        (j) =>
          cell(j) &&
          !ng[j] &&
          s.regions[Math.floor(Math.floor(j / W) / 32) * 4 + Math.floor((j % W) / 32)]?.owned &&
          (!s.water || !['1', '2'].includes(s.water[j]))
      )
    ) {
      for (const j of cells) ng[j] = { type: 'part', owner: i };
    } else {
      for (const j of cells) if (ng[j]?.type === 'part' && ng[j].owner === i) ng[j] = null;
      for (const bag of [m.buf, m.out, m.stock])
        for (const [k, n] of Object.entries(bag)) s.inv[k] = (s.inv[k] || 0) + n;
      s.kit[m.type] = (s.kit[m.type] || 0) + 1;
      ng[i] = null;
    }
  }
  // Reverse migration of v0.33.7 siderurgy footprints, preserving anchors and contents.
  for (let i = 0; i < ng.length; i++) {
    const p = ng[i];
    if (p?.type !== 'part') continue;
    const a = ng[p.owner];
    if (!['blast', 'electricblast', 'steelworks', 'electricsteelworks'].includes(a?.type)) continue;
    const o = p.owner;
    if ([near(o, 0), near(o, 1), near(near(o, 0), 1)].includes(i)) ng[i] = null;
  }
  ng.forEach((m, i) => {
    if (!m) return;
    if (m.type === 'part') {
      const a = ng[m.owner];
      if (
        !a ||
        ![
          'refinery',
          'oilrig',
          'mine',
          'electricmine',
          'forest',
          'electricforest',
          'dock',
          'warehouse',
          'split',
          'merge',
          'shiplarge',
          'projectsite'
        ].includes(a.type) ||
        !footprint(m.owner, a.type, a.dir, a.flip).slice(1).includes(i)
      )
        fail('Parte órfã');
      return;
    }
    if (
      [
        'refinery',
        'oilrig',
        'mine',
        'electricmine',
        'forest',
        'electricforest',
        'dock',
        'warehouse',
        'split',
        'merge',
        'shiplarge',
        'projectsite'
      ].includes(m.type) &&
      footprint(i, m.type, m.dir, m.flip)
        .slice(1)
        .some((j) => !cell(j) || ng[j]?.type !== 'part' || ng[j].owner !== i)
    )
      fail('Estrutura incompleta');
    if (m.type === 'underpipe') {
      const a = ng[m.link];
      if (!cell(m.link) || a?.type !== 'underpipe' || a.link !== i || a.dir !== (m.dir + 2) % 4)
        fail('Tubulação subterrânea inválida');
      let j = i,
        ok = false;
      for (let d = 1; d <= 6; d++) {
        j = near(j, m.dir);
        if (d >= 2 && j === m.link) ok = true;
      }
      if (!ok) fail('Distância de tubulação inválida');
    }
    if (m.type === 'tunnel') {
      const a = ng[m.link];
      if (
        !cell(m.link) ||
        !['in', 'out'].includes(m.role) ||
        a?.type !== 'tunnel' ||
        a.link !== i ||
        a.role !== (m.role === 'in' ? 'out' : 'in') ||
        a.dir !== m.dir
      )
        fail('Túnel inválido');
      const start = m.role === 'in' ? i : m.link,
        end = m.role === 'in' ? m.link : i;
      let j = start,
        ok = false;
      for (let d = 1; d <= 6; d++) {
        j = near(j, m.dir);
        if (d >= 2 && j === end) ok = true;
      }
      if (!ok) fail('Distância de túnel inválida');
    }
  });
  ng.forEach((m, i) => {
    if (!extract(m)) return;
    const ids = extractionIds(i, m.type, m.dir, m.flip, s.land, s.deposits);
    const id = m.depositId === undefined ? ids[0] : m.depositId;
    if (!ids.includes(id)) fail('Jazida de extratora inválida');
    m.depositId = id;
  });
  return {
    ...s,
    grid: ng,
    inv: { ...Object.fromEntries(Object.keys(I).map((k) => [k, 0])), ...s.inv },
    kit: { ...Object.fromEntries(Object.keys(C).map((k) => [k, 0])), ...s.kit }
  };
}
function applySave(s) {
  tutorialStep =
    s.tutorialRevision === 3 && Number.isInteger(s.tutorialStep)
      ? s.tutorialStep
      : s.salesByProduct?.plate?.auto > 0 || s.autoSold > 0
        ? 19
        : 0;
  tutorialPan = !!s.tutorialPan;
  tutorialZoom = !!s.tutorialZoom;
  tutorialIronDelivered = !!s.tutorialIronDelivered;
  tutorialIronProduced = !!s.tutorialIronProduced;
  achievements = new Set(s.achievements || []);
  achievementHidden = s.achievementHidden === true;
  energyHistory.clear();
  touchGrid();
  market.restore(s.market || { multipliers: {}, pending: [] });
  ({ inv, kit, grid, regions, land, deposits, cash, produced, sold, autoSold, clock } = s);
  for (let i = 0; i < grid.length; i++) if (!grid[i] || grid[i].type === 'part') market.detachMachine(i);
  if (!s.storageV2) for (const m of grid) if (m?.type === 'storage') m.filter = 'all';
  deposits.forEach((p) => {
    if (p.k === 'oil') return;
    const cell = p.cells[0],
      region = regions[Math.floor(Math.floor(cell / W) / 32) * 4 + Math.floor((cell % W) / 32)],
      target = 1350 * p.cells.length * (region && region.k === p.k ? 2 : 1);
    if (p.max < target) {
      const extracted = p.max - p.n;
      p.max = target;
      p.n = Math.max(0, target - extracted);
    }
  });
  project = s.project || { state: 'available', stage: 0, delivered: {}, deadline: 0 };
  contracts = s.contracts || { serial: 0, active: null, completed: 0, failed: 0, revenue: 0 };
  selfUse = s.selfUse || {};
  operating = s.operating ? { ...s.operating } : { total: 0, debt: 0, remainder: 0 };
  salesByProduct = s.salesByProduct || {};
  water =
    s.hydrologyVersion === 2 && typeof s.water === 'string'
      ? Array.from(s.water, Number)
      : (generateHydrology(true), water);
  if (!s.regionalExpeditions) migrateExpeditions();
  else regionalExpeditions();
  setupCompanies(Array.isArray(s.companies) ? s.companies : []);
  ensureOil();
  $('guide').hidden = true;
  group = [];
  preview = -1;
  sel = moving = pending = -1;
  drag = null;
  vx = vy = 0;
  indicatorHistory = [];
  machineEfficiency = new WeakMap();
  achievementCheck(true);
  achievementUI();
  refresh();
  inspect();
  draw();
  document.dispatchEvent(new Event('fabrikTutorialReset'));
}
function load(s) {
  applySave(validateSave(s));
}
function autosave() {
  if (saveBlocked) return;
  try {
    for (const m of grid)
      if (m?.stock) for (const [k, v] of Object.entries(m.stock)) if (Number.isNaN(v)) delete m.stock[k];
    let raw = snapshot(),
      signature = saveSignature(raw);
    if (signature === lastSavedSignature && $('saveWarning').hidden) return;
    const previous = localStorage.getItem('fabrik0103');
    if (previous !== null) {
      let old;
      try {
        old = JSON.parse(previous);
      } catch (e) {}
      if (old && [8, 9, 10].includes(old.version)) {
        const key = old.version === 10 ? 'fabrik0103-backup-v10' : 'fabrik0103-backup-v9';
        if (localStorage.getItem(key) === null) writeBackup(key, previous);
      }
    }
    validateSave(JSON.parse(raw));
    localStorage.setItem('fabrik0103', raw);
    if (localStorage.getItem('fabrik0103') !== raw) throw Error('Gravação não confirmada');
    lastSavedSignature = signature;
    $('saveWarning').hidden = true;
    $('saveStatus').textContent =
      'Salvo neste navegador às ' +
      new Date().toLocaleTimeString('pt-BR') +
      ' · ' +
      grid.filter((m) => m && m.type !== 'part').length +
      ' estruturas.';
  } catch (e) {
    $('saveWarning').hidden = false;
    $('saveStatus').textContent = 'Salvamento local falhou: ' + e.message + '; exporte manualmente.';
  }
}
$('saveOriginal').onclick = () => {
  if (originalSave === null) return;
  let a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([originalSave], { type: 'application/json' }));
  a.download = 'FABRIK-save-original.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('saveRetry').onclick = () => {
  if (!saveBlocked) autosave();
  else msg('Importe uma partida válida ou confirme uma nova partida.', true);
};
$('saveExport').onclick = () => $('download').click();
$('save').onclick = () => {
  $('code').value = snapshot();
  $('code').select();
};
async function importSave(raw) {
  try {
    const candidate = validateSave(JSON.parse(raw));
    if (saveBlocked && !(await fabConfirm('Substituir a partida protegida pela partida importada?'))) {
      return msg('Partida anterior protegida. O salvamento continua bloqueado.', true);
    }
    if (!backupCurrentSave('importacao')) return;
    applySave(candidate);
    unblockSave();
    autosave();
    msg('Partida importada. Backup anterior preservado.');
  } catch (e) {
    msg('Não foi possível importar: ' + e.message, true);
  }
}
$('load').onclick = () => {
  let input = document.createElement('input');
  input.type = 'file';
  input.accept = '.json,application/json';
  input.onchange = async () => {
    if (!input.files.length) return;
    try {
      importSave(await input.files[0].text());
    } catch (e) {
      msg('Não foi possível ler o arquivo: ' + e.message, true);
    }
  };
  input.click();
};
$('loadText').onclick = () => importSave($('code').value);
$('download').onclick = () => {
  let a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([snapshot()], { type: 'application/json' }));
  a.download = 'FABRIK-save.json';
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
$('reset').onclick = async () => {
  if (await fabConfirm(saveBlocked ? 'Substituir a partida protegida por uma nova?' : 'Apagar partida atual?')) {
    if (!backupCurrentSave('novo-jogo')) return;
    init();
    unblockSave();
    autosave();
  }
};
