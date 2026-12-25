# Tarefa 04.3 — Contratos simultâneos, prioridades e cancelamento

**Estado: aprovada e mesclada (PR #67).** A próxima tarefa ainda não foi definida.

## Objetivo
Vários contratos ativos por empresa, com fila de prioridade, distribuição correta das entregas e cancelamento voluntário.

## Referências
CLAUDE.md; ESTADO-ATUAL.md; TESTES.md; RELATORIO-FASE-04.3.md; documento 03 (§§ 3 a 6).

## Fora do escopo
Histórico comercial, conteúdo narrativo, novas empresas e rebalanceamento geral. Também 2D e Agro.

## Aceitação
- Contratos comuns, urgentes, recorrentes e do capítulo coexistem, sem limite.
- Cada item entregue conta e é pago uma única vez, por esteira ou do inventário.
- Prioridade configurável entre contratos e, na TIMBER, entre contratos e venda.
- Cancelar custa pouca reputação e preserva os pagamentos.
- Atraso de urgente custa reputação, sem multa.
- Saves anteriores convertidos sem perda. `npm test` sem falhas.
