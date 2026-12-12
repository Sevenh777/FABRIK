function extractionIds(i, type, d = 0, f = false, terrain = land, pools = deposits) {
  return [
    ...new Set(
      footprint(i, type, d, f)
        .map((j) => terrain[j])
        .filter(
          (id) =>
            Number.isInteger(id) &&
            pools[id] &&
            (type === 'oilrig'
              ? pools[id].k === 'oil'
              : pools[id].k !== 'oil' && ['forest', 'electricforest'].includes(type) === (pools[id].k === 'wood'))
        )
    )
  ];
}
function extractionId(i, m, terrain = land, pools = deposits) {
  const ids = extractionIds(i, m.type, m.dir, m.flip, terrain, pools);
  return ids.includes(m.depositId) ? m.depositId : ids[0];
}
function extractionDeposit(i, m) {
  return deposits[extractionId(i, m)];
}
function availableDeposits(i, type, d, f, ignored = new Set(), reserved = new Set()) {
  return extractionIds(i, type, d, f).filter((id) => deposits[id].n > 0);
}
function footprint(i, type, d, f) {
  if (i < 0) return [-1];
  if (type === 'refinery')
    return Array.from({ length: 16 }, (_, j) => idx((i % W) + (j % 4), Math.floor(i / W) + Math.floor(j / 4)));
  if (type === 'projectsite')
    return Array.from({ length: 144 }, (_, j) => idx((i % W) + (j % 12), Math.floor(i / W) + Math.floor(j / 12)));
  return ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest', 'dock', 'warehouse'].includes(type)
    ? [i, near(i, 0), near(i, 1), near(near(i, 0), 1)]
    : ['split', 'merge'].includes(type)
      ? [i, side(i, d, f)]
      : type === 'shiplarge'
        ? [i, near(i, 0), near(near(i, 0), 0), near(i, 1), near(near(i, 0), 1), near(near(near(i, 0), 0), 1)]
        : [i];
}
function minePort(i, d) {
  return minePorts(i, d)[0];
}
function activeMinePorts(i, m) {
  return ['mine', 'forest'].includes(m.type) ? minePorts(i, m.dir).slice(0, 1) : minePorts(i, m.dir);
}
function minePorts(i, d) {
  const right = near(i, 0),
    bottom = near(i, 1),
    corner = near(right, 1);
  return (d === 0 ? [right, corner] : d === 1 ? [bottom, corner] : d === 2 ? [i, bottom] : [i, right])
    .map((j) => near(j, d))
    .filter((j) => j >= 0);
}
function valid(type, i, d, f = false, ignore = -1) {
  if (type === 'shiplarge') return 'Expedição regional é fixa: uma por região';
  if (type === 'projectsite' && grid.some((m, j) => m?.type === 'projectsite' && j !== ignore))
    return 'Já existe um canteiro';
  let free = (j) =>
    !companyCells.has(j) &&
    unlocked(j) &&
    (type === 'pump'
      ? [1, 2].includes(waterAt(j))
      : type === 'well'
        ? waterAt(j) === 3
        : !waterAt(j) || waterAt(j) === 3) &&
    (!grid[j] || anchor(j) === ignore);
  if (!free(i)) return 'Terreno ocupado';
  if (footprint(i, type, d, f).some((j) => j < 0 || !free(j))) return 'Área necessária indisponível';
  if (['oilrig', 'mine', 'forest', 'electricmine', 'electricforest'].includes(type)) {
    if (!availableDeposits(i, type, d, f, new Set([ignore])).length) return 'Não há jazida com recursos nesta área';
  }
  return '';
}
// Ajusta estruturas de duas células ao corredor disponível sem alterar rotações manuais válidas.
function smartJunctionPlacement(type, i, d, f) {
  if (!['split', 'merge'].includes(type)) return { dir: d, flip: f };
  if (!valid(type, i, d, f)) return { dir: d, flip: f };
  const choices = [];
  for (let nd = 0; nd < 4; nd++)
    for (const nf of [f, !f]) {
      if (valid(type, i, nd, nf)) continue;
      const cells = footprint(i, type, nd, nf);
      let score = 0;
      for (const cellIndex of cells) {
        const behind = near(cellIndex, (nd + 2) % 4),
          ahead = near(cellIndex, nd);
        const b = grid[behind],
          a = grid[ahead];
        if (b?.type === 'belt' && b.dir === nd) score += 4;
        if (a?.type === 'belt' && a.dir === nd) score += 3;
      }
      if (nd === d) score += 1;
      if (nf === f) score += 0.5;
      choices.push({ dir: nd, flip: nf, score });
    }
  choices.sort((a, b) => b.score - a.score);
  return choices[0] || { dir: d, flip: f };
}
function detach(i, m) {
  if (isShip(m.type)) market.detachMachine(i);
  touchGrid();
  grid[i] = null;
  for (let j of footprint(i, m.type, m.dir, m.flip).slice(1)) grid[j] = null;
}
function install(i, m) {
  touchGrid();
  if (extract(m)) {
    const ids = availableDeposits(i, m.type, m.dir, m.flip, new Set([i]));
    if (!ids.includes(m.depositId)) m.depositId = ids[0];
  }
  grid[i] = m;
  if (['mine', 'electricmine'].includes(m.type)) earn('mine');
  if (['furnace', 'electricfurnace'].includes(m.type)) earn('furnace');
  for (let j of footprint(i, m.type, m.dir, m.flip).slice(1)) grid[j] = { type: 'part', owner: i };
}
function orient(i, d, f) {
  let m = grid[i];
  if (!m || isShip(m.type) || ['tunnel', 'underpipe', 'shop'].includes(m.type)) return;
  let err = valid(m.type, i, d, f, i);
  if (err) {
    msg(err, true);
    return;
  }
  detach(i, m);
  m.dir = d;
  m.flip = f;
  install(i, m);
  inspect();
  draw();
}
let collectCounts = {},
  collectTimer;
