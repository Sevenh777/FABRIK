# Conquistas com fases

**Data:** 29/12/2026. **Base:** LAB 0.3.140 (`026779f`). **Situação:** aprovada pelo proprietário e implementada na LAB 0.3.141 (`RELATORIO-CONQUISTAS.md`), aguardando aprovação para mesclar.

## 1. A ideia
Cada produto vendido **automaticamente** faz crescer um selo com nome e frase. O selo tem três fases, então a mesma linha continua dando motivo para ampliar.

> **ENGRENANDO** · Bronze
> 50 engrenagens vendidas automaticamente
> *"Quando uma peça gira, a fábrica inteira acorda."*

## 2. Papel de cada sistema
| Sistema | Pergunta que responde | Quando |
|---|---|---|
| Próximo passo (0.3.140) | O que faço agora? | Do tutorial aos contratos |
| **Conquistas** | Até onde esta fábrica pode ir? | Do primeiro produto automático ao fim do jogo |
| Contratos | Quem precisa do que eu faço? | Depois de 5 produtos e 2 linhas |

## 3. Fases
| Fase | Meta por esteira | Tempo com 1 linha de engrenagens | O que ensina |
|---|---|---|---|
| Bronze | 50 | cerca de 4 min | A linha funciona |
| Prata | 250 | cerca de 20 min | Manter abastecida |
| Ouro | 1.000 | cerca de 80 min; com 4 linhas, 20 min | Ampliar |

Estimativa a partir da linha de ferro medida (25 por minuto; cada engrenagem usa 2 ferros). Produtos caros têm metas menores.

## 4. Primeiras 12 conquistas
| Conquista | Produto | Metas | Frase |
|---|---|---|---|
| Primeira Fornada | Ferro | 50 / 250 / 1.000 | Toda grande indústria começou com uma fornalha acesa. |
| Ouro Vermelho | Cobre refinado | 50 / 250 / 1.000 | Quem tem duas rendas não depende de uma. |
| **Engrenando** | Engrenagem | 50 / 250 / 1.000 | Quando uma peça gira, a fábrica inteira acorda. |
| Fio da Meada | Fio de cobre | 50 / 250 / 1.000 | Grandes conexões começam por um fio. |
| Transparência | Vidro | 50 / 250 / 1.000 | De areia comum sai coisa rara. |
| Alta Tensão | Bobina elétrica | 50 / 250 / 1.000 | Você transformou fio em força. |
| Chapa Quente | Chapa de ferro | 50 / 250 / 1.000 | O metal cede. Você, não. |
| Bem Embalado | Compensado | 50 / 250 / 1.000 | Camada por camada, tudo fica mais forte. |
| Nervos de Aço | Aço | 50 / 250 / 1.000 | Pressão e calor: é assim que se faz aço. |
| Mente Industrial | Módulo de controle | 10 / 50 / 200 | Agora a sua fábrica também pensa. |
| Força Bruta | Motor a diesel | 5 / 25 / 100 | Escute. É o som do que você construiu. |
| Império Industrial | Produtos diferentes por esteira | 5 / 15 / 30 | Ninguém mais chama isto de oficina. |

A ordem segue as sugestões do jogo: cada selo aponta para uma máquina que o jogador ainda não tem.

## 5. Como aparece
1. **Selo na tela** ao conquistar: medalha com o ícone do produto, nome e frase, por cima de qualquer painel. Cerca de 4 segundos, sem travar o jogo, fecha com um toque.
2. **Conquistas**, no Guia industrial: os 12 selos. Os que faltam ficam apagados, com nome e meta ("32 / 50"). Tocar abre a receita do produto.
3. **Próxima conquista**: uma linha no Guia com a mais perto de completar.

O mesmo selo resolve o problema visto na 0.3.140: o prêmio de Produto novo sai atrás do painel da empresa e o jogador não o vê.

## 6. Decisões do proprietário
| # | Decisão | Recomendação | Motivo |
|---|---|---|---|
| 1 | Conquista paga dinheiro? | **Não**, só selo e frase | Produto novo já paga, e 50 engrenagens já rendem até R$ 1.100. Mais dinheiro mexe no balanceamento |
| 2 | Contar só o automático? | **Sim** | Premia a automação, como no seu exemplo. À mão já existem os prêmios de Produto novo |
| 3 | Quantas no início? | **12** | Bastam para medir se funciona. Acrescentar depois é só uma linha de dados |
| 4 | Nomes e frases | Revisar a tabela | O tom do jogo é decisão sua |

