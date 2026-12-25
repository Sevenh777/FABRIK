# Relatório da Fase 06.4 — Capítulo C03, posições guiadas e contadores de construção

**Estado:** concluída, aguarda aprovação para mesclar | **Versão:** LAB 0.3.109 → 0.3.110 | **Data:** 25/12/2026
**Branch:** `claude/wizardly-newton-q8baid` | **Base:** `b02d9de` (merge do PR #83)

## O que muda para o jogador
| 0.3.109 | 0.3.110 |
|---|---|
| Cinco etapas para a fornalha, sem indicar onde construir | Capítulo 3 com 13 etapas, da abertura de Construir aos primeiros 6 ferros |
| O jogador escolhia o lugar sozinho | Marca amarela no terreno e seta com a direção esperada, calculadas para o mapa da partida |
| Entrada e saída explicadas em texto | O jogador aponta a seta SAÍDA; se tocar na ENTRADA, o jogo explica e pede de novo |
| O painel da fornalha só se atualizava ao reabrir | Estado e barra de progresso ao vivo |
| Falta de combustível sem explicação própria | Etapa de diagnóstico: ler "Sem combustível" no painel e resolver |

A marca orienta, mas não obriga: a fornalha construída em outro lugar também conclui a etapa. Todas as ações continuam livres e nada é concedido, nem dinheiro nem itens.

## Posições guiadas
- Testa os encaixes da mineradora na jazida de ferro inicial, três esteiras em linha reta, a fornalha e a rota até a Expedição. Fica com a menor rota encontrada.
- Garante que a mineradora extraia ferro, e não uma jazida vizinha, e deixa células da jazida livres para a coleta manual.
- Se o mapa não tiver rota, mostra só a linha da mineradora à fornalha. Se nem ela couber, só um lugar para a fornalha.
- A posição não muda durante a partida. É recalculada apenas se o jogador ocupar o lugar.

Medição final em 120 mapas sorteados: em 115, a linha completa foi construída no núcleo e vendeu ferro sozinha; em 5, sem rota, a fornalha coube no lugar indicado. Consulta: 6 ms na mediana, 156 ms no pior caso.

## Correção incluída
No toque, o segundo toque na fornalha abria o painel e o clique gerado pelo navegador podia acertar um botão dele, como Condição industrial. O defeito já existia e atrapalhava a etapa C03-07.

## Arquivos
- Novos: `guide-positions-001.js` e `tests/capitulo-construcao.mjs`.
- Alterados: `training-chapters-001.js` (C03), `training-script-001.js` (versão 3 e conversão), `fabrik-regiao-043.js` (contadores e duração do ciclo), `construcao-01.html`, `tests/motor-treinamento.mjs` e `tests/capitulos-iniciais.mjs`.

## Saves
- `activity.built` é opcional. Saves da 0.3.109 e anteriores abrem com a contagem em zero.
- `training.plan` guarda a posição, fora de `core`. Um valor inválido é ignorado e recalculado.
- Progresso anterior: quem estava nas etapas da fornalha entra no ponto equivalente de C03; as demais posições e resultados são mantidos.
- A 0.3.109 abre saves da 0.3.110 no ponto equivalente do roteiro antigo.

## Testes
- `npm test`: 69 de 69 arquivos aprovados.
- Navegador (Chromium): C03 inteiro com toque (360×640), mouse e controle simulado (640×400), sem erros de página.
- Navegador: cópias de saves em quatro posições, da 0.3.109 para a 0.3.110 e de volta, sem erros.
- Não testado: aparelhos reais, controle físico e jogadores iniciantes.

## Limitações e pendências
- As etapas seguintes ainda são as antigas e não usam as posições calculadas. A mineradora e a rota só aparecerão marcadas no capítulo C04.
- Quem já tem pelo menos 6 ferros no inventário tem a coleta reconhecida e avança.
- Se a marca ficar atrás de uma árvore, a prévia pode ficar parcialmente coberta; girar a câmera resolve.
- O capítulo C04, a ajuda por inatividade, a Central de Treinamento e a cutscene ficaram fora do escopo.
