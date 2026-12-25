# Relatório da Fase 06.2 — Base do motor de treinamento

**Estado:** concluída, aguarda aprovação para mesclar | **Versão:** LAB 0.3.107 → 0.3.108 | **Data:** 25/12/2026
**Branch:** `claude/wizardly-newton-q8baid` | **Base:** `bbc004f` (merge do PR #79)

## O que muda para o jogador
| 0.3.107 | 0.3.108 |
|---|---|
| O objetivo some no Modo operacional | Um cartão compacto mostra o objetivo; tocar nele abre a ajuda |
| Instruções sempre escritas para toque | Texto e ícone seguem o último dispositivo usado: toque, mouse e teclado, ou controle |

As 20 etapas, a ordem, as metas e as recompensas do tutorial são as mesmas. Os capítulos C01 a C11 não foram implementados.

## O que foi feito
1. **Roteiro como dados.** Cada etapa tem um ID permanente, como `coletar-madeira`. A interface não usa mais as posições de 0 a 20 para decidir nada.
2. **Motor.** Uma etapa pode estar bloqueada, ativa, concluída, reconhecida (já estava feita), pulada ou não aplicável. Validar de novo não muda o resultado.
3. **Save.** Campo novo e opcional `training`, fora de `core`. O campo antigo `trainingStep` continua gravado, então a 0.3.107 ainda consegue abrir saves novos.
4. **Migração.** Um save sem o campo novo continua na mesma etapa. O que já existe na fábrica é reconhecido. Quem concluiu o tutorial continua com ele concluído (P6).
5. **Dispositivo ativo.** Vale o último usado. Um controle apenas conectado não troca o texto; é preciso usá-lo.
6. **Cartão no Modo operacional.** Some enquanto o jogador constrói, seleciona, está perto da moto ou pilota.

## Requisitos do documento 11
| Requisito | Situação |
|---|---|
| N01, N02, N05, N06, N07, N08 | Atendidos para o tutorial atual |
| N04 — contagem inicial por etapa | Pronta e testada no motor; nenhuma etapa atual a usa |
| N03 — eventos e contadores do núcleo | Não feito: fora dos quatro itens autorizados. Necessário antes dos capítulos que contam produção, venda ou entrega |

A tabela de entrada nos capítulos novos (seção 10.3) está em `entryChapter`, testada e ainda sem uso no jogo.

## Arquivos
- Novos: `training-script-001.js` (roteiro e textos), `training-engine-001.js` (motor), `input-device-001.js` (dispositivo) e `tests/motor-treinamento.mjs`, em `laboratorio-3d/`.
- `laboratorio-3d/construcao-01.html`: uso do motor, save, cartão e versão.
- `laboratorio-3d/training-equipment-001.js`: recebe o equipamento (`furnace`, `mine`) no lugar do número da etapa. `campanha-sem-loja.mjs` e `fabricacao-manual.mjs` foram ajustados a isso, com as mesmas verificações.
- Documentação: este relatório, `ESTADO-ATUAL`, `PROXIMA-TAREFA`, `TESTES` e documento 11. O registro da mesclagem da correção das subterrâneas (PR #79) também foi atualizado.

## Testes
| Verificação | Resultado |
|---|---|
| Bateria do projeto | 67 de 67 aprovados |
| Migração em cópias, posições 0 a 20, com exportar e importar | Mesma etapa; fábrica idêntica |
| Progresso inválido ou divergente | Usa `trainingStep`; a partida abre |
| Save gravado pela própria 0.3.107 no navegador e aberto na 0.3.108 | Mesma etapa |
| Mesmo save nas posições 0, 7, 14, 16, 19 e 20, no navegador | Instrução correta em todas |
| Pular, recarregar, Modo Teste, nova partida, exportar e importar, no navegador | Progresso preservado ou reiniciado, conforme o caso |
| Cartão no Modo operacional em 360×640 e 640×360 | Não cobre nenhum controle |
| Troca entre toque, mouse, teclado e controle, no navegador | Texto e ícone mudam na mesma etapa |

O navegador foi o Chromium, com emulação de celular e controle simulado. Não houve teste em celular nem controle reais.

Depois da bateria, mudou só o texto do direcional do controle ("Direcional ←"). O teste do motor foi repetido e passou.

## Limitações
- Avisos gerais, exercícios da Escola e o guia do controle mantêm o texto atual.
- No controle, o botão do objetivo não pode ser acionado pela mira do mapa. Isso já acontecia. Por isso, nas esteiras, a instrução do controle indica o catálogo em vez de "Guiar".
- Saves antigos não dizem se uma etapa foi feita ou pulada: as anteriores entram como concluídas.
- Se o roteiro ganhar uma versão nova, ela precisa trazer a própria migração. Sem isso, o motor usa `trainingStep`.
