// Leitura do estado da partida para o modo 3D (somente leitura).
// Carregado apenas com ?3d=1 na URL. Não altera o estado, o save nem a simulação.
(function () {
  // Painel de diagnóstico visível no celular (rodapé da tela).
  const painel = document.createElement('div');
  painel.id = 'painel3d';
  painel.style.cssText = 'position:fixed;left:0;right:0;bottom:0;z-index:9999;background:#000d;color:#9f9;font:11px monospace;padding:4px 6px;max-height:28vh;overflow:auto;pointer-events:none;white-space:pre-wrap';
  document.body.appendChild(painel);
  window.fabrik3dLog = (m) => { painel.textContent += m + '\n'; };
  window.fabrik3dLog('[3D] painel de diagnóstico ativo');
  window.addEventListener('error', (e) => window.fabrik3dLog('ERRO: ' + (e.message || e)));
  window.addEventListener('unhandledrejection', (e) => window.fabrik3dLog('ERRO promessa: ' + (e.reason && e.reason.message || e.reason)));
  function lerEstado() {
    if (typeof grid === 'undefined' || !grid) return null;
    const contagem = {};
    let itens = 0;
    const total = (typeof W === 'number' && typeof H === 'number') ? W * H : grid.length;
    for (let i = 0; i < total; i++) {
      const c = grid[i];
      if (!c) continue;
      contagem[c.type] = (contagem[c.type] || 0) + 1;
      if (c.item) itens++;
    }
    return { largura: W, altura: H, estruturas: contagem, itensNoMapa: itens };
  }
  window.fabrik3dLer = function () {
    const estado = lerEstado();
    console.info('[3D] estado lido (somente leitura):', estado);
    return estado;
  };
})();
