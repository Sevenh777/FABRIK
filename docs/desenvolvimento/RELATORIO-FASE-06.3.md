# Relatório da Fase 06.3 — Contadores do núcleo e capítulos C01 e C02

**Estado:** concluída, aguarda aprovação para mesclar | **Versão:** LAB 0.3.108 → 0.3.109 | **Data:** 25/12/2026
**Branch:** `claude/awesome-euler-cxg3zy` | **Base:** `0aaa628` (merge do PR #82)

## O que muda para o jogador
| Antes (0.3.108) | Agora (0.3.109) |
|---|---|
| Seis etapas iniciais: mover, zoom e quatro coletas | **C01 — Primeiros passos** (9 etapas) e **C02 — Primeiro dinheiro** (12 etapas) |
| A venda e a compra da fornalha eram uma etapa só | Vender, conferir o saldo e comprar são ensinados um a um, dentro da FERRUM.INC |
| "Objetivo 3 / 20" | Capítulo, competência e posição: "Capítulo 2 · Extração · 2 / 12" |
| Só havia Pular etapa | Também há **Pular capítulo**. Nada é entregue ao pular |
| Mouse e teclado não giravam o mapa | **Botão direito e arraste** gira e inclina. **Q e E** giram |
| Um toque por unidade coletada | **Segurar** sobre a jazida continua coletando |

- Uma seta indica o alvo fora da tela, com a distância. No Modo operacional, ela leva à marca da caminhada e à FERRUM.INC.
- O botão pedido pela etapa fica destacado, também dentro dos painéis. No balcão, um atalho preenche a quantidade ("Usar 25"); quem vende é o jogador.
- No controle, R3 abre o inventário no mapa. Antes não tinha função.
- A etapa de coletar pedra e o aviso "Sua primeira coleta" saíram: o C02 aprovado não os inclui.
- Da fornalha em diante, o tutorial é o mesmo de antes.

## Economia do C02
O roteiro pede 35 minérios de ferro, 20 carvões e 10 madeiras. O jogador vende 25 minérios e 12 carvões por R$ 111 e compra a fornalha por R$ 90. Sobram **R$ 21, 10 minérios e 8 carvões**, o bastante para as etapas seguintes. Os preços são lidos do jogo. Nenhum preço, receita ou rendimento mudou.

## Coleta contínua
A primeira repetição sai após 0,35 s e as seguintes a cada 0,25 s, ou seja, no máximo 4 por segundo. Cada repetição é a mesma coleta de um toque: uma unidade, da mesma jazida. Funciona no mapa, no Modo operacional, no botão Inspecionar, na tecla E e no botão A. Para ao soltar, arrastar, abrir um painel ou esgotar a jazida.

## Contadores do núcleo (N03)
O jogo passa a contar o que foi coletado, fabricado, comprado, construído e entregue, além de máquinas energizadas, quedas de energia e serviços de manutenção. As vendas já eram contadas. C02 usa o total coletado: gastar o minério não faz a etapa voltar. Os demais contadores servirão aos próximos capítulos.

## Saves
- Campo novo e opcional: `activity`. Valor inválido faz o save ser recusado, como nos demais campos.
- Quem estava na câmera entra no C01. Quem estava nas coletas entra no C02. Quem já estava na fornalha ou adiante continua na mesma etapa. Tutorial concluído continua concluído.
- A 0.3.108 abre um save da 0.3.109 na posição equivalente. Ao gravar, ela descarta os contadores e o detalhe do C01 e do C02.
- Em saves antigos, os contadores começam em zero; o inventário atual também conta para o C02.

## Testes
- `npm test`: **68 de 68 arquivos aprovados**. Novo: `capitulos-c01-c02.mjs`. Ele cobre os contadores, as leituras, o C02 completo a partir de R$ 0 com recarga entre as etapas, as 21 posições da migração, a coleta contínua e a marca.
- Três testes existentes foram ajustados. `motor-treinamento.mjs` confere os IDs do roteiro novo. `lab3d-gamepad.mjs` cobre o botão segurado. `fabricadora.mjs` teve a ordem de uma linha trocada, porque o save agora distingue máquina energizada de religada.
- Ida e volta com a 0.3.108: 36 posições do tutorial e um save do núcleo, sem divergência na posição.
- Chromium, sem erros no console:

| Dispositivo | Percurso |
|---|---|
| Mouse e teclado | C01 e C02 completos, até a fornalha comprada, e recarga da página |
| Celular em pé | C01 completo e Pular capítulo; C02 completo a partir de um save real da 0.3.108 |
| Celular deitado | Os mesmos dois percursos |
| Controle simulado | C01 até entrar no Modo operacional, coleta com A segurado |

No percurso do C02 no celular, o inventário foi adiantado por script para encurtar a coleta. Com mouse, a coleta foi inteira.

## Limitações
- Não houve teste em aparelho físico, com controle real, nem com iniciantes. O desempenho em aparelho também não foi medido.
- No celular, a instrução dentro da FERRUM.INC sobe com a rolagem. O destaque do botão permanece visível.
- Fora desta fase: ajuda por inatividade (N12), Central (N15), cutscene, fim da exceção do Depósito (N14) e capítulos C03 a C11.

## Documentação corrigida
- `ESTADO-ATUAL.md`, `PROXIMA-TAREFA.md` e `RELATORIO-FASE-06.2.md` diziam que a 06.2 aguardava aprovação. Ela está na `main` desde o PR #80.
- `ESTADO-ATUAL.md` indicava a `main` no PR #79 e a versão 0.3.107. Agora indica o PR #82 e a 0.3.108.
- `11-Roteiro-do-Tutorial.md` registra o que já foi implementado, inclusive a correção P9.
- O registro da Fase 05.6 já estava certo na `main` (PR #82).
