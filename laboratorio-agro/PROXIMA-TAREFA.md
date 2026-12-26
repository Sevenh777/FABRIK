# FABRIK Agro — estado e próxima tarefa

Atualizado em 26/12/2026. Manter este arquivo curto: substituir, não acumular histórico (o histórico fica no `README.md`).

## Estado
- Versão do jogo: **LAB 0.1.117**, na branch `claude/vigilant-cray-k42dyk`. `experimental/fabrik-agro` está na LAB 0.1.116 (`2c46f62`); mesclagem da 0.1.117 pendente de aprovação.
- Último trabalho: tarefa 01.2, parte 1 (trava da carretinha dobrada no trator compacto).
- O Agro não fica na `main` (retirado no PR #91). Não abrir PR do Agro para a `main`.

## Próxima tarefa
**01.2, parte 2 (proposta, aguardando o proprietário):** verificar a recusa de engate perto de obstáculos e corrigir se for confirmada; depois, ajustar a tolerância do engate automático conforme o teste no celular.

## Problemas em aberto
- **Hipótese:** implemento estacionado junto a obstáculo pode recusar novo engate ("Falta espaço para encaixar o implemento") conforme o ângulo de chegada. Visto com aproximação 0,04 rad fora do alinhamento.
- **Depende de Android real:** precisão dos analógicos e do engate automático (tolerância de 0,12 célula), fluidez perto da cabana e durante a escavação.

## Outras pendências (não autorizam implementação)
- Construções logísticas são gratuitas até a definição da loja de maquinário e do balanceamento.

## Roadmap proposto pelo proprietário
01 estabilização · 02 logística integrada · 03 economia e contratos · 04 propriedade rural · 05 profundidade agrícola · 06 agroindústria · 07 imersão e interface · 08 tecnologia SET7 · 09 Carreira definitiva. Não autoriza executar fases posteriores; aprimorar o que existe, sem duplicar.
