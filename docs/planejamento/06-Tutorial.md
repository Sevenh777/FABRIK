# FABRIK 3D — 06 · Tutorial

**Versão 1.3 — 25/12/2026 — Diretrizes de design aprovadas**

Roteiro executável: `11-Roteiro-do-Tutorial.md`, implementado por inteiro na 0.3.122 e mesclado (PR #88). Falta validar com iniciantes reais.

## 1. Objetivo
Ensinar qualquer iniciante a jogar FABRIK por meio de ações reais, com autonomia básica em construção, produção, energia e comércio. Ensinar fazendo, não lendo. O treinamento ocorre na partida real e preserva o que foi construído.

## 2. Regra fundamental: cobertura sem limite de etapas
Não existe teto de passos. As trinta e três decisões de design não representam trinta e três etapas de treinamento. Se forem necessárias 50, 80, 100 ou mais interações, o roteiro deverá comportá-las. A quantidade decorre das competências necessárias e dos testes com iniciantes. Não condensar ações distintas em uma instrução longa para reduzir a contagem. Não confundir simplicidade visual com superficialidade pedagógica. Tecnologias avançadas recebem microtutoriais contextuais no primeiro contato.

## 3. Decisões aprovadas
1. Interações guiadas, animações e instruções curtas.
2. Início automático, com possibilidade de ignorar o tutorial.
3. Restringir somente ações que comprometam o aprendizado inicial.
4. Uma instrução por vez.
5. Câmera direciona suavemente a atenção ao objeto necessário.
6. Demonstração de gestos por ícones estáticos, sem mãos animadas.
7. Posições predefinidas durante todo o tutorial.
8. Demonstrar visualmente o percurso da esteira e aguardar construção correta.
9. Mostrar entradas e saídas durante seleção ou construção de máquinas.
10. Destacar erros e demonstrar visualmente a correção.
11. Repetir suavemente a indicação após inatividade e oferecer ajuda adicional.
12. Avançar somente quando a ação produzir o resultado esperado.
13. Recompensas naturais de produção e vendas.
14. Tutorial na partida real, preservando construções.
15. Microtutoriais contextuais para tecnologias avançadas.
16. Central de treinamento com lições individuais interativas.
17. Adaptar instruções e animações para toque, mouse, teclado e controle.
18. Introduzir discretamente o universo sem revelar o mistério.
19. Concluir após demonstração de autonomia básica em construção, produção, energia e comércio.
20. Salvar cada etapa concluída e retomar exatamente de onde parou.
21. Exibir uma cutscene introdutória antes do tutorial, sem revelar o mistério do Projeto Éter.

Aprovadas em 25/12/2026 (Fase 06.1), ainda não implementadas:

22. Treinamento contínuo dividido em capítulos.
23. Permitir explorar entre capítulos e retomar.
24. Começar sem dinheiro, ensinando extração e comércio.
25. Tecnologias avançadas ensinadas no primeiro contato ou desbloqueio.
26. Ensinar a guardar e retirar materiais no depósito. O acesso presencial deixou de ser exigido (decisão de 28/12/2026).
27. Ensinar inspeção, desgaste, fabricação de kits e manutenção manual; automação posteriormente.
28. Ensinar diagnóstico e recuperação de falhas em situações controladas.
29. Instruções compactas sobre o cenário, sem ocultar controles.
30. Mostrar capítulo e competência atual.
31. Central de treinamento acessível pelo Menu, com lições práticas revisáveis.
32. Cutscene introdutória curta, dentro do motor 3D e ignorável.
33. Testar com iniciantes sem orientação externa antes da aprovação definitiva.

### 3.1 Decisões complementares do roteiro
Aprovadas em 25/12/2026, ainda não implementadas. Aplicação detalhada no documento 11, seção 12.

- **P1:** rotação da câmera por botão direito e teclas Q/E.
- **P2:** coleta contínua ao manter pressionado, preservando o balanceamento.
- **P3:** região Florestal opcional.
- **P4:** pesquisa prática no microtutorial MT-12.
- **P5:** pular capítulo, permitindo revisão posterior.
- **P6:** preservar a conclusão do tutorial antigo e oferecer novas lições na Central.
- **P7:** cutscene de 25 a 35 segundos, quatro planos, ignorável desde o início.
- **P8:** ajuda por inatividade em 8, 20 e 45 segundos.
- **P9:** corrigir o defeito das subterrâneas em tarefa isolada antes de implementar C04.
- **P10:** testar com pelo menos cinco iniciantes, representando toque, mouse e controle.

## 4. Linguagem visual
Usar contornos contextuais, setas, estruturas fantasma, ícones estáticos de entrada e confirmação breve. Uma instrução acionável, preferencialmente de três a oito palavras (proposta, não limite rígido). Não ocultar controles essenciais nem sobrepor o alvo. A câmera não deve disputar controle com o jogador nem causar saltos. Distinguir entrada, saída e direção por forma e texto além da cor. Adaptar textos e ícones ao dispositivo ativo.

### 4.1 Cutscene introdutória
Precede o tutorial e apresenta o universo de forma discreta. Não revelar o Éter, a catástrofe, o papel do programador, senhas, pistas ou desfecho. É curta, feita dentro do motor 3D e pode ser ignorada desde o início (decisão 32). Dura de 25 a 35 segundos, em quatro planos (P7). Detalhes no documento 11, seção 3.

## 5. Matriz inicial de competências
A cobertura foi conferida no código e distribuída em capítulos no documento 11. A tabela é um mapa de cobertura, não uma sequência fechada. Cada competência pode exigir várias etapas.

| Área | Competências |
|---|---|
| Controles | Mover câmera, zoom, girar, alternar modos, selecionar, interagir, fechar painel |
| Extração | Identificar jazida, aproximar-se, extrair manualmente, verificar inventário |
| Comércio inicial | Localizar empresa, interagir, consultar preço, vender recurso, verificar saldo, comprar equipamento |
| Construção | Selecionar equipamento, identificar posição fantasma, orientar, confirmar, inspecionar, corrigir instalação |
| Logística | Identificar entrada e saída, iniciar esteira, traçar percurso, confirmar, verificar sentido e fluxo, corrigir desconexão |
| Produção | Identificar receita, inserir matéria-prima, abastecer, verificar estado, observar transformação, coletar ou transportar produto |
| Contratos | Consultar encomenda, interpretar quantidade e recompensa, aceitar, entregar conforme regras, conferir pagamento e reputação |
| Energia | Identificar gerador, abastecer, posicionar distribuição, conectar consumidor, verificar capacidade e consumo, corrigir falta de energia |
| Expansão | Comprar equipamentos, reconhecer dependências, fabricar componentes simples, ampliar produção, comparar custos e receitas |
| Armazenamento | Aproximar-se do depósito, guardar, retirar, controlar a saída automática |
| Manutenção | Inspecionar integridade, fabricar kits, pedir e acompanhar o serviço manual |
| Diagnóstico | Ler o estado da máquina, encontrar a causa da parada, corrigir e confirmar |
| Autonomia | Construir, alimentar, conectar e operar uma linha funcional; comercializar sua produção com auxílio reduzido |

## 6. Especificação de cada microetapa
Cada etapa deve ter identificador estável, competência, pré-condições, instrução por dispositivo, alvo visual, posição guiada quando aplicável, comportamento de câmera, ações permitidas, evento de validação funcional, tratamento de erros, ajuda por inatividade e transição. Exemplos: “Toque na saída” valida seleção da saída correta; “Conecte a esteira ao forno” valida conexão e sentido; “Abasteça o forno” valida combustível disponível; “Aguarde a produção” valida produto efetivamente produzido. Não avançar apenas por clique genérico ou temporizador.

## 7. Erros e recuperação
Destacar combustível ausente, energia insuficiente, esteira invertida, saída bloqueada, posição inválida e falta de recursos. Mostrar a ação corretiva sem executá-la pelo jogador. Se a condição já estiver satisfeita, reconciliar o estado sem exigir duplicação. Proteger contra perda irreversível dos recursos essenciais; garantir recuperação por extração manual e comércio. Evitar travas caso o jogador pule o tutorial ou altere a fábrica.

### Depósito na saída da fornalha (0.3.142)
O tutorial tem 28 etapas. C04-22 a C04-24 ensinam a colocar um depósito na saída da fornalha, retirar dele o ferro das esteiras e guardar 20, vendendo o resto.

### Depois do tutorial (0.3.142)
O cartão do objetivo continua com o Próximo passo: linhas de cobre, de engrenagens e de tábuas, até os contratos abrirem. Só a venda por esteira cumpre o passo. É sugestão, aceita qualquer ordem e pode ser recolhido em “Agora não”.

## 8. Persistência e arquitetura
Proposta técnica: máquina de estados orientada a eventos, com IDs estáveis, versão do roteiro e validação idempotente. Persistir progresso e reconciliar com o estado real do mundo ao carregar. Central de treinamento não deve duplicar recompensas ou destruir construções. Preservar saves, modularidade, desempenho móvel e FABRIK 2D intacto. Não reintroduzir loja universal; usar comércio físico e progressão econômica aprovados. Não inventar máquinas ou APIs existentes sem auditoria.

## 9. Microtutoriais e revisão
Ensinar sistemas avançados quando surgirem: automação, fluidos, fabricação de equipamentos, laboratório, veículos e megaprojetos conforme disponibilidade real. Permitir revisão por competência na central de treinamento. A narrativa é opcional: não revelar senhas, pistas ou desfecho do Éter.

## 10. Critérios de aceitação
- Iniciante sem experiência em simuladores industriais conclui as competências básicas sem orientação externa; registrar dúvidas e revisar as etapas que as provocaram.
- A cutscene introdutória é exibida antes do tutorial e não revela o mistério.
- Uma ação por instrução; destaque correto; nenhum texto extenso obrigatório.
- Validar resultado real, inclusive quando o jogador erra, fecha e reabre o jogo ou já realizou a ação.
- Testar toque, mouse/teclado e controle, diferentes resoluções e desempenho móvel.
- Testar ignorar tutorial, retomar, revisar lições e recuperar recursos.
- Nenhum bloqueio narrativo ou econômico permanente; nenhuma regressão em saves ou comércio.

## 11. Pendências e escopo
O levantamento e o roteiro com cada microetapa estão no documento 11. As decisões P1 a P10 foram aprovadas e não há decisão de roteiro em aberto. Falta validar a viabilidade econômica de C11, ainda não simulada (documento 11, seção 4.6). A arquitetura é proposta; nenhuma implementação foi realizada. Não estabelecer quantidade máxima de passos.
