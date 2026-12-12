const coalUseNotice = new WeakMap();

init();
try {
  pruneBackups();
  let s = localStorage.getItem('fabrik0103');
  originalSave = s;
  if (s !== null) {
    let saved = JSON.parse(s);
    load(saved);
    if (saved.version === 11) lastSavedSignature = saveSignature(s);
  }
} catch (e) {
  blockSave();
  msg('Não foi possível abrir sua partida. Importe um arquivo de salvamento.', true);
}
let simulationStage = 'início';
function reportSimulationError(e) {
  const detail = 'v0.44.9 · tick ' + clock + ' · ' + simulationStage + ' · ' + (e?.message || String(e));
  console.error('FABRIK simulation error', detail, e);
  try {
    localStorage.setItem(
      'fabrikLastSimulationError',
      JSON.stringify({ detail, stack: e?.stack || '', date: new Date().toISOString() })
    );
  } catch (_) {}
  $('pause').textContent = 'Continuar';
  $('menuPause').textContent = 'Continuar';
  const d = $('simulationErrorDialog');
  $('simulationErrorDetail').textContent = detail;
  if (!d.open) d.showModal();
}
$('simulationErrorClose').onclick = () => $('simulationErrorDialog').close();
$('simulationErrorCopy').onclick = async () => {
  try {
    await navigator.clipboard.writeText(
      localStorage.getItem('fabrikLastSimulationError') || $('simulationErrorDetail').textContent
    );
    $('simulationErrorCopy').textContent = 'Copiado';
  } catch (e) {
    $('simulationErrorDetail').style.userSelect = 'text';
  }
};
$('simulationErrorHistory').onclick = () => {
  let detail = 'Nenhum erro registrado.';
  try {
    detail = JSON.parse(localStorage.getItem('fabrikLastSimulationError') || 'null')?.detail || detail;
  } catch (_) {}
  $('simulationErrorDetail').textContent = detail;
  if ($('gameMenu').open) $('gameMenu').close();
  $('simulationErrorDialog').showModal();
};
let lastFrame = performance.now(),
  tickAccum = 0;
function simulationFrame(now) {
  const elapsed = Math.max(0, now - lastFrame);
  lastFrame = now;
  if (paused) tickAccum = 0;
  else {
    tickAccum = Math.min(2000, tickAccum + elapsed);
    while (tickAccum >= 400) {
      tickAccum -= 400;
      try {
        tick();
      } catch (e) {
        paused = true;
        tickAccum = 0;
        reportSimulationError(e);
        break;
      }
    }
  }
  requestAnimationFrame(simulationFrame);
}
requestAnimationFrame(simulationFrame);
let lastVisualFrame = performance.now();
function visualFrame(now) {
  const dt = Math.min(100, Math.max(0, now - lastVisualFrame));
  lastVisualFrame = now;
  if (!paused) {
    phase = Math.min(1, tickAccum / 400);
    if (visibleAnimation()) draw();
    if (
      activeMachineIndices().some(
        (i) =>
          ['inserter', 'longinserter', 'steaminserter', 'longsteaminserter'].includes(grid[i]?.type) &&
          clock === grid[i].t
      )
    )
      draw();
    if (visibleMiner()) {
      minerVisualTime += dt;
      draw();
    }
  }
  if (canvasDirty) {
    canvasDirty = false;
    renderCanvas();
  }
  requestAnimationFrame(visualFrame);
}
requestAnimationFrame(visualFrame);
setInterval(autosave, 5000);
window.addEventListener('pagehide', () => autosave());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) autosave();
});

