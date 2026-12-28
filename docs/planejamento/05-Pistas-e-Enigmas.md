# FABRIK — 05: Pistas e Enigmas

**Versão:** 1.2, revisada em 26/12/2026 | **Estado:** decisões de design aprovadas; implementação pendente, exceto cofre, diário do programador e menus sem o Projeto Éter

## 1. Objetivo
Integrar a narrativa opcional do Projeto Éter à exploração, à atividade comercial e à interação com instalações industriais. A investigação não condiciona a progressão industrial convencional nem encerra a partida.

## 2. Decisões aprovadas

| Nº | Tema | Regra |
|---|---|---|
| 1 | Indicação | Nenhuma indicação especial; descoberta pela curiosidade. |
| 2 | Registro | Sem diário de investigação. O único registro na interface é o diário do programador, no Inventário. (Revista em 26/12/2026.) |
| 3 | Interpretação | O jogador observa as evidências no mundo e interpreta as relações. (Revista em 26/12/2026.) |
| 4 | Ordem | Livre, respeitando dependências físicas e enigmas. |
| 5 | Mídias | Documentos, objetos, placas, áudios e registros eletrônicos. |
| 6 | Dificuldade | Progressiva, exigindo observação e associação. |
| 7 | Ajuda | As principais dicas são visuais e ficam no mapa. (Revista em 26/12/2026.) |
| 8 | Cofre | Tentativas ilimitadas. |
| 9 | Senha | 746 em todas as partidas. |
| 10 | Localização | Pistas principais fixas; secundárias variáveis. |
| 11 | Ruínas | Todas acessíveis desde o início. |
| 12 | Enigmas ambientais | Terminais, painéis elétricos e mecanismos industriais. |
| 13 | Empresas | Encomendas relacionadas ao Projeto Éter, que intrigam sem contar a história real, e elementos físicos. Registros detalhados não são necessários. (Revista em 26/12/2026.) |
| 14 | Diário do programador | Revela sua responsabilidade e fornece pistas para a investigação final. |
| 15 | Cutscene | Desbloqueada ao descobrir e ativar a última instalação secreta. |
| 16 | Recompensa | Revelação narrativa e tecnologias especiais opcionais. |
| 17 | Revisão | Cutscene pode ser revista após desbloqueio. Forma de acesso adiada: a cutscene final ainda não existe. |
| 18 | Continuidade | Mistérios secundários e possibilidades de expansões futuras. |

Decisão pós-auditoria (23/12/2026), que reforça as decisões 1 e 4: converter a investigação existente para ordem livre, sem capítulos obrigatórios e sem indicadores de próximos objetivos. Implementação futura.

Decisão do proprietário (26/12/2026), que revê as decisões 2 e 3: retirar dos menus tudo que diz respeito ao Projeto Éter. Permanece só o diário do programador, coletado no cofre e lido no Inventário. Implementada no LAB 0.3.123. Na mesma data, o proprietário também reviu as decisões 7 e 13 e adiou o acesso à cutscene (17); nada disso foi implementado.

## 3. Descoberta sem diário de investigação
Não utilizar marcadores narrativos especiais no mapa nem destacar automaticamente pistas. As evidências são lidas e observadas onde estão, sem cópia em menus, avisos de descoberta, porcentagem ou indicação da próxima pista. Não interpretar automaticamente as conexões. As principais dicas são elementos visuais do próprio mapa, encontrados pela exploração, sem marcador nem destaque.

## 4. Cofre e senha
Preservar o mecanismo existente, senha fixa 746, tentativas ilimitadas, animação de abertura e diário interno. Coletado, o diário fica no Inventário (Item especial) e pode ser relido sempre. Interação no modo operacional, conforme requisito anterior. Proposta anterior: placa desgastada na estação de lançamento com símbolos das três localizações na ordem correta, sem exibir os dígitos ou mencionar explicitamente o cofre. Confirmar no código e no mapa as localizações reais dos três dígitos antes de implementar; não presumir a localização do 4. O diário revela a responsabilidade do programador, que morreu tentando corrigir o desastre que ajudou a causar.

