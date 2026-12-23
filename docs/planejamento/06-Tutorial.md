# FABRIK 3D — 06 · Tutorial

**Versão 1.1 — 23/12/2026 — Diretrizes de design aprovadas**

## 1. Objetivo
Ensinar qualquer iniciante a jogar FABRIK por meio de ações reais, com autonomia básica em construção, produção, energia e comércio. Ensinar fazendo, não lendo. O treinamento ocorre na partida real e preserva o que foi construído.

## 2. Regra fundamental: cobertura sem limite de etapas
Não existe teto de passos. As vinte e uma decisões de design não representam vinte e uma etapas de treinamento. Se forem necessárias 50, 80, 100 ou mais interações, o roteiro deverá comportá-las. A quantidade decorre das competências necessárias e dos testes com iniciantes. Não condensar ações distintas em uma instrução longa para reduzir a contagem. Não confundir simplicidade visual com superficialidade pedagógica. Tecnologias avançadas recebem microtutoriais contextuais no primeiro contato.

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

## 4. Linguagem visual
Usar contornos contextuais, setas, estruturas fantasma, ícones estáticos de entrada e confirmação breve. Uma instrução acionável, preferencialmente de três a oito palavras (proposta, não limite rígido). Não ocultar controles essenciais nem sobrepor o alvo. A câmera não deve disputar controle com o jogador nem causar saltos. Distinguir entrada, saída e direção por forma e texto além da cor. Adaptar textos e ícones ao dispositivo ativo.

### 4.1 Cutscene introdutória
Precede o tutorial e apresenta o universo de forma discreta. Não revelar o Éter, a catástrofe, o papel do programador, senhas, pistas ou desfecho. Roteiro, duração, opção de pular, comportamento quando o tutorial é ignorado e possibilidade de revisão permanecem pendentes.

## 5. Matriz inicial de competências (proposta a validar no código)
A tabela é um mapa de cobertura, não uma sequência fechada. Cada competência pode exigir várias etapas.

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
| Autonomia | Construir, alimentar, conectar e operar uma linha funcional; comercializar sua produção com auxílio reduzido |

## 6. Especificação de cada microetapa
Cada etapa deve ter identificador estável, competência, pré-condições, instrução por dispositivo, alvo visual, posição guiada quando aplicável, comportamento de câmera, ações permitidas, evento de validação funcional, tratamento de erros, ajuda por inatividade e transição. Exemplos: “Toque na saída” valida seleção da saída correta; “Conecte a esteira ao forno” valida conexão e sentido; “Abasteça o forno” valida combustível disponível; “Aguarde a produção” valida produto efetivamente produzido. Não avançar apenas por clique genérico ou temporizador.

## 7. Erros e recuperação
Destacar combustível ausente, energia insuficiente, esteira invertida, saída bloqueada, posição inválida e falta de recursos. Mostrar a ação corretiva sem executá-la pelo jogador. Se a condição já estiver satisfeita, reconciliar o estado sem exigir duplicação. Proteger contra perda irreversível dos recursos essenciais; garantir recuperação por extração manual e comércio. Evitar travas caso o jogador pule o tutorial ou altere a fábrica.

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
Auditar catálogo, controles, receitas, preços, eventos, empresas e estado atual do tutorial antes de fechar o roteiro executável. Definir cada microetapa, posição, texto, duração de ajuda e teste de aceitação com base no jogo real. Definir os detalhes da cutscene introdutória (seção 4.1). A matriz e a arquitetura acima são propostas de planejamento; nenhuma implementação foi realizada. Não estabelecer quantidade máxima de passos.
