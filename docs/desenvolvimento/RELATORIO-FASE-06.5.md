# Relatório da Fase 06.5 — Capítulo C04, automação logística

**Estado:** concluída, aguarda aprovação para mesclar | **Versão:** LAB 0.3.110 → 0.3.111 | **Data:** 25/12/2026
**Branch:** `claude/wizardly-newton-q8baid` | **Base:** `4ea30ac` (merge do PR #85)

## O que muda para o jogador
| 0.3.110 | 0.3.111 |
|---|---|
| Oito etapas para a mineradora e as esteiras, com uma engrenagem a fabricar no meio | Capítulo 4 com 21 etapas, da primeira carga de 16 ferros à linha que vende sozinha |
| O jogador escolhia o lugar da mineradora | Marca 2 × 2 na jazida e seta com a direção da saída; mineradora e fornalha aparecem juntas na tela |
| O percurso só aparecia ao traçar | Setas amarelas no chão, uma por célula e no sentido da carga, antes de construir |
| Guia aberto por botão | O guia abre ao escolher Esteira: ponto 1 na saída, ponto 2 na entrada, ✓ |
| Linha parada sem explicação | A instrução diz a causa e Localizar leva até ela |
| Venda automática sem aviso | Aviso com o valor recebido na primeira venda |
| Mapa sem rota: a etapa não podia ser concluída | Plano B: depósito, retirada e venda na FERRUM.INC |

Nada é concedido: nem dinheiro, nem itens. Preços, receitas e esteiras não mudaram.

## Como funciona
- **Posições:** a mineradora planejada em C03 é mantida. Se o lugar foi ocupado, ou a fornalha está fora da marca, outra posição é calculada.
- **Equivalentes:** vale qualquer linha que chegue ao destino, com curvas, divisores, subterrâneas ou outra posição. Quem já tem parte pronta não refaz.
- **Trechos:** a linha pode ser construída em partes. O guia continua de onde ela parou e aproveita trechos soltos adiante.
- **Diagnóstico:** falta de carvão em cada máquina, linha incompleta, esteira virada (anel vermelho), vendas pausadas, depósito cheio ou com filtro, jazida esgotada, receita errada e máquina removida.
- **Plano B:** só é escolhido quando nem girar a fornalha abre caminho até a Expedição. Uma vez iniciado, vale até o fim do capítulo.
- **Ordem:** C04-18 (repor carvão) é a última etapa dos dois caminhos.

## Arquivos
- Novos: `training-logistics-001.js` (etapas), `training-lines-001.js` (leitura da linha e diagnóstico) e `tests/capitulo-logistica.mjs`.
- Alterados: `guide-positions-001.js`, `training-belt-001.js`, `training-chapters-001.js`, `training-engine-001.js` (meta calculada e consulta a etapas anteriores), `training-script-001.js` (versão 4), `fabrik-regiao-043.js` (só expõe a capacidade de saída), `construcao-01.html` e dois testes.

## Saves
- O formato de `core` não mudou.
- Progresso das versões 1 a 3 do roteiro é convertido. Quem estava em C01 a C03 continua na mesma etapa; quem estava nas etapas antigas entra no ponto equivalente de C04; quem concluiu continua concluído.
- Os IDs das etapas substituídas ficam reservados.
- A 0.3.110 abre saves da 0.3.111 no ponto equivalente do roteiro antigo.
- Corrigido na conversão: quando o número antigo e o novo da etapa diferiam, os resultados dos capítulos anteriores apareceriam como não aplicáveis.

## Testes
- `npm test`: 70 de 70 arquivos aprovados. O teste novo sorteia mapas a cada execução e passou em 24 repetições seguidas.
- 280 mapas sorteados, sendo 180 com a fornalha fora da marca: a linha guiada foi construída no núcleo e levou ferro ao destino em todos (271 pela Expedição, 9 pelo depósito).
- Navegador (Chromium), com toque (360×640), mouse e controle simulado (640×400): da mineradora ao fim do capítulo pela rota principal, e plano B até a venda. Os percursos foram feitos em trechos, com partidas preparadas; compra da mineradora no balcão, só com toque. Sem erros de página.
- Navegador: cópias de saves em seis posições, da 0.3.110 para a 0.3.111 e de volta, sem erros.
- Recuperação de erros: esteira removida, trechos soltos, esteira virada, máquina removida, vendas pausadas e falta de carvão ou material.

## Desempenho
Mesma partida, com a linha até a fornalha pronta, no Chromium sem placa de vídeo (640×360). Uma medição de cada; diferenças pequenas são ruído.

| Medida | 0.3.110 | 0.3.111 |
|---|---|---|
| Quadros por segundo | 25,3 | 24,8 |
| 95% dos quadros em até | 50 ms | 50 ms |
| JavaScript por segundo de jogo | 60 ms | 62 ms |
| Memória | 60 MB | 61 MB |

A linha só é recalculada quando uma estrutura muda: cerca de 2 ms na mediana e até 191 ms no pior caso medido, uma única vez. Sem mudança, a leitura custa 0,13 ms.

## Documentação corrigida
ESTADO-ATUAL, PROXIMA-TAREFA e RELATORIO-FASE-06.4 ainda diziam que a 06.4 aguardava aprovação. Agora registram o PR #85 (`4ea30ac`). O documento 11 tinha a mesma frase e também foi corrigido.

## Limitações e pendências
- Não testado: aparelhos reais, controle físico e jogadores iniciantes.
- O percurso pode ter dezenas de células; em tela pequena, a câmera se afasta bastante para mostrá-lo inteiro.
- Se uma construção do jogador, que não seja esteira, fechar o único caminho, o jogo segue pelo plano B em vez de pedir para removê-la.
- C05 em diante, ajuda por inatividade, Central de Treinamento e cutscene ficaram fora do escopo.
