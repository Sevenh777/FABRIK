function regionalExpeditions() {
  for (let j = 0; j < 16; j++) {
    const ox = (j % 4) * 32,
      oy = Math.floor(j / 4) * 32;
    const block = [];
    for (let y = oy; y < oy + 32; y++) for (let x = ox; x < ox + 32; x++) block.push(idx(x, y));
    const anchors = block.filter((i) => grid[i]?.type === 'shiplarge');
    if (anchors.length > 1) {
      const centre = (i) => Math.abs((i % W) - ox - 16) + Math.abs(Math.floor(i / W) - oy - 16);
      anchors.sort((a, b) => centre(a) - centre(b));
      for (const i of anchors.slice(1)) detach(i, grid[i]);
    }
    if (anchors.length) continue;
    const cells = [];
    for (let y = oy + 1; y < oy + 30; y++) for (let x = ox + 1; x < ox + 29; x++) cells.push(idx(x, y));
    const candidates = cells.sort(
      (a, b) =>
        Math.abs((a % W) - ox - 25) +
        Math.abs(Math.floor(a / W) - oy - 25) -
        Math.abs((b % W) - ox - 25) -
        Math.abs(Math.floor(b / W) - oy - 25)
    );
    const i = candidates.find((i) =>
      footprint(i, 'shiplarge', 0, false).every((q) => !grid[q] && land[q] == null && ![1, 2].includes(waterAt(q)))
    );
    if (i !== undefined) install(i, make('shiplarge', 0));
  }
}
function migrateExpeditions() {
  for (let i = 0; i < grid.length; i++) {
    const m = grid[i];
    if (!isShip(m?.type)) continue;
    detach(i, m);
  }
  kit.shiplarge = 0;
  regionalExpeditions();
}
function ensureOil() {
  if (deposits.some((p) => p.k === 'oil')) return;
  const candidates = regions.map((r, j) => j).filter((j) => j > 0 && !regions[j].owned);
  if (!candidates.length) candidates.push(15);
  for (const j of candidates) {
    const ox = (j % 4) * 32,
      oy = Math.floor(j / 4) * 32,
      spots = [];
    for (let y = oy + 2; y < oy + 30; y++)
      for (let x = ox + 2; x < ox + 30; x++) {
        const cells = [
          [0, 0],
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ].map(([a, b]) => idx(x + a, y + b));
        if (
          cells.every((i) => land[i] == null && !grid[i] && !waterAt(i) && !companyCells.has(i)) &&
          spots.every((c) => !c.some((i) => cells.includes(i)))
        )
          spots.push(cells);
        if (spots.length === 7) break;
      }
    if (spots.length < 7) continue;
    regions[j].k = 'oil';
    for (const cells of spots.slice(0, 7)) {
      const id = deposits.length;
      deposits.push({ k: 'oil', n: 3000, max: 3000, cells });
      cells.forEach((i) => (land[i] = id));
    }
    return;
  }
}
function init() {
  tutorialStep = 0;
  tutorialIronDelivered = tutorialIronProduced = tutorialPan = tutorialZoom = false;
  achievements = new Set();
  achievementHidden = false;
  achievementUI();
  energyHistory.clear();
  touchGrid();
  cols = 24;
  rows = 16;
  market.restore({ multipliers: {}, pending: [] });
  guideProgress = [false, false, false];
  updateGuide();
  inv = Object.fromEntries(Object.keys(I).map((k) => [k, 0]));
  kit = Object.fromEntries(Object.keys(C).map((k) => [k, 0]));
  land = Array(W * H).fill(null);
  grid = Array(W * H).fill(null);
  deposits = [];
  cash = sold = autoSold = clock = 0;
  project = { state: 'available', stage: 0, delivered: {}, deadline: 0 };
  contracts = { serial: 0, active: null, completed: 0, failed: 0, revenue: 0 };
  operating = { total: 0, debt: 0, remainder: 0 };
  salesByProduct = {};
  produced = {};
  selfUse = {};
  machineEfficiency = new WeakMap();
  sel = moving = pending = -1;
  group = [];
  preview = -1;
  vx = vy = 0;
  paused = false;
  tool = 'hand';
  dir = 0;
  flip = false;
  const kinds = ['wood', 'stone', 'coal', 'iron', 'copper', 'limestone'];
  regions = Array.from({ length: 16 }, (_, j) => ({
    owned: j === 0,
    k: j === 0 ? 'all' : kinds[(j - 1) % 6],
    price: 1500 + Math.floor(j / 4 + (j % 4)) * 500
  }));
  for (let j = 0; j < 16; j++) {
    let ox = (j % 4) * 32,
      oy = Math.floor(j / 4) * 32;
    for (let k of kinds) {
      let count = regions[j].k === k ? 7 : 1;
      for (let z = 0; z < count; z++) {
        let cells = null;
        for (let t = 0; t < 300; t++) {
          let x = ox + 3 + Math.floor(Math.random() * 26),
            y = oy + 3 + Math.floor(Math.random() * 26);
          let c = [
            [0, 0],
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1]
          ].map(([a, b]) => idx(x + a, y + b));
          if (c.every((i) => land[i] == null && !grid[i])) {
            cells = c;
            break;
          }
        }
        if (!cells) continue;
        let n = 1350 * (regions[j].k === k ? 2 : 1),
          id = deposits.length;
        let p = { k, n: n * cells.length, max: n * cells.length, cells };
        cells.forEach((i) => (land[i] = id));
        deposits.push(p);
      }
    }
  }
  generateHydrology();
  regionalExpeditions();
  setupCompanies();
  ensureOil();
  refresh();
  inspect();
  draw();
  document.dispatchEvent(new Event('fabrikTutorialReset'));
}
function plan(k, n = 1, ignoreKit = false) {
  const v = { ...inv },
    missing = {};
  if (!C[k] || !Number.isSafeInteger(n) || n < 1) return { v, missing: { invalid: 1 } };
  const count = Math.max(0, n - (ignoreKit ? 0 : Math.max(0, Number.isSafeInteger(kit[k]) ? kit[k] : 0)));
  for (const [a, b] of Object.entries(C[k])) {
    const required = b * count,
      available = Number.isSafeInteger(v[a]) && v[a] >= 0 ? v[a] : 0;
    if (available < required) missing[a] = required - available;
    v[a] = Math.max(0, available - required);
  }
  return { v, missing };
}
function missingText(missing) {
  return Object.entries(missing)
    .map(([a, b]) => `${label(a)}: faltam ${b}`)
    .join('\n');
}
function shortage(k, n = 1) {
  return missingText(plan(k, n).missing);
}
function acquire(k, n = 1) {
  if (isShip(k)) return false;
  let p = plan(k, n);
  if (sum(p.missing)) {
    msg('Materiais insuficientes — ' + label(k) + '\n' + missingText(p.missing), true);
    return false;
  }
  inv = p.v;
  kit[k] = Math.max(0, kit[k] - n);
  return true;
}
function choose(k) {
  if (isShip(k)) return;
  if ($('manualDialog').open) $('manualDialog').close();
  if (C[k]) {
    sel = -1;
    inspect();
  }
  if (!['area', 'groupmove', 'groupcopy'].includes(k)) group = [];
  tool = k;
  preview = -1;
  boxStart = boxEnd = -1;
  moving = pending = -1;
  drag = null;
  refresh();
  if (typeof dockSync === 'function') dockSync();
  draw();
}

