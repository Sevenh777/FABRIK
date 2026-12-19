# TIMBER · LAB 0.3.50

## Uma empresa e três entradas reais

A empresa é a madeireira existente: permanece a mesma máquina lógica `lumberyard`, no mesmo índice do mapa. Não se cria uma segunda empresa nem uma segunda lista de entradas. A atualização não altera o formato dos saves. A UI **Localizar entradas** marca as mesmas células do recebimento real.

| ID estável | Célula do recebimento relativa à origem da madeireira | Última célula da esteira externa |
|---|---|---|
| `lumberyard.material-in.1` | (1, 4) | (1, 5) |
| `lumberyard.material-in.2` | (2, 4) | (2, 5) |
| `lumberyard.material-in.3` | (3, 4) | (3, 5) |

O sentido existente é norte (-Z, direção 3), com esteira à altura 0,26. Não volte a conectar esteiras antigas nem faça migração de contratos. Madeira, tábuas, paletes, carretéis, compensados, painéis e o restante do catálogo de madeira são aceitos nas três entradas. Se o produto corresponde ao contrato ativo, registra progresso e a conclusão paga a recompensa e dá reputação. Se pertence ao catálogo, mas não é do contrato, é vendido normalmente. Produto fora do catálogo (ex.: minério de ferro) não é consumido e continua na esteira. Nenhum preço, receita ou nível foi alterado.

## Integração ao terreno existente

- Quando a área é livre, o complexo de 12 × 12 encaixa com os próprios roletes no ponto original. Sua orientação pode ser espelhada sem mover as células de entrada.
- Em mapas onde o encaixe direto afetaria algo, o pavilhão de recebimento da TIMBER fica exatamente na posição original, ligado ao complexo por um transportador industrial coberto. O transportador é parte visual da planta, não uma segunda simulação. O restante do complexo não tem outras entradas públicas. A ligação passa acima das estradas e só recebe apoios onde pode fazê-lo sem bloquear a passagem.
- Se não houver terreno para um complexo conectado, fica uma TIMBER compacta no local original com todas as três entradas reais. Assim nem uma obra do jogador nem uma jazida, rio ou elemento narrativo é removido para abrir espaço.
- O jogo conserva o traçado público anterior. A motocicleta estacionada numa parte pública da TIMBER 0.3.49 pode continuar carregando nas mesmas coordenadas.

## Padrão obrigatório para as próximas empresas

Substituir uma empresa significa substituir o modelo **no lugar da mesma entidade lógica**, não adicionar cenário semelhante em outro ponto e deixar o recebimento antigo separado. Em upgrades:

1. Preservar o identificador e o estado persistente. Manter as três células de entrada, direção, altura e acesso da instalação original quando já existirem. Para uma empresa nova, definir os três pontos reais no módulo antes de modelar.
2. Fazer coincidência entre geometria, portas operacionais e indicadores de UI. A entrada deve aparecer no lugar em que o jogo aceita o item, com vão livre e sem objetos ou pilares no meio.
3. Usar o catálogo da empresa como filtro: venda normal dos itens aceitos; pedidos ativos qualificam entregas e dão recompensa/reputação extra, mas nunca bloqueiam os demais produtos legítimos. Rejeitar mercadoria fora do nicho sem consumi-la.
4. Manter geometria, colisões, entradas, interações e animações em coordenadas locais. Em futuras realocações planejadas, validar o destino e preservar ou reconectar explicitamente a logística existente. Não mover empresa ou jogador silenciosamente nem substituir progresso com dados novos.
5. Testar as três vias em saves existentes e partidas novas, com e sem contrato, concluindo um pedido e rejeitando produto não aceito.

## Arquivos

`timber-intakes-001.js` define as conexões reais. `fabrik-regiao-043.js` usa esse teste de direção sem trocar o fluxo de compra. `timber-site-001.js` resolve as opções de encaixe e compatibilidade. `timber-inc-001.js` representa a fábrica e o pavilhão. `village-roads-001.js`, `village-scenery-001.js`, `environment-037.js` e `construcao-01.html` integram o cenário e a marcação. `tests/timber.mjs` cobre encaixe, três entradas, progressão, saves, áreas protegidas e vãos de carga.

## Validação

53 testes Node aprovados. Em 24 mapas determinísticos com proteções narrativas, 17 comportaram o complexo conectado e sete usaram o modelo compacto; nos 24 as três entradas permaneceram nas células originais. O fluxo em Chromium marcou as três células externas corretas ao usar **Localizar entradas**, a partir de uma cópia de save anterior. A suíte também reabriu fábrica de 1.100 esteiras e verificou moto estacionada no acesso antigo.
