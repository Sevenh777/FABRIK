# FABRIK 3D — Infraestrutura industrial

**Versão:** 1.4 | **Estado:** decisões de energia, desgaste e manutenção aprovadas | **Data:** 25/12/2026

Trata da energia (05.1, seções 1 a 4), do desgaste das máquinas (05.2, seções 5 a 8) e da manutenção (05.3, seções 9 a 12). Armazenamento, logística e expansão ainda não têm decisões registradas aqui.

## 1. Decisões aprovadas: energia
| Nº | Tema | Decisão |
|---|---|---|
| 1 | Déficit | Falta de geração apaga toda a rede fisicamente conectada (ver 21). |
| 2 | Rede | Uma só rede elétrica, global, para o que estiver fisicamente conectado (ver 21). |
| 3 | Postes | Capacidade de transmissão por categoria. |
| 4 | Transmissão | Sem perdas. |
| 5 | Ociosidade | Máquina ociosa tem consumo residual reduzido. |
| 6 | Baterias | Capacidade limitada e carga automática. |
| 7 | Prioridade | Igual para todas as máquinas. |
| 8 | Solar | Geração varia com o horário. |
| 9 | Combustível | Gerador ligado consome combustível constantemente. |
| 10 | Geradores avançados | Mais capacidade e mais eficiência. |
| 11 | Painel central | Geração, consumo, armazenamento e déficit. |
| 12 | Mapa | Modo de visualização da infraestrutura elétrica. |
| 13 | Restabelecimento | Automático, preservando o progresso da produção. |
| 14 | Sobrecarga | Sem danos físicos. |
| 15 | Unidades | kW, MW e kWh. |
| 16 | Componentes | Postes, geradores, baterias e subestações. |
| 17 | Sobrecarga de poste | Interrompe só o setor que ele alimenta. |
| 18 | Cores | Verde normal, amarelo próximo do limite, vermelho sobrecarga, cinza desconectado. |
| 19 | Potência das baterias | Limites de carga e descarga por categoria. |
| 20 | Religamento | Automático, após breve estabilidade. |
| 21 | Conectividade física | Só instalações fisicamente conectadas dividem geração e armazenamento. Trechos desconectados não trocam energia, e o apagão por déficit fica na rede em déficit. |
| 22 | Capacidade de transmissão | Postes, torres e subestações contam o consumo que atendem e a potência que transmitem aos demais. Conexões redundantes não duplicam capacidade nem energia. |

As decisões 21 e 22 são complementares e prevalecem sobre a leitura inicial das decisões 1, 2, 3 e 17.

## 2. Interpretação técnica (Fase 05.1)
- **O que conecta (21):** cabos entre postes, torres e subestações, e a vizinhança entre esses componentes, geradores, painéis e baterias. Uma máquina ao alcance de duas redes recebe só de uma e não as une.
- **Barramento:** geradores, painéis e baterias vizinhos entre si formam um ponto comum, sem limite próprio. O limite é dos postes.
- **Cabos:** são automáticos, pela distância. Se há um poste de capacidade suficiente bem no caminho, o cabo passa por ele, sem pular.
- **Caminhos paralelos (22):** somam a capacidade própria de cada poste. A energia se divide entre eles, e o que passa por um não conta no outro.
- **Carga das baterias:** também ocupa a linha, mas só usa a capacidade que sobra depois das máquinas. Não provoca sobrecarga.
- **Sobrecarga (17 e 22):** desarma o poste no limite mais próximo da carga. Param as máquinas dele e as que dependiam dele para receber energia; quem tem outro caminho com capacidade continua ligado. No mapa, o poste fica vermelho e o trecho depois dele, cinza.
- **Trecho isolado com fonte própria:** quando a geração local não sustenta o trecho sozinha, ele fica todo desligado.
- **Divisão entre postes:** a máquina ao alcance de vários fica com o de maior folga.
- **Ligação direta:** uma máquina ao lado de uma fonte pode ser alimentada por ela, sem poste.
- **Demanda durante o desligamento:** é a que haverá ao religar, para a rede não ligar e desligar em sequência.
- **Reserva para religar (20):** baterias de um trecho desligado precisam acumular alguns segundos de carga antes de contar.
- **Máquina desligada pelo jogador:** consumo zero.

## 3. Parâmetros provisórios
Fonte única: `laboratorio-3d/power-rules-001.js`. Preços e requisitos ficam em `economy-001.js`.

