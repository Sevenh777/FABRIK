# FABRIK 3D — Infraestrutura industrial

**Versão:** 1.3 | **Estado:** decisões de energia e de desgaste aprovadas | **Data:** 25/12/2026

Trata da energia (05.1, seções 1 a 4) e do desgaste das máquinas (05.2, seções 5 a 7). Manutenção definitiva, armazenamento, logística e expansão ainda não têm decisões registradas aqui.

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
| 48 | 26 | Reparo | Provisório e pago, a ser substituído pela manutenção da Fase 05.3. |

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
- **Reparo (26):** devolve 100% e encerra a falha. O preço é proporcional ao dano.

## 7. Parâmetros provisórios do desgaste
Fonte única: `laboratorio-3d/wear-rules-001.js`.

| Categoria | Máquinas | De 100% a 0, sem parar | Perda máxima | Consumo máximo |
|---|---|---|---|---|
| Convencional | A combustível, inclusive o gerador a carvão | 80 dias de jogo (16 h reais) | 50% | +40% |
| Elétrica | Versões elétricas, bomba, extratora de petróleo e refinaria | 120 dias (24 h) | 40% | +35% |
| Avançada | Gerador avançado, fabricadora, eletrolisador, reator e forno a hidrogênio | 160 dias (32 h) | 30% | +25% |

Os geradores não aumentam o consumo: a perda deles é só de potência.

| Integridade | Perda convencional | Perda elétrica | Perda avançada |
|---|---|---|---|
| 75% | 1,6% | 1,2% | 0,9% |
| 50% | 8,8% | 7,1% | 5,3% |
| 25% | 24,4% | 19,5% | 14,6% |
| 10% | 38,4% | 30,7% | 23,1% |

- Esforço do gerador: acima de 70% da potência, o trabalho pesa mais, até 1,5 vez a plena carga.
- Falhas: em média a cada 450 ticks de trabalho (3 min) com 10% e a cada 150 (1 min) perto de zero. Cada uma dura 50 ticks (20 s).
- Reparo provisório: 40% do preço da máquina, vezes a integridade perdida.
- Faixas do painel: crítica abaixo de 10%, desgaste avançado abaixo de 50%.

## 8. Fora da etapa de desgaste
Representação visual do desgaste nos modelos, manutenção definitiva, peças de reposição, reparo em lote, desgaste de painéis, baterias e logística, e animações.
