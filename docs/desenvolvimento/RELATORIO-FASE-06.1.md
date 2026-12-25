# Fase 06.1 — Mapeamento e roteiro do tutorial

**Estado:** documentação finalizada, aguarda aprovação do PR #78 | **Versão:** LAB 0.3.106, sem alteração | **Data:** 25/12/2026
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
- 29 microtutoriais avançados e 21 requisitos do futuro motor, com migração do progresso atual.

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
1. **Defeito do jogo encontrado:** uma rota automática de esteira que vira exatamente na boca da subterrânea é aceita, mas os itens param. Será corrigido em tarefa isolada, antes de C04 (P9).
2. O cartão de instrução some no Modo operacional, onde ocorrem comércio, depósito e manutenção. É o primeiro requisito do motor.
3. São cerca de 650 toques de coleta. A coleta contínua (P2) reduz o esforço; observar com iniciantes.
4. A migração de saves no meio do tutorial antigo precisa ser testada em cópias.

## Decisões do proprietário
P1 a P10 aprovadas em 25/12/2026 e registradas nos documentos 06 (seção 3.1) e 11 (seção 12). Nenhuma decisão de roteiro ficou em aberto.

| ID | Decisão |
|---|---|
| P1 | Rotação da câmera por botão direito e teclas Q/E |
| P2 | Coleta contínua ao manter pressionado, preservando o balanceamento |
| P3 | Região Florestal opcional |
| P4 | Pesquisa prática no microtutorial MT-12 |
| P5 | Pular capítulo, permitindo revisão posterior |
| P6 | Conclusão do tutorial antigo preservada; novas lições na Central |
| P7 | Cutscene de 25 a 35 segundos, quatro planos, ignorável desde o início |
| P8 | Ajuda por inatividade em 8, 20 e 45 segundos |
| P9 | Defeito das subterrâneas corrigido em tarefa isolada, antes de C04 |
| P10 | Pelo menos cinco iniciantes, com toque, mouse e controle |

## Validação ainda necessária
A viabilidade econômica de C11 não foi simulada. Casos e critério estão no documento 11, seção 4.6; a validação deve vir antes da implementação do capítulo.

## Próxima tarefa
Fase 06.2, após a aprovação do PR #78. O escopo sugerido está em `PROXIMA-TAREFA.md`, a confirmar.

## Arquivos
Novos: `docs/planejamento/11-Roteiro-do-Tutorial.md` e este relatório. Atualizados: documentos 06, 08 e 10, `ESTADO-ATUAL.md` e `PROXIMA-TAREFA.md`.
