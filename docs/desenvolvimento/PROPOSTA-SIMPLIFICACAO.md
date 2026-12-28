# Proposta de simplificação — para revisão

**Data:** 28/12/2026. **Base:** LAB 0.3.127. **Situação:** aprovada pelo proprietário. Entrega 1 (itens 3, 4, 5, 6A e 6C) mesclada na LAB 0.3.128 (`RELATORIO-SIMPLIFICACAO-1.md`). **Onde houver diferença, vale `REVISAO-SIMPLIFICACAO.md`.**

Marque cada item com **ok**, **muda** ou **não**. Números novos são provisórios.

## 1. O que foi medido no jogo
Tela de celular (412 × 915), partida nova com alguns materiais de teste.

| Tela | Botões | Observação |
|---|---|---|
| Tela principal | 11 | Já mostra uma oferta de 100 tábuas com saldo de R$ 0 |
| Engrenagem | 17 | Mistura jogo, ajustes e ferramentas de teste |
| Fornalha | 11 | 95 palavras; a receita fica abaixo da manutenção |
| Depósito | 14 | Inclui alertas e evolução desde o início |
| TIMBER | 21 | 213 palavras; duas vezes a altura da tela |
| Condição industrial | 16 | 4 abas e 2 filtros |
| Tutorial | — | 139 etapas em 11 capítulos |

## 2. Tutorial: de 139 para 25 etapas obrigatórias

### Fica obrigatório
| Parte | Etapas | O que o jogador faz |
|---|---|---|
| Visão (2) | C01-01, C01-02 | Mover e aproximar |
| Primeiro dinheiro (7) | C02-01, 02, 03, 06, 08, 09, 11 | Escolher Coletar, pegar ferro e carvão, tocar na FERRUM, vender os dois e comprar a fornalha |
| Primeira máquina (7) | C03-01, 02, 06, 07, 08, 10, 13 | Construir, escolher, posicionar, abrir, pôr minério e carvão, recolher ferro |
| Primeira linha (9) | C04-03, 05, 06, 07, 10, 11, 15, 16, 17 | Vender ferro, comprar e ligar a mineradora, levar esteiras à fornalha e à Expedição, ver a venda automática |

Ao terminar: **"Sua fábrica já vende sozinha."** A partir daí o jogo é livre.

As outras etapas desses capítulos saem ou são absorvidas pela etapa vizinha. A instrução continua mostrando uma ação por vez. Etapas de correção, como girar a máquina ou trocar o fim da linha por um depósito, aparecem só quando forem necessárias.

### Vira aula opcional
A aula é oferecida uma vez, num cartão pequeno, quando o assunto aparece. Pode ser ignorada.

| Capítulo | Quando é oferecido |
|---|---|
| Girar a visão, Modo operacional (C01) | Pela Ajuda |
| C05 — Armazenamento | Ao construir o primeiro depósito |
| C06 — Contratos | Quando os contratos forem liberados (item 5) |
| C08 — Fabricação | Ao comprar a primeira montadora |
| C09 — Energia | Ao comprar o primeiro gerador |
| C10 — Progressão e pesquisa | Ao abrir Regiões ou comprar o laboratório |
| C11 — Operação independente | Pela Ajuda |

### Sai
- C07 — Manutenção: deixa de existir com a manutenção automática.
- Os microtutoriais de manutenção, pelo mesmo motivo. Os demais ficam só na Ajuda.

Os IDs das etapas continuam, para não afetar saves.

## 3. Menus

### Tela principal: de 11 para 6 botões no início
| Botão | Início | Quando aparece |
|---|---|---|
| Interagir, Coletar, Construir | Sim | — |
| Inventário, engrenagem, cartão do tutorial | Sim | — |
| Regiões | Não | Após a primeira venda automática |
| Selecionar | Não | Com 10 estruturas construídas |
| Energia | Não | Com o primeiro gerador |
| Guia industrial (livro) | Não | Ao terminar o tutorial obrigatório |
| Oferta de encomenda | Não | Com os contratos liberados |

O relógio também só aparece quando houver energia solar.

### Engrenagem: de 17 para 4 botões
| Botão | O que reúne |
|---|---|
| Salvar partida | — |
| Modo operacional | — |
| Ajuda | Central de treinamento, aulas e abertura |
| Configurações | Interface, qualidade gráfica, controle, exportar e importar save, atualização, nova partida; Modo Teste e reabastecer jazidas em "Laboratório" |

- **Veículos:** aparece quando houver um.
- **Armazenamento:** vira aba do Inventário, a partir do primeiro depósito.
- **Fábrica** e **Visão regional:** vão para dentro de Regiões.
- **Condição industrial:** sai.

### Construir
- Mostra primeiro o que você **tem ou pode fazer agora**. O que está à venda fica em "Ver mais".
- Abas vazias não aparecem. Energia e Fluidos surgem com o primeiro equipamento de cada tipo.
- A busca aparece com mais de 12 opções.

### Painéis
| Painel | Fica à vista | Vai para "Detalhes" |
|---|---|---|
| Máquina | Estado, receita com ícones, combustível, material e Recolher | Conversão elétrica, só quando for possível |
| Depósito | Estoque, Guardar e Retirar | Filtro, saída automática |
| Depósito, mais tarde | — | Alertas e evolução, só quando liberados |
| Empresa | Abas Vender e Comprar; ícone, preço, quantidade e botão | Reputação, histórico e lista completa de produtos |

