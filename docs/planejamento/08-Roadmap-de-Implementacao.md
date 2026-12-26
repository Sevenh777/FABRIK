# FABRIK 3D — Roadmap de implementação

**Versão:** 1.2 | **Estado:** decisões de planejamento aprovadas | **Data:** 22/12/2026, revisado em 26/12/2026

## 1. Objetivo e escopo

Evoluir o FABRIK 3D existente, aproveitando sistemas funcionais, com tarefas pequenas, verificáveis e ordenadas por dependências. Aproveitar um mês de assinatura do Claude para execução, sem transformar o prazo em obrigação de entregar funcionalidades incompletas. Este documento não autoriza implementação imediata.

Escopo: FABRIK 3D (`laboratorio-3d/`, repositório `Sevenh777/FABRIK`). FABRIK 2D e FABRIK Agro ficam fora do escopo. Preservar saves, arquitetura modular e desempenho móvel. A situação efetiva do código deverá ser confirmada por auditoria.

## 2. Registro das 18 decisões aprovadas

| Nº | Tema | Decisão |
|---|---|---|
| 1 | Estratégia | Evoluir a arquitetura atual, reaproveitando sistemas funcionais. |
| 2 | Organização | Separar sistemas em módulos independentes. |
| 3 | Branches | Criar uma branch por fase ou funcionalidade. |
| 4 | Mesclagem | Mesclar somente após testes e aprovação do responsável. |
| 5 | Saves | Preservar saves e criar migrações quando necessário. |
| 6 | Versão | Incrementar a versão a cada alteração funcional aprovada. |
| 7 | Documentação | Utilizar documento central e referências específicas por tarefa. |
| 8 | Escopo | Dividir em tarefas pequenas, com escopo e critérios de aceitação. |
| 9 | Desempenho | Otimizar somente após concluir todas as funcionalidades; verificar regressões críticas durante o desenvolvimento. |
| 10 | Testes | Combinar testes automatizados e manuais. |
| 11 | Falhas | Resolver regressões críticas antes de avançar. |
| 12 | Balanceamento | Centralizar parâmetros em configurações editáveis. |
| 13 | Refatoração | Refatorar somente quando necessário, com escopo controlado. |
| 14 | Tutorial | Testar com iniciantes sem orientação externa e refinar até atingir os critérios. |
| 15 | Agro | Manter independente e fora deste roadmap. |
| 16 | Prazo | Concluir e estabilizar os sistemas fundamentais antes dos extras. |
| 17 | Relatórios | Informar versão, commit, arquivos alterados, testes e problemas pendentes. |
| 18 | Autonomia | Autonomia técnica com aprovação obrigatória para mudanças de design e escopo, conforme seção 3. |

## 3. Política de autonomia

### Nível 1 — Autonomia técnica

Sem aprovação adicional, dentro da tarefa autorizada: corrigir erros relacionados, organizar funções e módulos, escolher algoritmos e estruturas de dados, realizar pequenas refatorações necessárias e criar testes. Preservar contratos de interface e comportamento aprovado. Registrar decisões relevantes no relatório.

### Nível 2 — Aprovação obrigatória

Consultar o responsável antes de alterar mecânicas aprovadas, ampliar escopo, modificar significativamente a arquitetura, remover funcionalidades existentes ou alterar a experiência do jogador. Apresentar problema, alternativas, impacto e recomendação. Aguardar decisão explícita; não tratar silêncio como aprovação.

### Nível 3 — Proibições deste roadmap

Não modificar FABRIK 2D ou FABRIK Agro; não comprometer saves; não mesclar sem aprovação; não ignorar decisões documentadas. Não contornar essas restrições criando sistemas paralelos ou substituições silenciosas.

## 4. Fases e dependências

A sequência abaixo é proposta operacional, sujeita à auditoria inicial. Reaproveitar o que já estiver funcional. Cada fase pode conter várias tarefas e branches.