| Componente | Potência ou capacidade | Alcance | Cabo |
|---|---|---|---|
| Gerador a carvão | 360 kW (77 kWh por carvão) | 7 × 7 | — |
| Gerador avançado | 1,2 MW (128 kWh por carvão) | 8 × 8 | — |
| Painel solar | 240 kW ao meio-dia, zero das 18h às 6h | 7 × 7 | — |
| Bateria industrial | 100 kWh; carga 150 kW, descarga 300 kW | 7 × 7 | — |
| Banco de baterias | 600 kWh; carga 450 kW, descarga 900 kW | 8 × 8 | — |
| Poste | 1,5 MW | 7 × 7 | 6 células |
| Torre de transmissão | 4,5 MW | 7 × 7 | 10 células |
| Subestação | 15 MW | 14 × 14 | 10 células |

- Consumo ocioso: 10% do nominal. Amarelo a partir de 85% do limite.
- Religamento: 5 ticks estáveis (2 s). Reserva das baterias: 25 ticks (10 s).
- Um dia de jogo tem 1.800 ticks; um tick vale 1/75 h. A unidade de potência antiga equivale a 75 kW.

## 4. Fora da etapa de energia
Animação das peças móveis, perdas, prioridade entre máquinas e novas fontes de energia.

## 5. Decisões aprovadas: desgaste (Fase 05.2)
A numeração continua a da energia. A coluna "05.2" traz o número usado na aprovação.

| Nº | 05.2 | Tema | Decisão |
|---|---|---|---|
| 23 | 1 | Máquinas sujeitas | Desgaste em máquinas de produção, extração e geração energética. |
| 24 | 2 | Causa | Proporcional ao tempo efetivamente trabalhado e ao trabalho realizado. |
| 25 | 3 | Ociosidade | Não desgasta. |
| 26 | 4 | Jogo fechado | Não desgasta. |
| 27 | 5 | Ritmo | Lento, perceptível principalmente em partidas longas. |
| 28 | 6 | Eficiência | Perda contínua, mais intensa em condições críticas. |
| 29 | 7 | Consumo | Aumento progressivo do consumo energético. |
| 30 | 8 | Qualidade | A dos produtos é preservada. |
| 31 | 9 | Falhas | Falhas temporárias possíveis em condições críticas. |
| 32 | 10 | Condição crítica | Abaixo de 10%. |
| 33 | 11 | Integridade zero | Interrompe a operação, sem destruir a máquina. |
| 34 | 12 | Tecnologia avançada | Maior durabilidade e eficiência. |
| 35 | 13 | Interrupção elétrica | Não provoca desgaste adicional. |
| 36 | 14 | Esforço | Esforço operacional elevado aumenta o desgaste, quando aplicável. |
| 37 | 15 | Informação | Inspeção individual e painel central de condição industrial. |
| 38 | 16 | Alertas | Agrupados por gravidade, sem notificações repetitivas. |
| 39 | 17 | Aparência | **Revisada em 25/12/2026.** O desgaste não altera a aparência das máquinas. A condição é comunicada só pela interface. |
| 40 | 18 | Máquina nova | Começa com 100%. |
| 41 | 19 | Saves anteriores | As máquinas começam com 100%. |
| 42 | 20 | Remoção e reinstalação | Preservam a integridade individual. |
| 43 | 21 | Geradores | Desgastados, produzem menos potência com o mesmo combustível. |
| 44 | 22 | Fim da falha | Recuperação automática após intervalo. |
| 45 | 23 | Durante a falha | Materiais e progresso produtivo preservados. |
| 46 | 24 | Exceções | Painéis solares e baterias não desgastam nesta fase. |
| 47 | 25 | Detalhes visuais | **Revisada em 25/12/2026.** Sem ferrugem, peças danificadas ou detalhes geométricos. Modelos, materiais, componentes móveis e pivôs originais são preservados. |
| 48 | 26 | Reparo | **Substituída em 25/12/2026** pela decisão 75. O reparo provisório e pago foi removido na Fase 05.3. |

**Mudança de direção visual (17 e 25).** O texto original pedia representação visual progressiva, com ferrugem, peças danificadas e detalhes geométricos. Ela chegou a ser implementada na Fase 05.2 e foi retirada por decisão do proprietário, antes da mesclagem.

