# Prêmios de variedade — LAB 0.3.134

**Data:** 28/12/2026. **Versão anterior:** 0.3.133. **Branch:** `claude/gifted-lamport-dm5yo7`. **Situação:** aguardando aprovação; não mesclado. Valores aprovados pelo proprietário com base em `SIMULACAO-PREMIOS-VARIEDADE.md`.

## Regra
- 20 produtos: R$ 10.000. Todos os 68: R$ 250.000. Cada prêmio é pago uma única vez.
- Um produto conta quando tem 10 unidades vendidas, como no prêmio de produto novo.
- Partidas que já passaram de um marco recebem o prêmio na próxima venda de um produto que já conta.
- Na tela: o aviso ao receber e, no Guia, uma linha com o progresso, que só aparece depois de liberados os contratos.

## Técnico
- `variety-001.js`, `economy-001.js` (`varietyPrizes`), `fabrik-regiao-043.js` e `construcao-01.html`.
- Save: lista opcional `prizes` dentro de `variety`. Recarregar não paga de novo. Se um dia houver mais produtos, quem já recebeu não perde nem recebe outra vez.

## Testes
- Novo teste em `variedade.mjs`: limites de 19/20 produtos e 9/10 unidades, pagamento único, recarga e saves anteriores.
- Suíte: 87 arquivos, 87 aprovados. Saves de cinco versões anteriores abrem.
- Chromium em 412×915: progresso no Guia, aviso e saldo, sem erros.
- Não testado em aparelho físico.
