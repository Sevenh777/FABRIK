# Tarefa 05.2 — Desgaste e eficiência das máquinas

**Estado: implementada, aguardando revisão e aprovação do proprietário.** Não mesclada. A Fase 05.3 (manutenção) depende de autorização.

## Objetivo
Dar a cada máquina uma integridade própria, que cai com o trabalho e reduz a eficiência, com falhas temporárias, painel de condição e reparo provisório. A condição é comunicada só pela interface.

## Referências
CLAUDE.md; ESTADO-ATUAL.md; TESTES.md; RELATORIO-FASE-05.2.md; documento 10, seções 5 a 8 (26 decisões aprovadas).

## Fora do escopo
Representação visual do desgaste, manutenção definitiva, narrativa, tutorial, animações e as demais etapas da Fase 05. Também 2D e Agro.

## Aceitação
- As 26 decisões do documento 10 atendidas, sem alterar as 22 de energia.
- Nenhum desgaste em ociosidade, apagão ou com o jogo fechado.
- Desmontar, reinstalar, copiar, converter ou recarregar não recupera a máquina.
- Falhas preservam materiais e progresso; o reparo cobra uma vez.
- Saves da 0.3.102 abrem com tudo em 100%.
- Desgaste calculado por tick; modelos e custo de renderização iguais com máquinas novas ou gastas.
- `npm test` sem falhas.

## Para o proprietário decidir
- As interpretações da seção 6 do documento 10.
- Os valores provisórios da seção 7.
