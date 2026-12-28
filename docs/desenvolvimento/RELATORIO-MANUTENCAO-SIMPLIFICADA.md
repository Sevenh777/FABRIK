# Manutenção simplificada — LAB 0.3.130

**Data:** 28/12/2026. **Versão anterior:** 0.3.129. **Branch:** `claude/gifted-lamport-dm5yo7`. **Situação:** aprovada e mesclada (PR #98, 28/12/2026). Decisões: `REVISAO-SIMPLIFICACAO.md` e seção 5 de `RELATORIO-ENCOMENDAS-ETER.md`.

## 1. O que mudou
**Modo simplificado (padrão):**
- O custo sai do saldo uma vez por minuto de jogo, só das máquinas que trabalharam. Com o jogo fechado, nada é cobrado.
- Sem desgaste, falhas ou kits. Nenhuma máquina para por falta de manutenção.
- O saldo pode ficar negativo. As vendas seguintes abatem a dívida; compras continuam exigindo saldo. Sem juros nem limite.
- Kits, estações, projetos de manutenção, Condição industrial e o capítulo 7 do tutorial saem de vista. As etapas de kits do capítulo 8 são dispensadas.
- O custo de cada máquina aparece em Detalhes. O saldo negativo fica em vermelho, com um aviso.

**Modo avançado (opcional):** o sistema anterior inteiro. A troca fica em Engrenagem → Configurações → Manutenção.

## 2. Custos
São o que os kits comprados custariam para o mesmo trabalho.

| Máquina | Por hora de trabalho |
|---|---|
| Fornalha | R$ 3 |
| Mineradora | R$ 9 |
| Montadora | R$ 18 |
| Alto-forno | R$ 45 |
| Gerador | R$ 66 |
| Refinaria | R$ 556 |

**Simulação:** o custo é leve. Em ritmo pleno, a mediana é 0,2% do valor que a máquina acrescenta ao produto, e o máximo é 1,3%. O ajuste é um só número: `upkeepRules.share`, em `upkeep-001.js`.

## 3. Partidas existentes
| Situação | O que acontece |
|---|---|
| Sem kits nem estações | Passa ao simplificado ao abrir |
| Com kits ou estações | Pergunta uma vez: trocar por dinheiro ou continuar com kits. Nada muda até a resposta |
| Troca de modo depois | Cada máquina retoma o desgaste que tinha. Alternar não conserta nada |

**Limite acrescentado à troca:** só viram dinheiro os kits e estações que a partida já tinha ao abrir esta versão. Fabricar um kit custa bem menos que o preço de compra; sem o limite, daria para fabricar e trocar com lucro. O que for feito depois, e tudo em partidas novas, fica guardado. Kits em esteiras ou na saída de máquinas não entram.

**Valores altos:** pelo preço de compra, uma estação MK1 vale R$ 12.000.

**Versões antigas do jogo** recusam saves com saldo negativo.

## 4. Erro corrigido da 0.3.129
As encomendas narrativas exigem o lote inteiro, mas o capítulo 10 do tutorial pedia a entrega de uma parte. Quem aceitasse uma delas nessa hora ficava preso na etapa. As etapas de entrega parcial agora são dispensadas nesses pedidos.

## 5. Testes
- 85 arquivos, 85 aprovados. Novo: `tests/manutencao-simples.mjs` (custo, dívida, dupla cobrança, migração, troca única, troca de modo, estações, Modo Teste e saves inválidos). Novo caso em `capitulo-progressao.mjs` para o erro da seção 4.
- Os testes do sistema avançado usam `upkeep:'advanced'`. `partida-integral.mjs` usa a regra real.
- Partida integral simulada até o fim do tutorial, sem contratos: saldo final de R$ 1.813 e R$ 1.921 em duas execuções. Na 0.3.128, entre R$ 1.681 e R$ 1.840.
- Chromium em tela de celular: pergunta de migração, troca, Detalhes, Configurações, ida e volta entre os modos e saldo negativo após recarga. Sem erros.
- Dois testes falhavam às vezes por sorteio (`parametros-economicos` e `capitulo-progressao`). Corrigidos.

## 6. Limitações
- Não testado em aparelho físico nem em uma partida longa real.
- O tutorial ainda tem os 11 capítulos. A versão de 25 etapas é a próxima entrega.
