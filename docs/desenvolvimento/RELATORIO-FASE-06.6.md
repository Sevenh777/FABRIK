# Relatório da Fase 06.6 — Capítulo C05, armazenamento

**Estado:** concluída, aguarda aprovação para mesclar | **Versão:** LAB 0.3.111 → 0.3.112 | **Data:** 25/12/2026
**Branch:** `claude/wizardly-newton-q8baid` | **Base:** `8ab81b3` (merge do PR #86)

## O que muda para o jogador
| 0.3.111 | 0.3.112 |
|---|---|
| Depois da venda automática, o tutorial ia direto ao pedido da TIMBER | Capítulo 5, com 9 etapas, ensina a usar o depósito antes do pedido |
| Durante o tutorial, o Depósito aceitava guardar e retirar pelo mapa | É preciso estar no Modo operacional, a até 3 células, em qualquer fase |
| Capacidade só aparecia como número no painel | Ao abrir o depósito, a instrução explica: cabem 400 UV e cada pedra ocupa 4 |
| Plano B retirava o ferro pelo mapa | A instrução leva até o depósito; botão "Ir até o depósito" |

Nada é concedido. O depósito custa as 4 madeiras de sempre e as 5 pedras voltam ao jogador. Preços, capacidades, receitas e vazões não mudaram.

## Como funciona
- **Lugar do depósito:** calculado em cada mapa, a duas células de uma das entradas da Expedição, com a direção da saída marcada. É o lugar que o pedido da TIMBER usa em seguida.
- **Equivalentes:** vale outro Depósito ou Armazém cuja saída alcance a Expedição. O que já recebe produção por esteira fica de fora, porque desligar a saída dele pararia as vendas.
- **Já feito:** madeira, pedra, depósito e pedras guardadas são reconhecidos. Retirar e usar o botão da saída são sempre ações reais.
- **Aproximação:** círculo amarelo com o alcance, distância e lado no cartão. O botão "Ir até o depósito", na ajuda, põe o jogador ao lado dele.
- **Erros tratados:** depósito girado, fora da marca ou removido; falta de madeira ou pedra; saída ligada; filtro; depósito cheio; pedra perdida pela esteira.

## Decisões de implementação, para conferência
1. **Saída automática (C05-08).** Um depósito novo já vem com a saída desativada, e a etapa passaria sem ser vista. O jogador liga e desliga o botão.
2. **Fim da exceção (decisão 26, N14).** Vale desde o começo do tutorial. Por isso o plano B (C04-21) e a entrega à TIMBER ganharam instruções de aproximação.
3. **Pedido já aceito.** Quem aceitou o pedido da TIMBER em save anterior continua na entrega, sem voltar a C05.

## Arquivos
- Novos: `training-storage-001.js` (etapas) e `tests/capitulo-armazenamento.mjs`.
- Alterados: `training-lines-001.js` (escolha do depósito), `training-logistics-001.js` (C04-21 e textos comuns), `training-script-001.js` (versão 5), `training-engine-001.js` (retirada uma função sem uso no jogo), `training-chapters-001.js`, `training-timber-intro-001.js`, `training-002.js`, `escola-industrial-001.js`, `fabrik-regiao-043.js` (fim da exceção; expõe o alcance), `construcao-01.html` e três testes.

## Saves
- O formato de `core` não mudou. Progressos das versões 1 a 4 do roteiro são convertidos, com os resultados de C01 a C04 mantidos.
- Tutorial concluído continua concluído.
- A 0.3.111 abre saves da 0.3.112 na entrega à TIMBER. De volta à 0.3.112, o capítulo C05 recomeça e reconhece o que já existe; nada da fábrica se perde.

## Testes
- Regressão completa: **71 de 71 arquivos aprovados.**
- Novo arquivo: 9 testes, com save recarregado a cada etapa, plano B, equivalentes, erros, textos nos três dispositivos e 15 mapas.
- 100 mapas sorteados com a linha de C04 pronta: em todos houve lugar para o depósito e a ligação até a Expedição funcionou.
- Navegador (Chromium): C05 inteiro com toque (360 × 640), mouse e controle simulado (640 × 400), sem erros de página. Partidas preparadas, a partir do fim de C04.
- Plano B no navegador, com toque: retirada do ferro, venda e C05 inteiro. O carvão de C04-18 foi reposto direto no save.
- Entrega à TIMBER no navegador, com toque: 10 tábuas guardadas de perto, pedido pago uma vez.
- Saves 0.3.112 → 0.3.111 → 0.3.112 em 11 posições, no núcleo e no motor: inventário e saldo iguais.

## Desempenho
Mesma partida, uma medição de 12 s em cada versão, sem outros processos.

| Medida | 0.3.111 | 0.3.112 |
|---|---|---|
| Quadros por segundo | 24,3 | 24,8 |
| Percentil 95 do quadro | 50 ms | 50 ms |
| Script por segundo | 59 ms | 57 ms |
| Memória | 64 MB | 59 MB |

Diferenças dentro da variação normal. O renderizador é por software; os valores servem para comparar, não para prever um celular.

## Limitações e pendências
- Não testado em aparelhos reais, com controle físico nem com iniciantes.
- Se o jogo for fechado no meio da retirada das pedras ou do uso do botão de saída, a etapa pede a ação de novo.
- C06 (Contratos) não foi antecipado: a entrega à TIMBER é a mesma, com o texto de aproximação.

## Documentação corrigida
ESTADO-ATUAL, PROXIMA-TAREFA, RELATORIO-FASE-06.5 e documento 11 agora registram a 06.5 como aprovada e mesclada. O documento 10 registra o fim da exceção do Depósito.
