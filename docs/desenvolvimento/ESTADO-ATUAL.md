# FABRIK 3D — Estado atual

Atualizado em 30/12/2026. Estado: Fases 01, 02, 03.1 a 03.5, 04.1 a 04.6, 05.1 a 05.4, 05.6 e 06 (tutorial) concluídas e mescladas. Fase 04 (contratos) encerrada. Fase 05.5 adiada pelo proprietário. Correção das subterrâneas (0.3.107) mesclada. Fase 06 encerrada na 0.3.122 (PR #88); falta o teste com iniciantes e em aparelho físico.

## Referência técnica
- Repositório: `Sevenh777/FABRIK`. Área: `laboratorio-3d/` (HTML, JavaScript, Three.js 0.160.1, sem build).
- Entrada: `laboratorio-3d/construcao-01.html`.
- Branch oficial: `main`, no merge do PR #113 (`0cbeba1`).
- Versão do jogo: 0.3.142 na `main` (HUD e título da página). A 0.3.143 está em pull request, à espera de aprovação para mesclar. O README (0.4.0) continua divergente.
- Parâmetros econômicos: `laboratorio-3d/economy-001.js`. Catálogos das empresas: `laboratorio-3d/company-catalogs-001.js`. Encomendas predefinidas (contém spoilers): `laboratorio-3d/special-contracts-001.js`. Energia: `laboratorio-3d/power-rules-001.js`. Desgaste: `laboratorio-3d/wear-rules-001.js`. Manutenção: `laboratorio-3d/maintenance-rules-001.js`. Armazenamento: `laboratorio-3d/storage-rules-001.js`.
- Testes: `npm ci` e `npm test` (ver `TESTES.md`).

## Progresso
| Fase | Estado |
|---|---|
| 00 — Auditoria técnica | Concluída e aprovada (`RELATORIO-FASE-00.md`) |
| 01.1 — Ambiente de testes | Aprovada e mesclada (PR #51) |
| 01.2 — Recompensas independentes dos preços | Aprovada e mesclada (PR #52) |
| 01.3 — Parâmetros econômicos centralizados | Aprovada e mesclada (PR #53) |
| 02.1 — Venda manual presencial | Aprovada e mesclada (PR #54) |
| 02.2 — Venda na FERRUM e compra presencial na VÉRTICE | Aprovada e mesclada (PR #55) |
| 02.3 — Expansão do comércio presencial | Aprovada e mesclada (PR #56) |
| 02.4 — Reputação comercial | Aprovada e mesclada (PR #57) |
| 02.5A — Regeneração florestal | Aprovada e mesclada (PR #58) |
| 02.5B — Sucata industrial | Aprovada e mesclada (PR #59) |
| 03.1 — Restrição da fabricação manual | Aprovada e mesclada (PR #60) |
| 03.2 — Fabricadora de equipamentos | Aprovada e mesclada (PR #61) |
| 03.3 — Laboratório industrial | Aprovada e mesclada (PR #62) |
| 03.4 — Pesquisa e projetos técnicos | Aprovada e mesclada (PR #63) |
| 03.5 — Integração da progressão tecnológica | Aprovada e mesclada (PR #63) |
| 04.1 — Entregas parciais e pagamentos proporcionais | Aprovada e mesclada (PR #65) |
| 04.2 — Contratos urgentes e recorrentes | Aprovada e mesclada (PR #66) |
| 04.3 — Contratos simultâneos, prioridades e cancelamento | Aprovada e mesclada (PR #67) |
| 04.4 — Vendas automatizadas e contratos especiais | Aprovada e mesclada (PR #68) |
| 04.5 — Histórico comercial e ofertas personalizadas | Aprovada e mesclada (PR #69) |
| 04.6 — Integração final dos contratos | Aprovada e mesclada (PR #70) |
| Economia e progressão (demais itens) | Pendente |
| 05.1 — Infraestrutura energética | Aprovada e mesclada (PR #71) |
| 05.2 — Desgaste e eficiência das máquinas | Aprovada e mesclada (PR #72) |
| 05.3 — Manutenção industrial | Aprovada e mesclada (PR #73) |
| 05.4 — Armazenamento industrial | Aprovada e mesclada (PR #74) |
| 05.5 — Logística e evolução das esteiras | Adiada pelo proprietário, sem data |
| 05.6 — Integração final da infraestrutura industrial | Aprovada e mesclada (PR #77) |
| 06.1 — Mapeamento e roteiro do tutorial | Aprovada e mesclada (PR #78) |
| Correção das esteiras subterrâneas (P9) | Aprovada e mesclada (PR #79) |
| 06.2 — Base do motor de treinamento | Aprovada e mesclada (PR #80) |
| 06.3 — Contadores e capítulos C01 e C02 | Aprovada e mesclada (PR #83) |
| 06.4 — Capítulo C03, posições guiadas e contadores de construção | Aprovada e mesclada (PR #85) |
| 06.5 — Capítulo C04, automação logística | Aprovada e mesclada (PR #86) |
| 06.6 — Capítulo C05, armazenamento | Concluída e mesclada (PR #87, `7ddaa12`) |
| 06 — Conclusão: C06 a C11, ajuda, microtutoriais, Central e cutscene introdutória | Aprovada e mesclada (PR #88, `9367cca`; `RELATORIO-FASE-06.md`) |
| Projeto Éter fora dos menus | Aprovada e mesclada (PR #92) |
| Tudo pelo mapa e pelo Modo operacional (LAB 0.3.127) | Aprovada e mesclada (PR #95; `RELATORIO-COMERCIO-PELO-MAPA.md`) |
| Simplificação de menus, textos, tutorial, contratos e manutenção | Plano aprovado (`PROPOSTA-SIMPLIFICACAO.md`). Entrega 1 (menus, textos, contratos mais tarde e produto novo, LAB 0.3.128) aprovada e mesclada (PR #96; `RELATORIO-SIMPLIFICACAO-1.md`). Decisões do proprietário: `REVISAO-SIMPLIFICACAO.md`. Encomendas narrativas (LAB 0.3.129) aprovadas e mescladas (PR #97; `RELATORIO-ENCOMENDAS-ETER.md`). Manutenção simplificada (LAB 0.3.130) aprovada e mesclada (PR #98; `RELATORIO-MANUTENCAO-SIMPLIFICADA.md`). Tutorial de 25 etapas (LAB 0.3.131; `RELATORIO-TUTORIAL-25-ETAPAS.md`) e correção dos saves com tanque, que não carregavam na 0.3.130 (LAB 0.3.132; `RELATORIO-CORRECAO-SAVE-TANQUES.md`), aprovados e mesclados (PR #99). Em alta (LAB 0.3.133) aprovado e mesclado (PR #100; `RELATORIO-EM-ALTA.md`). Prêmios por 20 e por todos os produtos (LAB 0.3.134) aprovados e mesclados (PR #101; `RELATORIO-PREMIOS-VARIEDADE.md`). Validação integrada: parte automática concluída; correção dos botões − e + (LAB 0.3.135) aprovada e mesclada (PR #102; `RELATORIO-VALIDACAO-INTEGRADA.md`). Correção de página nova com módulos antigos logo após uma publicação (LAB 0.3.136) aprovada e mesclada (PR #103; `RELATORIO-ARQUIVOS-MISTURADOS.md`). Mapa com as empresas e Localizar sem trocar de modo (LAB 0.3.137) mesclado (PR #104; `RELATORIO-MAPA-EMPRESAS.md`). Ícones e placas que se apagavam, moldura dos cartões e teclado numérico do jogo (LAB 0.3.138) mesclados (PR #105; `RELATORIO-TELAS-APAGADAS.md`). Compra direto na tela Construir (LAB 0.3.139) mesclada (PR #106; `RELATORIO-COMPRA-EM-CONSTRUIR.md`). Falta o teste com pessoas |
| Próximo passo depois do tutorial (LAB 0.3.140) | Entrega 1 aprovada e mesclada (PR #108; `RELATORIO-PROXIMO-PASSO.md`). Entrega 2 não autorizada |
| Conquistas e selo de prêmio (LAB 0.3.141) | Aprovada e mesclada (PR #108; `RELATORIO-CONQUISTAS.md`) |
| Fabricação à mão x linha de produção e depósito na saída da fornalha (LAB 0.3.142) | Aprovada, com autorização do proprietário para mesclar (`RELATORIO-MAO-X-LINHA.md`) |
| Encomendas da história e contratos da FERRUM (LAB 0.3.143) | Implementada e testada; pull request aberto, à espera de aprovação para mesclar |
| Jazidas finitas e expansão territorial | Etapa independente futura |
| Tutorial: teste com iniciantes e em aparelho físico | Pendente |
| Narrativa e cutscene final | Pendente |
| Refinamento final | Pendente |

Pendente não significa inexistente no código: consultar o inventário do relatório.

## Decisões pós-auditoria (23/12/2026), não implementadas
1. Investigação em ordem livre, sem capítulos obrigatórios nem indicadores (documentos 04 e 05).
2. Recuperação com jazidas esgotadas: requisito obrigatório (01 e 07), atendido pela regeneração da madeira (Fase 02.5A).
3. Fabricação manual só de ferramentas e componentes simples; máquinas compradas ou feitas em equipamentos especializados (02). Restrição implementada na Fase 03.1; fabricadora implementada na Fase 03.2.
4. Three.js e jsdom somente como dependências de desenvolvimento e testes (implementada na Fase 01.1).

## Registro de entregas
### Encomendas da história e contratos da FERRUM (30/12/2026)
- Branch: `claude/fervent-gauss-w9opzp`; base `987e9af`, atualizada sobre `0cbeba1`. Versão: 0.3.142 → 0.3.143.
- Sem spoilers: os textos ficam em `special-contracts-001.js`.
- 26 encomendas novas, entre as seis empresas, sem ordem fixa, selo nem aviso. O sorteio depende do mapa e do que o jogador produz. Substituem a sequência fixa da 0.3.129. Parâmetros em `storyRules`, em `economy-001.js`.
- As encomendas comuns ganham uma frase curta (`contract-notes-001.js`), fora do save.
- A FERRUM faz encomendas de metal processado, com reputação, histórico, prazos e prioridades. Exige a região Ferro liberada. Por esteira, recebe na Expedição dessa região.
- O brilho do reator da INFIN cresce a cada encomenda concluída, até um limite.
- Economia: as 26 somam cerca de R$ 780 mil, bônus incluídos, pagos uma única vez. Em 10 horas simuladas com produção ideal, as comuns renderam cerca de R$ 5,5 milhões. Uma encomenda cancelada volta só com o que falta.
- Saves: os anteriores abrem. As cinco encomendas da sequência antiga mantêm os `id`, pagam o prometido e saem do sorteio. Um save da 0.3.143 pode não abrir em versões anteriores.
- A confirmar pelo proprietário: as encomendas predefinidas passam a pagar por parte entregue, como as comuns, para não se distinguirem. Isso muda a decisão de 24/12/2026 (Fase 04.1), de lote integral.
- Microtutorial MT-20: "Contratos especiais" passa a "Escolher encomendas"; `id` preservado.
- Testes: 96 de 96 arquivos aprovados, já com a `main` atual (eram 94). Painel da FERRUM conferido no Chromium, sem erros. Não testado em aparelho físico nem o brilho do reator na cena.
- Documentos 03, 04, 05 e `TESTES.md` ainda não alinhados a esta entrega.

### Tudo pelo mapa e pelo Modo operacional (28/12/2026)
- Branch: `claude/gifted-lamport-dm5yo7`; base `13ac5c2`. Versão: 0.3.125 → 0.3.127. Mesclada em 28/12/2026 (PR #95).
- 0.3.126: tocar numa empresa no mapa abre o painel existente, com venda, compra, entrega e projetos. FERRUM.INC e TIMBER respondem ao toque no prédio.
- 0.3.127: sem exigência de presença em empresas, depósitos, sucata e manutenção manual, nos dois modos. O serviço manual segue uma máquina por vez.
- Tutorial: C05-04, C05-05 e C07-07 deixam de se aplicar; IDs preservados.
- Saves: formato inalterado. Ordens manuais que esperavam o jogador começam ao abrir o jogo, se houver kits.
- Testes e limitações: `RELATORIO-COMERCIO-PELO-MAPA.md`.

### Fase 01.1 — Ambiente de testes (23/12/2026)
- Branch: `lab/fundacao-ambiente-testes`; base `aa1282a`; commits no pull request.
- Versão do jogo: sem alteração (tarefa técnica e documental).
- Arquivos: `package.json`, `package-lock.json`, `.nvmrc`, `.gitignore`, `tests/executar-lab3d.mjs` e documentação.
- Testes: 38 de 39 aprovados, 1 reprovado, 0 não executados.
- Saves, mecânicas, interface, 2D e Agro: sem alteração.
- Aprovação e mesclagem: aprovada e mesclada em 23/12/2026 (PR #51).

### Fase 01.2 — Recompensas independentes dos preços (23/12/2026)
- Branch: `lab/recompensas-contratos-salvos`; base `bc5fe48`; commits no pull request.
- Versão: 0.3.83 → 0.3.84.
- Arquivos: `fabrik-regiao-043.js` (validação de encomendas), `construcao-01.html` (versão e `?v=082`), `tests/recompensas-salvas.mjs` e correção do simulador em `tests/lab3d-vehicle-controls.mjs`.
- Testes: 40 de 40 aprovados.
- Saves: formato inalterado. 15 saves gerados pelo código anterior carregam de forma idêntica; carregamento conferido num navegador local (Chromium).
- Aprovação e mesclagem: aprovada e mesclada em 23/12/2026 (PR #52).

### Fase 01.3 — Parâmetros econômicos centralizados (24/12/2026)
- Branch: `lab/parametros-economicos`; base `370dc2a`; commits no pull request.
- Versão: 0.3.84, sem incremento (nenhuma alteração funcional).
- Arquivos: `economy-001.js` (novo), `fabrik-regiao-043.js`, `construcao-01.html` (`?v=083`), `tests/parametros-economicos.mjs` (novo), `tests/recompensas-salvas.mjs` e documentação.
- Centralizado: preços-base, multiplicadores de recompensa e de compra, regras e limites do mercado, pedido inicial e preços das regiões. Fórmulas, classificação dos produtos e receitas continuam no código.
- Testes: 41 de 41 aprovados. Núcleos anterior e novo idênticos em 6 partidas simuladas de 2.500 ticks, com compras, vendas, encomendas e regiões.
- Saves: formato inalterado. Saves de cada núcleo carregam no outro com o mesmo resultado; gravação e recarga conferidas no Chromium.
- Aprovação e mesclagem: aprovada e mesclada em 24/12/2026 (PR #53).

### Fase 02.1 — Venda manual presencial (24/12/2026)
- Branch: `lab/venda-manual-presencial`; base `883d776`; commits no pull request.
- Versão: 0.3.84 → 0.3.85 (proposta).
- Arquivos: `fabrik-regiao-043.js`, `economy-001.js`, `construcao-01.html`, `tests/venda-presencial.mjs` (novo) e documentação.
- Empresas: TIMBER, VÉRTICE, NEXUS, INFIN ENERGY e ATLAS, com os catálogos de compra que já existiam.
- Regras: exige o Modo operacional junto à empresa; não exige encomenda nem posse da região. O pagamento usa a fila de vendas do mercado. A venda não conta para encomendas.
- Reputação: cada unidade rende 25% da menor reputação por unidade de uma encomenda do mesmo produto (`companySaleRules.reputationShare`).
- Testes: 42 de 42 aprovados. Sem vendas manuais, 6 partidas simuladas de 2.500 ticks são idênticas às da versão anterior. Fluxo de venda, gravação e recarga conferidos no Chromium em tela de celular.
- Saves: campo novo e opcional `company.saleRep` (fração de reputação), criado só na primeira venda. Saves anteriores não mudam; o núcleo 0.3.84 abre saves novos.
- Aprovação e mesclagem: aprovada e mesclada em 24/12/2026 (PR #54).

### Fase 02.2 — Venda na FERRUM e compra presencial na VÉRTICE (24/12/2026)
- Branch: `lab/compra-presencial-vertice`; base `748abfb`; commits no pull request.
- Versão: 0.3.85 → 0.3.86 (proposta).
- Arquivos: `fabrik-regiao-043.js`, `construcao-01.html`, `environment-037.js`, `village-scenery-001.js`, `visit-camera-024.js`, `escola-industrial-001.js`, `tests/compra-presencial.mjs` (novo) e documentação.
- FERRUM.INC: compra 16 minérios e metais básicos, com o preço de mercado e a regra de reputação da Fase 02.1. Não oferece encomendas.
- VÉRTICE: vende esteira, passagem subterrânea, divisor, combinador, braços mecânicos e montadora. Usa preço, demanda e função de compra da loja existente; comprar não dá reputação.
- O equipamento entra no inventário como kit e é construído sem gastar materiais. A compra exige o Modo operacional junto à empresa.
- A loja universal continua fora da Campanha.
- Testes: 43 de 43 aprovados. O teste do ciclo parte de saldo zero: extrai ferro à mão, vende, compra uma montadora e quatro esteiras e as constrói.
- Saves: campo novo e opcional `company` na sede da FERRUM.INC, criado na primeira venda. Saves anteriores não mudam; o núcleo 0.3.85 abre saves novos.
- Aprovação e mesclagem: aprovada e mesclada em 24/12/2026 (PR #55).

### Fase 02.3 — Expansão do comércio presencial (24/12/2026)
- Branch: `lab/comercio-presencial-expansao`; base `47293bb`; commits no pull request.
- Versão: 0.3.86 → 0.3.87 (proposta).
- Arquivos: `company-catalogs-001.js` (novo), `fabrik-regiao-043.js`, `construcao-01.html`, `visit-camera-024.js`, `escola-industrial-001.js`, sedes da VÉRTICE, INFIN, NEXUS e ATLAS (listas movidas para o catálogo), testes e documentação.
- Distribuição: cada um dos 47 equipamentos tem exatamente um vendedor.
  - TIMBER: extratora florestal e serraria, com as versões elétricas.
  - FERRUM.INC: mineradora, fornalha, britador, alto-forno, aciaria, laminadora, trefiladora e conformadora, com as versões elétricas, e forno de redução H₂.
  - VÉRTICE: esteiras, passagem subterrânea, divisor, combinador, braços, montadoras, Oficina Mecânica e estação de drones.
  - INFIN ENERGY: gerador, poste, bateria e painel solar.
  - NEXUS: bomba, tubulações, reservatório, válvula, extratora de petróleo, refinaria, reator e eletrolisador.
  - ATLAS: depósito, Armazém Industrial e Armazém Inteligente.
  - Posto Aurora: gasolina, que não tinha outra fonte na Campanha.
- A compra não exige região, reputação nem encomenda. Preços e regras de mercado não mudaram.
- Painéis: abas Vender e Comprar quando o jogador está na empresa.
- Testes: 44 de 44 aprovados. Um deles parte de saldo zero e chega ao gerador só com extração manual, venda e compra.
- Saves: formato sem alteração; o núcleo 0.3.86 abre saves novos.
- Aprovação e mesclagem: aprovada e mesclada em 24/12/2026 (PR #56).

### Fase 02.4 — Reputação comercial (24/12/2026)
- Branch: `lab/reputacao-comercial`; base `a8609cf` (branch da Fase 02.3); commits no pull request.
- Versão: 0.3.87 → 0.3.88 (proposta).
- Arquivos: `economy-001.js`, `fabrik-regiao-043.js`, `construcao-01.html`, `escola-industrial-001.js`, `tests/reputacao-comercial.mjs` (novo), dois testes ajustados e documentação.
- Parâmetros em `economy-001.js`: `reputationLevels` (níveis e benefícios) e `exclusiveEquipment` (requisitos).
- Níveis, com os limites que já existiam:

| Reputação | Desconto nas compras | Recompensa de novas encomendas | Prazo para aceitar |
|---|---|---|---|
| 0 | — | — | — |
| 25 | 3% | +3% | +10% |
| 50 | 6% | +6% | +20% |
| 75 | 9% | +9% | +30% |
| 100 | 12% | +12% | +40% |

- Exclusivos: extratora e serraria elétricas (TIMBER, 25); alto-forno e aciaria elétricos (FERRUM.INC, 50); forno de redução H₂ (FERRUM.INC, 75); estação de drones (VÉRTICE, 50); painel solar (INFIN, 50); eletrolisador (NEXUS, 50); Armazém Inteligente (ATLAS, 50). Os demais 38 equipamentos não exigem reputação.
- O requisito vale só para a compra. Kits e máquinas já obtidos, fabricação própria e conversão elétrica não mudaram.
- Só com vendas, sem encomendas, todas as empresas chegam a 100.
- Testes: 45 de 45 aprovados.
- Saves: formato sem alteração. Ofertas e encomendas salvas mantêm recompensa e prazo; o núcleo 0.3.87 abre saves novos.
- Aprovação e mesclagem: aprovada e mesclada em 24/12/2026 (PR #57).

### Fase 02.5A — Regeneração florestal (24/12/2026)
- Branch: `lab/regeneracao-florestal`; base: branch da Fase 02.4 com a `main` em `3317eef`; commits no pull request.
- Versão: 0.3.88 → 0.3.89.
- Arquivos: `economy-001.js`, `fabrik-regiao-043.js`, `environment-037.js`, `construcao-01.html`, `escola-industrial-001.js`, `tests/regeneracao-florestal.mjs` (novo) e documentação.
- Parâmetros: `forestRegrowth`, em `economy-001.js`.
- Ritmo: a cada 25 ticks (10 s), cada célula livre da jazida rende 1 madeira, até a reserva original. Uma jazida livre rende 30 por minuto e leva cerca de 7,5 h de simulação para encher.
- Vale para todas as jazidas de madeira, inclusive esgotadas e em regiões bloqueadas. Os demais recursos não se regeneram.
- Estruturas: célula ocupada não cresce e nada é removido. O que já está sobre a jazida pode ser girado e movido; células livres com madeira continuam protegidas.
- Visual: toco com broto, três tamanhos em crescimento e árvore adulta, conforme a reserva.
- Recuperação: com saldo zero, tudo esgotado e só a região inicial, extração manual e venda na TIMBER pagam fornalha, mineradora e extratora (R$ 630) em cerca de 11 minutos de simulação.
- Testes: 46 de 46 aprovados.
- Saves: formato sem alteração; o ritmo segue o relógio da partida. O núcleo 0.3.88 abre saves novos, mas não regenera.
- Aprovação e mesclagem: aprovada e mesclada em 24/12/2026 (PR #58).

### Fase 02.5B — Sucata industrial (24/12/2026)
- Branch: `lab/sucata-industrial`; base: `main` em `7a2f45c`; commits no pull request.
- Versão: 0.3.89 → 0.3.90.
- Arquivos: `scrap-001.js` (novo), `economy-001.js`, `company-catalogs-001.js`, `fabrik-regiao-043.js`, `environment-037.js`, `industrial-items-024.js`, `visit-camera-024.js`, `construcao-01.html`, `tests/sucata-industrial.mjs` (novo), `tests/parametros-economicos.mjs` e documentação.
- Parâmetros: `scrapRules`, `itemPrices.scrap` (R$ 6) e a capacidade de mercado, em `economy-001.js`.
- Distribuição: até 4 pontos em volta de cada uma das 5 ruínas e 2 por região, com 3 a 7 unidades cada. Ficam fora das ruínas, estradas, lotes, jazidas, água e construções.
- Coleta: no Modo operacional, com Interagir ou Coletar, a até 3 células, inclusive em regiões bloqueadas.
- Os pontos não ocupam o terreno. Construir em cima só esconde a sucata, que reaparece ao remover a estrutura.
- Venda: somente na FERRUM.INC, no local, pelo preço de mercado.
- Renda: finita, os pontos não se renovam. Toda a sucata de um mapa rende cerca de R$ 1.200, menos que a região mais barata (R$ 1.500 de base).
- Testes: 47 de 47 aprovados.
- Saves: campo opcional `scrap`, com a célula e as unidades restantes de cada ponto. Saves antigos recebem os pontos ao abrir, uma única vez. A versão 0.3.89 não abre saves gravados na 0.3.90, porque não conhece o novo item.
- Aprovação e mesclagem: aprovada e mesclada em 24/12/2026 (PR #59).

### Fase 03.1 — Restrição da fabricação manual (24/12/2026)
- Branch: `claude/ecstatic-babbage-nrgf4w`; base: `main` em `d6fd3d5`; commits no pull request.
- Versão: 0.3.90 → 0.3.91.
- Arquivos: `company-catalogs-001.js`, `fabrik-regiao-043.js`, `training-equipment-001.js` (novo), `training-002.js`, `escola-industrial-001.js`, `construcao-01.html`, testes e documentação.
- Lista em `handmade`, em `company-catalogs-001.js`:
  - Componentes: engrenagem, fio de cobre, tábua e caixa.
  - Estruturas simples, sem motor nem mecanismo: esteira, passagem subterrânea, depósito, poste, tubulação e tubulação subterrânea.
- Os outros 41 equipamentos exigem kit comprado. A regra vale para o catálogo, a construção direta com materiais e a cópia de grupos. Os demais produtos saem só das máquinas.
- Sem mudança: receitas das máquinas, preços, conversão elétrica, máquinas construídas, kits e materiais. Remover uma máquina devolve o kit.
- Mapa sem a sede de uma empresa: os equipamentos dela continuam podendo ser feitos com materiais.
- Tutorial: mesmos 20 índices. As etapas 7, 14 e 15 levam à FERRUM.INC para vender e comprar; a 14 passou de "Separe 4 pedras" para "Compre a mineradora". As metas de coleta subiram para 10 pedras, 25 minérios e 20 carvões, o que paga a fornalha (R$ 90) em uma viagem.
- Testes: 48 de 48 aprovados. Fluxo de compra e telas conferidos no Chromium em tela de celular.
- Saves: formato sem alteração. Um save da 0.3.90 com 43 máquinas feitas à mão evolui igual nos dois núcleos por 500 ticks, e a 0.3.90 abre saves novos.
- Aprovação e mesclagem: aprovada e mesclada em 24/12/2026 (PR #60).

### Fase 03.2 — Fabricadora de equipamentos (24/12/2026)
- Branch: `claude/ecstatic-babbage-nrgf4w`; base: `main` em `7d60130`; commits no pull request.
- Versão: 0.3.91 → 0.3.92.
- Arquivos: `economy-001.js`, `company-catalogs-001.js`, `fabrik-regiao-043.js`, `industrial-pack-023.js`, `construcao-01.html`, `escola-industrial-001.js`, testes e documentação.
- Identificador `fabricator`. Ocupa 1 × 1, consome 4 de energia por tick só quando tem material, recebe por três lados e entrega pela frente.
- Compra na VÉRTICE, no local, por R$ 3.000 e sem reputação. Não pode ser feita à mão nem por outra fabricadora.
- Parâmetros: `fabricatorRules` (energia, tempo e lista de equipamentos) e `machinePrices.fabricator`, em `economy-001.js`.
- Faz 14 equipamentos: fornalha, mineradora, extratora, serraria, britador, montadora, laminadora, trefiladora, conformadora, divisor, combinador, os dois braços e o gerador. As receitas são os custos já existentes (`C`). O tempo é de 2 s por componente: de 6 s (braço) a 34 s (gerador).
- Logística: os kits circulam por esteiras, junções, braços e depósitos, com filtros. Recolhidos, voltam ao estoque de kits. Expedição e empresas não compram kits.
- Projetos técnicos: na lista, `null` indica equipamento básico. Um projeto futuro entra com o seu identificador e o equipamento fica recusado até a liberação, consultada somente em `fabricationUnlocked`. Pesquisa e laboratório não foram implementados.
- Testes: 49 de 49 aprovados. Produção, painel, depósito, guia, catálogo e venda conferidos no Chromium em tela de celular.
- Saves: um save da 0.3.91 com 43 máquinas evolui igual nos dois núcleos por 500 ticks. A 0.3.91 não abre saves gravados na 0.3.92, porque não conhece o novo equipamento.
- Aprovação e mesclagem: aprovada e mesclada em 24/12/2026 (PR #61).

### Fase 03.3 — Laboratório industrial (24/12/2026)
- Branch: `claude/ecstatic-babbage-nrgf4w`; base: `main` em `9860858`; commits no pull request.
- Versão: 0.3.92 → 0.3.93.
- Arquivos: `technical-projects-001.js` (novo), `economy-001.js`, `company-catalogs-001.js`, `fabrik-regiao-043.js`, `industrial-pack-023.js`, `construcao-01.html`, `escola-industrial-001.js`, testes e documentação.
- Identificador `laboratory`. Ocupa 2 × 2 e é comprado na VÉRTICE, no local, por R$ 9.000 e sem reputação. Não pode ser feito à mão nem na fabricadora.
- Parâmetros: `laboratoryRules` e `machinePrices.laboratory`, em `economy-001.js`.
- Energia: 3 por tick enquanto ligado, mesmo sem pesquisa; pode ser desligado. Sem energia, as entradas param e o estoque fica preservado. A transferência manual funciona sempre.
- Estoque: 400 componentes, até 40 de cada um dos 19 tipos aceitos.
- Entradas: esteiras e braços em três lados; a frente é a porta. Não há saída logística, só retirada manual.
- Preparação: `technical-projects-001.js` tem o catálogo de projetos, vazio, e o registro permanente dos desbloqueios. `fabricationUnlocked` consulta esse registro, que também serve a projetos vendidos pelas empresas. A árvore tecnológica e as receitas de pesquisa não foram implementadas.
- Testes: 50 de 50 aprovados. Entrega por esteira, painel, guia, catálogo, prévia e venda conferidos no Chromium em tela de celular.
- Saves: um save da 0.3.92 com 44 máquinas evolui igual nos dois núcleos por 500 ticks. O campo opcional `projects` só aparece quando houver desbloqueios. A 0.3.92 não abre saves gravados na 0.3.93, porque não conhece o novo equipamento.
- Aprovação e mesclagem: aprovada e mesclada em 24/12/2026 (PR #62).

### Fase 03.4 — Pesquisa e projetos técnicos (24/12/2026)
- Branch: `claude/ecstatic-babbage-nrgf4w`; base: `main` em `7edff93`; commits no pull request.
- Versão: 0.3.93 → 0.3.94.
- Arquivos: `technical-projects-001.js`, `economy-001.js`, `fabrik-regiao-043.js`, `industrial-pack-023.js`, `construcao-01.html`, `escola-industrial-001.js`, `training-002.js`, testes, `CLAUDE.md` e documentação.
- Regras aprovadas pelo proprietário: só componentes industriais; duração proporcional à complexidade; projetos independentes com pré-requisitos técnicos; uma pesquisa por laboratório, com vários laboratórios; falta de energia pausa e preserva; alguns projetos também à venda; conversão elétrica exige projeto; cancelar devolve o que não foi consumido; desbloqueio permanente.
- Parâmetros em `economy-001.js`: `projectRules` (custo, complexidade, requisitos e venda), `laboratoryRules.secondsPerComplexity` (120 s) e `fabricatorRules.equipment` (o que cada projeto libera).

| Projeto | Requer | Duração | Compra |
|---|---|---|---|
| Eletrificação | — | 2 min | INFIN, R$ 4.000 |
| Metalurgia elétrica | Eletrificação | 4 min | FERRUM, R$ 12.000, reputação 50 |
| Sistemas de fluidos | — | 4 min | NEXUS, R$ 12.000, reputação 25 |
| Energia renovável | Eletrificação | 6 min | INFIN, R$ 15.000, reputação 50 |
| Armazenamento inteligente | Eletrificação | 6 min | ATLAS, R$ 18.000, reputação 50 |
| Redução por hidrogênio | Metalurgia elétrica e Sistemas de fluidos | 8 min | Só por pesquisa |

- Progressão: a compra de máquinas prontas não exige projeto. Todo projeto pode ser pesquisado com componentes feitos em máquinas vendidas sem reputação.
- Conversão: exige Eletrificação; no alto-forno e na aciaria, Metalurgia elétrica. Máquinas já convertidas não mudam. Saves antigos também precisam do projeto para novas conversões.
- Fabricadora: a entrada aceita mais de 20 unidades quando o kit exige (24 chapas de aço no Armazém Inteligente).
- Modelagem: diretriz incluída no `CLAUDE.md`. Laboratório e fabricadora já têm cabeçote e rotores em grupos próprios, com pivô; nenhum foi remodelado e nenhuma animação foi acrescentada.
- Testes: 51 de 51 aprovados. Pesquisa, cancelamento, conclusão, conversão, guia e loja da INFIN conferidos no Chromium em tela de celular.
- Saves: um save da 0.3.93 com 45 máquinas evolui igual nos dois núcleos por 500 ticks. A 0.3.93 não abre saves com projetos desbloqueados.
- Aprovação e mesclagem: aprovada e mesclada em 24/12/2026 (PR #63, com a Fase 03.5).

### Fase 03.5 — Integração da progressão tecnológica (24/12/2026)
- Branch: `claude/ecstatic-babbage-nrgf4w`; base: Fase 03.4, em `a07f00f`.
- Versão: 0.3.94 → 0.3.95 (proposta).
- Arquivos: `fabrik-regiao-043.js`, `construcao-01.html`, `escola-industrial-001.js`, `tests/progressao-tecnologica.mjs` (novo), documento 02 e documentos operacionais.
- Verificação cruzada de catálogos, receitas e projetos: nenhuma dependência circular nem equipamento inacessível. Valores e requisitos mantidos.
- Lacuna corrigida: as telas não mostravam as rotas alternativas. `equipmentRoutes`, no núcleo, reúne venda, reputação, fabricadora e projeto, e alimenta catálogo de construção, guia e lojas.
- O próximo nível de reputação anuncia também os projetos. Fora da empresa, a tela dela lista os projetos à venda. O aviso de falta de kit indica a fabricadora quando há uma instalada e o kit está liberado.
- Só se obtêm por compra: Fabricadora, Laboratório, Oficina e Estação de Drones.
- Testes: 52 de 52 aprovados. O novo teste percorre o caminho independente (seis projetos pesquisados, todos os kits fabricados, reputação zero) e o comercial (reputação só por vendas, projetos e exclusivos comprados), ambos sem contratos. Partem de inventário abastecido; não são uma partida inteira jogada.
- Chromium em tela de celular: catálogo, guia e loja da NEXUS, sem erros.
- Saves: formato inalterado. Um save com 45 máquinas evolui igual à 0.3.94 por 500 ticks, e cada versão abre os saves da outra.
- Aprovação e mesclagem: aprovada e mesclada em 24/12/2026 (PR #63, com a Fase 03.4).

### Fase 04.1 — Entregas parciais e pagamentos proporcionais (24/12/2026)
- Branch: `claude/awesome-euler-cxg3zy`; base `f6df116`; commits no pull request.
- Versão: 0.3.95 → 0.3.96.
- Parâmetros: `contractTypes`, em `economy-001.js`. `common` paga por entrega, com bônus de 10% na conclusão; `special` (encomendas predefinidas) exige lote integral, sem bônus.
- Condições gravadas em cada oferta (`partial` e `bonus`). Um único ponto do núcleo avança e paga contratos, para esteira e inventário.
- Entrega manual: no Modo operacional, junto à empresa. Continua separada da venda convencional.
- Saves: ofertas e contratos anteriores mantêm lote integral e recompensa. A 0.3.95 abre saves novos, mas pagaria de novo a recompensa inteira de um contrato parcial em andamento.
- Testes: 53 de 53 aprovados. Detalhes em `RELATORIO-FASE-04.1.md`.
- Decisões do proprietário (24/12/2026): bônus de 10% como acréscimo e lote integral nas encomendas do Éter.
- Aprovação e mesclagem: aprovada e mesclada em 24/12/2026 (PR #65).

### Fase 04.2 — Contratos urgentes e recorrentes (24/12/2026)
- Branch: `claude/awesome-euler-cxg3zy`; base `a497d10`; commit `85bcbc7`.
- Versão: 0.3.96 → 0.3.97.
- Parâmetros: `urgent` e `recurring`, em `contractTypes`. Só pedem produtos que o jogador já fabricou; recorrentes exigem reputação 75.
- Urgente: recompensa 30% maior e prazo em tempo de simulação. Vencido, encerra: parcelas mantidas, sem bônus nem reputação.
- Recorrente: um ciclo por período, com renovação automática que pode ser desligada. O ciclo seguinte só abre no fim do período; ciclo incompleto encerra o contrato.
- Saves: campos novos `type`, `duration`, `end`, `start`, `cycle` e `renew`, só nesses contratos.
- Testes: 54 de 54 aprovados. Detalhes em `RELATORIO-FASE-04.2.md`.
- Aprovação e mesclagem: aprovada e mesclada em 24/12/2026 (PR #66).

### Fase 04.3 — Contratos simultâneos, prioridades e cancelamento (25/12/2026)
- Branch: `claude/awesome-euler-cxg3zy`; base `aa84403`; código em `86f24a9`. Versão 0.3.98.
- Cada empresa guarda uma lista de contratos (`company.contracts`), sem limite. A ordem da lista é a prioridade. A oferta é independente dos contratos.
- Cada contrato tem um `id`. A carga nas docas guarda a doca e o contrato de destino.
- TIMBER: destino das esteiras configurável (`deliveryPriorities`). Nas outras empresas, as esteiras seguem recebendo só encomendas.
- Cancelamento e atraso: `cancelReputation` e `lateReputation`, em `contractTypes`.
- Saves: a 0.3.97 é convertida ao abrir. A 0.3.97 não abre saves da 0.3.98.
- Testes: 55 de 55 aprovados. Detalhes em `RELATORIO-FASE-04.3.md`.
- Decisão do proprietário (25/12/2026): manter as perdas de reputação de 1 ponto, ou 2 no urgente.
- Aprovação e mesclagem: aprovada e mesclada em 25/12/2026 (PR #67).

### Fase 04.4 — Vendas automatizadas e contratos especiais (25/12/2026)
- Branch: `claude/awesome-euler-cxg3zy`; base `c42c454`; código em `8a02375`. Versão 0.3.99.
- VÉRTICE, INFIN, NEXUS e ATLAS compram por esteira o catálogo delas, com os modos da TIMBER. FERRUM e Posto Aurora não têm entradas físicas e ficaram de fora.
- A venda por esteira passou a dar reputação, na proporção da venda manual (`companySaleRules.beltReputation`), inclusive na TIMBER.
- Ofertas: produtos que o jogador tem tecnologia para fabricar; o acréscimo de lote por reputação depende das máquinas instaladas (`contractRules`).
- Encomendas especiais predefinidas em `special-contracts-001.js`. As concluídas ficam em `company.done`, no save.
- Suporte ao Éter: campo `clue` nas predefinidas e `contractClues()` no núcleo. Nenhuma encomenda usa o campo ainda. A história atual não mudou.
- Testes: 57 de 57 aprovados. Detalhes em `RELATORIO-FASE-04.4.md`.
- Decisões do proprietário (25/12/2026): reputação por esteira igual à manual; cinco encomendas especiais e bônus de 25% mantidos provisoriamente.
- Aprovação e mesclagem: aprovada e mesclada em 25/12/2026 (PR #68).

### Fase 04.5 — Histórico comercial e ofertas personalizadas (25/12/2026)
- Branch: `claude/awesome-euler-cxg3zy`; base `abad33a`; código em `550e528`. Versão 0.3.100.
- Histórico em `company.history`, no save: um registro por contrato encerrado, até 500 por empresa (`contractHistoryRules`). Recorrentes somam os ciclos.
- Contratos aceitos guardam a data (`at`) e, nas especiais, o texto original (`description`).
- Consulta: `contractHistory()` no núcleo; botão "Histórico de encomendas" no painel de cada empresa.
- Ofertas: peso por produção e capacidade, com 40% para produtos novos (`offerRules`). A geração alternativa só pede o que se faz com máquinas à venda para o jogador.
- Testes: 59 de 59 aprovados. Detalhes em `RELATORIO-FASE-04.5.md`.
- Decisões do proprietário (25/12/2026): limite de 500 registros convencionais por empresa, com especiais e narrativos permanentes; 40% de ofertas de produtos novos mantidos provisoriamente.
- Aprovação e mesclagem: aprovada e mesclada em 25/12/2026 (PR #69).

### Fase 04.6 — Integração final do sistema de contratos (25/12/2026)
- Branch: `claude/awesome-euler-cxg3zy`; base `fef440c`; código em `504970a`. Versão 0.3.101.
- Limite de 500 registros só para convencionais; especiais e narrativos são permanentes (`special` ou `order` no registro).
- O primeiro pedido da TIMBER entra no histórico, a partir de `timberIntro`; vale para saves que já o concluíram.
- Correção: cancelar um recorrente no instante em que a carga fechava o ciclo registrava "Cancelada"; agora consta como concluído.
- Teste de integração com todos os tipos: `contratos-integracao.mjs`.
- Testes: 60 de 60 aprovados. Detalhes em `RELATORIO-FASE-04.6.md`.
- Aprovação e mesclagem: aprovada e mesclada em 25/12/2026 (PR #70).

### Fase 05.1 — Infraestrutura energética (25/12/2026)
- Branch: `claude/ecstatic-pasteur-ss8r59`; base `33ce693`; código em `ec3c184`. Versão 0.3.102.
- Decisões, interpretações e valores no documento 10. Rede em `power-grid-001.js`; painel e mapa em `power-view-001.js`.
- Energia em kW e kWh, com um balanço por rede fisicamente conectada. Déficit apaga essa rede; poste acima do limite, contando o que transmite, desliga só o que depende dele. Religamento automático. Decisões 21 e 22 em `a17a514`, com o fluxo em `power-flow-001.js`.
- Equipamentos novos: `steelpole`, `substation`, `advgenerator` e `advbattery`, com peças móveis e pivôs prontos, sem animação.
- Saves: campo opcional `power` (redes em apagão) e `on:false` em gerador desligado. A 0.3.101 não abre saves da 0.3.102.
- Testes: 61 de 61 aprovados. Detalhes em `RELATORIO-FASE-05.1.md`.
- Aprovação e mesclagem: aprovada e mesclada em 25/12/2026 (PR #71).

### Fase 05.2 — Desgaste e eficiência das máquinas (25/12/2026)
- Branch: `claude/ecstatic-pasteur-ss8r59`; base `617f902`; código em `8600c04`. Versão 0.3.103.
- Decisões, interpretações e valores no documento 10, seções 5 a 8. Regras em `wear-rules-001.js`, estado em `machine-wear-001.js` e painel em `condition-view-001.js`.
- Integridade própria por máquina, que cai só com trabalho efetivo e reduz o ritmo, aumenta o consumo e, abaixo de 10%, causa falhas temporárias. Zero interrompe a operação.
- A condição é comunicada só pela interface. A representação visual do desgaste foi retirada em `2eb6e41`, por decisão do proprietário (17 e 25 revisadas).
- Reparo provisório pago, a ser trocado pela manutenção da Fase 05.3 (`repairAt`, no núcleo).
- Saves: campos opcionais `wear` em cada máquina e `usedKits` nas guardadas. Os da 0.3.102 abrem em 100%. A volta para a 0.3.102 não é garantida.
- Testes: 62 de 62 aprovados. Detalhes em `RELATORIO-FASE-05.2.md`.
- Aprovação e mesclagem: aprovada e mesclada em 25/12/2026 (PR #72).

### Fase 05.3 — Manutenção industrial (25/12/2026)
- Branch: `claude/ecstatic-pasteur-ss8r59`; base `6bac4b2`; código em `a78cd30` e `2a127f6`. Versão 0.3.104.
- Custos rebalanceados antes da mesclagem: kits por máquina, com a recuperação integral entre 40% e 70% do preço de compra.
- 40 decisões registradas no documento 10, seções 9 a 12. Parâmetros em `maintenance-rules-001.js`.
- O reparo provisório pago da Fase 05.2 foi removido.
- Saves: campo novo `maintenance` (caixa de ferramentas e ajustes) e, nas máquinas, `service` e o histórico em `wear.trend`. Os da 0.3.103 abrem com o mesmo conteúdo. A volta para a 0.3.103 não é garantida.
- Testes: 63 de 63 aprovados. Detalhes em `RELATORIO-FASE-05.3.md`.
- Aprovação e mesclagem: aprovada e mesclada em 25/12/2026 (PR #73).

### Fase 05.4 — Armazenamento industrial (25/12/2026)
- Branch: `claude/friendly-mccarthy-xv5gtp`; base `0fb5efa`; commits no pull request. Versão 0.3.105.
- 48 decisões e 4 complementares registradas no documento 10, seções 13 a 16. Parâmetros em `storage-rules-001.js`.
- Depósito, Armazém Industrial, Armazém Inteligente e Reservatório adaptados; Silo Industrial e Reservatório Industrial novos.
- Saves: campos novos e opcionais nas estruturas e nos alertas. Os da 0.3.104 abrem com o mesmo conteúdo, excedentes incluídos. A volta para a 0.3.104 não é garantida.
- Testes: 64 de 64 aprovados. Detalhes em `RELATORIO-FASE-05.4.md`.
- Aprovação e mesclagem: aprovada e mesclada em 25/12/2026 (PR #74).

### Fase 05.6 — Integração final da infraestrutura industrial (25/12/2026)
- Branch: `claude/friendly-mccarthy-xv5gtp`; base `56138ce`; commits no pull request. Versão 0.3.106.
- Oito decisões registradas no documento 10, seção 18; regras implementadas na seção 19. Nenhum parâmetro alterado.
- Correções: estação que derrubava a rede em ciclo, andamento ao reabrir em crise, situação da ordem de manutenção e aviso de armazém parado.
- Saves: campo opcional novo, `power.wait`, com a contagem para religar a rede. Os da 0.3.105 abrem com o mesmo conteúdo.
- Testes: 65 de 65 aprovados. Detalhes em `RELATORIO-FASE-05.6.md`.
- Correção pontual pedida na aprovação: pico de 55 a 62 ms com 300 estações reduzido para cerca de 9 ms; erro no cálculo de fluxo da rede corrigido.
- Aprovação funcional em 25/12/2026. Mesclada no PR #77.

### Fase 06.1 — Mapeamento e roteiro do tutorial (25/12/2026)
- Branch: `claude/wizardly-newton-q8baid`; base `8dad9ea`; commits no pull request. Sem mudança de código nem de versão.
- Decisões 22 a 33 registradas no documento 06. Roteiro no documento 11: 11 capítulos e 142 microetapas, 29 microtutoriais mapeados e requisitos do futuro motor.
- Decisões P1 a P10 aprovadas pelo proprietário e registradas nos documentos 06 e 11.
- Economia de C01 a C10 conferida por simulação no núcleo, em 200 mapas, a partir de R$ 0. C11 ainda não simulado. Detalhes em `RELATORIO-FASE-06.1.md`.
- Aprovada e mesclada no PR #78.

### Correção das esteiras subterrâneas (25/12/2026)
- Branch: `claude/wizardly-newton-q8baid`; base `4245397`. Versão proposta: 0.3.107.
- A rota que faz curva na boca da subterrânea agora é recusada, com o motivo; a rota automática procura outro caminho. Saves sem mudança de formato.
- Testes: 66 de 66 aprovados. Detalhes em `RELATORIO-CORRECAO-SUBTERRANEAS.md`.
- Aprovada e mesclada no PR #79.

### Fase 06.2 — Base do motor de treinamento (25/12/2026)
- Branch: `claude/wizardly-newton-q8baid`; base `bbc004f`. Versão proposta: 0.3.108.
- Etapas com IDs permanentes, estados, dispositivo ativo e cartão do objetivo no Modo operacional. As 20 etapas do tutorial em jogo não mudaram.
- Save: campo opcional `training`, fora de `core`; `trainingStep` continua gravado. Saves antigos são migrados ao abrir.
- Testes: 67 de 67 aprovados. Detalhes em `RELATORIO-FASE-06.2.md`.
- Aprovada e mesclada no PR #80.

### Fase 06.3 — Contadores e capítulos C01 e C02 (25/12/2026)
- Branch: `claude/wizardly-newton-q8baid`; base `a84da60`. Versão proposta: 0.3.109.
- C01 (câmera e interface) e C02 (coleta, venda e compra da fornalha) no lugar das seis primeiras etapas. As outras 14 não mudaram.
- Mapa gira com o botão direito e Q/E; manter pressionado continua coletando; no controle, Direcional ↑ abre o inventário.
- Save: campo opcional `activity` em `core` (coleta e entrega acumuladas); roteiro do treinamento passa à versão 2, com migração ao abrir.
- Testes: 68 de 68 aprovados. Detalhes em `RELATORIO-FASE-06.3.md`.
- Aprovada e mesclada no PR #83 (`b02d9de`).

### Fase 06.4 — Capítulo C03, posições guiadas e contadores de construção (25/12/2026)
- C03 (13 etapas) substitui as cinco etapas da fornalha. O roteiro passa à versão 3, com 43 etapas; progressos das versões 1 e 2 são convertidos.
- `guide-positions-001.js` calcula, em cada mapa, o lugar da mineradora, das esteiras e da fornalha com rota até a Expedição. A posição escolhida fica no progresso do treinamento, fora de `core`.
- Contadores: estruturas construídas e produtos recolhidos das máquinas, em `activity` (campo opcional).
- O painel da fornalha mostra o estado e o progresso ao vivo.
- Corrigido: no toque, o clique gerado pelo navegador podia acertar um botão do painel recém-aberto.
- Testes: 69 de 69 aprovados. Detalhes em `RELATORIO-FASE-06.4.md`.
- Pendente: teste em aparelhos reais e com iniciantes.
- Aprovada e mesclada no PR #85 (`4ea30ac`).

### Fase 06.5 — Capítulo C04, automação logística (25/12/2026)
- C04 (21 etapas, com o plano B) substitui as oito etapas da mineradora e das esteiras. O roteiro passa à versão 4, com 56 etapas; progressos das versões 1 a 3 são convertidos.
- `training-lines-001.js` segue as esteiras construídas, calcula o trecho que falta e diz por que a linha parou. `training-logistics-001.js` contém as etapas.
- O percurso aparece no chão antes da construção: uma seta por célula, no sentido da carga; trechos errados recebem um anel vermelho.
- Plano B, quando o terreno não deixa a esteira chegar à Expedição: depósito, retirada e venda na FERRUM.INC.
- Sem mudança de preços, receitas, esteiras ou formato do save em `core`.
- Testes: 70 de 70 aprovados. Detalhes em `RELATORIO-FASE-06.5.md`.
- Pendente: teste em aparelhos reais e com iniciantes.
- Aprovada e mesclada no PR #86 (`8ab81b3`).

### Fase 06.6 — Capítulo C05, armazenamento (25/12/2026)
- C05 (9 etapas) entra antes da entrega à TIMBER, que passa a ser o capítulo 6. O roteiro passa à versão 5, com 65 etapas; progressos das versões 1 a 4 são convertidos.
- Fim da exceção do Depósito (documento 06, decisão 26; documento 11, N14): guardar e retirar exige presença em qualquer fase. O parâmetro `training` saiu do núcleo e da interface.
- `training-storage-001.js` contém as etapas. `training-lines-001.js` escolhe o lugar do depósito e reconhece os equivalentes.
- Plano B de C04 (C04-21) e a entrega à TIMBER agora levam o jogador até o depósito.
- Sem mudança de preços, capacidades, receitas, vazões ou formato do save em `core`.
- Testes: 71 de 71 aprovados. Detalhes em `RELATORIO-FASE-06.6.md`.
- Pendente: teste em aparelhos reais e com iniciantes.

### Projeto Éter fora dos menus (26/12/2026)
- Branch: `claude/gifted-lamport-dm5yo7`; base `ab7edc7`. Versão: 0.3.122 → 0.3.123.
- Pedido do proprietário: retirar dos menus tudo sobre o Projeto Éter. Fica só o Diário do programador, coletado no cofre e lido no Inventário.
- Módulo narrativo e campo `eterStory` do save conservados, sem interface. Formato do save sem alteração.
- Testes: 82 de 82 aprovados. Detalhes em `RELATORIO-ETER-FORA-DOS-MENUS.md`.
- Aprovação e mesclagem: aprovada e mesclada em 26/12/2026 (PR #92).

### Estrada até a NEXUS (26/12/2026)
- PR #44 (`lab/0.3.79-acesso-nexus`), atualizada sobre a `main`. Versão: 0.3.123 → 0.3.124.
- Quando a estação de lançamento impedia o ponto viário da sede 7, a NEXUS ficava sem ligação com a estrada. Um ramal, calculado ao abrir o mapa, liga a fachada à malha pública.
- Formato do save sem alteração. Saves da 0.3.123 recebem o ramal ao abrir.
- Testes: 82 de 82 aprovados; três mapas conferidos no Chromium. Não testado em aparelho físico.
- Mesclagem pedida pelo proprietário em 26/12/2026.

### Diário sem a "Última página" e documentos alinhados (26/12/2026)
- Branch: `claude/gifted-lamport-dm5yo7`; base `ec61b8e`, atualizada sobre `58888f1`. Versão: 0.3.124 → 0.3.125.
- O diário do programador passa a ter três anotações (Dia 12, 140 e 203). A "Última página" contradizia o cânone (documento 04).
- Documentos 04, 05 e 08 alinhados à decisão de tirar o Projeto Éter dos menus.
- Saves sem alteração: gravam só se o diário foi coletado, não o texto.
- Testes: 82 de 82 aprovados. Detalhes em `RELATORIO-DIARIO-TRES-PAGINAS.md`.
- Aprovação e mesclagem: aprovada em 28/12/2026 (PR #94).

## Pendências
- Encomendas da história: pagamentos, intervalo e chance (`storyRules`) são valores iniciais, a calibrar em partida longa.
- Projeto Éter: escrever as encomendas que intrigam e escolher as dicas visuais do mapa (documento 05, decisões 7 e 13). O acesso à cutscene final está adiado até ela existir.
- Projeto Éter: o diário do programador espera um novo texto de encerramento (documento 04, seção 3.1).
- Subterrâneas: linhas já construídas com curva na boca, em saves anteriores à 0.3.107, continuam paradas até o jogador refazer o trecho.
- Tutorial: faltam os contadores de energia e serviço (documento 11, N03), necessários aos próximos capítulos.
- Tutorial: capítulo pulado ainda não pode ser revisto; depende da Central de Treinamento (N15).
- Controle: Localizar e a ajuda do objetivo não têm botão no mapa.
- Tutorial: validar a viabilidade econômica do capítulo C11, ainda não simulada, antes de implementá-lo (documento 11, seção 4.6).
- Ao reabrir um save, a contagem de religamento após sobrecarga de poste recomeça. A de falta de energia é preservada.
- Armazenamento: volumes, capacidades, vazões, receitas e projetos provisórios, a calibrar em partida longa. Os preços dos armazéns foram aprovados.
- Logística: evolução das esteiras e rebalanceamento da vazão dos armazéns adiados para uma etapa futura (documento 10, seção 17).
- Manutenção: kits, preços, tempos, alcances e projetos provisórios, a calibrar. `capacity` e `perItem`, em `maintenance-rules-001.js`, também validam o save: reduzi-los pode fazer saves existentes serem recusados.
- Manutenção: a emergência depende de minério de ferro, cobre e madeira. Só a madeira se regenera; com as jazidas de minério esgotadas, resta comprar kits, com o dinheiro da venda de madeira ou sucata.
- Desgaste: valores provisórios, a calibrar em partida longa. `failTicks`, em `wear-rules-001.js`, também valida o save: reduzi-lo pode fazer saves existentes serem recusados.
- Energia: valores provisórios, a calibrar. `storage` e `burnTicks`, em `power-rules-001.js`, também validam o save: reduzi-los faz saves existentes serem recusados.
- Entre dois ciclos de um recorrente, o que chega por esteira é vendido, nas seis empresas.
- Efeito de vários contratos recorrentes acumulados na renda: não medido.
- Urgentes e recorrentes: chances, prazos, duração dos ciclos e reputação mínima são valores iniciais, a calibrar.
- O documento 03 foi alinhado na Fase 04.3: atraso de urgentes custa reputação, sem multa.
- O primeiro pedido da TIMBER, no tutorial, segue por esteira na Expedição e pago na conclusão.
- Definir a lista definitiva de equipamentos exclusivamente comerciais (documento 02, § 11).
- Projetos técnicos: custos, preços, durações e reputações são valores iniciais, a calibrar.
- Preço, energia, capacidade e lista de componentes do laboratório são valores iniciais, a calibrar.
- Preço, energia, tempo e lista da fabricadora são valores iniciais, a calibrar.
- O documento 02 prevê a fabricadora para máquinas avançadas. Alto-forno, aciaria, versões elétricas, fluidos e exclusivos ficaram para os projetos técnicos.
- A venda de máquinas produzidas pelo jogador é proposta do documento 02, ainda não decidida.
- A classificação de esteiras, depósitos, postes e tubulações como estruturas simples é uma proposta, a confirmar pelo proprietário.
- A mineradora (R$ 270) exige cerca de 4 vendas de 20 minérios no início; ritmo a calibrar no balanceamento.
- A conversão elétrica com motor e fio ainda dá acesso a versões elétricas exclusivas sem reputação.
- O Posto Aurora só vende gasolina. O diesel é fluido sem preço cadastrado; vendê-lo exige definir preço e entrega. O posto não compra nem tem reputação.
- Areia, água, petróleo e outros recursos fora dos catálogos atuais seguem sem venda manual.
- Grandes equipamentos também entram direto no inventário. O documento 01 prevê transporte físico, ainda não definido.
- Em saves sem espaço para a sede de uma empresa, os equipamentos dela continuam sendo feitos com materiais.
- Descontos, bônus, prazos e requisitos da reputação são valores iniciais, a calibrar no balanceamento.
- O Posto Aurora não tem reputação nem desconto.
- Preço, quantidade e número de pontos de sucata são valores iniciais, a calibrar.
- O ritmo da regeneração é um valor inicial, a calibrar. Ele também torna permanente, em ritmo menor, a extração automática de madeira.
- Se estruturas cobrirem toda a jazida inicial, é preciso remover uma para a madeira voltar.
- Saves sem a sede da TIMBER não têm onde vender madeira presencialmente.
- `reputationShare` (25%) é um valor inicial, a calibrar no balanceamento.
- Acesso remoto ao comércio (documento 01) não implementado.
- `floor`, `ceiling` e `retailMax`, em `economy-001.js`, também validam o save: estreitá-los faz saves existentes serem recusados.
- Prazos, quantidades e reputação das encomendas comuns continuam no núcleo; estavam fora do escopo da Fase 01.3.
- A recompensa do primeiro pedido de tutorial da TIMBER não é gravada no save (vem de uma constante); mudar essa constante muda o valor de um pedido já aceito.
- Saves muito antigos (0.3.6, `trainingPlanks`) não guardam preço e recebem a fórmula vigente ao carregar.
- Repositório público: documentos de planejamento anteriores e o código já contêm segredos narrativos. Cabe ao proprietário decidir se isso é aceitável.
