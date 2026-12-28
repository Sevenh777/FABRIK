# Imagens apagadas, cartões e teclado numérico — LAB 0.3.138

**Data:** 28/12/2026. **Versão anterior:** 0.3.137. **Branch:** `claude/peaceful-pasteur-d16j1j`. **Situação:** aprovada e mesclada (PR #105); falta conferir em aparelho físico.

## Problemas e correções
| Problema | Causa | Correção |
|---|---|---|
| Produtos sem ícone até reiniciar o jogo | As miniaturas usam um contexto gráfico próprio. Quando o aparelho o descarta, a imagem sai vazia, e era guardada assim | Miniatura vazia nunca é guardada. O jogo cria outro contexto; se não conseguir, mostra um desenho simples e tenta de novo a cada 1,5 s, até seis vezes, e ao reabrir a tela |
| Placa do início do mapa sem pintura | Quando o aparelho reinicia a parte gráfica, a pintura guardada no canvas se apaga | Cada pintura é copiada ao ser enviada para a tela e devolvida depois da perda. Vale para todas as placas e letreiros |
| Texto sobre a moldura dos cartões | A moldura era uma imagem esticada, e suas linhas avançavam sobre o conteúdo | Moldura com espessura fixa, conteúdo centralizado dentro dela e botões alinhados entre cartões vizinhos |
| Teclado do aparelho cobre a tela | Comportamento do Android em campos numéricos | Teclado numérico do próprio jogo, ao lado do cartão no celular deitado e embaixo no celular em pé |

## Teclado numérico
- Abre no toque, em todos os campos de número. Com mouse, o campo continua sendo digitado normalmente.
- Na compra e na venda, o total muda enquanto se digita. Nos ajustes de máquinas, só o OK altera.
- Cancelar devolve o valor anterior. Tocar fora confirma.
- Na venda, mostra o máximo e tem o botão Máx.

## Arquivos
`number-pad-001.js` e `kept-canvas-001.js` (novos), `construcao-01.html`, `assets/ui/industrial-theme-029.css`, `tests/teclado-e-imagens.mjs` (novo) e documentação.

## Testes
- `npm test`, última execução: 90 arquivos, 88 aprovados e 2 reprovados, `tutorial-curto.mjs` e `capitulo-contratos.mjs`. Repetidos cinco vezes cada um, os dois passaram em todas.
- Os dois são instáveis por sorteio e não carregam nenhum arquivo alterado aqui. `tutorial-curto.mjs` falha igual na 0.3.137: 3 de 36 repetições, na etapa C08-14. A falha de `capitulo-contratos.mjs`, na etapa C06-10, não se repetiu em 8 execuções da 0.3.137.
- Chromium, em 915 × 412 e 360 × 640, com toque: nenhum conteúdo fora dos cartões da FERRUM.INC, teclado conferido na venda.
- Perda do contexto das miniaturas: antes, 35 de 35 vazias; depois, nenhuma.
- Processo gráfico do navegador derrubado: sem a cópia, a pintura some; com ela, a placa volta com os mesmos pontos pintados.

## Saves
Sem alteração.

## Pendência encontrada
- Tornar `tutorial-curto.mjs` e `capitulo-contratos.mjs` determinísticos, ou descobrir se o sorteio revela uma situação real do jogo.

## Limitações
- Não testado em aparelho físico. As falhas foram provocadas no navegador, e correspondem ao que aparece nas capturas do proprietário.
- A devolução da pintura depende de um aviso do navegador, presente no Chrome. No Safari, a placa ainda pode ficar vazia até reabrir o jogo.
- As cópias das pinturas ocupam memória comum, cerca de 2 MB por placa grande.
