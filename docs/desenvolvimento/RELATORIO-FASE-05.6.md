# Fase 05.6 — Integração final da infraestrutura industrial

**Estado:** implementada, aguarda aprovação | **Versão:** LAB 0.3.105 → 0.3.106 | **Data:** 25/12/2026
**Branch:** `claude/friendly-mccarthy-xv5gtp` | **Base:** `56138ce`

Energia, desgaste, manutenção, armazenamento e contratos foram testados juntos, em operação normal e em crise. Apareceram quatro problemas, todos corrigidos. Nenhum parâmetro mudou.

## Problemas encontrados e correções
| Problema na 0.3.105 | Correção |
|---|---|
| **A estação de manutenção derrubava a rede em ciclo.** Sem energia, ela pedia só o consumo ocioso; a rede religava, a estação voltava a pedir tudo e apagava de novo. Medido: energia em 25 de 150 ciclos, com o reparo parado para sempre. | A estação só começa se houver folga na rede e pausa antes de a energia acabar. No mesmo teste: 150 de 150 ciclos com energia. |
| **Reabrir o jogo em plena crise mudava o andamento.** A máquina em manutenção perdia um ciclo de trabalho e a estação demorava até 2 s a mais para atender. | O save já guardava se a estação estava ligada; agora essa informação é usada ao abrir. |
| **A ordem de manutenção mostrava a situação errada.** Dizia "Em serviço" com a estação apagada, e "Estação sem energia" quando ela estava desligada ou parada por desgaste. | Cada motivo tem o próprio texto. |
| **O painel de Armazenamento não avisava que o Armazém Inteligente estava parado.** | O resumo e a linha do armazém mostram a parada e o motivo. |

**O que muda para o jogador:** em uma rede sem sobra, a ordem espera com "Aguardando folga na rede elétrica" e a máquina continua trabalhando e se desgastando. Para o serviço andar, é preciso ampliar a geração, reduzir o consumo ou fazer a manutenção à mão.

## Parâmetros alterados
Nenhum. Os testes não mostraram desequilíbrio que justificasse mudar valores.

## Validação
O arquivo novo, `integracao-infraestrutura.mjs`, tem 9 casos. Na 0.3.105, 5 deles reprovam: são os ligados às correções.

| Exigência | Resultado |
|---|---|
| Produção, armazenamento e contrato juntos | Fornalha → armazém com reserva → trefiladora → armazém inteligente → INFIN, com o material conferido a cada ciclo |
| Desgaste | A mesma fábrica gasta mais energia e entrega menos |
| Apagão | Tudo o que depende de energia para; estoque, reserva, ordem e progresso ficam iguais por 200 ciclos |
| Manutenção manual no apagão | Funciona, inclusive nos geradores |
| Falência, apagão e desgaste zerado juntos | A fábrica volta sem gastar dinheiro, com 284 coletas à mão. Depois, sozinha, recebe R$ 3.267 do contrato em 700 ciclos (cerca de 5 minutos) |
| Retomada automática | Rede, serviço e contrato voltam sem ação do jogador |
| Save em crise | Quatro situações reabrem iguais e seguem iguais por 60 ciclos |
| Bloqueios, duplicações e perdas | 16 fábricas sorteadas em crise: energia, kits e estoques fecham |
| Painéis e avisos | Textos coerentes entre si; avisos não se repetem |

- **Suíte completa:** 65 de 65 arquivos aprovados.
- **Saves da 0.3.105:** 240 fábricas sorteadas em crise abrem na 0.3.106 com o mesmo conteúdo.
- **Navegador:** Chromium em tamanho de celular (393 × 851), sem erros nem conteúdo fora da tela. Painéis de energia, condição e armazenamento conferidos com e sem apagão.
- **Não testado:** aparelho real, partida longa e jogadores iniciantes.

## Desempenho
Tempo da simulação por ciclo, sem o desenho 3D. Mediana, em ms.

| Fábrica | Normal: 0.3.105 → 0.3.106 | Apagão: 0.3.105 → 0.3.106 |
|---|---|---|
| Pequena (56 estruturas) | 0,28 → 0,31 | 0,24 → 0,26 |
| Média (504) | 1,36 → 1,21 | 0,72 → 0,67 |
| Grande (2.002) | 3,43 → 3,79 | 3,51 → 3,60 |

As diferenças estão dentro da variação entre medições: a ordem se inverteu de uma rodada para outra.

**Pior caso medido:** com 300 estações numa fábrica, houve um único ciclo de 55 a 62 ms em 120, quando centenas de ordens foram distribuídas de uma vez. Na 0.3.105 o maior ficou em cerca de 6 ms. A mediana e o p95 não mudaram.

## Limitações e pendências
- Ao reabrir um save, a contagem para religar a rede pode recomeçar ou ser pulada. A diferença observada é de até 2 s, sem perda de material. Já acontecia na 0.3.105.
- Os valores de energia, desgaste, manutenção e armazenamento continuam provisórios, a calibrar em partida longa.
- Jazidas finitas e expansão territorial ficam para uma etapa própria (documento 10, decisão 147).
- Fase 05.5, esteiras, vazão dos armazéns, mapa, tutorial, narrativa, 2D e Agro não foram alterados.
