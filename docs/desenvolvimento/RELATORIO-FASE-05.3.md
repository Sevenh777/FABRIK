# Fase 05.3 — Manutenção industrial

**Estado:** implementada, aguarda aprovação | **Versão:** LAB 0.3.103 → 0.3.104 | **Data:** 25/12/2026
**Branch:** `claude/ecstatic-pasteur-ss8r59` | **Base:** `6bac4b2` | **Commits do código:** `a78cd30` e `2a127f6`

## O que mudou no jogo
- **O reparo pago acabou.** Recuperar uma máquina agora gasta kits: mecânico, elétrico ou avançado, conforme a categoria.
- **Manutenção manual.** Disponível desde o início, com a caixa de ferramentas permanente. O jogador vai até a máquina no Modo operacional; afastar-se pausa. Uma faixa mostra o serviço em andamento ou o próximo da fila.
- **Estações MK1, MK2 e MK3.** Atendem sozinhas as máquinas ao alcance. Vêm da fabricadora, com três projetos de pesquisa em sequência, e evoluem no lugar.
- **Abastecimento.** Esteira ou braço por três lados da estação, com bocas e setas no modelo, ou pelo inventário.
- **Painel "Condição industrial".** Ganhou quatro abas: Máquinas (seleção em lote), Ordens (fila e prioridades), Automação e Kits.
- **Automação.** Preventiva por percentual e preditiva por dias até a condição crítica. As duas vêm desativadas.
- **Alertas.** A falta de peças gera um aviso só, com o total de ordens paradas.
- **Aparência das máquinas.** Sem alteração.

## Parâmetros provisórios
| Kit | De 0 a 100% | Tempo à mão, de 0 a 100% | Receita | Emergência, à mão | Unidades por fabricação | Compra, por unidade |
|---|---|---|---|---|---|---|
| Mecânico | 2 a 44 | 60 s | 1 engrenagem, 1 ferro | 12 minérios de ferro, 4 madeiras | 10 | R$ 24 (FERRUM) |
| Elétrico | 2 a 29 | 96 s | 4 fios, 2 terminais, 1 bobina | 18 minérios de cobre, 6 de ferro, 4 madeiras | 2 | R$ 460 (VÉRTICE) |
| Avançado | 2 a 31 | 144 s | 1 circuito, 1 rolamento, 1 bobina | 10 kits mecânicos, 8 elétricos | 4 | R$ 800 (VÉRTICE) |

| Estação | Alcance | Simultâneos | Ritmo | Energia | Kits (por tipo) |
|---|---|---|---|---|---|
| MK1 | 8 células | 1 | 1× | 150 kW | 60 (20) |
| MK2 | 14 | 2 | 1,5× | 300 kW | 120 (40) |
| MK3 | 22 | 4 | 2,25× | 600 kW | 240 (80) |

Ociosa, a estação gasta 10%. A lista completa, com receitas e projetos, está no documento 10, seção 11.

## Balanceamento dos custos
Correção pedida antes da mesclagem. Antes, toda máquina se recuperava com 4 kits. Uma fornalha de R$ 90 custava R$ 296 para recuperar, e uma refinaria de R$ 27.000, só R$ 736.

- **Agora cada máquina tem a sua quantidade de kits.** Com kits comprados, a recuperação integral fica entre 42% e 59% do preço de compra, dentro da referência de 40% a 70%.
- **Fabricar os kits compensa sempre.** Custa no máximo 13% dos kits comprados e de 18% a 58% da fabricação de outra máquina. Antes, em 19 das 34 máquinas, fazer outra saía mais barato que recuperar com kits próprios.
- **As máquinas iniciais ficaram mais baratas de recuperar.** As grandes ficaram mais caras, porque estavam quase de graça.
- **Os preços das máquinas e a duração dos serviços não mudaram.**

Valores em R$. Os percentuais comparam os kits comprados com a compra da máquina, e os próprios com a fabricação dela (preço-base dos materiais).

**Kit mecânico**