function collectFeedback(k, n) {
  if (!(n > 0)) return;
  collectCounts[k] = (collectCounts[k] || 0) + n;
  const root = $('collectFeedback');
  root.replaceChildren();
  for (const [key, count] of Object.entries(collectCounts)) {
    const row = document.createElement('span'),
      icon = document.createElement('canvas');
    icon.width = icon.height = 32;
    dot(key, 16, 16, 12, icon.getContext('2d'));
    row.append(icon, document.createTextNode('+' + count + ' ' + label(key)));
    root.append(row);
  }
  root.hidden = false;
  clearTimeout(collectTimer);
  collectTimer = setTimeout(() => {
    root.hidden = true;
    collectCounts = {};
  }, 2500);
}
function take(o) {
  for (let k in o) {
    inv[k] = (inv[k] || 0) + o[k];
    o[k] = 0;
  }
}
function remove(i) {
  let m = grid[i];
  if (!m || m.type === 'shop') return;
  if (isShip(m.type)) return msg('Expedição regional permanente', true);
  if (m.type === 'projectsite') return msg('Megaprojeto permanente: não pode ser removido', true);
  for (let j of [i, ...(['tunnel', 'underpipe'].includes(m.type) && grid[m.link]?.type === m.type ? [m.link] : [])]) {
    let a = grid[j];
    if (a.item) inv[a.item]++;
    for (let k of ['buf', 'out', 'stock']) take(a[k] || {});
    kit[a.type]++;
    detach(j, a);
  }
}
const regionName = (r) =>
  ({
    wood: 'Região Florestal',
    stone: 'Região Rochosa',
    coal: 'Região Carbonífera',
    iron: 'Região Ferrífera',
    copper: 'Região Cuprífera',
    limestone: 'Região Calcária',
    oil: 'Região Petrolífera',
    all: 'Região Mista'
  })[r?.k] || 'Região';
