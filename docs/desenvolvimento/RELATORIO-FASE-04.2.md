# Fase 04.2 — Contratos urgentes e recorrentes

**Estado:** aprovada e mesclada (PR #66) | **Versão:** LAB 0.3.96 → 0.3.97 | **Data:** 24/12/2026
**Branch:** `claude/awesome-euler-cxg3zy` | **Base:** `a497d10` | **Commit do código:** `85bcbc7`

## O que mudou
| | Urgente | Recorrente |
|---|---|---|
| Recompensa | 30% acima da comum | Igual à comum, por ciclo |
| Pagamento | Proporcional, mais 10% na conclusão | Proporcional, mais 10% por ciclo concluído |
| Reputação | Na conclusão | Em cada ciclo concluído |
| Tempo | Prazo de cerca de 9 a 28 min para 20 itens | Ciclo de cerca de 13 a 90 min para 80 itens |
| Se o tempo acaba | Encerra, mantém o que foi pago | Encerra, mantém o que foi pago |
| Disponível | Produtos já fabricados pelo jogador | O mesmo, com reputação 75 na empresa |

- **Tempo:** cresce com a quantidade e com o tempo de fabricação do item. Conta só com o jogo rodando.
- **Renovação:** automática, com botão para desativar. Entre dois ciclos, o botão encerra o contrato na hora.
- **Interface:** tempo restante no painel da empresa, em cor de alerta no fim. No mapa, uma etiqueta mostra o urgente mais próximo de vencer e abre o painel.
- **Configuração:** tudo em `contractTypes`, em `economy-001.js`.

## Proteções
- Concluir um ciclo cedo não antecipa o seguinte: a renda é limitada a um lote por período.
- Entre ciclos, a empresa não recebe entregas. Na TIMBER, o excedente segue para a venda de mercado.
- Recarregar não estende prazo nem repete pagamento, bônus ou reputação.
- A carga que já entrou na doca conta, mesmo no último instante.

## Testes
- Suíte: 54 de 54 arquivos. O novo `contratos-prazo.mjs` tem 16 testes nas cinco empresas.
- Comparação com a 0.3.96: três contratos aceitos e duas ofertas em aberto, 600 ticks iguais.
- Chromium em tela de celular: aceite, prazo, vencimento, ciclo e encerramento em retrato; etiqueta também em paisagem. Sem erros.
- Não testado: aparelho físico, controle, iniciantes e partida longa.

## Riscos
- **Voltar à 0.3.96:** ela abre o save, mas ignora prazos e ciclos. O urgente fica sem prazo e o recorrente termina no primeiro ciclo.
- Itens longos têm prazos longos: 180 módulos de controle dão cerca de 3 horas.
- Um recorrente ocupa a única vaga da empresa enquanto durar, inclusive para a encomenda do capítulo do Éter. Concluir um ciclo já conta para o capítulo.

## Decisões pendentes
1. **Multa no atraso:** o documento 03 previa multa e perda de reputação em urgentes. Segui o pedido desta fase, sem penalidade. Atualizar o documento?
2. **Reputação 75 para recorrentes:** é o valor que a tela da TIMBER já anunciava. Manter?
3. **Frequência:** 25% das ofertas urgentes e 35% recorrentes, quando possíveis. Valores iniciais.
