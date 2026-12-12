const dockMenu = $('gameMenu'),
  dockButtons = { hand: $('dockHand'), inspect: $('dockInspect'), move: $('dockMove'), remove: $('dockRemove') };
$('manualClose').onclick = () => $('manualDialog').close();
function dockSync() {
  for (const [k, b] of Object.entries(dockButtons))
    b.classList.toggle('active', tool === k || (k === 'move' && tool === 'groupmove'));
  $('dockBuild').classList.toggle('active', !!C[tool]);
}
function dockChoose(k) {
  choose(k);
  dockSync();
  if (k === 'inspect') {
    inspect();
  } else if (k !== 'hand' && k !== 'move') {
    sel = -1;
    inspect();
  }
}
$('dockBuild').onclick = () => {
  setBuildMode('structures');
  showCategory(Object.keys(buildGroups).find((k) => buildGroups[k].includes(tool)) || 'Extração');
  $('catalog').showModal();
  refreshCraft();
};
$('dockHand').onclick = () => {
  dockChoose('hand');
  sel = -1;
  inspect();
};
$('dockInspect').onclick = () => dockChoose('inspect');
$('dockMove').onclick = () => {
  if (group.length) {
    choose('groupmove');
    msg('Escolha o destino do grupo');
  } else dockChoose('move');
};
$('dockRemove').onclick = () => {
  if (group.length) deleteSelectedGroup();
  else dockChoose('remove');
};
$('dockMenu').onclick = () => dockMenu.showModal();
$('menuClose').onclick = () => dockMenu.close();
let inventoryMode = 'materials';
function refreshInventory() {
  const q = catalogNormalize($('inventorySearch').value);
  let count = 0;
  for (const [k, node] of inventoryNodes) {
    const visible =
      (inv[k] > 0 || ['wood', 'stone', 'coal', 'iron', 'copper', 'plate'].includes(k)) &&
      catalogNormalize(label(k)).includes(q);
    node.item.style.display = visible ? '' : 'none';
    if (visible && inventoryMode === 'materials') count++;
  }
  const root = $('inventoryEquipment');
  root.replaceChildren();
  if (inventoryMode === 'equipment')
    for (const k of Object.keys(C)) {
      if (!(kit[k] > 0) || !catalogNormalize(label(k)).includes(q)) continue;
      const item = document.createElement('div');
      item.className = 'item';
      const icon = document.createElement('span');
      icon.innerHTML = toolIcon(k);
      const name = document.createElement('span');
      name.textContent = label(k);
      const qty = document.createElement('b');
      qty.textContent = kit[k];
      item.append(icon, name, qty);
      root.append(item);
      count++;
    }
  $('inv').hidden = inventoryMode !== 'materials';
  root.hidden = inventoryMode !== 'equipment';
  $('inventoryEmpty').hidden = count > 0;
}
function openInventory() {
  if ($('gameMenu').open) $('gameMenu').close();
  $('inventorySearch').value = '';
  refreshInventory();
  if (!$('inventoryDialog').open) $('inventoryDialog').showModal();
}
$('sideInventory').onclick = openInventory;
$('menuInventory').onclick = openInventory;
$('inventoryClose').onclick = () => $('inventoryDialog').close();
$('inventorySearch').oninput = refreshInventory;
$('inventoryMode').onclick = (e) => {
  const b = e.target.closest('[data-mode]');
  if (!b) return;
  inventoryMode = b.dataset.mode;
  for (const x of $('inventoryMode').children) x.classList.toggle('active', x === b);
  refreshInventory();
};

function menuGo(fn) {
  dockMenu.close();
  fn();
}
$('menuIndicators').onclick = () => menuGo(() => $('indicatorsOpen').click());
$('menuEnergy').onclick = () =>
  menuGo(() => {
    $('energyDialog').showModal();
    renderEnergy();
  });
$('energyClose').onclick = () => $('energyDialog').close();
$('energyNetwork').onchange = renderEnergy;
$('energyApply').onclick = setEnergyLimits;
setInterval(() => {
  if ($('energyDialog').open) renderEnergy();
}, 1000);
$('menuProject').onclick = () =>
  menuGo(() => {
    renderProject();
    $('projectDialog').showModal();
  });
$('projectClose').onclick = () => $('projectDialog').close();
$('menuContracts').onclick = () =>
  menuGo(() => {
    renderContracts();
    $('contractsDialog').showModal();
  });
$('contractClose').onclick = () => $('contractsDialog').close();
$('menuShop').onclick = () => menuGo(() => openLegacy('shop'));
$('menuFullscreen').onclick = () => menuGo(() => $('full').click());
$('menuPause').onclick = () => menuGo(() => $('pause').click());
$('menuSave').onclick = () => menuGo(() => openLegacy('save'));
$('menuRegions').onclick = () => menuGo(() => openLegacy('regions'));

let shopFilter = 'all',
  shopMode = 'buy';
const shopCards = new Map();
function shopNorm(v) {
  return String(v)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}