async function action(raw) {
  if (raw < 0) return;
  if (dockPick >= 0) {
    const origin = dockPick,
      dest = anchor(raw),
      m = grid[origin],
      d = grid[dest];
    if (m?.type !== 'dock') {
      dockPick = -1;
      return;
    }
    if (dest === origin || d?.type !== 'dock' || d.dockMode !== 'unload') {
      msg('Selecione uma doca de descarga', true);
      return;
    }
    const draft = dockDraft.get(m) || { partial: false };
    draft.dest = dest;
    dockDraft.set(m, draft);
    dockPick = -1;
    sel = origin;
    inspect();
    draw();
    return;
  }
  if (!unlocked(raw)) {
    const company = companyCells.get(raw);
    if (company && ['hand', 'inspect'].includes(tool)) {
      showCompany(company);
      return;
    }
    let r = region(raw),
      j = regions.indexOf(r);
    if (!r || r.owned) return msg('Região já liberada');
    let adjacent = regions.some(
      (q, k) => q.owned && Math.abs((k % 4) - (j % 4)) + Math.abs(Math.floor(k / 4) - Math.floor(j / 4)) === 1
    );
    if (!adjacent || cash < regionPrice(r))
      return msg(!adjacent ? 'Compre primeiro uma região vizinha' : 'Faltam $' + (regionPrice(r) - cash), true);
    if (await fabConfirm(regionName(r) + '\nPreço: $' + regionPrice(r) + '\nComprar esta região?')) {
      if (r.owned || cash < regionPrice(r)) return;
      cash -= regionPrice(r);
      r.owned = true;
      refresh();
      draw();
      autosave();
    }
    return;
  }
  if (companyCells.has(raw)) {
    if (['hand', 'inspect'].includes(tool)) showCompany(companyCells.get(raw));
    else msg('Empresa independente: terreno reservado', true);
    return;
  }
  if (tool === 'groupmove' || tool === 'groupcopy') {
    if (preview !== raw) {
      preview = raw;
      draw();
      msg('Toque novamente para confirmar a posição');
      return;
    }
    if (tool === 'groupcopy') copyGroup(raw);
    else moveGroup(raw);
    return;
  }
  let i = anchor(raw),
    m = grid[i],
    p = dep(i);
  sel = i;
  if (m?.type === 'projectsite' && project.state === 'completed' && ['hand', 'inspect'].includes(tool)) {
    sel = -1;
    inspect();
    renderProject();
    $('projectDialog').showModal();
    draw();
    return;
  }
  if (m?.type === 'shop') {
    openLegacy('shop');
  } else if (tool === 'hand') {
    if (m?.type === 'belt' && m.item) {
      const k = m.item;
      m.item = null;
      inv[k] = (inv[k] || 0) + 1;
      beltVisualMoves.delete(i);
      collectFeedback(k, 1);
      autosave();
    } else if (m?.out && sum(m.out)) {
      for (const [k, n] of Object.entries(m.out)) collectFeedback(k, n);
      take(m.out);
    } else if (!m && p?.n && p.k !== 'oil') {
      p.n--;
      inv[p.k]++;
      collectFeedback(p.k, 1);
      earn('collect');
      if (p.k === 'wood') guideDone(0);
    }
  } else if (tool === 'move') {
    if (moving < 0) {
      if (m && !isShip(m.type) && !['tunnel', 'underpipe', 'projectsite'].includes(m.type)) {
        moving = i;
        dir = m.dir;
      }
    } else {
      let a = grid[moving],
        err = valid(a.type, raw, dir, a.flip, moving);
      if (err) msg(err, true);
      else {
        detach(moving, a);
        a.dir = dir;
        install(raw, a);
        sel = raw;
        moving = -1;
      }
    }
  } else if (tool === 'remove') requestRemove(i);
  else if (tool === 'underpipe') {
    if (m || valid('underpipe', i, dir)) msg('Terreno indisponível', true);
    else if (pending < 0) {
      pending = i;
      msg('Escolha a outra ponta da tubulação, a 2–6 células');
    } else {
      const dx = (i % W) - (pending % W),
        dy = Math.floor(i / W) - Math.floor(pending / W),
        dist = Math.abs(dx) + Math.abs(dy),
        td = dx > 0 ? 0 : dy > 0 ? 1 : dx < 0 ? 2 : 3;
      if (dist < 2 || dist > 6 || (dx && dy) || valid('underpipe', pending, td))
        msg('Pontas devem estar alinhadas a 2–6 células', true);
      else if (
        Array.from({ length: dist + 1 }, (_, j) => pending + D[td][0] * j + D[td][1] * W * j).some(
          (j) => !unlocked(j) || [1, 2].includes(waterAt(j))
        )
      )
        msg('Trajeto subterrâneo indisponível', true);
      else if (acquire('underpipe', 2)) {
        const a = make('underpipe', td),
          b = make('underpipe', (td + 2) % 4);
        a.link = i;
        b.link = pending;
        install(pending, a);
        install(i, b);
        pending = -1;
        autosave();
      }
    }
  } else if (tool === 'tunnel') {
    if (m) msg('Terreno ocupado', true);
    else if (pending < 0) {
      if (shortage('tunnel', 2)) msg(shortage('tunnel', 2), true);
      else {
        pending = i;
        msg('Escolha saída alinhada a 2–6 células, em qualquer direção');
      }
    } else {
      let dx = (i % W) - (pending % W),
        dy = Math.floor(i / W) - Math.floor(pending / W),
        dist = Math.abs(dx) + Math.abs(dy),
        td = dx > 0 ? 0 : dy > 0 ? 1 : dx < 0 ? 2 : 3;
      if (dist < 2 || dist > 6 || (dx !== 0 && dy !== 0) || grid[pending])
        msg('Posicione a saída em linha reta, a 2–6 células da entrada', true);
      else if (acquire('tunnel', 2)) {
        dir = td;
        let a = make('tunnel', td),
          b = make('tunnel', td);
        a.role = 'in';
        b.role = 'out';
        a.link = i;
        b.link = pending;
        grid[pending] = a;
        grid[i] = b;
        touchGrid();
        pending = -1;
      }
    }
  } else if (C[tool]) {
    if (m) {
      if (m.type === tool) orient(i, dir, flip);
      else msg('Terreno ocupado', true);
    } else {
      const placement = smartJunctionPlacement(tool, i, dir, flip);
      let err = valid(tool, i, placement.dir, placement.flip);
      if (err) msg(err, true);
      else if (acquire(tool)) {
        install(i, make(tool, placement.dir, placement.flip));
        if (['split', 'merge'].includes(tool)) {
          dir = placement.dir;
          flip = placement.flip;
        }
        if (tool === 'mine') guideDone(1);
      }
    }
  }
  refresh();
  inspect();
  draw();
}
function clamp() {
  vx = Math.max(0, Math.min(W - cols, vx));
  vy = Math.max(0, Math.min(H - rows, vy));
  draw();
}
$('plus').onclick = () => {
  cols = Math.max(12, cols - 6);
  rows = visibleRows();
  clamp();
};
$('minus').onclick = () => {
  cols = Math.min(132, cols + 6);
  rows = visibleRows();
  clamp();
};
$('pan').onclick = () => choose(tool === 'pan' ? 'hand' : 'pan');
$('pause').onclick = () => {
  paused = !paused;
  $('pause').textContent = paused ? 'Continuar' : 'Pausar';
};
$('rot').onclick = () => {
  if (tool === 'move') {
    if (moving < 0 || !grid[moving]) return;
    const m = grid[moving];
    orient(moving, (m.dir + 1) % 4, m.flip);
    dir = m.dir;
    refresh();
    draw();
    autosave();
    return;
  }
  dir = (dir + 1) % 4;
  if (tool !== 'tunnel') pending = -1;
  refresh();
  draw();
};
$('flip').onclick = () => {
  flip = !flip;
  refresh();
  draw();
};
$('cancel').onclick = () => {
  clearHold();
  moving = pending = sel = preview = boxStart = boxEnd = -1;
  drag = null;
  group = [];
  tool = 'inspect';
  $('msg').textContent = 'Seleção cancelada';
  refresh();
  dockSync();
  inspect();
  draw();
};
$('recover').onclick = () => {
  drag = null;
  moving = pending = -1;
  choose('inspect');
  msg('Controles reiniciados; partida preservada.');
};
// Pointer capture no canvas; pointermove/pointerup em window; cancelamento tratado em cancelDrag.
const fingers = new Map();
let pinch = null,
  holdTimer = null;
