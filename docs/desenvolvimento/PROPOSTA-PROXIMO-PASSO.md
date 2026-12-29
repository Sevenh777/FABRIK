# Próximo passo: incentivo depois do tutorial

**Data:** 29/12/2026. **Base:** LAB 0.3.139 (`b37b4e9`). **Situação:** Entrega 1 aprovada pelo proprietário e implementada na LAB 0.3.140 (`RELATORIO-PROXIMO-PASSO.md`), aguardando aprovação para mesclar. Entrega 2 não autorizada.

## 1. O problema, medido no jogo
O tutorial termina com "Agora o jogo é livre" e a tela fica vazia: sem objetivo, sem sugestão, sem prêmio à vista. O incentivo existe (Produto novo, Em alta, contratos), mas o jogador não chega até ele.

| # | Achado | Evidência |
|---|---|---|
| 1 | **A primeira sugestão se perde.** O selo "Agora tente" só aparece com o Guia liberado, mas o prêmio do ferro sai na etapa C04-03, antes disso. | 4 de 4 partidas simuladas; no navegador, nenhum selo após o tutorial |
| 2 | **A sugestão que fica no Guia é ruim.** Ela é "Min. ferro britado": pede um britador de R$ 300 e vende por R$ 7, o mesmo que o ferro. A do selo perdido, chapa de ferro, pede uma laminadora de R$ 1.080. O saldo é de cerca de R$ 45. | `nextRecipe` escolhe o produto mais barato e trata máquinas básicas como disponíveis sem o jogador tê-las |
| 3 | **O melhor passo nunca é sugerido.** Cobre refinado usa as máquinas que o jogador já conhece, custa cerca de R$ 373 e não aparece nas 14 primeiras sugestões. | Sugestões seguidas em sequência |
| 4 | **"Sua fábrica já vende sozinha" dura 2 a 3 minutos.** Depois, mineradora e fornalha param por falta de carvão, sem aviso na tela principal. | 4 de 4 partidas simuladas |
| 5 | **Repetir ferro rende cada vez menos.** Uma linha cai de R$ 200 para R$ 150 por minuto em cerca de 10 minutos. O jogo não explica que a saída é variar. | Simulação de 20 minutos |
| 6 | **29 dos 68 produtos não têm empresa compradora**, como a engrenagem. Só vendem por esteira, na Expedição, e o Guia não diz onde vender nenhum produto. | Catálogos e tela do Guia |

### A boa notícia
Os contratos pedem 5 produtos e 2 linhas automáticas. Isso já é possível **sem máquina nova nem conteúdo novo**:

| Passo | Como | Prêmio |
|---|---|---|
| Tábua | À mão, venda na TIMBER | R$ 30 |
| Caixa | À mão, venda na TIMBER | R$ 140 |
| Cobre refinado | Mineradora + fornalha + esteiras | R$ 110 |
| Fio de cobre | À mão, venda na INFIN | R$ 70 |

Um jogador simulado fez esse caminho em 17 de 18 partidas. Nas nove em que o tempo foi medido corretamente, levou de 5 a 9 minutos de fábrica. A renda subiu para cerca de R$ 530 por minuto, já com o bônus de Em alta. Na partida que falhou, ele não achou rota direta do cobre à Expedição.

## 2. Proposta

### Entrega 1 — urgente, antes de chamar testadores
**A. Cartão "Próximo passo".** No mesmo lugar do cartão do tutorial, assim que ele termina. Um passo por vez, com o ganho à vista:

> PRÓXIMO PASSO · 1 / 4
> Faça e venda 10 tábuas na TIMBER · 0/10
> Prêmio: R$ 30

- Sequência: tábua, caixa, cobre, fio e, no fim, "Contratos liberados".
- No cobre, o cartão mostra o motivo: "O preço do ferro cai quando você vende muito. O cobre é uma segunda renda."
- É sugestão, não obrigação. "Agora não" recolhe o cartão, e ele continua no Guia. Quem fizer em outra ordem avança do mesmo jeito.

**B. Sugestões que fazem sentido.** Depois dos quatro passos, "Agora tente" prioriza o que dá para fazer à mão ou com máquinas próprias. Em seguida vem o que se paga mais rápido. Nunca sugere produto que não rende mais que o insumo.

**C. Fábrica que não para em silêncio.**
- Aviso na tela principal: "Fábrica parada: falta carvão", com botão que leva à máquina.
- Máquinas guardam até 100 carvões, em vez de 20. Teste em cópia: a linha cheia vende por 17 minutos, contra 4 hoje.

**D. "Vende em".** O Guia mostra quem compra cada produto ou "Só por esteira, na Expedição".

