# FABRIK 3D — Estado atual

Atualizado em 24/12/2026. Estado: Fases 01.1 e 01.2 mescladas; Fase 01.3 aguardando aprovação.

## Referência técnica
- Repositório: `Sevenh777/FABRIK`. Área: `laboratorio-3d/` (HTML, JavaScript, Three.js 0.160.1, sem build).
- Entrada: `laboratorio-3d/construcao-01.html`.
- Branch oficial: `main`, em `370dc2a` (merge do PR #52).
- Versão do jogo: 0.3.84 na `main` (HUD); a Fase 01.3 não a altera. O título da página (0.3.81) e o README (0.4.0) continuam divergentes.
- Parâmetros econômicos: `laboratorio-3d/economy-001.js` (proposto na Fase 01.3).
- Testes: `npm ci` e `npm test` (ver `TESTES.md`).

## Progresso
| Fase | Estado |
|---|---|
| 00 — Auditoria técnica | Concluída e aprovada (`RELATORIO-FASE-00.md`) |
| 01.1 — Ambiente de testes | Aprovada e mesclada (PR #51) |
| 01.2 — Recompensas independentes dos preços | Aprovada e mesclada (PR #52) |
| 01.3 — Parâmetros econômicos centralizados | Entregue em `lab/parametros-economicos`, aguardando aprovação |
| Economia e progressão | Pendente |
| Contratos e infraestrutura | Pendente |
| Tutorial | Pendente |
| Narrativa e cutscene | Pendente |
| Refinamento final | Pendente |

Pendente não significa inexistente no código: consultar o inventário do relatório.

## Decisões pós-auditoria (23/12/2026), não implementadas
1. Investigação em ordem livre, sem capítulos obrigatórios nem indicadores (documentos 04 e 05).
2. Recuperação com jazidas esgotadas: mecanismo a definir na implementação da economia; requisito obrigatório (01 e 07).
3. Fabricação manual só de ferramentas e componentes simples; máquinas compradas ou feitas em equipamentos especializados (02).
4. Three.js e jsdom somente como dependências de desenvolvimento e testes (implementada na Fase 01.1).

## Registro de entregas
### Fase 01.1 — Ambiente de testes (23/12/2026)
- Branch: `lab/fundacao-ambiente-testes`; base `aa1282a`; commits no pull request.
- Versão do jogo: sem alteração (tarefa técnica e documental).
- Arquivos: `package.json`, `package-lock.json`, `.nvmrc`, `.gitignore`, `tests/executar-lab3d.mjs` e documentação.
- Testes: 38 de 39 aprovados, 1 reprovado, 0 não executados.
- Saves, mecânicas, interface, 2D e Agro: sem alteração.
- Aprovação e mesclagem: aprovada e mesclada em 23/12/2026 (PR #51).

### Fase 01.2 — Recompensas independentes dos preços (23/12/2026)
- Branch: `lab/recompensas-contratos-salvos`; base `bc5fe48`; commits no pull request.
- Versão: 0.3.83 → 0.3.84.
- Arquivos: `fabrik-regiao-043.js` (validação de encomendas), `construcao-01.html` (versão e `?v=082`), `tests/recompensas-salvas.mjs` e correção do simulador em `tests/lab3d-vehicle-controls.mjs`.
- Testes: 40 de 40 aprovados.
- Saves: formato inalterado. 15 saves gerados pelo código anterior carregam de forma idêntica; carregamento conferido num navegador local (Chromium).
- Aprovação e mesclagem: aprovada e mesclada em 23/12/2026 (PR #52).

### Fase 01.3 — Parâmetros econômicos centralizados (24/12/2026)
- Branch: `lab/parametros-economicos`; base `370dc2a`; commits no pull request.
- Versão: 0.3.84, sem incremento (nenhuma alteração funcional).
- Arquivos: `economy-001.js` (novo), `fabrik-regiao-043.js`, `construcao-01.html` (`?v=083`), `tests/parametros-economicos.mjs` (novo), `tests/recompensas-salvas.mjs` e documentação.
- Centralizado: preços-base, multiplicadores de recompensa e de compra, regras e limites do mercado, pedido inicial e preços das regiões. Fórmulas, classificação dos produtos e receitas continuam no código.
- Testes: 41 de 41 aprovados. Núcleos anterior e novo idênticos em 6 partidas simuladas de 2.500 ticks, com compras, vendas, encomendas e regiões.
- Saves: formato inalterado. Saves de cada núcleo carregam no outro com o mesmo resultado; gravação e recarga conferidas no Chromium.
- Aprovação e mesclagem: pendentes.

## Pendências
- `floor`, `ceiling` e `retailMax`, em `economy-001.js`, também validam o save: estreitá-los faz saves existentes serem recusados.
- Prazos, quantidades e reputação das encomendas comuns continuam no núcleo; estavam fora do escopo da Fase 01.3.
- A recompensa do primeiro pedido de tutorial da TIMBER não é gravada no save (vem de uma constante); mudar essa constante muda o valor de um pedido já aceito.
- Saves muito antigos (0.3.6, `trainingPlanks`) não guardam preço e recebem a fórmula vigente ao carregar.
- Restrição de fabricação (decisão 3) depende de comércio para obter as primeiras máquinas e de venda manual, hoje inexistentes; o teste `campanha-sem-loja.mjs` usa a fabricação atual e precisará ser revisto.
- Repositório público: documentos de planejamento anteriores e o código já contêm segredos narrativos. Cabe ao proprietário decidir se isso é aceitável.
