# Relatório — A linha de produção vale mais que o clique (LAB 0.3.142)

**Data:** 29/12/2026. **Versão anterior:** 0.3.141. **Branch:** `claude/upbeat-tesla-24mum4`. **Proposta:** `PROPOSTA-MAO-X-LINHA.md`, aprovada nos cinco itens.

## O que mudou para o jogador
| Item | Antes | Agora |
|---|---|---|
| Fabricar à mão | Instantâneo | Bancada: tábua e fio 5 s por lote; engrenagem e caixa 12 s. Uma receita por vez, com fila, progresso e Cancelar |
| Próximo passo | Tábuas, caixas, cobre e fio, quase tudo à mão | Linhas de cobre, de engrenagens e de tábuas |
| Prêmio de Produto novo | Qualquer venda | Só venda por esteira |
| Contratos | 5 produtos e 2 linhas | 4 produtos vendidos por esteira |
| Tutorial | 25 etapas; ferro recolhido da fornalha e da esteira | 28 etapas; depósito na saída da fornalha, que guarda 20 e vende o resto |

- Vender à mão continua permitido e paga o preço normal.
- O Depósito simples ganhou **Guardar: Nada, 20, 50 ou 100** e a Saída automática à vista. A retirada à mão pega tudo, inclusive a reserva.
- A reserva cede quando o depósito passa de 90% de ocupação, para não travar a linha.
- Os prêmios por 20 e por todos os produtos não mudaram: contam qualquer venda.

## Medições
Simulação no núcleo, com um jogador automático que não erra nem para para pensar. Uma pessoa demora mais. O ganho à mão desconta o ferro e o cobre já prontos que a receita gasta.

| Medida | 0.3.141 | 0.3.142 |
|---|---|---|
| Tutorial, tempo de fábrica (mediana) | 2,8 min | 3,9 min |
| Do fim do tutorial aos contratos (mediana) | 2,8 min | 6 min (4,6 a 9,9) |
| Ganho máximo à mão | R$ 312 / min | R$ 72 / min |
| Linha de ferro | R$ 184 / min | Igual: a linha não mudou |
| Mesma linha, já com o preço em queda | R$ 151 / min sem reserva | R$ 157 / min com reserva de 20 |
| De R$ 0 a uma mineradora, só com tábuas | não medido | 4,4 min de bancada, fora a coleta |

- **Abaixo da meta:** a proposta previa de 8 a 15 minutos até os contratos. A mediana ficou em 6. Não mexi em preços. O teste com pessoas dirá se é preciso ajustar.
- **Tutorial:** terminou nos 160 mapas sorteados da última medição.
- **Cartão até os contratos:** 156 de 160. Nos outros 4, o jogador automático não achou rota direta para o cobre ou a madeira.

## Defeitos encontrados e corrigidos no caminho
1. Depósito colocado de costas para a fornalha fazia o tutorial pular a etapa. Agora a instrução pede para girar.
2. Em 17 de 150 mapas, a fornalha era sugerida quase encostada na Expedição, sem espaço para a montadora. A posição sugerida agora deixa pelo menos 7 células. Nenhum mapa ficou curto em 150. Mapas sem rota até a Expedição caíram de 14 para 6.
3. Com a linha de cobre pronta, o jogo podia tomá-la pela linha de ferro.
4. O botão Colocar do Próximo passo não mostrava o lugar (defeito da 0.3.140).
5. O cartão prometia prêmio de um produto já pago.

## Saves
- Save anterior abre com a bancada vazia e os depósitos sem reserva.
- Contratos já abertos pela regra antiga continuam abertos.
- Quem estava no meio do tutorial, com esteiras já saindo da fornalha, segue sem o depósito.
- Recarregar no meio da fila não perde nem repete itens. Fila inválida é recusada.
- Campos novos, opcionais: `bench`, `keep` no depósito e `variety.contracts`. IDs novos: C04-22, C04-23 e C04-24.
- **Voltar para a 0.3.141:** a fábrica abre, mas o que estava na bancada se perde. O progresso do tutorial na volta não foi testado.

## Testes
- Suíte completa: ver `TESTES.md`.
- Arquivo novo: `tests/bancada.mjs`, com 11 testes.
- Ajustados à regra nova: `variedade`, `proximo-passo`, `partida-integral`, `capitulo-logistica`, `capitulo-contratos`, `capitulo-fabricacao`, `tutorial-curto`, `motor-treinamento`, `conquistas`, `fabricacao-manual`, `campanha-sem-loja` e `validacao-integrada`.
- `capitulo-contratos` falhava às vezes por causa do próprio teste: ele pausa as vendas, e em alguns mapas o ferro parado bloqueava a faixa das tábuas. O sorteio agora evita esse mapa. No jogo, com as vendas ligadas, a entrega termina.
- Chromium em 412 × 915 e 915 × 412: etapas do depósito, painel, bancada, selo, cartão e lugar da montadora, sem erros.

## Não testado
- Aparelho físico e controle.
- Pessoas iniciantes: se entendem o depósito e se conseguem montar as três linhas.
- O tutorial inteiro tocado na tela. O percurso completo foi simulado no núcleo; na tela, conferi as etapas novas.
