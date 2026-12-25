# Correção das esteiras subterrâneas em curva (P9)

**Estado:** concluída, aguarda aprovação para mesclar | **Versão:** LAB 0.3.106 → 0.3.107 | **Data:** 25/12/2026
**Branch:** `claude/wizardly-newton-q8baid` | **Base:** `4245397`

## Problema e correção
| 0.3.106 | 0.3.107 |
|---|---|
| Ao desviar de um obstáculo, a rota podia virar exatamente na boca da subterrânea. O jogo aceitava e cobrava, mas os itens paravam na curva. | A rota é recusada antes de gastar materiais, com o aviso “Deixe uma esteira reta entre a curva e a subterrânea”. |
| A rota automática escolhia esse caminho. | A rota automática procura um desvio que funcione. |

**Causa:** a boca só recebe itens que chegam em linha reta, e a montagem da rota não conferia a direção anterior. A regra de movimento das subterrâneas não mudou.

## Arquivos
- `laboratorio-3d/fabrik-regiao-043.js`: conferência em `buildBeltPath`, usada na prévia e na construção.
- `laboratorio-3d/construcao-01.html`: versão exibida e versão do módulo.
- `laboratorio-3d/tests/subterranea-curva.mjs`: teste novo.
- Documentação: `ESTADO-ATUAL`, `PROXIMA-TAREFA`, `TESTES`, relatório da 06.1 e documento 11, que também registram a mesclagem do PR #78.

## Testes
| Verificação | Resultado |
|---|---|
| Bateria do projeto | 66 de 66 aprovados |
| Curva na boca, nas 8 combinações de direção | Recusada, sem gastar nem construir |
| Uma esteira reta antes da boca | Aceita; o ferro chega ao fim |
| Rota automática no mesmo obstáculo | Encontra desvio; o ferro chega ao fim |
| Subterrânea encostada na saída da máquina, sem curva | Continua funcionando |
| Teste novo no núcleo da 0.3.106 | Falha, como esperado |
| Simulação do tutorial em 200 mapas | Mesmo resultado: 186 completos pelo roteiro principal |

Não testado: a tela em aparelho real. O aviso usa a mensagem de prévia que já existia.

## Saves e limitações
- O formato do save não mudou.
- Linhas já construídas com esse defeito continuam paradas. Basta remover a curva e refazer o trecho; as peças voltam ao inventário.
