# Fase 04.4 — Vendas automatizadas e contratos especiais

**Estado:** implementada, aguardando aprovação | **Versão:** LAB 0.3.98 → 0.3.99 | **Data:** 25/12/2026
**Branch:** `claude/awesome-euler-cxg3zy` | **Base:** `c42c454` | **Commit do código:** `8a02375`

## Vendas por esteira
- VÉRTICE, INFIN ENERGY, NEXUS e ATLAS agora compram por esteira os produtos do catálogo delas, pelo preço de mercado. Usam as mesmas entradas de antes.
- Os modos Encomendas (padrão), Dividir e Venda aparecem no painel de cada empresa quando há encomenda ativa.
- A venda por esteira dá a mesma reputação por unidade da venda manual, também na TIMBER, onde antes não dava. São cerca de 8 a 10 mil unidades de plástico ou tábua para ir de 0 a 100.
- FERRUM.INC e Posto Aurora ficaram de fora: não têm entradas físicas, e criar uma mudaria o mapa.

## Geração de contratos
- **Tecnologia:** a oferta só pede o que o jogador já fabricou ou pode fabricar com máquinas básicas, próprias ou liberadas por projeto. Se nada do catálogo servir, vale a regra antiga.
- **Capacidade:** o acréscimo de lote por reputação depende das máquinas instaladas para o produto. O lote básico não mudou.
- **Especiais:** `special-contracts-001.js` define produto, lote, recompensa, descrição, requisitos e repetição. Quando os requisitos são atendidos, 20% das ofertas são especiais.
- Há uma encomenda especial por empresa, só comercial, com lote completo e 25% a mais de recompensa.

## Preparação para o Projeto Éter
- Uma encomenda especial pode levar uma pista (`clue`). O jogador a vê como qualquer outra oferta, e a pista não chega à interface.
- Recusar, deixar expirar ou cancelar devolve a encomenda ao sorteio. A conclusão fica no save, então a pista pode ser recuperada depois.
- Nenhuma encomenda tem pista ainda. A história, os textos e os capítulos atuais não mudaram.

## Testes
- Suíte: 57 de 57 arquivos. São novos `vendas-esteira.mjs` (17 testes) e `contratos-especiais.mjs` (7).
- Comparação com a 0.3.98: mesmo save com três contratos aceitos, 900 ticks com caixa, estoque, vendas e reputação iguais.
- Chromium em tela de celular, retrato e paisagem: troca de modo, aceite e entrega por esteira, sem erros nem rolagem lateral.
- Testes antigos adaptados: os que exigiam que essas empresas recusassem itens fora de contrato.
- Não testado: aparelho físico, controle, iniciantes e partida longa.

## Riscos
- **Fábricas existentes:** esteiras que ficavam paradas nas quatro empresas, à espera de encomenda ou do próximo ciclo, passam a vender o que chega.
- **Voltar à 0.3.98:** ela abre saves novos, mas os recusa se houver uma carga de venda entrando na doca naquele instante.

## Decisões pendentes
1. **Reputação na venda por esteira:** manter igual à venda manual? `beltReputation` ajusta ou desliga.
2. **As cinco encomendas especiais:** produtos, textos e o acréscimo de 25% são propostas minhas. Aprovar?
