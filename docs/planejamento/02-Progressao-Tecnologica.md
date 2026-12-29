# FABRIK — 02 | Progressão tecnológica

**Versão:** 1.3 · **Data:** 24/12/2026  
**Estado:** Diretrizes de game design aprovadas; especificação técnica pendente.  
**Referências:** 00-Direcao-do-FABRIK.md e 01-Sistema-Economico.md.

## 1. Objetivo

Proporcionar uma sensação concreta de evolução: da extração manual de carvão à indústria automatizada, à fabricação de equipamentos, à pesquisa própria e aos megaprojetos. A tecnologia deve ampliar a liberdade do jogador, não impor uma campanha linear. A narrativa do Projeto Éter é opcional e não condiciona a progressão industrial.

## 2. Decisões aprovadas

| Tema | Regra |
|---|---|
| Desbloqueio | Dinheiro, reputação e aquisição de projetos técnicos. |
| Contratos | Não são obrigatórios para a progressão tecnológica. |
| Fabricação manual | Apenas ferramentas e componentes simples. Desde a 0.3.142, componentes levam tempo na bancada (`handRules`). |
| Máquinas | Compradas ou fabricadas em equipamentos especializados; nunca por fabricação manual (decisão pós-auditoria de 23/12/2026). |
| Exclusividade | Somente protótipos e tecnologias muito especiais permanecem exclusivos. |
| Evolução | Maior eficiência, capacidade e novas funcionalidades. |
| Modernização | Substituição física ou atualização direta, quando tecnicamente compatível. |
| Tecnologias antigas | Permanecem úteis por serem baratas e simples. |
| Pesquisa própria | Laboratório industrial próprio. |
| Projetos técnicos | Desbloqueio permanente e fabricação ilimitada, respeitando insumos e capacidade produtiva. |
| Liberdade | Caminhos diferentes, respeitando dependências reais. |
| Especialização | Componentes necessários podem ser adquiridos de outras empresas. |
| Megaprojetos | Construção em múltiplas etapas industriais. |
| Final de jogo | Expansão e otimização livres após conquistar as tecnologias disponíveis. |

## 3. Evolução conceitual

Os seguintes estágios são referências de design, não níveis, capítulos ou bloqueios obrigatórios:

- Manual: extração de recursos, ferramentas e componentes simples.
- Mecânico: máquinas a carvão, transporte e primeiras linhas produtivas.
- Elétrico: geração, distribuição, motores e máquinas elétricas.
- Automação: controle, robótica e linhas industriais avançadas.
- Tecnológico: pesquisa, drones, megaprojetos e satélites.

Tecnologias de diferentes estágios podem coexistir. Não exigir que o jogador conclua um estágio inteiro antes de avançar em outro.

## 4. Aquisição e projetos técnicos

As empresas comercializam equipamentos conforme sua especialidade. O jogador pode adquirir máquinas prontas e, mediante dinheiro e reputação, projetos técnicos para fabricação própria. O projeto adquirido permanece desbloqueado; não há limite de unidades ou royalties por fabricação. Cada unidade continua exigindo os componentes, energia e capacidade de produção pertinentes.

A reputação necessária pode ser obtida por vendas convencionais, em menor proporção que por contratos. Todo requisito de reputação para progressão tecnológica deve ser alcançável sem aceitar contratos.

Somente protótipos e tecnologias muito especiais podem permanecer exclusivamente comerciais. A lista dessas exceções será definida posteriormente. Não tornar a narrativa obrigatória para obter tecnologias essenciais.

## 5. Fabricação e início de partida

A fabricação manual é limitada a ferramentas e componentes simples. Máquinas, inclusive as básicas, são compradas ou fabricadas em equipamentos especializados. A forma de obter as primeiras máquinas deve ser especificada antes da implementação. A restrição é futura: não deve ser aplicada antes de existir comércio que permita obtê-las.

Critério de design: o jogador precisa conseguir extrair recursos manualmente, vendê-los e adquirir seus primeiros equipamentos, inclusive após perder todo o dinheiro. Evitar dependências circulares, como exigir uma fabricadora para obter a primeira fabricadora sem alternativa comercial acessível.

## 6. Fabricadora de equipamentos

Estrutura especializada necessária para a fabricação de máquinas avançadas. Deve respeitar projetos técnicos desbloqueados e receitas de componentes. Nome, modelo, entradas e saídas, capacidade, energia, receitas e forma de aquisição inicial permanecem pendentes. A possibilidade de comercializar máquinas produzidas pelo jogador é uma proposta a detalhar no catálogo econômico, não uma regra universal já aprovada.

## 7. Laboratório industrial

O laboratório representa capacidade de pesquisa e independência tecnológica. Regras aprovadas pelo proprietário em 24/12/2026:

