# Fase 05.3 — Manutenção industrial

**Estado:** implementada, aguarda aprovação | **Versão:** LAB 0.3.103 → 0.3.104 | **Data:** 25/12/2026
**Branch:** `claude/ecstatic-pasteur-ss8r59` | **Base:** `6bac4b2` | **Commit do código:** `a78cd30`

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
| Kit | Recupera | Tempo à mão | Receita | Emergência, à mão | Compra |
|---|---|---|---|---|---|
| Mecânico | 25% | 15 s | 1 engrenagem, 1 ferro | 12 minérios de ferro, 4 madeiras | R$ 74 (FERRUM) |
| Elétrico | 25% | 24 s | 4 fios, 2 terminais, 1 bobina | 18 minérios de cobre, 6 de ferro, 4 madeiras | R$ 184 (VÉRTICE) |
| Avançado | 25% | 36 s | 1 circuito, 1 rolamento, 1 bobina | 2 kits mecânicos, 3 elétricos | R$ 638 (VÉRTICE) |

| Estação | Alcance | Simultâneos | Ritmo | Energia | Kits (por tipo) |
|---|---|---|---|---|---|
| MK1 | 8 células | 1 | 1× | 150 kW | 60 (20) |
| MK2 | 14 | 2 | 1,5× | 300 kW | 120 (40) |
| MK3 | 22 | 4 | 2,25× | 600 kW | 240 (80) |

Ociosa, a estação gasta 10%. A lista completa, com receitas e projetos, está no documento 10, seção 11.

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
- Suíte: **63 de 63 arquivos**, com 23 testes novos.
- Os novos cobrem manutenção manual, automática, preventiva, corretiva e preditiva, filas, prioridades, sobreposição, abastecimento, apagões, cancelamento, mudança de lugar, conversão, evolução, saves e emergência.
- Nove testes existentes foram atualizados. Eles supunham que todo equipamento tem vendedor, que só a gasolina é vendida como produto ou que existe reparo pago. O teste do reparo pago foi retirado.
- Recuperação econômica: cinco máquinas em zero, sem dinheiro nem kits, voltam com 292 coletas à mão.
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
- Uma máquina barata pode custar menos nova do que a manutenção com kits comprados: uma fornalha custa R$ 90 e quatro kits mecânicos, R$ 296. Fazer os kits (cerca de R$ 30 em peças cada) reduz a diferença.
- Peças móveis das estações têm pivôs prontos, mas não são animadas.
- Voltar um save novo para a 0.3.103 não é garantido. Exporte uma cópia antes.

## Pendências
- Calibrar kits, preços, tempos e projetos em partida longa.
- Decidir a relação entre o preço dos kits e o das máquinas baratas.
