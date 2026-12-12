
const industrialCart = new Map();
function cartCount() {
  return [...industrialCart.values()].reduce((a, b) => a + b, 0);
}
function cartLabels() {
  setText($('shopCartButton'), 'Carrinho (' + cartCount() + ')');
  setText($('guideCartButton'), 'Carrinho (' + cartCount() + ') · Loja');
}
function cartAdd(k, n = 1) {
  if (!C[k] || isShip(k)) return;
  const q = Math.min(9999, (industrialCart.get(k) || 0) + n);
  if (q > 0) industrialCart.set(k, q);
  else industrialCart.delete(k);
  cartLabels();
  if (!$('cartPanel').hidden) renderCart();
}
function cartView(open) {
  const p = $('cartPanel');
  p.hidden = !open;
  p.parentElement.classList.toggle('cartOpen', open);
  if (open) {
    shopTradeView(false);
    renderCart();
  }
}
function renderCart() {
  const p = $('cartPanel');
  p.replaceChildren();
  let total = 0;
  for (const [k, n] of industrialCart) {
    const cost = buyTotal(k, n);
    total += cost;
    const row = document.createElement('div');
    row.className = 'cartRow';
    const icon = document.createElement('span');
    icon.innerHTML = toolIcon(k);
    const name = document.createElement('span');
    name.textContent = label(k) + ' · $' + cost;
    const minus = document.createElement('button'),
      plus = document.createElement('button'),
      q = document.createElement('span');
    minus.textContent = '−';
    plus.textContent = '+';
    q.textContent = n;
    minus.onclick = () => cartAdd(k, -1);
    plus.onclick = () => cartAdd(k);
    row.append(icon, name, minus, q, plus);
    p.append(row);
  }
  const summary = document.createElement('p');
  summary.textContent = 'Total: $' + total + ' · Saldo: $' + cash;
  p.append(summary);
  const buy = document.createElement('button');
  buy.textContent = 'Comprar tudo';
  buy.disabled = !industrialCart.size || !Number.isFinite(total) || total > cash;
  buy.onclick = () => {
    const lines = [...industrialCart];
    if (!lines.length || lines.some(([k, n]) => !C[k] || isShip(k) || !Number.isSafeInteger(n) || n < 1)) return;
    const amount = lines.reduce((a, [k, n]) => a + buyTotal(k, n), 0);
    if (!Number.isFinite(amount) || amount > cash) {
      renderCart();
      return;
    }
    cash -= amount;
    for (const [k, n] of lines) {
      kit[k] = (kit[k] || 0) + n;
      market.recordPurchase(k, n);
    }
    industrialCart.clear();
    cartLabels();
    autosave();
    refresh();
    renderCart();
    msg('Compra concluída');
  };
  const back = document.createElement('button');
  back.textContent = 'Voltar ao catálogo';
  back.onclick = () => {
    cartView(false);
    renderShop();
  };
  p.append(buy, back);
}
$('shopCartButton').onclick = () => cartView($('cartPanel').hidden);
$('guideCartButton').onclick = () => {
  $('fabEncyclopedia').close();
  openLegacy('shop');
  cartView(true);
};
cartLabels();