| Fase | Entregas principais | Critério de saída |
|---|---|---|
| 00 — Auditoria | Inventário de módulos, fluxos, saves, receitas, empresas, tutorial, testes e gargalos; identificar lacunas e dependências. | Relatório verificável com versão/commit de referência e backlog priorizado. |
| 01 — Fundação | Configurações centralizadas, interfaces modulares, persistência e migrações necessárias. | Saves anteriores carregam; testes de regressão passam; sem reescrita desnecessária. |
| 02 — Economia | Comércio nas empresas físicas, compra e venda, preços dinâmicos limitados, recuperação por extração manual. | Ciclo extrair–vender–comprar–expandir funcional, sem loja universal na História. |
| 03 — Tecnologia | Equipamentos, receitas, fabricação de máquinas, projetos técnicos, pesquisa e dependências. | Progressão sem bloqueios; equipamentos antigos continuam úteis; especializações possíveis. |
| 04 — Contratos | Ofertas dinâmicas e especiais, reputação, entregas parciais, prioridades, pagamentos e fornecimento contínuo. | Contratos e vendas convencionais coexistem; pagamentos e entregas persistem corretamente. |
| 05 — Infraestrutura | Energia, manutenção, armazenamento, logística, jazidas finitas e expansão. | Produção e transporte respeitam capacidade e recursos; recuperação econômica permanece possível. |
| 06 — Tutorial | Treinamento visual na partida real, uma ação por vez, posições predefinidas, validação funcional, microtutoriais e persistência. | Iniciantes demonstram autonomia sem orientação externa; não há limite arbitrário de etapas. |
| 07 — Narrativa | Encomendas que intrigam, dicas visuais no mapa, diário do programador no Inventário, pistas e enigmas ambientais. | Investigação opcional, sem marcadores e sem referência ao Projeto Éter nos menus; cofre 746 e pistas coerentes; progressão industrial independente. |
| 08 — Final narrativo | Instalação secreta, ativação industrial, cutscene e tecnologias opcionais. | Cutscene desbloqueável e revisável; retorno à partida sem perda de estado. |
| 09 — Refinamento | Balanceamento numérico, otimização, testes amplos, correções e validação final. | Critérios de qualidade cumpridos e regressões críticas resolvidas. |

Dependências transversais: a auditoria precede mudanças; economia e tecnologia sustentam contratos e infraestrutura; o tutorial completo depende dos fluxos industriais estabilizados; a cutscene depende das pistas e dos enigmas da narrativa. Testes, saves e controle de regressões são contínuos.

### Fase 07 (revisão de 26/12/2026)
O diário de investigação saiu do escopo por decisão do proprietário (documento 05, decisões 2 e 3). O diário do programador e os menus sem o Projeto Éter já estão no jogo (LAB 0.3.123 e 0.3.124). O restante da fase continua pendente.

### Etapas da Fase 05 (revisão de 25/12/2026)
| Etapa | Estado |
|---|---|
| 05.1 — Energia | Concluída |
| 05.2 — Desgaste e eficiência | Concluída |
| 05.3 — Manutenção | Concluída |
| 05.4 — Armazenamento | Concluída |
| 05.5 — Logística e evolução das esteiras | Adiada pelo proprietário para uma etapa futura, sem data |
| 05.6 — Integração final da infraestrutura industrial | Concluída |

A Fase 05 segue com a logística atual, preservada integralmente. O adiamento da 05.5 não bloqueia a 05.6. Jazidas finitas e expansão territorial ficam para uma etapa independente futura (documento 10, decisão 147).

## 5. Janela de 30 dias — estimativa, não compromisso

| Dias | Prioridade |
|---|---|
| 1–3 | Auditoria e fundação |
| 4–7 | Economia |
| 8–11 | Progressão tecnológica |
| 12–14 | Contratos |
| 15–17 | Infraestrutura |
| 18–22 | Tutorial |
| 23–25 | Narrativa e enigmas |
| 26–27 | Instalação secreta e cutscene |
| 28–30 | Refinamento e otimização |

Replanejar após a auditoria e a cada fase aprovada. A duração depende da complexidade real, testes, disponibilidade e limites de uso da assinatura. Se o prazo acabar, entregar uma base estável; adiar extras narrativos ou cinematográficos em vez de comprometer economia, progressão, tutorial ou saves. Não comprimir testes para cumprir datas.

## 6. Fluxo de execução por tarefa

1. Sincronizar a referência oficial e identificar versão e commit base.
2. Ler o documento central e apenas as especificações pertinentes; verificar código e dependências reais.
3. Definir objetivo, escopo permitido, exclusões, critérios de aceitação e plano de testes.
4. Criar branch própria; implementar mudanças mínimas e coerentes.
5. Executar testes automatizados e manuais aplicáveis; verificar saves e regressões críticas.
6. Registrar resultados, limitações, versão proposta e commit; apresentar alterações para aprovação.
7. Mesclar somente após aprovação explícita e testes satisfatórios; confirmar versão funcional aprovada e atualizar estado do projeto.
8. Iniciar próxima tarefa a partir da base aprovada. Se houver regressão crítica, interromper avanço e corrigir.

