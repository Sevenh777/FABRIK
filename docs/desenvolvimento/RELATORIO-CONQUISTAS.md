# Conquistas e selo de prêmio — LAB 0.3.141

**Data:** 29/12/2026. **Versão anterior:** 0.3.140, ainda não mesclada. **Branch:** `claude/upbeat-tesla-24mum4`. **Situação:** aguardando aprovação para mesclar, junto com a 0.3.140 (`RELATORIO-PROXIMO-PASSO.md`). Proposta aprovada: `PROPOSTA-CONQUISTAS.md`.

## O que mudou para o jogador
| Situação | Antes | Agora |
|---|---|---|
| Ganhar um prêmio com o painel da empresa aberto | O aviso saía atrás do painel e não era visto | Selo por cima do painel, com ícone, nome e valor |
| Receber o dinheiro | O saldo mudava sem destaque | O valor voa até o saldo, que conta até o novo total |
| Terminar um passo | O cartão trocava direto para o próximo | "✓ Tábuas", barra avançando e o selo "Passo 1 de 4 concluído" |
| Abrir os contratos | Uma linha de texto | Selo grande, com produtos vendidos, total de prêmios e **Ver contratos** |
| Depois dos contratos | Nenhuma meta de crescimento | 12 conquistas em Bronze, Prata e Ouro |

### Conquistas
1. Contam o que a fábrica vende **por esteira**, mais as entregas de contrato por esteira. Venda à mão não conta.
2. Metas: 50, 250 e 1.000. Módulo de controle, motor a diesel e Império Industrial têm metas próprias.
3. Dão selo e frase. **Não dão dinheiro.**
4. Ficam em Guia industrial → **Conquistas**. O Guia também mostra a **Próxima conquista**, a mais perto de completar.
5. Tocar numa conquista abre a receita do produto.
6. A frase só aparece depois do primeiro selo.

O selo mostra um aviso por vez, fecha sozinho em cerca de 4 segundos (9 no de contratos) ou com um toque, e não trava o jogo. Com movimento reduzido no aparelho, aparece sem animação.

## Saves
- Nenhum campo novo. O progresso vem de contadores que o jogo já gravava.
- Quem já joga abre com os selos correspondentes ao que vendeu, sem avisos.
- Limite: se o jogo fechar no instante exato em que um selo é ganho, ele fica valendo no Guia, mas o aviso não se repete.

## Arquivos
- Novos: `achievements-001.js`, `prize-seal-001.js`, `tests/conquistas.mjs`.
- Alterados: `construcao-01.html`, `economy-001.js` (`achievementRules`), `next-steps-001.js`, `variety-001.js` (total de prêmios). Nos demais módulos mudou só o número de versão.
- Para acrescentar uma conquista: uma linha em `achievements-001.js`.

## Testes
- Suíte completa: 93 arquivos, 93 aprovados.
- Teste novo: 50ª engrenagem dá Bronze uma única vez, venda à mão não conta, recarregar não repete, save com 300 abre em Prata sem aviso, fila de selos, troca para dentro do painel.
- Chromium com o jogo real, em 412 × 915 e 915 × 412, sem erros de página: prêmio com a TIMBER aberta, contagem do saldo, passo concluído, contratos liberados, conquista de bronze, Guia, lista de conquistas e movimento reduzido.

## O que não foi testado
- Pessoas, aparelho físico e controle.
- Tempo real para chegar a Prata e Ouro. Os da proposta são estimativas.
- Não há som: o selo é só visual.
