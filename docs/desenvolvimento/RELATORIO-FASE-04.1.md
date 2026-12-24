# Fase 04.1 — Entregas parciais e pagamentos proporcionais

**Estado:** aguardando aprovação | **Versão:** LAB 0.3.95 → 0.3.96 | **Data:** 24/12/2026
**Branch:** `claude/awesome-euler-cxg3zy` | **Base:** `f6df116`

## O que mudou
| Contrato | Entrega | Pagamento |
|---|---|---|
| Comum (novas ofertas das cinco empresas) | Parcial | Proporcional, mais bônus de 10% na conclusão |
| Especial (encomendas predefinidas) | Lote integral | Tudo na conclusão, como antes |
| Aceito ou ofertado antes desta versão | Lote integral | Recompensa prometida, na conclusão |

- **Exemplo:** 50 plásticos por R$ 4.050. Entregar 5 paga R$ 405; concluir paga o restante e R$ 405 de bônus.
- **Entrega manual:** no Modo operacional, junto à empresa, direto do inventário. Soma com a esteira no mesmo contrato.
- **Lote integral:** a esteira acumula; do inventário, só o que falta, de uma vez.
- **Reputação:** só na conclusão, com os valores de antes.
- **Venda convencional:** sem alteração; não conta para a encomenda.
- **Configuração:** `contractTypes`, em `economy-001.js`. Mudanças só afetam ofertas novas.

## Proteção contra pagamento duplicado
- Esteira e inventário usam o mesmo ponto de pagamento.
- O valor pago é calculado pelo progresso gravado; recarregar não paga de novo.
- As parcelas somam exatamente a recompensa, sem sobra de arredondamento.
- A carga que já está entrando na doca é descontada do que falta.

## Testes
- Suíte: 53 de 53 arquivos, com o novo `entregas-parciais.mjs`.
- Seis testes existentes supunham pagamento só na conclusão e foram ajustados à nova regra.
- Comparação com a 0.3.95: três contratos antigos aceitos, entregues por esteira, e duas ofertas em aberto. 600 ticks iguais, exceto pelas condições das ofertas novas.
- Chromium em tela de celular: entrega parcial e conclusão na NEXUS, lote integral na TIMBER, sem erros.
- Não testado: aparelho físico, controle, iniciantes e partida longa.

## Saves
- Saves anteriores carregam sem migração; valores e progresso preservados.
- **Não voltar à 0.3.95 com um contrato parcial em andamento:** ela abre o save, mas pagaria a recompensa inteira de novo na conclusão.

## A decidir
1. O bônus é um acréscimo: contratos comuns passam a render 10% a mais. Para não alterar o balanço, basta `completionBonus: 0`.
2. Encomendas dos capítulos do Éter ficaram como lote integral, para manter o que já pagavam.

## Fora desta etapa
Urgentes, recorrentes, cancelamento, vários contratos por empresa, prioridades e histórico.

## Arquivos
`economy-001.js`, `fabrik-regiao-043.js`, `construcao-01.html`, `escola-industrial-001.js`, `technical-projects-001.js` (só versão do import), testes e documentos operacionais.