| Máquina | Compra (R$) | Fabricação | Kits comprados, antes (4) | Kits agora | Kits comprados, agora | Kits próprios, antes | Kits próprios, agora |
|---|---|---|---|---|---|---|---|
| Fornalha | 90 | 10 | 296 (329%) | 2 | **48 (53%)** | 116 (1160%) | 6 (58%) |
| Mineradora | 270 | 58 | 296 (110%) | 6 | **144 (53%)** | 116 (200%) | 17 (30%) |
| Extratora | 270 | 58 | 296 (110%) | 6 | **144 (53%)** | 116 (200%) | 17 (30%) |
| Serraria | 270 | 49 | 296 (110%) | 6 | **144 (53%)** | 116 (237%) | 17 (36%) |
| Britador | 300 | 53 | 296 (99%) | 6 | **144 (48%)** | 116 (219%) | 17 (33%) |
| Montadora | 570 | 79 | 296 (52%) | 12 | **288 (51%)** | 116 (147%) | 35 (44%) |
| Trefiladora | 900 | 136 | 296 (33%) | 19 | **456 (51%)** | 116 (85%) | 55 (41%) |
| Conformadora | 900 | 136 | 296 (33%) | 19 | **456 (51%)** | 116 (85%) | 55 (41%) |
| Laminadora | 1.080 | 172 | 296 (27%) | 22 | **528 (49%)** | 116 (67%) | 64 (37%) |
| Alto-forno | 1.440 | 212 | 296 (21%) | 30 | **720 (50%)** | 116 (55%) | 87 (41%) |
| Aciaria | 1.560 | 245 | 296 (19%) | 32 | **768 (49%)** | 116 (47%) | 93 (38%) |
| Gerador a carvão | 2.100 | 297 | 296 (14%) | 44 | **1.056 (50%)** | 116 (39%) | 128 (43%) |

**Kit elétrico**

| Máquina | Compra (R$) | Fabricação | Kits comprados, antes (4) | Kits agora | Kits comprados, agora | Kits próprios, antes | Kits próprios, agora |
|---|---|---|---|---|---|---|---|
| Serraria elétrica | 1.850 | 202 | 736 (40%) | 2 | **920 (50%)** | 292 (145%) | 73 (36%) |
| Mineradora elétrica | 1.850 | 211 | 736 (40%) | 2 | **920 (50%)** | 292 (138%) | 73 (35%) |
| Extratora elétrica | 1.850 | 211 | 736 (40%) | 2 | **920 (50%)** | 292 (138%) | 73 (35%) |
| Britador elétrico | 1.900 | 206 | 736 (39%) | 2 | **920 (48%)** | 292 (142%) | 73 (35%) |
| Bomba de água | 2.200 | 181 | 736 (33%) | 2 | **920 (42%)** | 292 (161%) | 73 (40%) |
| Montadora elétrica | 2.350 | 232 | 736 (31%) | 3 | **1.380 (59%)** | 292 (126%) | 110 (47%) |
| Fornalha elétrica | 2.600 | 247 | 736 (28%) | 3 | **1.380 (53%)** | 292 (118%) | 110 (44%) |
| Trefiladora elétrica | 2.900 | 289 | 736 (25%) | 3 | **1.380 (48%)** | 292 (101%) | 110 (38%) |
| Conformadora elétrica | 2.900 | 289 | 736 (25%) | 3 | **1.380 (48%)** | 292 (101%) | 110 (38%) |
| Laminadora elétrica | 3.200 | 325 | 736 (23%) | 3 | **1.380 (43%)** | 292 (90%) | 110 (34%) |
| Alto-forno elétrico | 3.800 | 365 | 736 (19%) | 4 | **1.840 (48%)** | 292 (80%) | 146 (40%) |
| Aciaria elétrica | 4.000 | 398 | 736 (18%) | 4 | **1.840 (46%)** | 292 (73%) | 146 (37%) |
| Extratora de petróleo | 10.800 | 1.800 | 736 (7%) | 12 | **5.520 (51%)** | 292 (16%) | 438 (24%) |
| Estação de Manutenção MK1 | 12.000 | 1.064 | 736 (6%) | 13 | **5.980 (50%)** | 292 (27%) | 475 (45%) |
| Refinaria de petróleo | 27.000 | 2.978 | 736 (3%) | 29 | **13.340 (49%)** | 292 (10%) | 1.059 (36%) |

**Kit avançado**

| Máquina | Compra (R$) | Fabricação | Kits comprados, antes (4) | Kits agora | Kits comprados, agora | Kits próprios, antes | Kits próprios, agora |
|---|---|---|---|---|---|---|---|
| Fabricadora de Equipamentos | 3.000 | 726 | 2.552 (85%) | 2 | **1.600 (53%)** | 1.020 (140%) | 128 (18%) |
| Eletrolisador | 6.500 | 490 | 2.552 (39%) | 4 | **3.200 (49%)** | 1.020 (208%) | 255 (52%) |
| Reator químico | 7.200 | 989 | 2.552 (35%) | 4 | **3.200 (44%)** | 1.020 (103%) | 255 (26%) |
| Forno de redução H₂ | 8.500 | 688 | 2.552 (30%) | 5 | **4.000 (47%)** | 1.020 (148%) | 319 (46%) |
| Gerador avançado | 17.000 | 1.618 | 2.552 (15%) | 11 | **8.800 (52%)** | 1.020 (63%) | 701 (43%) |
| Estação de Manutenção MK2 | 36.000 | 2.560 | 2.552 (7%) | 22 | **17.600 (49%)** | 1.020 (40%) | 1.403 (55%) |
| Estação de Manutenção MK3 | 50.000 | 5.618 | 2.552 (5%) | 31 | **24.800 (50%)** | 1.020 (18%) | 1.976 (35%) |

