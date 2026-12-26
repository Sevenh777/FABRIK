# FABRIK Agro — estado e próxima tarefa

Atualizado em 26/12/2026. Manter este arquivo curto: substituir, não acumular histórico (o histórico fica no `README.md`).

## Estado
- Versão do jogo: **LAB 0.1.116**, na branch `claude/vigilant-cray-k42dyk`. `experimental/fabrik-agro` está na LAB 0.1.115 (`407b124`); mesclagem da 0.1.116 pendente de aprovação.
- Último trabalho: tarefa 01.1, estabilização da base e regressões críticas.
- O Agro não fica na `main` (retirado no PR #91). Não abrir PR do Agro para a `main`.

## Próxima tarefa
**Nenhuma autorizada.** Aguardar instrução específica do proprietário.

## Problemas registrados na 01.1
- **Confirmado, não corrigido:** trator compacto com carretinha pode ficar sem saída encostado de frente numa construção com a carretinha dobrada perto do limite (cerca de 0,91 rad). A regra permite recuar, mas só cerca de 0,1 célula. Reprodução: entrar em ângulo contra um canto de construção, de frente, com a carretinha engatada. Raro (2 vezes em cerca de 15 minutos simulados de direção aleatória); corrigir exige mexer na física da articulação.
- **Hipótese:** implemento estacionado junto a obstáculo pode recusar novo engate ("Falta espaço para encaixar o implemento") conforme o ângulo de chegada. Visto com aproximação 0,04 rad fora do alinhamento.
- **Depende de Android real:** precisão dos analógicos e do engate automático (tolerância de 0,12 célula), fluidez perto da cabana e durante a escavação.

## Outras pendências (não autorizam implementação)
- Construções logísticas são gratuitas até a definição da loja de maquinário e do balanceamento.

## Roadmap proposto pelo proprietário
01 estabilização · 02 logística integrada · 03 economia e contratos · 04 propriedade rural · 05 profundidade agrícola · 06 agroindústria · 07 imersão e interface · 08 tecnologia SET7 · 09 Carreira definitiva. Não autoriza executar fases posteriores; aprimorar o que existe, sem duplicar.
