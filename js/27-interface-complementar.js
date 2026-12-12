
(function () {
  const by = (id) => document.getElementById(id);
  const machines = () => activeMachineIndices().map((i) => grid[i]),
    furnaces = () => machines().filter((m) => ['furnace', 'electricfurnace'].includes(m.type)),
    ironMiners = () =>
      machines().filter(
        (m) =>
          ['oilrig', 'mine', 'electricmine', 'forest', 'electricforest'].includes(m.type) &&
          deposits[m.depositId]?.k === 'iron'
      ),
    hasFuel = (m) => m.heat > 0 || Object.keys(fuel).some((k) => (m.buf?.[k] || 0) > 0);
  const tasks = [
    [
      'Explore o mapa',
      'Arraste o mapa com um dedo para conhecer o terreno. No computador, arraste com o mouse.',
      () => (tutorialPan ? 1 : 0),
      1
    ],
    [
      'Ajuste o zoom',
      'Use dois dedos para aproximar ou afastar o mapa. No PC, use a roda do mouse.',
      () => (tutorialZoom ? 1 : 0),
      1
    ],
    [
      'Colete madeira',
      'Toque em Localizar, selecione Coletar e toque repetidamente na jazida de madeira. Guarde madeira para construir esteiras.',
      () => inv.wood || 0,
      10,
      'wood'
    ],
    [
      'Colete pedras',
      'Toque em Localizar e colete 5 pedras para construir a fornalha.',
      () => inv.stone || 0,
      5,
      'stone'
    ],
    ['Colete minério de ferro', 'Toque em Localizar e colete 10 minérios de ferro.', () => inv.iron || 0, 10, 'iron'],
    [
      'Colete carvão',
      'Toque em Localizar e colete 10 carvões minerais para abastecer as máquinas.',
      () => inv.coal || 0,
      10,
      'coal'
    ],
    [
      'Construa a fornalha',
      'Em Construir, busque Fornalha e toque em terreno livre próximo de uma jazida de ferro, deixando espaço para a mineradora e as esteiras.',
      () => furnaces().length,
      1
    ],
    [
      'Insira o minério',
      'Toque em Inspecionar e na fornalha. Selecione a receita Ferro, abra Operações manuais e toque em Completar entrada.',
      () => (furnaces().some((m) => m.buf?.iron > 0) || (produced.plate || 0) > 0 ? 1 : 0),
      1
    ],
    [
      'Abasteça a fornalha',
      'Em Operações manuais, escolha Carvão mineral e toque em Abastecer combustível.',
      () => (furnaces().some(hasFuel) || (produced.plate || 0) > 0 ? 1 : 0),
      1
    ],
    [
      'Produza seu primeiro ferro',
      'Com minério e combustível, a fornalha produz ferro sozinha.',
      () => produced.plate || 0,
      1
    ],
    [
      'Recolha cinco ferros',
      'Aguarde produzir 5 ferros. Selecione Coletar e toque na fornalha para retirar a produção.',
      () => inv.plate || 0,
      5
    ],
    [
      'Venda seu primeiro ferro',
      'Abra Loja → Vender, pesquise Ferro e venda 1 unidade. Aguarde o pagamento. Guarde pelo menos 4 ferros para a mineradora.',
      () => salesByProduct.plate?.manual || 0,
      1
    ],
    [
      'Obtenha uma engrenagem',
      'Produza e recolha 6 ferros. Em Construir → Produtos, busque Engrenagem e fabrique 1 com 2 ferros. Guarde os outros 4 para a mineradora. Alternativa: Loja → Comprar.',
      () => inv.gear || 0,
      1
    ],
    ['Prepare a mineradora', 'Colete mais 4 pedras para a construção.', () => inv.stone || 0, 4, 'stone'],
    [
      'Construa a mineradora de ferro',
      'Em Construir, busque Mineradora e posicione sobre uma jazida de minério de ferro. Custo: 4 pedras, 4 ferros e 1 engrenagem.',
      () => ironMiners().length,
      1,
      'iron'
    ],
    [
      'Abasteça a mineradora',
      'Inspecione a mineradora, abra Operações manuais e abasteça com carvão mineral. Colete mais carvão se necessário.',
      () => (ironMiners().some((m) => hasFuel(m) || m.out?.iron > 0) ? 1 : 0),
      1,
      'coal'
    ],
    [
      'Conecte a produção',
      'Compre esteiras na loja ou fabrique-as com 1 madeira e 1 ferro cada. Construa uma linha da seta de saída da mineradora até uma entrada da fornalha. Gire as esteiras para apontar ao destino.',
      () => (tutorialIronDelivered ? 1 : 0),
      1
    ],
    [
      'Produza ferro automaticamente',
      'Mantenha carvão na fornalha. Ela usará o minério que chega pelas esteiras para produzir ferro.',
      () => (tutorialIronProduced ? 1 : 0),
      1
    ],
    [
      'Venda automaticamente',
      'Localize a expedição regional no mapa. Conecte a saída da fornalha a uma entrada da expedição com esteiras. Mantenha as máquinas abastecidas e aguarde o pagamento automático.',
      () => salesByProduct.plate?.auto || 0,
      1
    ],
    [
      'Primeira encomenda da Madeireira',
      'Abra a Madeireira, desbloqueie a região se necessário, aceite uma encomenda e consulte o Guia para produzir e entregar os materiais.',
      () => (companies.some((c) => c.kind === 0 && c.completed > 0) ? 1 : 0),
      1
    ]
  ];
  let step = Math.max(0, Math.min(tasks.length, Number(tutorialStep) || 0));
  document.addEventListener('fabrikTutorialReset', () => {
    step = Math.max(0, Math.min(tasks.length, Number(tutorialStep) || 0));
    render();
  });
  function render() {
    const goal = by('achievementGoal'),
      loc = by('tutorialLocate');
    goal.hidden = step >= tasks.length;
    by('fabSkip').hidden = step >= tasks.length;
    by('fabSkip').textContent = step === tasks.length - 1 ? 'Pular objetivo' : 'Pular etapa';
    loc.dataset.resource = tasks[step]?.[4] || '';
    by('fabProgress').max = tasks.length;
    loc.hidden = !loc.dataset.resource;
    by('fabStage').textContent = 'TREINAMENTO INDUSTRIAL · ' + Math.min(step + 1, tasks.length) + '/' + tasks.length;
    by('fabProgress').value = Math.min(step, tasks.length);
    if (step >= tasks.length) {
      by('fabTask').textContent = 'Tutorial concluído! Sua indústria pode continuar crescendo.';
      by('fabHint').textContent =
        'Continue atendendo encomendas, expandindo sua indústria e descobrindo novas receitas no Guia.';
      return;
    }
    const t = tasks[step];
    if (step === tasks.length - 1) {
      goal.textContent = '🎯 Entregue sua primeira encomenda à Madeireira';
      by('fabTask').textContent = t[0];
      by('fabHint').textContent = t[1];
      if (t[2]() >= 1) advance();
      return;
    }
    let n = 0;
    try {
      n = t[2]();
    } catch (e) {}
    by('fabTask').textContent =
      step + 1 + '/' + tasks.length + ' · ' + t[0] + ' (' + Math.min(n, t[3]) + '/' + t[3] + ')';
    by('fabHint').textContent = t[1];
    goal.textContent =
      '📘 ' + (step + 1) + '/' + tasks.length + ' · ' + t[0] + ' (' + Math.min(n, t[3]) + '/' + t[3] + ') — ' + t[1];
    if (n >= t[3]) advance();
  }
  function advance() {
    if (step >= tasks.length) return;
    step++;
    tutorialStep = step;
    autosave();
    render();
  }
  by('fabSkip').onclick = advance;
  by('achievementGoal').onclick = () => {
    if (step === tasks.length - 1) {
      const c = companies.find((c) => c.kind === 0);
      if (c) {
        showCompany(c);
        return;
      }
    }
    by('fabHelp').showModal();
  };
  by('fabToggle').onclick = () => by('fabHelp').showModal();
  by('fabHelpClose').onclick = () => by('fabHelp').close();
  function label(k) {
    return I[k]?.[0] || N[k] || FLUID[k] || k;
  }
  function openGuide(term = '') {
    if (!by('fabEncyclopedia').open) by('fabEncyclopedia').showModal();
    by('fabSearch').value = term;
    search();
    by('fabResults').scrollTop = 0;
  }
  window.openIndustrialProductGuide = (k) => {
    if (I[k]) openGuide(label(k));
  };
  function guideFlow(k) {
    const root = document.createElement('div');
    root.className = 'guideFlow';
    root.cartMachines = [];
    const seen = new Set();
    function node(key, n, machine = false) {
      const b = document.createElement('button');
      b.className = 'guideNode';
      b.type = 'button';
      if (machine) b.innerHTML = toolIcon(key);
      else {
        const cv = document.createElement('canvas');
        cv.width = cv.height = 40;
        dot(key, 20, 20, 14, cv.getContext('2d'));
        b.append(cv);
      }
      const t = document.createElement('span');
      t.textContent = (n === null ? '' : n + ' × ') + label(key);
      b.append(t);
      b.onclick = () => {
        by('fabSearch').value = label(key);
        search();
      };
      return b;
    }
    function stage(key) {
      if (seen.has(key) || !R[key]) return;
      seen.add(key);
      const [inputs, out] = R[key];
      for (const ingredient of Object.keys(inputs)) stage(ingredient);
      const row = document.createElement('div');
      row.className = 'guideStage';
      const left = document.createElement('div');
      left.className = 'guideInputs';
      for (const [ingredient, n] of Object.entries(inputs)) left.append(node(ingredient, n));
      const mid = document.createElement('div');
      mid.className = 'guideMachines';
      const types = Object.keys(recipes).filter((t) => recipes[t].includes(key));
      const preferred = types.find((t) => !ELECTRIC_BASE[t]) || types[0];
      if (preferred) {
        mid.append(node(preferred, null, true));
        if (preferred === 'saw') {
          const note = document.createElement('small');
          note.textContent = '🔥 Requer combustível';
          mid.append(note);
        }
        if (C[preferred] && !isShip(preferred)) {
          const add = document.createElement('button');
          add.type = 'button';
          add.className = 'cartAdd';
          add.textContent = '+ Carrinho';
          add.onclick = () => cartAdd(preferred);
          mid.append(add);
          root.cartMachines.push(preferred);
        }
      } else mid.textContent = 'Fabricação';
      const arrow = () => {
        const a = document.createElement('span');
        a.className = 'guideArrow';
        a.textContent = '→';
        return a;
      };
      row.append(left, arrow(), mid, arrow(), node(key, out));
      root.append(row);
    }
    stage(k);
    if (root.cartMachines.length) {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'cartAdd';
      b.textContent = 'Adicionar máquinas da cadeia';
      b.onclick = () => {
        for (const t of root.cartMachines) cartAdd(t);
      };
      root.append(b);
    }
    return root;
  }
  function search() {
    const q = by('fabSearch').value.toLocaleLowerCase('pt-BR');
    const root = by('fabResults');
    root.replaceChildren();
    let keys = [...Object.keys(I), ...Object.keys(N), ...Object.keys(FLUID)]
      .filter((k) => label(k).toLocaleLowerCase('pt-BR').includes(q))
      .slice(0, 80);
    for (const k of keys) {
      const div = document.createElement('div');
      div.className = 'fabEntry';
      const title = document.createElement('b');
      title.textContent = label(k);
      const head = document.createElement('div');
      head.className = 'fabEntryHead';
      if (I[k]) {
        const c = document.createElement('canvas');
        c.width = c.height = 40;
        dot(k, 20, 20, 14, c.getContext('2d'));
        head.append(c);
      } else if (C[k]) {
        const icon = document.createElement('span');
        icon.className = 'fabMachineIcon';
        icon.innerHTML = toolIcon(k);
        head.append(icon);
      }
      head.append(title);
      if (C[k] && !isShip(k)) {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'cartAdd';
        b.textContent = '+ Carrinho';
        b.onclick = () => cartAdd(k);
        head.append(b);
      }
      div.append(head);
      if (R[k]) {
        const p = document.createElement('p');
        p.textContent =
          'Produção: ' +
          R[k][1] +
          ' unidade(s) · Máquina: ' +
          Object.keys(recipes)
            .filter((t) => recipes[t].includes(k))
            .map(label)
            .join(', ');
        div.append(p, guideFlow(k));
        for (const [ingredient, amount] of Object.entries(R[k][0])) {
          const b = document.createElement('button');
          b.textContent = amount + ' × ' + label(ingredient);
          b.onclick = () => {
            by('fabSearch').value = label(ingredient);
            search();
          };
          div.append(b);
        }
      } else if (C[k]) {
        const p = document.createElement('p');
        p.textContent = 'Construção:';
        div.append(p);
        for (const [ingredient, amount] of Object.entries(C[k])) {
          const b = document.createElement('button');
          b.textContent = amount + ' × ' + label(ingredient);
          b.onclick = () => {
            by('fabSearch').value = label(ingredient);
            search();
          };
          div.append(b);
        }
      } else {
        const p = document.createElement('p');
        p.textContent =
          k === 'naphtha'
            ? 'Produzida na refinaria de petróleo. Transporte por tubulação.'
            : 'Recurso de coleta ou material sem receita de fabricação cadastrada.';
        div.append(p);
      }
      root.append(div);
    }
    if (!keys.length) root.textContent = 'Nenhum item encontrado.';
  }
  by('fabGuide').onclick = () => {
    by('fabHelp').close();
    openGuide();
  };
  by('fabClose').onclick = () => by('fabEncyclopedia').close();
  by('fabSearch').oninput = search;
  const menu = by('gameMenu');
  if (menu) {
    const b = document.createElement('button');
    b.textContent = '📖 Guia industrial';
    b.onclick = () => {
      menu.close();
      openGuide();
    };
    menu.querySelector('.menuActions')?.append(b);
  }
  setInterval(render, 900);
  render();
})();