**Explorações verificadas**
- Comprar ou fazer kits à mão para revender dá prejuízo. Fabricar rende a mesma margem dos demais componentes, salvo o arredondamento do preço para cima. Nenhuma empresa compra kits ou máquinas.
- Pedir, cancelar e trocar o responsável não muda o estoque.
- Recuperar antes da conversão elétrica usa os kits convencionais, mais baratos. Não é ganho indevido: a máquina ainda era convencional, e a conversão cobra os próprios materiais.

**Saves e serviços**
- Ordens criadas pela versão anterior deste PR abrem idênticas: conferi 1.254 ordens, 186 com kit aberto. O kit aberto rende o que ainda tinha, e os reservados que sobrarem voltam.
- Kits já guardados continuam no estoque, mas seguem a nova proporção: rendem mais nas máquinas pequenas e menos nas grandes.

## Decisões técnicas
- **A ordem fica na máquina.** É o que impede dois serviços na mesma máquina e faz a ordem acompanhar uma mudança de lugar.
- **A máquina só para enquanto o serviço é executado.** Esperando peça, energia ou o jogador, ela volta a produzir. Isso evita travar a máquina que fabrica os próprios kits.
- **Gerador em estação só com folga na rede,** um por vez. À mão, funciona até em apagão.
- **Kits são gastos ao abrir.** Cancelar, mover, remover ou converter devolve os fechados.
- **Emergência também para o kit avançado.** Sem isso, uma fábrica só com máquinas avançadas paradas não teria saída.
- **A caixa de ferramentas não é carga.** É um registro da partida; não se vende, não se perde e não se duplica.
- As demais interpretações estão no documento 10, seção 10.

## Arquivos
- Novos: `maintenance-rules-001.js` (parâmetros), `maintenance-001.js` (ordens e estações), `maintenance-view-001.js` (interface), `maintenance-models-001.js` (modelos), `tests/manutencao.mjs` e este relatório.
- Alterados: núcleo, página, economia, catálogos, projetos, energia, desgaste, painel de condição, modelos da rede e dos itens, nove testes e a documentação central.

## Testes
- Suíte: **63 de 63 arquivos**, com 26 testes novos.
- Os novos cobrem manutenção manual, automática, preventiva, corretiva e preditiva, filas, prioridades, sobreposição, abastecimento, apagões, cancelamento, mudança de lugar, conversão, evolução, saves e emergência.
- Nove testes existentes foram atualizados. Eles supunham que todo equipamento tem vendedor, que só a gasolina é vendida como produto ou que existe reparo pago. O teste do reparo pago foi retirado.
- Recuperação econômica: cinco máquinas em zero, sem dinheiro nem kits, saem da condição crítica com 316 coletas à mão.
- Saves: 8 fábricas da 0.3.103 abertas com o mesmo conteúdo, estoque e caixa.
- Chromium em tela de celular: painel, abas, estação, prévia, inventário e serviço no Modo operacional, sem erros nem rolagem lateral.

## Desempenho
Medido neste ambiente. Há 400 ms entre ticks. Os tempos variaram bastante entre medições.

| Situação | Tick mediano | 95% abaixo de |
|---|---|---|
| 0.3.103, 2.388 máquinas trabalhando (três medições) | 3,7 a 5,7 ms | 5,3 a 8,7 ms |
| 0.3.104, mesma fábrica (três medições) | 4,4 a 6,3 ms | 7,1 a 9,1 ms |
| 0.3.104, 449 estações e 2.200 máquinas, sem ordens | 9,4 ms | 12,7 ms |
| Idem, fila de 2.200 ordens, até 270 em serviço | 12,5 ms | 20,3 ms |
| Idem, com automação ligada | 12,8 ms | 19,7 ms |

- O cenário com 449 estações é um extremo proposital. A primeira medição dele deu 70 ms; guardar quais estações alcançam cada máquina resolveu.
- O save dessa fábrica de 2.388 máquinas passou de 748 para 843 KB, pelo histórico usado na previsão.

## Limitações
- Não testado: aparelho físico, controle, iniciantes, partida longa e taxa de quadros real.
- A emergência depende de minério de ferro e cobre. Com essas jazidas esgotadas, resta comprar kits, com o dinheiro da venda de madeira ou sucata.
- Uma máquina grande pode pedir mais kits do que uma estação MK1 guarda (20 de cada). O serviço continua conforme o abastecimento.
- Peças móveis das estações têm pivôs prontos, mas não são animadas.
- Voltar um save novo para a 0.3.103 não é garantido. Exporte uma cópia antes.

## Pendências
- Calibrar kits, preços, tempos e projetos em partida longa.
