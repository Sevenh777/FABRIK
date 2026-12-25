# Fase 05.1 — Infraestrutura energética

**Estado:** aguardando aprovação | **Versão:** LAB 0.3.101 → 0.3.102 | **Data:** 25/12/2026
**Branch:** `claude/ecstatic-pasteur-ss8r59` | **Base:** `33ce693` | **Commits do código:** `ec3c184` e `a17a514`

## O que mudou no jogo
- **Redes por conexão física, em kW.** Só o que está ligado divide geração e baterias. Se elas não cobrem a demanda, aquela rede apaga inteira; as outras seguem. Religa sozinha após 2 s estáveis, e cada máquina continua de onde parou.
- **Limite de transmissão.** Cada poste conta o que alimenta e o que passa por ele. Acima do limite, desliga só o que depende dele. Volta quando a carga couber.
- **Consumo ocioso.** Máquina sem trabalho gasta 10% do nominal; desligada, nada.
- **Geração.** O solar segue o horário. Geradores queimam combustível enquanto ligados, mesmo sem demanda, e ganharam um botão de ligar e desligar.
- **Quatro equipamentos novos**, à venda na INFIN ENERGY: torre de transmissão, subestação, gerador avançado e banco de baterias. A fabricadora também os produz, com os projetos técnicos de energia.
- **Painel "Rede elétrica".** Abre ao tocar no medidor de energia do topo. Mostra geração, consumo, armazenamento, déficit, fontes e postes no limite, com atalho para cada um. Havendo mais de uma rede, lista o balanço de cada uma.
- **Rede no mapa.** Cobertura e marcadores em verde, amarelo, vermelho e cinza, com legenda em texto.

## Decisões técnicas
- A energia é decidida antes da produção de cada tick. A máquina que vai trabalhar pede o consumo nominal; as outras, o residual.
- A topologia fica guardada e só é refeita ao construir, mover, remover, converter ou liberar região. A visão do mapa lê a rede uma vez por tick, não por quadro.
- A passagem de energia é um cálculo de fluxo máximo com limite por poste, uma vez por tick, sobre a topologia guardada. Caminhos paralelos somam só a capacidade de cada poste.
- Com vários postes no limite na mesma linha, desarma o mais próximo da carga, para desligar o mínimo.
- Postes com outro no caminho não se ligam direto. Sem isso, uma linha de postes próximos pularia os intermediários e ganharia capacidade.
- A bateria antiga guardava um número que já equivale a kWh. Nenhum save precisou de conversão.
- O gerador comum passou de 300 para 360 kW. Sem essa margem, o consumo ocioso derrubaria fábricas que operavam no limite.
- Os modelos novos têm peças separadas do corpo, com nome e pivô próprios: ventiladores, disjuntores, volante, tampa do escape e chave seccionadora. Não há animação.
- As interpretações das decisões em aberto estão no documento 10, seção 2.

## Arquivos
- Novos: `power-rules-001.js` (parâmetros), `power-grid-001.js` (rede), `power-flow-001.js` (fluxo), `power-view-001.js` (painel e mapa), `tests/infraestrutura-energetica.mjs`, documento 10 e este relatório.
- Alterados: `fabrik-regiao-043.js`, `grid-hardware-001.js`, `construcao-01.html`, `console-001.css`, `economy-001.js`, `company-catalogs-001.js`, `technical-projects-001.js`, `drone-dock-001.js`, `drone-dock-state-001.js`.
- Seis testes existentes tiveram os valores de energia atualizados para kW e consumo ocioso. Em `plastico.mjs`, um caso ganhou um gerador a mais.

## Testes
- Suíte: 61 de 61 arquivos. É novo `infraestrutura-energetica.mjs` (25 testes). Para as decisões 21 e 22: redes separadas, ligar e desligar cabos, poste intermediário, postes próximos, anel e ramo rompido, recuperação após ampliar a linha, e 10 instalações sorteadas com conservação e limites conferidos por rede a cada tick.
- Comparação com a 0.3.101: 12 saves aleatórios abriram com o mesmo conteúdo, estoque e caixa. O tick médio ficou igual, em 0,57 ms.
- Chromium em tela de celular: construção dos quatro equipamentos, painel, cores, apagão e recarga do save em apagão, sem erros. A visão do mapa custou 0,06 ms por tick. Nas decisões 21 e 22: duas redes, poste intermediário em sobrecarga, painel e recarga do save.
- Carga alta (463 componentes, 636 cabos): tick mediano de 2 ms, 95% abaixo de 4,3 ms, com 400 ms entre ticks. Refazer a topologia custou 23 ms, só ao construir.
- Não testado: aparelho físico, controle, iniciantes, partida longa e taxa de quadros real (o navegador de teste não usa placa de vídeo).

## Saves
- Saves da 0.3.101 abrem sem perda.
- Uma rede que já funcionava com falta de energia agora apaga por inteiro, até ampliar a geração ou reduzir o consumo. É efeito da decisão 1.
- Uma fábrica com partes sem ligação entre si precisa de geração em cada uma, ou de postes que as unam. É efeito da decisão 21.
- Linhas longas de postes comuns podem passar do limite; torres e subestações resolvem. É efeito da decisão 22.
- Quem depende só de painéis solares precisa de baterias para a noite. É efeito da decisão 8.
- A 0.3.101 não abre saves gravados pela 0.3.102.

## Pendências
- Aprovar as interpretações e os valores provisórios do documento 10.
- Calibrar consumo, combustível e preços em partida longa.
- Animar as peças móveis, quando autorizado.