function clearHold() {
  clearTimeout(holdTimer);
  holdTimer = null;
}
function point(e) {
  return { x: e.clientX, y: e.clientY };
}
function pinchData() {
  let [a, b] = [...fingers.values()];
  return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.max(1, Math.hypot(a.x - b.x, a.y - b.y)) };
}
function zoomAt(c, x, y, wx, wy) {
  const oldCols = cols;
  let r = cv.getBoundingClientRect();
  cols = Math.max(6, Math.min(132, Math.round(c / 3) * 3));
  if (cols !== oldCols) tutorialZoom = true;
  rows = visibleRows();
  vx = Math.round(wx - ((x - r.left) / r.width) * cols);
  vy = Math.round(wy - ((y - r.top) / r.height) * rows);
  clamp();
}
function startPinch() {
  clearHold();
  drag = null;
  boxStart = boxEnd = -1;
  let p = pinchData(),
    r = cv.getBoundingClientRect();
  pinch = { ...p, cols, wx: vx + ((p.x - r.left) / r.width) * cols, wy: vy + ((p.y - r.top) / r.height) * rows };
  draw();
}
let panFractionX = 0,
  panFractionY = 0;
let pendingBelt = null,
  pendingRemoval = -1;
function showDecision() {
  let el = $('fabrikDecision');
  if (!el) return;
  el.hidden = !pendingBelt && pendingRemoval < 0;
  if (!el.hidden)
    $('fabrikDecisionText').textContent = pendingBelt
      ? 'Construir ' + pendingBelt.length + ' posições de ' + (tool === 'road' ? 'estrada' : 'esteira') + '?'
      : 'Remover ' + (N[grid[pendingRemoval]?.type] || 'estrutura') + '?';
}
function clearDecision() {
  pendingBelt = null;
  pendingRemoval = -1;
  showDecision();
  draw();
}
function requestRemove(i) {
  if (!grid[i] || grid[i].type === 'shop' || isShip(grid[i].type)) return;
  pendingBelt = null;
  pendingRemoval = i;
  showDecision();
  draw();
}
function previewBelt(path) {
  pendingRemoval = -1;
  pendingBelt = [...path];
  showDecision();
  draw();
}
function commitDecision() {
  if (pendingRemoval >= 0) {
    let i = pendingRemoval;
    clearDecision();
    remove(i);
    sel = -1;
    refresh();
    inspect();
    dockSync();
    draw();
    autosave();
    return;
  }
  if (!pendingBelt) return;
  const kind = tool === 'road' ? 'road' : 'belt';
  let path = [...pendingBelt],
    needed = 0;
  for (let j = 0; j < path.length; j++) {
    let i = path[j],
      d = beltPathDirection(path, j);
    if (grid[i]?.type === kind && (kind === 'road' || grid[i].dir === d)) continue;
    if (grid[i] || valid(kind, i, d, false)) {
      if (kind === 'road') {
        msg('Traçado bloqueado', true);
        return;
      }
      continue;
    }
    needed++;
  }
  const missing = needed > 0 ? plan(kind, needed).missing : {};
  if (sum(missing)) {
    msg('Materiais insuficientes: ' + missingText(missing), true);
    return;
  }
  clearDecision();
  buildBeltPath(path);
  refresh();
  dockSync();
  draw();
  autosave();
}
cv.addEventListener('pointerdown', (e) => {
  if (pendingBelt || pendingRemoval >= 0) return;
  if (e.button !== 0 && e.button !== 1) return;
  e.preventDefault();
  cv.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId, point(e));
  if (fingers.size >= 2) {
    startPinch();
    return;
  }
  if (pinch) return;
  let start = cell(e),
    i = anchor(start),
    m = grid[i];
  drag = {
    id: e.pointerId,
    x: e.clientX,
    y: e.clientY,
    vx,
    vy,
    start,
    end: start,
    mode: e.button === 1 ? 'pan' : 'pending',
    path: [start],
    source: i
  };
  holdTimer = setTimeout(() => {
    if (!drag || drag.id !== e.pointerId || drag.mode !== 'pending') return;
    if (['road', 'belt'].includes(tool)) {
      drag.mode = 'belt';
      draw();
    } else if (m && C[m.type] && !['groupmove', 'groupcopy'].includes(tool)) {
      tool = 'area';
      group = [];
      sel = -1;
      preview = -1;
      drag.mode = 'area';
      boxStart = boxEnd = start;
      inspect();
      refresh();
      dockSync();
    } else return;
    draw();
  }, 300);
});
window.addEventListener('pointermove', (e) => {
  if (!fingers.has(e.pointerId)) return;
  fingers.set(e.pointerId, point(e));
  if (pinch) {
    if (fingers.size >= 2) {
      let p = pinchData();
      zoomAt((pinch.cols * pinch.d) / p.d, p.x, p.y, pinch.wx, pinch.wy);
    }
    return;
  }
  if (!drag || drag.id !== e.pointerId) return;
  let a = drag,
    dx = e.clientX - a.x,
    dy = e.clientY - a.y;
  if (a.mode === 'pending' && Math.hypot(dx, dy) > 12) {
    clearHold();
    a.mode = tool === 'road' ? 'belt' : 'pan';
  }
  if (a.mode === 'pan') {
    let r = cv.getBoundingClientRect();
    const targetX = Math.max(0, Math.min(W - cols, a.vx - (dx / r.width) * cols)),
      targetY = Math.max(0, Math.min(H - rows, a.vy - (dy / r.height) * rows));
    vx = Math.floor(targetX);
    vy = Math.floor(targetY);
    panFractionX = targetX - vx;
    panFractionY = targetY - vy;
    if (Math.abs(targetX - a.vx) + Math.abs(targetY - a.vy) > 0.25) tutorialPan = true;
    draw();
  } else if (a.mode === 'area') {
    boxEnd = cell(e);
    draw();
  } else if (a.mode === 'belt' || a.mode === 'structure') {
    a.end = cell(e);
    if (a.mode === 'belt') extendBeltPath(a.path, a.end);
    draw();
  }
});
window.addEventListener('pointerup', (e) => {
  if (!fingers.has(e.pointerId)) return;
  fingers.delete(e.pointerId);
  clearHold();
  if (pinch) {
    if (!fingers.size) pinch = null;
    else if (fingers.size >= 2) startPinch();
    return;
  }
  if (!drag || drag.id !== e.pointerId) return;
  let a = drag;
  drag = null;
  if (a.mode === 'pan') {
    vx = Math.max(0, Math.min(W - cols, Math.round(vx + panFractionX)));
    vy = Math.max(0, Math.min(H - rows, Math.round(vy + panFractionY)));
    panFractionX = panFractionY = 0;
  }
  let r = cv.getBoundingClientRect(),
    inside = e.clientX >= r.left && e.clientX < r.right && e.clientY >= r.top && e.clientY < r.bottom;
  try {
    if (a.mode === 'area') {
      if (inside) {
        group = area(boxStart, cell(e));
        tool = group.length ? 'area' : 'inspect';
        msg(group.length + ' estruturas selecionadas');
        refresh();
        dockSync();
      }
      boxStart = boxEnd = -1;
    } else if (inside && a.mode === 'belt') {
      extendBeltPath(a.path, cell(e));
      previewBelt(a.path);
    } else if (inside && a.mode === 'structure') {
      let m = grid[a.source],
        j = cell(e);
      if (m && j !== a.source) {
        let err = valid(m.type, j, m.dir, m.flip, a.source);
        if (err) msg(err, true);
        else {
          detach(a.source, m);
          install(j, m);
          sel = j;
          group = [];
          preview = -1;
          refresh();
          inspect();
        }
      }
    } else if (inside && a.mode === 'pending') {
      if (tool === 'belt') {
        const i = cell(e);
        if (i >= 0) {
          action(i);
          autosave();
        }
      } else if (tool === 'area') {
        if (!group.includes(anchor(cell(e)))) $('cancel').click();
      } else action(cell(e));
    }
  } catch (err) {
    msg('Erro de interação: ' + err.message, true);
  }
  draw();
});
function cancelDrag() {
  clearHold();
  fingers.clear();
  pinch = null;
  drag = null;
  panFractionX = panFractionY = 0;
  boxStart = boxEnd = -1;
  draw();
}
window.addEventListener('pointercancel', cancelDrag);
window.addEventListener('blur', cancelDrag);
document.addEventListener('visibilitychange', cancelDrag);
cv.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault();
    let r = cv.getBoundingClientRect();
    zoomAt(
      cols + (e.deltaY > 0 ? 3 : -3),
      e.clientX,
      e.clientY,
      vx + ((e.clientX - r.left) / r.width) * cols,
      vy + ((e.clientY - r.top) / r.height) * rows
    );
  },
  { passive: false }
);
