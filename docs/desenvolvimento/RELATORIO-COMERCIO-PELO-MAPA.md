# Comércio pelo mapa — LAB 0.3.126

**Data:** 28/12/2026. **Versão anterior:** 0.3.125. **Branch:** `claude/gifted-lamport-dm5yo7`. **Situação:** aguardando aprovação; não mesclado.

## O que mudou
- No mapa isométrico, com **Interagir** ou **Coletar**, tocar numa empresa abre o painel que já existia, agora com **Vender** e **Comprar** funcionando. Não há tela nova.
- Vale para as sete: FERRUM.INC, TIMBER, VÉRTICE, INFIN ENERGY, NEXUS, ATLAS e Posto Aurora (só compra de gasolina).
- No mesmo painel também funcionam a entrega de encomendas à mão e a compra de projetos técnicos da ATLAS.
- FERRUM.INC e TIMBER passaram a responder ao toque no prédio. Antes, só respondia o chão do lote da FERRUM e a máquina da TIMBER; no resto do lote da TIMBER abria o painel da região.
- O painel aberto por outro caminho no mapa (menu de regiões, cartão de pedido) também negocia, porque é o mesmo painel.

## Tutorial
- O capítulo 2 pode ser feito inteiro no mapa: a etapa "Vá até a FERRUM.INC" termina ao tocar na empresa.
- O botão **Ir à loja** continua, para quem prefere chegar a pé.
- Os textos que mandavam entrar no Modo operacional para negociar foram atualizados, no tutorial e na Escola Industrial. IDs das etapas inalterados.

## O que não mudou
- No Modo operacional ainda é preciso chegar perto da empresa.
- Depósitos, manutenção e coleta de sucata continuam exigindo presença.
- Preços, demanda, reputação e formato dos saves.

## Decisão de design registrada
O documento 01 previa comércio a distância como algo a desbloquear. Com este pedido, ele passa a estar disponível desde o início, pelo mapa. O documento 01 e o roteiro (11) foram atualizados.

## Testes executados
- Suíte automatizada: 83 de 83 arquivos aprovados. Novo: `tests/comercio-pelo-mapa.mjs`. Ajustado: `tests/capitulos-iniciais.mjs`, que conferia o texto antigo.
- Chromium, tela de celular (412 × 915), com toques na tela: as sete empresas abriram o painel certo. Na FERRUM.INC, venda de 25 minérios e 12 carvões e compra da fornalha; o tutorial avançou de C02-06 a C03-01 sem entrar no Modo operacional. A pé e longe, o painel não negocia. Nenhum erro de página nem arquivo ausente.

## Não testado
- Aparelho físico.
- Entrega de encomenda e compra de projeto pelo mapa no navegador: usam a mesma regra de acesso, conferida só na suíte.

## Arquivos
- Jogo: `construcao-01.html`, `fabrik-regiao-043.js`, `village-scenery-001.js`, `environment-037.js`, `escola-industrial-001.js` e módulos `training-*.js` (textos e versões de cache).
- Testes: os dois citados.
- Documentos: 01, 11, `ESTADO-ATUAL.md`, `TESTES.md` e este relatório.
