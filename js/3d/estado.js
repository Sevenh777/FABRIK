// Leitura do estado da partida para o modo 3D (somente leitura).
// Carregado apenas com ?3d=1 na URL. Não altera o estado, o save nem a simulação.
(function () {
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
