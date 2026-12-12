let dockPick = -1;
const dockDraft = new WeakMap(),
  truckMotion = new WeakMap();
function dockFleetPanel(a, origin) {
  const m = grid[origin],
    routes = fleet().filter((t) => t.route && (t.route.origin === origin || t.route.dest === origin));
  const panel = document.createElement('div');
  panel.style.cssText = 'width:100%;display:grid;gap:6px;padding:8px 0;border-top:1px solid #50646a';
  panel.dataset.dockPanel = origin;
  a.append(panel);
  const button = (label, fn) => {
    const b = document.createElement('button');
    b.textContent = label;
    b.onclick = fn;
    panel.append(b);
    return b;
  };
  const line = (t) => {
    const e = document.createElement('div');
    e.textContent = t;
    panel.append(e);
    return e;
  };
  if (routes.length) {
    for (const t of routes) {
      const info = line('');
      info.dataset.routeTruck = t.id;
      info.textContent = 'Caminhão ' + t.id + ' · ' + t.status + ' · ' + (t.cargo?.qty || 0) + '/100';
      const dest = t.route.dest;
      line('Destino: ' + ((dest % W) + 1) + ', ' + (Math.floor(dest / W) + 1));
      const b = button(t.route.stop ? 'Concluindo entrega' : 'Encerrar transporte', () => {
        t.route.stop = true;
        autosave();
        inspect();
      });
      b.disabled = t.route.stop;
    }
    return;
  }
  if (m.dockMode === 'unload') {
    line('Aguardando transporte');
    return;
  }
  let draft = dockDraft.get(m) || { dest: -1, partial: false };
  dockDraft.set(m, draft);
  const free = fleet().find((t) => !t.route && !t.cargo && t.target < 0);
  line(free ? 'Caminhão disponível · 100 unidades' : 'Nenhum caminhão disponível');
  button(
    dockPick === origin
      ? 'Toque na doca de descarga…'
      : draft.dest < 0
        ? 'Selecionar destino no mapa'
        : 'Destino: ' + ((draft.dest % W) + 1) + ', ' + (Math.floor(draft.dest / W) + 1),
    () => {
      dockPick = dockPick === origin ? -1 : origin;
      inspect();
      msg(dockPick >= 0 ? 'Toque na doca de descarga' : 'Seleção cancelada');
    }
  );
  const mode = document.createElement('select');
  mode.innerHTML = '<option value="full">Carga completa</option><option value="partial">Carga parcial</option>';
  mode.value = draft.partial ? 'partial' : 'full';
  mode.onchange = () => (draft.partial = mode.value === 'partial');
  panel.append(mode);
  const b = button('Iniciar transporte', () => {
    const t = fleet().find((t) => !t.route && !t.cargo && t.target < 0),
      dest = draft.dest,
      k = m.filter,
      d = grid[dest];
    if (
      !t ||
      !I[k] ||
      d?.type !== 'dock' ||
      d.dockMode !== 'unload' ||
      (d.filter !== 'all' && d.filter !== k) ||
      !dockRoads(origin).some((i) => roadPath(i, dockRoads(dest)))
    ) {
      msg('Selecione produto, destino compatível e estrada conectada', true);
      return;
    }
    if (fleet().some((t) => t.route?.origin === origin)) return;
    t.route = { origin, dest, product: k, partial: draft.partial, phase: 'origin', stop: false };
    dockPick = -1;
    autosave();
    inspect();
  });
  b.disabled = !free || draft.dest < 0 || !I[m.filter];
}
function companyFoot(i) {
  return Array.from({ length: 16 }, (_, j) => i + (j % 4) + Math.floor(j / 4) * W);
}
function setupCompanies(saved = []) {
  companies = [];
  companyCells = new Map();
  const usedRegions = new Set();
  const regionOf = (i) => Math.floor((i % W) / 32) + 4 * Math.floor(Math.floor(i / W) / 32);
  const free = (q) =>
    Number.isInteger(q) &&
    q >= 0 &&
    q % W <= W - 4 &&
    Math.floor(q / W) <= H - 4 &&
    companyFoot(q).every((j) => !grid[j] && land[j] == null && !waterAt(j) && !companyCells.has(j));
  const findSpot = (region) => {
    const ox = (region % 4) * 32,
      oy = Math.floor(region / 4) * 32;
    const spots = [];
    for (let y = oy + 5; y < oy + 25; y++)
      for (let x = ox + 5; x < ox + 25; x++) {
        const i = y * W + x;
        if (free(i)) spots.push(i);
      }
    return spots.length ? spots[Math.floor(Math.random() * spots.length)] : undefined;
  };
  const resourceScore = (region, kind) => {
    let total = 0;
    for (const d of deposits) {
      if (d.k !== kind) continue;
      for (const i of d.cells || []) if (regionOf(i) === region) total += (d.n || 0) / (d.cells.length || 1);
    }
    return total;
  };
  const scores = [
    () => 0,
    (r) => resourceScore(r, 'stone') + resourceScore(r, 'limestone'),
    (r) => resourceScore(r, 'iron'),
    (r) => resourceScore(r, 'iron') + resourceScore(r, 'copper'),
    (r) => resourceScore(r, 'copper')
  ];
  for (let k = 0; k < 5; k++) {
    const old = saved.find((c) => c.kind === k);
    let i = old?.i;
    if (!free(i) || usedRegions.has(regionOf(i))) {
      i = undefined;
      const regions =
        k === 0
          ? [1, 4].sort((a, b) => resourceScore(b, 'wood') - resourceScore(a, 'wood') || Math.random() - 0.5)
          : Array.from({ length: 15 }, (_, j) => j + 1).sort(
              (a, b) => scores[k](b) - scores[k](a) || Math.random() - 0.5
            );
      for (const region of regions) {
        if (usedRegions.has(region)) continue;
        i = findSpot(region);
        if (i !== undefined) break;
      }
    }
    if (i === undefined) continue;
    const c = {
      kind: k,
      i,
      next: old?.next ?? 0,
      last: old?.last ?? null,
      offer: old?.offer ?? null,
      active: old?.active ?? null,
      completed: old?.completed ?? 0,
      rep: Number.isFinite(old?.rep)
        ? Math.max(0, Math.min(100, Math.floor(old.rep)))
        : Math.min(100, Math.max(0, (old?.completed || 0) * 5))
    };
    if (k === 3) c.truck = truckState(old?.truck);
    companies.push(c);
    usedRegions.add(regionOf(i));
    for (const j of companyFoot(i)) companyCells.set(j, c);
  }
}
function drawCompanies(s, overview = false) {
  for (const c of companies) {
    const x = ((c.i % W) - vx - (overview ? 0 : panFractionX)) * s,
      y = (Math.floor(c.i / W) - vy - (overview ? 0 : panFractionY)) * s;
    if (x + 4 * s < 0 || y + 4 * s < 0 || x > cv.width || y > cv.height) continue;
    const [name, items, color] = COMPANY_TYPES[c.kind];
    g.save();
    g.translate(x, y);
    g.scale(s, s);
    g.fillStyle = '#26383c';
    g.fillRect(0.04, 0.04, 3.92, 3.92);
    if (c.kind === 0) {
      // Madeireira: pátio de toras, galpão de corte e pilhas de tábuas, em vista superior.
      g.fillStyle = '#49544a';
      g.fillRect(0.15, 0.15, 3.7, 3.7);
      g.fillStyle = '#786344';
      g.fillRect(0.22, 0.22, 3.56, 2.65);
      g.fillStyle = '#9c835a';
      g.fillRect(0.3, 0.3, 3.4, 2.45);
      // Telhado metálico do galpão, com nervuras e claraboia.
      g.fillStyle = '#566b6b';
      g.fillRect(0.35, 0.36, 2.15, 1.65);
      g.fillStyle = '#344a50';
      g.fillRect(0.46, 0.48, 1.92, 1.4);
      g.strokeStyle = '#83989a';
      g.lineWidth = 0.055;
      for (let j = 0; j < 5; j++) {
        g.beginPath();
        g.moveTo(0.53 + j * 0.37, 0.49);
        g.lineTo(0.53 + j * 0.37, 1.87);
        g.stroke();
      }
      g.fillStyle = '#a4b6ac';
      g.fillRect(1.35, 0.5, 0.24, 1.34);
      // Área de serragem aberta, disco circular e bancada.
      g.fillStyle = '#29383b';
      g.fillRect(0.45, 2.08, 2.03, 0.7);
      g.fillStyle = '#a67d4c';
      g.fillRect(0.55, 2.19, 1.82, 0.46);
      g.fillStyle = '#c6c9b9';
      g.beginPath();
      g.arc(1.44, 2.41, 0.28, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = '#58696b';
      g.beginPath();
      g.arc(1.44, 2.41, 0.17, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = '#edf0d9';
      g.lineWidth = 0.055;
      for (let j = 0; j < 8; j++) {
        const t = (j * Math.PI) / 4;
        g.beginPath();
        g.moveTo(1.44 + Math.cos(t) * 0.21, 2.41 + Math.sin(t) * 0.21);
        g.lineTo(1.44 + Math.cos(t) * 0.31, 2.41 + Math.sin(t) * 0.31);
        g.stroke();
      }
      // Toras empilhadas: madeira longitudinal com anéis visíveis nas extremidades.
      for (let j = 0; j < 4; j++) {
        const yy = 0.45 + j * 0.43;
        g.fillStyle = j % 2 ? '#75502e' : '#8f633a';
        g.fillRect(2.66, yy, 0.83, 0.3);
        g.fillStyle = '#d4ab70';
        g.beginPath();
        g.ellipse(3.49, yy + 0.15, 0.14, 0.15, 0, 0, Math.PI * 2);
        g.fill();
        g.strokeStyle = '#9c7247';
        g.lineWidth = 0.027;
        g.beginPath();
        g.ellipse(3.49, yy + 0.15, 0.075, 0.09, 0, 0, Math.PI * 2);
        g.stroke();
      }
      // Tábuas prontas, separadas em duas pilhas.
      for (let j = 0; j < 3; j++) {
        g.fillStyle = j % 2 ? '#d6ad6b' : '#b88a50';
        g.fillRect(0.38, 3.02 + j * 0.16, 1.33, 0.12);
        g.fillRect(2.1, 3.02 + j * 0.16, 1.42, 0.12);
        g.fillStyle = '#775b3b';
        g.fillRect(0.61, 3.02 + j * 0.16, 0.045, 0.12);
        g.fillRect(2.4, 3.02 + j * 0.16, 0.045, 0.12);
      }
    } else {
      g.fillStyle = color;
      g.fillRect(0.2, 0.2, 3.6, 2.65);
      g.fillStyle = '#aab9b9';
      for (let j = 0; j < 3; j++) g.fillRect(0.35 + j * 1.15, 0.35, 0.95, 2.25);
      g.fillStyle = '#40545a';
      for (let j = 0; j < 3; j++) g.fillRect(0.45 + j * 1.15, 0.5, 0.75, 0.35);
      g.fillStyle = '#d3ad65';
      for (let j = 0; j < 2; j++) g.fillRect(1 + j, 3.05, 0.85, 0.9);
    }
    if (!overview) {
      g.fillStyle = '#17272e';
      g.fillRect(0.05, -0.88, 3.9, 0.42);
      g.fillStyle = '#f2dfad';
      g.font = 'bold .30px sans-serif';
      g.textAlign = 'center';
      g.fillText(name.toUpperCase(), 2, -0.57, 3.8);
      for (const px of [1.5, 2.5]) {
        g.fillStyle = '#203239';
        g.fillRect(px - 0.31, 3.48, 0.62, 0.5);
        g.fillStyle = '#ffe0a0';
        g.beginPath();
        g.moveTo(px, 3.52);
        g.lineTo(px - 0.23, 3.77);
        g.lineTo(px - 0.09, 3.77);
        g.lineTo(px - 0.09, 3.96);
        g.lineTo(px + 0.09, 3.96);
        g.lineTo(px + 0.09, 3.77);
        g.lineTo(px + 0.23, 3.77);
        g.closePath();
        g.fill();
      }
      g.fillStyle = '#243237';
      g.fillRect(1, -0.42, 2, 0.4);
      g.strokeStyle = companyColor(c.rep);
      g.lineWidth = 0.035;
      g.strokeRect(1, -0.42, 2, 0.4);
      g.fillStyle = companyColor(c.rep);
      g.font = 'bold .27px sans-serif';
      g.textAlign = 'center';
      g.fillText(c.rep + '/100', 2, -0.12);
    }
    g.restore();
  }
}
const COMPANY_PRODUCTS = [
  ['plank', 'crate', 'woodbeam', 'plywood', 'woodpanel', 'woodspool', 'pallet', 'industrialcrate'],
  ['gravel', 'brick', 'quicklime', 'structure'],
  ['sheet', 'bar', 'steelsheet', 'steelpipe', 'chassis'],
  [
    'gear',
    'spring',
    'bearing',
    'motor',
    'shaft',
    'piston',
    'gearbox',
    'industrialvalve',
    'tire',
    'dieselengine',
    'truckcab'
  ],
  ['wire', 'coil', 'terminal', 'motor']
];
const COMPANY_BUYS = [
  ['wood', 'plank', 'crate', 'pallet'],
  ['stone', 'gravel', 'brick', 'limestone', 'quicklime', 'structure'],
  ['iron', 'plate', 'pig', 'steel', 'bar', 'sheet', 'steelsheet', 'steelpipe'],
  ['gear', 'spring', 'bearing', 'motor'],
  ['wire', 'steelwire', 'coil', 'terminal', 'motor']
].map((keys, i) => [...new Set([...keys, ...COMPANY_PRODUCTS[i]])]);
let selectedCompany = null;
const COMPANY_LEVELS = [
  'Desconhecido',
  'Fornecedor iniciante',
  'Fornecedor confiável',
  'Fornecedor preferencial',
  'Parceiro estratégico'
];
function companyLevel(n) {
  return Math.min(4, Math.floor(n / 25));
}
function companyGain(a) {
  return Math.max(
    2,
    Math.min(15, Math.round(2 + Math.sqrt(a.quantity) / 3 + Math.log2(Math.max(1, I[a.product]?.[2] || 1)) / 2))
  );
}
function companyColor(n) {
  return ['#929da3', '#bc955f', '#59ac82', '#63b6d6', '#d5b36b'][companyLevel(n)];
}

function companySchedule(c) {
  c.next = clock + 75 + Math.floor(Math.random() * 526);
}
function companyNotice(c, done = false, gain = 0, previous = 0, reward = 0) {
  if (!done) {
    const o = c.offer;
    opportunityNotice(
      'company-' + c.i,
      o,
      'enterprise',
      () => showCompany(c),
      () => c.offer === o && !c.active && (o.end == null || clock < o.end)
    );
    return;
  }
  celebrateCompletion(
    'ENCOMENDA CONCLUÍDA',
    COMPANY_TYPES[c.kind][0],
    reward,
    '+' +
      gain +
      ' reputação' +
      (companyLevel(c.rep) > companyLevel(previous) ? ' · ' + COMPANY_LEVELS[companyLevel(c.rep)] : '')
  );
}
function celebrateCompletion(title, detail, reward, extra = '') {
  const n = document.createElement('div');
  n.className = 'fabVictory';
  n.setAttribute('role', 'status');
  const mark = document.createElement('div');
  mark.className = 'fabVictoryMark';
  mark.textContent = '✓';
  const body = document.createElement('div');
  for (const [cls, t] of [
    ['fabVictoryTitle', title],
    ['fabVictoryDetail', detail],
    ['fabVictoryMoney', '+$' + Number(reward).toLocaleString('pt-BR')],
    ['fabVictoryDetail', extra]
  ]) {
    if (!t) continue;
    const e = document.createElement('div');
    e.className = cls;
    e.textContent = t;
    body.append(e);
  }
  n.append(mark, body);
  const host = document.querySelector('dialog[open]') || document.body;
  const previous = host.querySelector('.fabVictory');
  if (previous) previous.remove();
  host.append(n);
  n.onclick = () => n.remove();
  setTimeout(() => n.remove(), 6500);
}

const notifiedLockedOffers = new WeakSet();
function companyProgressiveOffer(pool, last) {
  const index = pool.indexOf(last);
  if (index < 0) return pool[0];
  const ordered = pool.slice(index + 1).concat(pool.slice(0, index));
  return ordered.find((k) => !(produced[k] > 0)) || ordered[0] || pool[index];
}
function companyTick() {
  for (const c of companies) {
    if (c.kind === 3) truckTick(c);
    if (c.active) continue;
    if (c.kind === 0 && !unlocked(c.i) && c.offer && !notifiedLockedOffers.has(c.offer)) {
      notifiedLockedOffers.add(c.offer);
      companyNotice(c);
    }
    if (c.offer && unlocked(c.i) && c.offer.end == null) c.offer.end = clock + 450 + Math.floor(Math.random() * 901);
    if (c.offer && unlocked(c.i) && clock >= c.offer.end) {
      c.offer = null;
      companySchedule(c);
    }
    if (!c.offer && clock >= (c.next || 0)) {
      const pool = COMPANY_PRODUCTS[c.kind].filter((k) => I[k] && R[k]);
      const tier = companyLevel(c.rep);
      const available = pool.slice(
        0,
        Math.min(pool.length, Math.max(2 + Math.ceil(tier * 1.5), 2 + (c.completed || 0)))
      );
      if (!available.length) continue;
      const product = companyProgressiveOffer(available, c.last),
        quantity = 20 + 5 * Math.floor(Math.random() * 17) + companyLevel(c.rep) * 20;
      c.last = product;
      c.offer = {
        product,
        quantity,
        reward: Math.ceil(I[product][2] * quantity * 1.8),
        end: unlocked(c.i) ? clock + 450 + Math.floor(Math.random() * 901) : null
      };
      if (unlocked(c.i) || c.kind === 0) {
        if (!unlocked(c.i)) notifiedLockedOffers.add(c.offer);
        companyNotice(c);
      }
      if (selectedCompany === c && $('companyDialog')?.open) showCompany(c);
    }
  }
}
function companyReceive(raw, k, travel) {
  const c = companyCells.get(raw);
  if (!c || !unlocked(raw)) return false;
  const x = (raw % W) - (c.i % W),
    y = Math.floor(raw / W) - Math.floor(c.i / W);
  if (!(travel === 3 && y === 3 && (x === 1 || x === 2))) return false;
  if (c.kind === 3 && truckReceive(c, k)) {
    if (selectedCompany === c && $('companyDialog')?.open) showCompany(c);
    return true;
  }
  if (!c.active || c.active.product !== k) {
    if (!I[k] || !COMPANY_BUYS[c.kind].includes(k)) return false;
    market.enqueue(k, 1, 'auto', c.i);
    return true;
  }
  const a = c.active;
  a.delivered++;
  if (a.delivered === a.quantity) {
    cash += a.reward;
    sold += a.reward;
    const row = salesByProduct[k] || (salesByProduct[k] = { quantity: 0, revenue: 0, manual: 0, auto: 0 });
    row.quantity += a.quantity;
    row.revenue += a.reward;
    row.auto += a.quantity;
    c.completed = (c.completed || 0) + 1;
    const previous = c.rep;
    c.rep = Math.min(100, c.rep + companyGain(a));
    c.active = null;
    companySchedule(c);
    companyNotice(c, true, c.rep - previous, previous, a.reward);
  }
  if (selectedCompany === c && $('companyDialog')?.open) showCompany(c);
  return true;
}
function showCompany(c) {
  selectedCompany = c;
  const [name, items, color] = COMPANY_TYPES[c.kind],
    d = $('companyDialog'),
    el = $('companyOrders');
  d.querySelector('h3').textContent = name;
  d.querySelector('.coSubtitle').textContent = items;
  d.querySelector('.coEmblem').style.background = color;
  d.querySelector('.coEmblem').textContent = ['▤', '▧', '⚙', '◉', 'ϟ'][c.kind];
  el.replaceChildren();
  const node = (tag, cls, t, parent = el) => {
    const e = document.createElement(tag);
    e.className = cls;
    if (t !== undefined) e.textContent = t;
    parent.append(e);
    return e;
  };
  const bar = (parent, value, max, color) => {
    const track = node('div', 'coTrack', undefined, parent),
      fill = node('div', 'coFill', undefined, track);
    fill.style.width = Math.min(100, (100 * value) / max) + '%';
    fill.style.background = color;
    track.setAttribute('role', 'progressbar');
    track.setAttribute('aria-valuenow', value);
    track.setAttribute('aria-valuemax', max);
  };
  if (c.kind === 3) {
    const t = c.truck,
      section = node('section', 'coCard'),
      head = node('div', 'coRow', undefined, section);
    node('strong', '', '🚛 FABRICAÇÃO DE CAMINHÕES', head);
    node(
      'span',
      'coStatus',
      t.fleet.filter((v) => v.target < 0 && !v.route).length + '/' + t.built + ' disponíveis',
      head
    );
    for (const v of t.fleet) node('div', 'coMuted', 'Caminhão ' + v.id + ' · ' + v.status, section);
    if (!unlocked(c.i)) node('div', 'coMuted', 'Desbloqueie a região para fabricar.', section);
    else if (!t.active) {
      const b = node('button', 'coAccept', t.built ? 'Fabricar outro caminhão' : 'Fabricar primeiro caminhão', section);
      b.onclick = () => {
        if (t.active || !unlocked(c.i)) return;
        t.active = true;
        showCompany(c);
        autosave();
      };
    } else {
      const ready = Object.entries(TRUCK_PARTS).every(([k, n]) => t.delivered[k] === n);
      if (ready) {
        const sec = Math.ceil((TRUCK_TICKS - t.elapsed) * 0.4);
        node(
          'strong',
          '',
          t.elapsed < 113
            ? 'Montagem do chassi'
            : t.elapsed < 263
              ? 'Motor e transmissão'
              : t.elapsed < 375
                ? 'Cabine e pneus'
                : 'Testes finais',
          section
        );
        bar(section, t.elapsed, TRUCK_TICKS, '#64e58b');
        node('div', 'coMuted', Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') + ' restantes', section);
      } else {
        node('div', 'coMuted', 'Entregue pelas esteiras · sem prazo', section);
        for (const [k, n] of Object.entries(TRUCK_PARTS)) {
          const row = node('div', 'coRow', undefined, section),
            b = node('button', 'coProductIcon', undefined, row),
            cv = node('canvas', '', undefined, b);
          cv.width = cv.height = 32;
          dot(k, 16, 16, 12, cv.getContext('2d'));
          b.onclick = () => window.openIndustrialProductGuide(k);
          node('span', '', label(k), row);
          node('strong', '', t.delivered[k] + '/' + n, row).style.color = t.delivered[k] === n ? '#64e58b' : '';
        }
      }
    }
  }
  const rep = node('section', 'coCard'),
    top = node('div', 'coRow', undefined, rep);
  node('strong', '', COMPANY_LEVELS[companyLevel(c.rep)], top).style.color = companyColor(c.rep);
  node('strong', '', c.rep + '/100', top);
  bar(rep, c.rep, 100, companyColor(c.rep));
  const foot = node('div', 'coRow coMuted', undefined, rep);
  node('span', '', c.rep === 100 ? 'Nível máximo' : 'Próximo nível: ' + 25 * (companyLevel(c.rep) + 1), foot);
  node('span', '', '✓ ' + (c.completed || 0) + ' concluídas', foot);
  if (!c.active && c.offer && unlocked(c.i) && c.offer.end != null && clock >= c.offer.end) {
    c.offer = null;
    companySchedule(c);
  }
  const a = c.active || c.offer;
  const heading = node('div', 'coRow coHeading');
  node('strong', '', c.active ? 'ENCOMENDA ATIVA' : 'ENCOMENDAS', heading);
  if (c.active) node('span', 'coStatus', '● Em entrega', heading);
  const card = node('section', 'coCard');
  if (!unlocked(c.i)) node('div', 'coMuted', '🔒 Desbloqueie esta região para fornecer produtos', card);
  if (!a) node('div', 'coMuted', 'Aguardando novas ofertas…', card);
  else {
    const product = node('div', 'coProduct', undefined, card);
    const icon = node('button', 'coProductIcon', undefined, product);
    icon.type = 'button';
    icon.title = 'Como produzir';
    icon.setAttribute('aria-label', 'Como produzir ' + label(a.product));
    const cv = node('canvas', '', undefined, icon);
    cv.width = cv.height = 56;
    dot(a.product, 28, 28, 20, cv.getContext('2d'));
    icon.onclick = () => window.openIndustrialProductGuide(a.product);
    const info = node('div', 'coProductInfo', undefined, product);
    node('strong', '', label(a.product), info);
    node('div', 'coMuted', a.quantity + ' unidades', info);
    const guide = node('button', 'coHelp', '▤', product);
    guide.type = 'button';
    guide.title = 'Guia Industrial';
    guide.setAttribute('aria-label', 'Guia Industrial');
    guide.onclick = icon.onclick;
    if (c.active) {
      const progress = node('div', 'coRow', undefined, card);
      node('span', 'coMuted', 'Entrega', progress);
      node('strong', '', a.delivered + ' / ' + a.quantity, progress);
      bar(card, a.delivered, a.quantity, '#d5b57c');
    }
    const metrics = node('div', 'coMetrics', undefined, card);
    for (const [title, value] of [
      ['Pagamento', '$' + a.reward],
      ['Reputação', '+' + Math.min(100 - c.rep, companyGain(a)) + ' pts']
    ]) {
      const m = node('div', '', undefined, metrics);
      node('div', 'coMuted', title, m);
      node('strong', 'coValue', value, m);
    }
    if (!c.active) {
      const actions = node('div', 'coActions', undefined, card);
      const accept = node('button', 'coAccept', 'Aceitar encomenda', actions);
      accept.textContent = unlocked(c.i)
        ? 'Aceitar encomenda'
        : 'Desbloquear ' + regionName(region(c.i)).toLocaleLowerCase('pt-BR');
      accept.onclick = () => {
        if (!unlocked(c.i)) {
          d.close();
          choose('hand');
          sel = -1;
          inspect();
          const j = regions.indexOf(region(c.i));
          vx = Math.floor((j % 4) * 32 + 16 - cols / 2);
          vy = Math.floor(Math.floor(j / 4) * 32 + 16 - rows / 2);
          panFractionX = panFractionY = 0;
          clamp();
          return;
        }
        if (c.offer !== a || (a.end != null && clock >= a.end)) {
          if (c.offer === a) {
            c.offer = null;
            companySchedule(c);
          }
          showCompany(c);
          return;
        }
        c.active = { ...a, delivered: 0 };
        c.offer = null;
        showCompany(c);
        autosave();
      };
      const refuse = node('button', '', 'Recusar', actions);
      refuse.disabled = !unlocked(c.i);
      refuse.onclick = () => {
        if (c.offer !== a || !unlocked(c.i)) return;
        c.offer = null;
        companySchedule(c);
        showCompany(c);
        autosave();
      };
    }
  }
  const buying = node('section', 'coCard');
  node('strong', '', 'Compra permanente', buying);
  const products = node('div', '', undefined, buying);
  products.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin-top:8px';
  for (const k of COMPANY_BUYS[c.kind].filter((k) => I[k])) {
    const chip = node('span', '', undefined, products);
    chip.style.cssText =
      'display:flex;align-items:center;gap:4px;padding:4px 6px;background:#304348;border-radius:6px;font-size:11px';
    const cv = node('canvas', '', undefined, chip);
    cv.width = cv.height = 24;
    dot(k, 12, 12, 8, cv.getContext('2d'));
    node('span', '', label(k), chip);
  }
  const recurring = node('section', 'coCard coRow');
  node('span', 'coLock', c.rep >= 75 ? '✓' : '🔒', recurring);
  const detail = node('div', 'coProductInfo', undefined, recurring);
  node('strong', '', 'Fornecimento recorrente', detail);
  node('div', 'coMuted', c.rep >= 75 ? 'Qualificado · em breve' : 'Reputação necessária: 75', detail);
  if (!d.open) d.showModal();
}
