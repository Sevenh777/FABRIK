# Tarefa 04.2 — Contratos urgentes e recorrentes

**Estado: implementada, aguardando aprovação.** A próxima tarefa ainda não foi definida.

## Objetivo
Contratos urgentes, com prazo em tempo de simulação, e recorrentes, com ciclos renovados automaticamente.

## Referências
CLAUDE.md; ESTADO-ATUAL.md; TESTES.md; RELATORIO-FASE-04.2.md; documento 03 (§§ 3, 5, 6 e 10).

## Fora do escopo
Vários contratos por empresa, cancelamento, prioridades, histórico e multas. Também 2D e Agro.

## Aceitação
- Urgente paga 30% a mais e, vencido, preserva parcelas sem bônus nem reputação.
- Recorrente paga cada ciclo uma vez, sem acelerar períodos, e a renovação pode ser desligada.
- Prazos, ciclos e pagamentos sobrevivem ao save.
- Contratos comuns, especiais e antigos inalterados.
- `npm test` sem falhas.
