# Em alta — LAB 0.3.133

**Data:** 28/12/2026. **Versão anterior:** 0.3.132. **Branch:** `claude/gifted-lamport-dm5yo7`. **Situação:** aguardando aprovação; não mesclado. Base: `PROPOSTA-SIMPLIFICACAO.md`, item 6B, e `REVISAO-SIMPLIFICACAO.md`.

## Regra
- Começa com 3 produtos diferentes vendidos. Um aviso curto aparece uma única vez.
- A cada dia do jogo (12 minutos), 2 produtos pagam 50% a mais: um que o jogador já fabricou e um que ainda não. Se já fabricou todos, os dois são conhecidos.
- O produto novo é escolhido entre os que ele consegue fazer com o que tem; se não houver, entre os que as empresas já lhe vendem a máquina.
- A troca é à meia-noite do relógio do jogo. Os produtos da véspera só voltam se não houver outra opção.
- Vale para venda na empresa, por esteira e pela Expedição. Encomendas não mudam.
- Na tela, só uma seta verde no ícone: guia, venda, lista de compra da empresa e inventário.

## Balanceamento
Simulação de 20 dias do jogo, com cada produto vendido à metade da capacidade do mercado. Só receita, sem custos nem prêmios separados:

| Produtos | Sem Em alta | Com Em alta | Ganho | Estocar e só vender em alta |
|---|---|---|---|---|
| 3 | R$ 1.696/min | R$ 1.987/min | +17% | R$ 1.704/min |
| 5 | R$ 2.923/min | R$ 3.166/min | +8% | R$ 1.938/min |
| 10 | R$ 6.659/min | R$ 6.935/min | +4% | R$ 2.694/min |
| 20 | R$ 20.306/min | R$ 20.706/min | +2% | R$ 3.599/min |

- Ajuda mais no começo e pesa pouco depois. Vender sempre rende mais que estocar.
- A tabela não inclui o ganho de passar a fabricar o produto novo do dia.
- Vender muito continua derrubando o preço, na mesma medida.
- Comprar de uma empresa para revender em alta não dá lucro, nem com o maior desconto e o preço no teto.
- Nenhum outro preço foi alterado.

## Técnico
- Novo: `trends-001.js`. Parâmetros: `trendRules`, em `economy-001.js`. Alterados: `fabrik-regiao-043.js` (o bônus entra só no preço de venda) e `construcao-01.html`.
- Save: campo opcional `trends` (dia e produtos). Recarregar não sorteia de novo. Se faltar ou estiver estragado, o save abre e o jogo sorteia outra vez.

## Testes
- Novo `tests/em-alta.mjs`, 7 testes. Suíte: 87 arquivos, 87 aprovados.
- Saves gerados pelo código das versões 0.3.124, 0.3.125, 0.3.127, 0.3.128 e 0.3.129, com tanques, abrem.
- Chromium em 412×915: aviso, guia, venda, inventário, recarga e troca do dia com a tela aberta, sem erros.
- Não testado em aparelho físico.

## Pendente, a decidir pelo proprietário
Prêmios por 20 produtos e por todos os produtos vendidos. O total real é 68, não 39.