### Entrega 2 — depois do primeiro teste com pessoas
**E. Prêmios intermediários.** Hoje só há marcos em 20 e 68 produtos. Incluir 10 e 35, em dinheiro, com valores definidos por simulação.
**F. Meta escolhida pelo jogador.** Ele marca um produto como meta no Guia, por exemplo o drone, e o cartão mostra o que falta na cadeia.

## 3. Decisões do proprietário
| # | Decisão | Recomendação |
|---|---|---|
| 1 | Cartão com os quatro passos, nessa ordem? | Sim |
| 2 | Carvão por máquina: 20 ou 100? | 100 |
| 3 | Entrega 1 completa ou só o cartão? | Completa: sem C, a fábrica para no meio do primeiro passo |

## 4. Validação com pessoas
Três a cinco iniciantes, sem ajuda, depois da Entrega 1. Anotar:
1. Continuou jogando depois do tutorial sem perguntar o que fazer?
2. Montou a linha de cobre? Em quantos minutos?
3. Chegou aos contratos?
4. Onde parou?

**Limite desta análise:** os números vêm de simulação e de uma sessão em navegador com tela de celular. Nenhum jogador real foi observado.

---

## 5. Prompt de implementação — Entrega 1
Usar somente após a aprovação da seção 3. Copiar daqui até o fim.

```markdown
# Tarefa: FABRIK 3D — "Próximo passo" depois do tutorial

Leia CLAUDE.md, ESTADO-ATUAL.md e PROPOSTA-PROXIMO-PASSO.md. Escopo: laboratorio-3d/.
Crie uma branch a partir da main. Não mescle.

## 1. Cartão "Próximo passo"
- Crie `next-steps-001.js`, sem DOM, com os passos como dados: plank, crate, cuplate, wire.
- Um passo termina quando `counters().sold` (manual + auto) do produto chega a
  `varietyRules.units`. O de cobre exige também `varietyRules.lineUnits` vendidos por esteira.
- Derive tudo do estado da partida. No save, só um campo opcional para "Agora não".
- Mostre em `renderTopic()` (construcao-01.html), com a função `card()` existente, depois de
  microtutoriais, aulas em pausa e ofertas de aula. Não crie outro painel.
- Botão principal conforme o que falta: coletar, fabricar, comprar, construir ou localizar a empresa.
- Cobre sem rota até a Expedição: aceite outra segunda linha automática, sem travar o passo.
- Some quando os contratos abrirem. Não aparece no Modo Teste nem em partidas com contratos abertos.
- Troque "Agora o jogo é livre. As aulas ficam na Ajuda." pelo primeiro passo ainda não concluído.

## 2. Sugestões ("Agora tente")
- Em `watchVariety()`, não descarte a sugestão quando o Guia ainda está oculto: mostre-a quando
  ele aparecer. Não exiba o selo enquanto o cartão "Próximo passo" estiver ativo.
- Em `nextRecipe()`, use um critério próprio. NÃO altere `producible()`: contratos e Em alta o usam.
- Ordem: 1) feito à mão ou com máquina que o jogador tem; 2) menor (custo das máquinas que faltam ÷
  ganho por unidade sobre o insumo).
- Exclua produtos sem ganho sobre o insumo. Prefira os que alguma empresa compra.

## 3. Carvão
- Aviso na tela principal quando uma máquina que já trabalhou ficar em "Sem combustível", com botão
  que a localiza. Um aviso por parada, agrupando as máquinas. Não repetir a cada tick.
- `bufferLimit`: 100 para combustível que não seja insumo da receita; o resto continua em 20.
  Coloque o valor em economy-001.js.
- Confira as etapas do tutorial que pedem 20 carvões e as esteiras que levam carvão.

## 4. Guia
- Em cada produto: "Vende em: <empresas>" ou "Só por esteira, na Expedição", a partir de
  `companyCatalogs`.

## 5. Regras
- Uma frase curta por cartão. Nenhum item ou máquina de graça. Sem spoilers do Projeto Éter.
- Não mude receitas, preços, IDs de etapas nem o critério dos contratos.
- Atualize a versão do LAB, os `?v=` e a lista `labFiles` conforme a convenção existente.

## 6. Critérios de aceite
- [ ] Ao fim do tutorial, o cartão mostra o passo da tábua, sem abrir nenhum menu.
- [ ] De R$ 0 aos contratos só com ações reais, em teste automatizado (base: partida-integral.mjs).
- [ ] Passos feitos fora de ordem contam. Recarregar não repete passo nem prêmio.
- [ ] A primeira sugestão depois dos passos nunca é "Min. ferro britado".
- [ ] Linha com 100 carvões por máquina vende por pelo menos 15 minutos.
- [ ] Saves anteriores abrem. Informe se a versão anterior recusa saves com mais de 20 carvões.
- [ ] `npm test` completo e conferência no Chromium em 412 × 915, sem erros.
- [ ] Relatório em docs/desenvolvimento/, com o que não foi testado.
```
