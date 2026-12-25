# Fase 04.3 — Contratos simultâneos, prioridades e cancelamento

**Estado:** implementada, aguardando aprovação | **Versão:** LAB 0.3.97 → 0.3.98 | **Data:** 25/12/2026
**Branch:** `claude/awesome-euler-cxg3zy` | **Base:** `aa84403` | **Commit do código:** `86f24a9`

## O que mudou
- **Vários contratos por empresa, sem limite.** Comuns, urgentes, recorrentes e do capítulo coexistem. Novas ofertas continuam chegando com contratos em andamento.
- **Prioridade entre contratos.** O de cima recebe primeiro. Urgentes entram na frente e os demais no fim; o botão "Priorizar" leva qualquer um ao topo.
- **Contratos ou venda.** Na TIMBER, o jogador escolhe o destino das esteiras: "Encomendas" (padrão), "Dividir" (metade para cada) ou "Venda". O excedente das encomendas é sempre vendido.
- **Entrega manual.** Junto à empresa, há um cartão para cada encomenda que o inventário pode atender.
- **Cancelamento.** Pede confirmação e mostra a perda. O que já foi pago fica com o jogador. No lote integral, os itens entregues e ainda não pagos voltam ao inventário.

| Tipo | Cancelar | Atrasar |
|---|---|---|
| Comum | −1 de reputação | Sem prazo |
| Urgente | −2 | −2, sem multa |
| Recorrente | −1; sem perda entre dois ciclos | Encerra, sem perda |
| Do capítulo | −1 | Sem prazo |

Os valores de reputação são iniciais e ficam em `contractTypes`; a divisão da TIMBER, em `deliveryPriorities`. Ambos em `economy-001.js`.

## Proteções
- Cada item vai a um único contrato. A carga na doca fica reservada para o contrato de destino.
- Ao cancelar ou vencer, a carga que já entrou na doca é paga antes.
- A perda de reputação aparece na oferta, antes de aceitar.
- Urgentes ofertados ou aceitos na 0.3.97 mantêm a condição antiga, sem perda por atraso.

## Testes
- Suíte: 55 de 55 arquivos. O novo `contratos-simultaneos.mjs` tem 20 testes, nas cinco empresas.
- Comparação com a 0.3.97: mesmo save com três contratos aceitos, 900 ticks com caixa, estoque, vendas e reputação iguais.
- Chromium em tela de celular, retrato e paisagem: priorizar, aceitar, cancelar, entregar e dividir, sem erros nem rolagem lateral. O aviso de atraso foi visto só em retrato.
- Testes antigos adaptados: os que liam o contrato único do save e o que impedia o contrato do capítulo junto de outro.
- Não testado: aparelho físico, controle, iniciantes e partida longa.

## Riscos
- **Voltar à 0.3.97:** ela recusa saves da 0.3.98. Exporte uma cópia antes de atualizar.
- **Renda:** sem limite de contratos, vários recorrentes podem se acumular. O efeito na economia não foi medido.

## Decisões pendentes
1. **Perdas de reputação:** manter 1 e 2 pontos?
2. **Venda por esteira nas outras empresas:** hoje só a TIMBER vende por esteira, então só ela tem a escolha entre contratos e venda. Estender às demais?
