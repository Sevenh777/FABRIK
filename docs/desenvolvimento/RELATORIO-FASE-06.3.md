# Relatório da Fase 06.3 — Contadores e capítulos C01 e C02

**Estado:** concluída, aguarda aprovação para mesclar | **Versão:** LAB 0.3.108 → 0.3.109 | **Data:** 25/12/2026
**Branch:** `claude/wizardly-newton-q8baid` | **Base:** `a84da60` (merge do PR #80)

## O que muda para o jogador
| 0.3.108 | 0.3.109 |
|---|---|
| Seis etapas iniciais: mover, zoom e quatro coletas | C01 (9 etapas): câmera, seleção, inventário e Modo operacional. C02 (12 etapas): coleta, venda na FERRUM.INC e compra da fornalha |
| Girar o mapa só por toque ou controle | Também com o botão direito do mouse e com Q/E |
| Um toque por unidade coletada | Manter pressionado continua coletando; o toque ainda vale uma unidade |
| Contagem de 1 a 20 | Capítulo e competência no cartão; posição dentro do capítulo na ajuda |
| Só "Pular etapa" | Também "Pular capítulo" |

A janela "Sua primeira coleta", que abria após a madeira, saiu: a etapa C02-05 (conferir o inventário) a substitui.

As outras 14 etapas, da montagem da fornalha à encomenda da TIMBER, continuam iguais.

## O que foi feito
1. **Contadores do núcleo.** `counters()` informa o total coletado, produzido, vendido e entregue. Coleta e entrega contam a partir da 0.3.109; produção e venda já eram gravadas.
2. **C01 e C02.** Ficam em `training-chapters-001.js`. As etapas só leem o estado: não dão dinheiro nem item. O preço da fornalha vem do jogo.
3. **Economia de C02.** De R$ 0, o jogador coleta 35 minérios, 20 carvões e 10 madeiras, vende 25 minérios e 12 carvões e compra a fornalha. Sobram 10 minérios e 8 carvões para o primeiro ferro.
4. **Instrução dentro do painel.** No inventário e na FERRUM.INC, a orientação fica fixa no topo, e o botão da vez recebe contorno.
5. **Marca no chão (C01-08).** Fica a cerca de 8 células, num ponto a que se chega andando, com preferência por caminho direto. É recalculada a cada entrada no Modo operacional.
6. **Rotação.** Só no mapa. No Modo operacional, E continua sendo Interagir.
7. **Coleta contínua.** Começa após 0,35 s e coleta uma unidade a cada 0,22 s, da mesma jazida. Funciona no mapa e no Modo operacional, com toque, mouse, tecla E e controle.

## Acréscimo fora do texto autorizado
**Direcional ↑ do controle abre o inventário.** O botão estava livre. Sem isso, as etapas C01-05 e C02-05 seriam impossíveis no controle. O guia de comandos foi atualizado.

## Saves
- **Campo novo e opcional** `activity` em `core`, criado só depois da primeira coleta ou entrega.
- **Saves até a 0.3.107 e da 0.3.108** (posição de 0 a 20): 0 e 1 entram em C01, 2 a 5 entram em C02, 6 a 19 ficam na mesma etapa e 20 continua concluído. O que já foi coletado conta. Quem já tem a fornalha não repete coleta nem vendas.
- **Resultados da 0.3.108** (feita, reconhecida ou pulada) são mantidos nas 14 etapas que continuam.
- **Volta à 0.3.108:** ela abre os saves novos. Quem estiver no meio de C01 ou C02 retoma na etapa antiga equivalente; se jogar e gravar nela, o progresso fino desses capítulos se perde, sem afetar a fábrica.

## Testes
- `npm test`: **68 de 68 arquivos aprovados.**
- Novo `capitulos-iniciais.mjs` (9 testes): C01 e C02 completos com o núcleo real a partir de R$ 0, recarga no meio da venda, contadores, coleta contínua e marca. `motor-treinamento.mjs` foi adaptado ao roteiro novo, com migração em cópias nas posições 0 a 20.
- **Chromium:** C01 e C02 percorridos até o fim em três configurações, sem erros de página: toque (360×640), mouse e teclado (640×400) e controle simulado (640×400). Coleta, câmera e caminhada usaram entradas reais; as quantidades e os botões do balcão foram acionados por script.
- **Saves no Chromium:** 0.3.108 → 0.3.109 → 0.3.108 nas posições 4 e 7.

## Limitações e pendências
- Não testado em celular nem em controle físicos, nem com iniciantes.
- No percurso com toque, a caminhada foi feita pelo teclado: o direcional virtual não foi exercitado nesta fase.
- Com controle, Localizar e a ajuda do objetivo ainda não têm botão no mapa.
- N03 parcial: faltam contadores de construção, energia e serviço, necessários em capítulos posteriores.
- Capítulo pulado ainda não pode ser revisto: depende da Central de Treinamento (N15).
- Não fazem parte desta fase: C03 a C11, ajuda por inatividade (N12), calculador de posições (N09) e cutscene.

## Arquivos
Novos: `training-chapters-001.js`, `hold-collect-001.js`, `tests/capitulos-iniciais.mjs`. Alterados: `construcao-01.html`, `fabrik-regiao-043.js`, `training-script-001.js`, `training-engine-001.js`, `gamepad-001.js`, `visit-camera-024.js`, `escola-industrial-001.js` (textos das aulas de câmera e coleta), `tests/motor-treinamento.mjs`. Todos em `laboratorio-3d/`, exceto o teste `tests/lab3d-gamepad.mjs`, na raiz, ampliado para o botão A mantido. FABRIK 2D e Agro: sem alteração.
