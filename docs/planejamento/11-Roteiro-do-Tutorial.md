# FABRIK 3D — 11 · Roteiro do tutorial

**Versão:** 1.2 | **Estado:** implementado por inteiro na 0.3.122 e mesclado (PR #88); roteiro aprovado (PR #78), com as decisões P1 a P10; base do motor (N01, N02 e N04 a N08) na 0.3.108; C01, C02, N20, N21 e parte de N03 (coleta, produção, venda e entrega) na 0.3.109 (PR #83); C03, N09, parte de N10 (marca, setas e textos das portas) e contagem de construção (N03) na 0.3.110 (PR #85); C04 e o percurso desenhado (N10) na 0.3.111 (PR #86); C05 e N14 na 0.3.112, aguardando aprovação | **Data:** 25/12/2026
**Base:** LAB 0.3.106 (`8dad9ea`) | **Complementa:** `06-Tutorial.md` (33 decisões e P1 a P10)

Roteiro executável do treinamento da Fase 06. Os 11 capítulos, a ajuda por inatividade, os 29 microtutoriais, a Central e a abertura estão implementados. Preços, receitas e nomes de botões foram conferidos no código da versão indicada; o motor deve ler os valores vigentes, nunca copiar os daqui.

> **Desde a 0.3.142:** são 28 etapas obrigatórias. Entraram C04-22 (depósito na saída da fornalha), C04-23 (retirar o ferro) e C04-24 (guardar 20 e vender o resto), entre C04-13 e C04-17. C04-14 só vale sem o depósito. Ver `RELATORIO-MAO-X-LINHA.md`.
>
> **Na 0.3.131:** só 25 etapas eram obrigatórias, de C01-01 a C04-17. Os demais capítulos são aulas opcionais, e os microtutoriais ficam só na Ajuda. Os IDs continuam. Ver `RELATORIO-TUTORIAL-25-ETAPAS.md`.
>
> **Desde a 0.3.128:** o capítulo 6 (Contratos) é saltado enquanto os contratos não forem liberados e pode ser feito depois, em Ajuda. Na 0.3.130, o capítulo 7 e as etapas de kits do capítulo 8 só existem no modo de manutenção avançada.

## 1. Visão geral

11 capítulos e **145 microetapas**: 141 no roteiro principal e 4 que só aparecem no plano B (seção 5.3). 7 são opcionais e 8 são diagnósticos controlados. A contagem não é limite.

| Capítulo | Microetapas | Depende de |
|---|---:|---|
| C01 — Primeiros passos | 9 | — |
| C02 — Extração e primeiro dinheiro | 12 | C01 |
| C03 — Construção | 13 | C02 |
| C04 — Automação logística | 24 (3 plano B) | C03 |
| C05 — Armazenamento | 9 | C04 |
| C06 — Contratos | 12 (1 plano B) | C05 |
| C07 — Manutenção | 10 | C06 |
| C08 — Fabricação | 14 | C07 |
| C09 — Energia | 23 | C08 |
| C10 — Progressão e pesquisa | 12 (7 opcional) | C09 |
| C11 — Operação independente | 7 | C10 |
| **Total** | **145** | |

### O que mudou em relação à ordem proposta
| Mudança | Motivo |
|---|---|
| Manutenção vem antes de Energia | O kit de emergência usa só minério e madeira; já o gerador custa R$ 2.100 |
| Fabricação vem antes de Energia | Com engrenagens, a linha passa de cerca de R$ 180 para até R$ 320 por minuto. Nas simulações, o capítulo de Energia leva cerca de 5 min com elas e até 17 min sem elas |
| Fabricação separada de Progressão e pesquisa | A energia depende da renda da fabricação, e a pesquisa depende de energia |
| Prática de pesquisa fica no microtutorial MT-12 | O laboratório custa R$ 9.000 e exige 225 kW; na base, prenderia o iniciante em espera |

### Dependências
C01 (controles) → C02 (dinheiro para a fornalha) → C03 (ferro) → C04 (renda automática) → C05 (depósito na faixa da TIMBER) → C06 (usa esse depósito) → C07 (só materiais coletados) → C08 (renda maior) → C09 (gerador) → C10 (região e contrato regular) → C11 (autonomia).

Entre dois capítulos o jogador explora livremente e retoma quando quiser. Ao retomar, o motor confere o mundo real: o que já foi feito é reconhecido e o que foi desfeito é pedido de novo.

## 2. Regras de todas as microetapas

1. **Uma ação por vez.** Quando o código do dispositivo reúne vários gestos, o motor os mostra um a um, no mesmo alvo.
2. **Câmera.** Enquadra o alvo com suavidade só na entrada da etapa, para assim que o jogador mexe na visão e não volta sozinha. Botão Localizar repete o enquadramento.
3. **Transição.** Confirmação breve (✓ e som), depois a próxima instrução. Nenhuma etapa avança por tempo ou clique genérico. As etapas de leitura pedem um toque no campo certo ou o painel aberto.
4. **Reconciliação.** Condição já satisfeita não é exigida de novo. Quantidades produzidas e vendidas contam a partir da entrada na etapa, ou do capítulo quando indicado.
5. **Ajuda por inatividade (P8).** 8 s repete a indicação; 20 s mostra a ajuda contextual; 45 s oferece “Mostrar onde” e “Entender”. O tempo não corre com painel de leitura aberto nem durante esperas de produção.
6. **Ações permitidas.** Tudo continua livre, salvo o que destrói a estrutura guiada em uso, que pede confirmação no próprio tutorial.
7. **Recuperação.** Nenhuma etapa entrega dinheiro ou item. Remover uma estrutura devolve o equipamento, e a coleta manual sempre rende.
8. **Tela.** Cartão compacto com capítulo, competência, instrução e contador, sem cobrir controles nem o alvo.
9. **Pular (P5).** O jogador pode pular o capítulo atual. Pular não entrega dinheiro nem item; o capítulo fica disponível para revisão na Central, e o seguinte pede só o que faltar no mundo real.

### 2.1 Gestos por dispositivo
| Código | Gesto | Toque | Mouse e teclado | Controle |
|---|---|---|---|---|
| G01 | Mover a visão | Arraste com um dedo | Arraste com o botão esquerdo | Analógico esquerdo |
| G02 | Aproximar e afastar | Dois dedos, abrindo e fechando | Roda do mouse | RT aproxima, LT afasta |
| G03 | Girar a visão | Gire com dois dedos | Botão direito e arraste, ou teclas Q/E (P1, a criar) | Analógico direito |
| G04 | Tocar no alvo; na coleta, manter pressionado (P2, a criar) | Toque; segure para coletar | Clique; segure para coletar | Leve o alvo ao centro e pressione A; segure para coletar |
| G05 | Escolher ferramenta, menu ou botão | Toque no botão | Clique no botão | Direcional e A; Y abre Construir, ← Coletar, ↓ Selecionar |
| G06 | Fechar painel | Toque em × | Clique em × | B |
| G07 | Entrar no Modo operacional | Engrenagem → Modo operacional | Engrenagem → Modo operacional | Select |
| G08 | Andar e olhar | Direcional virtual; arraste para olhar | WASD ou setas; Shift corre; arraste para olhar | Analógicos; L3 corre |
| G09 | Voltar ao mapa | Botão de saída | Esc | Select ou B |
| G10 | Interagir de perto | Botão Interagir/Inspecionar | E | A |
| G11 | Quantidade e confirmar | Escolha a quantidade e toque no botão | Escolha a quantidade e clique | Direcional e A |
| G12 | Girar a prévia | Botão Girar | Botão Girar | LB |
| G13 | Confirmar construção | Botão ✓ | Botão ✓ | RT ou A na prévia |
| G14 | Abrir a máquina | Toque duplo | Clique duplo | A no centro e depois Configurar |
| G15 | Traçar esteira | Toque nos pontos ou segure e arraste; ✓ | Clique nos pontos ou arraste; ✓ | A em cada ponto; RT confirma |
| G16 | Guardar ou retirar do depósito | Transferência manual, quantidade e botão | Igual, com o mouse | Direcional e A |
| G17 | Fabricar à mão | Toque no cartão: um lote por toque | Clique no cartão | Direcional e A |
| G18 | Mover estrutura | Toque, Mover, novo lugar, ✓ | Clique, Mover, novo lugar, ✓ | A, Mover, A no lugar, RT |

O dispositivo ativo é o último usado; ao trocar, o texto e o ícone mudam na mesma etapa.

### 2.2 Erros, ajuda e recuperação comuns
| Código | Situação | Ajuda | Recuperação |
|---|---|---|---|
| E01 | Jazida coberta, esgotada ou alvo errado | Seta para uma célula livre da jazida | Outra célula ou outra jazida da região; remover a estrutura que cobre |
| E02 | Saldo insuficiente | Mostrar quanto falta e o que vender | Coletar à mão e vender na FERRUM; o preço tem piso e volta a subir |
| E03 | Longe da empresa | Seta no chão até o lote (4 células) | Localizar reposiciona o jogador |
| E04 | Posição inválida | Motivo dado pelo jogo e fantasma na posição certa | Cancelar a prévia; se a posição se perdeu, recalcular |
| E05 | Orientação errada | Seta de saída atual e seta esperada | Girar, sem custo |
| E06 | Sem combustível | Contorno em Combustível | Coletar carvão; madeira também serve |
| E07 | Sem matéria-prima | Contorno na entrada vazia | Coletar ou religar a linha |
| E08 | Saída bloqueada | Produto pronto e destino ausente ou cheio | Recolher o produto ou ligar a saída |
| E09 | Esteira invertida, incompleta ou solta | Primeiro trecho errado, com o sentido esperado | Inverter ou remover; as esteiras voltam ao inventário |
| E10 | Material insuficiente | Item e quantidade que faltam, com a origem | Voltar só à coleta ou fabricação do que falta |
| E11 | Item gasto ou vendido antes da hora | Quantidade a reservar | Produzir de novo; a linha e a coleta manual continuam |
| E12 | Sem conexão | Alcance do poste mais próximo | Colocar poste ao alcance |
| E13 | Sem energia | Rede apagada e gerador | Ligar ou abastecer; a rede religa em 2 s |
| E14 | Longe do depósito ou da máquina | Marca no chão (3 células; manutenção, 2,5) | Localizar reposiciona |
| E15 | Depósito cheio, filtrado ou com saída desligada | Campo que impede | Retirar itens, liberar o filtro ou ligar a saída |
| E16 | Estrutura guiada removida ou movida | Avisar qual estrutura falta | Reconstruir com o equipamento devolvido, ou aceitar equivalente |
| E17 | Pedido não aceito, indisponível ou sem oferta | Mostrar o estado do pedido | Aceitar, esperar a próxima oferta ou seguir a seção 5.4 |
| E18 | Receita errada | Contorno na receita correta | Trocar a receita |
| E19 | Alvo errado, painel aberto ou sem ação | Repetir o ícone do gesto após inatividade | Fechar o painel e destacar o alvo |
| E20 | Jogador preso ou caminho bloqueado | Mostrar Localizar | Voltar ao mapa e entrar de novo no ponto guiado |
| E21 | Sem rota ou posição guiada | Explicar que o terreno impede | Usar o plano B da seção 5.3 |
| E22 | Sobrecarga | Consumo e limite da rede | Desligar um consumidor ou reforçar a rede |

## 3. Cutscene introdutória (decisões 21 e 32)

- Dentro do motor 3D, sobre o mapa real da partida nova. Dura de 25 a 35 s, em quatro planos (P7): vale ao amanhecer; estrada e empresas; jazidas e Expedição parada; câmera desce até o ponto inicial de C01.
- Texto curto, sem narração obrigatória. Não menciona Éter, catástrofe, senhas, pistas ou o papel do programador.
- **Ignorar** visível desde o primeiro segundo, em todos os dispositivos. Vista uma vez, não se repete; pode ser revista na Central de treinamento.
- Quem ignora o tutorial ainda vê a cutscene, que pode ser ignorada em separado. Saves existentes não a exibem ao carregar.

**Na implementação (0.3.121):** 30 s, em tempo real mesmo num aparelho lento. Uma vez por aparelho. A simulação espera enquanto ela passa. Quem pede menos animação no sistema vê os quatro planos parados. A placa já existente no centro do mapa aparece na cena.

## 4. Economia do roteiro

### 4.1 Começo em R$ 0
Primeira venda, com os preços iniciais: 25 minérios de ferro × R$ 3 = R$ 75; 12 carvões × R$ 3 = R$ 36. Total **R$ 111**, suficiente para a fornalha de **R$ 90**. Sobram R$ 21, 10 minérios e 8 carvões, o necessário para o primeiro ferro.

### 4.2 Compras e fabricação
| Capítulo | Compra ou fabricação | Custo |
|---|---|---|
| C02 | Fornalha (FERRUM) | R$ 90 |
| C04 | Mineradora (FERRUM) | R$ 270 |
| C04 | Esteiras feitas à mão | 1 madeira + 1 ferro por célula |
| C05 | Depósito feito à mão | 4 madeiras |
| C06 | 10 tábuas e 2 esteiras | 7 madeiras + 2 ferros |
| C07 | 10 kits mecânicos | 12 minérios de ferro + 4 madeiras |
| C08 | Montadora (VÉRTICE) | R$ 570 |
| C09 | Gerador (INFIN) | R$ 2.100 |
| C09 | Mineradora e fornalha (FERRUM) | R$ 360 |
| C09 | Braço mecânico (VÉRTICE) | R$ 180 |
| C09 | Depósito, postes e esteiras | 4 madeiras; por poste, 2 ferros + 2 fios |
| C10 | Região Florestal (opcional) | R$ 2.000 |
| | **Total em dinheiro** | **R$ 3.570 + R$ 2.000 opcionais** |

Preços iniciais: compras repetidas encarecem e vendas repetidas barateiam o produto por algum tempo. O motor usa sempre o preço do momento.

### 4.3 Fluxo de vendas
| Origem | Destino | Quando |
|---|---|---|
| Minério e carvão coletados | FERRUM | C02 e C04 |
| Ferro fundido à mão | FERRUM | C04, dois lotes de 16 |
| Ferro da linha | Expedição, automática | De C04 em diante, cerca de R$ 180/min |
| 10 tábuas | Pedido da TIMBER, pela Expedição | C06: R$ 60 e reputação +3 |
| Engrenagens da linha | Expedição, automática | De C08 em diante, até R$ 328/min |
| Tábuas ou caixas | TIMBER, contrato regular | C10, entrega parcial |

### 4.4 Verificação por simulação
Um jogador automático percorreu C01 a C10 no núcleo real do jogo, em 200 mapas gerados, sem receber dinheiro nem itens. Ele não mede interface, leitura nem dificuldade.

| Resultado | Mapas |
|---|---:|
| Roteiro principal completo | 186 |
| Sem rota automática guiada; completou pelo plano B | 13 |
| Sem lugar para a mineradora de carvão junto ao gerador; completou abastecendo à mão | 1 |
| **Com caminho até o fim** | **200** |

| Medida no roteiro principal | Mínimo | Mediana aprox. | Máximo |
|---|---:|---:|---:|
| Toques de coleta | 611 | 655 | 730 |
| Células da rota fornalha → Expedição | 2 | 23 | 54 |
| Postes em C09 | 1 | 3 | 6 |
| Saldo ao fim de C02 | R$ 111 | R$ 111 | R$ 111 |
| Saldo ao fim de C03 | R$ 21 | R$ 21 | R$ 21 |
| Saldo ao fim de C04 | R$ 159 | R$ 190 | R$ 207 |
| Saldo ao fim de C06 | R$ 741 | R$ 955 | R$ 983 |
| Saldo ao fim de C08 | R$ 433 | R$ 2.045 | R$ 2.103 |
| Saldo ao fim de C09 | R$ 204 | R$ 655 | R$ 854 |
| Saldo ao fim de C10 | R$ 129 | R$ 225 | R$ 394 |

- O tempo simulado foi de 31 a 42 minutos, incluídos cerca de 13 minutos de medições que também renderam dinheiro. **Não é previsão para uma pessoa.**
- Em 165 dos 186 mapas a montadora coube dentro da linha. Nos outros 21, o capítulo de Energia espera mais, até cerca de 17 min.
- O plano B levou cerca de 43 min simulados e terminou com pelo menos R$ 330.
- As etapas de interface não foram simuladas.
- C11 foi simulado depois, antes da implementação (seção 4.6).

### 4.5 Por que não há bloqueio permanente
- As jazidas da região Inicial têm 13.500 unidades cada e aceitam coleta manual sem ferramenta nem custo.
- Com o mercado saturado por 2.000 minérios, o preço caiu a R$ 1; mais 100 unidades ainda pagaram R$ 100, e o preço voltou a R$ 3 em menos de 1 min.
- O pedido da TIMBER, o kit de emergência e o depósito usam só materiais coletáveis ou ferro fundido à mão.
- A renda da linha pode ser refeita do zero com R$ 90, o mesmo caminho de C02.
- Limite conhecido: esgotar as jazidas em partida muito longa continua pendente na economia (decisão pós-auditoria), fora do horizonte do tutorial.

### 4.6 Validação econômica de C11
Feita em 25/12/2026, antes da implementação, com o mesmo jogador automático em 200 mapas, com e sem a região Florestal, e em 60 deles também com o gerador abastecido à mão. Nada foi concedido.

| Medida | Com a região | Sem a região |
|---|---:|---:|
| Saldo no começo de C11 (mín. / mediana / máx.) | R$ 129 / 250 / 381 | R$ 254 / 664 / 760 |
| Espera por dinheiro | até 1,3 min | até 1,3 min |
| Duração de C11, em tempo simulado | 6,6 a 9,7 min | 6,6 a 9,7 min |

- **Caminho verificado:** mineradora e fornalha novas, cobre refinado até um depósito, 3 minutos seguidos, um braço a mais na rede, venda na FERRUM e uma parada resolvida.
- **Plano B:** saldo inicial mínimo de R$ 189 com a região e R$ 330 sem ela. **Gerador à mão:** mínimo de R$ 272.
- **Menor saldo no fim de C11:** R$ 1.119. A segunda linha se paga dentro do capítulo.
- **Não depende** de região comprada nem de reputação: tudo ocorre na região Inicial.
- Quatro partidas falharam por limitação do jogador automático (três deixaram o gerador sem carvão; uma só tentou um lugar para o braço), não por falta de dinheiro.

Conclusão: C11 é viável com os preços atuais. Nenhum valor econômico foi alterado.

## 5. Posições guiadas

### 5.1 Como calcular
As posições não podem ser fixas: cada partida tem mapa próprio. O motor calcula e valida o conjunto inteiro antes de C03-03:

1. **M e F:** mineradora 2×2 sobre a jazida de ferro inicial; fornalha a 3 células de esteira, em linha reta com a saída.
2. **Rota:** de F à Expedição inicial, com `planBeltRoute` e prévia aceita. Descartar rotas com curva colada à boca de uma esteira subterrânea (risco R1).
3. **S:** depósito na faixa da TIMBER, por `introTimberLane`.
4. **A e A2:** ponto livre para a montadora e célula da rota com esteira igual antes e depois.
5. **C09:** lado livre de F para braço e depósito; jazida de carvão com 1 a 3 células até o gerador; caminho de postes até o braço.

Entre os conjuntos válidos, usar o de rota mais curta. Gravar as posições no progresso; se o jogador ocupar alguma, recalcular só o que falta.

### 5.2 Posição equivalente
Se o jogador construir em outro lugar uma ligação que funciona, a etapa vale: a validação é o resultado (material chegando, venda registrada). A posição guiada orienta, não obriga.

### 5.3 Plano B: mapa sem rota até a Expedição
Aconteceu em 13 de 200 mapas. C04-19 a C04-21 substituem C04-14 a C04-17: a linha termina num depósito, e o jogador retira e vende o ferro na FERRUM. A venda automática é ensinada em C06-12, pela faixa curta da TIMBER, que existe em todos os mapas testados. Em C08 a montadora fica solta, abastecida pelo depósito, e C08-12 não se aplica. Nenhuma competência é perdida.

### 5.4 Região Florestal já comprada antes de C06
O primeiro pedido da TIMBER deixa de existir. O motor usa uma encomenda regular da TIMBER, com quantidade e pagamento reais, e as mesmas validações de aceite, entrega e pagamento. C10-06 a C10-08 passam a ser reconhecidas.

## 6. Capítulos

Cada etapa aparece em duas tabelas: apresentação e execução. Os códigos G estão em 2.1 e os códigos E, em 2.2. IDs são permanentes: etapa nova recebe número novo e etapa retirada não tem o número reaproveitado. A ordem de exibição fica separada do ID.

### C01 — Primeiros passos

**Objetivo:** Orientar-se no mapa, nos menus e no Modo operacional. **Depende de:** Nenhuma.

| ID | Instrução | Competência | Pré-condições | Dispositivo | Alvo visual | Posição guiada |
|---|---|---|---|---|---|---|
| C01-01 | Arraste para mover a visão | Câmera | Partida nova ou lição revisada | G01 | Chão ao redor da Expedição | Livre |
| C01-02 | Aproxime e afaste | Câmera | C01-01 | G02 | Expedição | Livre |
| C01-03 | Gire a visão | Câmera | C01-02 | G03 | Expedição | Livre |
| C01-04 | Toque na Expedição | Seleção | C01-02 | G04 com Interagir | Contorno da Expedição | Expedição inicial |
| C01-05 | Abra o inventário | Interface | C01-04 | G05 | Inventário, na lateral | Livre |
| C01-06 | Feche o painel | Interface | C01-05 | G06 | Botão × do painel | Livre |
| C01-07 | Entre no Modo operacional | Modos | C01-06 | G07 | Engrenagem → Modo operacional | Livre |
| C01-08 | Ande até a marca | Movimento | C01-07 | G08 | Marca no chão, a cerca de 8 células | Célula livre e transitável mais próxima |
| C01-09 | Volte ao mapa | Modos | C01-08 | G09 | Botão de saída do modo | Livre |

| ID | Ação esperada | Validação funcional | Erros | Ajuda contextual | Recuperação |
|---|---|---|---|---|---|
| C01-01 | Deslocar a visão | Deslocamento do alvo da câmera acima do mínimo, feito por gesto do jogador | E19 | Mostrar o ícone de arrastar sobre o chão | Botão Fábrica devolve a câmera ao ponto inicial |
| C01-02 | Aproximar e depois afastar | Distância da câmera variou nos dois sentidos | E19 | Mostrar o ícone do gesto do dispositivo ativo | Mesma lição; nenhum recurso envolvido |
| C01-03 | Girar a câmera | Ângulo horizontal mudou além do mínimo | E19 | Mostrar o ícone de girar | Repetir; botão Fábrica devolve a câmera ao ponto inicial |
| C01-04 | Selecionar a estrutura | Seleção igual ao índice da Expedição da região Inicial | E19 | Contorno pulsa uma vez; seta se estiver fora da tela | Localizar enquadra o alvo de novo |
| C01-05 | Abrir o painel | Painel do inventário aberto | E19 | Contorno no botão | Repetir; nada é gasto |
| C01-06 | Fechar o painel | Nenhum painel aberto | E19 | Contorno no × | Se já estiver fechado, a etapa é reconhecida |
| C01-07 | Alternar para a primeira pessoa | Modo operacional ativo | E19 | Contorno na engrenagem e depois na opção | Repetir pelo menu |
| C01-08 | Caminhar | Posição do jogador a até 2 células da marca | E19 E20 | Seta no chão apontando a marca | Se preso, voltar ao mapa e entrar de novo; a marca é recalculada |
| C01-09 | Voltar à visão de construção | Modo operacional inativo | E19 | Contorno no botão | Repetir; a posição não importa |

### C02 — Extração e primeiro dinheiro

**Objetivo:** Sair de R$ 0 com recursos coletados à mão e vendidos na FERRUM. **Depende de:** C01.

| ID | Instrução | Competência | Pré-condições | Dispositivo | Alvo visual | Posição guiada |
|---|---|---|---|---|---|---|
| C02-01 | Escolha Coletar | Extração | C01 concluído | G05 | Coletar, na barra inferior | Livre |
| C02-02 | Colete 35 minérios de ferro | Extração | C02-01 | G04 (segure; 1 unidade por vez) | Jazida de ferro da região Inicial | Células livres da jazida |
| C02-03 | Colete 20 carvões | Extração | C02-02 | G04 | Jazida de carvão | Células livres da jazida |
| C02-04 | Colete 10 madeiras | Extração | C02-03 | G04 | Pinheiros da jazida de madeira | Células livres da jazida |
| C02-05 | Confira o que coletou | Inventário | C02-04 | G05 | Inventário → linha Min. ferro | Livre |
| C02-06 | Vá até a FERRUM | Comércio | C02-05 | G07 G08 | Fachada da FERRUM no mapa; a pé, marca no chão | Tocar na empresa no mapa ou chegar perto dela |
| C02-07 | Abra o balcão | Comércio | C02-06 | G10 | Fachada da FERRUM | Mesmo lugar |
| C02-08 | Venda 25 minérios de ferro | Comércio | C02-07; aba Vender | G11 | Cartão Min. ferro | Livre |
| C02-09 | Venda 12 carvões | Comércio | C02-08 | G11 | Cartão Carvão | Livre |
| C02-10 | Confira o saldo | Comércio | C02-09 | Leitura | Saldo no balcão e no topo | Livre |
| C02-11 | Compre a fornalha | Comércio | C02-10; aba Comprar | G11 | Cartão Fornalha · R$ 90 | Livre |
| C02-12 | Volte ao mapa | Modos | C02-11 | G09 | Botão de saída do modo | Livre |

| ID | Ação esperada | Validação funcional | Erros | Ajuda contextual | Recuperação |
|---|---|---|---|---|---|
| C02-01 | Ativar a ferramenta | Ferramenta ativa = Coletar | E19 | Contorno no botão | Repetir |
| C02-02 | Tocar na jazida | Inventário com 35 ou, em saves, ferro coletado e já usado | E01 E19 | Contador 0/35; seta para a jazida | Outra célula livre da mesma jazida; 13.500 unidades disponíveis |
| C02-03 | Tocar na jazida | Inventário com 20 carvões | E01 E19 | Contador 0/20; Localizar leva à jazida | Outra célula livre |
| C02-04 | Tocar nos pinheiros | Inventário com 10 madeiras | E01 E19 | Distinguir pinheiro coletável de árvore de enfeite | A madeira volta a crescer; usar outro pinheiro |
| C02-05 | Ler as quantidades | Inventário aberto com o item visível | E19 | Contorno na linha | Repetir |
| C02-06 | Tocar na empresa ou aproximar-se | Painel da FERRUM aberto no mapa ou jogador perto dela (LAB 0.3.126) | E03 E20 | Seta no chão; Localizar entra no modo diante da empresa | Localizar reposiciona o jogador; não exige a região comprada |
| C02-07 | Interagir com a empresa | Painel da FERRUM aberto | E03 E19 | Contorno no botão Inspecionar | Aproximar-se de novo |
| C02-08 | Vender | Saldo aumentou por venda manual de minério; faltam R$ 0 ou mais para a próxima meta | E02 E10 | Mostrar preço × quantidade = total antes de confirmar | Vendeu menos: vender o resto. Vendeu tudo: voltar a coletar |
| C02-09 | Vender | Saldo suficiente para a fornalha (R$ 90) | E10 | Manter 8 carvões; avisar antes de zerar | Faltou saldo: coletar 10 minérios e vender |
| C02-10 | Observar o valor recebido | Saldo ≥ preço atual da fornalha | E02 | Contorno no saldo e no preço da fornalha | Coletar e vender 10 minérios por vez; o piso de preço garante receita |
| C02-11 | Comprar 1 | Uma fornalha no inventário de equipamentos ou já construída | E02 | Contorno em Comprar | Saldo insuficiente: voltar a C02-08 com o valor que falta |
| C02-12 | Sair do Modo operacional | Modo operacional inativo | E19 | Contorno no botão | Repetir |

### C03 — Construção

**Objetivo:** Instalar a fornalha, reconhecer entrada e saída e fundir o primeiro ferro. **Depende de:** C02 (fornalha comprada, 10 minérios e 8 carvões).

| ID | Instrução | Competência | Pré-condições | Dispositivo | Alvo visual | Posição guiada |
|---|---|---|---|---|---|---|
| C03-01 | Abra Construir | Construção | C02-12 | G05 | Construir, na barra inferior | Livre |
| C03-02 | Escolha a fornalha | Construção | C03-01 | G05 | Construir → Produção → Fornalha | Livre |
| C03-03 | Toque na posição marcada | Posicionamento | C03-02 | G04 | Fornalha fantasma | F: saída da linha da mineradora (seção 5) |
| C03-04 | Veja entrada e saída | Portas | C03-03 | Leitura | Setas 1 (entrada) e 2 (saída) | Livre |
| C03-05 | Gire até a seta combinar | Orientação | C03-04 | G12 | Seta de saída do fantasma | Direção guiada |
| C03-06 | Confirme a construção | Construção | C03-05 | G13 | Botão ✓ | Livre |
| C03-07 | Abra a fornalha | Inspeção | C03-06 | G14 | Fornalha | F |
| C03-08 | Coloque 6 minérios | Produção | C03-07; 6 minérios | G11 | Entrada Min. ferro do painel | F |
| C03-09<br>*diagnóstico* | Leia o estado da máquina | Diagnóstico | C03-08; ainda sem carvão | Leitura | Estado: Sem combustível | F |
| C03-10 | Coloque 2 carvões | Abastecimento | C03-09; 2 carvões | G11 | Entrada Combustível | F |
| C03-11 | Aguarde o primeiro ferro | Produção | C03-10 | Espera observada | Barra de progresso e Operando | F |
| C03-12 | Feche e escolha Coletar | Interface | C03-11 | G06 G05 | Coletar, na barra | Livre |
| C03-13 | Recolha 6 ferros | Coleta de produção | C03-12 | G04 | Fornalha com produto pronto | F |

| ID | Ação esperada | Validação funcional | Erros | Ajuda contextual | Recuperação |
|---|---|---|---|---|---|
| C03-01 | Abrir o catálogo | Catálogo aberto em Estruturas | E19 | Contorno no botão | Repetir |
| C03-02 | Selecionar | Estrutura selecionada = fornalha | E19 | Contorno na categoria e depois no cartão | Reabrir o catálogo |
| C03-03 | Abrir a prévia no lugar guiado | Prévia nas células guiadas | E04 | Fantasma e contorno do terreno | Cancelar a prévia e tocar de novo; se a posição foi ocupada, recalcular |
| C03-04 | Tocar na seta de saída | Saída correta indicada pelo jogador | E05 | Forma e texto: Entrada e Saída, além da cor | Mostrar a seta certa e pedir de novo |
| C03-05 | Girar a prévia | Direção da prévia = direção guiada | E05 | Seta fantasma na direção correta | Continuar girando; 4 direções possíveis |
| C03-06 | Confirmar | Fornalha existente na posição e direção guiadas | E04 E05 | Contorno em ✓ | Posição errada: Mover ou Girar, sem custo |
| C03-07 | Abrir o painel | Painel dessa fornalha aberto | E19 | Ícone de toque duplo | Um toque e engrenagem lateral Configurar |
| C03-08 | Transferir ao painel | Entrada da fornalha com minério ou produção já iniciada | E10 | Contorno em +1 e +10 | Faltou minério: coletar 6 |
| C03-09 | Observar o motivo da parada | Estado da fornalha exibido no painel aberto | E06 | Contorno no estado | Se já houver carvão, a etapa é reconhecida |
| C03-10 | Abastecer | Combustível ou calor maior que zero | E06 E10 | 1 carvão rende 4 ferros | Faltou carvão: coletar 2 |
| C03-11 | Observar a transformação | Ferro produzido aumentou desde o início do capítulo | E06 E07 | Mostrar 1 minério → 1 ferro, 2,4 s | Parou: o painel destaca o que falta |
| C03-12 | Trocar de ferramenta | Ferramenta ativa = Coletar | E19 | Contorno no botão | Repetir |
| C03-13 | Coletar da máquina | 6 ferros coletados desde o início do capítulo | E07 E19 | Contador 0/6 | Ferro gasto ou vendido: fundir de novo; validação usa a contagem, não o estoque |

### C04 — Automação logística

**Objetivo:** Ligar mineradora, fornalha e Expedição para vender sem transporte manual. **Depende de:** C03. O plano B substitui as etapas indicadas quando o mapa não tem rota (seção 5.3).

| ID | Instrução | Competência | Pré-condições | Dispositivo | Alvo visual | Posição guiada |
|---|---|---|---|---|---|---|
| C04-01 | Colete 16 minérios e 4 carvões | Extração | C03 concluído | G04 | Jazidas de ferro e carvão | Células livres |
| C04-02 | Funda 16 ferros | Produção | C04-01 | G14 G11 | Fornalha | F |
| C04-03 | Venda 16 ferros na FERRUM | Comércio | C04-02 | G07 G10 G11 | FERRUM → Vender → Ferro | Entrada do lote |
| C04-04 | Repita até ter R$ 270 | Economia | C04-03 | G04 G11 G14 | Saldo e preço da mineradora | F e FERRUM |
| C04-05 | Compre a mineradora | Comércio | C04-04 | G10 G11 | FERRUM → Comprar → Mineradora | Entrada do lote |
| C04-06 | Coloque a mineradora na jazida | Posicionamento | C04-05 | G05 G04 G12 G13 | Mineradora fantasma 2×2 | M: sobre a jazida, saída para F |
| C04-07 | Coloque 20 carvões na mineradora | Abastecimento | C04-06; 20 carvões | G04 G14 G11 | Mineradora → Combustível | M |
| C04-08 | Escolha a esteira | Logística | C04-07; 3 madeiras e 3 ferros | G05 | Construir → Logística → Esteira | Livre |
| C04-09 | Toque na saída da mineradora | Portas | C04-08 | G15 | Seta 1, saída | M |
| C04-10 | Leve a esteira à fornalha | Logística | C04-09 | G15 | Percurso tracejado e seta 2 | 3 células em linha reta |
| C04-11 | Coloque 20 carvões na fornalha | Abastecimento | C04-10 | G14 G11 | Fornalha → Combustível | F |
| C04-12 | Veja o minério chegar | Diagnóstico | C04-11 | Espera observada | Item na esteira e na fornalha | M → F |
| C04-13<br>*diagnóstico* | Veja a fornalha encher | Diagnóstico | C04-12; saída sem esteira | Leitura | Estado: Saída bloqueada | F |
| C04-14 | Recolha ferro para a rota | Planejamento | C04-13; rota calculada | G04 | Fornalha; contador de células da rota | F |
| C04-15 | Colete madeira para a rota | Planejamento | C04-14 | G04 | Jazida de madeira | Células livres |
| C04-16 | Ligue a fornalha à Expedição | Logística | C04-15 | G15 | Percurso tracejado, setas 1 e 2 | Rota completa validada (seção 5) |
| C04-17 | Veja a primeira venda automática | Comércio | C04-16 | Espera observada | Expedição e saldo | Expedição |
| C04-18 | Reponha carvão nas duas máquinas | Operação | C04-17 | G14 G11 | Mineradora e fornalha | M e F |
| C04-19<br>*plano B* | Coloque o depósito no fim da linha | Logística | C04-13; mapa sem rota até a Expedição | G05 G04 G13 | Depósito fantasma | F + 3 células na direção da saída |
| C04-20<br>*plano B* | Ligue a fornalha ao depósito | Logística | C04-19 | G15 | Percurso tracejado | 2 células |
| C04-21<br>*plano B* | Retire e venda o ferro | Comércio | C04-20 | G16 G10 G11 | Depósito e FERRUM | A até 3 células do depósito |

| ID | Ação esperada | Validação funcional | Erros | Ajuda contextual | Recuperação |
|---|---|---|---|---|---|
| C04-01 | Coletar | Estoque suficiente ou já carregado | E01 | Contadores | Outra célula livre |
| C04-02 | Carregar 16 minérios e 4 carvões; recolher a cada poucos segundos | 16 ferros produzidos desde a etapa | E06 E07 E08 | A saída cheia para a fornalha: recolher | Recolher o produto e repor o que faltar |
| C04-03 | Vender mantendo 6 ferros | Venda de ferro registrada | E03 E11 | Ferro vale R$ 7; minério, R$ 3 | Vendeu a reserva: fundir outra vez |
| C04-04 | Outro lote de 16 ferros; vender também o minério que sobrar | Saldo ≥ preço atual da mineradora | E02 | Mostrar quanto falta; dois lotes bastaram em todos os mapas testados | Preço em queda: alternar minério, carvão e ferro; o preço volta em menos de 1 min |
| C04-05 | Comprar 1 | Uma mineradora no inventário ou construída | E02 E03 | Contorno em Comprar | Gastou o saldo: repetir C04-02 e C04-03 |
| C04-06 | Posicionar, girar e confirmar | Mineradora sobre a jazida guiada, com saída na direção da fornalha | E04 E05 | Fantasma e seta de saída | Mover ou Girar; se a posição se perdeu, recalcular M mantendo F |
| C04-07 | Abastecer | Carvão ou calor na mineradora | E06 E10 | Explicar que a máquina sem carvão para | Coletar mais carvão |
| C04-08 | Selecionar | Estrutura selecionada = esteira | E10 | Mostrar custo: 1 madeira e 1 ferro por célula | Faltou material: coletar madeira ou fundir |
| C04-09 | Iniciar o traçado | Início do percurso na saída correta | E09 | Seta e texto Saída | Desfazer o ponto e tocar na seta 1 |
| C04-10 | Traçar e confirmar | Ligação completa e no sentido certo entre mineradora e fornalha | E09 | Percurso guiado e sentido da esteira | Inverter ou remover o trecho; as esteiras voltam ao inventário |
| C04-11 | Abastecer | Carvão ou calor na fornalha | E06 E10 | Contorno na entrada | Coletar mais carvão |
| C04-12 | Acompanhar o fluxo | tutorialStatus().ironDelivered > 0 | E06 E09 E07 | Lupa no primeiro trecho parado | O destaque aponta a causa: carvão, sentido ou falha na linha |
| C04-13 | Observar a parada por falta de saída | Estado Saída bloqueada visto, ou fornalha já ligada adiante | E08 | Explicar: produto pronto sem ter para onde ir | Recolher ou conectar libera a máquina |
| C04-14 | Juntar 1 ferro por célula | Ferro ≥ células que faltam | E11 | Mostrar quantas células a rota tem (2 a 54 nos mapas testados) | A linha repõe 25 ferros por minuto |
| C04-15 | Juntar 1 madeira por célula | Madeira ≥ células que faltam | E01 E11 | Contador | Outro pinheiro livre |
| C04-16 | Traçar e confirmar | Percurso completo, sem ponta solta e com sentido correto | E09 E10 E21 | Seguir a prévia; aceitar em trechos | Trecho errado: remover e refazer; as esteiras voltam ao inventário |
| C04-17 | Acompanhar o ferro | Venda automática de ferro registrada | E06 E09 | Mostrar +R$ da venda | A linha parou: destacar o primeiro trecho parado |
| C04-18 | Abastecer até 20 | Combustível nas duas e linha em operação | E06 | Explicar que o abastecimento ainda é manual | A linha volta sozinha quando há carvão |
| C04-19 | Construir (4 madeiras) | Depósito alinhado à saída da fornalha | E04 E10 | Explicar que o ferro ficará guardado aqui | Mover ou remover |
| C04-20 | Traçar e confirmar | Ferro chegando ao depósito | E09 | Seta e texto | Refazer o trecho |
| C04-21 | Retirar e vender | Venda de ferro registrada depois da retirada | E14 E03 | A venda automática será feita em C06, pela faixa da Expedição | Depósito cheio só pausa a linha; retirar libera |

**Na implementação (0.3.111):** C04-18 é a última etapa dos dois caminhos: no plano B, vem depois de C04-21. O plano B só é escolhido quando nem girar a fornalha abre caminho até a Expedição e, uma vez iniciado, vale até o fim do capítulo.

### C05 — Armazenamento

**Objetivo:** Guardar e retirar materiais. **Depende de:** C04 (4 madeiras e 5 pedras).

| ID | Instrução | Competência | Pré-condições | Dispositivo | Alvo visual | Posição guiada |
|---|---|---|---|---|---|---|
| C05-01 | Colete 4 madeiras e 5 pedras | Extração | C04 concluído | G04 | Jazidas de madeira e pedra | Células livres |
| C05-02 | Coloque o depósito na marca | Posicionamento | C05-01 | G05 G04 G12 G13 | Depósito fantasma | S: a duas células da entrada da TIMBER na Expedição |
| C05-03 | Veja o que há no depósito | Inspeção | C05-02 | G14 | Depósito | S |
| C05-04 | Retirada na LAB 0.3.127: não há exigência de presença. O ID permanece | — | — | — | — | — |
| C05-05 | Retirada na LAB 0.3.127: não há exigência de presença. O ID permanece | — | — | — | — | — |
| C05-06 | Guarde 5 pedras | Armazenamento | C05-05 | G16 | Transferência manual → Guardar quantidade | S |
| C05-07 | Retire 5 pedras | Armazenamento | C05-06 | G16 | Retirar quantidade | S |
| C05-08 | Desative a saída automática | Armazenamento | C05-07 | G05 | Saída automática: DESATIVADA | S |
| C05-09 | Volte ao mapa | Modos | C05-08 | G09 | Botão de saída | Livre |

| ID | Ação esperada | Validação funcional | Erros | Ajuda contextual | Recuperação |
|---|---|---|---|---|---|
| C05-01 | Coletar | Madeira ≥ 4 e pedra ≥ 5 | E01 | Contadores | Outra célula livre |
| C05-02 | Construir com a saída para a Expedição | Depósito na posição e direção guiadas | E04 E05 | Fantasma e seta de saída | Mover ou Girar; outra das três entradas serve |
| C05-03 | Abrir pelo mapa | Painel do depósito aberto | E19 | Mostrar capacidade e estado | Repetir |
| C05-04 | Retirada na LAB 0.3.127: não há exigência de presença. O ID permanece | — | — | — | — |
| C05-05 | Retirada na LAB 0.3.127: não há exigência de presença. O ID permanece | — | — | — | — |
| C05-06 | Guardar | 5 pedras no depósito, retiradas do inventário | E14 E15 E10 | Mostrar os dois estoques | Faltou pedra: voltar a C05-01 |
| C05-07 | Retirar | Pedra voltou ao inventário e o depósito está sem pedra | E14 | Contorno no botão | Repetir; nada se perde. Pedra não deve seguir para a venda |
| C05-08 | Alternar | Saída automática desligada | E15 | Explicar: ligada, os itens saem pela esteira | Alternar de novo |
| C05-09 | Sair do modo | Modo operacional inativo | E19 | Contorno no botão | Repetir |

**Na implementação (0.3.112):**
- C05-02 aceita qualquer Depósito ou Armazém cuja saída alcance a Expedição. Não vale o que já recebe a produção por esteira: desligar a saída dele pararia as vendas. Por isso o depósito do plano B não é reaproveitado.
- C05-07 conta 5 pedras retiradas de fato. Com mais pedras guardadas, o depósito não precisa ficar vazio.
- C05-08: todo depósito novo já vem com a saída desativada. Para a lição não passar em branco, o jogador liga e desliga o botão.
- Quem já aceitou o pedido da TIMBER em save anterior segue direto na entrega.

### C06 — Contratos

**Objetivo:** Aceitar, preparar, entregar e conferir o primeiro pedido. **Depende de:** C05 (depósito em S). Se a região Florestal já foi comprada, ver seção 5.4.

| ID | Instrução | Competência | Pré-condições | Dispositivo | Alvo visual | Posição guiada |
|---|---|---|---|---|---|---|
| C06-01 | Abra o pedido da TIMBER | Contratos | C05 concluído | G05 | Cartão do pedido | Livre |
| C06-02 | Confira quantidade e pagamento | Contratos | C06-01 | Leitura | 10 tábuas · R$ 60 · reputação +3 | Livre |
| C06-03 | Aceite o pedido | Contratos | C06-02 | G05 | Aceitar 10 tábuas | Livre |
| C06-04 | Colete 7 madeiras | Planejamento | C06-03 | G04 | Jazida de madeira | Células livres |
| C06-05 | Fabrique 10 tábuas à mão | Fabricação manual | C06-04 | G05 G17 | Construir → Produtos → Tábua | Livre |
| C06-06 | Ligue o depósito à Expedição | Logística | C06-05; 2 ferros e 2 madeiras | G05 G15 | Percurso de 2 células | S → entrada da TIMBER |
| C06-07 | Abra o depósito | Armazenamento | C06-06 | G10 | Depósito | Livre |
| C06-08 | Guarde as 10 tábuas | Contratos | C06-07 | G16 | Transferência manual → Tábua | S |
| C06-09 | Ative a saída automática | Armazenamento | C06-08 | G05 | Saída automática: ATIVADA | S |
| C06-10 | Acompanhe 10 de 10 | Contratos | C06-09 | Espera observada | Contador do pedido e esteira | S → Expedição |
| C06-11 | Confira pagamento e reputação | Contratos | C06-10 | Leitura | +R$ 60 e reputação +3 | Livre |
| C06-12<br>*plano B* | Venda 5 ferros pelo depósito | Comércio | C06-11; mapa em plano B | G16 | Depósito e Expedição | S |

| ID | Ação esperada | Validação funcional | Erros | Ajuda contextual | Recuperação |
|---|---|---|---|---|---|
| C06-01 | Consultar | Pedido visível no painel | E17 | Mostrar produto, quantidade e pagamento | Pedido indisponível: usar encomenda real (seção 5.4) |
| C06-02 | Tocar na recompensa | Recompensa indicada pelo jogador | E19 | Contorno em cada campo | Repetir |
| C06-03 | Aceitar | firstTimberOrder().accepted | E17 | Aceitar antes de enviar; sem aceite, tábua é venda comum | Pedido não some; aceitar a qualquer momento |
| C06-04 | Coletar | Madeira ≥ 7 (5 para tábuas, 2 para esteiras) | E01 | Contador | Outro pinheiro |
| C06-05 | Tocar 5 vezes | 10 tábuas fabricadas desde o aceite | E10 | 1 madeira → 2 tábuas | Tábuas usadas ou vendidas: fabricar de novo |
| C06-06 | Traçar e confirmar | Ligação completa no sentido certo | E09 E10 | Setas 1 e 2 | Recolher 2 ferros na fornalha ou na esteira da linha |
| C06-07 | Aproximar-se e interagir | Painel aberto com transferência liberada | E14 E20 | Seta no chão | Localizar reposiciona |
| C06-08 | Guardar | 10 tábuas no depósito ou já em trânsito | E14 E15 | Contorno em Guardar quantidade | Filtro errado: Receber → Todos os materiais |
| C06-09 | Alternar | Saída automática ligada | E15 | Explicar que agora os itens seguem pela esteira | Alternar de novo |
| C06-10 | Observar a entrega | Pedido com 10 entregues | E08 E09 E15 | Contador parado: destacar a causa | Itens faltando: fabricar só a diferença |
| C06-11 | Abrir o histórico da TIMBER | Pedido concluído uma única vez; histórico aberto | E19 | Contorno na linha do histórico | Reabrir o histórico; a recompensa não se repete |
| C06-12 | Guardar 5 ferros com a saída ligada | Venda automática de ferro registrada | E14 E15 | Produtos fora do pedido são vendidos pelo preço do dia | Repetir com outro lote |

**Na implementação (0.3.113):**
- C06-05 vale com 10 tábuas disponíveis, mesmo que já existissem.
- Quem já entregou o primeiro pedido tem o capítulo reconhecido, sem repetir o pagamento.
- Com a região Florestal já comprada, vale a encomenda regular, com valores reais.

### C07 — Manutenção

**Objetivo:** Inspecionar o desgaste, fabricar kits e fazer um serviço manual. **Depende de:** C06 (12 minérios de ferro e 4 madeiras). Só materiais coletados à mão.

| ID | Instrução | Competência | Pré-condições | Dispositivo | Alvo visual | Posição guiada |
|---|---|---|---|---|---|---|
| C07-01 | Abra Condição industrial | Inspeção | C06 concluído | G05 | Engrenagem → Condição industrial | Livre |
| C07-02 | Encontre a fornalha | Inspeção | C07-01 | G05 | Fornalha na lista, com integridade | Livre |
| C07-03<br>*diagnóstico* | Leia a integridade | Desgaste | C07-02 | Leitura | Integridade (perto de 99%) e kits necessários | Livre |
| C07-04 | Colete 12 minérios e 4 madeiras | Extração | C07-03 | G04 | Jazidas | Células livres |
| C07-05 | Faça 10 kits mecânicos | Fabricação de kits | C07-04 | G05 | Condição industrial → Kits → Fazer 10 à mão | Livre |
| C07-06 | Peça a manutenção manual | Manutenção | C07-05 | G05 | Fornalha → Manutenção manual | Livre |
| C07-07 | Retirada na LAB 0.3.127: não há exigência de presença. O ID permanece | — | — | — | — | — |
| C07-08 | Aguarde o serviço | Manutenção | C07-07 | Espera observada | Barra Em serviço | Mesmo lugar |
| C07-09 | Confira a integridade | Desgaste | C07-08 | Leitura | Integridade antes → depois | Livre |
| C07-10 | Volte ao mapa e veja a linha | Operação | C07-09 | G09 | Linha de ferro | M e F |

| ID | Ação esperada | Validação funcional | Erros | Ajuda contextual | Recuperação |
|---|---|---|---|---|---|
| C07-01 | Abrir o painel | Painel aberto | E19 | Contorno na engrenagem | Repetir |
| C07-02 | Selecionar a máquina | Ficha da fornalha aberta | E16 | Explicar: integridade cai com o uso | Fornalha removida: qualquer máquina com integridade abaixo de 100% |
| C07-03 | Tocar em kits necessários | Campo indicado pelo jogador | E19 | Abaixo de 100% já aceita manutenção | Se estiver em 100%, aguardar alguns segundos de produção |
| C07-04 | Coletar | Minério ≥ 12 e madeira ≥ 4 | E01 | Contadores | Outra célula livre |
| C07-05 | Fabricar | 10 kits produzidos | E10 | Esta receita só usa itens coletados à mão | Faltou item: o painel mostra qual; coletar |
| C07-06 | Abrir a ordem (Só 1 kit, se a integral pedir mais) | Ordem manual ativa na máquina | E10 E16 | Mostrar quantos kits serão usados | Cancelar e pedir de novo devolve o que não foi usado |
| C07-07 | Retirada na LAB 0.3.127: não há exigência de presença. O ID permanece | — | — | — | — |
| C07-08 | Aguardar | Ordem concluída e integridade maior que a anterior | E10 | O serviço segue de qualquer lugar | O progresso continua |
| C07-09 | Ler o resultado | Ficha aberta com o novo valor | E19 | Mostrar os dois valores | Repetir |
| C07-10 | Conferir se voltou a operar | Mineradora e fornalha operando | E06 | Reponha carvão se preciso | O destaque aponta a máquina parada |

**Na implementação (0.3.114):** o serviço é contado no núcleo e gravado no save. Se a máquina for removida ou a ordem cancelada, a instrução volta para o que falta.

### C08 — Fabricação

**Objetivo:** Transformar ferro em engrenagens e kits e aumentar a renda da linha. **Depende de:** C07 e saldo de R$ 570. No plano B, usar o depósito da linha como fonte de ferro.

| ID | Instrução | Competência | Pré-condições | Dispositivo | Alvo visual | Posição guiada |
|---|---|---|---|---|---|---|
| C08-01 | Faça 1 engrenagem à mão | Fabricação manual | C07 concluído; 2 ferros | G05 G17 | Construir → Produtos → Engrenagem | Livre |
| C08-02 | Compare os preços | Economia | C08-01 | G14 e leitura | Expedição → Análise comercial → Mercado industrial; ferro R$ 7 e engrenagem R$ 22 | Livre |
| C08-03 | Junte R$ 570 | Economia | C08-02 | Espera observada | Saldo e preço da montadora | Livre |
| C08-04 | Compre a montadora | Comércio | C08-03 | G07 G10 G11 | VÉRTICE → Comprar → Montadora | Entrada do lote |
| C08-05 | Coloque a montadora | Posicionamento | C08-04 | G05 G04 G12 G13 | Montadora fantasma | A: espaço livre perto da Expedição |
| C08-06 | Escolha a receita Engrenagem | Receitas | C08-05 | G14 G05 | Receita, no painel | A |
| C08-07 | Coloque 12 ferros e 3 carvões | Produção | C08-06 | G04 G14 G11 | Entradas da montadora | A |
| C08-08 | Recolha 6 engrenagens | Produção | C08-07 | G04 | Montadora | A |
| C08-09 | Mude a receita para Kit mecânico | Receitas | C08-08 | G14 G05 | Receita Kit mecânico | A |
| C08-10 | Faça 10 kits na montadora | Fabricação de kits | C08-09 | G11 G04 | Entradas e saída | A |
| C08-11 | Volte para Engrenagem | Receitas | C08-10 | G14 G05 | Receita Engrenagem | A |
| C08-12 | Mova a montadora para a linha | Planejamento | C08-11; trecho reto disponível | G18 | Trecho reto da esteira fornalha → Expedição | A2: célula da linha com esteira igual antes e depois |
| C08-13 | Coloque 20 carvões na montadora | Abastecimento | C08-12 | G14 G11 | Montadora → Combustível | A2 |
| C08-14 | Veja engrenagens sendo vendidas | Comércio | C08-13 | Espera observada | Expedição e saldo | A2 → Expedição |

| ID | Ação esperada | Validação funcional | Erros | Ajuda contextual | Recuperação |
|---|---|---|---|---|---|
| C08-01 | Fabricar | 1 engrenagem fabricada | E10 | 2 ferros → 1 engrenagem | Recolher ferro na linha |
| C08-02 | Abrir o mercado e escolher Engrenagem | Mercado aberto em Engrenagem | E19 | 2 ferros viram 1 engrenagem: R$ 14 passam a R$ 22 | Repetir |
| C08-03 | Manter a linha abastecida | Saldo ≥ preço atual da montadora | E02 E06 | Mostrar quanto falta e o ritmo da renda | Abastecer a linha; vender minério à mão acelera |
| C08-04 | Comprar 1 | Uma montadora no inventário ou construída | E02 E03 | Localizar leva à VÉRTICE | Voltar a C08-03 |
| C08-05 | Construir | Montadora construída | E04 | Fantasma | Mover ou Girar |
| C08-06 | Definir a receita | Receita = engrenagem | E18 | Mostrar entradas e saída da receita | Trocar de receita não destrói a máquina |
| C08-07 | Abastecer | Entradas recebidas ou produção iniciada | E10 E06 | Contadores | Recolher ferro na linha e carvão na jazida |
| C08-08 | Coletar | 6 engrenagens produzidas pela máquina | E07 E08 | 1,6 s por engrenagem | Repor a entrada que faltar |
| C08-09 | Trocar | Receita = kit mecânico | E18 | 1 engrenagem + 1 ferro → 10 kits | Trocar de novo |
| C08-10 | Abastecer e recolher | 10 kits produzidos pela montadora | E10 E07 | Comparar com a receita manual: 12 minérios + 4 madeiras | Repor a entrada |
| C08-11 | Trocar | Receita = engrenagem | E18 | Contorno na receita | Trocar de novo |
| C08-12 | Remover 1 esteira, mover e alinhar a montadora | Montadora entre dois trechos no mesmo sentido | E04 E05 E09 E21 | Fantasma na célula certa | Sem trecho reto: manter A e alimentar pelo depósito; as etapas seguintes aceitam essa forma |
| C08-13 | Abastecer | Carvão ou calor na montadora | E06 E10 | Contorno na entrada | Coletar carvão |
| C08-14 | Acompanhar | Venda automática de engrenagem registrada | E06 E09 E18 | Renda medida: de R$ 180 para até R$ 320 por minuto | Linha parada: destacar a causa; pelo depósito, retirar e guardar na faixa da Expedição |

**Na implementação (0.3.115):**
- C08-06 pede para abrir o painel da montadora, onde a receita é lida.
- Sem trecho reto na linha, a montadora fica ao lado dela. C08-12 não se aplica e a venda sai pelo depósito.

### C09 — Energia

**Objetivo:** Gerar, distribuir e consumir energia; provocar e resolver um apagão. **Depende de:** C08. Compras: gerador R$ 2.100, mineradora R$ 270, braço R$ 180 e segunda fornalha R$ 90 (R$ 2.640).

| ID | Instrução | Competência | Pré-condições | Dispositivo | Alvo visual | Posição guiada |
|---|---|---|---|---|---|---|
| C09-01 | Junte dinheiro para a energia | Economia | C08 concluído | Espera observada | Saldo e lista de compras | Livre |
| C09-02 | Compre o gerador na INFIN | Comércio | C09-01 | G07 G10 G11 | INFIN → Comprar → Gerador a carvão | Entrada do lote |
| C09-03 | Compre o braço na VÉRTICE | Comércio | C09-02 | G07 G10 G11 | VÉRTICE → Comprar → Braço mecânico | Entrada do lote |
| C09-04 | Compre mineradora e fornalha | Comércio | C09-03 | G07 G10 G11 | FERRUM → Comprar | Entrada do lote |
| C09-05 | Coloque um depósito de carvão | Posicionamento | C09-04; 4 madeiras | G05 G04 G13 | Depósito fantasma | A 2 células da fornalha, fora da linha |
| C09-06 | Coloque o braço no meio | Orientação | C09-05 | G05 G04 G12 G13 | Braço fantasma e setas | Entre depósito e fornalha |
| C09-07 | Guarde 40 carvões no depósito | Armazenamento | C09-06; 40 carvões | G04 G08 G16 | Depósito de carvão | A até 3 células |
| C09-08<br>*diagnóstico* | Leia o estado do braço | Diagnóstico | C09-07; braço fora da rede | Leitura | Estado: Sem conexão | Braço |
| C09-09 | Coloque o gerador | Posicionamento | C09-08 | G05 G04 G12 G13 | Gerador fantasma | G: ao fim da rota curta de carvão |
| C09-10 | Coloque a mineradora de carvão | Extração | C09-09 | G05 G04 G12 G13 G14 G11 | Mineradora fantasma | Sobre a jazida de carvão, saída para G |
| C09-11 | Ligue a mineradora ao gerador | Logística | C09-10; 1 ferro e 1 madeira por célula | G15 | Percurso de 1 a 3 células | Mineradora de carvão → G |
| C09-12 | Veja o gerador ligado | Energia | C09-11 | Leitura | Geração 360 kW | G |
| C09-13 | Veja o caminho dos postes | Planejamento | C09-12 | Leitura | Postes fantasma e círculos de alcance | Rota calculada: 1 a 6 postes |
| C09-14 | Coloque a fornalha de cobre | Construção | C09-13 | G05 G04 G13 G14 | Fornalha fantasma | Perto de F, fora dos postes |
| C09-15 | Funda 1 cobre por poste | Produção | C09-14; minério de cobre e carvão | G04 G14 G11 | Jazida de cobre e fornalha | Região Inicial |
| C09-16 | Fabrique os fios | Fabricação manual | C09-15 | G05 G17 | Construir → Produtos → Fio | Livre |
| C09-17 | Junte 2 ferros por poste | Planejamento | C09-16 | G04 | Fornalha de ferro ou esteira | F |
| C09-18 | Coloque os postes | Distribuição | C09-17 | G05 G04 G13 | Postes fantasma, um por vez | Rota calculada |
| C09-19 | Veja o braço trabalhar | Energia | C09-18 | Espera observada | Braço levando carvão | Depósito → F |
| C09-20 | Compare geração e consumo | Capacidade | C09-19 | G05 e leitura | Painel Rede elétrica: 20 de 360 kW | Livre |
| C09-21<br>*diagnóstico* | Desligue o gerador | Diagnóstico | C09-20 | G14 G05 | Gerador → Desligar | G |
| C09-22<br>*diagnóstico* | Encontre a causa | Diagnóstico | C09-21 | G05 e leitura | Rede elétrica → Sem energia | Braço e G |
| C09-23<br>*diagnóstico* | Ligue o gerador e confira | Recuperação | C09-22 | G14 G05 | Gerador → Ligar | G |

| ID | Ação esperada | Validação funcional | Erros | Ajuda contextual | Recuperação |
|---|---|---|---|---|---|
| C09-01 | Manter a linha abastecida | Saldo ≥ próxima compra da lista | E02 E06 | Pode comprar um item por vez; liberar exploração durante a espera | A linha e a coleta manual sempre rendem |
| C09-02 | Comprar 1 | Um gerador no inventário ou construído | E02 E03 | Localizar leva à INFIN | Voltar a C09-01 |
| C09-03 | Comprar 1 | Um braço no inventário ou construído | E02 E03 | Localizar leva à VÉRTICE | Voltar a C09-01 |
| C09-04 | Comprar 1 de cada | Uma mineradora e uma fornalha livres ou construídas | E02 E03 | Uma extrai carvão para o gerador; a outra funde cobre | Voltar a C09-01 |
| C09-05 | Construir | Depósito na posição guiada | E04 E10 | Fantasma | Mover; se não couber, usar outro lado da fornalha |
| C09-06 | Construir apontado para a fornalha | Braço com origem no depósito e destino na fornalha | E04 E05 | Texto: pega aqui, solta ali | Girar |
| C09-07 | Coletar e guardar | 40 carvões no depósito ou já em uso | E14 E10 | Contador | Guardar em lotes menores |
| C09-08 | Abrir o painel | Estado exibido no painel aberto | E12 | Explicar: a máquina elétrica precisa de uma rede | Se já houver rede, a etapa é reconhecida |
| C09-09 | Construir | Gerador na posição guiada | E04 | Fantasma | Mover |
| C09-10 | Construir e colocar 5 carvões | Mineradora de carvão operando | E04 E05 E06 | Depois da partida ela também precisa de carvão | Repor carvão à mão |
| C09-11 | Traçar e confirmar | Carvão entrando no gerador | E09 E10 | Setas 1 e 2 | Sem espaço: abastecer G à mão, 20 carvões duram menos de 2 min |
| C09-12 | Abrir o painel do gerador | Gerador ligado, com combustível em queima | E06 | Contorno em Ligado | Abastecer 5 carvões para dar a partida |
| C09-13 | Tocar no primeiro poste | Primeiro ponto indicado | E21 | Cobertura de 3 células; cabo de até 6 | Recalcular a rota |
| C09-14 | Construir e escolher a receita de cobre | Segunda fornalha com receita de cobre | E04 E18 | Fantasma e receita destacada | Mover |
| C09-15 | Coletar, fundir e recolher | Cobre produzido ≥ número de postes | E06 E07 E10 | Contador por poste | Coletar mais; a região Inicial tem jazida de cobre |
| C09-16 | Fabricar | 2 fios por poste | E10 | 1 cobre → 2 fios | Fundir mais cobre |
| C09-17 | Recolher | Ferro ≥ 2 por poste | E11 | Contador | Linha de engrenagem consome ferro: recolher antes da montadora |
| C09-18 | Construir | Braço e gerador na mesma rede | E04 E10 E12 | Linha tracejada até o próximo ponto | Poste fora do alcance: remover e refazer |
| C09-19 | Acompanhar | Braço energizado e carvão do depósito diminuindo | E12 E13 E22 | Comparar Sem conexão com Operando | A rede leva 2 s para religar |
| C09-20 | Abrir o painel pelo indicador de energia | Painel aberto | E19 | Mostrar a folga; cada máquina soma ao consumo | Repetir |
| C09-21 | Desligar | Gerador desligado e braço sem energia | E19 | Avisar que é um teste e será desfeito | Se sair do jogo, a próxima etapa pede para ligar |
| C09-22 | Localizar a rede apagada | Painel ou máquina afetada aberta durante o apagão | E13 | Seguir do consumidor ao gerador | Repetir |
| C09-23 | Religar | Braço energizado de novo | E13 E06 | Religa sozinho em 2 s | Sem carvão: abastecer e aguardar |

**Na implementação (0.3.116):**
- Sem lugar para a mineradora de carvão, o gerador é abastecido à mão e as etapas dela não se aplicam.
- O braço abastece a fornalha; sem lado livre nela, a montadora. Em cerca de 1% dos mapas não há lugar, e o jogo avisa que falta espaço.

### C10 — Progressão e pesquisa

**Objetivo:** Entender reputação, projetos, regiões e contratos regulares. **Depende de:** C09. A compra da região é uma meta opcional (P3); as etapas marcadas como opcionais não impedem C11.

| ID | Instrução | Competência | Pré-condições | Dispositivo | Alvo visual | Posição guiada |
|---|---|---|---|---|---|---|
| C10-01 | Abra a ficha da TIMBER | Reputação | C09 concluído | G07 G10 | TIMBER → reputação | Entrada do lote |
| C10-02 | Leia o próximo nível | Reputação | C10-01 | Leitura | Reputação atual e benefícios | Livre |
| C10-03 | Veja um projeto técnico | Projetos | C10-02 | G07 G10 G05 | ATLAS → Projetos técnicos | Entrada do lote |
| C10-04 | Veja o caminho da pesquisa | Pesquisa | C10-03 | G05 | Guia industrial → Laboratório | Livre |
| C10-05 | Abra Regiões | Expansão | C10-04 | G05 | Regiões, na lateral | Livre |
| C10-06<br>*opcional* | Escolha a região Florestal | Expansão | C10-05 | G05 | Florestal · R$ 2.000 | Livre |
| C10-07<br>*opcional* | Junte R$ 2.000 | Economia | C10-06 | Espera observada | Saldo e preço da região | Livre |
| C10-08<br>*opcional* | Desbloqueie a região | Expansão | C10-07 | G05 | Desbloquear · R$ 2.000 | Livre |
| C10-09<br>*opcional* | Aceite uma encomenda | Contratos | C10-08; oferta disponível | G07 G10 G05 | TIMBER → Aceitar encomenda | Entrada do lote |
| C10-10<br>*opcional* | Prepare um lote parcial | Fabricação manual | C10-09 | G04 G05 G17 | Produto do pedido | Livre |
| C10-11<br>*opcional* | Entregue na empresa | Contratos | C10-10 | G07 G10 G11 | TIMBER → Entregar | Livre |
| C10-12<br>*opcional* | Acompanhe o contrato | Contratos | C10-11 | Leitura | Restante e prioridade | Livre |

| ID | Ação esperada | Validação funcional | Erros | Ajuda contextual | Recuperação |
|---|---|---|---|---|---|
| C10-01 | Consultar | Painel da TIMBER aberto | E03 | Contorno na reputação | Localizar |
| C10-02 | Tocar no benefício seguinte | Campo indicado | E19 | Contratos elevam a reputação; vendas também contam em parte | Repetir |
| C10-03 | Abrir Armazenamento industrial | Projeto aberto | E03 | Mostrar preço, reputação e o que libera | Repetir; nada é cobrado |
| C10-04 | Consultar | Página do laboratório aberta | E19 | Projeto pode ser comprado ou pesquisado; o laboratório custa R$ 9.000 | Repetir. A prática vem no microtutorial MT-12 |
| C10-05 | Abrir o mapa de regiões | Painel aberto | E19 | Mostrar recursos e preço de cada região | Repetir |
| C10-06 | Selecionar | Detalhe da região aberto | E19 | O preço sobe a cada região comprada | Pode escolher outra; a encomenda será da empresa dela |
| C10-07 | Manter a fábrica | Saldo ≥ preço da região | E02 E06 | Liberar exploração; mostrar renda por minuto | Reabastecer a linha |
| C10-08 | Comprar | Região liberada | E02 | Contorno no botão | Voltar a C10-07 |
| C10-09 | Aceitar | Contrato regular ativo | E17 E03 | Mostrar quantidade, pagamento e prazo | Sem oferta: mostrar contagem e liberar exploração |
| C10-10 | Fabricar 20 tábuas (ou 5 caixas) | Quantidade no inventário | E10 | Pedidos podem ser entregues aos poucos | Coletar madeira |
| C10-11 | Entregar | Quantidade entregue aumentou e pagamento parcial recebido | E03 E10 | Mostrar entregue / total | Repetir com o que houver |
| C10-12 | Consultar | Contrato aberto | E17 | Pode concluir depois, durante a exploração | O contrato continua ativo no save |

**Na implementação (0.3.117):**
- C10-03 pede a visita à ATLAS: os projetos só aparecem no painel dela, pelo mapa ou a pé.
- C10-06 a C10-12 são opcionais e têm o botão para seguir sem a região ou sem o contrato. Se a região escolhida não tiver empresa, o contrato não se aplica.
- No controle, Start abre o painel do treinamento, porque os botões do cartão não são alcançáveis no mapa.

### C11 — Operação independente

**Objetivo:** Provar autonomia sem posição guiada nem roteiro de botões. **Depende de:** C10 (etapas não opcionais).

| ID | Instrução | Competência | Pré-condições | Dispositivo | Alvo visual | Posição guiada |
|---|---|---|---|---|---|---|
| C11-01 | Abra uma segunda linha | Autonomia: construção | C10 concluído | Todos os necessários | Meta e contador; sem posição | Escolhida pelo jogador |
| C11-02 | Mantenha a linha por 3 minutos | Autonomia: produção | C11-01 | Todos os necessários | Indicador de produção | Livre |
| C11-03 | Ligue outro consumidor elétrico | Autonomia: energia | C11-02 | Todos os necessários | Meta | Livre |
| C11-04 | Venda o produto novo | Autonomia: comércio | C11-03 | Todos os necessários | Empresas e Expedição | Livre |
| C11-05<br>*diagnóstico* | Resolva uma parada | Autonomia: diagnóstico | C11-04 | Todos os necessários | Alerta da máquina | Livre |
| C11-06 | Salve a partida | Persistência | C11-05 | G05 | Engrenagem → Salvar partida | Livre |
| C11-07 | Conheça a Central de treinamento | Revisão | C11-06 | G05 | Engrenagem → Central de treinamento | Livre |

| ID | Ação esperada | Validação funcional | Erros | Ajuda contextual | Recuperação |
|---|---|---|---|---|---|
| C11-01 | Extrair, transformar e transportar um produto diferente dos atuais | Nova extratora e nova máquina, com produto novo recebido por esteira ou depósito, contados a partir desta etapa | E02 E04 E05 E06 E09 | Só a pedido: mostra a lição correspondente | Remover devolve equipamento e material; linha antiga segue rendendo |
| C11-02 | Operar sem parar | Produto novo produzido em 3 minutos seguidos de jogo | E06 E07 E08 | Mostrar o estado que interrompeu | A contagem recomeça; nada se perde |
| C11-03 | Comprar ou converter, conectar e alimentar | Consumidor novo energizado e operando, sem sobrecarga | E12 E13 E22 E02 | Braço (R$ 180) é o consumidor mais barato | Desconectar o consumidor novo restaura a rede |
| C11-04 | Vender à mão, por esteira ou por contrato | Receita do produto novo registrada após a etapa | E03 E09 | Mostrar quem compra o produto | Expedição aceita qualquer produto vendável |
| C11-05 | Encontrar e corrigir a causa sem dica | Máquina parada por mais de 10 s voltou a operar por ação do jogador | E06 E08 E12 E13 | Se nada parou, oferecer o cenário CT-02 da Central de treinamento | Cenário em cópia: não afeta a Campanha |
| C11-06 | Salvar | Save gravado sem erro | E19 | Mostrar também Exportar save | Falha: manter o jogo aberto e exportar |
| C11-07 | Abrir | Central aberta | E19 | Qualquer lição pode ser refeita | Repetir |

**Na implementação (0.3.118):**
- Um registro da fábrica no começo do capítulo define o que é novo. Vale qualquer produto transformado que nenhuma linha entregava antes.
- Os 3 minutos toleram até 30 s sem produzir; além disso, a contagem recomeça.
- C11-05 aceita uma parada real resolvida ou o exercício CT-02.

## 7. Diagnóstico em situação controlada (decisão 28)

| Situação | Onde | Como acontece | Como se resolve |
|---|---|---|---|
| Sem combustível | C03-09 | Minério colocado antes do carvão | Abastecer |
| Saída bloqueada | C04-13 | Fornalha ligada à mineradora, ainda sem saída | Ligar à Expedição |
| Desgaste | C07-03 | Uso normal | Manutenção manual |
| Sem conexão | C09-08 | Braço antes da rede | Colocar poste |
| Apagão | C09-21 a C09-23 | O jogador desliga o gerador | Ligar de novo |
| Máquina quebrada por desgaste | CT-01, na Central | Cópia no Modo Teste, com máquina já desgastada | Kits e serviço manual |
| Linha parada sem dica | CT-02, na Central | Cópia no Modo Teste, com uma falha sorteada | Diagnóstico livre |

O desgaste real leva cerca de 16 h de operação para chegar a falhas. Por isso a quebra só pode ser ensinada em cenário preparado, em cópia que não altera a Campanha nem dá recompensa.

## 8. Microtutoriais avançados (decisões 15 e 25)

Cada um aparece no primeiro contato ou desbloqueio, pode ser adiado e fica na Central. As microetapas estão na seção 8.1.

| ID | Tema | Disparo | Competência mínima | Recursos reais envolvidos |
|---|---|---|---|---|
| MT-01 | Divisor e combinador | Primeira compra de um deles | Dividir, unir e filtrar uma linha | R$ 210 cada |
| MT-02 | Esteira subterrânea | Primeira fabricação ou compra | Cruzar obstáculo e conferir as duas bocas | 2 ferros + 2 pedras cada, ou R$ 120 |
| MT-03 | Braço longo e filtro | Primeira compra | Escolher item e alcance | R$ 330 |
| MT-04 | Máquinas elétricas | Primeira compra ou conversão | Comparar carvão e eletricidade; somar consumo | Mineradora elétrica R$ 1.850; fornalha elétrica R$ 2.600 |
| MT-05 | Baterias | Primeira bateria | Guardar sobra e atravessar uma queda | R$ 3.000 |
| MT-06 | Energia solar | Primeiro painel | Prever dia e noite | Painel R$ 4.000 e reputação |
| MT-07 | Torres, subestação e sobrecarga | Primeira torre ou 85% do limite | Ler capacidade e dividir a rede | Torre R$ 2.520; subestação R$ 11.000 |
| MT-08 | Cobre, fios e componentes | Primeira trefiladora ou conformadora | Montar cadeia de duas etapas | R$ 900 cada |
| MT-09 | Aço | Primeiro alto-forno | Equilibrar minério, combustível e etapas | Alto-forno R$ 1.440; aciaria R$ 1.560; laminadora R$ 1.080 |
| MT-10 | Madeira automática | Primeira extratora ou serraria | Extrair, serrar e respeitar o crescimento | R$ 270 cada |
| MT-11 | Armazém, silo e armazém inteligente | Projetos de armazenamento | Volume, filtros, regras e alertas | Projetos R$ 2.500, R$ 8.000 e R$ 18.000 |
| MT-12 | Laboratório e pesquisa | Laboratório comprado | Alimentar, escolher e acompanhar uma pesquisa | R$ 9.000 e 225 kW |
| MT-13 | Fabricadora de equipamentos | Primeira fabricadora | Escolher, abastecer e retirar equipamento | R$ 3.000 e 300 kW |
| MT-14 | Água e tubulações | Primeira bomba | Ligar portas, vazão e reservatório | Bomba R$ 2.200; tubo R$ 72; reservatório R$ 600 |
| MT-15 | Petróleo e refinaria | Primeira extratora de petróleo | Separar produtos e evitar bloqueio | R$ 10.800 e R$ 27.000 |
| MT-16 | Reator químico | Primeiro reator | Combinar fluido e sólido | R$ 7.200 |
| MT-17 | Hidrogênio | Primeiro eletrolisador | Eletrólise e redução direta | Eletrolisador R$ 6.500 e reputação |
| MT-18 | Contratos urgentes e recorrentes | Primeira oferta de cada tipo | Avaliar prazo, ciclo e risco | Conforme oferta |
| MT-19 | Vários contratos e entrega por esteira | Segundo contrato ativo | Prioridade, cancelamento e entrada da empresa | Conforme oferta |
| MT-20 | Contratos especiais | Primeira oferta | Ler condições e etapas | Conforme oferta |
| MT-21 | Estações de manutenção | Projeto pesquisado ou primeira MK1 | Área, kits, energia e ordem automática | 150 a 600 kW |
| MT-22 | Manutenção preventiva e preditiva | Primeira estação operando | Definir limite e prioridade | Kits |
| MT-23 | Falha e integridade esgotada | Primeira máquina abaixo de 10%, ou CT-01 | Reconhecer e recuperar | Kits |
| MT-24 | Veículos e Posto Aurora | Primeiro contato com um veículo | Montar, dirigir e abastecer | Gasolina R$ 24 |
| MT-25 | Oficina Mecânica | Primeira oficina | Montar um veículo ou drone | R$ 28.800 |
| MT-26 | Drone | Primeira estação | Instalar e operar | R$ 16.800 e reputação |
| MT-27 | Sucata industrial | Primeiro ponto encontrado | Coletar e vender na FERRUM | Coleta no mapa ou no Modo operacional |
| MT-28 | Expansão para outra região | Primeira região além da Florestal | Escolher por recurso e preço | R$ 1.500 a R$ 3.500; sobe 50% a cada compra |
| MT-29 | Seleção, cópia e mercado | Primeira seleção múltipla ou terceiro produto vendido | Copiar um trecho e comparar preços | Materiais da cópia |

Projetos técnicos também liberam a fabricação dos equipamentos na fabricadora; essa parte fica em MT-12 e MT-13. O Diário do Projeto Éter não recebe microtutorial nem indicador, para manter a investigação livre.

### 8.1 Microetapas (29 temas, 83 etapas)
Gerado a partir de `training-micro-001.js`. Cada etapa é validada pelo estado real do jogo, uma ação por vez.

**MT-01 — Divisor e combinador**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-01-1 | Coloque na linha | Coloque o divisor ou o combinador no meio de uma esteira | O divisor recebe uma linha e a reparte em duas. O combinador junta duas linhas em uma. Os dois ocupam duas células. |
| MT-01-2 | Ligue as três bocas | Ligue uma esteira em cada boca, seguindo as setas | No divisor: uma entrada e duas saídas. No combinador: duas entradas e uma saída. Uma boca solta não passa carga. |
| MT-01-3 | Escolha um filtro | Abra a estrutura e escolha um item em um dos filtros | Com filtro, só o item escolhido segue por aquele lado. Sem filtro, a carga se alterna. |

**MT-02 — Esteira subterrânea**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-02-1 | Coloque o par | Marque a entrada e a saída da esteira subterrânea | As duas bocas ficam na mesma reta. O que estiver entre elas não é tocado. |
| MT-02-2 | Confira as duas bocas | Ligue esteiras na entrada e na saída, no sentido das setas | A linha chega pela entrada e sai pela outra boca. Se estiver ao contrário, use Inverter na estrutura. |
| MT-02-3 | Veja a carga passar | Espere um item atravessar a passagem | A carga some na entrada e reaparece na saída. |

**MT-03 — Braço longo e filtro**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-03-1 | Coloque o braço longo | Coloque o braço longo com uma célula livre entre ele e cada ponta | Ele pega a duas células e entrega a duas células. Serve para passar por cima de uma esteira. |
| MT-03-2 | Escolha o item | Abra o braço e escolha o item que ele leva | Sem filtro, ele leva qualquer item que o destino aceite. |
| MT-03-3 | Ligue à energia | Leve energia ao braço longo e veja a transferência | Braços precisam de um poste por perto. Sem energia, eles param. |

**MT-04 — Máquinas elétricas**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-04-1 | Coloque a máquina elétrica | Coloque a máquina elétrica ou converta uma a carvão | A versão elétrica não gasta carvão na máquina. O gasto passa para a rede. |
| MT-04-2 | Some o consumo | Abra Energia e compare o que a rede gera com o que ela usa | Cada máquina soma o consumo dela. A geração precisa ficar acima do total. |
| MT-04-3 | Faça trabalhar | Deixe a máquina elétrica ligada e abastecida | Ela precisa de poste por perto, geração sobrando e matéria-prima. |

**MT-05 — Baterias**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-05-1 | Ligue a bateria | Coloque a bateria perto de um poste da sua rede | Ela só guarda energia que sobra. Sem sobra, não carrega. |
| MT-05-2 | Guarde a sobra | Espere a bateria começar a carregar | Se não carregar, a rede está usando tudo o que gera. |
| MT-05-3 | Atravesse uma queda | Desligue um gerador e veja a bateria segurar a rede | No painel de Energia, a bateria aparece fornecendo. Depois, religue o gerador. |

**MT-06 — Energia solar**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-06-1 | Coloque o painel | Coloque o painel solar perto de um poste da rede | Ele não gasta combustível, mas só gera de dia. |
| MT-06-2 | Veja gerar de dia | Espere o painel gerar energia com luz do sol | No começo e no fim do dia ele gera menos. |
| MT-06-3 | Garanta a noite | Deixe uma bateria ou um gerador na mesma rede do painel | À noite o painel para. Sem outra fonte, as máquinas param junto. |

**MT-07 — Torres, subestação e sobrecarga**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-07-1 | Leia a capacidade | Abra Energia e veja quanto cada poste aguenta | O poste comum passa 1.500 kW. Acima do limite, ele desliga o trecho. |
| MT-07-2 | Reforce o caminho | Coloque uma torre de aço ou uma subestação no trecho mais carregado | A torre passa mais energia e vai mais longe. A subestação também cobre uma área maior. |
| MT-07-3 | Tire a sobrecarga | Deixe todos os postes ligados e abaixo do limite | Divida os consumidores entre dois caminhos ou crie outra rede. |

**MT-08 — Cobre, fios e componentes**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-08-1 | Coloque a máquina | Coloque a trefiladora ou a conformadora | A trefiladora faz fios. A conformadora faz peças, como parafusos e carcaças. |
| MT-08-2 | Faça a primeira peça | Escolha a receita, abasteça e espere a primeira peça | Fio de cobre usa cobre refinado. Parafuso usa fio de aço. |
| MT-08-3 | Use em outra máquina | Leve a peça a uma segunda máquina e faça um componente | A saída de uma máquina é a entrada da outra. O Guia industrial mostra quem usa cada peça. |

**MT-09 — Aço**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-09-1 | Coloque o alto-forno | Coloque o alto-forno, com espaço para as outras etapas | O aço passa por três máquinas: alto-forno, aciaria e laminadora. |
| MT-09-2 | Faça ferro-gusa | Abasteça o alto-forno e espere o ferro-gusa | Veja na máquina o que falta. Se um insumo sobra e outro falta, a linha para. |
| MT-09-3 | Faça aço | Leve o ferro-gusa à aciaria | A aciaria transforma ferro-gusa em aço. |
| MT-09-4 | Dê forma ao aço | Leve o aço à laminadora e faça uma barra, chapa ou viga | Barra, chapa e viga abrem as próximas receitas. |

**MT-10 — Madeira automática**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-10-1 | Extraia madeira | Coloque a extratora de madeira sobre uma área de árvores | Ela corta e deixa a área crescer de novo. Não esgota a floresta. |
| MT-10-2 | Serre tábuas | Leve a madeira à serraria e faça tábuas | A serraria também faz vigas de madeira. |
| MT-10-3 | Respeite o crescimento | Abra a extratora e confira o ritmo das árvores | Árvore jovem ainda não rende. Mais extratoras na mesma área não aceleram o crescimento. |

**MT-11 — Armazém, silo e armazém inteligente**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-11-1 | Coloque o armazém | Construa um armazém, um silo ou um armazém inteligente | O armazém guarda muitos itens. O silo guarda granel. O inteligente separa as saídas. |
| MT-11-2 | Defina uma regra | No Armazenamento, dê um mínimo ou um máximo a um item | O mínimo fica reservado. O máximo impede que um item ocupe todo o espaço. |
| MT-11-3 | Ligue um alerta | No Armazenamento, ligue um alerta de volume | O jogo avisa quando ele enche ou esvazia demais. |

**MT-12 — Laboratório e pesquisa**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-12-1 | Coloque o laboratório | Coloque o Laboratório Industrial perto da rede | Ele consome 225 kW enquanto pesquisa. |
| MT-12-2 | Leve energia | Ligue o laboratório à rede de energia | Sem energia, a pesquisa para e continua de onde estava. |
| MT-12-3 | Comece uma pesquisa | Abra o laboratório, escolha uma pesquisa e entregue os itens | Pesquisar gasta itens. Comprar o mesmo projeto na empresa gasta dinheiro. |
| MT-12-4 | Acompanhe até o fim | Conclua a pesquisa | O projeto libera a fabricação e a compra das máquinas dele. |

**MT-13 — Fabricadora de equipamentos**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-13-1 | Coloque a fabricadora | Coloque a fabricadora perto da rede | Ela faz máquinas a partir de peças. Consome 300 kW. |
| MT-13-2 | Escolha e abasteça | Abra a fabricadora, escolha um equipamento e entregue as peças | A máquina mostra cada peça que falta. |
| MT-13-3 | Retire o equipamento | Espere terminar e recolha o equipamento | Ele vai para o inventário, pronto para construir. |

**MT-14 — Água e tubulações**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-14-1 | Coloque a bomba | Coloque a bomba na margem da água | Ela precisa de energia e fica encostada na água. |
| MT-14-2 | Ligue as portas | Leve tubos da bomba até um reservatório | As portas de fluido são azuis. Um tubo só carrega um fluido por vez. |
| MT-14-3 | Guarde a sobra | Veja a água subir no reservatório | O reservatório segura a vazão quando o consumo muda. |

**MT-15 — Petróleo e refinaria**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-15-1 | Extraia petróleo | Coloque a extratora sobre uma área de petróleo e ligue à energia | O petróleo segue por tubos até a refinaria. |
| MT-15-2 | Refine | Leve o petróleo à refinaria | Ela separa diesel, nafta e resíduo. Cada um sai por uma porta. |
| MT-15-3 | Dê saída a cada produto | Ligue um reservatório para cada produto da refinaria | Se um produto não tem para onde ir, a refinaria inteira para. |

**MT-16 — Reator químico**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-16-1 | Coloque o reator | Coloque o reator perto da refinaria e da rede | Ele junta um fluido da refinaria com um item sólido. |
| MT-16-2 | Combine as entradas | Escolha a receita e leve o fluido e o sólido | O fluido entra por tubo. O sólido entra por esteira, braço ou à mão. |
| MT-16-3 | Recolha o produto | Espere a primeira borracha ou plástico | A saída sólida segue por esteira. |

**MT-17 — Hidrogênio**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-17-1 | Separe a água | Ligue o eletrolisador à água e à energia | Ele separa a água em hidrogênio e oxigênio. |
| MT-17-2 | Dê saída aos dois gases | Guarde o hidrogênio e ligue o oxigênio a um respiro ou reservatório | Se o oxigênio não sai, o hidrogênio também para. |
| MT-17-3 | Reduza o ferro | Leve hidrogênio e minério ao forno de redução | O ferro sai sem usar carvão. |

**MT-18 — Contratos urgentes e recorrentes**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-18-1 | Leia a oferta | Abra a empresa que fez a oferta | Urgente paga mais, tem prazo e tira reputação se atrasar. Recorrente se repete a cada período. |
| MT-18-2 | Decida | Aceite se a sua produção dá conta. Se não, recuse | Compare a quantidade com o que você faz por minuto. Recusar uma oferta não tira reputação. |

**MT-19 — Vários contratos e entrega por esteira**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-19-1 | Veja a fila | Abra uma empresa com contrato e veja a ordem das entregas | A empresa atende um contrato por vez, na ordem da lista. Você pode mudar a prioridade. |
| MT-19-2 | Entregue por esteira | Leve uma linha até a entrada da empresa pedida | O que chega pela esteira conta para os contratos. A sobra é vendida. |

**MT-20 — Contratos especiais**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-20-1 | Leia as condições | Abra a empresa que fez a encomenda especial | A encomenda especial é um lote único. Só paga quando o lote inteiro for entregue. |
| MT-20-2 | Decida | Aceite ou recuse a encomenda | Confira se você já produz o item pedido. Não há entrega em partes. |

**MT-21 — Estações de manutenção**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-21-1 | Coloque a estação | Coloque a estação perto das máquinas que mais trabalham | Ela cuida das máquinas dentro da área dela. |
| MT-21-2 | Leve energia | Ligue a estação à rede | Uma MK1 consome 150 kW. |
| MT-21-3 | Guarde kits | Coloque kits de manutenção dentro da estação | Sem kit, ela não tem com o que trabalhar. |
| MT-21-4 | Veja trabalhar | Peça uma manutenção em Condição e espere a estação concluir | A ordem vai para a estação que cobre a máquina. |

**MT-22 — Manutenção preventiva e preditiva**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-22-1 | Defina o limite | Em Condição, ligue a manutenção automática e escolha o limite | Preventiva: abaixo de uma integridade. Preditiva: antes da data prevista para a falha. |
| MT-22-2 | Escolha a prioridade | Em Condição, mude a prioridade de uma categoria | As máquinas mais importantes são atendidas primeiro. |

**MT-23 — Falha e integridade esgotada**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-23-1 | Reconheça | Abra Condição e ache a máquina com integridade baixa | Máquina gasta trabalha mais devagar. Com zero, ela para. |
| MT-23-2 | Recupere | Faça a manutenção até nenhuma máquina ficar abaixo de 10% | Leve um kit até ela ou espere a estação. A máquina não se perde. |

**MT-24 — Veículos e Posto Aurora**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-24-1 | Monte | No Modo operacional, chegue perto do veículo e monte | O botão de montar aparece quando você está ao lado dele. |
| MT-24-2 | Dirija | Dirija um pouco pela estrada | A moto gasta gasolina conforme a distância. |
| MT-24-3 | Abasteça | Compre gasolina no Posto Aurora e abasteça a moto | O posto fica à beira da estrada. A gasolina também cabe no inventário. |

**MT-25 — Oficina Mecânica**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-25-1 | Coloque a oficina | Coloque a Oficina Mecânica num lugar com frente livre | O veículo pronto sai pela frente dela. |
| MT-25-2 | Junte as peças | Abra a oficina e veja as peças de um modelo | As peças vêm da montadora ou da empresa. A oficina mostra o que falta. |
| MT-25-3 | Monte | Entregue as peças e inicie a montagem | A montagem leva um tempo. Você pode seguir com a fábrica. |

**MT-26 — Drone**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-26-1 | Coloque a estação | Coloque a Estação de Drones perto da rede | O drone pousa e recarrega nela. |
| MT-26-2 | Instale o drone | Abra a estação e instale o DR-01 | O drone é montado na Oficina Mecânica. |
| MT-26-3 | Voe | Abra a estação e inicie um voo | Ele mostra a fábrica do alto. Volte antes de a carga acabar. |

**MT-27 — Sucata industrial**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-27-1 | Recolha | Toque num monte de sucata, no mapa ou no Modo operacional | Os montes ficam perto de construções antigas. Eles não voltam a aparecer. |
| MT-27-2 | Venda na FERRUM | Venda a sucata no balcão da FERRUM | Só a FERRUM compra sucata, e só pessoalmente. |

**MT-28 — Expansão para outra região**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-28-1 | Compare | Abra Regiões e compare recurso e preço | Cada compra aumenta o preço da próxima em 50%. Escolha pelo recurso que falta. |
| MT-28-2 | Use a região nova | Coloque uma extratora numa região comprada | Leve o recurso à fábrica por esteira. Ou monte a linha lá mesmo. |

**MT-29 — Seleção, cópia e mercado**

| ID | Etapa | Instrução | Ajuda |
|---|---|---|---|
| MT-29-1 | Selecione um trecho | Use Selecionar e arraste sobre duas ou mais estruturas | A seleção pega tudo dentro da área. |
| MT-29-2 | Copie | Use Copiar, posicione e confirme | A cópia gasta os mesmos materiais de uma construção nova. |
| MT-29-3 | Compare preços | Abra o Mercado e veja qual produto paga melhor | Vender muito do mesmo item baixa o preço dele por um tempo. |

### 8.2 Regras de oferta
- O tema é registrado no primeiro contato e oferecido uma única vez, com **Aprender** e **Depois**. "Depois" o deixa na Central.
- Só aparece quando não há etapa do roteiro principal nem outro tema em curso, com o painel fechado e sem construção em andamento.
- Nada é oferecido durante apagão, sobrecarga ou máquina parada por desgaste. MT-07 e MT-23 tratam dessas situações e são exceção.
- Num save anterior a este recurso, o que o jogador já usa vai direto para a Central, sem oferta.
- Pela Central, um tema já encontrado pode ser feito a qualquer momento; o roteiro principal espera no lugar em que está.

## 9. Central de treinamento (decisões 16 e 31)

- Entrada pela engrenagem, no lugar da Escola industrial, cujas 17 lições e práticas em cópia são reaproveitadas.
- Lista por capítulo e por microtutorial, com estados: não vista, em andamento, concluída, pulada, não aplicável.
- Revisar não altera o progresso principal, a fábrica nem a economia: a prática ocorre em cópia no Modo Teste, descartada na saída, sem recompensa.
- Tópicos ainda não desbloqueados aparecem só com o nome da tecnologia. Nenhum texto menciona o mistério.

| Lições atuais da Escola | Destino |
|---|---|
| Tela, coleta, construção | C01 a C03 |
| Do minério ao ferro; mineração e esteiras | C03 e C04 |
| Depósitos, braços e filtros | C05, C09 e MT-03 |
| Primeiro contrato; empresas e reputação | C06, C10, MT-18 a MT-20 |
| Eletricidade e apagões | C09, MT-05 a MT-07 |
| Dividir, unir e cruzar | MT-01 e MT-02 |
| Madeira e montagem; aço, fios e peças; água, petróleo e gás | MT-08 a MT-10, MT-14 a MT-17 |
| Seleção; venda e expansão; veículos e drone; salvar | MT-24 a MT-29, C11 |

**Na implementação (0.3.120):**
- Três abas: Capítulos, Avançados e Aulas. As 17 aulas continuam completas, com busca; cada capítulo aponta para as suas.
- Um capítulo pulado ou não visto é feito na partida real, enquanto o roteiro principal espera. Rever um capítulo concluído usa a prática em cópia.
- Desistir de uma retomada nunca piora o que já estava concluído.
- O treinamento pode ser posto em pausa a qualquer momento depois da primeira etapa.

## 10. Necessidades técnicas do motor de treinamento

### 10.1 Situação atual que condiciona o trabalho
- O progresso é um índice de 0 a 20 (`trainingStep`), com posições fixas usadas em vários pontos da interface.
- A verificação roda a cada 500 ms; o núcleo não emite eventos de produção, venda ou construção.
- O cartão do objetivo **some no Modo operacional** (`body.visitMode`), onde acontecem comércio, depósito e manutenção.
- A exceção de acesso ao depósito dependia de `trainingStep`. Foi retirada na 0.3.112 (N14).

### 10.2 Requisitos
| ID | Necessidade | Critério |
|---|---|---|
| N01 | Roteiro como dados: ID, ordem, versão, textos por dispositivo, alvo, validação | Nenhum índice fixo na interface |
| N02 | Máquina de estados: bloqueada, ativa, concluída, reconhecida, pulada, não aplicável | Validação idempotente; recarregar não perde nem duplica |
| N03 | Eventos ou contadores do núcleo para construção, produção, venda, entrega, energia e serviço | Mesmo resultado com jogo acelerado ou recarregado |
| N04 | Contagem inicial por etapa, gravada no save | Etapa com estoque prévio não trava nem avança errado |
| N05 | Campo de save novo e opcional | Saves antigos abrem; formato validado; nada dentro de `core` |
| N06 | Migração do progresso antigo (seção 10.3) | Testada em cópias |
| N07 | Detecção do dispositivo ativo | Troca texto e ícone na mesma etapa |
| N08 | Cartão compacto no mapa **e** no Modo operacional | Não cobre controles em 360×640 nem na horizontal |
| N09 | Calculador de posições (seção 5) com plano B | Todos os mapas de teste com caminho até o fim |
| N10 | Fantasma, percurso, setas 1 e 2, marca no chão, seta fora da tela | Forma e texto, além da cor |
| N11 | “Ir até” genérico para as seis empresas, depósitos e máquinas | Reposiciona o jogador diante do alvo |
| N12 | Ajuda por inatividade e por erro | Tempos centralizados |
| N13 | Exploração livre e retomada entre capítulos | Botão Continuar treinamento sempre disponível; pular capítulo com revisão posterior (P5) |
| N14 | Fim da exceção do depósito (decisão 26): remover `training` da interface e do núcleo | Fora do alcance, transferência recusada em qualquer fase |
| N15 | Central de treinamento e cenários prontos no Modo Teste (CT-01, CT-02) | Campanha idêntica antes e depois |
| N16 | Gatilhos dos microtutoriais, com adiar e não repetir | Um por vez, nunca durante crise ou outro tutorial |
| N17 | Cutscene no motor, ignorável | Sem recurso externo pesado; quadro estável no celular |
| N18 | Registro local de dúvidas para o teste com iniciantes | Sem envio de dados; exportação manual |
| N19 | Preços, quantidades e receitas lidos do jogo dentro da instrução | Nenhum valor econômico copiado no roteiro |
| N20 | Rotação da câmera no mapa por botão direito e Q/E (P1) | Só no mapa: no Modo operacional, E continua sendo Interagir |
| N21 | Coleta contínua ao manter pressionado (P2) | Mesmo rendimento por unidade e mesma jazida; ritmo definido na implementação, sem vantagem econômica sobre os toques |

### 10.3 Migração do progresso atual
| Etapa atual | Situação | Novo ponto de entrada |
|---|---|---|
| 0–1 | Câmera | C01 |
| 2–5 | Coleta | C02, com o que já foi coletado |
| 6–10 | Fornalha e primeiro ferro | C03 |
| 11–18 | Reserva, engrenagem, mineradora, esteiras | C04 |
| 19 | Entrega da TIMBER | C05 ou C06, conforme o pedido |
| 20 (concluído) | Tutorial terminado | Conclusão preservada (P6); capítulos novos oferecidos na Central, sem obrigar |

O índice só sugere o ponto; o estado real do mundo decide. Pedido da TIMBER aceito ou pago nunca é refeito.

### 10.4 Testes automatizados afetados
Dependem do tutorial atual e precisarão ser adaptados, não removidos: em `tests/`, `lab3d-lumberyard`, `lab3d-save-transfer` e `lab3d-training`; em `laboratorio-3d/tests/`, `atlas`, `campanha-sem-loja`, `eter-story`, `fabricacao-manual`, `infin`, `nexus`, `primeira-entrega-timber`, `recompensas-salvas`, `vertice` e `village-roads`.

## 11. Riscos

| ID | Risco | Tratamento proposto |
|---|---|---|
| R1 | **Defeito do jogo:** rota automática que vira exatamente na boca da subterrânea é aceita, mas os itens param. Reproduzido na 0.3.106 | Corrigido na 0.3.107, em tarefa isolada (P9): a rota é recusada e o planejador procura outra |
| R2 | Mapas sem rota até a Expedição (13 de 200) | Plano B, testado |
| R3 | Instrução invisível no Modo operacional | N08 antes de C02 |
| R4 | Coleta manual repetitiva: cerca de 650 toques no total | Observar com iniciantes. Coleta contínua (P2) reduz o esforço sem mudar o balanceamento |
| R5 | Esperas em C08 a C10 | Liberar exploração durante a espera e mostrar quanto falta |
| R6 | Jogador vende ou gasta material reservado | Validação por contagem e retorno só à coleta necessária |
| R7 | Oferta regular demora em C10 | Mostrar contagem; etapa opcional |
| R8 | Regressão em saves no meio do tutorial antigo | N05 e N06, com cópias de saves reais |
| R9 | Mudança de preços ou receitas invalida o texto | Ler valores do jogo e repetir a simulação a cada mudança de economia |
| R10 | Viabilidade econômica de C11 | Resolvido: simulada em 25/12/2026, sem conceder nada (seção 4.6) |

## 12. Decisões P1 a P10

Aprovadas pelo proprietário em 25/12/2026, ainda não implementadas. Não há decisão de roteiro em aberto.

| ID | Tema | Decisão aprovada | Onde se aplica |
|---|---|---|---|
| P1 | Câmera no mapa | Girar com o botão direito do mouse e com as teclas Q/E | G03, C01-03, N20 |
| P2 | Coleta manual | Coleta contínua ao manter pressionado, preservando o balanceamento | G04, C02, N21 |
| P3 | Região Florestal | Compra opcional | C10-06 a C10-12 |
| P4 | Pesquisa prática | Fica no microtutorial MT-12 | C10-04, MT-12 |
| P5 | Pular | Pular capítulo, com revisão posterior | Seção 2, regra 9; N13 |
| P6 | Tutorial antigo concluído | Conclusão preservada; novas lições oferecidas na Central | Seção 10.3, N06 |
| P7 | Cutscene | 25 a 35 segundos, quatro planos, ignorável desde o início | Seção 3, N17 |
| P8 | Ajuda por inatividade | 8, 20 e 45 segundos | Seção 2, regra 5; N12 |
| P9 | Defeito das subterrâneas (R1) | Corrigir em tarefa isolada, antes de implementar C04 | R1 |
| P10 | Teste com iniciantes | Pelo menos cinco, representando toque, mouse e controle | Seção 13 |

## 13. Teste com iniciantes (decisão 33)

Pelo menos cinco iniciantes, representando toque, mouse e controle (P10). Cada pessoa joga desde a cutscene, sem orientação externa. Registrar por etapa: tempo, ajudas abertas, erros por código e abandono. C11 é a prova de autonomia. Etapa que gerar a mesma dúvida em duas pessoas é revista e testada de novo. A aprovação definitiva depende desse resultado, não da simulação.
