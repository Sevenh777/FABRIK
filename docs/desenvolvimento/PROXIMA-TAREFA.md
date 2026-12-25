# Tarefa 04.4 — Vendas automatizadas e contratos especiais

**Estado: implementada, aguardando aprovação do proprietário.**

## Objetivo
Venda por esteira nas empresas com entradas físicas e geração de contratos procedurais e especiais.

## Referências
CLAUDE.md; ESTADO-ATUAL.md; TESTES.md; RELATORIO-FASE-04.4.md; documento 03 (§§ 2, 3, 5 e 8).

## Fora do escopo
Conteúdo narrativo, mudanças na história, Fase 07, histórico comercial e entradas físicas novas. Também 2D e Agro.

## Aceitação
- Encomendas, Dividir e Venda funcionam em TIMBER, VÉRTICE, INFIN, NEXUS e ATLAS.
- Cada item conta e é pago uma única vez, pelo preço de mercado ou da encomenda.
- Ofertas consideram reputação, tecnologia e capacidade.
- Encomendas especiais configuráveis, sem identificação narrativa.
- Conclusões de encomendas especiais ficam no save; as não concluídas voltam a aparecer.
- Saves, contratos ativos e recompensas preservados. `npm test` sem falhas.
