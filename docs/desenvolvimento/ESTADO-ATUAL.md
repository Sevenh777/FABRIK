# FABRIK 3D — Estado atual

Atualizado em 23/12/2026. Estado: auditoria aprovada; ambiente de testes aguardando aprovação.

## Referência técnica
- Repositório: `Sevenh777/FABRIK`. Área: `laboratorio-3d/` (HTML, JavaScript, Three.js 0.160.1, sem build).
- Entrada: `laboratorio-3d/construcao-01.html`.
- Branch oficial: `main`, em `aa1282a` na auditoria.
- Versão do jogo: divergente no código (0.3.83 no HUD, 0.3.81 no título, 0.4.0 no README). Não alterada.
- Testes: `npm ci` e `npm test` (ver `TESTES.md`), após a mesclagem da Fase 01.1.

## Progresso
| Fase | Estado |
|---|---|
| 00 — Auditoria técnica | Concluída e aprovada (`RELATORIO-FASE-00.md`) |
| 01.1 — Ambiente de testes | Entregue em `lab/fundacao-ambiente-testes`, aguardando aprovação e mesclagem |
| 01.2 — Recompensas independentes dos preços | Aguardando autorização |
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
- Aprovação e mesclagem: pendentes.

## Pendências
- `tests/lab3d-vehicle-controls.mjs` reprovado por simulador de página desatualizado (ver `TESTES.md`).
- Restrição de fabricação (decisão 3) depende de comércio para obter as primeiras máquinas e de venda manual, hoje inexistentes; o teste `campanha-sem-loja.mjs` usa a fabricação atual e precisará ser revisto.
- Repositório público: documentos de planejamento anteriores e o código já contêm segredos narrativos. Cabe ao proprietário decidir se isso é aceitável.
