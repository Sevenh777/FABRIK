# Fase 05.2 — Desgaste e eficiência das máquinas

**Estado:** aguardando aprovação | **Versão:** LAB 0.3.102 → 0.3.103 | **Data:** 25/12/2026
**Branch:** `claude/ecstatic-pasteur-ss8r59` | **Base:** `617f902` | **Commit do código:** `8600c04`

## O que mudou no jogo
- **Integridade por máquina.** Produção, extração e geração começam em 100% e desgastam só quando trabalham de fato. Ociosidade, apagão e jogo fechado não contam.
- **Efeito.** A máquina fica mais lenta e gasta mais energia. Abaixo de 50% já se percebe; abaixo de 10% pesa muito. A receita e o produto não mudam.
- **Geradores.** Gastos, rendem menos potência com o mesmo combustível. Trabalhar perto do limite desgasta mais.
- **Falhas.** Abaixo de 10%, a máquina pode parar por 20 s e volta sozinha, com materiais e progresso intactos.
- **Zero.** A máquina para, mas continua no lugar e pode ser reparada.
- **Painel "Condição industrial".** Abre pelo menu ou pela ficha da máquina. Agrupa por gravidade, com atalho para o local e botão de reparo.
- **Alertas.** No máximo um a cada 10 s de jogo, juntando tudo o que piorou. A mesma máquina só avisa de novo depois de reparada ou se piorar mais.
- **Aparência.** Ferrugem, rasgos, chapas soltas e peças caídas aumentam em cinco estágios.
- **Reparo provisório.** Pago e imediato, na ficha ou no painel.

## Parâmetros provisórios
| Categoria | De 100% a 0, sem parar | Perda máxima de ritmo | Consumo máximo |
|---|---|---|---|
| Convencional | 80 dias de jogo (16 h reais) | 50% | +40% |
| Elétrica | 120 dias (24 h) | 40% | +35% |
| Avançada | 160 dias (32 h) | 30% | +25% |

Falha média a cada 3 min de trabalho com 10%, até 1 min perto de zero. Reparo: 40% do preço da máquina, vezes a integridade perdida (R$ 104 numa fornalha elétrica em zero). A lista completa está no documento 10, seção 7.

## Decisões técnicas
- O registro de desgaste só existe depois do primeiro trabalho. Por isso, saves antigos e máquinas novas não precisaram de conversão.
- O sorteio das falhas depende só do instante e do lugar. Recarregar o save não muda o resultado.
- Máquina recolhida guarda o próprio registro. A última guardada é a primeira reinstalada, e uma unidade usada não entra em armazém.
- Eficiência e consumo variam em passos de 0,1%. Sem isso, uma perda invisível atrasaria ciclos curtos em um tick.
- Na rede elétrica, só mudou a potência dos geradores e a demanda das máquinas. O fluxo, o apagão e as 22 decisões seguem iguais.
- A ferrugem é aplicada sobre os modelos, sem alterá-los. As partes móveis ficam livres, e os pivôs não mudaram.
- As interpretações das decisões em aberto estão no documento 10, seção 6.

## Arquivos
- Novos: `wear-rules-001.js` (parâmetros), `machine-wear-001.js` (estado), `condition-view-001.js` (painel e alertas), `wear-model-001.js` (aparência), `tests/desgaste.mjs` e este relatório.
- Alterados: `fabrik-regiao-043.js`, `power-grid-001.js`, `construcao-01.html`, documento 10, PROXIMA-TAREFA, ESTADO-ATUAL e TESTES.

## Testes
- Suíte: **62 de 62 arquivos**, com 20 testes novos. Nenhum teste existente foi alterado.
- Os novos cobrem desgaste, ociosidade, apagão, eficiência, consumo, geração, falhas, recuperação, persistência, reparo, saves, alertas e aparência.
- Comparação com a 0.3.102: 12 saves abertos com o mesmo conteúdo, estoque e caixa.
- Chromium em tela de celular: painel, ficha, aparência e recarga do save, sem erros.

## Desempenho
Medido neste ambiente, com 2.609 estruturas e 2.388 máquinas trabalhando. Há 400 ms entre ticks.

| Situação | Tick mediano | 95% abaixo de |
|---|---|---|
| 0.3.102 | 2,4 ms | 3,8 ms |
| 0.3.103, máquinas novas | 3,4 ms | 5,0 ms |
| 0.3.103, desgaste variado | 3,6 ms | 4,9 ms |

- Aparência com 875 máquinas, quase todas gastas: 4 chamadas de desenho a mais e cerca de 210 mil triângulos.
- Por quadro, sem mudança: 0,002 ms. Refazer os detalhes: 5 ms.
- A primeira vez que um modelo aparece gasto custa mais: até 88 ms num quadro, com renderização por software. É feito um modelo por quadro.
- O save cresce com o uso: de 658 para 748 KB nessa fábrica.

## Saves
- Os da 0.3.102 abrem com tudo em 100%.
- Voltar um save novo para a 0.3.102 não é garantido. Exporte uma cópia antes.

## Limitações
- Não testado: aparelho físico, controle, iniciantes, partida longa e taxa de quadros real.
- Uma fábrica com a energia no limite pode entrar em apagão quando o desgaste avançar, porque a demanda sobe e os geradores rendem menos.
- Com uma máquina usada guardada, ela sai antes das novas do mesmo tipo. Não há como escolher.
- O reparo é individual, sem opção em lote, para não antecipar a manutenção.

## Pendências
- Aprovar as interpretações e os valores provisórios do documento 10.
- Calibrar vida útil, perdas e preço do reparo em partida longa.
- Trocar o reparo provisório pela manutenção, na Fase 05.3, quando autorizada.
