# FABRIK 3D — Infraestrutura industrial

**Versão:** 1.1 | **Estado:** decisões de energia aprovadas | **Data:** 25/12/2026

Abre a Fase 05. Trata só da energia (05.1). Manutenção, armazenamento, logística e expansão ainda não têm decisões registradas aqui.

## 1. Decisões aprovadas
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

## 4. Fora desta etapa
Animação das peças móveis, manutenção, danos, perdas, prioridade entre máquinas e novas fontes de energia.
