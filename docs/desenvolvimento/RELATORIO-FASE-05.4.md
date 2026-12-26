# Fase 05.4 — Armazenamento industrial

**Estado:** aprovada e mesclada (PR #74) | **Versão:** LAB 0.3.104 → 0.3.105 | **Data:** 25/12/2026
**Branch:** `claude/friendly-mccarthy-xv5gtp` | **Base:** `0fb5efa`

## O que mudou no jogo
- **Capacidade por volume.** Cada produto ocupa de 1 a 120 UV. Produtos grandes cabem em menor quantidade: o Depósito guardava 100 itens de qualquer tipo; agora guarda 200 ferros, 100 madeiras ou 20 estruturas metálicas.
- **Estruturas.** Depósito, Armazém Industrial, Armazém Inteligente e Reservatório foram adaptados. Silo Industrial e Reservatório Industrial são novos.
- **Evolução no lugar.** Preserva estoque, ajustes e ligações. É recusada, com o motivo, quando falta espaço ou alguma ligação se perderia.
- **Portas.** No armazém e no silo, cada porta é entrada, saída ou desligada, com filtro e prioridade. As comportas do modelo mudam de cor: azul para entrada, laranja para saída.
- **Reserva e limite por produto.** As saídas automáticas não tocam na reserva. À mão, o jogo pede confirmação.
- **Reservatórios.** Só saem vazios. O jogador transfere pela tubulação ou drena, com confirmação.
- **Painel "Armazenamento".** Mostra estruturas, produtos, ocupação e alertas; localiza e configura à distância, sem mover materiais.
- **Acesso manual.** Exige estar perto da estrutura, no Modo operacional.
- **Compra e pesquisa.** Três projetos na ATLAS, que também vende as estruturas. A VÉRTICE passa a vender placa de circuito e módulo de controle.

## Parâmetros provisórios
| Estrutura | Tamanho | Capacidade | Entrada / saída por minuto | Energia | Preço | Receita |
|---|---|---|---|---|---|---|
| Depósito | 1 × 1 | 400 UV | 150 / 150 | — | R$ 60 | 4 madeira |
| Armazém Industrial | 2 × 2 | 16.000 UV | 225 / 200 | — | R$ 1.800 | 1 estrutura metálica, 10 tábua |
| Silo Industrial | 2 × 2 | 40.000 UV | 225 / 200 | — | R$ 3.000 | 1 estrutura metálica, 6 chapa de aço |
| Armazém Inteligente | 4 × 4 | 120.000 UV | 75 por porta (225 / 225) | 300 kW, 30 kW parado | R$ 8.400 | 3 estrutura metálica, 8 chapa de aço, 2 motor, 2 placa de circuito, 1 módulo de controle |
| Reservatório | 1 × 1 | 100 L | 3.000 L / 3.000 L | — | R$ 600 | 8 placa de ferro |
| Reservatório Industrial | 2 × 2 | 5.000 L | 9.000 L / 9.000 L | — | R$ 3.600 | 1 estrutura metálica, 8 chapa de aço, 1 válvula, 2 tubo de aço |

| Projeto | Complexidade | Exige | ATLAS | Libera |
|---|---|---|---|---|
| Armazenamento industrial | 1 | — | R$ 2.500 | Armazém Industrial |
| Armazenamento a granel | 2 | Armazenamento industrial | R$ 8.000, reputação 25 | Silo e Reservatório Industrial |
| Armazenamento inteligente | 3 | Eletrificação e Armazenamento industrial | R$ 18.000, reputação 50 | Armazém Inteligente |

Volumes por produto e demais valores: documento 10, seção 15.

## Decisões técnicas
- Volumes, estoques e litros são inteiros; a vazão usa milésimos. Não há arredondamento acumulado.
- O jogo não abre se um produto armazenável não tiver volume, em vez de assumir um valor.
- Um litro equivale à unidade de fluido que já existia, então os reservatórios antigos não mudam.
- O Armazém Inteligente entrou no desgaste e na manutenção da 05.3: usa 5 kits avançados para ir de 0 a 100%.
- **Correção de uma regra antiga:** um depósito que recebia por braço em todo ciclo nunca liberava a própria saída. Agora só o item recém-chegado espera.

## Saves
O formato é o mesmo, com campos opcionais. Saves da 0.3.104 abrem com o mesmo conteúdo, e o excedente fica guardado até ser retirado. Quem já tinha o projeto Armazenamento inteligente recebe o Armazenamento industrial. Armazéns e kits já obtidos continuam funcionando. A volta para a 0.3.104 não é garantida.

## Testes
- **Suíte:** 64 de 64 arquivos aprovados. O novo, `armazenamento.mjs`, tem 24 casos: saturação, filtros, reservas, prioridades, portas, fluidos, apagão, desgaste, manutenção, evolução, remoção, drenagem, migração, conservação e desempenho.
- **Cinco testes antigos** tiveram os valores esperados atualizados por causa dos novos preços, projetos e catálogos.
- **Navegador:** Chromium em tamanho de celular (393 × 851), sem erros. Fichas, portas, regras, evolução, reservatório e painel conferidos por imagem, sem conteúdo fora da tela.
- **Não testado:** aparelho real, partida longa e jogadores iniciantes.

## Desempenho
Medido com 600 estruturas ligadas a esteiras, no mesmo save, em Node:

| | 0.3.104 | 0.3.105 |
|---|---|---|
| Tempo por ciclo (400 ms), primeira medição | 3,64 ms | 2,54 ms |
| Segunda medição | 4,80 ms | 3,41 ms |
| Terceira medição, versão final | 3,26 ms | 2,26 ms |

Na 0.3.105, os 1.220.000 itens da simulação se conservaram. Parte da diferença vem de haver menos movimento por estrutura, já que a vazão agora é limitada. O painel central leva cerca de 2 ms para montar a lista.

## Decisões complementares do proprietário
As três questões abaixo foram aprovadas; a primeira, temporariamente, até a Fase 06. A vazão do Armazém Inteligente seria reavaliada na Fase 05.5, depois adiada (documento 10, decisões 137 a 144).

1. **Tutorial:** o Depósito básico ainda aceita transferência pelo mapa até o fim do tutorial, porque a etapa acontece no mapa e o tutorial não podia mudar. É a única exceção à decisão 32 na campanha.
2. **Preços:** o Armazém Industrial caiu de R$ 5.400 para R$ 1.800 e o Inteligente de R$ 14.400 para R$ 8.400, para a evolução compensar.
3. **Armazém Industrial agora exige projeto.** Antes era livre. Quem já tem um continua usando.

## Pendências
- Calibrar os valores em partida longa.
- Animações das comportas e válvulas: peças e pivôs prontos, nada animado.
