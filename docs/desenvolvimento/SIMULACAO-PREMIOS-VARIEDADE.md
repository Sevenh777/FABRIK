# Simulação: prêmios por 20 e por 68 produtos

**Data:** 28/12/2026. **Base:** LAB 0.3.133. **Situação:** recomendação aprovada pelo proprietário e incluída na LAB 0.3.134 (`RELATORIO-PREMIOS-VARIEDADE.md`).

## Como foi simulado
Um jogador começa com R$ 1.800 e reinveste. Para cada produto novo, compra uma linha inteira aos preços reais e vende no mercado do jogo, com queda de preço, produto novo, Em alta e custo de manutenção. Perfis conforme quanto as linhas rendem em relação ao máximo: lento (6%), médio (10%) e eficiente (50%).

**Limites do modelo:** o tempo de construção é uma suposição (2 minutos mais 1 por máquina). Não há mapa, esteiras, energia detalhada, jazidas esgotadas nem contratos. O perfil médio é uma suposição, não medição de jogadores. Os números servem para ordem de grandeza.

## Situação ao chegar em cada marco
| Perfil | 20 produtos: renda | Saldo | 68 produtos: renda | Saldo |
|---|---|---|---|---|
| Lento | R$ 443/min | R$ 2.475 | R$ 4.316/min | R$ 636 mil |
| Médio | R$ 747/min | R$ 9.500 | R$ 7.073/min | R$ 1,5 milhão |
| Eficiente | R$ 3.680/min | R$ 111 mil | R$ 35.345/min | R$ 10 milhões |

## Quanto vale cada prêmio, em minutos de renda
| Prêmio | Lento | Médio | Eficiente |
|---|---|---|---|
| 20 produtos: R$ 5.000 | 11 | 7 | 1 |
| 20 produtos: **R$ 10.000** | 23 | 13 | 3 |
| 68 produtos: R$ 50.000 | 12 | 7 | 1 |
| 68 produtos: **R$ 250.000** | 58 | 35 | 7 |

## Conclusões
- Nenhum valor desequilibra: o tempo até os 68 produtos muda no máximo 4 minutos em mais de 12 horas.
- R$ 50.000 aos 68 seria quase imperceptível, de 0,5% a 8% do saldo.
- **Recomendação:** R$ 10.000 aos 20 (cerca de 3 linhas novas) e R$ 250.000 aos 68.
- **Critério recomendado:** contar só produtos com 10 unidades vendidas, como no prêmio de produto novo, para não bastar vender uma unidade de cada.
- **Observação:** no modelo, o dinheiro deixa de limitar o jogador depois de 20 a 30 produtos e se acumula. É um tema para a validação integrada, a confirmar em partida real.
