const ACH = [
  [
    'collect',
    'Do zero',
    'Toque em Coletar e depois em uma jazida destacada. Arraste o mapa para explorar; use dois dedos para ampliar.'
  ],
  ['sale', 'Primeira venda', 'Abra Loja → Vender, escolha o recurso coletado e venda. Aguarde o pagamento.'],
  ['furnace', 'Primeira fornalha', 'Colete 5 pedras. Em Construir, escolha Fornalha e toque em terreno livre.'],
  [
    'iron',
    'Revolução metalúrgica',
    'Coloque minério de ferro e combustível na fornalha, selecione Ferro e aguarde a produção.'
  ],
  [
    'mine',
    'Era da mineração',
    'Reúna 4 pedras e 4 ferros. Em Construir → Produtos, fabrique 1 engrenagem com 2 ferros extras ou compre na Loja. Em Construir, escolha Mineradora e posicione sobre uma jazida de ferro.'
  ],
  ['extract', 'Extração automática', 'Abasteça a mineradora com combustível e aguarde a extração.'],
  [
    'belt',
    'Logística básica',
    'Conecte a saída da mineradora de ferro à entrada da fornalha com esteiras. Gire as esteiras para conduzir o minério até a fornalha.'
  ],
  [
    'gear',
    'Primeira linha industrial',
    'Abasteça a fornalha com combustível, selecione Ferro e aguarde a produção usando o minério entregue pelas esteiras.'
  ],
  ['auto', 'Indústria comercial', 'Leve um produto à expedição para vendê-lo automaticamente.'],
  ['energy', 'Haja luz', 'Conecte um painel solar ou gerador à rede elétrica para produzir energia.'],
  ['region', 'Novos horizontes', 'Compre uma região que faça divisa com seu terreno.'],
  ['project', 'Uma grande ambição', 'Conclua a primeira etapa do megaprojeto.']
];
let achievements = new Set(),
  achievementHidden = false,
  achievementTimer,
  tutorialStep = 0,
  tutorialIronDelivered = false,
  tutorialIronProduced = false,
  tutorialPan = false,
  tutorialZoom = false;
function achievementUI() {
  draw();
  if ($('achievementDialog').open) {
    $('achievementCount').textContent = achievements.size + ' de ' + ACH.length + ' concluídas';
    const list = $('achievementList');
    list.replaceChildren();
    const progress = document.createElement('progress');
    progress.className = 'achievementProgress';
    progress.max = ACH.length;
    progress.value = achievements.size;
    list.append(progress);
    for (const [id, title, hint] of ACH) {
      const p = document.createElement('div');
      p.className = 'panel achievementCard ' + (achievements.has(id) ? 'earned' : 'locked');
      const h = document.createElement('b');
      h.textContent = (achievements.has(id) ? '✓ ' : '◇ ') + title;
      const d = document.createElement('p');
      d.textContent = hint;
      p.append(h, d);
      list.append(p);
    }
  }
  $('achievementHide').hidden = true;
}
function earn(id, quiet = false) {
  if (achievements.has(id)) return;
  achievements.add(id);
  achievementUI();
  if (!quiet) {
    const t = $('achievementToast');
    t.textContent = '🏆 ' + ACH.find((a) => a[0] === id)[1];
    t.hidden = false;
    clearTimeout(achievementTimer);
    achievementTimer = setTimeout(() => (t.hidden = true), 3000);
  }
}
function achievementCheck(quiet = false) {
  const has = (t) => activeMachineIndices().some((i) => t.includes(grid[i]?.type));
  const tests = {
    sale: sold > 0,
    furnace: has(['furnace', 'electricfurnace']),
    iron: (produced.plate || 0) > 0,
    mine: has(['oilrig', 'mine', 'electricmine', 'forest', 'electricforest']),
    auto: autoSold > 0,
    region: regions.filter((r) => r.owned).length > 1,
    project: project.stage > 0
  };
  for (const [id, ok] of Object.entries(tests)) if (ok) earn(id, quiet);
}
function tutorialResource() {
  return $('tutorialLocate').dataset.resource || null;
}
function tutorialLocate() {
  const k = tutorialResource();
  if (!k) {
    msg('Siga a instrução do objetivo acima.');
    return;
  }
  const p = deposits.find((p) => p.k === k && p.n > 0 && p.cells.some((i) => unlocked(i) && !grid[i]));
  if (!p) {
    msg('Não há jazidas disponíveis no seu terreno.', true);
    return;
  }
  const i = p.cells.find((i) => unlocked(i) && !grid[i]);
  choose('hand');
  sel = -1;
  inspect();
  vx = Math.max(0, Math.min(W - cols, Math.floor((i % W) - cols / 2)));
  vy = Math.max(0, Math.min(H - rows, Math.floor(i / W - rows / 2)));
  panFractionX = panFractionY = 0;
  draw();
}
$('tutorialLocate').onclick = tutorialLocate;
function achievementOpen() {
  if ($('gameMenu').open) $('gameMenu').close();
  $('achievementDialog').showModal();
  achievementUI();
}
$('achievementGoal').onclick = () => $('fabHelp').showModal();
$('menuAchievements').onclick = achievementOpen;
$('achievementClose').onclick = () => $('achievementDialog').close();
$('achievementHide').onclick = () => {
  achievementHidden = !achievementHidden;
  achievementUI();
};
let guideProgress = [false, false, false],
  guideDismissed = false;
try {
  guideDismissed = localStorage.getItem('fabrikGuideDismissed') === '1';
} catch (e) {}
function updateGuide() {
  if (true) return;
  const steps = ['Coletar madeira', 'Construir uma mineradora', 'Vender um item na loja'];
  $('guideSteps').textContent = steps.map((t, i) => (guideProgress[i] ? '✓ ' : '○ ') + (i + 1) + '. ' + t).join('\n');
  $('guideSteps').style.whiteSpace = 'pre-line';
  $('guide').hidden = false;
}
function guideDone(i) {
  if (!guideProgress[i]) {
    guideProgress[i] = true;
    updateGuide();
  }
}
$('guideDismiss').onclick = () => {
  guideDismissed = true;
  $('guide').hidden = true;
  try {
    localStorage.setItem('fabrikGuideDismissed', '1');
  } catch (e) {
    msg('Não foi possível salvar a preferência do guia.', true);
  }
};
