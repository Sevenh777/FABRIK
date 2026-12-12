const opts = (all = true) =>
    (all ? '<option value="all">Qualquer produto</option>' : '') +
    Object.keys(I)
      .map((k) => `<option value="${k}">${label(k)}</option>`)
      .join(''),
  desc = (o) =>
    Object.entries(o || {})
      .filter(([k, n]) => n > 0)
      .map(([k, n]) => label(k) + ' ' + n)
      .join(', ') || 'Vazio';
function inspect() {
  if ($('manualDialog').open) $('manualDialog').close();
  let m = grid[sel],
    p = dep(sel),
    el = $('inspect');
  if (!m) {
    el.innerHTML = p ? `Jazida: ${label(p.k)} <span id="live"></span>` : '';
    live();
    return;
  }
  if (m.type === 'projectsite' && project.state === 'completed') {
    el.replaceChildren();
    return;
  }
  if (m.type === 'shop') {
    el.textContent = 'Loja selecionada';
    return;
  }
  el.innerHTML = `<div class="inspectHeading"><span class="inspectIcon">${toolIcon(m.type)}</span><b>${label(m.type)} ${A[m.dir]}</b></div>${ELECTRIC_BASE[m.type] ? '<div style="font-size:11px;color:#72e4db;padding:0 0 4px">⚡ Velocidade de produção: +33%</div>' : ''}<div id="live"></div><div class="bar" id="actions"></div>`;
  let a = $('actions');
  function btn(t, fn) {
    let b = document.createElement('button');
    b.textContent = t;
    b.onclick = () => {
      fn();
      refresh();
      live();
    };
    a.append(b);
  }
  function select(values, value, fn) {
    let s = document.createElement('select');
    s.innerHTML = values;
    s.value = value;
    s.onchange = () => fn(s.value);
    a.append(s);
    return s;
  }
  if (m.type === 'projectsite')
    btn(project.state === 'completed' ? 'Mercado industrial' : 'Ver megaprojeto', () => {
      renderProject();
      $('projectDialog').showModal();
    });
  if (isShip(m.type) && (project.state !== 'completed' || contracts.active?.regional))
    btn('Encomendas regionais', () => {
      renderContracts();
      $('contractsDialog').showModal();
    });
  if (isShip(m.type))
    btn('Mercado e produtos', () => {
      $('expeditionMarket').showModal();
      updateIndicators();
    });
  if (isShip(m.type))
    btn(m.salesPaused ? 'Ativar vendas automáticas' : 'Desativar vendas automáticas', () => {
      m.salesPaused = !m.salesPaused;
      inspect();
      autosave();
      draw();
    });
  if (m.type === 'vent') {
    a.append('Reserva mínima de O₂: ');
    select(
      [0, 25, 50, 75, 90, 100].map((v) => '<option value="' + v + '">' + v + '%</option>').join(''),
      String(m.ventLimit ?? 0),
      (v) => {
        m.ventLimit = Number(v);
        live();
      }
    );
  }
  if (ELECTRIC_UPGRADES[m.type])
    btn('Converter para elétrica · ⚡ +33% velocidade', async () => {
      const target = ELECTRIC_UPGRADES[m.type],
        cost = { motor: 1, wire: 4 };
      if (target === 'electricfurnace') cost.gear = 2;
      const missing = Object.entries(cost).filter(([k, n]) => (inv[k] || 0) < n);
      if (missing.length) {
        msg('Conversão: faltam ' + missing.map(([k, n]) => label(k) + ' ' + (n - (inv[k] || 0))).join(', '), true);
        return;
      }
      if (!(await fabConfirm('Converter ' + label(m.type) + ' para ' + label(target) + '?'))) return;
      for (const [k, n] of Object.entries(cost)) inv[k] -= n;
      const old = m.type;
      m.type = target;
      m.heat = 0;
      m.electricOn = false;
      touchGrid();
      inspect();
      msg(label(old) + ' convertida para elétrica');
      draw();
    });
  if (['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(m.type)) {
    const ids = availableDeposits(sel, m.type, m.dir, m.flip, new Set([sel]));
    const current = extractionId(sel, m);
    if (current !== undefined && !ids.includes(current)) ids.unshift(current);
    if (ids.length > 1)
      select(
        ids.map((id) => `<option value="${id}">${label(deposits[id].k)} · jazida ${id + 1}</option>`).join(''),
        String(current),
        (v) => {
          const id = Number(v);
          if (availableDeposits(sel, m.type, m.dir, m.flip, new Set([sel])).includes(id)) {
            m.depositId = id;
            m.t = 0;
            live();
          }
        }
      );
  }
  if (!['tunnel', 'underpipe', 'shiplarge'].includes(m.type)) btn('Girar', () => orient(sel, (m.dir + 1) % 4, m.flip));
  if (['reactor', 'refinery', 'tank', 'electrolyzer', 'pump', 'well', 'hydrogenfurnace'].includes(m.type))
    btn('Esvaziar fluidos', () => {
      m.fluids = {};
      m.fluidOut = {};
      m.t = 0;
    });
  if (['electrolyzer', 'hydrogenfurnace'].includes(m.type)) {
    dockFleetPanel(a, sel);
    btn('Espelhar conexões', () => {
      m.fluidPorts = fluidPortSides(m).map((d) => (4 - d) % 4);
      autosave();
      inspect();
      draw();
    });
    const names =
      m.type === 'electrolyzer'
        ? ['Entrada de água', 'Saída de hidrogênio', 'Saída de oxigênio']
        : ['Entrada de hidrogênio'];
    const sides = ['Frente', 'Direita', 'Trás', 'Esquerda'];
    names.forEach((name, j) => {
      a.append(name + ': ');
      select(
        sides
          .map(
            (v, k) => `<option value="${k}" ${m.type === 'hydrogenfurnace' && k === 0 ? 'disabled' : ''}>${v}</option>`
          )
          .join(''),
        String(fluidPortSides(m)[j]),
        (v) => {
          const p = [...fluidPortSides(m)],
            k = Number(v),
            old = p[j],
            other = p.indexOf(k);
          if (other >= 0 && other !== j) p[other] = old;
          p[j] = k;
          m.fluidPorts = p;
          autosave();
          inspect();
          draw();
        }
      );
    });
  }
  if (['assembler', 'crusher', 'rolling', 'drawing', 'forming', 'saw'].includes(m.type) && powered(m)) {
    btn('Espelhar combustível', () => {
      orient(sel, m.dir, !m.flip);
      autosave();
    });
  }
  if (m.type === 'merge') {
    btn('Espelhar entradas', () => {
      orient(sel, m.dir, !m.flip);
      autosave();
    });
  }
  if (m.type === 'split') {
    btn('Espelhar', () => {
      orient(sel, m.dir, !m.flip);
      autosave();
    });
    for (let j = 0; j < 2; j++) {
      a.append('Saída ' + (j + 1));
      select(opts(), m.filters[j], (v) => (m.filters[j] = v));
    }
  } else if (m.type === 'dock') {
    a.append('Modo: ');
    select('<option value="load">Carga</option><option value="unload">Descarga</option>', m.dockMode || 'load', (v) => {
      m.dockMode = v;
      autosave();
      inspect();
      draw();
    });
    a.append('Produto: ');
    select(opts(), m.filter, (v) => {
      m.filter = v;
      autosave();
      inspect();
    });
    dockFleetPanel(a, sel);
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Configurações adicionais';
    details.append(summary);
    a.append(details);
    const oldA = a;
    a = details;
    btn('Espelhar conexões', () => {
      m.flip = !m.flip;
      autosave();
      draw();
    });
    btn('Retirar estoque', () => {
      take(m.stock);
      autosave();
    });
    a = oldA;
  } else if (['storage', 'warehouse'].includes(m.type)) {
    const heading = document.createElement('span');
    heading.textContent = 'Receber: ';
    a.append(heading);
    const inputFilter = select(opts(), m.filter || 'all', (v) => {
      m.filter = v;
      autosave();
      live();
    });
    inputFilter.setAttribute('aria-label', 'O que guardar neste depósito');
    btn(m.export ? 'Saída: ATIVADA' : 'Saída: DESATIVADA', () => {
      m.export = !m.export;
      inspect();
      autosave();
    });
    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Transferência manual';
    details.append(summary);
    const manualBar = document.createElement('div');
    manualBar.className = 'bar';
    details.append(manualBar);
    a.append(details);
    const oldA = a;
    a = manualBar;
    let pick = select(opts(false), 'wood', () => {});
    let q = document.createElement('input');
    q.type = 'number';
    q.min = 1;
    q.step = 1;
    q.value = 10;
    q.style.width = '75px';
    q.setAttribute('aria-label', 'Quantidade');
    a.append(q);
    function store(n) {
      let k = pick.value;
      if (m.filter !== 'all' && m.filter !== k) {
        msg('Depósito configurado para receber ' + label(m.filter), true);
        return;
      }
      n = Math.max(0, Math.min(n, inv[k] || 0, (m.type === 'warehouse' ? 1000 : 100) - sum(m.stock)));
      inv[k] -= n;
      m.stock[k] = (m.stock[k] || 0) + n;
      autosave();
    }
    function withdraw(n) {
      let k = pick.value;
      n = Math.max(0, Math.min(n, m.stock[k] || 0));
      if (!n) return;
      m.stock[k] = (m.stock[k] || 0) - n;
      if (!m.stock[k]) delete m.stock[k];
      inv[k] = (inv[k] || 0) + n;
      autosave();
    }
    btn('Guardar quantidade', () => store(qty(q)));
    btn('Retirar quantidade', () => withdraw(qty(q)));
    btn('Guardar tudo', () => store(Infinity));
    btn('Retirar material', () => withdraw(Infinity));
    btn('Retirar tudo', () => {
      take(m.stock);
      autosave();
    });
    a = oldA;
  } else if (
    ![
      'belt',
      'tunnel',
      'ship',
      'shiplarge',
      'merge',
      'pipe',
      'underpipe',
      'tank',
      'vent',
      'pole',
      'battery',
      'solar',
      'pump',
      'well',
      'electrolyzer',
      'inserter',
      'longinserter'
    ].includes(m.type)
  ) {
    if (recipes[m.type])
      select(recipes[m.type].map((k) => `<option value="${k}">${label(k)}</option>`).join(''), m.recipe, (v) => {
        m.recipe = v;
        for (const k of Object.keys(m.buf)) {
          if (!R[v][0][k] && !(v === 'pig' && k === 'charcoal') && !fuel[k]) {
            inv[k] = (inv[k] || 0) + m.buf[k];
            delete m.buf[k];
          }
        }
        m.t = 0;
        refresh();
        inspect();
      });
    const manualBar = document.createElement('div');
    manualBar.className = 'manualGrid';
    const openManual = document.createElement('button');
    openManual.textContent = 'Operações manuais';
    openManual.className = 'manualOpen';
    openManual.onclick = () => {
      $('manualTitle').textContent = label(m.type) + ' · Operações manuais';
      $('manualContent').replaceChildren(manualBar);
      $('manualDialog').showModal();
    };
    a.append(openManual);
    a = manualBar;
    if (recipes[m.type]?.length > 1) {
      const section = document.createElement('div');
      section.className = 'manualSection';
      section.innerHTML = '<b>Receita de produção</b>';
      manualBar.append(section);
      a = section;
      const recipeSelect = select(
        recipes[m.type].map((k) => '<option value="' + k + '">' + label(k) + '</option>').join(''),
        m.recipe,
        (v) => {
          if (!recipes[m.type].includes(v)) return;
          m.recipe = v;
          for (const k of Object.keys(m.buf)) {
            if (!R[v][0][k] && !(v === 'pig' && k === 'charcoal') && !(powered(m) && fuel[k])) {
              inv[k] = (inv[k] || 0) + m.buf[k];
              delete m.buf[k];
            }
          }
          m.t = 0;
          refresh();
          inspect();
          autosave();
          draw();
          $('inspect').querySelector('.manualOpen')?.click();
        }
      );
      recipeSelect.style.gridColumn = '1 / -1';
      recipeSelect.setAttribute('aria-label', 'Receita de produção');
    }
    if (['assembler', 'crusher', 'rolling', 'drawing', 'forming', 'saw'].includes(m.type) && powered(m)) {
      const section = document.createElement('div');
      section.className = 'manualSection';
      section.innerHTML = '<b>Conexões</b>';
      manualBar.append(section);
      a = section;
      btn('Espelhar combustível', () => {
        orient(sel, m.dir, !m.flip);
        autosave();
        $('inspect').querySelector('.manualOpen')?.click();
      });
    }
    a = manualBar;
    let keys = [
      ...new Set([
        ...(extract(m) ? [] : Object.keys(m.recipe && R[m.recipe] ? R[m.recipe][0] : {})),
        ...(m.recipe === 'pig' ? ['charcoal'] : []),
        ...(m.type === 'generator' ? Object.keys(fuel) : [])
      ])
    ];
    if (keys.length) {
      const section = document.createElement('div');
      section.className = 'manualSection';
      section.innerHTML = '<b>Materiais</b>';
      manualBar.append(section);
      a = section;
      let material = select(keys.map((k) => `<option value="${k}">${label(k)}</option>`).join(''), keys[0], () => {});
      let amount = document.createElement('input');
      amount.type = 'number';
      amount.min = 1;
      amount.step = 1;
      amount.value = 20;
      amount.style.width = '80px';
      amount.setAttribute('aria-label', 'Quantidade de material');
      a.append(amount);
      function feed(q) {
        let k = material.value;
        if (!keys.includes(k)) return;
        let n = Math.max(0, Math.min(q, inv[k], 20 - (m.buf[k] || 0)));
        inv[k] -= n;
        m.buf[k] = (m.buf[k] || 0) + n;
      }
      btn('Adicionar quantidade', () => feed(qty(amount)));
      btn('Completar entrada', () => feed(Infinity));
    }
    if (powered(m)) {
      const section = document.createElement('div');
      section.className = 'manualSection';
      section.innerHTML = '<b>Combustível</b>';
      manualBar.append(section);
      a = section;
      let fuelSelect = select(
        machineFuelKeys(m)
          .map((k) => `<option value="${k}">${label(k)}</option>`)
          .join(''),
        'coal',
        () => {}
      );
      fuelSelect.setAttribute('aria-label', 'Selecionar combustível');
      fuelSelect.title = 'Combustível manual';
      let fuelAmount = document.createElement('input');
      fuelAmount.type = 'number';
      fuelAmount.min = 1;
      fuelAmount.step = 1;
      fuelAmount.value = 10;
      fuelAmount.style.width = '70px';
      fuelAmount.setAttribute('aria-label', 'Quantidade de combustível');
      a.append(fuelAmount);
      btn('Abastecer combustível', () => {
        let k = fuelSelect.value,
          n = Math.max(0, Math.min(qty(fuelAmount), inv[k] || 0, 20 - (m.buf[k] || 0)));
        if (!n) {
          msg('Falta combustível no inventário ou a entrada está cheia', true);
          return;
        }
        inv[k] -= n;
        m.buf[k] = (m.buf[k] || 0) + n;
        msg('Adicionado: ' + n + ' × ' + label(k));
      });
    }
    const section = document.createElement('div');
    section.className = 'manualSection';
    section.innerHTML = '<b>Produção</b>';
    manualBar.append(section);
    a = section;
    btn('Recolher saída', () => take(m.out));
    btn('Esvaziar entrada', () => {
      take(m.buf);
      m.t = 0;
    });
  }
  live();
}
function recipeInputs(m) {
  const base = R[m?.recipe]?.[0] || {};
  if (m?.recipe !== 'pig') return base;
  const { coal, ...rest } = base;
  return { ...rest, ...((m.buf?.coal || 0) >= 1 || (m.buf?.charcoal || 0) < 2 ? { coal: 1 } : { charcoal: 2 }) };
}
function missingInput(m) {
  if (!m || extract(m) || !R[m.recipe]) return '';
  const missing = Object.entries(recipeInputs(m)).filter(([k, n]) => (m.buf[k] || 0) < n);
  return missing
    .map(([k, n]) =>
      k === 'coal' && m.recipe === 'pig'
        ? `Carvão mineral ${m.buf.coal || 0}/1 ou carvão vegetal ${m.buf.charcoal || 0}/2`
        : `${label(k)} ${m.buf[k] || 0}/${n}`
    )
    .join(', ');
}
function live() {
  for (const el of document.querySelectorAll('[data-route-truck]')) {
    const t = fleet().find((t) => t.id === Number(el.dataset.routeTruck));
    if (!t?.route) {
      if (grid[sel]?.type === 'dock') {
        inspect();
        return;
      }
    } else el.textContent = 'Caminhão ' + t.id + ' · ' + t.status + ' · ' + (t.cargo?.qty || 0) + '/100';
  }
  let el = $('live'),
    m = grid[sel],
    p = extract(m) ? extractionDeposit(sel, m) : dep(sel);
  if (!el) return;
  if (!m) {
    setText(el, p ? `${p.n}/${p.max}` : '');
    return;
  }
  if (m.type === 'projectsite' && project.state === 'completed')
    setText(el, 'Mercado industrial · ' + industrialText());
  else if (m.type === 'vent')
    setText(
      el,
      m.status + ' | Reserva: ' + (m.ventLimit ?? 0) + '% | Descarte: ' + (fluidRates.get(m)?.total || 0) + '/min'
    );
  else if (['pipe', 'underpipe'].includes(m.type))
    setText(el, m.status + ' | Vazão da rede: ' + (fluidRates.get(m)?.total || 0) + '/min (últimos 60 s)');
  else if (m.type === 'tank')
    setText(
      el,
      'Reservatório: ' +
        sum(m.fluids || {}) +
        '/100 | ' +
        Object.entries(m.fluids || {})
          .filter(([k, v]) => v > 0)
          .map(([k, v]) => FLUID[k] + ': ' + v)
          .join(' · ')
    );
  else if (['reactor', 'refinery', 'oilrig', 'pump', 'well', 'electrolyzer', 'hydrogenfurnace'].includes(m.type))
    setText(
      el,
      m.status +
        ' | ' +
        Object.entries(m.fluids || {})
          .map(([k, v]) => FLUID[k] + ': ' + v)
          .join(' · ') +
        ' | Saída: ' +
        Object.entries(m.fluidOut || {})
          .map(([k, v]) => FLUID[k] + ': ' + v)
          .join(' · ') +
        ' | Sólidos: ' +
        desc(m.buf) +
        ' / ' +
        desc(m.out)
    );
  else if (m.type === 'battery')
    setText(el, m.status + ' | Carga: ' + (m.charge || 0) + '/100 (' + (m.charge || 0) + '%)');
  else if (m.type === 'pole') setText(el, m.status + ' | Alcance 6 · cobertura 3');
  else if (m.type === 'generator') setText(el, m.status + ' | Combustível: ' + desc(m.buf) + ' | Reserva: ' + m.heat);
  else if (m.type === 'solar')
    setText(
      el,
      m.status + ' | Geração: ' + solarOutput().toFixed(2) + '/tick | ' + weatherAt(clock).name + ' | ' + solarPhase()
    );
  else if (m.type === 'dock')
    setText(
      el,
      (m.electricOn ? 'Energizada' : 'Sem energia') +
        ' · ' +
        (m.dockMode === 'unload' ? 'Descarga' : 'Carga') +
        ' · ' +
        sum(m.stock) +
        '/500 · ' +
        desc(m.stock) +
        ' · Vagas conectadas: ' +
        dockPorts(sel, m, true).filter((p) => grid[p.i]?.type === 'road').length +
        '/2'
    );
  else if (['storage', 'warehouse'].includes(m.type))
    setText(el, `${sum(m.stock)}/${m.type === 'warehouse' ? 1000 : 100} · ${desc(m.stock)}`);
  else if (isShip(m.type))
    setText(el, (m.salesPaused ? 'Vendas desativadas' : 'Vendas ativas') + ' | Receita: $' + m.revenue);
  else if (['belt', 'split', 'tunnel'].includes(m.type)) setText(el, m.item ? label(m.item) : 'Vazio');
  else
    setText(
      el,
      `${m.status === 'Sem matéria-prima' && missingInput(m) ? 'Falta: ' + missingInput(m) : m.status}${sum(m.buf || {}) ? ' | Entrada: ' + desc(m.buf) : ''}${sum(m.out || {}) ? ' | Saída: ' + desc(m.out) : ''}${powered(m) && m.heat > 0 ? ' | Combustível: ' + m.heat : ''}${extract(m) && p ? ' | ' + label(p.k) + ': ' + p.n : ''}${((m.type === 'mine' && p?.k === 'coal') || m.type === 'forest') && (coalUseNotice.get(m) ?? -1) >= clock ? ' | Usando parte da produção como combustível' : ''}`
    );
}
function dockPorts(i, m, road = false) {
  const sides = road ? [m.dir] : [(m.dir + 2) % 4, (m.dir + (m.flip ? 1 : 3)) % 4];
  return sides
    .flatMap((d) =>
      footprint(i, 'dock', m.dir, m.flip)
        .filter((j) => !footprint(i, 'dock', m.dir, m.flip).includes(near(j, d)))
        .map((j) => ({ cell: j, i: near(j, d), d }))
    )
    .filter((p) => p.i >= 0);
}
function accept(i, k, travel, fromArm = false) {
  if (grid[i]?.type === 'road') return false;
  if (companyCells.has(i)) return companyReceive(i, k, travel);
  let raw = i;
  i = anchor(i);
  let m = grid[i];
  if (!m || !unlocked(raw) || ['shop', 'part'].includes(m.type)) return false;
  if (m.type === 'projectsite') {
    const x = (raw % W) - (i % W),
      y = Math.floor(raw / W) - Math.floor(i / W);
    return (
      ((travel === 0 && x === 0) ||
        (travel === 2 && x === 11) ||
        (travel === 1 && y === 0) ||
        (travel === 3 && y === 11)) &&
      projectDeliver(k)
    );
  }
  if (m.type === 'shiplarge') {
    const x = (raw % W) - (i % W),
      y = Math.floor(raw / W) - Math.floor(i / W);
    const port =
      (travel === 0 && x === 0) ||
      (travel === 2 && x === 2) ||
      (((travel === 1 && y === 0) || (travel === 3 && y === 1)) && x !== 1);
    if (!port || m.salesPaused) return false;
    if (!contractDeliver(k, i)) market.enqueue(k, 1, 'auto', i);
    return true;
  }
  if (m.type === 'dock') {
    if (
      m.dockMode === 'unload' ||
      !m.electricOn ||
      !dockPorts(i, m).some((p) => p.cell === raw && travel === (p.d + 2) % 4) ||
      (m.filter !== 'all' && m.filter !== k) ||
      sum(m.stock) >= 500
    )
      return false;
    m.stock[k] = (m.stock[k] || 0) + 1;
    return true;
  }
  if (m.type === 'warehouse') {
    const x = (raw % W) - (i % W),
      y = Math.floor(raw / W) - Math.floor(i / W);
    if (
      !(
        (travel === 0 && x === 0) ||
        (travel === 2 && x === 1) ||
        (travel === 1 && y === 0) ||
        (travel === 3 && y === 1)
      ) ||
      (!fromArm && travel === (m.dir + 2) % 4) ||
      (m.filter !== 'all' && m.filter !== k) ||
      sum(m.stock) >= 1000
    )
      return false;
    m.stock[k] = (m.stock[k] || 0) + 1;
    return true;
  }
  if (m.type === 'merge') {
    if (m.item || travel !== m.dir || !(raw === i || raw === side(i, m.dir, m.flip))) return false;
    m.item = k;
    m.turn = raw === i ? 1 : 0;
    return true;
  }
  if (raw !== i && !['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(m.type)) return false;
  if (
    [
      'assembler',
      'blast',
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
    ].includes(m.type)
  ) {
    const side = (m.dir + (m.flip ? 1 : 3)) % 4,
      isFuel = machineFuelKeys(m).includes(k);
    if (
      travel !== m.dir &&
      !(m.type === 'assembler' && travel === (side + 2) % 4 && !isFuel) &&
      !(
        m.type === 'blast' &&
        powered(m) &&
        (travel === (m.dir + 1) % 4 || travel === (m.dir + 3) % 4) &&
        (isFuel || k === 'limestone')
      ) &&
      !(powered(m) && travel === side && isFuel)
    )
      return false;
  }
  if (!fromArm && travel === (m.dir + 2) % 4) return false;
  if (isShip(m.type)) {
    if (m.salesPaused) return false;
    if (!contractDeliver(k, i)) market.enqueue(k, 1, 'auto', i);
    return true;
  }
  if (m.type === 'storage') {
    if (m.filter !== 'all' && m.filter !== k) return false;
    if (sum(m.stock) >= 100) return false;
    m.stock[k] = (m.stock[k] || 0) + 1;
    return true;
  }
  if (['belt', 'split', 'merge', 'tunnel'].includes(m.type)) {
    if (m.item) return false;
    if (m.type === 'merge' && travel !== m.dir && travel !== (m.dir + (m.flip ? 1 : 3)) % 4) return false;
    if (m.type === 'split' && travel !== m.dir) return false;
    if (m.type === 'tunnel' && (m.role !== 'in' || travel !== m.dir)) return false;
    if (m.type === 'belt' && !fromArm && travel === (m.dir + 2) % 4) return false;
    m.item = k;
    return true;
  }
  if (m.type === 'hydrogenfurnace' && travel === (m.dir + fluidPortSides(m)[0] + 2) % 4) return false;
  let ok =
    ((powered(m) || m.type === 'generator') && Object.prototype.hasOwnProperty.call(fuel, k)) ||
    (!extract(m) && (R[m.recipe]?.[0][k] || (m.recipe === 'pig' && k === 'charcoal')));
  if (ok && (m.buf[k] || 0) < 20) {
    m.buf[k] = (m.buf[k] || 0) + 1;
    return true;
  }
  return false;
}
