# Ajustes de tela do teste no navegador — LAB 0.3.140

**Data:** 29/12/2026. **Versão anterior:** 0.3.139. **Branch:** `claude/festive-archimedes-m8rwb7`. **Situação:** aguardando aprovação.

## O que mudou
| Problema na 0.3.139 | Agora |
|---|---|
| No mapa, em tela baixa, o cartão da empresa (Ir até lá, Negociar) ficava abaixo da área visível | A tela rola até o cartão. Vale também para o cartão da região |
| Na FERRUM.INC, o botão destacado pelo tutorial podia ficar fora da vista | A tela rola só o que falta para ele aparecer, sem ficar atrás do cabeçalho fixo |
| O aviso temporário cobria o cartão do tutorial | O aviso fica 6 px abaixo do cartão, seja qual for a altura dele |
| Faixa clara e borrada atrás das listas altas das empresas | Só o miolo da moldura estica; cantos e bordas mantêm a medida |
| Textos de toque para quem usa mouse ou controle | Os textos seguem o último dispositivo usado, como no tutorial |

A rolagem acontece só quando o tutorial passa a indicar outro botão. Digitar a quantidade não move a tela.

## O que não mudou
Economia, preços, etapas do tutorial, saves e identificadores. Os cartões curtos continuam com a mesma moldura.

## Arquivos
`construcao-01.html`, `assets/ui/industrial-theme-029.css`, `tests/ajustes-de-tela.mjs` (novo) e documentação.

## Testes
- Suíte completa: 92 arquivos, 91 aprovados e 1 reprovado (`tutorial-curto`).
- `tutorial-curto` é instável por sorteio e já era antes. Repetido 24 vezes em cada versão, falhou 2 vezes na 0.3.140 e 4 na `main`, com o mesmo erro (`Cannot read properties of null (reading 'linked')`).
- Chromium, com o jogo real, partida nova até a compra da fornalha (etapa 9 de 25), sem erro de página:

| Conferência | 1024 × 600 | 390 × 844 | 844 × 390 |
|---|---|---|---|
| Cartão da FERRUM.INC inteiro no mapa | Sim | Sim | Sim |
| "Vender" destacado à vista ao abrir a empresa | Sim | Sim | Sim |
| Aba "Comprar" à vista depois da venda | Sim | Sim | Sim |
| Aviso abaixo do cartão do tutorial | Sim | Sim | Não medido |
| Texto conforme o dispositivo | Mouse | Toque | Não medido |

O aviso também foi medido com o cartão do tutorial aumentado à força para 130 px.

## Limitações
- Não testado em aparelho físico. Os textos de controle passaram só no teste automático.
- O cartão da região foi conferido só no código, não no navegador.
- O erro sorteado de `tutorial-curto` continua sem correção: está fora deste pedido.
