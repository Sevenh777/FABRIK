# Ficha de design — Craqueador

**Data:** 28/12/2026. **Situação:** proposta, aguardando aprovação. Nenhum código alterado. Todos os valores são propostas.

## Problema
A cada 5 L de petróleo, a refinaria faz 3 L de diesel, 1 L de nafta e 1 L de resíduo. Só a nafta vira produto. O diesel serve apenas para veículos e o resíduo não tem uso. Quando o reservatório de um deles enche, a refinaria para até alguém drenar.

## Ficha
| Campo | Proposta | Referência |
|---|---|---|
| Chave e nome | `cracker` — Craqueador | A chave vai para o save e não muda mais |
| Função | Transforma as sobras da refinaria em nafta | Nenhuma máquina atual consome resíduo |
| Receita | 3 L de diesel + 1 L de resíduo → **1 L de nafta** (decisão 1) | Mesma proporção que sai da refinaria |
| Tempo | 4 s por ciclo, 15 por minuto | Igual à refinaria: um craqueador para cada uma |
| Tamanho | 1 × 1, sem espelhar | Igual à refinaria e ao reator |
| Portas | Diesel atrás, resíduo à esquerda, nafta na frente. Só tubos | Diesel e resíduo entram do mesmo lado em que saem de uma refinaria alinhada atrás dele |
| Energia | 300 kW | Reator 300, refinaria 450 |
| Construção | 6 tubos de aço, 3 válvulas industriais, 2 motores, 6 chapas de aço | Refinaria: 8, 4, 2, 8 e mais 4 estruturas |
| Preço | R$ 24.000 (preço-base 2.400) | Refinaria R$ 27.000, reator R$ 7.200 |
| Acesso | NEXUS, sem reputação. Também na fabricadora, com o projeto Sistemas de fluidos | Igual à refinaria |
| Desgaste | Elétrica, 120 dias, 26 kits elétricos (50% do preço) | Faixa aceita: 40% a 70% |
| Kit no depósito | 16 UV | Demais máquinas 1 × 1 |

## Modelo
- **Corpo:** base, torre de reação vertical com anéis, forno lateral e tubulação. Mesmo estilo e materiais da refinaria e do reator.
- **Peças móveis, sem animação:** válvula rotativa (gira no eixo vertical, pivô no centro do volante), rotor da bomba (gira no eixo horizontal, pivô no eixo do motor) e tampa do forno (abre, pivô na dobradiça).
- Versão simplificada para ver de longe.

## Efeito na economia
Uma extratora e uma refinaria, com venda do plástico pelo mercado. Preços simulados por uma hora de jogo, três partidas por caso. A simulação cobre só a venda; o ritmo de produção foi calculado pelas receitas.

| | Nafta por minuto | Reatores | Renda por minuto | O craqueador se paga em |
|---|---|---|---|---|
| Hoje | 15 L | 1, pela metade | R$ 666 | — |
| **Rende 1 L (recomendado)** | 30 L | 1, cheio | R$ 1.287 | cerca de 39 min |
| Rende 2 L | 45 L | 2 | R$ 1.866 | cerca de 26 min, com o segundo reator |

Hoje, extratora, refinaria e reator custam R$ 45.000 e se pagam em cerca de 68 min. As contas não incluem energia, tubos e manutenção.

O petróleo não se regenera. O craqueador não gasta mais petróleo, mas dobra (ou triplica) o plástico que cada jazida rende.

## Decisões do proprietário
1. **Rendimento.** Recomendado: 1 L. A sugestão inicial era 2 L, mas a medição mostrou que ele triplicaria a renda, e a validação integrada já registrou dinheiro sobrando nessa fase do jogo.
2. **Preço.** Recomendado: R$ 24.000.
3. **Acesso.** Recomendado: igual à refinaria.

## Limitações conhecidas
- Diesel usado nos veículos faz falta na proporção e deixa resíduo sobrando. Em volume grande, ainda será preciso drenar.
- Sem controle, o craqueador consome todo o diesel. Para guardar para os veículos, usa-se a reserva mínima do Reservatório Industrial, que já existe.
- Se a nafta não tiver destino, o craqueador para, e a refinaria também.

## Saves
Só acrescenta uma chave. Saves atuais devem abrir com zero craqueadores, o que será testado.

## Na implementação
Registro, modelo, portas, página do guia, testes e versão nova, pelo fluxo da skill `nova-maquina-3d`. Uma etapa no microtutorial MT-15 fica fora, salvo pedido.
