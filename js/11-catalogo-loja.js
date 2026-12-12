const buildGroups = {
  Extração: ['mine', 'forest'],
  Logística: [
    'dock',
    'road',
    'belt',
    'split',
    'merge',
    'tunnel',
    'storage',
    'warehouse',
    'steaminserter',
    'longsteaminserter',
    'inserter',
    'longinserter'
  ],
  Comércio: [],
  Energia: ['generator', 'pole', 'battery', ...Object.values(ELECTRIC_UPGRADES)],
  Produção: []
};
buildGroups.Megaprojetos = ['projectsite'];
buildGroups.Fluidos = [
  'reactor',
  'refinery',
  'oilrig',
  'pump',
  'well',
  'pipe',
  'underpipe',
  'tank',
  'electrolyzer',
  'hydrogenfurnace',
  'vent'
];
buildGroups.Produção = Object.keys(C).filter((k) => !isShip(k) && !Object.values(buildGroups).flat().includes(k));
const toolArt = {
  area: 'M4 10V4H10 M22 4H28V10 M28 22V28H22 M10 28H4V22',
  groupmove: 'M16 3V29 M3 16H29 M12 7L16 3L20 7 M25 12L29 16L25 20',
  groupcopy: 'M4 4H21V21H4Z M11 24V28H28V11H24',
  region: 'M4 4H28V28H4Z M16 8V24 M8 16H24',
  hand: 'M8 17V8Q11 4 13 8V15V5Q16 2 18 5V15V8Q21 5 23 8V17L27 14V22L21 29H13L5 19Z',
  inspect: 'M13 4A9 9 0 1 0 13 22A9 9 0 1 0 13 4 M20 20L29 29',
  move: 'M16 3V29 M3 16H29 M11 8L16 3L21 8 M11 24L16 29L21 24 M8 11L3 16L8 21 M24 11L29 16L24 21',
  remove: 'M5 7H27 M9 7L11 28H21L23 7 M12 7V3H20V7 M14 12V23 M18 12V23',
  build: 'M5 27L18 14 M13 5L20 3L29 12L24 17L16 9L10 12Z',
  belt: 'M3 8H29V24H3Z M8 12L13 16L8 20 M18 12L23 16L18 20',
  split: 'M3 16H16V5H29 M16 16V27H29 M24 1L29 5L24 9 M24 23L29 27L24 31',
  tunnel: 'M3 24V10H10V24 M22 24V10H29V24 M12 17H15 M18 17H20',
  storage: 'M4 10L16 3L28 10V28H4Z M9 15H23V28H9Z',
  warehouse: 'M2 10L16 2L30 10V29H2Z M6 14H14V29 M18 14H26V29',
  mine: 'M3 4H29V28H3Z M7 7V25 M11 7V25 M16 8H25V24H16Z',
  forest: 'M16 3L5 20H27Z M16 20V29',
  furnace: 'M5 4H27V28H5Z M16 9Q25 20 16 24Q7 20 16 9Z',
  assembler: 'M5 5H27V27H5Z M16 10A6 6 0 1 0 16 22A6 6 0 1 0 16 10 M16 5V10 M16 22V27 M5 16H10 M22 16H27',
  saw: 'M16 4L19 9L25 7L24 13L29 16L24 19L25 25L19 24L16 29L13 24L7 25L8 19L3 16L8 13L7 7L13 9Z',
  crusher: 'M4 5H28L22 16V27H10V16Z M9 9L16 16L23 9',
  blast: 'M10 3H22V9L27 19V28H5V19L10 9Z M12 23L16 15L20 23',
  steelworks: 'M4 9H28L24 26H8Z M10 4L14 8 M20 4L24 8'
};
const buildDescriptions = {
  mine: 'Extrai minérios',
  forest: 'Extrai madeira',
  belt: 'Transporta recursos',
  split: 'Divide os itens entre duas saídas',
  tunnel: 'Transporta itens por baixo do terreno',
  storage: 'Guarda itens para usar depois',
  furnace: 'Transforma minério em metal',
  assembler: 'Fabrica componentes',
  saw: 'Processa madeira',
  crusher: 'Tritura materiais',
  blast: 'Reduz minério',
  steelworks: 'Produz aço',
  rolling: 'Lamina metais',
  drawing: 'Produz fios',
  forming: 'Dá forma a peças de metal'
};
Object.assign(toolArt, {
  vent: 'M3 12H13V8H20V24H13V20H3 M23 10L29 5 M23 16H30 M23 22L29 27',
  generator: 'M4 9H28V27H4Z M9 9V4H15V9 M18 12L12 19H18L14 25',
  pole: 'M16 3V29 M5 8H27 M8 5V11 M24 5V11',
  battery: 'M5 8H27V27H5Z M9 5H13V8 M19 5H23V8 M9 17H15 M12 14V20 M19 17H24',
  solar: 'M4 5H28L30 23H2Z M12 5L10 23 M20 5L22 23 M3 14H29 M16 23V29',
  rolling: 'M3 6H29V26H3Z M10 8A5 5 0 1 0 10 18A5 5 0 1 0 10 8 M22 14A5 5 0 1 0 22 24A5 5 0 1 0 22 14 M3 19H29',
  drawing: 'M3 8H29V24H3Z M3 12L15 15H29 M3 20L15 17H29 M15 8V24',
  forming: 'M4 4H28V28H4Z M10 8H22V14H10Z M8 23L16 17L24 23 M16 14V17',
  pump: 'M4 17H10V9H22V17H28V25H4Z M16 12V22 M12 17H20',
  well: 'M5 8H27 M10 8V26H22V8 M16 3V22 M12 18L16 22L20 18',
  pipe: 'M4 8H20V24H28 M4 14H14V30H28',
  underpipe: 'M3 10H13V22H3Z M19 10H29V22H19Z M13 16H19',
  tank: 'M7 7Q16 1 25 7V25Q16 31 7 25Z M7 7Q16 13 25 7',
  electrolyzer: 'M4 5H28V27H4Z M10 9V22 M22 9V22 M7 13H13 M19 13H25 M10 10V16',
  hydrogenfurnace: 'M5 5H27V27H5Z M10 10V22 M18 10V22 M10 16H18 M21 18Q27 22 21 25'
});
Object.assign(toolArt, {
  merge: 'M3 5H13L19 16H29 M3 27H13L19 16 M24 11L29 16L24 21',
  inserter:
    'M4 28H17 M8 28V23H13V28 M10 23L15 11L24 14 M15 8A3 3 0 1 0 15 14A3 3 0 1 0 15 8 M24 14V20 M21 20V24 M27 20V24 M21 20H27',
  longinserter:
    'M2 28H12 M5 28V23H9V28 M7 23L12 6L26 9 M12 3A3 3 0 1 0 12 9A3 3 0 1 0 12 3 M26 9V16 M23 16V21 M29 16V21 M23 16H29 M12 28H29 M16 25L12 28L16 31 M25 25L29 28L25 31',
  shiplarge: 'M2 5H30V24H2Z M7 9H14V19H7Z M18 9H25V19H18Z M2 28H30 M9 24V28 M23 24V28',
  projectsite: 'M3 29H29 M7 29V4H10V29 M4 4H28 M10 4L18 10H28 M24 4V18L21 21 M14 29V23H28V29',
  pan: 'M16 3V29 M3 16H29 M12 7L16 3L20 7 M12 25L16 29L20 25 M7 12L3 16L7 20 M25 12L29 16L25 20'
});
function legacyToolIcon(k) {
  const base = ELECTRIC_BASE[k];
  return (
    '<svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="#d9c49b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' +
    (toolArt[k] || toolArt[base] || 'M4 4H28V28H4Z M8 11H24 M8 16H24 M8 21H24') +
    '"/>' +
    (ELECTRIC_POWER[k]
      ? '<path d="M24 2L19 10H24L21 17L30 7H25L28 2Z" fill="#72e4db" stroke="#203238" stroke-width="1"/>'
      : '') +
    '</svg>'
  );
}
const machineThumbs = new Map();
function drawDock(m, i) {
  g.fillStyle = '#344d55';
  g.fillRect(-19, -19, 78, 78);
  g.strokeStyle = '#839da6';
  g.strokeRect(-18, -18, 76, 76);
  g.fillStyle = '#687f88';
  g.fillRect(-12, -12, 64, 64);
  for (let y = -7; y < 45; y += 14)
    for (let x = -7; x < 45; x += 14) {
      g.fillStyle = '#a38b65';
      g.fillRect(x, y, 10, 9);
    }
  for (const road of [false, true])
    for (const p of dockPorts(i, m, road)) {
      const x = ((p.cell % W) - (i % W)) * 40,
        y = (Math.floor(p.cell / W) - Math.floor(i / W)) * 40;
      g.save();
      g.translate(x, y);
      g.rotate((p.d * Math.PI) / 2);
      g.fillStyle = road ? '#202e32' : '#ffe0a0';
      if (road) g.fillRect(10, -12, 9, 24);
      else {
        const a = m.dockMode === 'unload' ? 1 : -1;
        g.beginPath();
        g.moveTo(15 + a * 4, 0);
        g.lineTo(15 - a * 4, -4);
        g.lineTo(15 - a * 4, 4);
        g.fill();
      }
      g.restore();
    }
  g.fillStyle = m.electricOn ? '#64e58b' : '#e05b55';
  g.fillRect(48, 48, 5, 5);
}
function drawRoad(i) {
  g.fillStyle = '#817d70';
  g.fillRect(-19, -19, 38, 38);
  g.fillStyle = '#41484b';
  g.fillRect(-13, -13, 26, 26);
  const a = i < 0 ? [0, 2] : [0, 1, 2, 3].filter((d) => grid[near(i, d)]?.type === 'road');
  for (const d of a) {
    g.save();
    g.rotate((d * Math.PI) / 2);
    g.fillStyle = '#41484b';
    g.fillRect(0, -13, 20, 26);
    g.fillStyle = '#c5b98b';
    g.fillRect(10, -0.7, 7, 1.4);
    g.restore();
  }
}
function machineThumb(k) {
  if (machineThumbs.has(k)) return machineThumbs.get(k);
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 112;
  const previous = g;
  try {
    g = canvas.getContext('2d');
    g.translate(56, 56);
    const m = {
      type: k,
      dir: 0,
      flip: false,
      status: 'Em espera',
      role: 'in',
      stock: {},
      out: {},
      fluids: {},
      recipe: null
    };
    const base = ELECTRIC_BASE[k] || k;
    const wide = ['dock', 'split', 'merge', 'warehouse', 'shiplarge'].includes(k);
    g.scale(wide ? 1.25 : 2.5, wide ? 1.25 : 2.5);
    if (k === 'dock') {
      g.translate(-20, -20);
      drawDock(m, 0);
    } else if (k === 'road') drawRoad(-1);
    else if (['split', 'merge'].includes(k)) {
      g.translate(0, -20);
      drawLogisticsArt(m, -1);
    } else if (['belt', 'tunnel'].includes(k)) drawLogisticsArt(m, -1);
    else if (base === 'mine') drawMinerProcedural(m);
    else if (base === 'furnace') drawFurnaceProcedural(m);
    else if (base === 'assembler') drawAssemblerProcedural(m);
    else if (base === 'crusher') drawCrusherProcedural(m);
    else if (base === 'rolling') drawRollingProcedural(m);
    else if (base === 'drawing') drawDrawingProcedural(m);
    else if (base === 'forming') drawFormingProcedural(m);
    else if (base === 'saw') drawSawProcedural(m);
    else if (
      ['battery', 'generator', 'pole', 'solar', 'forest', 'blast', 'steelworks', 'storage', 'ship'].includes(base)
    )
      drawRemainingIndustrial(m);
    else if (['inserter', 'longinserter', 'steaminserter', 'longsteaminserter'].includes(k)) drawInserter(m);
    else if (['reactor', 'vent', 'tank', 'pump', 'well', 'electrolyzer', 'hydrogenfurnace'].includes(k))
      drawFluidEquipment(m);
    else if (k === 'warehouse') {
      g.translate(-20, -20);
      g.fillStyle = '#344d55';
      g.fillRect(-18, -18, 76, 76);
      g.strokeStyle = '#83b9c9';
      g.strokeRect(-18, -18, 76, 76);
      g.fillStyle = '#182b32';
      g.fillRect(-12, -10, 64, 42);
      for (let y = -6; y < 30; y += 12)
        for (let x = -8; x < 48; x += 14) {
          g.fillStyle = '#9b815c';
          g.fillRect(x, y, 11, 9);
          g.fillStyle = '#c5b18c';
          g.fillRect(x, y, 11, 2);
        }
    } else if (k === 'shiplarge') {
      g.scale(0.72, 0.72);
      g.translate(-40, -20);
      g.fillStyle = '#253b35';
      g.fillRect(-19, -19, 118, 78);
      g.fillStyle = '#769b75';
      g.fillRect(-12, -12, 104, 64);
      for (let x = 0; x < 85; x += 28) {
        g.fillStyle = '#29383c';
        g.fillRect(x, -7, 20, 54);
        g.fillStyle = '#8c9c9e';
        g.fillRect(x + 2, -4, 16, 25);
        g.fillStyle = '#c1a16d';
        g.fillRect(x + 3, 24, 14, 17);
      }
      g.fillStyle = '#345b4c';
      g.fillRect(25, 7, 30, 25);
      g.fillStyle = '#e5d5a2';
      g.font = 'bold 22px sans-serif';
      g.textAlign = 'center';
      g.fillText('$', 40, 27);
    } else if (k === 'pipe' || k === 'underpipe') {
      g.fillStyle = '#263b46';
      g.fillRect(-19, -6, 38, 12);
      g.fillStyle = '#718895';
      g.fillRect(-19, -3, 38, 6);
      g.beginPath();
      g.arc(0, 0, 7, 0, Math.PI * 2);
      g.fill();
      if (k === 'underpipe') {
        g.fillStyle = '#263b46';
        g.fillRect(0, -12, 18, 24);
        g.strokeStyle = '#9ac9db';
        g.strokeRect(0, -12, 18, 24);
      }
    } else machine(m);
    const url = canvas.toDataURL();
    machineThumbs.set(k, url);
    return url;
  } catch (e) {
    console.warn('Miniatura', k, e);
    return null;
  } finally {
    g = previous;
  }
}
function toolIcon(k) {
  if (!C[k]) return legacyToolIcon(k);
  const url = machineThumbs.get(k);
  if (url) return '<img class="machineThumb" alt="" src="' + url + '">';
  queueMicrotask(() => {
    const src = machineThumb(k);
    if (src)
      for (const node of document.querySelectorAll('[data-machine-thumb="' + k + '"]')) {
        const im = document.createElement('img');
        im.className = 'machineThumb';
        im.alt = '';
        im.src = src;
        node.replaceWith(im);
      }
  });
  return '<span data-machine-thumb="' + k + '">' + legacyToolIcon(k) + '</span>';
}
let catalogCategory = 'Extração';
const catalogNormalize = (s) =>
  String(s || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
let buildMode = 'structures';
function filterCatalog() {
  const q = catalogNormalize($('catalogSearch').value);
  let count = 0;
  const structures = buildMode === 'structures';
  $('catalogGrid').hidden = !structures;
  $('catalogTabs').hidden = !structures;
  $('craft').hidden = structures;
  for (const b of $('catalogGrid').children) {
    const k = b.dataset.k;
    b.hidden =
      !structures || (q ? !catalogNormalize(b.title + ' ' + k).includes(q) : !buildGroups[catalogCategory].includes(k));
    if (!b.hidden) count++;
  }
  for (const b of $('craft').children) {
    const k = b.dataset.k;
    b.hidden = structures || !catalogNormalize(label(k) + ' ' + k).includes(q);
    if (!b.hidden) count++;
  }
  for (const b of $('catalogTabs').children) b.classList.toggle('active', !q && b.textContent === catalogCategory);
  $('catalogEmpty').textContent = 'Nenhum item encontrado.';
  $('catalogEmpty').hidden = count !== 0;
}
function setBuildMode(mode) {
  buildMode = mode;
  for (const b of $('buildMode').children) b.classList.toggle('active', b.dataset.mode === mode);
  $('catalogSearch').placeholder = mode === 'structures' ? 'Buscar construção...' : 'Buscar item...';
  $('catalogSearch').value = '';
  $('craftFeedback').textContent = '';
  filterCatalog();
}
$('buildMode').onclick = (e) => {
  const b = e.target.closest('[data-mode]');
  if (b) setBuildMode(b.dataset.mode);
};
function showCategory(name) {
  catalogCategory = name;
  $('catalogSearch').value = '';
  filterCatalog();
}
$('catalogSearch').addEventListener('input', filterCatalog);
for (const name of Object.keys(buildGroups)) {
  let b = document.createElement('button');
  b.textContent = name;
  b.onclick = () => showCategory(name);
  $('catalogTabs').append(b);
}
for (let [k, n] of Object.entries(T)) {
  if (['inspect', 'move', 'remove'].includes(k)) continue;
  let b = document.createElement('button');
  b.dataset.k = k;
  b.title = ELECTRIC_BASE[k] ? n + ' · ⚡ Velocidade de produção: +33%' : n;
  b.setAttribute('aria-label', n);
  b.innerHTML = toolIcon(k) + '<small>' + (C[k] ? n : n) + '</small>';
  b.onclick = () => {
    choose(k);
    if (C[k]) $('catalog').close();
  };
  (C[k] ? $('catalogGrid') : $('tools')).append(b);
}
$('catalogClose').onclick = () => $('catalog').close();
const craftCards = new Map();
for (const k of [
  ...new Set([
    ...Object.keys(R).filter((k) => I[k] && Array.isArray(R[k]) && Object.keys(R[k][0]).every((a) => I[a])),
    ...Object.keys(C).filter((k) => !isShip(k) && Object.keys(C[k]).every((a) => I[a]))
  ])
]) {
  const card = document.createElement('button');
  card.type = 'button';
  card.dataset.k = k;
  const icon = document.createElement('span');
  if (C[k]) icon.innerHTML = toolIcon(k);
  else {
    const cv = document.createElement('canvas');
    cv.width = cv.height = 64;
    dot(k, 32, 32, 20, cv.getContext('2d'));
    const im = document.createElement('img');
    im.src = cv.toDataURL();
    im.alt = '';
    icon.append(im);
  }
  const body = document.createElement('span'),
    name = document.createElement('b'),
    cost = document.createElement('small'),
    stock = document.createElement('small');
  name.textContent = label(k) + (C[k] ? '' : ' ×' + R[k][1]);
  body.append(name, cost, stock);
  card.append(icon, body);
  $('craft').append(card);
  craftCards.set(k, { card, cost, stock });
  card.onclick = () => {
    const req = C[k] || R[k][0];
    if (!Object.entries(req).every(([a, n]) => (inv[a] || 0) >= n)) {
      $('craftFeedback').textContent = 'Materiais insuficientes';
      return;
    }
    if (C[k]) {
      const p = plan(k, 1, true);
      if (sum(p.missing)) return;
      inv = p.v;
      kit[k] = (kit[k] || 0) + 1;
    } else {
      for (const [a, n] of Object.entries(req)) inv[a] -= n;
      inv[k] = (inv[k] || 0) + R[k][1];
      if (waste[k]) inv.slag = (inv.slag || 0) + waste[k];
    }
    $('craftFeedback').textContent = 'Fabricado: ' + label(k);
    autosave();
    refresh();
  };
}
function refreshCraft() {
  for (const [k, { card, cost, stock }] of craftCards) {
    const req = C[k] || R[k][0];
    const ready = Object.entries(req).every(([a, n]) => (inv[a] || 0) >= n);
    card.dataset.ready = ready ? 'yes' : 'no';
    setText(
      cost,
      Object.entries(req)
        .map(([a, n]) => label(a) + ' ' + (inv[a] || 0) + '/' + n)
        .join(' · ')
    );
    setText(stock, 'Estoque: ' + ((C[k] ? kit[k] : inv[k]) || 0));
  }
}
for (let k of [...Object.keys(I), ...Object.keys(C).filter((k) => !isShip(k))])
  $('product').add(new Option(label(k), k));
// Stable UI nodes: simulation ticks never replace interactive controls.
const regionNodes = [],
  inventoryNodes = new Map(),
  toolNodes = new Map();
let lastBuildInputs = null;
function setText(el, value) {
  value = String(value);
  if (el.textContent !== value) el.textContent = value;
}
function setActive(el, active) {
  if (el.classList.contains('active') !== active) el.classList.toggle('active', active);
}
function refresh() {
  while (regionNodes.length > regions.length) {
    regionNodes.pop().button.remove();
  }
  regions.forEach((r, j) => {
    let node = regionNodes[j];
    if (!node) {
      let button = document.createElement('button'),
        name = document.createTextNode(''),
        status = document.createElement('small');
      button.dataset.region = j;
      button.append(name, status);
      $('regions').append(button);
      node = regionNodes[j] = { button, name, status };
    }
    let name = `${j + 1} · ${r.k === 'all' ? 'Inicial' : label(r.k)}`;
    if (node.name.data !== name) node.name.data = name;
    setText(node.status, r.owned ? 'Liberada' : '$' + regionPrice(r));
  });
  for (let k of Object.keys(I)) {
    let node = inventoryNodes.get(k);
    if (!node) {
      let item = document.createElement('div'),
        name = document.createElement('span'),
        value = document.createElement('b');
      item.className = 'item';
      name.textContent = label(k);
      const cv = document.createElement('canvas');
      cv.width = cv.height = 64;
      dot(k, 32, 32, 20, cv.getContext('2d'));
      const icon = document.createElement('img');
      icon.src = cv.toDataURL();
      icon.alt = '';
      item.append(icon, name, value);
      $('inv').append(item);
      node = { item, value };
      inventoryNodes.set(k, node);
    }
    let visible =
      (inv[k] > 0 || ['wood', 'stone', 'coal', 'iron', 'copper', 'plate'].includes(k)) &&
      catalogNormalize(label(k)).includes(catalogNormalize($('inventorySearch').value));
    let display = visible ? '' : 'none';
    if (node.item.style.display !== display) node.item.style.display = display;
    setText(node.value, inv[k]);
  }
  setText($('money'), '$' + cash);
  let buildInputs = JSON.stringify([inv, kit]),
    buildChanged = buildInputs !== lastBuildInputs;
  for (let b of [...$('tools').children, ...$('catalogGrid').children]) {
    let k = b.dataset.k;
    if (!k) {
      setActive(b, !!C[tool]);
      continue;
    }
    let node = toolNodes.get(k);
    if (!node) {
      let status = C[k] ? document.createElement('small') : null;
      if (status) b.append(status);
      node = { status };
      toolNodes.set(k, node);
    }
    setActive(b, tool === k);
    if (node.status && (buildChanged || !b.dataset.ready)) {
      let missing = shortage(k, k === 'tunnel' ? 2 : 1);
      b.dataset.ready = missing ? 'no' : 'yes';
      setText(node.status, kit[k] ? '×' + kit[k] : missing ? '—' : '✓');
    }
  }
  if ($('catalog').open && buildChanged) refreshCraft();
  if ($('inventoryDialog').open && buildChanged) refreshInventory();
  lastBuildInputs = buildInputs;
  setActive($('pan'), tool === 'pan');
  setText($('rot'), 'Saída ' + A[dir]);
  setActive($('flip'), flip);
  $('rot').hidden = !C[tool] && tool !== 'move';
  $('rot').disabled = tool === 'move' && moving < 0;
  $('flip').hidden =
    tool !== 'split' &&
    tool !== 'merge' &&
    !(['crusher', 'rolling', 'drawing', 'forming', 'saw'].includes(tool) && powered({ type: tool }));
  $('groupCopyAction').hidden = !group.length;
  $('groupRotateAction').hidden = !group.length;
  $('cancel').hidden = !C[tool] && !['move', 'area', 'groupmove', 'groupcopy'].includes(tool);
  let k = $('product').value;
  if ($('legacyDialog').open && !document.querySelector('[data-panel="shop"]').hidden) refreshShop();
  setText(
    $('prices'),
    `Compra ${buyprice(k)} · Venda ${price(k)} · Estoque ${C[k] ? kit[k] : inv[k]}${I[k] ? ' · ' + marketStatus(k) : ''}`
  );
}
$('shopOpen').onclick = () => openLegacy('shop');
function buyTotal(k, n) {
  return market.purchase(k, n, baseBuyprice(k));
}
function affordable(k) {
  let lo = 0,
    hi = Math.min(Number.MAX_SAFE_INTEGER, Math.floor(cash / buyprice(k)));
  while (lo < hi) {
    const mid = lo + Math.ceil((hi - lo) / 2);
    if (buyTotal(k, mid) <= cash) lo = mid;
    else hi = mid - 1;
  }
  return lo;
}
function trade(b, n) {
  let k = $('product').value;
  if (isShip(k)) return;
  let o = C[k] ? kit : inv;
  n = Math.min(n, b ? affordable(k) : o[k]);
  if (b) {
    if (n > 0) {
      cash -= buyTotal(k, n);
      o[k] += n;
      market.recordPurchase(k, n);
      autosave();
    }
  } else {
    if (n > 0) {
      o[k] -= n;
      market.enqueue(k, n, 'manual');
      guideDone(2);
    }
  }
  refresh();
}
$('product').onchange = refresh;
$('b1').onclick = () => trade(true, 1);
$('b10').onclick = () => trade(true, 10);
$('s1').onclick = () => trade(false, 1);
$('sa').onclick = () => trade(false, Infinity);
const qty = (el) => Math.max(1, Math.min(Number.MAX_SAFE_INTEGER, Math.floor(Number(el.value) || 1)));
$('bc').onclick = () => trade(true, qty($('tradeQty')));
$('sc').onclick = () => {
  trade(false, qty($('tradeQty')));
  if (typeof shopMode !== 'undefined' && shopMode === 'sell' && !(inv[$('product').value] > 0)) {
    shopTradeView(false);
    renderShop();
  }
};
