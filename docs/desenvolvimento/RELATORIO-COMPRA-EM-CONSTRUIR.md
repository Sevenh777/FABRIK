# Comprar direto na tela Construir — LAB 0.3.139

**Data:** 28/12/2026. **Versão anterior:** 0.3.138. **Branch:** `claude/admiring-ramanujan-lfycum`. **Situação:** aguardando aprovação.

## O que mudou
| Situação ao tocar numa estrutura em Construir | Antes | Agora |
|---|---|---|
| Tem o kit, ou dá para fazer à mão | Posiciona | Igual |
| Não tem, e uma empresa vende | Ia para o posicionamento, sem o kit para construir | Abre a confirmação de compra |

Na confirmação:
1. Mostra a empresa, o saldo, o preço, a quantidade e o total.
2. **Comprar** cobra, guarda o kit e já entra no posicionamento.
3. **Cancelar** volta ao catálogo no mesmo ponto, sem cobrar.
4. Sem saldo, mostra quanto falta. Sem reputação ou projeto, mostra o requisito. Nos dois casos, Comprar fica desativado e aparece **Ver [empresa]**.

Passagens subterrâneas começam em 2 unidades, porque cada uma usa duas.

## O que não mudou
- Preço, desconto, demanda, reputação e projetos exigidos: a compra usa a mesma regra do balcão da empresa.
- Cada estrutura continua sendo vendida só pela empresa dela. O balcão continua funcionando.
- Modo Teste, aba Produtos, tutorial e formato dos saves.

## Divergência de design
O `CLAUDE.md` e o documento 01 pedem comércio nas empresas, sem loja universal. Este pedido do proprietário dispensa abrir a empresa para comprar estruturas. Os textos não foram alterados; se a entrega for aprovada, convém registrar a exceção neles.

## Arquivos
`construcao-01.html`, `assets/ui/industrial-theme-029.css`, `tests/compra-em-construir.mjs` (novo) e documentação.

## Testes
- Suíte completa: 91 arquivos, 91 aprovados.
- Chromium, com o jogo real: sem saldo, cancelar, comprar, posicionar com kit, estrutura que exige reputação e abrir a empresa. Telas de 412 × 915, 360 × 640 e 915 × 412. Nenhum erro de página nem arquivo ausente.

## Limitações
- Não testado em aparelho físico, nem com controle.
- A confirmação só abre pela tela Construir. Ao posicionar uma segunda unidade sem kit, continua o aviso "Compre … na …".
- Kits das estações de manutenção não são vendidos por empresas: continuam vindo da fabricadora.
