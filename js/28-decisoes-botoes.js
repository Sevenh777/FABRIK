
document.getElementById('fabrikDecisionYes').onclick = commitDecision;
document.getElementById('fabrikDecisionNo').onclick = clearDecision;
(function () {
  const dlg = document.createElement('dialog');
  dlg.id = 'visualSelector';
  dlg.style.cssText =
    'width:min(92vw,460px);max-height:85vh;padding:12px;background:#202d31;color:#e4ece8;border:1px solid #697b77;border-radius:12px;z-index:9999';
  dlg.innerHTML =
    '<div style="display:flex;align-items:center;gap:8px"><strong style="flex:1">Selecionar opção</strong><button type="button" data-close>✕</button></div><input type="search" placeholder="Pesquisar..." style="box-sizing:border-box;width:100%;margin:10px 0;padding:10px;background:#152226;color:#fff;border:1px solid #657772;border-radius:6px"><div data-options style="display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:6px;max-height:55vh;overflow:auto"></div>';
  document.body.append(dlg);
  const search = dlg.querySelector('input'),
    list = dlg.querySelector('[data-options]');
  let source = null;
  const norm = (t) =>
    String(t)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase();
  function render() {
    list.replaceChildren();
    if (!source) return;
    const q = norm(search.value);
    for (const o of source.options) {
      if (o.hidden || !norm(o.textContent).includes(q)) continue;
      const b = document.createElement('button');
      b.type = 'button';
      b.disabled = o.disabled;
      b.style.cssText =
        'min-height:62px;display:flex;align-items:center;gap:8px;text-align:left;padding:8px;border:1px solid ' +
        (o.selected ? '#e2bf78' : '#526663') +
        ';background:' +
        (o.selected ? '#405448' : '#293a3e') +
        ';border-radius:7px;color:#e4ece8';
      if (I[o.value]) {
        const c = document.createElement('canvas');
        c.width = c.height = 40;
        c.style.cssText = 'width:32px;height:32px;flex:none';
        dot(o.value, 20, 20, 13, c.getContext('2d'));
        b.append(c);
      } else if (C[o.value]) {
        const icon = document.createElement('span');
        icon.style.cssText = 'width:32px;flex:none';
        icon.innerHTML = toolIcon(o.value);
        b.append(icon);
      }
      const t = document.createElement('span');
      t.textContent = o.textContent;
      b.append(t);
      b.onclick = () => {
        const target = source;
        target.selectedIndex = o.index;
        source = null;
        dlg.close();
        target.dispatchEvent(new Event('input', { bubbles: true }));
        target.dispatchEvent(new Event('change', { bubbles: true }));
      };
      list.append(b);
    }
    if (!list.children.length) list.textContent = 'Nenhuma opção encontrada.';
  }
  function open(el) {
    if (dlg.open || el.disabled || el.multiple || el.size > 1) return;
    source = el;
    search.value = '';
    render();
    if (!dlg.open) dlg.showModal();
    search.blur();
  }
  // Open only on completed click: opening a modal during pointerdown can retarget pointerup on mobile.
  document.addEventListener(
    'click',
    (e) => {
      const el = e.target.closest?.('select');
      if (!el || el.disabled || el.multiple || el.size > 1) return;
      e.preventDefault();
      e.stopPropagation();
      if (!dlg.open) open(el);
    },
    true
  );
  document.addEventListener(
    'keydown',
    (e) => {
      const el = e.target.closest?.('select');
      if (
        el &&
        !el.disabled &&
        !el.multiple &&
        el.size <= 1 &&
        ['Enter', ' ', 'ArrowDown', 'ArrowUp'].includes(e.key)
      ) {
        e.preventDefault();
        open(el);
      }
    },
    true
  );
  search.oninput = render;
  dlg.querySelector('[data-close]').onclick = () => dlg.close();
  dlg.addEventListener('close', () => {
    if (!dlg.open) source = null;
  });
})();
