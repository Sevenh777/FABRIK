# FABRIK — 05: Pistas e Enigmas

**Versão:** 1.1 | **Estado:** decisões de design aprovadas; implementação pendente

## 1. Objetivo
Integrar a narrativa opcional do Projeto Éter à exploração, à atividade comercial e à interação com instalações industriais. A investigação não condiciona a progressão industrial convencional nem encerra a partida.

## 2. Decisões aprovadas

| Nº | Tema | Regra |
|---|---|---|
| 1 | Indicação | Nenhuma indicação especial; descoberta pela curiosidade. |
| 2 | Registro | Diário de investigação registra automaticamente evidências encontradas. |
| 3 | Interpretação | O diário guarda registros; o jogador interpreta as relações. |
| 4 | Ordem | Livre, respeitando dependências físicas e enigmas. |
| 5 | Mídias | Documentos, objetos, placas, áudios e registros eletrônicos. |
| 6 | Dificuldade | Progressiva, exigindo observação e associação. |
| 7 | Ajuda | Dicas opcionais solicitadas pelo jogador. |
| 8 | Cofre | Tentativas ilimitadas. |
| 9 | Senha | 746 em todas as partidas. |
| 10 | Localização | Pistas principais fixas; secundárias variáveis. |
| 11 | Ruínas | Todas acessíveis desde o início. |
| 12 | Enigmas ambientais | Terminais, painéis elétricos e mecanismos industriais. |
| 13 | Empresas | Contratos, registros comerciais e elementos físicos. |
| 14 | Diário do programador | Revela sua responsabilidade e fornece pistas para a investigação final. |
| 15 | Cutscene | Desbloqueada ao descobrir e ativar a última instalação secreta. |
| 16 | Recompensa | Revelação narrativa e tecnologias especiais opcionais. |
| 17 | Revisão | Cutscene pode ser revista após desbloqueio. |
| 18 | Continuidade | Mistérios secundários e possibilidades de expansões futuras. |

Decisão pós-auditoria (23/12/2026), que reforça as decisões 1 e 4: converter a investigação existente para ordem livre, sem capítulos obrigatórios e sem indicadores de próximos objetivos. Implementação futura.

## 3. Descoberta e diário de investigação
Não utilizar marcadores narrativos especiais no mapa nem destacar automaticamente pistas. Registrar evidências efetivamente descobertas, preservando texto, origem e mídia pertinente. Não interpretar automaticamente as conexões. Dicas somente por solicitação explícita. Proposta de interface: sem porcentagem de investigação ou indicação da próxima pista; dicas em níveis graduais, sem revelar a solução imediatamente.

## 4. Cofre e senha
Preservar o mecanismo existente, senha fixa 746, tentativas ilimitadas, animação de abertura e diário interno. Interação no modo operacional, conforme requisito anterior. Proposta anterior: placa desgastada na estação de lançamento com símbolos das três localizações na ordem correta, sem exibir os dígitos ou mencionar explicitamente o cofre. Confirmar no código e no mapa as localizações reais dos três dígitos antes de implementar; não presumir a localização do 4. O diário revela a responsabilidade do programador, que morreu tentando corrigir o desastre que ajudou a causar.

## 5. Empresas e distribuição narrativa
Proposta ainda sujeita à aprovação individual: TIMBER — preparação e construção; FERRUM — estrutura do robô e contenção; VÉRTICE — programação e segurança; INFIN ENERGY — descoberta e experimentos; NEXUS — materiais experimentais; ATLAS — destruição e reconstrução; AURORA — movimentações e abastecimento suspeitos. Misturar contratos narrativos com contratos comerciais comuns, com recompensa diferenciada conforme documento 03. Pistas importantes devem permanecer recuperáveis por novos contratos ou registros comerciais. Nenhuma empresa precisa revelar a história inteira.

## 6. Exploração e enigmas ambientais
Todas as ruínas devem ser visitáveis desde o início, sem bloqueios por reputação ou capítulos. Acessibilidade física não significa que todo mecanismo esteja resolvido: terminais e painéis podem exigir solução de enigmas locais. Pistas principais permanecem fixas e coerentes com o cenário; pistas secundárias variáveis não podem invalidar soluções nem tornar evidências essenciais inacessíveis. Proposta: aumentar a complexidade pela associação de evidências, não por uma ordem artificial de missões.

## 7. Instalação secreta e revelação
Condição aprovada: descobrir e ativar a última instalação secreta. Sequência proposta: abrir o cofre, interpretar o diário, localizar a instalação, restabelecer seu funcionamento mediante enigma industrial e ativar o terminal. A localização subterrânea, o tipo de circuito e a exigência de energia externa ainda não foram aprovados. Não transformar a investigação em pré-requisito da economia. Compatibilizar a condição de desbloqueio com o documento 09 — Cutscene Final do Projeto Éter. Permitir revisão da cutscene após desbloqueio e retorno à fábrica sem encerrar a partida.

## 8. Recompensas e continuidade
Conceder acesso a tecnologias especiais opcionais após a investigação. Nenhuma delas deve ser indispensável à progressão convencional. Catálogo, receitas, custos e benefícios permanecem pendentes. Preservar mistérios secundários e possibilidades de expansão; não contradizer a revelação de que o Projeto Éter não terminou.

## 9. Diretrizes técnicas propostas
Manter módulo narrativo independente, com identificadores estáveis para pistas, registros, enigmas e estado da cutscene. Persistir descobertas, resolução de enigmas e desbloqueios em saves, com migração compatível. Evitar duplicação de registros e recompensas. Carregar mídias e cenas sob demanda para preservar desempenho móvel. Não modificar FABRIK 2D. Auditar o código existente antes de alterar mecanismos já funcionais.

## 10. Critérios de aceitação
- Todas as 18 decisões da seção 2 são respeitadas.
- É possível evoluir industrialmente sem investigar a história.
- Ruínas são acessíveis desde o início; pistas podem ser descobertas fora de ordem.
- Diário registra evidências sem resolver enigmas automaticamente.
- Dicas são opcionais; cofre aceita 746 e não limita tentativas.
- Nenhuma pista essencial se perde definitivamente por recusa de contrato ou variação de pistas secundárias.
- Ativação da instalação secreta desbloqueia a cutscene, que pode ser revista; a partida continua.
- Tecnologias narrativas são opcionais; saves existentes permanecem compatíveis.

## 11. Pendências
Validar posições atuais dos dígitos; aprovar responsabilidades individuais das empresas; escrever diário integral e registros; definir instalação secreta, enigmas e dicas; definir tecnologias especiais e condições de entrega; detalhar persistência e interface após auditoria técnica. Este documento não representa implementação nem verificação do código atual.
