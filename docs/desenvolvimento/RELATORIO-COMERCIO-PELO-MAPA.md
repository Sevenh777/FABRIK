# Tudo pelo mapa e pelo Modo operacional — LAB 0.3.127

**Data:** 28/12/2026. **Versão anterior:** 0.3.125. **Branch:** `claude/gifted-lamport-dm5yo7`. **Situação:** aprovada e mesclada (PR #95, 28/12/2026).

## O que mudou
| Ação | Antes | Agora |
|---|---|---|
| Vender, comprar, entregar encomenda à mão, comprar projeto | A pé, junto à empresa | Tocar na empresa no mapa, ou abrir o painel no Modo operacional |
| Guardar e retirar no depósito | A pé, a até 3 células | Abrir o depósito em qualquer modo |
| Coletar sucata | A pé, perto do monte | Tocar no monte em qualquer modo |
| Manutenção manual | Ficar ao lado da máquina | Pedir e aguardar, de qualquer lugar |

- Nenhuma tela nova: são os painéis que já existiam.
- FERRUM.INC e TIMBER respondem ao toque no prédio; a TIMBER, também no lote inteiro.

## Tutorial
- O capítulo 2 pode ser feito inteiro no mapa. "Ir à loja" continua como opção.
- Saíram as etapas de aproximação C05-04, C05-05 e C07-07. Os IDs continuam, para não afetar saves.
- Textos do tutorial, dos microtutoriais e da Escola Industrial atualizados.

## O que não mudou
- Preços, demanda, reputação, consumo de kits, tempo de serviço e formato dos saves.
- A manutenção manual atende uma máquina por vez e a máquina para durante o serviço.
- Montar em veículos e abrir o cofre continuam no Modo operacional, por serem ações na cena.

## Pontos de atenção
- **Estações de manutenção:** perdem parte da vantagem, já que o serviço manual não exige mais ir até a máquina. Continuam atendendo várias ao mesmo tempo. Avaliar no balanceamento.
- **Ferramenta Coletar no mapa:** tocar num depósito com ela leva o conteúdo para o inventário, como já acontecia no Modo operacional.
- **Saves com ordens manuais pendentes:** o serviço começa ao abrir o jogo, se houver kits.

## Testes executados
- Suíte automatizada: 83 de 83 arquivos aprovados. Novo: `tests/comercio-pelo-mapa.mjs`. Ajustados os testes que exigiam a presença ou os textos antigos: `capitulos-iniciais`, `capitulo-logistica`, `capitulo-armazenamento`, `capitulo-contratos`, `capitulo-manutencao`, `manutencao`, `partida-integral` e `apoio/treinamento`.
- Chromium, tela de celular (412 × 915), com toques no mapa:
  - 0.3.126: as sete empresas abriram o painel certo; venda e compra na FERRUM.INC; tutorial de C02-06 a C03-01.
  - 0.3.127: sucata coletada; 5 pedras guardadas e retiradas do depósito; fornalha recuperada até o fim com 1 kit; no Modo operacional, longe do Posto Aurora, o painel permitiu comprar.
  - Nenhum erro de página nem arquivo ausente.

## Não testado
- Aparelho físico.
- No navegador: entrega de encomenda e compra de projeto pelo mapa, e os capítulos 5 a 7 do tutorial. Os capítulos passaram nos testes automatizados.
