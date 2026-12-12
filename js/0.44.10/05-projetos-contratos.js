const PROJECT_STAGES = [
  { name: 'Fundação', items: { gravel: 10000, brick: 8000, quicklime: 1000 } },
  { name: 'Estrutura', items: { bolt: 6000, rivet: 4000, steelsheet: 3000, beam: 1000, structure: 300 } },
  { name: 'Instalações', items: { steelpipe: 1500, motor: 100, wire: 1000, terminal: 400 } }
];
const PROJECT_REWARD = 750000,
  PROJECT_MINUTES = 360;
let project = { state: 'available', stage: 0, delivered: {}, deadline: 0 };
function projectExpire() {
  if (project.state === 'failed') {
    project.state = 'active';
    project.late = true;
  }
  if (project.state === 'active' && clock >= project.deadline && !project.late) {
    project.late = true;
    msg('Prazo excedido: recompensa reduzida a 50%', true);
    if ($('projectDialog')?.open) renderProject();
  }
}
function projectNotice(title, detail) {
  const host = $('projectDialog')?.open ? $('projectDialog') : document.body;
  const n = document.createElement('div');
  n.setAttribute('role', 'status');
  n.style.cssText =
    'position:fixed;top:56px;left:50%;transform:translateX(-50%);width:min(360px,90vw);z-index:99999;padding:12px;background:#203238;color:#eef5ee;border:1px solid #77c99a;border-radius:10px;box-shadow:0 4px 18px #0008';
  const b = document.createElement('b'),
    p = document.createElement('p'),
    close = document.createElement('button');
  b.textContent = title;
  p.textContent = detail;
  close.textContent = 'Fechar';
  close.onclick = () => n.remove();
  n.append(b, p, close);
  host.append(n);
  setTimeout(() => n.remove(), 12000);
}
const INDUSTRIAL_DEMANDS = [
  ['bolt', 80, 3],
  ['bearing', 60, 4],
  ['steelsheet', 40, 5],
  ['coil', 100, 2],
  ['structure', 50, 6],
  ['copperpipe', 70, 3]
];
function industrialDemand() {
  if (project.state !== 'completed') return null;
  let d = project.industry;
  if (d && Number.isSafeInteger(d.end) && INDUSTRIAL_DEMANDS[d.index] && clock < d.end) return d;
  if (d && d.index !== -1) {
    project.industry = { index: -1, end: clock + 150 * (1 + Math.floor(Math.random() * 5)), quantity: 0, revenue: 0 };
    return null;
  }
  if (d && d.index === -1 && clock < d.end) return null;
  const index = Math.floor(Math.random() * INDUSTRIAL_DEMANDS.length),
    [k, bonus, minutes] = INDUSTRIAL_DEMANDS[index];
  d = project.industry = { index, end: clock + minutes * 150, quantity: 0, revenue: 0 };
  const banner = $('industrialBanner');
  banner.textContent = '↑ Nova demanda: ' + label(k) + ' · ' + minutes + ' min · até +' + bonus + '%';
  banner.hidden = false;
  clearTimeout(banner.hideTimer);
  banner.hideTimer = setTimeout(() => {
    banner.hidden = true;
  }, 8000);
  return d;
}
function industrialPrice(k) {
  const d = industrialDemand();
  return Math.min(
    buyprice(k) - 1,
    Math.round(price(k) * (1 + (d && INDUSTRIAL_DEMANDS[d.index][0] === k ? INDUSTRIAL_DEMANDS[d.index][1] : 0) / 100))
  );
}
function industrialSell(k) {
  if (!I[k]) return false;
  const d = industrialDemand();
  const value = industrialPrice(k);
  cash += value;
  sold += value;
  autoSold += value;
  const row = salesByProduct[k] || (salesByProduct[k] = { quantity: 0, revenue: 0, manual: 0, auto: 0 });
  row.quantity++;
  row.revenue += value;
  row.auto++;
  if (d && INDUSTRIAL_DEMANDS[d.index][0] === k) {
    d.quantity++;
    d.revenue += value;
  }
  return true;
}
function industrialText() {
  const d = industrialDemand();
  if (!d) return 'Sem demanda especial';
  const [k] = INDUSTRIAL_DEMANDS[d.index],
    seconds = Math.ceil((d.end - clock) * 0.4);
  return (
    label(k) +
    ' · $' +
    industrialPrice(k) +
    '/un · ' +
    Math.floor(seconds / 60) +
    ':' +
    String(seconds % 60).padStart(2, '0') +
    ' · Entregues: ' +
    d.quantity +
    ' · Receita: $' +
    d.revenue
  );
}
function projectDeliver(k) {
  if (project.state === 'completed') {
    const i = grid.findIndex((m) => m?.type === 'projectsite');
    return contractDeliver(k, i) || industrialSell(k);
  }
  projectExpire();
  if (project.state !== 'active') return false;
  const stage = PROJECT_STAGES[project.stage],
    need = stage.items[k] || 0;
  if ((project.delivered[k] || 0) >= need) return false;
  project.delivered[k] = (project.delivered[k] || 0) + 1;
  if (Object.entries(stage.items).every(([key, n]) => (project.delivered[key] || 0) >= n)) {
    project.stage++;
    project.delivered = {};
    if (project.stage === PROJECT_STAGES.length) {
      project.state = 'completed';
      const reward = clock >= project.deadline ? Math.floor(PROJECT_REWARD / 2) : PROJECT_REWARD;
      cash += reward;
      projectNotice('✓ Complexo industrial concluído', 'Recompensa recebida: $' + reward);
    } else
      projectNotice(
        '✓ ' + PROJECT_STAGES[project.stage - 1].name + ' concluída',
        'Etapa desbloqueada: ' + PROJECT_STAGES[project.stage].name
      );
    if ($('projectDialog')?.open) renderProject();
  }
  return true;
}
function renderProject() {
  $('projectDialog').querySelector('.menuHeading b').textContent =
    project.state === 'completed' ? 'Mercado Industrial' : 'Megaprojetos';
  if (project.state === 'failed') {
    project.state = 'active';
    project.late = true;
  }
  const el = $('projectBody');
  el.replaceChildren();
  const line = (t) => {
    const p = document.createElement('p');
    p.textContent = t;
    el.append(p);
  };
  if (project.state === 'completed') {
    const d = industrialDemand();
    const panel = document.createElement('section');
    panel.className = 'industrialPanel';
    const title = document.createElement('div');
    title.className = 'industrialHeading';
    title.innerHTML = '<span>COMPLEXO INDUSTRIAL</span><small>● Em operação</small>';
    panel.append(title);
    const card = document.createElement('div');
    card.className = 'industrialDemandCard';
    if (d) {
      const [k, bonus, minutes] = INDUSTRIAL_DEMANDS[d.index],
        sec = Math.max(0, Math.ceil((d.end - clock) * 0.4));
      card.innerHTML =
        '<small>DEMANDA ESPECIAL</small><div class="industrialMain"><canvas width="48" height="48"></canvas><div><strong></strong><b></b></div><div class="industrialTime"><small>Tempo restante</small><strong></strong></div></div><progress max="' +
        minutes * 150 +
        '" value="' +
        Math.max(0, d.end - clock) +
        '"></progress><div class="industrialStats"><div><small>Entregues</small><strong>' +
        d.quantity +
        '</strong></div><div><small>Receita</small><strong>$' +
        d.revenue +
        '</strong></div></div>';
      const names = card.querySelectorAll('.industrialMain strong');
      names[0].textContent = label(k);
      names[1].textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
      card.querySelector('b').textContent = '$' + industrialPrice(k) + ' / un';
      if (I[k]) dot(k, 24, 24, 17, card.querySelector('canvas').getContext('2d'));
    } else {
      card.innerHTML =
        '<small>MERCADO INDUSTRIAL</small><strong>Sem demanda especial</strong><p>Compras pelo preço normal. Novas oportunidades surgirão automaticamente.</p>';
    }
    panel.append(card);
    const cb = document.createElement('button');
    cb.className = 'industrialAction';
    cb.innerHTML =
      '<span>▤</span><div><strong>Contratos industriais</strong><small>Consultar oportunidades comerciais</small></div><span>›</span>';
    cb.onclick = () => {
      $('projectDialog').close();
      renderContracts();
      $('contractsDialog').showModal();
    };
    panel.append(cb);
    el.append(panel);
    return;
  }
  line('Complexo industrial · Recompensa $' + PROJECT_REWARD + ' · Prazo ' + PROJECT_MINUTES + ' min');
  line(
    'Canteiro: ' +
      (grid.some((m) => m?.type === 'projectsite')
        ? 'Posicionado'
        : 'Escolha uma área livre de 12×12 células para construir.')
  );
  line(
    'Estado: ' +
      (project.state === 'active' && clock >= project.deadline
        ? 'Em construção — prazo excedido'
        : { available: 'Disponível', active: 'Em construção', completed: 'Concluído', failed: 'Expirado' }[
            project.state
          ])
  );
  if (project.state === 'active') {
    line(
      clock >= project.deadline
        ? 'Prazo excedido · Recompensa: $' + Math.floor(PROJECT_REWARD / 2)
        : 'Prazo restante: ' + Math.ceil(Math.max(0, project.deadline - clock) / 150) + ' min'
    );
  }
  PROJECT_STAGES.forEach((stage, i) => {
    const doneStage = i < project.stage,
      active = i === project.stage && project.state === 'active',
      locked = !doneStage && !active;
    const section = document.createElement('section');
    section.style.cssText =
      'margin:10px 0;padding:10px;border:1px solid ' +
      (active ? '#77c99a' : '#526268') +
      ';border-radius:8px;background:' +
      (active ? '#29413a' : '#253238');
    const heading = document.createElement('b');
    heading.textContent =
      (doneStage ? '✓ ' : active ? '▶ ' : '🔒 ') +
      (i + 1) +
      '. ' +
      stage.name +
      ' — ' +
      (doneStage ? 'Concluída' : active ? 'Em construção' : 'Bloqueada');
    section.append(heading);
    if (locked) {
      const note = document.createElement('p');
      note.style.color = '#a8b5b0';
      note.textContent =
        i === 0
          ? 'Aceite ou reinicie o megaprojeto.'
          : i === project.stage && project.state === 'failed'
            ? 'Prazo expirado. Reinicie o projeto.'
            : 'Disponível após concluir ' + PROJECT_STAGES[i - 1].name + '.';
      section.append(note);
    }
    for (const [k, n] of Object.entries(stage.items)) {
      const done = doneStage ? n : i === project.stage ? project.delivered[k] || 0 : 0;
      const p = document.createElement('p');
      p.textContent = label(k) + ' · ' + (locked && i > project.stage ? n : done + '/' + n);
      section.append(p);
      if (!locked) {
        const bar = document.createElement('progress');
        bar.max = n;
        bar.value = done;
        bar.style.cssText = 'width:100%;accent-color:#77c99a';
        section.append(bar);
      }
    }
    el.append(section);
  });
  if (['available', 'failed'].includes(project.state)) {
    const b = document.createElement('button');
    b.textContent = project.state === 'failed' ? 'Reiniciar projeto' : 'Aceitar megaprojeto';
    b.onclick = () => {
      project = { state: 'active', stage: 0, delivered: {}, deadline: clock + PROJECT_MINUTES * 150 };
      autosave();
      renderProject();
    };
    el.append(b);
  }
}
let contracts = { serial: 0, active: null, completed: 0, failed: 0, revenue: 0 };
const CONTRACT_TYPES = [
  ['plate', 150, 12],
  ['plank', 180, 12],
  ['nail', 600, 15],
  ['bolt', 500, 15],
  ['wire', 300, 15],
  ['beam', 80, 20],
  ['motor', 40, 25],
  ['structure', 30, 25]
];
const REGIONAL_ORDERS = [
  ['crate', 40],
  ['nail', 120],
  ['plank', 80],
  ['gear', 40],
  ['sheet', 60],
  ['wire', 100],
  ['brick', 80],
  ['bolt', 120],
  ['steelpipe', 40],
  ['bearing', 20],
  ['motor', 15],
  ['structure', 15]
];
// Progressão guiada: histórico produzido já é persistido no save v11.
function guidedOffer(pool, last) {
  const known = (k) => (produced[k] || 0) > 0;
  const familiar = pool.filter((k) => known(k));
  const frontier = pool.filter((k) => !known(k));
  // Uma novidade por vez: não saltar vários produtos ainda desconhecidos.
  const next = frontier.length ? [frontier[0]] : [];
  const candidates = (
    familiar.length && (!next.length || Math.random() < 0.7) ? familiar : next.length ? next : pool
  ).filter((k) => k !== last);
  const fallback = familiar.length ? familiar : next.length ? next : pool;
  const choices = candidates.length ? candidates : fallback;
  return choices[Math.floor(Math.random() * choices.length)];
}
function scheduleRegionalOffer() {
  contracts.nextRegionalOffer = clock + 75 + Math.floor(Math.random() * 526);
}
function contractOffers() {
  if (project.state === 'completed')
    return Array.from({ length: 3 }, (_, i) => {
      const [product, quantity, minutes] = CONTRACT_TYPES[(contracts.serial * 3 + i + 3) % CONTRACT_TYPES.length];
      return { product, quantity, minutes, reward: Math.ceil(I[product][2] * quantity * 1.35) };
    });
  if (!autoSold) return [];
  if (contracts.offer && clock >= contracts.offer.end) {
    contracts.offer = null;
    scheduleRegionalOffer();
  }
  if (!contracts.offer) {
    if (clock < (contracts.nextRegionalOffer || 0)) return [];
    const tier = Math.min(3, Math.floor((contracts.regionalCompleted || 0) / 2)),
      pool = REGIONAL_ORDERS.slice(0, Math.min(REGIONAL_ORDERS.length, 3 + tier * 3));
    const product = guidedOffer(
      pool.map(([k]) => k),
      contracts.lastRegionalProduct
    );
    const baseQuantity = pool.find(([k]) => k === product)[1];
    const quantity = Math.max(5, Math.round((baseQuantity * (0.75 + Math.random() * 0.5)) / 5) * 5);
    contracts.lastRegionalProduct = product;
    contracts.offerSerial = (contracts.offerSerial || 0) + 1;
    contracts.offer = {
      product,
      quantity,
      minutes: 0,
      reward: Math.ceil(I[product][2] * quantity * 1.8),
      end: clock + 450 + Math.floor(Math.random() * 901),
      regional: true
    };
    regionalOfferNotice(contracts.offer);
  }
  return [contracts.offer];
}
function opportunityNotice(key, o, kind, open, valid) {
  try {
    if (!o) return;
    let rail = $('opportunityRail');
    if (!rail) {
      rail = document.createElement('div');
      rail.id = 'opportunityRail';
      rail.setAttribute('aria-live', 'polite');
      $('mapWrap').append(rail);
    }
    for (const child of rail.children) if (child.dataset.key === key) child.remove();
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'opportunityBadge ' + kind;
    b.dataset.key = key;
    b.setAttribute(
      'aria-label',
      (kind === 'regional' ? 'Encomenda regional' : 'Contrato empresarial') +
        ': ' +
        o.quantity +
        ' × ' +
        label(o.product)
    );
    b.title = b.getAttribute('aria-label');
    const cv = document.createElement('canvas');
    cv.width = cv.height = 48;
    dot(o.product, 24, 24, 16, cv.getContext('2d'));
    const q = document.createElement('span');
    q.textContent = o.quantity + '×';
    const mark = document.createElement('i');
    mark.textContent = '!';
    mark.setAttribute('aria-hidden', 'true');
    b.append(cv, q, mark);
    rail.append(b);
    const born = performance.now();
    const timer = setInterval(() => {
      if (!b.isConnected || !valid() || performance.now() - born >= 30000) {
        clearInterval(timer);
        b.remove();
      }
    }, 500);
    b.onclick = () => {
      clearInterval(timer);
      b.remove();
      if (valid()) open();
    };
    try {
      if (window.AudioContext && navigator.userActivation?.hasBeenActive) {
        const ac = new AudioContext();
        if (ac.state === 'running') {
          const osc = ac.createOscillator(),
            gain = ac.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(660, ac.currentTime);
          osc.frequency.setValueAtTime(880, ac.currentTime + 0.09);
          gain.gain.setValueAtTime(0.035, ac.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.23);
          osc.connect(gain);
          gain.connect(ac.destination);
          osc.start();
          osc.stop(ac.currentTime + 0.24);
          osc.onended = () => ac.close().catch(() => {});
        } else ac.close().catch(() => {});
      }
    } catch (e) {}
  } catch (e) {
    console.warn('FABRIK opportunity notification', e);
  }
}
function regionalOfferNotice(o) {
  if ($('contractsDialog')?.open) return;
  opportunityNotice(
    'regional',
    o,
    'regional',
    () => {
      renderContracts();
      if (!$('contractsDialog')?.open) $('contractsDialog').showModal();
    },
    () => project.state !== 'completed' && !contracts.active && contracts.offer === o && clock < o.end
  );
}
function contractNotice(c, success) {
  if (success) {
    celebrateCompletion(
      c.regional ? 'ENCOMENDA CONCLUÍDA' : 'CONTRATO CONCLUÍDO',
      label(c.product) + ' · ' + c.quantity + ' unidades',
      c.reward
    );
    if ($('contractsDialog')?.open) renderContracts();
    return;
  }
  const host = $('contractsDialog')?.open ? $('contractsDialog') : document.body;
  let n = document.createElement('div');
  n.setAttribute('role', 'status');
  n.style.cssText =
    'position:fixed;top:56px;left:50%;transform:translateX(-50%);width:min(360px,90vw);box-sizing:border-box;z-index:99999;padding:12px;background:#203238;color:#eef5ee;border:1px solid ' +
    (success ? '#77c99a' : '#e4a66a') +
    ';border-radius:10px;box-shadow:0 4px 18px #0008';
  const b = document.createElement('b');
  b.textContent = success ? '✓ Contrato concluído' : '⚠ Contrato expirado';
  const p = document.createElement('p');
  p.textContent =
    label(c.product) +
    ' · ' +
    c.delivered +
    '/' +
    c.quantity +
    ' · ' +
    (success ? 'Recebido: $' + c.reward : 'Prazo encerrado, sem pagamento');
  const close = document.createElement('button');
  close.textContent = 'Fechar';
  close.onclick = () => n.remove();
  n.append(b, p, close);
  host.append(n);
  setTimeout(() => n.remove(), 12000);
  if ($('contractsDialog')?.open) renderContracts();
}
function contractRecord(c, success) {
  (contracts.history ??= []).unshift({ ...c, success, ended: clock });
  contracts.history = contracts.history.slice(0, 50);
}
function contractExpire() {
  if (!contracts.active && project.state !== 'completed') contractOffers();
  if (contracts.active && !contracts.active.regional && clock >= contracts.active.deadline) {
    const c = contracts.active;
    contractRecord(c, false);
    contracts.failed++;
    contracts.active = null;
    contracts.serial++;
    contractNotice(c, false);
  }
}
function contractDeliver(k, i) {
  contractExpire();
  const c = contracts.active;
  if (
    !c ||
    c.product !== k ||
    grid[i]?.contractEnabled === false ||
    (c.regional ? !isShip(grid[i]?.type) : project.state !== 'completed' || grid[i]?.type !== 'projectsite')
  )
    return false;
  c.delivered++;
  if (c.delivered === c.quantity) {
    cash += c.reward;
    contracts.revenue += c.reward;
    contractRecord(c, true);
    contracts.completed++;
    if (c.regional) {
      contracts.regionalCompleted = (contracts.regionalCompleted || 0) + 1;
      contracts.offer = null;
      scheduleRegionalOffer();
    }
    contracts.active = null;
    contracts.serial++;
    contractNotice(c, true);
  }
  return true;
}
function contractProductGuide(k) {
  const b = document.createElement('button');
  b.type = 'button';
  b.style.cssText = 'display:flex;align-items:center;gap:10px;text-align:left;margin:6px 0;padding:6px 10px';
  b.setAttribute('aria-label', 'Como produzir ' + label(k));
  const cv = document.createElement('canvas');
  cv.width = cv.height = 48;
  dot(k, 24, 24, 17, cv.getContext('2d'));
  const t = document.createElement('span');
  t.textContent = 'Como produzir ›';
  b.append(cv, t);
  b.onclick = () => window.openIndustrialProductGuide(k);
  return b;
}
function renderContracts() {
  const el = $('contractBody');
  el.replaceChildren();
  const regional = project.state !== 'completed' || contracts.active?.regional;
  $('contractsDialog').querySelector('.menuHeading b').textContent = regional
    ? 'Encomendas regionais'
    : 'Contratos industriais';
  const line = (t) => {
    const p = document.createElement('p');
    p.textContent = t;
    el.append(p);
  };
  const button = (t, fn) => {
    const b = document.createElement('button');
    b.textContent = t;
    b.onclick = fn;
    el.append(b);
  };
  const duration = (t) => {
    const sec = Math.ceil(Math.max(0, t) * 0.4);
    return Math.floor(sec / 60) + ' min ' + String(sec % 60).padStart(2, '0') + ' s';
  };
  line('Concluídos: ' + contracts.completed + ' · Receita: $' + contracts.revenue);
  const c = contracts.active;
  if (c) {
    if (c.regional) el.append(contractProductGuide(c.product));
    line(label(c.product) + ' · ' + c.delivered + '/' + c.quantity + ' · Recompensa: $' + c.reward);
    const p = document.createElement('progress');
    p.max = c.quantity;
    p.value = c.delivered;
    p.style.width = '100%';
    el.append(p);
    line(
      c.regional
        ? 'Sem prazo de entrega. Envie o produto a qualquer expedição.'
        : 'Prazo restante: ' + duration(c.deadline - clock) + ' · Entregue ao Complexo Industrial.'
    );
    if (c.regional)
      button('Cancelar encomenda', async () => {
        if (!(await fabConfirm('Cancelar encomenda? Você receberá o preço normal pelos itens já entregues.'))) return;
        cash += c.delivered * price(c.product);
        contracts.active = null;
        contracts.offer = null;
        scheduleRegionalOffer();
        renderContracts();
        autosave();
      });
  } else {
    const offers = contractOffers();
    if (!offers.length)
      line(
        autoSold
          ? 'Avisaremos quando houver uma nova encomenda.'
          : 'Venda pela expedição para começar a receber encomendas.'
      );
    for (const o of offers) {
      const card = document.createElement('section');
      card.className = 'industrialDemandCard';
      if (o.regional) el.append(contractProductGuide(o.product));
      else {
        const cv = document.createElement('canvas');
        cv.width = cv.height = 48;
        dot(o.product, 24, 24, 17, cv.getContext('2d'));
        el.append(cv);
      }
      line(label(o.product) + ' · ' + o.quantity + ' unidades · $' + o.reward);
      line(o.regional ? 'Sem prazo de entrega após aceitar' : o.minutes + ' min');
      button('Aceitar encomenda', () => {
        if (
          contracts.active ||
          (o.regional && (project.state === 'completed' || contracts.offer !== o || clock >= o.end))
        )
          return;
        contracts.active = { ...o, delivered: 0, deadline: o.regional ? 0 : clock + o.minutes * 150 };
        contracts.offer = null;
        renderContracts();
        autosave();
      });
      if (o.regional)
        button('Recusar encomenda', () => {
          if (contracts.offer !== o) return;
          contracts.offer = null;
          scheduleRegionalOffer();
          renderContracts();
          autosave();
        });
    }
  }
  if (contracts.history?.length) {
    line('Histórico recente');
    for (const h of contracts.history.slice(0, 10))
      line((h.success ? 'Concluído' : 'Expirado') + ' · ' + label(h.product) + ' · ' + h.delivered + '/' + h.quantity);
  }
}
