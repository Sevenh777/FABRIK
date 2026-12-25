# Fase 04.6 — Integração final do sistema de contratos

**Estado:** implementada, aguardando aprovação | **Versão:** LAB 0.3.100 → 0.3.101 | **Data:** 25/12/2026
**Branch:** `claude/awesome-euler-cxg3zy` | **Base:** `fef440c` | **Commit do código:** `504970a`

## Integração
Um teste novo mistura os cinco tipos de contrato nas cinco empresas, em ordem aleatória: aceites, recusas, entregas manuais e por esteira, prioridades, cancelamentos, atrasos, renovações e recargas do save. Ele confere que:
- cada item e cada pagamento conta uma única vez;
- a reputação bate com o histórico;
- cada contrato aceito está em um só lugar, ativo ou no histórico;
- a pista de uma encomenda concluída continua recuperável.

## Correção
Ao cancelar um recorrente no instante em que a última carga fechava o ciclo, o histórico dizia "Cancelada". Agora diz "Concluída", como ao encerrar entre dois ciclos. Pagamento e reputação já estavam certos. Foi a única inconsistência encontrada.

## Histórico
- **Primeiro pedido da TIMBER:** entra no histórico, inclusive em saves que já o concluíram. Nesses, sem as datas.
- **Limite:** 500 registros convencionais por empresa. Especiais e narrativos não contam no limite e nunca saem.
- **Saves da 0.3.100:** não marcavam os contratos narrativos. Os registros de lote integral sem bônus nem prazo são tratados como permanentes, para não perder nenhum.

## Mantido
40% de ofertas de produtos novos, cinco encomendas especiais e recompensa 25% maior, todos provisórios. As decisões aprovadas da Fase 04 estão reunidas no documento 03 (v1.4).

## Testes
- Suíte: 60 de 60 arquivos. É novo `contratos-integracao.mjs` (5 testes).
- Integração: além das 3 sequências da suíte, mais 24 sem divergência, cada uma com e sem esteiras.
- Comparação com a 0.3.100: mesmo save com três contratos, 900 ticks com caixa, estoque, vendas e reputação iguais. A 0.3.100 abriu o save novo.
- Chromium em tela de celular: registro do primeiro pedido em um save antigo, sem erros.
- Não testado: aparelho físico, controle, iniciantes e partida longa.

## Pendências
- Conteúdo das encomendas narrativas (Fase 07): o suporte está pronto.
- Calibração dos valores provisórios em partida longa, inclusive a renda de vários recorrentes acumulados.
- Pistas futuras dependem do `id` da encomenda especial: ele não pode ser renomeado nem removido do catálogo.
