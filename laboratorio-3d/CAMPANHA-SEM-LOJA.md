# LAB 0.3.64 · Loja universal fora da Campanha

Base: LAB 0.3.63, commit `ff2fb85cde2afc549c4b7dd5c3ef5744d194b841`. Escopo: `laboratorio-3d/`. A Campanha é a partida normal que carrega ou inicia com `core.sandbox === false`; o Modo Teste usa uma cópia temporária com `core.sandbox === true`. Não se adicionou um modo ou campo de save.

## Auditoria e tratamento

| Dependência | Tratamento |
| --- | --- |
| Ícone lateral `#sideShop`, abas Comprar/Vender/Carrinho e links do Guia para o carrinho | Campanha não exibe esses controles. `canUseUniversalShop` e `syncUniversalShop` controlam o acesso por sessão. `showShop` e `openShop` rejeitam acesso direto, exceto Inventário; os callbacks de transação também checam o modo. |
| Guia industrial | `openIndustrialGuide` mantém detalhes, receitas e navegação por máquina; condiciona os botões comerciais, e não cria a barra do carrinho na Campanha. |
| Catálogo e preços | A loja usa itens `I`, tipos construíveis `TYPES`, cotação `buyPrice` e comércio `buy`/`sell` do núcleo. Esses sistemas continuam disponíveis ao Modo Teste e a futuras integrações. A consulta de mercado na Expedição é informativa e não abre a loja. |
| Kits, construção e inventário | Comprar estrutura colocava um kit em `kit`. Construir continua aceitando produtos de `inv` ou kits já existentes. Construir → Produtos, fabricação em máquinas, coleta e inventário continuam independentes da loja. |
| Tutorial / primeiros passos | O índice 11 exigia uma venda manual de ferro e apontava para Loja → Vender. Agora pede reunir seis ferros para fabricar a engrenagem e montar a mineradora; o índice não mudou e uma venda antiga ainda o satisfaz. A primeira venda continua mais à frente, pela Expedição existente. A instrução de esteiras explica como obter ferro extra sem depender da automação pronta. |
| Empresas / mercado | Nenhum novo comércio foi criado. A Expedição existente liquida vendas automáticas, e a TIMBER mantém compras de seu catálogo e pagamento/reputação por contratos. Não se altera a tabela de preços. |
| Veículos | Guia, Oficina, Frota e aviso de reabastecimento deixam de encaminhar à loja quando ela está desativada. O código, o tanque e o consumo do veículo não foram alterados. |
| Saves | Mesmo formato e mesmas chaves. Não se descartam dinheiro, estoque, kits, ordens pendentes, preços ou histórico, estruturas, veículos, empresas ou reputação. |

## Bloqueios e próximos passos

- **Gasolina (`gasoline`)**: item sólido de 1 L usado pela motocicleta. A oficina entrega a moto vazia, não há gasolina inicial, receita, jazida ou empresa que a forneça. A refinaria existente gera diesel, nafta e resíduo, não gasolina. Sem estoque anterior, a moto não consegue sair da oficina; partidas antigas podem abastecer até acabar o estoque que já possuem. Isso bloqueia a moto, não a primeira cadeia industrial. **Solução mínima recomendada**: disponibilizar gasolina em um ponto físico existente, por exemplo na empresa da região do Petróleo, quando o comércio correspondente for decidido. Não se introduziram combustível gratuito, conversão de diesel nem uma receita.
- **Venda manual inicial de ferro**: o treinamento exigia a loja, não o minério ou uma máquina sem alternativa. O critério foi ajustado sem alterar o funcionamento econômico. Vender pela Expedição cobre o desbloqueio da região Florestal. Estoques e montagens anteriores permanecem.
- **Suprimentos iniciais**: pedra, madeira, carvão, ferro, cobre e calcário podem ser coletados. A primeira fornalha usa combustível sólido, sem depender de rede elétrica. A eletrificação pode ser obtida com a produção prevista no catálogo, inclusive por painel solar. A perda de compra rápida de kits e materiais aumenta o trabalho inicial, mas não exige uma fonte substituta nos cenários testados.

## Reproduzir

O teste `tests/campanha-sem-loja.mjs` parte de Campanhas determinísticas novas. Cobre coleta, fundição, engrenagem, mineradora, ligação por esteira, venda efetiva pela Expedição, desbloqueio Florestal, entrega efetiva por contrato e avanço do treinamento. Cobre também geração solar sem compras, preservação do índice do treinamento e estoque legado de gasolina e kits.
