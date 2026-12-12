# Harness de caracterização do FABRIK

Congela o comportamento atual do jogo para detectar regressões durante a refatoração.

## Como funciona
- Carrega `index.html` no Chrome headless.
- Substitui `Math.random` por um gerador com semente fixa e desativa `requestAnimationFrame` e `setInterval`. Assim, a única fonte de avanço é o próprio harness.
- Executa 2000 ticks por semente (1, 2, 3) com colocação e remoção de peças aleatórias, mas reprodutíveis, usando as funções reais do jogo (`valid`, `install`, `make`, `detach`, `tick`).
- A cada 200 ticks grava um checksum (FNV-1a + tamanho) do `snapshot()`, que é o próprio save do jogo.
- Testa o round-trip de save/load.

## Uso
    python3 tests/run.py --record   # regrava baseline.json (só quando a mudança for intencional)
    python3 tests/run.py --check    # compara com a baseline; sai com código 1 se houver divergência
    python3 tests/sweep.py 1 15     # round-trip de save em 15 sementes
    python3 tests/test_ship_reload.py          # regressão: navio em expedição não reaparece ao carregar
    python3 tests/test_autosave_electric.py    # regressão: autosave com máquina elétrica em andamento
    python3 tests/test_stuck_tab_update.py <caminho_versao_antiga>   # aba antiga não consegue atualizar; exportação deve carregar na nova
    python3 tests/test_expedition_rule.py      # uma expedição regional por região; colocação manual recusada; save antigo
    python3 tests/test_cross_version_load.py <versao_antiga>   # save real de versão antiga carrega na atual
    python3 tests/diagnose_roundtrip.py 8      # diferenças de estado após load para uma semente
    FABRIK_URL=file:///caminho/index.html python3 tests/run.py --check   # testar outra versão

## Estado atual
- Baseline gravada a partir da 0.44.7.
- Execuções repetidas são determinísticas (duas checagens consecutivas: MATCH).
- Round-trip: passa em todas as sementes testadas (1 a 15).
- Baseline da 0.44.9: recalculada. Mudança intencional: a expedição comum (`ship`) saiu do jogo e a expedição regional não pode ser construída.

## Histórico de correções durante a caracterização
Na semente 3, o primeiro `load` de um estado jogado move as entradas de estruturas de múltiplas células
(`part` com `owner`, `shiplarge`). Exemplo: `grid[1050].1.owner` passa de 11446 para 11415.
Isso também acontece no commit `443877a` (0.44.4), ou seja, é anterior à 0.44.5.
Corrigido na 0.44.7 (causa: `regionalExpeditions()` no carregamento). Ver `test_ship_reload.py`.

## Limitações
- Não cobre a interface nem as interações de mouse; cobre a lógica de simulação e o save.
- Não cobre cenários escritos à mão (esteiras específicas, energia com geradores, megaprojeto). Eles devem ser adicionados aos poucos.
- Um checksum igual é forte evidência de equivalência, mas não substitui o teste manual de partida.
