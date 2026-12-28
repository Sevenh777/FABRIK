# Mapa com as empresas — LAB 0.3.137

**Data:** 28/12/2026. **Versão anterior:** 0.3.136. **Branch:** `claude/gifted-lamport-dm5yo7`. **Situação:** aguardando aprovação; não mesclado.

## Pedido do proprietário
Durante o tutorial: falta um mapa que mostre onde ficam as empresas, com o nome delas; e o botão de localizar a empresa troca sozinho para o Modo operacional, o que incomoda.

## O que mudou
- **Mapa:** a tela "Regiões" virou "Mapa". Mostra regiões, rios, estradas, máquinas do jogador (amarelo), as sete empresas com nome e onde o jogador está (➤).
- **Tocar numa empresa:** mostra o que ela vende, "Ir até lá" e "Negociar" (abre o balcão que já existia). No modo de construção livre não há "Negociar".
- **Tocar numa região:** mostra recursos e compra, como antes.
- **Quando aparece:** no tutorial, desde a coleta de minério; antes, só depois da primeira venda automática. A empresa pedida pela etapa fica em amarelo.
- **Localizar:** o botão "Ir à loja" virou "Localizar" e não troca mais de modo. No mapa, só leva a câmera; quem já está no Modo operacional continua nele e chega ao lado da empresa.
- **Aula de expansão:** agora é oferecida ao tocar numa região bloqueada, e não só por abrir a tela, já que o Mapa passou a ser usado desde cedo.

## Saves
Sem mudança de formato.

## Testes
- Suíte: 89 arquivos. Na rodada completa, 88 passaram e 1 falhou por cobrar o texto antigo do botão; atualizado, passou. Teste novo em `comercio-pelo-mapa.mjs`.
- Chromium em 360×640, 412×915 e 844×390: os sete pinos tocáveis (52×44 px), "Ir até lá" e "Negociar" nas sete empresas, sem rolagem lateral e sem erros. Partida nova na etapa da FERRUM: Localizar ficou no mapa.
- Não testado em aparelho físico.

## Limitações
- Na tela deitada, os botões abaixo do mapa exigem rolar um pouco.
- No mapa, uma estrada pode passar por trás do nome de uma região.
