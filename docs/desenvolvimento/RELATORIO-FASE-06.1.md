# Fase 06.1 — Mapeamento e roteiro do tutorial

**Estado:** documentação concluída, aguarda aprovação | **Versão:** LAB 0.3.106, sem alteração | **Data:** 25/12/2026
**Branch:** `claude/wizardly-newton-q8baid` | **Base:** `8dad9ea`

O roteiro está completo e fecha economicamente a partir de R$ 0: um jogador automático chegou ao fim do capítulo 10 nos 200 mapas testados, 14 deles por caminho alternativo. Nenhum código foi alterado.

## Sequência e quantidade
| Capítulo | Microetapas |
|---|---:|
| C01 Primeiros passos | 9 |
| C02 Extração e primeiro dinheiro | 12 |
| C03 Construção | 13 |
| C04 Automação logística | 21 |
| C05 Armazenamento | 9 |
| C06 Contratos | 12 |
| C07 Manutenção | 10 |
| C08 Fabricação | 14 |
| C09 Energia | 23 |
| C10 Progressão e pesquisa | 12 |
| C11 Operação independente | 7 |
| **Total** | **142** |

Das 142, 4 só aparecem no plano B e 7 são opcionais. Cada uma tem os onze campos pedidos.

**Ordem alterada:** Manutenção e Fabricação vêm antes de Energia. A manutenção usa só materiais coletados. A fabricação quase dobra a renda da linha, o que reduz a espera pelo gerador de até 17 para cerca de 5 minutos simulados.

## Cobertura
- Decisões 22 a 33 registradas no documento 06; as 21 anteriores foram mantidas.
- Todas as competências da matriz do documento 06, mais armazenamento, manutenção e diagnóstico.
- Oito diagnósticos controlados na fábrica e dois cenários em cópia, na Central.
- 29 microtutoriais avançados e 19 requisitos do futuro motor, com migração do progresso atual.

## Dependências e orçamento
- Cada capítulo usa o que o anterior deixou pronto. A primeira venda rende R$ 111 e a fornalha custa R$ 90.
- Compras do roteiro: R$ 3.570, mais R$ 2.000 da região Florestal, opcional.

## Verificação
| Verificação | Resultado |
|---|---|
| Roteiro principal, C01 a C10 | 186 de 200 mapas |
| Plano B, sem rota até a Expedição | 13 de 13 |
| Gerador abastecido à mão, sem lugar para a mineradora de carvão | 1 de 1 |
| Mercado saturado com 2.000 minérios | Continua pagando; preço volta em menos de 1 min |
| Acesso ao depósito sem a exceção | Recusado de longe, aceito a 2 células |
| IDs, códigos e referências do documento 11 | Conferidos por script |

**Não testado:** interface, textos, dificuldade e tempo para pessoas; C11; cutscene; a bateria `npm test`, porque nenhum código mudou.

## Riscos principais
1. **Defeito do jogo encontrado:** uma rota automática de esteira que vira exatamente na boca da subterrânea é aceita, mas os itens param. Não corrigi, por estar fora do escopo.
2. O cartão de instrução some no Modo operacional, onde ocorrem comércio, depósito e manutenção. É o primeiro requisito do motor.
3. São cerca de 650 toques de coleta. Pode cansar no celular; observar com iniciantes.
4. A migração de saves no meio do tutorial antigo precisa ser testada em cópias.

## Decisões pendentes
A lista completa, com recomendações, está no documento 11, seção 12. As que mais afetam a implementação:
- **P1:** criar rotação de câmera para mouse e teclado? Recomendo sim.
- **P3:** a compra da região Florestal é obrigatória? Recomendo que não.
- **P4:** pesquisa prática fora do treinamento base? Recomendo sim; o laboratório custa R$ 9.000.
- **P5:** trocar “Pular etapa” por “Pular capítulo”? Recomendo sim.
- **P9:** corrigir o defeito das subterrâneas antes de implementar C04? Recomendo sim.

## Arquivos
Novos: `docs/planejamento/11-Roteiro-do-Tutorial.md` e este relatório. Atualizados: documentos 06, 08 e 10, `ESTADO-ATUAL.md` e `PROXIMA-TAREFA.md`.
