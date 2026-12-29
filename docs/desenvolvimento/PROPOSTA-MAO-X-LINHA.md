# Fabricação à mão x linha de produção

**Data:** 29/12/2026. **Base:** LAB 0.3.141 (`741b38b`). **Situação:** aprovada nos cinco itens e implementada na LAB 0.3.142 (`RELATORIO-MAO-X-LINHA.md`).

**Percepção do proprietário:** "não tenho incentivo pra construir uma linha de produção se posso clicar pra fazer".

## 1. O que os números mostram
| Forma de ganhar | Investimento | Renda |
|---|---|---|
| Caixas à mão, 2 toques por segundo | R$ 0 | **R$ 312 / min** |
| Tábuas à mão, 2 toques por segundo | R$ 0 | R$ 276 / min |
| 1 linha de ferro automática | Mineradora, fornalha e esteiras | R$ 184 / min |

Medido no núcleo do jogo em 10 minutos simulados, a partir do fim do tutorial, contando os toques de coletar madeira, fabricar e vender. O ritmo de 2 toques por segundo é uma suposição.

### Causas
1. **Fabricar à mão é instantâneo.** Um toque faz uma caixa na hora; a montadora de R$ 570 leva 1,6 s.
2. **Rende igual.** Mesma receita, mesma quantidade, mesmo preço.
3. **O cartão Próximo passo empurra para o clique.** Três dos quatro passos (tábuas, caixas e fio) são feitos e vendidos à mão. Foi erro da entrega 0.3.140.
4. **O prêmio de Produto novo e os contratos** contam venda à mão. Só 2 dos 5 produtos precisam de linha.

Isso contraria o documento 07: "produção manual útil no início, mas progressivamente inferior à automação".

O problema atinge 4 dos 68 produtos: engrenagem, fio de cobre, tábua e caixa. São justamente os primeiros que o jogador encontra.

## 2. Opções
| Opção | Vantagem | Problema |
|---|---|---|
| A. Remover a fabricação à mão | A mais simples | Postes, por exemplo, usam fio: sem a trefiladora de R$ 900 não haveria energia. Muda a regra já aprovada de permitir componentes simples |
| B. **Bancada com tempo** + prêmios por linha | A mão continua servindo para construir, mas não compete com a fábrica | Exige refazer o cartão |
| C. Só baixar o preço do que é feito à mão | Pouco código | O jogo teria de separar no estoque o que veio da mão e da máquina; confuso |

**Recomendação: B.**

## 3. Como ficaria
### 3.1 Bancada
O jogador escolhe a quantidade e a bancada produz com o tempo, uma receita por vez, enquanto ele constrói.

| Produto | À mão | Na máquina | Máquina é |
|---|---|---|---|
| Tábua (2) | 5 s | 1,6 s | 3× mais rápida |
| Fio de cobre (2) | 5 s | 1,6 s | 3× |
| Engrenagem | 12 s | 1,6 s | 7× |
| Caixa | 12 s | 1,6 s | 7× |

Renda máxima à mão: cerca de R$ 72 por minuto com tábuas, contra R$ 184 de uma linha. Fazer 4 fios para dois postes leva 10 segundos, então construir não fica travado.

### 3.2 Próximo passo só com linhas
| Passo | Máquinas a comprar | Prêmio |
|---|---|---|
| 1. Linha de cobre | Mineradora e fornalha, R$ 373 | R$ 110 |
| 2. Linha de engrenagens | Montadora, R$ 570 | R$ 220 |
| 3. Linha de tábuas | Extratora florestal R$ 270 e serraria R$ 270 | R$ 30 |

Dois ferros (R$ 14) viram uma engrenagem (R$ 22), na linha que já existe. O passo também leva direto à conquista **Engrenando**.

### 3.3 Prêmio e contratos por linha
- Produto novo paga na 10ª unidade vendida **por esteira**.
- Contratos abrem com **4 produtos vendidos por esteira**: ferro, cobre, engrenagem e tábua.
- Vender à mão continua permitido e paga o preço normal, inclusive para recuperar a economia sem dinheiro.

### 3.4 Depósito na saída da fornalha (sugestão do proprietário)
Hoje, para construir a linha até a Expedição (20 esteiras no mapa medido), o jogador recolhe ferro aos poucos da fornalha e das esteiras. O depósito só é ensinado numa aula opcional, com pedras, longe da fornalha.

| Depósito na saída da fornalha | Estoque em 1 min | Vendas em 1 min |
|---|---|---|
| Saída desligada | 25 ferros | Param (saem só os R$ 32 que já estavam a caminho) |
| Saída ligada | 0 | R$ 200, igual à linha sem depósito |
| Saída ligada com reserva de 20 | 20, e fica em 20 | R$ 40 enquanto enche; depois, R$ 200, igual à linha sem depósito |

**O ponto de atenção:** só colocar o depósito não basta. Com a saída ligada, ele fica sempre vazio; desligada, a fábrica para de vender. O que resolve é a **reserva**: guarda 20 e vende o resto. O jogo já tem essa regra, mas só em armazéns maiores. Seria preciso liberá-la no Depósito simples.

Novo trecho do tutorial, no lugar de recolher da esteira:
1. Coloque um depósito na saída da fornalha (4 madeiras, feito à mão).
2. O ferro se acumula enquanto você coleta madeira.
3. Retire do depósito o ferro das esteiras, de uma vez.
4. Ligue o depósito à Expedição.
5. Ligue a saída automática. O depósito guarda 20 e vende o resto.