## 7. Custo e risco
- **Saves:** o jogo já grava as unidades vendidas por esteira de cada produto. Não é preciso campo novo, e quem já joga recebe os selos correspondentes sem uma enxurrada de avisos.
- **Risco principal:** excesso de avisos. Por isso são três fases e um selo por vez, em fila.
- **Limite desta análise:** nenhum jogador real foi observado. Os tempos são estimativas.

---

## 8. Prompt de implementação
Usar somente após a aprovação da seção 6. Copiar daqui até o fim.

```markdown
# Tarefa: FABRIK 3D — selo de conquista e conquistas com fases (LAB 0.3.141)

Leia CLAUDE.md, ESTADO-ATUAL.md e PROPOSTA-CONQUISTAS.md. Escopo: laboratorio-3d/.
Base: branch claude/upbeat-tesla-24mum4 (LAB 0.3.140). Não mescle.

## 1. Selo na tela (componente único)
- Uma fila, um selo por vez, cerca de 4 s. Toque fecha. Não bloqueia o jogo nem rouba o foco.
- Precisa aparecer por cima de painéis abertos com showModal(). Um elemento no body fica atrás
  deles: siga o padrão de #collectFeedback, que troca de pai quando o painel abre.
- Usos: Produto novo, prêmios por quantidade de produtos, passo concluído, contratos liberados
  e conquistas. Hoje os quatro primeiros usam notice() em watchVariety().
- Passo concluído: "Passo 1 de 4 concluído", com o prêmio; o cartão mostra ✓ e a barra avança.
- Prêmio em dinheiro: o valor vai até o saldo, que conta até o novo total.
- Contratos liberados: selo maior, com total de prêmios e botão "Ver contratos".
- prefers-reduced-motion: mostrar tudo sem animação. role="status" para leitor de tela.

## 2. Conquistas
- Crie achievements-001.js, sem DOM, com as 12 conquistas da seção 4 como dados. As metas
  numéricas ficam em economy-001.js.
- Progresso por produto = counters().sold.auto[k] + counters().delivered.auto[k]. Confirme antes
  que uma entrega automática de contrato não conta nos dois.
- Ids: ferro plate, cobre cuplate, engrenagem gear, fio wire, vidro glass, bobina coil, chapa sheet,
  compensado plywood, aço steel, módulo controlModule, motor dieselengine.
- "Império Industrial" conta produtos com varietyRules.lineUnits ou mais vendidos por esteira.
- Tudo deriva dos contadores: nenhum campo novo no save. Ao carregar, marque como vistas as fases
  já atingidas, sem avisos.
- Se duas fases do mesmo selo forem atingidas juntas, mostre só a maior.
- Não paga dinheiro. Não aparece no Modo Teste.

## 3. Guia industrial
- Seção "Conquistas": 12 selos, fase atual e progresso. Bloqueados apagados, com nome e meta.
- Tocar abre a receita do produto no Guia.
- "Próxima conquista": a de maior progresso proporcional ainda incompleta.

## 4. Regras
- Não mude preços, receitas, prêmios, contratos nem IDs. Sem spoilers do Projeto Éter.
- Atualize a versão do LAB, os ?v= e a lista labFiles.

## 5. Critérios de aceite
- [ ] Vender a 10ª tábua com o painel da TIMBER aberto mostra o selo por cima do painel.
- [ ] A 50ª engrenagem vendida por esteira mostra "Engrenando · Bronze" uma única vez.
- [ ] Venda à mão não conta. Recarregar não repete o selo.
- [ ] Save com 300 engrenagens automáticas abre em Prata, sem aviso.
- [ ] Vários prêmios no mesmo instante aparecem em fila.
- [ ] Teste automatizado, `npm test` completo e Chromium em 412 × 915 e 915 × 412, sem erros.
- [ ] Relatório em docs/desenvolvimento/, com o que não foi testado.
```
