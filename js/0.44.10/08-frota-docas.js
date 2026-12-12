const COMPANY_TYPES = [
  ['Madeireira', 'Tábuas, caixas e paletes', '#92754c'],
  ['Construtora', 'Brita, tijolos e cal', '#b18b59'],
  ['Metalúrgica', 'Chapas, barras e tubos', '#728d9c'],
  ['Automobilística', 'Motores, molas e rolamentos', '#647e8b'],
  ['Eletrotécnica', 'Fios, bobinas e terminais', '#698e77']
];
const TRUCK_PARTS = Object.freeze({ chassis: 1, gearbox: 1, tire: 6, dieselengine: 1, truckcab: 1 }),
  TRUCK_TICKS = 450;
function normalizeTruckRoute(r) {
  return r &&
    Number.isInteger(r.origin) &&
    Number.isInteger(r.dest) &&
    r.origin >= 0 &&
    r.dest >= 0 &&
    r.origin < W * H &&
    r.dest < W * H &&
    r.origin !== r.dest &&
    Object.prototype.hasOwnProperty.call(I, r.product)
    ? {
        origin: r.origin,
        dest: r.dest,
        product: r.product,
        partial: r.partial === true,
        phase: ['origin', 'load', 'dest', 'unload'].includes(r.phase) ? r.phase : 'origin',
        stop: r.stop === true
      }
    : null;
}
function normalizeTruckCargo(c) {
  return c && Object.prototype.hasOwnProperty.call(I, c.product) && Number.isFinite(c.qty) && c.qty > 0
    ? { product: c.product, qty: Math.min(100, Math.floor(c.qty)) }
    : null;
}
function fleetState(old, built) {
  return Array.from({ length: built }, (_, id) => {
    const v = old?.[id];
    return {
      id: id + 1,
      pos: Number.isInteger(v?.pos) && v.pos >= 0 && v.pos < W * H ? v.pos : -1,
      target: Number.isInteger(v?.target) && v.target >= 0 && v.target < W * H ? v.target : -1,
      dir: [0, 1, 2, 3].includes(v?.dir) ? v.dir : 0,
      status: 'Disponível',
      route: normalizeTruckRoute(v?.route),
      cargo: normalizeTruckCargo(v?.cargo)
    };
  });
}
function truckState(old) {
  const delivered = {};
  for (const [k, n] of Object.entries(TRUCK_PARTS))
    delivered[k] = Math.min(n, Math.max(0, Math.floor(Number(old?.delivered?.[k]) || 0)));
  const ready = Object.entries(TRUCK_PARTS).every(([k, n]) => delivered[k] === n);
  return {
    active: old?.active === true,
    delivered,
    elapsed: ready ? Math.min(TRUCK_TICKS, Math.max(0, Math.floor(Number(old?.elapsed) || 0))) : 0,
    built: Math.max(0, Math.floor(Number(old?.built) || 0)),
    fleet: fleetState(old?.fleet, Math.max(0, Math.floor(Number(old?.built) || 0)))
  };
}
function truckReceive(c, k) {
  const t = c.truck;
  if (!t?.active || !TRUCK_PARTS[k] || t.delivered[k] >= TRUCK_PARTS[k]) return false;
  t.delivered[k]++;
  return true;
}
function truckTick(c) {
  const t = c.truck;
  if (!t?.active || !Object.entries(TRUCK_PARTS).every(([k, n]) => t.delivered[k] === n)) return;
  if (++t.elapsed >= TRUCK_TICKS) {
    t.built++;
    t.fleet.push({ id: t.built, pos: -1, target: -1, dir: 0, status: 'Disponível' });
    t.active = false;
    t.elapsed = 0;
    for (const k of Object.keys(TRUCK_PARTS)) t.delivered[k] = 0;
    msg('🚛 Caminhão concluído! Total disponível: ' + t.built);
    const n = document.createElement('div');
    n.className = 'fabVictory';
    n.textContent = '🚛 CAMINHÃO CONCLUÍDO · ' + t.built + ' disponível(is)';
    (document.querySelector('dialog[open]') || document.body).append(n);
    n.onclick = () => n.remove();
    setTimeout(() => n.remove(), 6500);
    autosave();
  }
  if (clock % 5 === 0 || !t.active) {
    if (selectedCompany === c && $('companyDialog')?.open) showCompany(c);
  }
}
let companies = [],
  companyCells = new Map();
