# Fase 05.6 — Integração final da infraestrutura industrial

**Estado:** aprovada funcionalmente; correção de desempenho concluída, aguarda aprovação para mesclar | **Versão:** LAB 0.3.105 → 0.3.106 | **Data:** 25/12/2026
**Branch:** `claude/friendly-mccarthy-xv5gtp` | **Base:** `56138ce`

Energia, desgaste, manutenção, armazenamento e contratos foram testados juntos, em operação normal e em crise. Apareceram cinco problemas, todos corrigidos. Nenhum parâmetro mudou.

## Problemas encontrados e correções
| Problema na 0.3.105 | Correção |
|---|---|
| **A estação de manutenção derrubava a rede em ciclo.** Sem energia, ela pedia só o consumo ocioso; a rede religava, a estação voltava a pedir tudo e apagava de novo. Medido: energia em 25 de 150 ciclos, com o reparo parado para sempre. | A estação só começa se houver folga na rede e pausa antes de a energia acabar. No mesmo teste: 150 de 150 ciclos com energia. |
| **Reabrir o jogo em plena crise mudava o andamento.** A máquina em manutenção perdia um ciclo de trabalho e a estação demorava até 2 s a mais para atender. | O save já guardava se a estação estava ligada; agora essa informação é usada ao abrir. |
| **A ordem de manutenção mostrava a situação errada.** Dizia "Em serviço" com a estação apagada, e "Estação sem energia" quando ela estava desligada ou parada por desgaste. | Cada motivo tem o próprio texto. |
| **O painel de Armazenamento não avisava que o Armazém Inteligente estava parado.** | O resumo e a linha do armazém mostram a parada e o motivo. |
| **O cálculo da rede podia contar capacidade a mais.** Ao desviar energia de um caminho para outro, devolvia a capacidade ao cabo errado. Aparecia em 8 de 4.000 redes sorteadas. Encontrado ao validar a correção do pico. | Corrigido na origem. Um poste muito carregado deixa de aceitar mais do que suporta. |

**O que muda para o jogador:** em uma rede sem sobra, a ordem espera com "Aguardando folga na rede elétrica" e a máquina continua trabalhando e se desgastando. Para o serviço andar, é preciso ampliar a geração, reduzir o consumo ou fazer a manutenção à mão.

## Parâmetros alterados
Nenhum. Os testes não mostraram desequilíbrio que justificasse mudar valores.

## Validação
O arquivo novo, `integracao-infraestrutura.mjs`, tem 11 casos. Na 0.3.105, 5 dos 9 primeiros reprovam: são os ligados às correções. Os 2 últimos cobrem a contagem de religamento e o cálculo da rede.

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
| Pequena (56 estruturas) | 0,25 → 0,34 | 0,27 → 0,22 |
| Média (504) | 0,96 → 0,93 | 0,78 → 0,71 |
| Grande (2.002) | 3,97 → 3,44 | 2,83 → 2,84 |

As diferenças estão dentro da variação entre medições: a ordem se inverte de uma rodada para outra.

### Pico com 300 estações: corrigido
**Causa.** No ciclo do pico, cerca de 280 ordens são distribuídas de uma vez. Para cada uma, o jogo copiava e reavaliava todas as já aceitas naquele ciclo, em todas as redes. O custo crescia com o quadrado do número de estações.

**Correção.** Cada ordem soma só o próprio acréscimo à conta já feita no ciclo. A energia é procurada a partir do poste afetado, sem percorrer a rede inteira. Se a ordem é recusada, só o caminho alterado é desfeito. A conta completa continua sendo usada quando a rápida não basta.

| 300 estações, 120 ciclos (ms) | Mediana | p95 | Máximo |
|---|---|---|---|
| 0.3.105 | 2,6 | 4,5 | 6,1 (5,3 a 6,8) |
| 0.3.106 antes da correção | 2,5 | 4,0 | 62,0 (55 a 62) |
| **0.3.106 corrigida** | **2,7** | **4,4** | **8,8 (8,4 a 16,2)** |

Valores típicos de seis execuções separadas; entre parênteses, a faixa do máximo. A linha "antes da correção" vem das medições anteriores. O máximo ocorre na primeira distribuição em massa, com o código ainda frio. Repetindo só esse ciclo com o código aquecido, a mediana é de 5,1 ms na 0.3.105 e 6,1 ms na 0.3.106.

**Segurança.** As decisões foram comparadas uma a uma com a conta completa, em fábricas sorteadas, com 300 estações e com postes no limite: 9.192 consultas, nenhuma diferença. Prioridades, regra de folga e kits não mudaram. No teste do apagão cíclico, a energia continua em 150 de 150 ciclos.

## Limitações e pendências
- A contagem para religar após falta de energia agora é guardada no save, em campo opcional, e continua do mesmo ponto. A de sobrecarga de poste não é guardada e recomeça.
- Em 3 de 240 fábricas sorteadas, reabrir em crise ainda muda ligeiramente o momento de um serviço ou da produção. O conteúdo do save abre idêntico em todas.
- Os valores de energia, desgaste, manutenção e armazenamento continuam provisórios, a calibrar em partida longa.
- Jazidas finitas e expansão territorial ficam para uma etapa própria (documento 10, decisão 147).
- Fase 05.5, esteiras, vazão dos armazéns, mapa, tutorial, narrativa, 2D e Agro não foram alterados.
