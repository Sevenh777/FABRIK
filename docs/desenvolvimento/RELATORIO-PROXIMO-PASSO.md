# Próximo passo depois do tutorial — LAB 0.3.140

**Data:** 29/12/2026. **Versão anterior:** 0.3.139. **Branch:** `claude/upbeat-tesla-24mum4`. **Situação:** aguardando aprovação para mesclar. Proposta aprovada: `PROPOSTA-PROXIMO-PASSO.md`, Entrega 1.

## O que mudou para o jogador
| Situação | Antes | Agora |
|---|---|---|
| Fim do tutorial | "Agora o jogo é livre", tela vazia | Cartão **Próximo passo · 1 / 4 · +R$ 30**: "Colete 5 madeiras" |
| O que fabricar depois | Nenhuma direção | Tábuas → Caixas → Linha de cobre → Fio de cobre → contratos |
| "Agora tente" | Sumia, ou sugeria minério britado | Espera o Guia aparecer e cresce aos poucos: engrenagem, tijolo, vidro, bobina… |
| Máquina sem carvão | Parava em silêncio | Um aviso por parada e o botão **Sem carvão · 2 paradas**, que abre a máquina |
| Carvão por máquina | 20 (a linha durava 2 a 4 min) | 100 (mais de 15 min) e botão **Encher** |
| Onde vender | O Guia não dizia | "Vende em: TIMBER…" ou "Só vende por esteira, na Expedição." |

### Como o cartão funciona
1. Mostra uma ação por vez, com um botão que leva até ela: Localizar, Fazer, Comprar, Colocar ou Abrir.
2. Tocar no texto abre os quatro passos, com o prêmio de cada um.
3. **Agora não** recolhe o cartão. Ele continua no Guia e volta em "Mostrar na tela".
4. É sugestão, não obrigação. Passos feitos fora de ordem contam.
5. Some quando os contratos abrem. Não aparece no Modo Teste.

Os prêmios são os que já existiam (Produto novo). Nada passou a ser dado de graça.

## Resultado medido
- **4 de 4 partidas de R$ 0 chegaram aos contratos** com um jogador simulado que, depois do tutorial, só obedece ao cartão. Levou de 1,7 a 2,8 min de fábrica após o tutorial, com saldo final de R$ 630 a R$ 773. O relógio simulado não conta câmera, menus nem leitura: uma pessoa leva mais.
- O teste automático repete isso em mapas sorteados e falha se o cartão travar.

## Decisões que tomei
- **Sugestões:** primeiro o que exige menos máquinas novas; entre iguais, o que paga mais rápido. Só o critério da proposta (custo ÷ ganho) saltava do fio de cobre para o motor a diesel.
- **Cobre sem espaço no mapa:** outra segunda linha automática também conclui o passo.
- **Avisos na tela:** agora descem quando o cartão tem duas linhas, em vez de cobri-lo.
- **Geradores** também guardam 100 carvões. Alto-forno e fornalha de carvão vegetal seguem com 20 do que é insumo.

## Saves
- Saves anteriores abrem. O único campo novo é `training.next`, gravado só depois de "Agora não".
- A 0.3.139 **abre** saves com 100 carvões por máquina, mantém o carvão e só não aceita mais carga até baixar de 20.

## Arquivos
- Novos: `next-steps-001.js`, `fuel-alert-001.js`, `tests/proximo-passo.mjs`, `tests/apoio/proximo-passo.mjs`.
- Alterados: `construcao-01.html`, `fabrik-regiao-043.js`, `economy-001.js` (`inputRules`), `tests/partida-integral.mjs`. Em `scrap-001.js`, `technical-projects-001.js`, `trends-001.js` e `variety-001.js` mudou só o número de versão do módulo.

## Testes
- Suíte completa: 92 arquivos, 92 aprovados.
- Chromium com o jogo real, em 412 × 915 e 915 × 412: fim do tutorial, painel dos passos, Localizar, Agora não, volta pelo Guia, recarga, aviso de carvão, Encher, compra da mineradora e "Vende em". Nenhum erro de página.

## O que não foi testado
- **Pessoas.** Nenhum iniciante jogou esta versão. É o teste que decide se o problema foi resolvido.
- Aparelho físico e controle.
- No navegador, a linha de cobre foi conferida até a compra e o posicionamento da mineradora. A montagem completa foi testada só na simulação.

## Como testar em 10 minutos
1. Termine o tutorial, ou abra uma partida que ainda não tenha contratos.
2. Siga o cartão até os contratos, sem ajuda.
3. Anote onde parou, onde ficou em dúvida e se montou a linha de cobre.

Ideal: 3 a 5 pessoas que nunca jogaram.

## Pendente
A Entrega 2 da proposta não foi feita e depende de aprovação.
