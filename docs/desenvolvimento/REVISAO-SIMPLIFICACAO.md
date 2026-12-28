# FABRIK — Revisão da proposta de simplificação

**Data:** 28/12/2026  
**Base:** LAB 0.3.127  
**Objetivo:** simplificar a experiência inicial sem eliminar a profundidade industrial.

## 1. Parecer sobre a proposta

| Item | Decisão | Diretriz |
|---|---|---|
| Tutorial obrigatório de 25 etapas | OK | Manter o ciclo coleta, produção, venda e automação. |
| Aulas opcionais | OK | Oferecer conforme a necessidade, sem interromper o jogador. |
| Menus progressivos e painéis | OK | Aplicar a simplificação proposta. |
| Redução de textos | OK | Priorizar ícones, números e informações operacionais. |
| Contratos | MUDA | Manter contratos comerciais e do Projeto Éter integrados. |
| Produto novo (6A) | OK | Prêmio único e indicação da próxima receita. |
| Em alta (6B) | OK | Implementar posteriormente, com balanceamento. |
| Marcos (6C) | MUDA | Unificar critérios de desbloqueio com o tutorial. |
| Manutenção (7) | MUDA | Saldo negativo e possibilidade de manutenção avançada. |
| Energia | OK | Preservar o sistema atual. |
| Projeto Éter | OK | Preservar investigação e sequência narrativa. |
| Ordem das entregas | MUDA | Incluir 6A e 6C na primeira entrega. |

## 2. Respostas às cinco decisões

1. **OK — Tutorial:** aprovar as 25 etapas propostas. Preservar IDs e compatibilidade dos saves. Correções contextuais aparecem somente quando necessárias.
2. **OK — Contratos:** liberar após cinco produtos diferentes vendidos e duas linhas automáticas funcionando. O mesmo critério vale para os contratos do Projeto Éter.
3. **MUDA — Manutenção sem saldo:** não perdoar a cobrança. Permitir saldo negativo sem interromper a produção.
4. **MUDA — Kits e estações existentes:** preservar o sistema avançado como opção. No modo simplificado, propor conversão única dos kits e estações pelo preço de compra, restaurando a integridade das máquinas. No avançado, preservar os equipamentos, estoques e integridade existentes. Validar a migração antes de aplicar.
5. **OK — Produto novo e Marcos:** incluir ambos na primeira entrega, junto à liberação progressiva dos contratos.

## 3. Contratos do Projeto Éter

- Não criar categoria, menu ou fluxo separado para contratos narrativos.
- Integrar as encomendas do Projeto Éter às ofertas normais das empresas.
- O jogador pode aceitar, recusar ou ignorar essas ofertas, sem obrigação de seguir a história.
- Uma oferta narrativa recusada ou ignorada deve voltar futuramente, sem perda permanente de conteúdo.
- Preservar a ordem narrativa: não oferecer etapas dependentes antes da conclusão de seus pré-requisitos.
- A história não deve impedir o desenvolvimento livre da fábrica.
- Preservar contratos existentes nos saves.
- Propor intervalo de reapresentação que evite insistência excessiva, sem fixar um número arbitrário nesta revisão.

## 4. Manutenção simplificada (padrão)

- Cobrança automática por minuto, proporcional ao funcionamento efetivo das máquinas.
- Máquinas ociosas, desligadas ou sem operar não geram essa despesa.
- Se não houver saldo suficiente, a cobrança leva o saldo a valores negativos.
- A dívida não interrompe máquinas; receitas futuras reduzem automaticamente o saldo devedor.
- Compras pagas continuam exigindo saldo suficiente. Não adicionar juros nem limite de dívida inicialmente.
- Não cobrar durante o período em que o jogo estiver fechado.
- Sem desgaste, falhas mecânicas ou exigência de kits neste modo.
- Exibir custo operacional em Detalhes e representar claramente o saldo negativo.
- Os valores da proposta original são provisórios e precisam de simulação econômica.

## 5. Manutenção avançada (opcional)

Disponibilizar nas configurações da partida uma opção de manutenção avançada, preservando o sistema já desenvolvido:

- Integridade, desgaste, eficiência e falhas mecânicas.
- Kits mecânicos, elétricos e avançados.
- Estações MK1–MK3, manutenção preventiva e preditiva.
- Painel Condição industrial, projetos técnicos e aula contextual de manutenção, visíveis apenas quando pertinentes ao modo avançado.
- Não cobrar simultaneamente a tarifa simplificada e os custos do sistema avançado.

**Ponto a validar antes da implementação:** regras de troca de modo durante uma partida e migração de saves antigos. Recomenda-se impedir conversões repetidas, duplicação de patrimônio e restauração gratuita de integridade por alternância de modo. Não excluir definitivamente código, equipamentos ou projetos da manutenção avançada.

## 6. Progressão e marcos

- Regiões e Guia industrial: após a primeira venda automática, alinhados ao término do tutorial obrigatório.
- 3 produtos diferentes: Em alta (quando o recurso estiver implementado).
- 5 produtos diferentes e 2 linhas automáticas: contratos, incluindo Projeto Éter.
- 10 produtos diferentes ou 5 contratos concluídos: contratos urgentes e recorrentes.
- 20 e 39 produtos: recompensas a balancear.
- Prêmio de Produto novo: ao atingir 10 unidades vendidas de um produto pela primeira vez, conforme proposta original. Persistir o recebimento no save.
- Marcos não bloqueiam compras de máquinas nas empresas.

## 7. Ordem de implementação

1. Menus, textos, contratos progressivos, Produto novo e Marcos.
2. Manutenção simplificada com saldo negativo e opção avançada, incluindo migração segura.
3. Tutorial de 25 etapas e aulas contextuais.
4. Em alta e balanceamento econômico.
5. Validação integrada de progressão, narrativa, economia, mobile e saves.

## 8. Orientações ao Claude

Consultar CLAUDE.md e PROXIMA-TAREFA.md apenas no necessário. Usar a proposta original de 28/12/2026 como referência para os detalhes não modificados aqui. Não realizar auditorias redundantes nem reescrever sistemas sem necessidade.

Preservar o FABRIK 2D, energia, receitas, empresas e investigação do Projeto Éter. Trabalhar em entregas independentes, com versão, testes e aprovação antes da mesclagem. Atualizar a documentação afetada (01, 03, 06, 07, 10 e 11) conforme cada entrega.

Testar recuperação de saldo negativo, ausência de dupla cobrança, persistência dos bônus, reapresentação de contratos narrativos e migração de saves sem duplicação de patrimônio. Simular a economia inicial sem contratos e verificar que o tutorial continua concluível.

**Escopo da autorização:** esta revisão consolida as decisões e recomendações de projeto; não autoriza mesclagem automática. Apresentar eventuais incompatibilidades e decisões pendentes antes de alterar regras não especificadas. Começar pela primeira entrega após confirmação do proprietário.