São 3 etapas a mais (de 25 para 28). O depósito também vira o ponto de ligação da linha de engrenagens.

## 4. Decisões do proprietário
| # | Decisão | Recomendação |
|---|---|---|
| 1 | Bancada com tempo, ou remover a fabricação à mão? | Bancada |
| 2 | Produto novo só paga venda por esteira? | Sim |
| 3 | Contratos com 4 linhas, no lugar de 5 produtos e 2 linhas? | Sim |
| 4 | Cartão com cobre, engrenagem e tábua, tudo em linha? | Sim |
| 5 | Depósito na saída da fornalha dentro do tutorial, com reserva de 20? | Sim |

## 5. Riscos
- **Contratos demoram mais.** Hoje levam de 2 a 3 minutos de fábrica depois do tutorial. O novo caminho custa cerca de R$ 1.483 em máquinas. O tempo precisa ser simulado antes de fechar os valores.
- **Montar três linhas é mais difícil** que clicar. O cartão terá de guiar bem a montadora e a serraria.
- **Aulas que mandam fabricar à mão** (contratos, fabricação, energia e progressão) passam a ter espera e precisam ser revistas.

---

## 6. Prompt de implementação
Usar somente após a aprovação da seção 4. Copiar daqui até o fim.

```markdown
# Tarefa: FABRIK 3D — a linha de produção vale mais que o clique (LAB 0.3.142)

Leia CLAUDE.md, ESTADO-ATUAL.md e PROPOSTA-MAO-X-LINHA.md. Escopo: laboratorio-3d/.
Crie uma branch a partir da main. Não mescle.

## 1. Simule antes de fixar valores
- De R$ 0, pelo tutorial e pelo cartão novo, até os contratos. Meta: 8 a 15 minutos de fábrica
  depois do tutorial. Se passar disso, ajuste tempos da bancada e critério, não os preços.

## 2. Bancada
- craftCatalog() hoje é instantâneo. Para gear, wire, plank e crate, crie uma fila com tempo,
  processada em step(). Tempos em economy-001.js: plank 5 s, wire 5 s, gear 12 s, crate 12 s.
- Os insumos saem ao entrar na fila. Cancelar devolve o que ainda não foi feito.
- Estruturas feitas à mão (handmade.structures) continuam instantâneas. Modo Teste também.
- Interface em Construir → Produtos: quantidade, progresso e cancelar. Um indicador discreto na tela.
- Save: campo opcional para a fila, validado. Saves anteriores abrem sem ele.

## 3. Prêmio e contratos
- Produto novo: varietyRules.units vendidos por esteira. Quem já recebeu não perde nem repete.
- Contratos: 4 produtos com varietyRules.lineUnits vendidos por esteira.
- Partida que já tinha contratos abertos pela regra antiga continua com eles, mesmo sem aceitar um.
- Prêmios por 20 e por todos os produtos: informe o efeito e não mude sem aprovação.

## 4. Próximo passo
- Passos: cuplate, gear, plank, todos com venda por esteira. Reaproveite copperLine() de
  next-steps-001.js para uma linha genérica: máquina, receita, combustível, entrada e saída.
- A engrenagem usa a linha de ferro existente: diga onde colocar a montadora.
- Mantenha "Agora não", ordem livre e o fim quando os contratos abrirem.

## 5. Depósito na saída da fornalha
- Libere a reserva mínima (rules.min) no Depósito simples, com um campo só: "Guardar: 20". Valor
  inicial em storage-rules-001.js. Depósitos de saves anteriores continuam sem reserva.
- Etapas novas no capítulo 4, com IDs próprios (não renomeie nem reutilize os atuais): colocar o
  depósito na saída da fornalha; retirar o ferro das esteiras; ligar a saída automática.
- As posições guiadas devem reservar a célula do depósito e a linha de venda deve sair dele.
- C04-15 a C04-17 passam a partir do depósito. Quem está no meio do tutorial num save antigo
  segue sem ele. Confira o plano B (C04-19 a C04-21) e a aula C05.
- Nunca deixe o jogador com a saída desligada sem aviso: a fábrica pararia de vender.

## 6. Revise
- Aulas C06, C08, C09 e C10 e o primeiro pedido da TIMBER, que pedem fabricação à mão.
- "Agora tente": a regra que põe primeiro o que sai à mão deixa de valer.
- Atualize a versão do LAB, os ?v=, labFiles e os documentos 02, 06 e 07.

## 7. Critérios de aceite
- [ ] Com o depósito, a renda por minuto é igual à da linha sem ele, depois de cheia a reserva.
- [ ] Tutorial novo completo em mapas sorteados, sem recolher ferro da esteira.
- [ ] À mão, 2 toques por segundo, rende no máximo 50% de uma linha de ferro.
- [ ] De R$ 0 aos contratos só com o cartão, em teste automatizado e em mapas sorteados.
- [ ] Sem dinheiro e sem máquinas, o jogador ainda se recupera.
- [ ] Recarregar no meio da fila não perde nem duplica itens.
- [ ] Saves anteriores abrem; contratos já abertos continuam abertos.
- [ ] `npm test` completo e Chromium em 412 × 915 e 915 × 412, sem erros.
- [ ] Relatório em docs/desenvolvimento/, com o que não foi testado.
```