- A pesquisa consome somente componentes industriais, sem pontos de pesquisa.
- A duração é proporcional à complexidade do projeto.
- Os projetos são independentes, ligados apenas por pré-requisitos técnicos. Não há árvore linear.
- Cada laboratório faz uma pesquisa por vez; o jogador pode ter vários laboratórios.
- Falta de energia pausa a pesquisa e preserva o progresso.
- Cancelar devolve os componentes ainda não consumidos.
- Pesquisar não exige reputação.
- Determinados projetos também são vendidos pelas empresas, por dinheiro e reputação.
- O desbloqueio é permanente e libera os kits correspondentes na fabricadora.
- A conversão elétrica exige o projeto correspondente.

Projetos iniciais:

| Projeto | Pré-requisitos | Obtenção |
|---|---|---|
| Eletrificação | — | Pesquisa ou INFIN ENERGY |
| Metalurgia elétrica | Eletrificação | Pesquisa ou FERRUM.INC |
| Sistemas de fluidos | — | Pesquisa ou NEXUS |
| Energia renovável | Eletrificação | Pesquisa ou INFIN ENERGY |
| Armazenamento inteligente | Eletrificação | Pesquisa ou ATLAS |
| Redução por hidrogênio | Metalurgia elétrica e Sistemas de fluidos | Somente pesquisa |

A compra de máquinas prontas não exige projeto. Assim, todo equipamento com projeto tem dois caminhos: o comercial, por dinheiro e, nos exclusivos, reputação; e o independente, por pesquisa e fabricação própria. Custos, durações, preços e reputações ficam em `laboratorio-3d/economy-001.js` e são valores iniciais, a calibrar no documento 07. Preservar a exclusividade dos protótipos e tecnologias especiais definidos como exceções.

## 8. Eficiência e modernização

Máquinas avançadas devem oferecer eficiência, capacidade ou funcionalidades superiores. Equipamentos antigos permanecem alternativas econômicas e simples. Permitir substituição e, quando compatível, atualização direta. Regras de custo, conservação de inventário, conexões e estado durante atualizações devem ser especificadas e testadas; não presumir compatibilidade universal.

## 9. Especialização e dependências

O jogador pode concentrar-se em um setor e adquirir componentes de outros. Não exigir domínio de todas as cadeias produtivas. Dependências tecnológicas devem refletir requisitos funcionais e materiais, sem impor uma sequência narrativa. O comércio deve permitir alternativas viáveis à verticalização completa da indústria.

## 10. Megaprojetos e continuidade

Megaprojetos exigem múltiplas etapas industriais, materiais e capacidade produtiva. Satélites e exploração de novas jazidas representam objetivos de longo prazo. A conclusão da narrativa ou do catálogo tecnológico não encerra a partida. A expansão procedural de regiões é uma aspiração sujeita a avaliação técnica, não requisito já implementado.

## 11. Questões pendentes e interfaces

Definido nas Fases 03.1 a 03.5:

- Fabricação manual: componentes simples e estruturas passivas (`company-catalogs-001.js`).
- Fabricadora: kits básicos liberados desde a compra; os demais exigem projeto técnico (`economy-001.js`).
- Laboratório, projetos técnicos e conversão elétrica: seção 7.
- Hoje só se obtêm por compra: Fabricadora de Equipamentos, Laboratório Industrial, Oficina e Estação de Drones. Esta última exige reputação na VÉRTICE.

Pendente:

- Definir a lista definitiva de protótipos e tecnologias exclusivamente comerciais.
- Calibrar preços, reputação, receitas, tempos e eficiência no documento de balanceamento.
- Definir o transporte de grandes máquinas e integração com o comércio presencial/remoto conforme o sistema econômico.
- Integrar o tutorial sem transformar estágios conceituais em missões obrigatórias.

## 12. Diretrizes técnicas e critérios de aceitação

Diretrizes propostas para futura implementação: preservar saves e identificadores existentes, manter o FABRIK 2D fora do escopo, evitar duplicação de sistemas e proteger o desempenho mobile. Auditar o código antes de modificar receitas, inventário, comércio ou persistência. Validar migração de saves e não apagar conhecimento já adquirido.

A implementação deverá demonstrar:

- Uma partida nova consegue evoluir sem bloqueios e sem investigar o Projeto Éter.
- É possível progredir tecnologicamente sem aceitar nenhum contrato.
- O jogador sem dinheiro consegue recuperar capacidade econômica por extração e venda manual.
- Máquinas não podem ser fabricadas manualmente pelo inventário.
- Projetos adquiridos permanecem desbloqueados após salvar e carregar; fabricação repetida consome insumos corretamente.
- Equipamentos exclusivos respeitam suas restrições.
- Máquinas antigas permanecem funcionais; modernização compatível não duplica nem perde itens indevidamente.
- Especializações distintas conseguem progredir comprando componentes.
- Pesquisa própria e megaprojetos funcionam conforme suas futuras especificações.
- A conclusão da história não impede a expansão industrial.

## 13. Estado do documento

As quatorze decisões da seção 2 foram aprovadas pelo diretor do projeto. Os estágios conceituais, nomes de estruturas e critérios técnicos são propostas de organização e validação, não funcionalidades confirmadas. Não houve auditoria do repositório nem implementação nesta etapa. Valores numéricos, classificação individual de máquinas e detalhes de pesquisa permanecem em aberto.
