# Simplificação, entrega 1 — LAB 0.3.128

**Data:** 28/12/2026. **Versão anterior:** 0.3.127. **Branch:** `claude/gifted-lamport-dm5yo7`. **Situação:** aprovada e mesclada (PR #96, 28/12/2026). Plano completo: `PROPOSTA-SIMPLIFICACAO.md`.

## O que mudou
Medido na mesma tela de celular (412 × 915).

| Tela | Antes | Agora |
|---|---|---|
| Tela principal, partida nova | 11 botões | 6 |
| Engrenagem | 17 botões | 4: Salvar partida, Modo operacional, Ajuda, Configurações |
| TIMBER, texto à vista | 213 palavras | 27 |
| Fornalha, texto à vista | 95 palavras | cerca de 50 |

### Menus que aparecem quando têm uso
| Menu | Aparece |
|---|---|
| Regiões | Na primeira venda automática |
| Guia industrial | Ao terminar o capítulo 4 do tutorial |
| Selecionar | Com 10 estruturas |
| Energia | Com o primeiro gerador ou máquina elétrica |
| Relógio | Com o primeiro painel solar |
| Veículos | Com o primeiro veículo |
| Armazenamento (dentro do Inventário) | Com o primeiro depósito |

Quem já tem uma partida avançada vê de imediato os menus que já usa. "Minha fábrica" e "O mundo" foram para dentro de Regiões.

### Painéis
- **Detalhes:** condição, consumo, conversão elétrica, filtros, reputação, histórico, produtos aceitos e entradas ficam recolhidos. O tutorial abre Detalhes sozinho quando a etapa precisa.
- **Construir:** mostra o que você tem ou faz à mão. O resto fica em "Ver mais".
- **Depósito:** Guardar e retirar fica aberto e já escolhe o material que há em maior quantidade.
- **Inventário:** tocar no item abre a receita. A busca só aparece com mais de 12 itens.
- **Partida nova:** começa no mapa, com a primeira instrução. Antes abria a Central de treinamento.

### Contratos mais tarde
- Liberam com 5 produtos diferentes vendidos e 2 linhas automáticas (10 unidades vendidas por esteira, de 2 produtos).
- O primeiro é a entrega de 10 tábuas para a TIMBER.
- Até concluir 5 contratos ou vender 10 produtos diferentes: só ofertas comuns, uma empresa por vez.
- O capítulo 6 do tutorial é saltado se os contratos ainda não abriram, e pode ser feito depois, em Ajuda.

### Produto novo
- Ao vender 10 unidades de um produto fabricado pela primeira vez, o jogador recebe o preço base de mais 10 unidades. Uma vez por produto.
- Um selo verde mostra a próxima receita. Tocar abre o Guia.
- O Guia mostra quantos produtos já foram vendidos e o que falta para os contratos.

## Diferenças em relação à proposta
- A contagem usa **68 produtos**, não 39. A Expedição vende itens que nenhuma empresa compra, como a engrenagem, e eles também contam. Kits de manutenção ficam fora.
- **Condição industrial** ainda existe, escondida. Aparece quando alguma máquina está crítica ou parada, porque a manutenção automática é a próxima entrega.
- Os prêmios de 20 e 39 produtos não foram feitos: o valor não foi definido.

## Saves
- Contratos aceitos ou já concluídos: os contratos continuam liberados. Quem só tinha uma oferta aberta deixa de vê-la até cumprir a nova regra.
- Produtos que já tinham 10 vendas não pagam prêmio atrasado.
- O save ganha só a lista de prêmios pagos. Um save aberto em versão anterior ignora esse campo.
- IDs das etapas do tutorial não mudaram.

## Testes
- Automatizados: 84 arquivos, 84 aprovados. Novo: `tests/variedade.mjs`. Depois dessa rodada houve só ajustes na página, e os cinco arquivos que leem a página ou testam a regra nova foram repetidos e aprovados.
- Os testes específicos de contratos usam `progression:false`, que os abre desde o início. `variedade.mjs` e `partida-integral.mjs` usam a regra real.
- Economia: quatro partidas simuladas, do R$ 0 ao fim do capítulo 11, **sem nenhum contrato**. Saldo final entre R$ 1.681 e R$ 1.840, em 28 a 30 minutos simulados.
- Navegador (Chromium, tela de celular): partida nova, menus, venda que libera os contratos, selos, primeiro pedido, Guia, Regiões, Construir, recarga do save, etapas C03-02, C05-08 e C10-02 e Modo Teste. Sem erros.

## Não testado
- Aparelho físico.
- Um jogador real chegando aos 5 produtos. Nas simulações, seguir só o tutorial leva a **2 produtos e 1 linha**: os contratos dependem de o jogador explorar além dele. Se ficar tarde demais, os limites estão em `varietyRules`, em `economy-001.js`.

## Pendências
- Próximas entregas: manutenção automática; tutorial curto; "Em alta".
- Documentos 03, 06, 07 e 11 ainda descrevem os contratos desde o início. Atualizar após a aprovação.
