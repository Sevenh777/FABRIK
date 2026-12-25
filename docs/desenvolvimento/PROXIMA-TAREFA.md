# Tarefa 05.6 — Integração final da infraestrutura industrial

**Estado: não iniciada.** Depende das decisões de design e da autorização do proprietário.

## Objetivo
Fechar a Fase 05 fazendo energia, desgaste, manutenção e armazenamento funcionarem bem em conjunto, a partir da `main` LAB 0.3.105, em branch própria.

## Referências
CLAUDE.md; ESTADO-ATUAL.md; TESTES.md; relatórios das Fases 05.1 a 05.4; documento 10; roadmap, seção 4.

## Já decidido
- A Fase 05.5 (logística e evolução das esteiras) está adiada, sem data.
- A logística atual fica preservada integralmente: esteiras, braços, divisores, combinadores, túneis e tubos.
- A vazão dos armazéns não muda nesta etapa (documento 10, decisões 141 a 144).

## A definir pelo proprietário
- O que a integração deve entregar: só correções e ajustes entre os sistemas ou também interface comum, como um painel único da infraestrutura.
- Quais parâmetros provisórios das Fases 05.1 a 05.4 podem ser recalibrados.
- Se jazidas finitas e expansão, previstas no roadmap para a Fase 05, entram na 05.6 ou ficam para outra etapa.

## Fora do escopo
Evolução das esteiras, vazão dos armazéns, retirada da exceção de acesso ao Depósito pelo mapa (Fase 06), narrativa e tutorial. Também 2D e Agro.

## Aceitação
A definir com as decisões da etapa. Permanentes: logística com o mesmo comportamento, saves da 0.3.105 abrem com o mesmo conteúdo, materiais se conservam e `npm test` termina sem falhas.