## 7. Estratégia de testes e desempenho

- Automatizados: receitas, inventário, pagamentos, contratos, persistência, migrações, energia, logística e estados do tutorial, conforme aplicável.
- Manuais: fluxo real de compra, construção, produção, venda, salvamento e carregamento; controles por toque, mouse, teclado e controle quando suportados.
- Tutorial: iniciantes sem orientação externa; observar dúvidas, erros, abandonos e autonomia final. Refinar sem limitar a quantidade de passos.
- Saves: testar cópias de partidas antigas e novas, migrações e recarregamento. Não sobrescrever a única cópia de um save durante testes.
- Desempenho: registrar referência inicial e verificar regressões críticas durante mudanças relevantes. Reservar otimização sistemática e ajustes de qualidade para a fase final. Corrigir falhas que inviabilizem o jogo antes de avançar.
- Métricas propostas: FPS médio e baixo, tempo de frame, chamadas de renderização, triângulos, memória quando disponível, tamanho da fábrica e perfil gráfico. Comparar cenários equivalentes; metas numéricas dependem da auditoria.

## 8. Organização documental proposta

```text
FABRIK/
├── CLAUDE.md
└── docs/
    ├── planejamento/
    │   ├── 00-Direcao-do-FABRIK.md
    │   ├── 01-Sistema-Economico.md
    │   ├── 02-Progressao-Tecnologica.md
    │   ├── 03-Sistema-de-Contratos.md
    │   ├── 04-Narrativa-Projeto-Eter.md
    │   ├── 05-Pistas-e-Enigmas.md
    │   ├── 06-Tutorial.md
    │   ├── 07-Balanceamento.md
    │   ├── 08-Roadmap-de-Implementacao.md
    │   ├── 09-Cutscene-Final-Projeto-Eter.md
    │   ├── 10-Infraestrutura-Industrial.md
    │   └── 11-Roteiro-do-Tutorial.md
    └── desenvolvimento/
        ├── ESTADO-ATUAL.md
        └── PROXIMA-TAREFA.md
```

`CLAUDE.md`: regras permanentes, escopo, autonomia, testes e referências. `ESTADO-ATUAL.md`: versão, commit, decisões, entregas, pendências e resultados. `PROXIMA-TAREFA.md`: objetivo, referências, escopo, exclusões, dependências e critérios de aceitação. Confirmar estrutura existente antes de criar ou mover arquivos. Esta árvore é proposta, não inventário verificado.

## 9. Modelo de relatório obrigatório

- Tarefa e objetivo; branch; commit base e commit resultante.
- Versão anterior e versão proposta/aprovada, conforme estado.
- Arquivos alterados e resumo funcional.
- Testes executados, resultados e evidências; testes não executados e motivo.
- Compatibilidade com saves, migrações e regressões observadas.
- Decisões técnicas, problemas pendentes e mudanças que exigem aprovação.
- Estado: aguardando aprovação, aprovado, mesclado ou bloqueado. Não declarar mesclagem ou aprovação sem confirmação.

## 10. Critérios de conclusão e pendências

Uma tarefa só é considerada concluída quando cumpre seu escopo, critérios de aceitação, testes pertinentes e aprovação; não introduz regressões críticas nem alterações proibidas. Uma fase termina quando suas tarefas essenciais estão aprovadas e integradas. O roadmap não exige que toda possibilidade futura esteja implementada.

**Definido:** as 18 decisões e os três níveis de autonomia.

**Proposto:** ordem detalhada das fases, cronograma, árvore documental e métricas operacionais.

**Pendente:** auditoria do repositório, verificação dos documentos existentes, backlog granular, valores de balanceamento, validação econômica do capítulo C11 do tutorial (documento 11, seção 4.6), detalhes dos enigmas e cutscene, metas de desempenho e estimativas reais de esforço.

**Próximo passo após autorização de execução:** auditoria somente leitura do FABRIK 3D e preparação do backlog. Nenhuma alteração no jogo ou no repositório é realizada por este documento.