function sampleProductHistory() {
  if (!indicatorHistory.length || indicatorHistory.at(-1).clock !== clock) {
    const products = {};
    for (const k of Object.keys(I)) {
      const v = salesByProduct[k];
      products[k] = [produced[k] || 0, v?.quantity || 0, v?.revenue || 0, market.quote(k).unitPrice];
    }
    indicatorHistory.push({
      clock,
      produced: Object.values(produced).reduce((a, b) => a + b, 0),
      sold,
      coalGross: produced.coal || 0,
      coalSelf: selfUse.coal || 0,
      operating: operating.total,
      products
    });
  }
  while (indicatorHistory.length > 1 && clock - indicatorHistory[0].clock > 750) indicatorHistory.shift();
}
function productRates(first, last, k) {
  const a = first.products[k],
    b = last.products[k],
    dt = last.clock - first.clock;
  return dt > 0 ? b.slice(0, 3).map((v, i) => ((v - a[i]) * 150) / dt) : null;
}
let marketHelpOpen = false;
function renderProductIndicators() {
  const last = indicatorHistory.at(-1),
    first = indicatorHistory.find((h) => clock - h.clock <= 150) || last;
  const select = $('productIndicatorSelect');
  if (!select.options.length)
    for (const k of Object.keys(I).sort((a, b) => I[a][0].localeCompare(I[b][0]))) {
      const o = document.createElement('option');
      o.value = k;
      o.textContent = I[k][0];
      select.append(o);
    }
  $('marketPickerToggle').textContent = (select.selectedOptions[0]?.textContent || 'Pesquisar produto') + '  ▾';
  const table = document.createElement('table'),
    head = document.createElement('tr');
  for (const t of ['Produto', 'Prod./min', 'Venda/min', 'Receita/min']) {
    const th = document.createElement('th');
    th.textContent = t;
    head.append(th);
  }
  table.append(head);
  const fmt = (n) => n.toLocaleString('pt-BR', { maximumFractionDigits: 1 });
  const rows = Object.keys(I)
    .map((k) => ({ k, r: productRates(first, last, k) }))
    .filter((x) => x.r?.some((v) => v > 0) || x.k === select.value)
    .sort((a, b) => (b.r?.[2] || 0) - (a.r?.[2] || 0));
  for (const { k, r } of rows) {
    const tr = document.createElement('tr');
    for (const v of [I[k][0], r ? fmt(r[0]) : '—', r ? fmt(r[1]) : '—', r ? '$' + fmt(r[2]) : '—']) {
      const td = document.createElement('td');
      td.textContent = v;
      tr.append(td);
    }
    table.append(tr);
  }
  $('productRates').replaceChildren(table);
  const k = select.value,
    q = market.quote(k).unitPrice,
    state = market.snapshot(),
    delta = ((state.multipliers[k] ?? 1) - 1) * 100,
    capacity = market.demand(k, clock),
    rates = productRates(first, last, k),
    sales = rates?.[1],
    usage = sales == null ? null : (100 * sales) / capacity,
    info = $('productMarketInfo');
  info.replaceChildren();
  const node = (tag, cls, t, parent = info) => {
    const e = document.createElement(tag);
    e.className = cls;
    if (t !== undefined) e.textContent = t;
    parent.append(e);
    return e;
  };
  const top = node('div', 'mkRow');
  const identity = node('div', 'mkIdentity', undefined, top),
    icon = node('canvas', 'mkIcon', undefined, identity);
  icon.width = icon.height = 48;
  dot(k, 24, 24, 17, icon.getContext('2d'));
  node('strong', '', label(k), identity);
  const base = I[k][2],
    actualDelta = q - base,
    pct = (100 * actualDelta) / base,
    sign = actualDelta > 0 ? '+' : actualDelta < 0 ? '−' : '',
    tone = actualDelta > 0 ? 'mkUp' : actualDelta < 0 ? 'mkDown' : '';
  const earlier = indicatorHistory.find((h) => last.clock - h.clock <= 150) || last,
    previous = earlier.products[k][3],
    diff = q - previous;
  node('span', 'mkMuted', earlier === last ? '—' : diff > 0 ? '↑ Subindo' : diff < 0 ? '↓ Caindo' : '→ Estável', top);
  const prices = node('div', 'mkMetrics');
  for (const [title, value] of [
    ['Preço-base', base],
    ['Preço atual', q]
  ]) {
    const m = node('div', '', undefined, prices);
    node('span', 'mkMuted', title, m);
    node('strong', 'mkPrice ' + (title === 'Preço atual' ? tone : ''), '$' + fmt(value), m);
    if (title === 'Preço atual')
      node('strong', tone, sign + '$' + fmt(Math.abs(actualDelta)) + ' (' + sign + fmt(Math.abs(pct)) + '%)', m);
  }
  const row = node('div', 'mkRow');
  const heading = node('div', 'mkIdentity', undefined, row);
  node('strong', '', 'Demanda do mercado', heading);
  const help = node('button', 'mkHelp', marketHelpOpen ? 'ⓘ Fechar' : 'ⓘ Entenda', heading);
  help.type = 'button';
  help.setAttribute('aria-label', 'Entenda a demanda do mercado');
  help.setAttribute('aria-expanded', String(marketHelpOpen));
  help.onclick = () => {
    marketHelpOpen = !marketHelpOpen;
    renderProductIndicators();
  };
  if (marketHelpOpen) {
    const tip = node(
      'div',
      'fabInlineHelp',
      'Quanto mais você vende um produto, menor pode ficar seu preço. Produza e venda itens diferentes para evitar que percam valor.'
    );
    tip.dataset.marketHelp = '1';
    row.after(tip);
  }
  node('strong', '', usage == null ? '—' : fmt(usage) + '%', row);
  const numbers = node('div', 'mkRow');
  node('span', 'mkMuted', 'Vendas / limite de referência', numbers);
  node(
    'strong',
    '',
    sales == null ? '— / ' + fmt(capacity) + '/min' : fmt(sales) + ' / ' + fmt(capacity) + '/min',
    numbers
  );
  const track = node('div', 'mkTrack'),
    fill = node('div', 'mkFill', undefined, track);
  fill.style.width = Math.min(100, Math.max(0, usage ?? 0)) + '%';
  const color = usage == null ? '#a6b5bb' : usage > 100 ? '#e18b78' : usage >= 80 ? '#d5b57c' : '#59ac82';
  fill.style.background = color;
  const status = node(
    'strong',
    'mkMuted',
    usage == null
      ? 'Coletando dados…'
      : usage > 100
        ? '● Você está vendendo demais'
        : usage >= 80
          ? '● Você já vende bastante'
          : '● Espaço para vender mais'
  );
  status.style.color = color;
  if (sales != null) {
    const impact = node('div', 'mkRow');
    node('span', 'mkMuted', 'Ganho ou perda no preço/min', impact);
    node('strong', tone, sign + '$' + fmt(Math.abs(actualDelta * sales)), impact);
  }
  const cv = $('productPriceChart'),
    g = cv.getContext('2d'),
    w = cv.width,
    h = cv.height;
  g.clearRect(0, 0, w, h);
  const points = indicatorHistory.filter((p, i) => i % 5 === 0 || p === last),
    values = points.map((p) => p.products[k][3]),
    lo = Math.min(...values),
    hi = Math.max(...values),
    bottom = Math.min(lo, base) - Math.max(0.5, base * 0.08),
    upper = Math.max(hi, base) + Math.max(0.5, base * 0.08),
    Y = (v) => h - 24 - ((h - 48) * (v - bottom)) / (upper - bottom),
    X = (p) => 40 + ((w - 54) * (p.clock - points[0].clock)) / Math.max(1, last.clock - points[0].clock);
  g.font = '11px sans-serif';
  g.fillStyle = '#b6c5c9';
  g.strokeStyle = '#ffffff18';
  for (let j = 0; j < 4; j++) {
    const v = bottom + ((upper - bottom) * j) / 3,
      y = Y(v);
    g.beginPath();
    g.moveTo(40, y);
    g.lineTo(w - 12, y);
    g.stroke();
    g.fillText('$' + fmt(v), 3, y + 3);
  }
  g.setLineDash([5, 4]);
  g.strokeStyle = '#a6b5bb';
  g.beginPath();
  g.moveTo(40, Y(base));
  g.lineTo(w - 12, Y(base));
  g.stroke();
  g.setLineDash([]);
  g.fillText('Base $' + fmt(base), 43, Y(base) - 5);
  for (let i = 1; i < points.length; i++) {
    const v = values[i],
      p = points[i];
    g.strokeStyle = v > base ? '#8bd3a5' : v < base ? '#eaa093' : '#a6b5bb';
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(X(points[i - 1]), Y(values[i - 1]));
    g.lineTo(X(p), Y(v));
    g.stroke();
  }
  g.fillStyle = q > base ? '#8bd3a5' : q < base ? '#eaa093' : '#a6b5bb';
  g.beginPath();
  g.arc(X(last), Y(values.at(-1)), 3, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = '#b6c5c9';
  g.fillText('Mín $' + fmt(lo) + '  ·  Máx $' + fmt(hi), 40, 12);
  g.fillText(Math.round((last.clock - points[0].clock) * 0.4) + ' s atrás', 40, h - 5);
  g.textAlign = 'right';
  g.fillText('Agora', w - 12, h - 5);
  g.textAlign = 'left';
}
function updateIndicators() {
  sampleProductHistory();
  if ($('expeditionMarket').open && $('marketPickerPanel').hidden) {
    renderProductIndicators();
    const rows = Object.entries(salesByProduct)
      .filter(([k, v]) => I[k] && v.quantity > 0)
      .sort((a, b) => b[1].revenue - a[1].revenue);
    const table = document.createElement('table');
    const head = document.createElement('tr');
    for (const t of ['Produto', 'Qtd.', 'Manual', 'Expedição', 'Receita']) {
      const th = document.createElement('th');
      th.textContent = t;
      head.append(th);
    }
    table.append(head);
    for (const [k, v] of rows) {
      const tr = document.createElement('tr');
      for (const val of [I[k][0], v.quantity, v.manual, v.auto, 'R$ ' + v.revenue.toLocaleString('pt-BR')]) {
        const td = document.createElement('td');
        td.textContent = val;
        tr.append(td);
      }
      table.append(tr);
    }
    $('salesByProduct').replaceChildren(
      rows.length ? table : document.createTextNode('Nenhuma venda registrada desde a atualização.')
    );
  }
  if (!$('indicators').open) return;

  const active = activeMachineIndices(),
    counts = { working: 0, waiting: 0, inputs: 0, fuel: 0, empty: 0 },
    problems = [];
  for (const i of active) {
    const m = grid[i];
    if (!m || (!extract(m) && !recipes[m.type])) continue;
    const status = m.status || '';
    if (status === 'Operando') counts.working++;
    else if (status === 'Saída bloqueada') {
      counts.waiting++;
    } else if (status === 'Sem matéria-prima') {
      counts.inputs++;
      problems.push((N[m.type] || m.type) + ' — falta matéria-prima');
    } else if (status === 'Sem combustível') {
      counts.fuel++;
      problems.push((N[m.type] || m.type) + ' — falta combustível');
    } else if (status === 'Jazida esgotada') {
      counts.empty++;
      problems.push((N[m.type] || m.type) + ' — jazida esgotada');
    }
  }
  const producedTotal = Object.values(produced).reduce((a, b) => a + b, 0);

  const first = indicatorHistory.find((h) => clock - h.clock <= 150) || indicatorHistory.at(-1),
    last = indicatorHistory.at(-1),
    seconds = (last.clock - first.clock) * 0.4,
    rate = (n) => (seconds > 0 ? ((n * 60) / seconds).toFixed(1) : '—');
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  const efficiencyRows = active
    .map((i) => ({ i, m: grid[i] }))
    .filter(({ m }) => m && (extract(m) || recipes[m.type]))
    .map(({ i, m }) => ({ i, m, stats: machineEfficiencyStats(m) }))
    .filter(({ stats }) => stats.ticks > 0);
  const averageEfficiency = efficiencyRows.length
    ? Math.round(
        (efficiencyRows.reduce((sum, row) => sum + row.stats.running, 0) * 100) /
          efficiencyRows.reduce((sum, row) => sum + row.stats.ticks, 0)
      )
    : null;
  const lowEfficiency = efficiencyRows
    .slice()
    .sort((a, b) => a.stats.efficiency - b.stats.efficiency || a.i - b.i)
    .slice(0, 6);
  const efficiencyPanel = $('machineEfficiencyPanel');
  efficiencyPanel.replaceChildren();
  const avg = document.createElement('p');
  avg.textContent =
    'Tempo médio trabalhando: ' +
    (averageEfficiency === null ? 'Aguardando dados' : averageEfficiency + '%') +
    ' · ' +
    efficiencyRows.length +
    ' máquinas monitoradas';
  efficiencyPanel.append(avg);
  if (!lowEfficiency.length) {
    const p = document.createElement('p');
    p.textContent = 'Aguardando dados de produção.';
    efficiencyPanel.append(p);
  }
  for (const row of lowEfficiency) {
    const wrap = document.createElement('div'),
      heading = document.createElement('div'),
      bar = document.createElement('div'),
      fill = document.createElement('div'),
      note = document.createElement('small');
    wrap.className = 'efficiencyRow';
    heading.className = 'efficiencyHeading';
    bar.className = 'efficiencyTrack';
    fill.className = 'efficiencyFill';
    fill.style.width = row.stats.efficiency + '%';
    heading.textContent =
      (N[row.m.type] || row.m.type) +
      ' (X ' +
      ((row.i % W) + 1) +
      ', Y ' +
      (Math.floor(row.i / W) + 1) +
      ') — ' +
      row.stats.efficiency +
      '%';
    note.textContent =
      'Produzido: ' +
      row.stats.produced +
      ' un. · Aguardando saída: ' +
      Math.round((row.stats.waiting * 100) / row.stats.ticks) +
      '%';
    bar.append(fill);
    wrap.append(heading, bar, note);
    efficiencyPanel.append(wrap);
  }
  const cards = [
    ['Saldo', '$' + cash],
    ['Vendas acumuladas', '$' + sold],
    ['Vendas automáticas', '$' + autoSold],
    ['Produção/min', rate(last.produced - first.produced) + ' un.'],
    ['Receita/min', '$' + rate(last.sold - first.sold)],
    ['Manutenção/min', '$' + rate(last.operating - first.operating)],
    ['Receita menos manutenção/min', '$' + rate(last.sold - first.sold - last.operating + first.operating)],
    ['Manutenção acumulada', '$' + operating.total],
    ['Manutenção a pagar', '$' + operating.debt],
    ['Carvão bruto/min', rate(last.coalGross - first.coalGross) + ' un.'],
    ['Carvão usado pelas máquinas/min', rate(last.coalSelf - first.coalSelf) + ' un.'],
    ['Carvão que sobra/min', rate(last.coalGross - last.coalSelf - (first.coalGross - first.coalSelf)) + ' un.'],
    ['Carvão extraído (total)', (produced.coal || 0) + ' un.'],
    ['Carvão usado (total)', (selfUse.coal || 0) + ' un.'],
    ['Carvão restante após consumo (total)', (produced.coal || 0) - (selfUse.coal || 0) + ' un.'],
    ['Operando', counts.working + ' / ' + total],
    ['Tempo médio trabalhando', averageEfficiency === null ? '—' : averageEfficiency + '%'],
    ['Aguardando saída', counts.waiting],
    ['Sem matéria-prima', counts.inputs],
    ['Sem combustível', counts.fuel],
    ['Jazidas esgotadas', counts.empty]
  ];
  $('indicatorGrid').replaceChildren(
    ...cards.map(([title, value]) => {
      const d = document.createElement('div'),
        sm = document.createElement('small'),
        b = document.createElement('strong');
      sm.textContent = title;
      b.textContent = value;
      d.append(sm, b);
      return d;
    })
  );
  $('indicatorProblems').replaceChildren(
    ...(problems.length ? problems.slice(0, 12) : ['Máquinas abastecidas e jazidas com recursos.']).map((t) => {
      const p = document.createElement('p');
      p.textContent = t;
      p.style.margin = '4px 0';
      return p;
    })
  );
}
$('expeditionMarketClose').onclick = () => $('expeditionMarket').close();
function marketPickerClose() {
  $('marketPickerPanel').hidden = true;
  $('marketPickerToggle').setAttribute('aria-expanded', 'false');
}
function marketPickerResults() {
  const q = $('marketPickerSearch')
    .value.normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  const list = $('marketPickerResults');
  list.replaceChildren();
  for (const o of $('productIndicatorSelect').options) {
    if (
      !o.textContent
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')
        .toLowerCase()
        .includes(q)
    )
      continue;
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = o.textContent;
    b.style.textAlign = 'left';
    b.onclick = () => {
      $('productIndicatorSelect').value = o.value;
      marketPickerClose();
      renderProductIndicators();
    };
    list.append(b);
  }
  if (!list.children.length) list.textContent = 'Nenhum produto encontrado';
}
$('marketPickerToggle').onclick = () => {
  if (!$('marketPickerPanel').hidden) {
    marketPickerClose();
    return;
  }
  $('marketPickerPanel').hidden = false;
  $('marketPickerToggle').setAttribute('aria-expanded', 'true');
  $('marketPickerSearch').value = '';
  marketPickerResults();
  $('marketPickerSearch').focus();
};
$('marketPickerSearch').oninput = marketPickerResults;
$('expeditionMarket').addEventListener('close', marketPickerClose);

$('indicatorsOpen').onclick = () => {
  $('indicators').showModal();
  updateIndicators();
};
$('indicatorClose').onclick = () => $('indicators').close();
setInterval(updateIndicators, 400);

// Keep the camera and the backing canvas at the same aspect ratio as the displayed viewport.
// The old fixed 720x480 canvas stretched square cells on landscape Android.
function visibleRows() {
  const b = cv.getBoundingClientRect();
  return Math.max(4, Math.min(H, Math.round((cols * (b.height || 480)) / (b.width || 720))));
}
function syncCanvasSize() {
  const b = cv.getBoundingClientRect();
  const w = Math.max(1, Math.round(b.width)),
    h = Math.max(1, Math.round(b.height));
  if (cv.width !== w || cv.height !== h) {
    cv.width = w;
    cv.height = h;
  }
  const n = visibleRows();
  if (rows !== n) {
    rows = n;
    vx = Math.max(0, Math.min(W - cols, vx));
    vy = Math.max(0, Math.min(H - rows, vy));
  }
}
window.addEventListener('resize', () => {
  rows = visibleRows();
  clamp();
});
window.addEventListener('orientationchange', () => {
  requestAnimationFrame(() => {
    rows = visibleRows();
    clamp();
  });
});

/* Compact dock: only one Construir button; secondary controls stay inside Menu. */
