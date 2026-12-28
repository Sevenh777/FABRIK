# Validação integrada da simplificação — LAB 0.3.135

**Data:** 28/12/2026. **Versão anterior:** 0.3.134 (`main`, PR #101). **Branch:** `claude/gifted-lamport-dm5yo7`. **Situação:** parte automática concluída; correção dos botões aprovada e mesclada (PR #102); falta o teste com pessoas.

## Resultado
| Área | Resultado | Como |
|---|---|---|
| Progressão | Aprovada | Campanha contínua simulada: Em alta com 3 produtos, contratos com 5 produtos e 2 linhas, prêmios de 20 e 68 |
| Narrativa | Aprovada | As 5 encomendas aparecem na ordem; recusadas, voltam depois do intervalo; os textos não citam o Projeto Éter |
| Economia | Aprovada, com ressalva | Nenhum prêmio pago duas vezes; dívida é paga por vendas e não trava nada. Ver "Dinheiro sobrando" |
| Saves | Aprovada | Saves gerados por 14 versões, da 0.3.76 à 0.3.133, com 90 a 112 estruturas: mesmo saldo, inventário, kits e construções; a troca de kits só paga uma vez |
| Telas | Aprovada após correção | 12 telas em 360×640, 412×915 e 915×412: nada fora da tela, sem erros |
| Desempenho | Equivalente | 0.3.127: 18,7 e 19,0 FPS. 0.3.134: 17,7 e 19,6 FPS. Mesmo save, em computador sem placa de vídeo; não prevê o celular |
| Pessoas e aparelho real | **Pendente** | Roteiro abaixo |

A campanha põe os produtos direto no inventário; vendas, contratos, prêmios e prazos são os do jogo. O tutorial e as aulas são jogados de R$ 0, sem itens dados, em `partida-integral.mjs`.

## Corrigido na 0.3.135
Os botões − e + nas compras e vendas tinham 26 px de largura no celular em pé. Agora têm 40 px.

## Dinheiro sobrando
- Em três partidas simuladas de R$ 0, aos 28 minutos, uma linha de engrenagem vendeu 13 por minuto e rendeu de R$ 323 a R$ 347 por minuto, com o jogador reabastecendo o carvão.
- Uma máquina comum custa de R$ 90 a R$ 1.560: a linha paga quase qualquer uma em menos de 5 minutos.
- A simulação dos prêmios indica que, de 20 a 30 produtos em diante, o dinheiro se acumula sem uso.
- Não é um erro, é uma decisão de design. Nada foi alterado. Convém ver primeiro o teste com pessoas.

## Roteiro do teste com pessoas
Antes: exporte seu save. A partida nova substitui a atual. O ideal são 2 ou 3 pessoas que nunca jogaram, cada uma no próprio celular, sem receber explicação.

1. Abra uma partida nova e só observe. Não ajude.
2. Anote o número da etapa ("TUTORIAL · 8 / 25") sempre que a pessoa parar por mais de 30 segundos.
3. Anote quanto tempo levou até "Sua fábrica já vende sozinha".
4. Depois do tutorial, deixe jogar mais 15 minutos. Ela sabe o que fazer? Aceita ou recusa as aulas?
5. Anote o saldo aos 30 e aos 60 minutos e se faltou ou sobrou dinheiro.
6. Pergunte: o que foi confuso? O que foi chato? Percebeu a seta verde?
7. Anote o modelo do celular e o FPS mostrado no topo.

**Aprovação sugerida:** todos terminam o tutorial sem ajuda e ninguém para mais de 1 minuto na mesma etapa.

## Testes
- Novo: `tests/validacao-integrada.mjs`. Suíte: 88 arquivos, 88 aprovados. Depois do ajuste final de estilo, só os testes que leem a página foram repetidos.
- Não testado em aparelho físico.
