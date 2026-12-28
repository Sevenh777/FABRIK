# Tutorial de 25 etapas e aulas opcionais — LAB 0.3.131

**Data:** 28/12/2026. **Versão anterior:** 0.3.130. **Branch:** `claude/gifted-lamport-dm5yo7`. **Situação:** aguardando aprovação; não mesclado. Base: `PROPOSTA-SIMPLIFICACAO.md`, item 2, e `REVISAO-SIMPLIFICACAO.md`.

## 1. Tutorial
| Parte | Etapas | O que o jogador faz |
|---|---|---|
| Visão | 2 | Move e aproxima |
| Primeiro dinheiro | 7 | Coleta, vende na FERRUM.INC e compra a fornalha |
| Primeira máquina | 7 | Constrói, abastece e recolhe ferro |
| Primeira linha | 9 | Vende ferro, compra a mineradora, liga as esteiras e vê a venda automática |

- O cartão mostra a posição: "TUTORIAL · 8 / 25". No fim: "Sua fábrica já vende sozinha."
- As etapas retiradas viraram instruções da etapa vizinha, uma ação por vez. Exemplo: em "Funda e venda 16 ferros", o cartão pede minério, carvão, fundição, recolher e vender, conforme o que falta.
- Girar a fornalha só é pedido se a posição estiver errada. O depósito no fim da linha só aparece em mapas sem caminho até a Expedição.
- O tutorial aceita recolher o ferro pelo painel da fornalha. O texto "Pronto" do painel agora se atualiza com ele aberto.

## 2. Aulas opcionais
Cartão pequeno com **Aprender** e **Agora não**. Cada aula é oferecida uma vez, sai sozinha após um minuto à vista e continua na Ajuda.

| Aula | Quando aparece |
|---|---|
| Armazenamento | Primeiro depósito |
| Contratos | Contratos liberados. Sem o depósito, oferece Armazenamento antes |
| Fabricação | Primeira montadora |
| Energia | Primeiro gerador |
| Progressão e pesquisa | Ao abrir Regiões, comprar outra região ou ter o laboratório |
| Manutenção | Só no modo avançado, com uma máquina abaixo de 50% |
| Operação independente | Só pela Ajuda, depois de ter um gerador |

Os temas avançados deixam de aparecer como oferta e ficam só na Ajuda.

## 3. Saves
- Os 142 IDs continuam. O formato do roteiro não mudou, e a versão anterior do jogo lê o progresso gravado.
- Quem está no meio do tutorial segue na etapa equivalente. Quem já passou da primeira linha termina o tutorial, e a aula em que estava é oferecida de novo.
- Partidas antigas não recebem oferta do que já usam.

## 4. Testes
- 86 arquivos, 86 aprovados. Novo: `tests/tutorial-curto.mjs` (ordem, ciclo guiado só pelas instruções, textos, saves, ofertas, pré-requisitos e aulas feitas sem as anteriores).
- `partida-integral.mjs` joga o tutorial de R$ 0 e depois todas as aulas aplicáveis. O tutorial levou de 2,2 a 3,2 minutos de tempo da fábrica em quatro execuções. Esse número não inclui o tempo de uma pessoa ler e tocar.
- Chromium em tela de celular: etapas principais, fim do tutorial, ofertas, aula, recusa e recarga, sem erros. Parte das etapas foi adiantada pelo teste.

## 5. Limitações
- Não testado em aparelho físico nem por iniciantes. A regra do projeto pede essa validação.
- As aulas mantêm o tamanho anterior; Energia é a maior, com 23 etapas.