## 6. Interpretação técnica do desgaste
- **Trabalho efetivo (2 e 3):** só conta o tick em que a máquina está "Operando". Esperar material, energia ou espaço na saída é ociosidade.
- **Tempo e trabalho (2):** com a máquina nova, cada um responde por metade. Uma máquina gasta produz menos por tick, então a parte do trabalho também cai.
- **Geradores (2, 3 e 14):** o trabalho é a energia aproveitada. Ligado sem demanda, o gerador queima combustível, mas não desgasta.
- **Esforço elevado (14):** só se aplica aos geradores, os únicos com carga variável. As demais máquinas trabalham sempre no ritmo nominal.
- **Consumo maior (7):** as elétricas pedem mais potência. As convencionais queimam mais combustível por peça. O consumo ocioso não muda.
- **Falha (9, 22 e 23):** a elétrica fica com o consumo ocioso; o gerador não queima combustível. A contagem só anda com o jogo aberto.
- **Integridade zero (11):** a máquina não consome energia nem combustível.
- **Máquinas guardadas (20):** a última recolhida é a primeira reinstalada, antes das novas. Uma unidade usada não pode ir para armazém como carga, porque perderia o registro.
- **Conversão elétrica:** preserva o percentual.
- **Interface (17 e 25):** a condição aparece na ficha da máquina, no painel central, nos alertas, no contador do menu e no inventário, para as unidades usadas.
- **Reparo (26):** substituído pela manutenção (seção 9).

## 7. Parâmetros provisórios do desgaste
Fonte única: `laboratorio-3d/wear-rules-001.js`.

| Categoria | Máquinas | De 100% a 0, sem parar | Perda máxima | Consumo máximo |
|---|---|---|---|---|
| Convencional | A combustível, inclusive o gerador a carvão | 80 dias de jogo (16 h reais) | 50% | +40% |
| Elétrica | Versões elétricas, bomba, extratora de petróleo, refinaria e estação MK1 | 120 dias (24 h) | 40% | +35% |
| Avançada | Gerador avançado, fabricadora, eletrolisador, reator, forno a hidrogênio e estações MK2 e MK3 | 160 dias (32 h) | 30% | +25% |

Os geradores não aumentam o consumo: a perda deles é só de potência.

| Integridade | Perda convencional | Perda elétrica | Perda avançada |
|---|---|---|---|
| 75% | 1,6% | 1,2% | 0,9% |
| 50% | 8,8% | 7,1% | 5,3% |
| 25% | 24,4% | 19,5% | 14,6% |
| 10% | 38,4% | 30,7% | 23,1% |

- Esforço do gerador: acima de 70% da potência, o trabalho pesa mais, até 1,5 vez a plena carga.
- Falhas: em média a cada 450 ticks de trabalho (3 min) com 10% e a cada 150 (1 min) perto de zero. Cada uma dura 50 ticks (20 s).
- Faixas do painel: crítica abaixo de 10%, desgaste avançado abaixo de 50%.

## 8. Fora da etapa de desgaste
Representação visual do desgaste nos modelos, desgaste de painéis, baterias e logística, e animações.

## 9. Decisões aprovadas: manutenção (Fase 05.3)
A coluna "05.3" traz o número usado na aprovação.