## 5. Empresas e distribuição narrativa
Proposta ainda sujeita à aprovação individual: TIMBER — preparação e construção; FERRUM — estrutura do robô e contenção; VÉRTICE — programação e segurança; INFIN ENERGY — descoberta e experimentos; NEXUS — materiais experimentais; ATLAS — destruição e reconstrução; AURORA — movimentações e abastecimento suspeitos. Misturar contratos narrativos com contratos comerciais comuns, com recompensa diferenciada conforme documento 03. Pistas importantes devem permanecer recuperáveis por novos contratos ou registros comerciais. Os painéis das empresas não citam o Projeto Éter pelo nome: a ligação aparece no conteúdo da encomenda, como produto, quantidade ou destino incomum. O objetivo é intrigar; as empresas não precisam contar a história real nem abrir registros detalhados.

## 6. Exploração e enigmas ambientais
Todas as ruínas devem ser visitáveis desde o início, sem bloqueios por reputação ou capítulos. Acessibilidade física não significa que todo mecanismo esteja resolvido: terminais e painéis podem exigir solução de enigmas locais. Pistas principais permanecem fixas e coerentes com o cenário; pistas secundárias variáveis não podem invalidar soluções nem tornar evidências essenciais inacessíveis. Proposta: aumentar a complexidade pela associação de evidências, não por uma ordem artificial de missões.

## 7. Instalação secreta e revelação
Condição aprovada: descobrir e ativar a última instalação secreta. Sequência proposta: abrir o cofre, interpretar o diário, localizar a instalação, restabelecer seu funcionamento mediante enigma industrial e ativar o terminal. A localização subterrânea, o tipo de circuito e a exigência de energia externa ainda não foram aprovados. Não transformar a investigação em pré-requisito da economia. Compatibilizar a condição de desbloqueio com o documento 09 — Cutscene Final do Projeto Éter. Permitir revisão da cutscene após desbloqueio e retorno à fábrica sem encerrar a partida.

## 8. Recompensas e continuidade
Conceder acesso a tecnologias especiais opcionais após a investigação. Nenhuma delas deve ser indispensável à progressão convencional. Catálogo, receitas, custos e benefícios permanecem pendentes. Preservar mistérios secundários e possibilidades de expansão; não contradizer a revelação de que o Projeto Éter não terminou.

## 9. Diretrizes técnicas propostas
Manter módulo narrativo independente, com identificadores estáveis para pistas, registros, enigmas e estado da cutscene. Persistir no save, sem exibir em menus, descobertas, resolução de enigmas e desbloqueios em saves, com migração compatível. Evitar duplicação de registros e recompensas. Carregar mídias e cenas sob demanda para preservar desempenho móvel. Não modificar FABRIK 2D. Auditar o código existente antes de alterar mecanismos já funcionais.

## 10. Critérios de aceitação
- Todas as 18 decisões da seção 2 são respeitadas.
- É possível evoluir industrialmente sem investigar a história.
- Ruínas são acessíveis desde o início; pistas podem ser descobertas fora de ordem.
- Nenhum menu cita o Projeto Éter; o diário do programador, depois de coletado, pode ser relido no Inventário e volta com o save.
- As principais dicas podem ser encontradas visualmente no mapa; cofre aceita 746 e não limita tentativas.
- Nenhuma pista essencial se perde definitivamente por recusa de contrato ou variação de pistas secundárias.
- Ativação da instalação secreta desbloqueia a cutscene, que pode ser revista; a partida continua.
- Tecnologias narrativas são opcionais; saves existentes permanecem compatíveis.

## 11. Pendências
Validar posições atuais dos dígitos; aprovar responsabilidades individuais das empresas; escrever diário integral e registros; definir instalação secreta, enigmas e dicas; definir tecnologias especiais e condições de entrega; detalhar persistência após auditoria técnica. Escrever as encomendas que intrigam (decisão 13) e escolher as dicas visuais do mapa (decisão 7). O acesso à cutscene (decisão 17) será definido quando ela existir. Este documento não representa implementação nem verificação do código atual.
