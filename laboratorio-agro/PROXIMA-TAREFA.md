# FABRIK Agro — estado e próxima tarefa

Atualizado em 26/12/2026. Manter este arquivo curto: substituir, não acumular histórico (o histórico fica no `README.md`).

## Estado
- Versão do jogo: **LAB 0.1.120**, na branch `claude/vigilant-cray-k42dyk`. `experimental/fabrik-agro` está na LAB 0.1.119 (`c27d673`); mesclagem da 0.1.120 pendente de aprovação.
- Último trabalho: etapa 02.2, caminhão carregando farinha no depósito logístico.
- O Agro não fica na `main` (retirado no PR #91). Não abrir PR do Agro para a `main`.

## Próxima tarefa
**02.3 (proposta, aguardando o proprietário):** transportar milho e canola na carretinha. A tolerância do engate automático só deve mudar conforme o teste no celular.

## Lacunas da logística encontradas na 02.1 (não são defeitos)
- O caminhão leva só farinha.
- A carretinha leva só trigo. Milho e canola entram no silo pelo painel ou por esteira.
- Fubá e óleo não têm transporte: são vendidos pelo inventário na Carreira e ficam sem venda no Sandbox.

## Problemas em aberto
- **Depende de Android real:** precisão dos analógicos e do engate automático (tolerância de 0,12 célula), fluidez perto da cabana e durante a escavação.

## Outras pendências (não autorizam implementação)
- Construções logísticas são gratuitas até a definição da loja de maquinário e do balanceamento.

## Roadmap proposto pelo proprietário
01 estabilização · 02 logística integrada · 03 economia e contratos · 04 propriedade rural · 05 profundidade agrícola · 06 agroindústria · 07 imersão e interface · 08 tecnologia SET7 · 09 Carreira definitiva. Não autoriza executar fases posteriores; aprimorar o que existe, sem duplicar.
