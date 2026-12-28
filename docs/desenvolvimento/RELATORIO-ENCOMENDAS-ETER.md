# Encomendas narrativas e regras da manutenção — LAB 0.3.129

**Data:** 28/12/2026. **Versão anterior:** 0.3.128. **Branch:** `claude/gifted-lamport-dm5yo7`. **Situação:** aprovada e mesclada (PR #97, 28/12/2026). Regras da seção 5 aprovadas. Decisões: `REVISAO-SIMPLIFICACAO.md`.

## 1. A revisão e o que já existe
A revisão partiu da 0.3.127. A 0.3.128, já mesclada, atende a quase toda a primeira entrega.

| Item da revisão | Situação |
|---|---|
| Menus, painéis e textos | Feito na 0.3.128 |
| Produto novo e indicação da próxima receita | Feito na 0.3.128 |
| Contratos com 5 produtos e 2 linhas | Feito na 0.3.128 |
| Urgentes e recorrentes com 10 produtos ou 5 contratos | Feito na 0.3.128; o recorrente também exige reputação 75 |
| Guia na primeira venda automática | Ajustado agora; antes, no fim do capítulo 4 |
| Contratos do Projeto Éter nas ofertas normais | **Feito agora** |
| Prêmios de 20 e 39 produtos | Valores a definir. O total real é 68, não 39 |

## 2. Encomendas narrativas
Aparecem no painel da empresa como qualquer outra, sem marca, menu ou aviso. Pagam 25% a mais. Aceitar é sempre opcional.

| Ordem | Empresa | Pedido | Texto (**aprovar**) |
|---|---|---|---|
| 1 | TIMBER | 60 tábuas | Tábuas para alojamentos em um endereço que não consta no mapa. |
| 2 | VÉRTICE | 40 bobinas | Bobinas para um painel de comando. O desenho não prevê botão de parada. |
| 3 | NEXUS | 60 plásticos | "A mesma quantidade de sempre", diz o pedido. Não há registro dos anteriores. |
| 4 | INFIN | 80 fios | Fio para uma ligação que, no papel, foi encerrada há anos. |
| 5 | ATLAS | 100 tijolos | Tijolos para fechar uma passagem. Pedem que ninguém entre antes da obra. |

- Cada uma só entra no sorteio depois de concluída a anterior e se o jogador já consegue fabricar o produto.
- Chance de 20% por nova oferta da empresa, a mesma das encomendas especiais comerciais.
- Recusada, vencida ou cancelada: volta ao sorteio depois de **dois dias de fábrica (24 minutos de jogo)**. Valor proposto, em `storyRules`, `economy-001.js`.
- FERRUM e AURORA ficam de fora: não têm sistema de encomendas.
- A ordem segue os capítulos antigos. A decisão de investigação em ordem livre continua valendo para as pistas do mapa.

## 3. Saves
- Contratos e ofertas existentes não mudam.
- O save guarda só o prazo de volta das encomendas recusadas.

## 4. Testes
- 84 arquivos, 84 aprovados. Dois testes novos em `contratos-especiais.mjs`: ordem e discrição; volta após recusa, vencimento e cancelamento, também com save recarregado.
- Chromium em tela de celular: menus, venda, contratos, Guia, Regiões e recarga, sem erros.
- Não testado: aparelho físico; a sequência das cinco encomendas jogada de ponta a ponta. A ordem foi testada etapa por etapa, em estados preparados.

## 5. Manutenção: regras propostas antes de programar
A revisão pede para validar a troca de modo e a migração. Proposta:

| Situação | Regra |
|---|---|
| Partida nova | Começa no modo simplificado |
| Save sem kits nem estações | Passa ao simplificado ao abrir; máquinas a 100% |
| Save com kits ou estações | Pergunta uma vez, ao abrir: simplificado, com o valor da troca à vista, ou avançado, sem mudar nada |
| Troca por dinheiro | Uma única vez por partida, pelo preço de compra. Depois dela, kits e estações não são mais convertidos |
| Simplificado → avançado | Permitido em Configurações. Cada máquina volta com a integridade que tinha ao sair do avançado; as que nunca estiveram nele começam em 100% |
| Avançado → simplificado, de novo | Permitido. Kits e estações ficam guardados, parados, e voltam no avançado |
| Cobrança | Só a do modo ativo |

**Exceção à restauração a 100%:** quem recebe a troca por dinheiro e volta ao avançado encontra a integridade antiga. Sem isso, alternar os modos seria um conserto gratuito.

**Saldo negativo e versões antigas:** versões anteriores do jogo recusam saves com saldo negativo. Um save endividado não abrirá em uma versão antiga.

**Tutorial:** no simplificado, o capítulo 7 (Manutenção) é saltado.
