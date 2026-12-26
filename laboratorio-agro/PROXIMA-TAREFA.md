# FABRIK Agro — estado e próxima tarefa

Atualizado em 26/12/2026. Manter este arquivo curto: substituir, não acumular histórico (o histórico fica no `README.md`).

## Estado
- Versão do jogo: **LAB 0.1.126**, na branch `claude/determined-clarke-sh91j0`, criada a partir de `experimental/fabrik-agro` (`0afc13a`, LAB 0.1.125). Mesclagem pendente de aprovação.
- Último trabalho: correções do teste da Carreira como jogador novo (guia, aula do trator, veículos, demarcação e mercado) e colheitadeira a R$ 540.
- O Agro não fica na `main` (retirado no PR #91). Não abrir PR do Agro para a `main`.

## Próxima tarefa
**Teste em Android real antes de avançar (recomendado):** engate, mover estruturas, prazos dos pedidos e preços das construções. Depois, **03.3 (proposta, aguardando o proprietário):** ajustar preços, bônus e prazos conforme esse teste. A tolerância do engate automático só deve mudar conforme o teste no celular.

## Ideia futura (não implementar sem pedido)
- Começar a Carreira com um trator velho e lento, para o jogador querer evoluir até tratores melhores. A relação de tempo entre enxada e trator pequeno deve ser revista junto; por enquanto fica como está.

## Problemas em aberto
- **Depende de Android real:** precisão dos analógicos e do engate automático (tolerância de 0,12 célula), fluidez perto da cabana e durante a escavação.

## Roadmap proposto pelo proprietário
01 estabilização · 02 logística integrada · 03 economia e contratos · 04 propriedade rural · 05 profundidade agrícola · 06 agroindústria · 07 imersão e interface · 08 tecnologia SET7 · 09 Carreira definitiva. Não autoriza executar fases posteriores; aprimorar o que existe, sem duplicar.