| Nº | 05.3 | Tema | Decisão |
|---|---|---|---|
| 49 | 1 | Custo | Manutenção exige peças e custos de serviço, quando aplicável. |
| 50 | 2 | Tipos | Preventiva, corretiva e preditiva. |
| 51 | 3 | Manual | Disponível desde o início. |
| 52 | 4 | Ferramentas | Reutilizáveis e obrigatórias na manutenção manual. |
| 53 | 5 | Kits | Específicos por categoria de máquina. |
| 54 | 6 | Origem dos kits | Compráveis ou fabricáveis. |
| 55 | 7 | Consumo | Proporcional à integridade recuperada. |
| 56 | 8 | Recuperação | Parcial ou completa. |
| 57 | 9 | Duração | Proporcional ao desgaste recuperado e à complexidade. |
| 58 | 10 | Produção | Interrompida durante o serviço. |
| 59 | 11 | Preservação | Materiais e progresso produtivo preservados integralmente. |
| 60 | 12 | Preventiva automática | Percentual configurável. |
| 61 | 13 | Previsão | Tempo até a condição crítica, pelo histórico operacional. |
| 62 | 14 | Ordens | No painel de condição industrial. |
| 63 | 15 | Lote | Seleção de máquinas e de categorias. |
| 64 | 16 | Automação | Desbloqueada por pesquisa tecnológica. |
| 65 | 17 | Estações | Físicas, com cobertura limitada. |
| 66 | 18 | Abastecimento | Manual ou por esteiras funcionais. |
| 67 | 19 | Simultâneos | Capacidade limitada de atendimentos. |
| 68 | 20 | Prioridades | Configuráveis pelo jogador. |
| 69 | 21 | Falta de peças | Pausa o atendimento e gera alerta agrupado. |
| 70 | 22 | Energia | Consumo durante os serviços e residual na ociosidade. |
| 71 | 23 | Geradores | Manutenção manual possível durante apagões. |
| 72 | 24 | Vida útil | Máquinas recuperáveis indefinidamente. |
| 73 | 25 | Evolução | Estações superiores têm maior alcance, velocidade e capacidade. |
| 74 | 26 | Aparência | Original preservada. Condição só pela interface. |
| 75 | 27 | Reparo provisório | Removido completamente. |
| 76 | 28 | Jogo fechado | Nenhuma manutenção. |
| 77 | 29 | Caixa de ferramentas | Gratuita no inventário inicial e na migração dos saves, sem duplicação. |
| 78 | 30 | Proximidade | A manutenção manual exige presença física no Modo operacional. |
| 79 | 31 | Lote manual | Cria fila de serviços presenciais. |
| 80 | 32 | Dinheiro | Manutenção própria consome peças, sem cobrança. Dinheiro só na compra de recursos ou contratação de serviços. |
| 81 | 33 | Fornecedores | FERRUM: kits mecânicos. VÉRTICE: kits elétricos e avançados. |
| 82 | 34 | Unidades | Kits inteiros, sem recuperação gratuita por arredondamento. |
| 83 | 35 | Sobreposição | Estações dividem os serviços conforme a disponibilidade, sem atendimento duplicado. |
| 84 | 36 | Apagão | Pausa os serviços automáticos, com peças e progresso preservados. |
| 85 | 37 | Desgaste das estações | Também desgastam. Manutenção manual ou por outra estação. |
| 86 | 38 | Drones | Não nesta fase. Só estações e indicadores na interface. |
| 87 | 39 | Emergência | Kits básicos feitos à mão, sem máquinas energizadas. |
| 88 | 40 | Padrão | Preventiva automática desativada. |

## 10. Interpretação técnica da manutenção
- **Ordem (14):** pertence à máquina, uma por vez. Acompanha a máquina quando ela é movida e fica no save. Por isso, duas estações nunca atendem a mesma.
- **Quando a máquina para (10 e 21):** só enquanto o serviço é executado. Sem peças, sem energia na estação ou sem o jogador por perto, ela volta a produzir. Assim, a máquina que faz os kits não fica presa à própria manutenção.
- **Kits por máquina (5, 7 e 8):** cada máquina tem a sua quantidade para a recuperação integral, conforme o porte e a complexidade. Uma fornalha pede 2 kits mecânicos; um gerador a carvão, 44. O mínimo é 2, para a recuperação parcial ser sempre possível.
- **Consumo de kits (7 e 34):** o kit é gasto ao ser aberto. A sobra de um kit aberto não volta. O custo segue a integridade perdida, arredondada para cima.
- **Cancelar, remover ou converter (11):** devolve os kits reservados ainda fechados. A integridade já recuperada fica.
- **Tipos (2):** corretiva, abaixo de 10%; preventiva, acima disso; preditiva, criada pela previsão. O serviço é o mesmo.
- **Previsão (13):** média do ritmo de desgaste de cada máquina, com mais peso no período recente. Sem histórico, não há previsão.
- **Automação (12, 16 e 40):** vale para as máquinas ao alcance de uma estação. As estações só são obtidas por pesquisa; a preventiva e a preditiva vêm desativadas.
- **Caixa de ferramentas (4 e 29):** é um registro permanente da partida, não uma carga. Não pode ser vendida, perdida, guardada nem duplicada.
- **Fila presencial (30 e 31):** o jogador faz um serviço por vez, o de maior prioridade entre os que estão ao alcance. Afastar-se pausa.
- **Geradores em estação (22, 23 e 36):** a estação só começa se a rede aguentar sem aquele gerador, e atende um por rede. Para a manutenção não provocar um apagão. À mão, não há essa restrição.
- **Estações (35 e 37):** uma estação em serviço não atende outras e nunca atende a si mesma. Não há espera circular.
- **Dinheiro (1 e 32):** o custo do serviço são as peças e a energia da estação. Não há serviço contratado de terceiros nesta fase.
- **Emergência (39):** os três kits podem ser feitos à mão. O avançado usa kits dos outros dois, para que nenhuma máquina avançada fique sem saída. Custa mais que a receita normal.
- **Evolução (25):** no lugar, com o kit da versão seguinte. O kit anterior volta ao inventário, com o próprio desgaste.

