# Fase 04.5 — Histórico comercial e ofertas personalizadas

**Estado:** implementada, aguardando aprovação | **Versão:** LAB 0.3.99 → 0.3.100 | **Data:** 25/12/2026
**Branch:** `claude/awesome-euler-cxg3zy` | **Base:** `abad33a` | **Commit do código:** `550e528`

## Histórico
- Cada encomenda concluída, cancelada ou vencida gera um registro na empresa: produto, lote, entregue, valor combinado, recebido, bônus, reputação, texto original e tempo de jogo no aceite e no encerramento.
- **Recorrentes:** um registro por contrato, criado quando ele termina, com o total de ciclos. Enquanto está ativo, o cartão mostra os ciclos concluídos.
- **Tamanho:** até 500 registros por empresa, menos de 100 kB com a lista cheia. Depois saem os mais antigos, exceto as encomendas especiais.
- **Pistas:** o texto original fica no registro, mesmo que o catálogo mude, e a pista concluída continua recuperável pelo núcleo. Encomendas do capítulo aparecem como qualquer outra.
- **Tela:** botão "Histórico de encomendas" no painel da empresa, com filtros de situação e produto e 10 registros por vez.

## Ofertas personalizadas
- O jogo dá mais chance ao que o jogador mais fabrica e ao que tem mais máquinas instaladas, mesmo fora da faixa de reputação.
- Quando ainda há produtos novos disponíveis, pelo menos 40% das ofertas comuns são deles. Antes, eram todas.
- A reputação continua abrindo produtos novos e, com a capacidade, aumentando os lotes.
- **Acesso garantido:** se o jogador ainda não consegue fabricar nada do catálogo, a oferta só pede o que dá para fazer com máquinas que alguma empresa já lhe vende. Se nem isso existir, não há oferta.
- Plástico, borracha e derivados agora exigem a cadeia inteira (extratora, refinaria e reator), não só o reator.

Parâmetros em `economy-001.js`: `offerRules` e `contractHistoryRules`.

## Testes
- Suíte: 59 de 59 arquivos. São novos `historico-contratos.mjs` (11 testes) e `ofertas-personalizadas.mjs` (5).
- Comparação com a 0.3.99: mesmo save com três contratos, 900 ticks com caixa, estoque, vendas e reputação iguais. A 0.3.99 abriu o save novo.
- Chromium em tela de celular, retrato e paisagem: páginas, filtros, detalhes e retorno, sem erros nem rolagem lateral.
- Não testado: aparelho físico, controle, iniciantes e partida longa.

## Limitações
- Encomendas encerradas antes desta versão não têm detalhes; a tela informa quantas conclusões são.
- Contratos já ativos são registrados sem a data do aceite. Nos recorrentes, também sem a reputação.
- O primeiro pedido da TIMBER, do tutorial, não entra no histórico.

## Decisões pendentes
1. **Limite de 500 registros por empresa:** o documento 03 pede histórico completo; o limite protege o tamanho do save. Manter?
2. **40% de ofertas de produtos novos:** valor inicial, a calibrar.