function renderShop() {
  const q = shopNorm($('shopSearch').value),
    grid = $('shopGrid'),
    keys = [...new Set([...Object.keys(I), ...Object.keys(C).filter((k) => !isShip(k))])];
  const score = (k) => {
    const n = shopNorm(label(k));
    return !q ? 0 : n === q ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : 3;
  };
  const list = keys
    .filter(
      (k) =>
        (!q || shopNorm(label(k)).includes(q)) &&
        (shopMode === 'sell'
          ? !!I[k] && (inv[k] || 0) > 0
          : shopFilter === 'all' || (shopFilter === 'items' ? !!I[k] : !!C[k]))
    )
    .sort((a, b) => score(a) - score(b) || label(a).localeCompare(label(b), 'pt-BR'));
  for (const k of list) {
    let card = shopCards.get(k);
    if (!card) {
      const b = document.createElement('button');
      b.type = 'button';
      if (C[k]) b.innerHTML = toolIcon(k);
      else {
        const c = document.createElement('canvas');
        c.width = c.height = 64;
        dot(k, 32, 32, 20, c.getContext('2d'));
        const im = document.createElement('img');
        im.src = c.toDataURL();
        im.alt = '';
        b.append(im);
      }
      const name = document.createElement('span'),
        info = document.createElement('small');
      name.textContent = label(k);
      b.append(name, info);
      b.onclick = () => {
        $('product').value = k;
        shopTradeView(true);
        $('tradeQty').value = 1;
        refresh();
        refreshShop();
      };
      card = { b, info };
      shopCards.set(k, card);
    }
    grid.append(card.b);
  }
  for (const [k, c] of shopCards) c.b.hidden = !list.includes(k);
  $('shopEmpty').hidden = list.length > 0;
  $('shopEmpty').textContent = q
    ? 'Nenhum produto encontrado.'
    : shopMode === 'sell'
      ? 'Nenhum produto disponível para venda.'
      : 'Nenhum produto disponível.';
  grid.scrollTop = 0;
  refreshShop();
}
function refreshShop() {
  if (!$('cartPanel').hidden) renderCart();
  const selected = $('product').value;
  if (!$('shopTrade').hidden) {
    const stock = (C[selected] ? kit[selected] : inv[selected]) || 0,
      n = Math.max(1, Math.floor(Number($('tradeQty').value) || 1)),
      bp = buyprice(selected),
      sp = price(selected);
    setText($('shopStock'), 'Estoque: ' + stock + ' un');
    setText(
      $('shopBuyPrice'),
      '$' +
        bp +
        (market.retailPressure(selected) > 0.005
          ? ' · demanda +' + Math.round(market.retailPressure(selected) * 100) + '%'
          : '')
    );
    setText($('shopSellPrice'), '$' + sp);
    setText($('bc'), 'Comprar · $' + buyTotal(selected, n));
    setText($('sc'), 'Vender · $' + n * sp);
    $('bc').disabled = buyTotal(selected, n) > cash;
    $('sc').disabled = n > stock;
  }
  setText($('shopSelected'), label(selected));
  for (const [k, c] of shopCards) {
    setActive(c.b, !$('shopTrade').hidden && k === selected);
    setText(c.info, '$' + (shopMode === 'sell' ? price(k) : buyprice(k)) + ' · ×' + ((C[k] ? kit[k] : inv[k]) || 0));
    if (shopMode === 'sell' && !(inv[k] > 0)) c.b.hidden = true;
  }
}
function shopTradeView(open) {
  $('bc').hidden = shopMode === 'sell';
  $('sc').hidden = shopMode === 'buy';
  $('shopBuyPrice').parentElement.hidden = shopMode === 'sell';
  $('shopSellPrice').parentElement.hidden = shopMode === 'buy';
  const panel = $('shopTrade').parentElement;
  panel.classList.toggle('trading', open);
  $('shopTrade').hidden = !open;
  $('legacyDialog').scrollTop = 0;
  panel.scrollTop = 0;
}
$('shopTradeClose').onclick = () => {
  shopTradeView(false);
  renderShop();
};
$('tradeQty').oninput = refreshShop;
$('shopMinus').onclick = () => {
  $('tradeQty').value = Math.max(1, qty($('tradeQty')) - 1);
  refreshShop();
};
$('shopPlus').onclick = () => {
  $('tradeQty').value = Math.min(Number.MAX_SAFE_INTEGER, qty($('tradeQty')) + 1);
  refreshShop();
};
$('shopMax').onclick = () => {
  const k = $('product').value;
  $('tradeQty').value = Math.max(1, shopMode === 'buy' ? affordable(k) : inv[k] || 0);
  refreshShop();
};
$('sideShop').onclick = () => openLegacy('shop');
$('shopSearch').oninput = renderShop;
$('shopMode').onclick = (e) => {
  const b = e.target.closest('[data-mode]');
  if (!b) return;
  shopMode = b.dataset.mode;
  for (const x of $('shopMode').children) setActive(x, x === b);
  $('shopTabs').hidden = shopMode === 'sell';
  $('shopSearch').placeholder =
    shopMode === 'sell' ? 'Pesquisar no inventário...' : 'Pesquisar materiais ou máquinas...';
  $('shopSearch').value = '';
  shopTradeView(false);
  renderShop();
};
$('shopTabs').onclick = (e) => {
  const b = e.target.closest('[data-filter]');
  if (!b) return;
  shopFilter = b.dataset.filter;
  for (const x of $('shopTabs').children) setActive(x, x === b);
  renderShop();
};
function openLegacy(id) {
  if (id === 'shop') cartView(false);
  if (id === 'shop') {
    shopTradeView(false);
    renderShop();
  }
  document.querySelectorAll('#legacyDialog .legacyPanel').forEach((p) => {
    p.hidden = p.dataset.panel !== id;
  });
  if (!$('legacyDialog').open) $('legacyDialog').showModal();
}
$('legacyClose').onclick = () => $('legacyDialog').close();