## 4. Menos texto
1. No máximo **uma frase curta** por cartão. O resto fica em "Detalhes".
2. Ícone e número no lugar de frase sempre que der. Exemplo: `Min. ferro ×35 · R$ 3`.
3. Não mostrar valor que não muda nada: "0%", "+0,01 rep.", "Previsão disponível após…".
4. Não avisar do que ainda está bloqueado, a não ser na loja.
5. Meta: cortar pela metade as palavras dos painéis de máquina e de empresa.

## 5. Contratos mais tarde
Os contratos ficam escondidos até o jogador ter:
- **5 produtos diferentes vendidos**, e
- **2 linhas automáticas** funcionando.

Quando liberados:
- começam com **uma oferta por vez**, comum e sem prazo;
- urgentes e recorrentes só depois de 5 contratos concluídos;
- a entrega apresentada pela TIMBER passa a ser o primeiro contrato.

Quem já tem contrato em andamento não perde nada: continua liberado.

## 6. O incentivo para diversificar, sem contratos
O jogo compra 39 produtos fabricados. Hoje quase nada convida a experimentá-los. São três peças simples, sem aceitar nada e sem prazo:

### A. Produto novo
Ao vender **10 unidades de um produto pela primeira vez**, o jogador ganha um prêmio único igual ao preço de mais 10 unidades, e o jogo mostra **uma** receita seguinte que usa esse produto.
- Exemplo: 10 ferros → cerca de R$ 70 e "Agora tente: Engrenagem".
- É o que ensina as receitas aos poucos, uma de cada vez.

### B. Em alta
A cada dia do jogo (12 minutos), **2 produtos** pagam **50% a mais**.
- Um que o jogador já fabrica e um que ele ainda não fabrica.
- Na tela, só uma seta verde no ícone do produto.
- Vender muito do mesmo produto já derruba o preço hoje. Com isso, ter várias linhas passa a valer a pena.

### C. Marcos da fábrica
Diversificar libera o próprio jogo, no lugar de mostrar tudo de uma vez:

| Produtos diferentes vendidos | Libera |
|---|---|
| 1 | Regiões |
| 3 | Destaques "Em alta" |
| 5, com 2 linhas automáticas | Contratos |
| 10 | Contratos urgentes e recorrentes, em alternativa aos 5 concluídos |
| 20 e 39 | Prêmio em dinheiro, a definir |

Os marcos não bloqueiam compras: quem quiser pular etapas e comprar uma máquina na empresa continua podendo.

**Recomendação:** fazer A e C primeiro, e B em seguida.

## 7. Manutenção automática
- As máquinas não perdem mais integridade, não param e não pedem kits.
- O custo sai do saldo, uma vez por minuto, só das máquinas que estão trabalhando.
- Saem de cena: kits, estações, Condição industrial e os projetos de manutenção do laboratório.
- **Sem saldo, nada para.** A cobrança daquele minuto é perdoada e o saldo nunca fica negativo.
- O total por minuto aparece só em Detalhes, junto do saldo.

O valor parte do que o jogo já cobra hoje em kits comprados, cerca de metade do preço da máquina ao longo da vida dela:

| Máquina | Preço | Custo por hora ligada |
|---|---|---|
| Fornalha | R$ 90 | R$ 3 |
| Mineradora | R$ 270 | R$ 9 |
| Montadora | R$ 570 | R$ 18 |
| Alto-forno | R$ 1.440 | R$ 45 |
| Gerador | R$ 2.100 | R$ 66 |
| Refinaria | R$ 27.000 | R$ 556 |

**Saves:** kits guardados e estações instaladas seriam trocados por dinheiro, pelo preço de compra, uma única vez. As máquinas gastas voltam a 100%. Será testado em cópias de saves.

## 8. O que não muda
- Energia, por decisão sua.
- Receitas, máquinas, empresas e preços.
- Investigação do Projeto Éter. As encomendas ligadas a ele passam a surgir mais tarde, junto com os contratos.

## 9. Ordem sugerida
Cada entrega tem versão, testes e aprovação próprias.

1. **Menus, textos e contratos mais tarde** (itens 3, 4 e 5): maior alívio imediato.
2. **Manutenção automática** (item 7).
3. **Tutorial curto** (item 2).
4. **Produto novo e marcos** (6A e 6C), depois **Em alta** (6B).

As entregas 1 e 4 se completam: entre uma e outra, os contratos já estariam escondidos sem o novo incentivo. Se preferir evitar esse intervalo, 6A e 6C entram junto com a entrega 1.

## 10. Riscos a conferir
- O dinheiro do começo ao meio do jogo precisa continuar suficiente sem os contratos. Será conferido por simulação.
- O prêmio de produto novo não pode ser repetido ao recarregar o save.
- Os documentos 01, 03, 06, 07, 10 e 11 terão de ser atualizados. O documento 10 é o mais afetado, pois descreve a manutenção atual.

## 11. Decisões para o proprietário
1. A lista de 25 etapas está boa?
2. Contratos com 5 produtos e 2 linhas: cedo, tarde ou certo?
3. Sem saldo, a manutenção é perdoada?
4. Trocar kits e estações por dinheiro nos saves atuais?
5. Incluir "Produto novo" e "Marcos" já na primeira entrega?
