# Relatório — Projeto Éter fora dos menus

**Versões:** LAB 0.3.122 (anterior) → **0.3.123** (oficial) | **Branch:** `claude/gifted-lamport-dm5yo7`, a partir de `ab7edc7` | **Estado:** aprovada e mesclada (PR #92)

## 1. Pedido
Retirar dos menus tudo que diz respeito ao Projeto Éter. Manter só o diário coletado no cofre do programador, guardado no Inventário e disponível para leitura.

## 2. O que saiu da interface
| Onde | O que foi retirado |
|---|---|
| Configurações | Botão "Projeto Éter · Diário / Nova descoberta" |
| Tela "Projeto Éter" | História, Objetivo e Arquivo |
| TIMBER, VÉRTICE, INFIN, NEXUS e ATLAS | Cartão "Projeto Éter" |
| Posto Aurora | Cartão e "Consultar livro de passagem" |
| Central de treinamento | "Projeto Éter · Diário e próximo objetivo" |
| Mapa, após o tutorial | Faixa "PROJETO ÉTER · capítulo / 7" |
| Avisos | "Registro recuperado na..." |

Com um botão a menos em Configurações, "Nova partida" passou a ocupar a linha inteira.

## 3. O que ficou
- **Diário do programador:** abrir o cofre, pegar o diário e ler em Inventário › Item especial › Ler diário. Pode ser relido sempre e continua no save. Já funcionava assim; agora tem teste próprio.
- **Cenário:** placa, laboratório, ruínas, cofre e estação continuam no mapa.
- **Saves:** formato sem alteração. O progresso da investigação já gravado é conservado, sem aparecer.

## 4. Efeitos
- Os sete registros das empresas não podem mais ser lidos no jogo.
- A encomenda própria de cada capítulo (20 unidades) não pode mais ser aceita. As já aceitas continuam valendo. As demais encomendas não mudaram.
- O módulo `eter-story-001.js` segue no núcleo, sem interface, para não afetar saves.

## 5. Arquivos
- `laboratorio-3d/construcao-01.html`: remoções, "Nova partida" e versão.
- `laboratorio-3d/eter-journal-001.css`: removido, só servia à tela retirada.
- `laboratorio-3d/tests/eter-journal.mjs`: removido, testava a tela retirada. No lugar, `diario-inventario.mjs`.
- Documentação: `PROJETO-ETER.md`, `ESTADO-ATUAL.md`, `TESTES.md` e este relatório.

## 6. Testes
- `npm test`: 82 de 82 arquivos aprovados.
- Chromium em tela de celular (412 × 915), com um save que tinha descoberta pendente. Na 0.3.122, o Projeto Éter aparecia em todas as telas conferidas; na 0.3.123, em nenhuma: mapa, Configurações, cinco empresas, Posto Aurora, Central e Inventário.
- No mesmo navegador: cofre aberto pelo disco, diário coletado, lido nas quatro páginas, partida recarregada e diário lido de novo. Sem erros de página.
- Não testado em aparelho físico.

## 7. Para decidir
1. Os documentos 04, 05 e 08 ainda preveem um diário de investigação na interface. Não foram alterados.
2. O documento 04 descarta a "Última página" do diário, por contradizer o cânone, mas ela continua no jogo. Não foi alterada.

## 8. Teste manual
1. Abrir Configurações: não há botão do Projeto Éter.
2. Abrir as empresas, o Posto Aurora e a Central: nenhuma menção.
3. No Modo operacional, abrir o cofre e pegar o diário.
4. Abrir Inventário › Ler diário e folhear as páginas.
5. Salvar, recarregar e ler de novo.
