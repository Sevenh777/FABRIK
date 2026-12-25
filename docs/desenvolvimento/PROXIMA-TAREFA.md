# Tarefa 05.5 — Logística e evolução das esteiras

**Estado: não iniciada.** Depende das decisões de design e da autorização do proprietário.

## Objetivo
Evoluir as esteiras e a logística física da fábrica, a partir da `main` LAB 0.3.105, em branch própria.

## Referências
CLAUDE.md; ESTADO-ATUAL.md; TESTES.md; RELATORIO-FASE-05.4.md; documento 10, seções 13 a 16.

## Já decidido
- Reavaliar a vazão do Armazém Inteligente considerando a evolução das esteiras (documento 10, decisão 140).
- Transferências continuam só físicas ou manuais (decisão 106).

## Situação atual
- Uma esteira cheia leva 75 unidades por minuto.
- Cada porta do Armazém Inteligente também está limitada a 75 por minuto (225 no total de entradas e 225 no de saídas). Com esteiras mais rápidas, a porta passa a ser o gargalo.
- Limites por minuto das demais estruturas, entrada / saída: Depósito 150 / 150; Armazém Industrial e Silo 225 / 200.
- Os limites ficam em `laboratorio-3d/storage-rules-001.js`.

## A definir pelo proprietário
- Categorias de esteira, velocidades, custos e forma de desbloqueio.
- Se as esteiras evoluem no lugar e se consomem energia ou sofrem desgaste.
- O que mais entra em logística além das esteiras.
- Nova vazão do Armazém Inteligente e, se for o caso, das demais estruturas.

## Fora do escopo
Retirada da exceção de acesso ao Depósito pelo mapa (Fase 06), narrativa e tutorial. Também 2D e Agro.

## Aceitação
A definir com as decisões da fase. Permanentes: saves da 0.3.105 abrem com o mesmo conteúdo, materiais se conservam e `npm test` termina sem falhas.
