# FABRIK 3D — Infraestrutura industrial

**Versão:** 1.0 | **Estado:** decisões de energia aprovadas | **Data:** 25/12/2026

Abre a Fase 05. Trata só da energia (05.1). Manutenção, armazenamento, logística e expansão ainda não têm decisões registradas aqui.

## 1. Decisões aprovadas
| Nº | Tema | Decisão |
|---|---|---|
| 1 | Déficit | Falta de geração provoca apagão global. |
| 2 | Rede | Uma só rede elétrica, global. |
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

## 2. Interpretação técnica (Fase 05.1)
As decisões deixavam estes pontos em aberto. Foram resolvidos assim e podem ser revistos:
- **Rede global e trechos separados (2):** todo trecho com alguma fonte entra no mesmo balanço, mesmo sem cabo entre eles. Postes sem nenhuma fonte no trecho ficam desconectados, e as máquinas deles não contam na demanda.
- **Setor de um poste (3 e 17):** são as máquinas que ele alimenta. A potência que só passa pelo poste a caminho de outros não conta no limite dele.
- **Divisão entre postes:** a máquina ao alcance de vários fica com o de maior folga.
- **Ligação direta:** uma máquina ao lado de uma fonte pode ser alimentada por ela, sem poste e sem limite de setor.
- **Demanda durante o apagão:** é a que haverá ao religar, para a rede não ligar e desligar em sequência.
- **Reserva para religar (20):** quando a geração sozinha não cobre a demanda, as baterias precisam acumular alguns segundos de carga antes.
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

## 4. Fora desta etapa
Animação das peças móveis, manutenção, danos, perdas, prioridade entre máquinas e novas fontes de energia.
