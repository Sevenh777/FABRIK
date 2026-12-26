# FABRIK Agro — estado e próxima tarefa

Atualizado em 26/12/2026. Manter este arquivo curto: substituir, não acumular histórico (o histórico fica no `README.md`).

## Estado
- Versão do jogo: **LAB 0.1.113**, na branch `claude/vigilant-cray-k42dyk` (base: LAB 0.1.112, `7675727` de `experimental/fabrik-agro`). Mesclagem pendente de aprovação.
- Último trabalho: menu principal, menu a pé e telas de veículos, construção, estoque e configurações reorganizados.
- Testes: 320 de 320 aprovados; menu conferido no Chromium em 390×780, 320×568 e 780×360.

## Próxima tarefa
**Nenhuma autorizada.** Aguardar instrução específica do proprietário.

## Pendências registradas (não autorizam implementação)
- Construções logísticas são gratuitas até a definição da loja de maquinário e do balanceamento (`README.md`, LAB 0.1.110 a 0.1.112).
- Aparência e desempenho em celular real não são cobertos pelos testes automáticos.
- Várias mensagens de aviso (`hint`) ficam dentro do menu e não aparecem quando ele fecha, por exemplo ao localizar um veículo no mapa. Já era assim antes da 0.1.113.
