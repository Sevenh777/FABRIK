# Correção: partidas com tanque não carregavam — LAB 0.3.132

**Data:** 28/12/2026. **Branch:** `claude/gifted-lamport-dm5yo7`. **Situação:** aguardando aprovação; não mesclado. **Gravidade:** crítica, presente na `main` desde a 0.3.130.

## Problema
Ao abrir uma partida anterior à 0.3.130 com tanque ou tanque industrial, a versão 0.3.130 mostra um mapa novo e o aviso "Save indisponível ou inválido". O save continua intacto no aparelho: o salvamento automático fica bloqueado.

**Causa:** ao migrar a manutenção, o jogo contava kits dentro de todos os depósitos. Tanques guardam fluidos e não têm esse estoque.

**Não coberto antes:** os testes de migração da 0.3.130 não incluíam tanques.

## Correção
- `fabrik-regiao-043.js`: tanques são ignorados na contagem e na troca de kits.
- Novo teste em `manutencao-simples.mjs`: migra um save com cada estrutura do jogo que pôde ser construída no mapa de teste, com e sem kits.

## Testes
- Saves criados com o código das versões 0.3.124, 0.3.125, 0.3.127, 0.3.128 e 0.3.129, com dezenas de estruturas: falham na 0.3.130 e abrem na correção.
- Chromium: o mesmo save abre vazio na 0.3.130 e com 66 estruturas e 2 tanques na correção.
- 86 arquivos automatizados, 86 aprovados.
- Não testado em aparelho físico nem com o save do proprietário.

## Para o jogador
1. Não confirmar "Substituir partida salva", não iniciar nova partida e não limpar os dados do navegador.
2. Depois da publicação, recarregar a página. O botão de atualização do jogo não funciona enquanto o salvamento está bloqueado.
