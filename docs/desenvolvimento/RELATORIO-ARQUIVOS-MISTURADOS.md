# Correção: página nova com arquivos antigos — LAB 0.3.136

**Data:** 28/12/2026. **Versão anterior:** 0.3.135. **Branch:** `claude/gifted-lamport-dm5yo7`. **Situação:** aguardando aprovação; não mesclado. **Gravidade:** crítica, intermitente.

## Problema
O proprietário abriu a 0.3.135 no celular e o jogo travou em 1 FPS, com `core.takeTrendsOpened is not a function`.

**Causa provável:** o GitHub Pages ignora o `?v=` no fim dos endereços e guarda cópias por até 10 minutos. Logo após uma publicação, pode entregar a página nova com um módulo antigo. Com a página 0.3.135 e o núcleo da 0.3.132, o mesmo erro aparece. Não dá para ver a cópia que o celular recebeu.

O risco existe desde sempre; várias publicações no mesmo dia o aumentam.

## Correção
- Ao abrir, antes de ler o save, o jogo confere os 148 módulos com uma lista gravada na página e confere também o núcleo que foi carregado.
- Se algum for antigo, mostra "Baixando a versão nova...", baixa de novo e recarrega sozinho.
- Se o site ainda não tiver a versão nova, avisa que a partida está guardada e oferece Recarregar. O jogo não abre misturado.
- Sem rede ou sem suporte do navegador, abre como antes.

## Para quem altera o código
Depois de mudar qualquer módulo e o seu `?v=`, rodar em `laboratorio-3d/`: `node tests/apoio/arquivos.mjs`. O teste `arquivos-publicados.mjs` falha se a lista estiver desatualizada. **Não publicar com esse teste falhando: o jogo se recusaria a abrir.**

## Testes
- Suíte: 89 arquivos, 89 aprovados.
- Chromium com um servidor que entrega arquivos antigos de propósito: 1, 2 e 4 vezes, sempre, e um módulo que impede a página de iniciar; com e sem cache. Abriu sempre com o núcleo certo ou mostrou o aviso. O save ficou intacto em todos.
- Não testado em aparelho físico.