const fleet = () => companies.find((c) => c.kind === 3)?.truck?.fleet || [];
const truckPaths = new WeakMap();
const roadCell = (i) => i >= 0 && grid[i]?.type === 'road' && unlocked(i);
function roadPath(start, goals) {
  if (!roadCell(start) || !goals.length) return null;
  const target = new Set(goals.filter(roadCell)),
    queue = [start],
    parent = new Map([[start, -1]]);
  for (let h = 0; h < queue.length; h++) {
    const i = queue[h];
    if (target.has(i)) {
      const path = [];
      for (let j = i; j !== -1; j = parent.get(j)) path.push(j);
      return path.reverse();
    }
    for (let d = 0; d < 4; d++) {
      const j = near(i, d);
      if (roadCell(j) && !parent.has(j)) {
        parent.set(j, i);
        queue.push(j);
      }
    }
  }
  return null;
}
function dockRoads(i) {
  const m = grid[i];
  return m?.type === 'dock'
    ? dockPorts(i, m, true)
        .map((p) => p.i)
        .filter(roadCell)
    : [];
}
function dispatchTruck(t, origin, dest) {
  const goals = dockRoads(dest),
    occupied = new Set(
      fleet()
        .filter((v) => v !== t)
        .map((v) => v.pos)
    );
  const starts = roadCell(t.pos) ? [t.pos] : dockRoads(origin).filter((i) => !occupied.has(i));
  let best = null;
  for (const i of starts) {
    const p = roadPath(i, goals);
    if (p && (!best || p.length < best.length)) best = p;
  }
  if (!best) {
    msg('Não há caminho rodoviário disponível entre as docas', true);
    return false;
  }
  t.pos = best[0];
  t.target = dest;
  t.status = 'Em trânsito';
  truckPaths.set(t, { version: gridVersion, target: dest, path: best.slice(1) });
  autosave();
  draw();
  return true;
}
function routeTravel(t, dest) {
  if (dockRoads(dest).includes(t.pos)) {
    t.target = -1;
    return true;
  }
  if (t.target === dest) return false;
  if (!roadCell(t.pos)) {
    if (t.pos >= 0) {
      t.status = 'Estrada interrompida';
      return false;
    }
    const occupied = new Set(fleet().map((v) => v.pos));
    const start = dockRoads(dest).find((i) => !occupied.has(i));
    if (start === undefined) {
      t.status = 'Aguardando vaga';
      return false;
    }
    t.pos = start;
    t.target = -1;
    return true;
  }
  t.target = dest;
  truckPaths.delete(t);
  return false;
}
function routeTick(t) {
  const r = t.route;
  if (!r) return;
  const a = grid[r.origin],
    b = grid[r.dest],
    k = r.product;
  if (r.stop && !t.cargo) {
    t.route = null;
    t.target = -1;
    t.status = 'Disponível';
    return;
  }
  if (a?.type !== 'dock' || b?.type !== 'dock') {
    t.status = 'Doca indisponível';
    t.target = -1;
    return;
  }
  if (
    a.dockMode === 'unload' ||
    b.dockMode !== 'unload' ||
    (a.filter !== 'all' && a.filter !== k) ||
    (b.filter !== 'all' && b.filter !== k)
  ) {
    t.status = 'Configuração incompatível';
    t.target = -1;
    return;
  }
  if (r.phase === 'origin') {
    if (routeTravel(t, r.origin)) r.phase = 'load';
    else return;
  }
  if (r.phase === 'load') {
    if (!dockRoads(r.origin).includes(t.pos)) {
      r.phase = 'origin';
      return;
    }
    if (!a.electricOn) {
      t.status = 'Origem sem energia';
      return;
    }
    const n = Math.min(100, a.stock[k] || 0);
    if (!n || (!r.partial && n < 100)) {
      t.status = 'Aguardando carga';
      return;
    }
    if (!roadPath(t.pos, dockRoads(r.dest))) {
      t.status = 'Sem caminho';
      return;
    }
    a.stock[k] -= n;
    t.cargo = { product: k, qty: n };
    r.phase = 'dest';
    t.status = 'Carregado';
  }
  if (r.phase === 'dest') {
    if (routeTravel(t, r.dest)) r.phase = 'unload';
    else return;
  }
  if (r.phase === 'unload') {
    if (!dockRoads(r.dest).includes(t.pos)) {
      r.phase = 'dest';
      return;
    }
    if (!b.electricOn) {
      t.status = 'Destino sem energia';
      return;
    }
    const n = Math.min(t.cargo?.qty || 0, 500 - sum(b.stock));
    if (n > 0) {
      b.stock[k] = (b.stock[k] || 0) + n;
      t.cargo.qty -= n;
    }
    if (t.cargo?.qty > 0) {
      t.status = 'Destino cheio';
      return;
    }
    t.cargo = null;
    r.phase = 'origin';
    if (r.stop) {
      t.route = null;
      t.status = 'Disponível';
      return;
    }
    t.status = 'Retornando';
    routeTravel(t, r.origin);
  }
}
function fleetTick() {
  for (const t of fleet()) routeTick(t);
  const trucks = fleet(),
    occupied = new Set(trucks.filter((t) => roadCell(t.pos)).map((t) => t.pos));
  for (const t of trucks) {
    if (t.target < 0) continue;
    if (!roadCell(t.pos)) {
      t.status = 'Estrada interrompida';
      continue;
    }
    const goals = dockRoads(t.target);
    if (!goals.length) {
      t.status = 'Destino indisponível';
      continue;
    }
    if (goals.includes(t.pos)) {
      t.target = -1;
      t.status = t.route ? 'Na doca' : 'Disponível na doca';
      truckPaths.delete(t);
      continue;
    }
    let p = truckPaths.get(t);
    if (!p || p.version !== gridVersion || p.target !== t.target || !p.path.length) {
      const path = roadPath(t.pos, goals);
      p = { version: gridVersion, target: t.target, path: path?.slice(1) || [] };
      truckPaths.set(t, p);
    }
    const next = p.path[0];
    if (next === undefined) {
      t.status = 'Sem caminho';
      continue;
    }
    if (occupied.has(next)) {
      t.status = 'Aguardando passagem';
      continue;
    }
    const d = [0, 1, 2, 3].find((d) => near(t.pos, d) === next);
    if (d === undefined) {
      truckPaths.delete(t);
      continue;
    }
    occupied.delete(t.pos);
    truckMotion.set(t, { from: t.pos, to: next, clock });
    t.pos = next;
    t.dir = d;
    occupied.add(next);
    p.path.shift();
    t.status = 'Em trânsito';
  }
}
function drawFleet(s) {
  for (const t of fleet()) {
    if (t.pos < 0) continue;
    const move = truckMotion.get(t),
      f = move?.clock === clock && move.to === t.pos ? phase : 1,
      from = f < 1 ? move.from : t.pos;
    const x = ((from % W) + ((t.pos % W) - (from % W)) * f - vx - panFractionX + 0.5) * s,
      y = (Math.floor(from / W) + (Math.floor(t.pos / W) - Math.floor(from / W)) * f - vy - panFractionY + 0.5) * s;
    if (x < -s || y < -s || x > cv.width + s || y > cv.height + s) continue;
    g.save();
    g.translate(x, y);
    g.scale(s / 40, s / 40);
    g.rotate((t.dir * Math.PI) / 2);
    g.fillStyle = '#182327';
    g.fillRect(-17, -9, 34, 18);
    g.fillStyle = '#b8a47c';
    g.fillRect(-16, -7, 22, 14);
    g.fillStyle = '#789aa9';
    g.fillRect(7, -7, 9, 14);
    g.fillStyle = '#263e49';
    g.fillRect(12, -5, 3, 10);
    g.fillStyle = '#d8e0df';
    g.fillRect(15, -6, 2, 3);
    g.fillRect(15, 3, 2, 3);
    g.restore();
  }
}