## 11. Parâmetros provisórios da manutenção
Fonte única: `laboratorio-3d/maintenance-rules-001.js`. Preços e projetos ficam em `economy-001.js`; a energia, em `power-rules-001.js`.

| Kit | Máquinas | Kits de 0 a 100% | Tempo à mão, de 0 a 100% | Receita (montadoras) | Emergência, à mão | Unidades por fabricação | Compra, por unidade |
|---|---|---|---|---|---|---|
| Mecânico | Convencionais | 2 a 44 | 60 s | 1 engrenagem, 1 ferro | 12 minérios de ferro, 4 madeiras | 10 | R$ 24 na FERRUM |
| Elétrico | Elétricas | 2 a 29 | 96 s | 4 fios de cobre, 2 terminais, 1 bobina | 18 minérios de cobre, 6 de ferro, 4 madeiras | 2 | R$ 460 na VÉRTICE |
| Avançado | Avançadas | 2 a 31 | 144 s | 1 circuito, 1 rolamento, 1 bobina | 10 kits mecânicos, 8 elétricos | 4 | R$ 800 na VÉRTICE |

| Estação (2 × 2) | Alcance | Simultâneos | Ritmo | Energia | Kits (por tipo) | Projeto |
|---|---|---|---|---|---|---|
| MK1 | 8 células | 1 | 1× | 150 kW | 60 (20) | Manutenção automatizada, exige Eletrificação |
| MK2 | 14 | 2 | 1,5× | 300 kW | 120 (40) | Manutenção avançada |
| MK3 | 22 | 4 | 2,25× | 600 kW | 240 (80) | Manutenção industrial |

| Kit de instalação | Receita na fabricadora |
|---|---|
| MK1 | 1 estrutura, 6 chapas de aço, 12 engrenagens, 2 motores, 12 fios |
| MK2 | 2 estruturas, 10 chapas de aço, 4 motores, 6 rolamentos, 4 circuitos, 20 fios |
| MK3 | 4 estruturas, 16 chapas de aço, 6 motores, 4 caixas de transmissão, 4 módulos de controle, 6 circuitos |

- Consumo ocioso da estação: 10%. Desgastada, ela atende mais devagar.
- Alcance da manutenção manual: 2,5 células da borda da máquina.
- Preventiva: de 20% a 90%. Preditiva: de 1 a 30 dias antes da condição crítica.
- Distribuição das ordens a cada 2 s; verificação automática a cada 10 s; amostra do histórico a cada 450 ticks (3 min).
- Prioridade alta, normal ou baixa, por ordem e por categoria.

### Balanceamento dos custos
Revisado em 25/12/2026, ainda na Fase 05.3. Referência provisória: a recuperação integral com kits comprados custa de 40% a 70% do preço de compra da máquina.

- As quantidades ficam em `fullKits` e a faixa em `repairShare`, no mesmo arquivo.
- O preço do kit usa o multiplicador de compra das máquinas que ele atende: 6 no mecânico, 10 no elétrico e no avançado.
- Com kits próprios, a recuperação integral custa de 18% a 58% da fabricação da máquina, e no máximo 13% do gasto com kits comprados.
- Preços de tabela, sem o desconto de reputação. A fabricação é medida pelo preço-base dos materiais. As estações não têm vendedor; o valor delas é só o de referência.
- Exceção à proporção: `perItem` das estações não mudou. Uma máquina grande pode pedir mais kits do que a estação guarda, e o serviço continua conforme o abastecimento.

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

## 12. Fora da etapa de manutenção
Drones de manutenção, serviço contratado de terceiros, animações e desgaste de painéis, baterias e logística.
