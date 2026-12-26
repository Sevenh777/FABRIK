# FABRIK Agro · LAB 0.1.126

Protótipo independente, pensado como possível expansão do FABRIK 3D no futuro. Não é DLC integrada, e não ativa nenhuma função no jogo oficial.

## Jogar

A partir da 0.1.104, a nova Carreira usa ?modo=carreira e save independente .career; o Sandbox permanece no endereço original. Links antigos inclusive os de Campanha, Rios e Cooperativo abrem o Sandbox e usam somente o save `fabrik.agro.lab.save.v1.sandbox` e seu backup. Os progressos legados são preservados sem migração ou sobrescrita. As seções de versões anteriores são histórico de desenvolvimento, não modos atualmente disponíveis.

Abra `laboratorio-agro/index.html` por HTTP. **Meu campo** enquadra o campo inicial (8×8). Toque nele e use o trator para arar e semear. Depois da maturação, use a colheitadeira, leve o trigo à grade amarela e descarregue para ensacar no estoque. Use o volante e a barra no toque ou WASD/setas no teclado, Espaço para o implemento e E para descarregar. Em **Caminhar**, arraste para olhar e use o analógico para andar. **Empresas** localiza os oito pontos da malha rodoviária. **Demarcar** permite criar outros campos.

## Fronteira com o FABRIK 3D

- Geografia: mapa de 192×192 do FABRIK 3D, exportado com semente reproduzível para estabilizar este primeiro laboratório. Mantém terreno, água, vegetação, estradas, empresas e pontos de referência. A FERRUM e a TIMBER mantêm os prédios existentes e ganham dois balcões para o teste da moenda. As outras empresas continuam como cenário, sem contratos ou comércio. O mapa não é sorteado a cada partida.
- Runtime: módulos agrícolas e visuais compartilhados sem importar o núcleo de fábrica, economia, receitas, eletricidade, esteiras, moto, drone ou tutorial industrial. `tools/export-map.mjs` usa a geração original apenas fora do jogo, no momento de gerar o mapa.
- Persistência: `fabrik.agro.lab.save.v1`, vinculada ao mapa e separada de todos os saves FABRIK. Sem importação automática. Seu progresso anterior fica no teste de Agricultura anterior.
- Hospedagem: `tools/package-preview.mjs` coleta apenas a árvore de dependências necessárias; não publica a página 3D industrial. O código e os arquivos do `main` não são alterados.

## Testes

Com Three.js 0.160.1 disponível no ambiente de desenvolvimento, execute `node --test laboratorio-agro/tests/*.mjs` desde a raiz. Use `node --experimental-vm-modules laboratorio-agro/tools/package-preview.mjs <dist> <pasta-three-0.160.1>` para montar a prévia com Three.js local.

### Trator

Use **Trator** para condução livre. Acelere/ré com ↑/↓ (W/S) e esterçe com ←/→ (A/D). **Câmera** (C) alterna entre a cabine e uma visão externa; arraste para olhar. **Caçamba** (Espaço na condução livre) levanta o carregador. A caçamba é visual neste protótipo; arado e semeadeira continuam disponíveis ao inspecionar um campo. O trator estacionado volta na posição salva. O modelo usa geometria low poly agrupada e rodas, carregador e volante articulados.

### Colheitadeira

Inspecione um campo e escolha **Colheitadeira**. Na cabine ou em terceira pessoa, use ↑/↓ para acelerar e dar ré, ←/→ para esterçar e Espaço para baixar a plataforma. O molinete gira em trabalho. A largura modelada da plataforma é usada no corte: só o trigo maduro atingido no avanço vai para o tanque. O eixo traseiro esterça. Tanque cheio ou marcha à ré não cortam. A indicação da grade aponta a direção da descarga; pare sobre ela e descarregue. A máquina trabalha no campo e na cabeceira próxima, sem alterar outros talhões.

Referências de funcionamento: [John Deere — como uma colheitadeira funciona](https://edge.machinefinderpro.deere.com/ww/en-US/faq/how-combine-harvesters-work) e [CLAAS — plataforma CONVIO](https://www.claas.com/en-us/agricultural-machinery/combine-harvesters/convio).

### Controles e tela cheia

Trator livre, trator trabalhando no talhão e colheitadeira usam a mesma conversão de direção em `vehicle-controls-001.js`: ← e → são sempre os lados do motorista. A câmera não altera o sentido da direção. O navegador recebe o pedido de tela cheia a partir do primeiro gesto real sem bloquear o comando. Quem sair de tela cheia pode voltar pelo botão **Tela cheia**. O manifesto solicita a abertura em tela cheia quando o navegador oferece instalação. Sem serviço em segundo plano e sem alteração de saves.

### Volante e barra de aceleração no toque

Gire pelo aro ou deslize no miolo do volante à esquerda. A barra à direita é progressiva: acima do meio, frente; abaixo, ré. Use os dois dedos simultaneamente. Ao soltar o volante ele centraliza; ao soltar a barra ela volta ao neutro e o veículo freia. A caminhada usa um analógico separado e o teclado continua disponível para dirigir.

### Estados visuais da lavoura

Solo neutro claro, arado escuro com sulcos largos e semeado com linhas finas e marcas de grão. A textura responde imediatamente à passada do implemento, inclusive num campo parcialmente trabalhado. Depois de concluir a semeadura, o relógio salvo do campo avança por broto (8 s), crescimento médio (20 s), crescimento total (32 s), amadurecimento (44 s) e pronto para colher (60 s). A colheita só é liberada no último estágio. O painel do campo mostra o nome da etapa, o tempo restante e uma legenda. Não há nova mecânica de fertilizante ou estações.

Os dois tratores e a carretinha não usam a malha de colisão dos enfeites, árvores, jazidas ou prédios antigos importados do mapa. Só os objetos sólidos do próprio Agro usam o cadastro `agroSolids`. Os perímetros reservados do mapa continuam valendo para demarcar, mas não bloqueiam a direção. Limites do território e rios sem passagem continuam sendo restrições do terreno. Colisão com objetos próprios do Agro, como a moenda, continua ativa. Caminhada e colheitadeira não mudaram.

### Analógico a pé

Em **Caminhar**, arraste o analógico da esquerda para se mover, inclusive na diagonal. Quanto mais afastado do centro, mais rápido você anda. Arraste a visão com o outro dedo; **Inspecionar** continua no lado direito. Ao soltar o analógico, a caminhada para. WASD e setas do teclado permanecem ativos; nenhum controle dos veículos foi substituído nesta versão.

### Descarga na borda

Não é preciso estacionar o corpo da colheitadeira em cima da grade. Pare com a grade ao alcance do tubo: o contorno verde confirma que a descarga está disponível. O painel aponta a grade, informa quando é preciso parar e distingue tanque vazio de estoque cheio. Uma descarga parcial não perde o trigo que não coube.

### Ajudantes por campo

Abra **Ajudantes** no menu ou pelo painel do campo. **Começar safra automática** já usa trigo, o trator para arar e semear e a colheitadeira para colher e entregar. Os detalhes de cultivo e máquinas ficam em uma seção opcional. A lista de etapas destaca a atividade em curso e mostra o tempo de maturação. Use **Acompanhar no mapa** para ver os veículos ou **Pausar ajudantes** para parar. O laboratório cadastra trigo, canola, milho e uma máquina de cada tipo; cada máquina executa um campo por vez. Há um modo avulso e um roteiro que compartilham as mesmas máquinas. Não há contratação, custos ou consumo de sementes nesta etapa.

Inspirado nas [faixas e cabeceiras dos ajudantes de Farming Simulator 25](https://www.farming-simulator.com/newsArticle.php?news_id=573), o Agro combina passadas alternadas e um ciclo persistente: solo → arado → semeadura → maturação no mesmo relógio da cultura → colheita → doca → novo arado. Reutiliza o corte, os limites do tanque e a grade da partida manual. O tanque mantém sua capacidade e exige viagens para descarregar. Neste teste a doca não tem limite de jogo, e o trigo fica lá até que você decida ensacar. O save atual abre normalmente os saves anteriores; para voltar a uma versão que ainda limita a doca, ensaque o excedente na 0.1.9 primeiro. Não há processamento com o jogo fechado.

O plano e as posições são salvos; passadas são retomadas das células já processadas, sem voltar fases nem duplicar cargas. Assumir uma máquina manualmente pausa a automação. Trajetos impossíveis aparecem como bloqueados e não atravessam a restrição para concluir o trabalho. As manobras dos ajudantes ainda são simplificadas, não reproduzem toda a física da pilotagem manual.

### Roteiro de campos

Abra **Ajudantes → Trabalhar em vários campos**. Escolha o primeiro campo, toque na semente e faça o mesmo com o segundo. Se só existir um campo, **Criar outro campo** leva você ao mapa e traz de volta a escolha da semente. Confira a ordem e toque em **Começar trabalho**. Cada campo tem **Mudar** para escolher outra semente ou abrir as opções de tarefa e ordem. Em **Mais opções** é possível repetir a fila. Iniciar um roteiro pausa a automação avulsa; assumir um veículo manualmente pausa o roteiro.

Exemplo: campo 1 para trigo e campo 2 para canola. O trator ara e semeia o primeiro e, por padrão, parte para o segundo. A colheitadeira segue sua própria posição na fila: aguarda maturação, colhe, faz as viagens à doca e só então parte para a próxima parada. Em “aguardar a colheita”, o trator estaciona e espera a entrega final antes de seguir. Os veículos se deslocam pelas coordenadas do mapa e verificam terreno e obstáculos; não saltam entre talhões. Um acesso impossível é sinalizado em vez de atravessar o obstáculo. As manobras continuam simplificadas neste laboratório.

Cada cultura tem um visual e tempo experimental de maturação: trigo 60 s, canola 72 s, milho 90 s de jogo. As docas não têm limite de jogo e mantêm os grãos separados por cultura, inclusive ao ensacar. O save continua local: partidas antigas inicializam cultura e estoques legados como trigo; os saves novos preservam fila, posições, culturas e progresso. Ao reabrir, as rotas são recalculadas e o trabalho é retomado sem apagar as passadas concluídas. Não progride com o jogo fechado. O formato novo é lido na 0.1.10 em diante; mantenha uma cópia do save antigo se pretender voltar de versão.

### Avião agrícola

Abra **Avião agrícola → Decolar**. O avião acelera na pista antes de subir. No toque, um analógico vira e regula a potência; o outro sobe e desce. Solte os analógicos para manter a direção e a potência escolhidas. **Trocar analógicos** inverte os lados, e **Câmera** alterna cabine e visão externa. Com teclado: A/D para virar, W/S para altura, Q/E para potência, C para câmera, Espaço para adubo e L para decolagem ou pouso assistido.

O bocal solta **adubo** quando o avião faz uma passagem baixa com as asas niveladas sobre plantas em crescimento. O painel do campo mostra as células adubadas. Ao cobrir metade do campo, a safra amadurece até 15% mais cedo. Repetir sobre as mesmas células não acumula o efeito; a cobertura zera depois da colheita. O tanque de adubo não tem custo nem limite nesta fase. Não há pragas ou pesticidas nesta versão.

Para o **Pouso assistido**, volte baixo e alinhado ao começo da pista. Você também pode descer manualmente em terreno livre. Pare no chão para **Sair do avião**. Se bater ou cair na água, o avião é recuperado automaticamente na pista. Em um pouso fora da pista ou se ficar preso no chão, toque em **Voltar à pista**. A recuperação só reposiciona o avião: não reinicia a partida, não desfaz adubo e não apaga o trabalho das outras máquinas. A pista usa área livre sem apagar campos, estradas ou jazidas. Posição, adubação e preferência de analógicos ficam no save local. O voo é arcade e roda apenas com o jogo aberto. O avião tem 15 lotes de malha e 1.540 triângulos no modelo, fora as marcações da pista e as partículas.

### Teste da primeira moenda

Abra **Empresas → Como conseguir a primeira moenda**. O guia mostra os valores do seu save e abre o balcão certo com **Ir à FERRUM** ou **Ir à Loja agrícola**. O botão **Inventário** também mostra saldo, minério, chapas, sacos de grãos, farinha e situação da moenda. Cada partida recebe uma vez R$ 700 e 6 minérios de ferro; não há mineração ou frete obrigatório nesta etapa.

1. Localize a **FERRUM** e toque na marca ao lado da estrada. Os 6 minérios dão 3 chapas de aço imediatamente.
2. Na **Loja agrícola**, instalada provisoriamente no ponto da madeireira, compre a moenda pronta por R$ 600 ou encomende por R$ 240 + 3 chapas. A encomenda fica pronta em 10 s de jogo e precisa ser retirada.
3. Toque em um campo e escolha **Instalar moenda neste campo**. A moenda ocupa uma célula livre perto do talhão. Ensaque trigo na doca e moa lotes de 8 unidades durante 6 s. A loja paga R$ 48 por 8 trigos. A farinha vale R$ 10 por unidade e só é vendida quando chega de caminhão.

A venda é no mesmo balcão da loja, sem expedição. O saldo de teste, as cargas, a encomenda e o processamento ficam no save do Agro. Não há fábrica industrial, receitas industriais reais, minério condicionado à extração ou sistema de contratos neste protótipo. Nada é automaticamente comprado ao abrir o jogo.

### Primeira entrega de farinha

Depois de fazer farinha, toque em **Levar farinha no caminhão** na moenda ou **Caminhão** no menu. O caminhão de teste aparece perto da moenda na primeira vez e mantém a posição nas próximas. Encoste, pare e toque em **Carregar farinha**. A caçamba leva até 32 unidades. Siga o minimapa até a loja da madeireira, pare perto do balcão e toque em **Entregar farinha**. O pagamento só entra nesse momento. A loja continua aceitando trigo ensacado pelo balcão, mas o botão de vender farinha sem viagem foi removido.

Depois da primeira entrega manual, **Salvar e repetir rota** usa o caminho que foi dirigido. O mesmo caminhão volta à moenda, espera surgir farinha, carrega e entrega novamente. Não transporta nada com o jogo fechado. **Pausar rota** devolve os controles; para retomar, pare perto do trajeto. Uma obstrução pode interromper o percurso sem perder carga ou atravessar o obstáculo. Posição, carga, saldo e trajeto ficam no save. A primeira versão testa um caminhão, uma moenda, uma loja e um produto, sem diesel, filas de doca ou frete industrial. A condução automática usa manobras simplificadas.

### Trator pequeno e carretinha

**Trator pequeno** é o veículo inicial de teste: menos velocidade, manobra mais curta, câmera de cabine e câmera externa. A carretinha de um eixo começa engatada, acompanha o trator e fica no lugar quando você desengata parado. Para reengatar, aproxime o engate de ré e alinhe a lança. Sem a carretinha, o trator pequeno pode **Arar faixa estreita** e **Semear faixa estreita** perto de um campo. O trator existente e os ajudantes mantêm as funções anteriores.

Para o teste de grãos, estacione a carretinha ao lado do tubo da colheitadeira. Pare a colheitadeira e toque em **Descarregar na carretinha**. A carga aparece no veículo e sai do tanque da colheitadeira sem passar pela doca do campo. A carretinha leva até 24 unidades de trigo. Em **Voltar ao trator pequeno**, leve a carga até a moenda e toque em **Despejar na moenda**. O trigo fica disponível para moer. Neste teste, a transferência é com as duas máquinas paradas e só para trigo; a doca continua funcionando para os ajudantes e para as outras culturas. Posição, engate e carga são guardados no save.

### LAB 0.1.19: primeiro pedido da Loja Agrícola

O botão **Primeiro pedido** abre a oferta de entrega de 8 sacas de farinha. O guia mostra uma ação por vez, aproveitando o que o jogador já plantou, moeu ou carregou. Somente vendas manuais no balcão, com o caminhão parado, contam; o preço normal de R$ 10 por saca é mantido. As entregas podem ser parciais. O progresso fica no mesmo save, sem zerar estoques de partidas antigas. Uma rota existente pode ser retomada depois do pedido; o jogo não liga o piloto automático por conta própria.

### LAB 0.1.20: tela de veículos

No mapa, **Veículos** reúne o trator pequeno, o trator grande, a colheitadeira, o caminhão e o avião agrícola. Se houver mais de um campo, a colheitadeira pede que o jogador escolha onde usar a máquina. Caminhão e avião mostram por que estão indisponíveis quando falta moenda ou pista. Os atalhos de contexto do campo, da moenda e do pedido continuam funcionando. Nenhum veículo, controle ou save foi alterado.

### LAB 0.1.21: reservas antigas não travam os veículos

A verificação de solo dos veículos não usa áreas reservadas, grade, jazidas ou volumes de cenário do mapa industrial como bloqueios de movimento. Caminhão, colheitadeira e avião em solo seguem a mesma regra já usada pelos tratores. As verificações de água sem estrada, bordas e obstáculos reais do Agro permanecem, assim como as regras de demarcação, montagem de pista e os limites de trabalho dos campos. O trator pequeno indica o motivo quando algo bloqueia o veículo ou a carretinha. Não há mudança no formato dos saves.

### LAB 0.1.22: trechos de lama e atolamento

Cinco trechos do mapa atual recebem poças, marcas escuras e placas **LAMA**. O caminhão pode atolar se perder embalo no miolo; o peso piora o efeito. O trator pequeno pode atolar com pelo menos 12 unidades de trigo na carretinha. Sem carga pesada, a lama só reduz a tração. Para sair, endireite o volante e segure a ré. O lado seco continua transitável; a rota automática do caminhão reduz a velocidade sobre a lama. Para localizar um trecho, abra **Veículos → Mostrar lama perto da fazenda**. Não há mudanças nas estradas salvas, na carga nem no FABRIK industrial.

### LAB 0.1.23: atola de verdade, sem placas

As poças e os sulcos continuam visíveis, sem placas, postes ou marcadores no minimapa. O caminhão e o trator pequeno com carga pesada podem parar completamente no miolo mesmo se entrarem acelerando. As rodas continuam patinando, mas o veículo não avança, e o chassi afunda um pouco. A ré recupera a tração. Se um caminhão atolar na rota automática, a rota pausa e preserva a carga para o jogador tirar o veículo da lama. A faixa seca continua transitável.

### LAB 0.1.24: Ford Ranger Raptor

**Veículos → Ford Ranger Raptor** mostra a picape no pátio da Loja Agrícola antes da compra. A ficha pede o primeiro pedido de farinha concluído, 192 sacas entregues pelo caminhão (contadas desde esta versão), três viagens manuais descarregando pelo menos 24 sacas cada e R$ 3.000 do saldo da fazenda. A rota automática contribui para as 192 sacas e gera receita, mas não substitui as três viagens manuais. Compra e chaves ficam no save; a picape fica no pátio até ser retirada.

Modelo procedural em Three.js: grade com FORD em relevo, placa RAPTOR, faróis em C, caçamba aberta, cabine dupla, pneus AT, amortecedores animados e quatro rodas que acompanham o solo. Câmeras interna e externa. Direção pelo volante virtual ou teclado; botão **Tração** ou tecla **T** alterna 2H, 4A, 4H e 4L. Pare e solte o acelerador para entrar ou sair de 4L. O GPS local aponta um vau e um trecho de pedras. A picape não atola: 2H perde tração na lama, 4A redistribui sob demanda, 4H divide entre eixos e 4L privilegia força e controle. Água funda e objetos sólidos permanecem como limites. Nenhuma mudança nos outros veículos.

Referências: [Ford Brasil, ficha da Ranger Raptor](https://www.ford.com.br/picapes/ranger-raptor/raptor-4wd-at/) para 397 cv, 583 Nm, 10 marchas, pneus e imersão de 850 mm; [Ford Brasil, modos de tração](https://www.ford.com.br/picapes/ranger-raptor/performance/); [Ford, dados de lançamento](https://www.fromtheroad.ford.com/br/pt/articles/2023/ford-lanca-a-ranger-raptor--a-picape-mais-rapida-e-capaz-do-merc) para 0–100 em 5,8 s. O limite de 180 km/h é de gameplay, não uma especificação homologada. Simulação simplificada e escalada ao mapa.

### LAB 0.1.25: caixas de roda da Ranger Raptor

Forros internos curvos fecham a vista através dos quatro para-lamas sem tampar a abertura livre para o pneu. A base dos vidros laterais também ganhou acabamento. A suspensão continua animando as quatro rodas independentemente; tração, condução e compra não mudaram.

### LAB 0.1.26: implementos físicos e troca automática

O arado de três aivecas e a semeadeira de quatro linhas são modelos Three.js independentes, com chassi, engate, apoios e discos/rodas que acompanham o trabalho. Os dois tratores têm peças próprias, nos pátios próximos ao campo inicial. Abra **Veículos → Pátio do trator pequeno/grande** para localizar. Dê ré, alinhe a traseira, pare e toque em **Engatar**. Para trabalhar, baixe o implemento e avance pelo campo. Levante antes de desengatar. A carretinha do trator pequeno usa o mesmo engate e precisa ser desengatada para montar outra peça. Equipamentos estacionados e engates persistem no save; ao reabrir, trabalham só depois de baixados novamente.

O ajudante do trator grande vai ao pátio antes de arar ou semear, alinha, dá ré, para e engata. Quando muda de tarefa, guarda a peça antiga e busca a outra, sem trocar por teleporte. A rota pausa no acesso se um objeto bloquear a manobra. A colheitadeira e a carga da carretinha não mudaram.

### LAB 0.1.27: GPS na multimídia, 4×4 simples e circuito off-road

**Destino** escolhe a pista de pedras, travessia rasa do rio ou circuito. Na primeira pessoa, a tela 3D da multimídia mostra o mapa com linha azul, carro, rio e destino. A rota é calculada pelo mapa do jogo, contorna água funda e recalcula se o jogador se afasta. Não dirige sozinha. **4x4** liga ou desliga sem percorrer quatro modos. Saves com modos antigos 4A ou 4L abrem com 4x4 ligado.

**Faróis** acende a luz dianteira; lanternas de ré e freio respondem aos comandos. **Freio** e **Freio de mão** funcionam ao segurar. No jogo, frear e acelerar em 4x2 prende a picape e faz as rodas traseiras patinarem. O freio de mão trava a traseira; em movimento, combina a orientação do veículo com a inércia lateral para permitir a derrapagem. No teclado: B freia, Espaço aplica o freio de mão, H liga os faróis, T troca a tração e G abre os destinos.

O **Circuito off-road** tem acesso separado da estrada, rampa de terra e ondulações com a mesma altura para o terreno visual e as rodas. O mapa mostra a área por **Veículos → Ver circuito off-road**. Essa área é de teste; nenhuma alteração no FABRIK industrial.

### LAB 0.1.28: pista de motocross distante, GPS visível e terra nas rodas

A pista foi transferida da vizinhança da fazenda para uma faixa de mapa perto da borda. O traçado grande tem três rampas de terra, costelas, pedras alternadas, curvas e um trecho inclinado de lado para exercitar as rodas de forma independente. O terreno visual e a suspensão usam a mesma altura. Circuito e trajeto não substituem fazendas, recursos ou estruturas. Abra **Veículos → Ver circuito off-road** para localizar a pista.

Foi corrigida a posição do olho na cabine: o encosto de cabeça e a moldura cobriam trechos da multimídia antiga. A linha azul agora aparece na própria tela da Raptor, no mini-GPS e no solo quando o destino está ativo. **Destino → Circuito off-road** confirma a escolha antes do cálculo e sinaliza caso não exista rota livre. O GPS vai até a entrada, não completa a volta pelo jogador.

Pneus jogam terra para trás durante a aceleração em terra; o efeito tem quantidade limitada e não aparece dentro do rio. A Raptor passa a chegar a 220 km/h no jogo, com 0–100 em cerca de 4,8 s na simulação. São ajustes de jogabilidade, não especificações reais.

### LAB 0.1.29 · Saltos e looping da Ranger Raptor

- As rampas podem lançar a Raptor com as quatro rodas livres. Em voo, a picape conserva a trajetória e cai sob gravidade; o pouso comprime a suspensão e reduz parte da velocidade. Devagar, ela acompanha a superfície normalmente.
- Duas rampas, novas ondulações e pedras no circuito. Use **Destino → Entrada do looping**, siga as setas no chão e acelere em linha reta. A guia segura a picape no looping; os controles comuns voltam na saída paralela.
- O áudio do motor é sintetizado em tempo real, não é gravação do veículo: inclui carga, RPM, trocas de marcha, turbo e ruído de rodagem. **Som ligado** permite silenciar.
- Saves mantêm o formato anterior. Se o jogo salvar em pleno salto ou looping, reabre no último ponto apoiado. Não altera o FABRIK oficial.

### LAB 0.1.30 · Velocidade calibrada da Ranger Raptor

- A conversão usa a distância entre eixos: 2,584 células no modelo equivalem a 3,270 m. Antes, 60 km/h no painel moviam a Raptor cerca de 4,9 células/s; agora precisa percorrer cerca de 13,2 células/s para marcar 60. Painel, GPS e áudio compartilham a conversão.
- A velocidade física máxima subiu de 18 para 32 células/s, equivalente a 146 km/h nessa escala. A antiga marca de 220 km/h não correspondia ao deslocamento. O pedal mantém controle em baixa e a direção é menos sensível em alta.
- A câmera abre o ângulo suavemente ao acelerar. A versão não modifica a escala do mapa, o formato do save ou os outros veículos.

### LAB 0.1.31 · Agro sem o som da Raptor

O áudio experimental da Raptor e seu botão foram removidos. Física, velocímetro, controles e saves não mudaram.

### LAB 0.1.32 · Saltos e looping sem impulso artificial

- O salto usa o ângulo do lábio da rampa e a velocidade que a Raptor traz. A força do pedal altera a aceleração antes do salto; no ar, não há tração. Inclinação, gravidade e suspensão controlam decolagem e aterrissagem. A terra áspera limita a velocidade nas aproximações das rampas, sem reduzir a máxima na estrada.
- O looping não completa a volta sozinho. A Raptor pode subir e voltar com pouco embalo, ou perder contato e cair se frear ou sair da faixa. Com velocidade suficiente, a inércia pode completar o percurso. O modelo usa gravidade e contato simplificado, não simulação mecânica completa.
- O áudio continua removido. Não há mudanças no formato do save.

### LAB 0.1.33 · Dinâmica da Raptor

O modelo da picape e a pista continuam no Three.js. A Raptor usa um chassi rígido com massa simulada de 2.480 kg, centro de massa, inércia angular, quatro suspensões por raycast, aderência por superfície, freios separados e colisões contínuas. As rodas só geram tração quando encontram apoio. Não há animação de salto, rotina que vire a Raptor sozinha ou trilho que determine sua posição no looping. A malha de aço renderizada e a malha física têm os mesmos triângulos; a pista tem bordas inclinadas que ajudam a conter o veículo por contato. O botão **Recuperar picape** exige que ela esteja parada.

O motor é um modelo de força longitudinal, não uma simulação de caixa de câmbio, deformação de pneus ou dinâmica de fluidos. As outras máquinas, controles, compras e formato do save não mudaram. Não foi reintroduzido áudio. A condução anterior continua disponível com `?fisica=classica`.

Para testes em Node, instale `three@0.160.1` e `@dimforge/rapier3d-compat@0.19.3` no `node_modules` do repositório e execute `node --test laboratorio-agro/tests/*.mjs`. Para o pacote do Site, informe a pasta do pacote Rapier como quarto argumento de `tools/package-preview.mjs` (a versão é fixada no HTML); o módulo WebAssembly é empacotado localmente e é carregado só ao entrar na Raptor. A licença Apache 2.0 fica em `licenses/RAPIER.txt`.

### LAB 0.1.34 · Pedais e comportamento da Raptor

- Massa do chassi no jogo: 3.050 kg. Maior inércia de arfagem e recalibração da suspensão; gravidade normal e sem impulso de rampa. O esterçamento máximo a baixa velocidade passa de 0,49 para 0,69 rad (28° → 40°), reduzido progressivamente em velocidade.
- Aceleração só para frente. O segundo pedal freia proporcionalmente e engata a ré ao ser mantido perto do topo após a picape parar. Soltar cada pedal zera seu comando. No teclado, ↑/W acelera, ↓/S ou B aciona freio/ré e Espaço continua sendo o freio de mão. Nenhum controle dos demais veículos foi alterado.
- Comparação isolada com o solver Rapier: trajetória de uma curva de 90° com 35% de acelerador, de aproximadamente 9,46 para 6,23 células. Na primeira rampa, a inclinação de pico no ar passou de cerca de 20° para 17°, com duração similar (0,40 e 0,42 s). Não é uma medição em Android.

### LAB 0.1.35 · Terraplanagem de teste

- **Obras → Demarcar área de teste**: escolha dois cantos de um terreno livre (4×4 a 24×24). A borda fica intacta; estradas, água, plantações, jazidas, conjuntos existentes e seus acessos ficam fora da obra.
- No trator grande, procure a vaga amarela do pátio e pare de frente para a pá. **Engatar pá** monta o implemento frontal, sem alterar o engate traseiro. Baixe a pá para recolher devagar (ou use **Recolher terra**), levante para levar e pare para **Despejar terra**. A capacidade é de seis porções; quando o aterro chega ao limite, sobra terra na concha. A área, os desníveis, a carga e o engate são gravados no save existente.
- O corte e o aterro modificam os vértices dos chunks tocados. O trator grande e a caminhada acompanham o solo; a picape amostra o relevo. Compacto, caminhão, colheitadeira e avião em solo ficam fora da área experimental. Não há nova máquina escavadeira, física de grãos nem alterações no FABRIK 3D oficial.
- Verificação adicional: `node laboratorio-agro/tools/test-earthworks-flow.mjs` inicia o mapa real com DOM/renderizador simulados e percorre as ações até reabrir o save. Não é um teste de renderização WebGL nem de desempenho em Android.

### LAB 0.1.36 · Solo livre e concha granular

- **Obras** agora orienta o uso da pá pelo mapa, sem demarcação. As áreas livres podem ser escavadas e aterradas; rios, estradas, jazidas, plantações, pátios e construções conservam o terreno original. Walking, trator, compacto, carreta, caminhão, colheitadeira e a física da picape consultam a altura local.
- Com a pá frontal engatada no trator grande, **↑/↓** move a lança e **←/→** recolhe ou vira a concha. Soltar o analógico segura a posição; subir a lança sem virar recolhe a concha. No teclado: **I/K** lança e **J/L** inclinação. A escavação exige a borda da pá encostada no solo e pode ser feita avançando ou tocando em **Recolher terra**.
- A concha comporta 72 grãos simulados, cada um representando uma porção de solo. Eles têm gravidade, contato, atrito e velocidade de saída e deixam volume no terreno onde pousam. Grãos sobre piso protegido ou aterro saturado ficam soltos e podem ser recolhidos. O total visual é limitado a 216 grãos, em uma malha instanciada. Não é uma simulação microscópica. O terreno é um mapa esparso de vértices e só as malhas tocadas são atualizadas.
- A edição, os grãos em trânsito/soltos, a pá e seus ângulos ficam no save. As áreas da 0.1.35 conservam seus cortes e aterros no mapa aberto. O código de solo é independente do modelo 3D da pá para reaproveitamento em outros implementos.

### LAB 0.1.37 · Descarga da concha

- O limite de 216 grãos passa a ser compartilhado: um grão na concha pode sempre sair, mesmo se já houver 144 grãos soltos. Ao atingir o limite total, o jogo limita novos cortes, mas permite recolher terra solta. Não se apaga terra para abrir espaço.
- A concha vira mais com a lança levantada, inclusive em subidas, e o limite junto ao chão considera a inclinação do trator e da lança. Recolher a concha continua interrompendo a descarga.
- O formato do save, as áreas protegidas e o FABRIK 3D oficial não mudaram.

### LAB 0.1.38 · Nova partida

- **Nova partida → Começar do zero** inicia no mesmo mapa do laboratório, sem progresso da partida anterior. O jogo pede confirmação e mantém a última partida como cópia local. **Recuperar partida anterior** troca a partida atual pela cópia, também com confirmação.
- Se o navegador não puder gravar a cópia e a troca, a partida atual não é substituída. Saves anteriores permanecem compatíveis. A função não toca no save do FABRIK 3D oficial.

### LAB 0.1.39 · Campanha: da enxada ao trator

A aba **Campanha**, no próprio FABRIK Agro, usa o mesmo mapa e tem progresso local independente do Laboratório livre. **Nova partida** reinicia o modo em que o jogador está, com a mesma proteção da versão anterior.

- Comece com R$ 0, sem veículos ou ajudantes, com ferramentas manuais, acesso a sementes e um talhão de trigo de 4 × 6. Em primeira pessoa, ative a ferramenta e percorra as linhas: arar, semear, esperar e colher. Uma célula colhida dá uma unidade de trigo no saco.
- Leve o trigo a pé até a moenda manual. Cada acionamento da manivela transforma até seis unidades de trigo em farinha, sem transferência remota. Entregue na Concessionária SET7 da cooperativa, a R$ 8/unidade.
- O trator pequeno custa R$ 320; duas safras completas rendem R$ 384. Ele só aparece após a compra. Vá até ele para dirigir, engatar e usar os implementos de preparo e semeadura. Neste primeiro capítulo, a colheita continua manual.
- Fluxo validado no mapa do jogo com DOM e renderização simulados: dois ciclos manuais, venda, compra, entrada e movimento do trator, e reabertura sem alterar o save do Lab livre. Controles e desempenho no Android não foram medidos em aparelho físico.

### LAB 0.1.40 · Primeira safra e encomenda

- Na **Campanha**, o guia abre na primeira partida e acompanha o trabalho real em seis passos: arar, semear, esperar, colher, moer e vender. Na caminhada, mostra a próxima ação, destaca o botão pertinente e aponta no mundo a moenda, loja ou campo. Durante o crescimento, é possível visitar a moenda ou ver um trator de mostruário na loja (sem dirigir).
- Após a primeira venda no balcão, a cooperativa oferece uma encomenda única e opcional: 12 farinhas por R$ 96, mais R$ 48 de bônus. A venda comum continua disponível. Uma primeira safra inteira (R$ 192) seguida da encomenda (R$ 144) cobre o trator de R$ 320 sem colher a segunda safra inteira.
- O estado da encomenda é salvo na Campanha. Saves antigos mantêm saldo, inventário, campo e compras; quem já comprou o trator não precisa fazer o tutorial. O Laboratório livre, o tamanho do campo inicial e a economia dos outros modos não mudaram.

### LAB 0.1.41 · Chegada à fazenda e casa inicial

- Nova Campanha abre com uma cena de dez segundos renderizada no próprio mapa. O caminhão velho encosta, o personagem desce e o para-choque, o capô e a calota se soltam em sequência. É possível pular. A carcaça não é um veículo da frota e fica no recuo, fora da estrada.
- A casa é acessível a pé. Passe pela porta, aproxime-se do mural e pegue a enxada e as sementes para iniciar o tutorial da primeira safra. Quarto e bancada são apenas cenário; dormir, computador e automação ficaram para uma etapa futura.
- Uma partida iniciada antes da atualização continua de onde parou e não recebe a cena obrigatória. Em partidas novas o estágio da chegada persiste; se reaberta durante a cena ela reinicia, e, concluído ou pulado o filme, ele não volta. O modo livre e os campos não mudaram.

### LAB 0.1.42 · Abertura com câmera aérea

A chegada agora dura 19 s. A câmera abre por cima do caminhão em movimento, acompanha a fumaça e o balanço e desce até a área da casa. Após o motorista descer, as peças se soltam em momentos separados e o quadro permanece no caminhão antes de passar o controle. A cena reutiliza até 12 instâncias de fumaça e não roda o tick da fazenda enquanto está ativa. As regras de pular a abertura, os saves e o tutorial continuam iguais.

### LAB 0.1.43 · Desembarque direto e clima visual

- **Sair do veículo** (ou Esc) coloca o jogador em primeira pessoa a pé, ao lado do veículo estacionado. Se um lado estiver bloqueado, tenta uma saída livre, sem mandar o jogador de volta ao mapa. O carro/avião em movimento ou no ar não permite desembarque. Da caminhada, **Voltar** continua abrindo o mapa.
- **Clima** no mapa e durante a operação: Automático, Aberto, Nublado, Chuva e Tempestade. Luz, céu, neblina e chuva suave mudam em transição; a tempestade tem clarões discretos desativados pela preferência de movimento reduzido. A preferência é do navegador e não altera o save, as plantas, o solo ou a física.

### LAB 0.1.44 · Clima natural, sem seletor

Campanha e Laboratório livre não têm botão, painel ou atalho de clima. O jogo sorteia as condições iniciais e as próximas mudanças, com durações variáveis e transições graduais. Tempestades são mais raras. O estado e o tempo restante do clima atual acompanham a partida quando ela é reaberta; saves antigos carregam normalmente e não usam a preferência manual da versão anterior. A mudança continua somente visual.

### LAB 0.1.45 · Colheitadeira na Campanha

Depois do trator pequeno, a colheitadeira pode ser comprada na Concessionária SET7 por R$ 540. É entregue perto do primeiro campo e permanece onde o jogador estacionar. Aproxime-se a pé para entrar, baixe a plataforma e dirija sobre o trigo maduro. Pare ao alcance da doca, descarregue e recolha o trigo a pé para levar à moenda. A colheita manual continua disponível. Compra, posição, tanque, estoque de doca e trigo no saco são persistentes, sem mexer no Laboratório livre.

### LAB 0.1.46 · Milho e canola na Campanha

A compra do trator pequeno libera **Meu objetivo → Escolher cultura**. O mesmo campo aceita milho e canola antes da semeadura. O milho vai à moenda e vira fubá (R$ 13/un.); a canola vai à prensa ao lado da moenda e vira óleo (R$ 11/un.). A operação manual processa até seis grãos por vez e cada produto é entregue separadamente no balcão da Concessionária SET7. É possível colher a pé ou com a colheitadeira, sem trocar sementes durante a safra ou com grãos no tanque. Trigo, encomenda inicial, saves antigos e Laboratório livre permanecem compatíveis.

### LAB 0.1.47 · Loja de veículos e implementos largos

Após comprar o trator pequeno, o **Catálogo de veículos** do balcão permite adquirir os veículos da Campanha. A loja informa preço e saldo, valida a entrega antes do débito e indica a posição no mapa. Não há veículo gratuito em partida nova.

| Veículo | Preço | Função |
| --- | ---: | --- |
| Trator pequeno | R$ 320 | Arado, semeadeira e carreta do início |
| Colheitadeira | R$ 540 | Colhe grãos e descarrega na doca |
| Trator médio | R$ 620 | Arado e semeadeira de até 3 fileiras |
| Caminhão | R$ 780 | Transporte de até 32 farinhas da moenda para o balcão |
| Trator grande | R$ 900 | Implementos do pátio e pá para terraplanagem |
| Trator de esteiras inspirado na Valtra | R$ 1.250 | Tração reforçada, esteiras animadas, arado e semeadeira de até 5 fileiras |
| Avião agrícola | R$ 1.500 | Decola da pista e aplica adubo |
| Ford Ranger Raptor | R$ 4.800 | Picape premium 4×4 e GPS da fazenda |

No médio e no de esteiras, pare e levante o implemento antes de trocar entre arado e semeadeira. São variantes com faixa de trabalho maior, não compras separadas de implementos. Compra, posição e equipamento selecionado persistem. O Laboratório livre mantém suas regras e seu desbloqueio original da Raptor.

### LAB 0.1.48 · Serra 250, moto de trilha

Moto própria do Agro, inspirada na silhueta de trilha da Sanchez: para-lama alto, banco estreito e rodas raiadas. As rodas giram, o garfo segue o guidão e a moto inclina na curva. Usa os mesmos controles mobile e câmeras em primeira/terceira pessoa; **Sair do veículo** devolve ao modo a pé. Está em **Veículos** no Laboratório livre. Na Campanha, custa R$ 420 no catálogo após o trator pequeno. A posição é salva em cada modo; não muda a motocicleta do FABRIK 3D.

### LAB 0.1.49 · Teste livre dos tratores

**Laboratório livre → Veículos** permite pilotar o **Trator de esteiras · Valtra** e o **Trator médio** sem comprá-los. Os dois trabalham sobre campos demarcados com arado e semeadeira largos. Mudanças de posição e de implemento ficam no save livre; a compra e o progresso da Campanha continuam separados.

### LAB 0.1.50 · Acelerador livre

Nos tratores médio e de esteiras, os comandos de câmera e implemento ficam ao lado do pedal em paisagem e acima dos controles em retrato. O pedal continua no canto inferior direito e funciona como antes. O HUD foi medido no navegador em quatro tamanhos nos dois modos, sem sobreposição depois da correção.

### LAB 0.1.51 · Serra 250 remodelada

Carenagem refeita a partir da imagem de referência, com abas vermelhas, placas brancas, grafismos amarelos, banco longo, para-lama dianteiro curvo e protetores brancos nas bengalas. Farol, cubos, discos, corrente, motor, escape e balança receberam modelagem própria. Continua low poly: 8.080 triângulos na árvore completa, incluindo piloto e braços. Não mudou pilotagem, câmeras, salvamento, preço ou disponibilidade.

### Rios e irrigação (LAB 0.1.62)

Abra `?modo=rios` ou, no laboratório livre, **Obras → Abrir Rios e irrigação · mapa inteiro**. Este modo grava em chaves próprias (`.rios` e `.rios.previous`). A Campanha e o laboratório livre normal permanecem separados. Em **Obras** é possível voltar ao laboratório normal.

A escavação das margens não precisa de demarcação. Um corte só recebe água se houver caminho contínuo abaixo da linha d'água até um rio original; barragens de terra interrompem a conexão. Leitos originais e áreas protegidas permanecem no mapa. A água do canal é refeita a partir da altura salva, não de um segundo mapa persistente. Esta é uma simulação de canais conectados, sem modelagem de volume hídrico, erosão ou drenagem dos rios originais.

Enquanto cresce, cada célula de cultura pode acumular exposição à umidade de um canal até duas células de distância, ou ao alagamento. Um barranco alto interrompe a umidade. A parcela de safra com exposição suficiente rende até +25% quando úmida ou até −50% se alagada; áreas secas mantêm o rendimento. As frações são acumuladas durante a colheita e a doca continua recebendo unidades inteiras. O painel do campo mostra as células úmidas e alagadas naquele momento.

### LAB 0.1.63 — Sandbox · Agricultura e Obras
Modo independente `?modo=sandbox`, armazenamento `fabrik.agro.lab.save.v1.sandbox` e backup correspondente. Reúne agricultura, frota e a irrigação do mapa inteiro. As árvores ambientes têm identidade por célula, colisão local e queda direcional quando a BAT golpeia com a concha ou o trator grande/de esteiras chega com força suficiente. Impactos fracos bloqueiam. Troncos caídos permanecem no solo e no save; veículos pesados podem ultrapassá-los. Não foram alteradas jazidas de madeira, estradas, empresas, estruturas narrativas, campanha ou cooperativo. Remoção/arraste de troncos, casas destrutíveis, estrada criada pelo jogador e campo de forma livre são próximos passos, não recursos disponíveis nesta versão. A queda é cinemática com contato geométrico e resistência aproximada, não uma física rígida integral de árvores. Testes Android físicos ainda pendentes.

### LAB 0.1.64 — Retirada física de troncos
No Sandbox, a concha da BAT ou a pá baixa equipada no trator grande empurra troncos já caídos. O contato e a altura do gume controlam o deslocamento; levantar o implemento interrompe o contato. O tronco desliza até o novo local, sem desaparecer, e sua posição contínua e colisão são recalculadas e gravadas no mesmo save do Sandbox. A célula de origem permanece sem árvore mesmo quando passa a ser cultivada. Os troncos não atravessam outras árvores, estruturas, jazidas reservadas ou cultivos durante o empurrão; é possível contornar e empurrar em outra direção. A queda/deslocamento são aproximações geométricas, não levantamento/carga ou física rígida integral. O modo livre, Campanha, cooperativo e rios isolados continuam como antes.

### LAB 0.1.65 — Estradas de terra pela motoniveladora
No Sandbox, a lâmina reta abaixada abre uma faixa de solo trabalhado ao avançar. Passagens repetidas acumulam compactação; parar, erguer ou inclinar a lâmina não pinta estradas. Árvores/troncos, água, jazidas, construções e lavouras impedem a formação da faixa. A cor é aplicada à própria malha do terreno por setor, acompanhando sua deformação, sem adicionar uma segunda superfície. O solo compactado altera a classificação de superfície para a dinâmica da Raptor e moto (quando usam a mesma amostragem), não cria pontes, nem integra automaticamente o roteamento comercial. É possível demarcar cultivo de novo sobre o caminho e remover a compactação nas células cultivadas. As estradas originais continuam intactas. Dados adicionais no save do Sandbox são opcionais e partidas anteriores continuam compatíveis; os outros modos não foram alterados.

### LAB 0.1.66 — Controles da BAT
Menu Controles BAT no cabeçalho da escavadeira: inverter individualmente giro, braço, lança, concha, direção ou marcha das esteiras, ou inverter os dois analógicos juntos/restaurar padrão ISO. Preferência local do navegador independente do save e aplicável a teclado e toque. A física, os batentes articulares, a escavação e o padrão original permanecem intactos quando nenhuma inversão foi selecionada.

### LAB 0.1.67 — Corte por contato da concha BAT
O ponto de escavação acompanha os cinco dentes reais do modelo e seu percurso entre poses. A coleta automática ocorre ao fechar a concha, recolher o braço ou baixar a lança contra o solo; não exige apertar Recolher terra. O botão manual também usa a largura real de contato. A concha pode cortar células diferentes ao cruzar fronteiras, resiste ao solo quando cheia e não corta no ar, ao despejar ou sob a própria esteira. Conservação de volume, descarga por gravidade, áreas protegidas e batentes mecânicos foram mantidos. A interface indica quando a concha está cheia ou tocando solo protegido.

### LAB 0.1.68 — Interface compacta
Um único botão Menu no canto superior reúne os atalhos contextuais do mapa ou do veículo; M no teclado alterna a mesma visualização. O jogo inicia recolhido. Títulos, saldo/versão, dicas, estados da operação, atalhos, mapas auxiliares e textos dos controles não ocupam a tela fechada. Volante, pedais e analógicos ativos permanecem acessíveis; ao abrir, os botões antigos ficam em painel rolável, acima dos comandos físicos. Demarcação abre a confirmação ao concluir o segundo canto; diálogos e avisos essenciais de inicialização permanecem acessíveis. O menu recolhe ao entrar/sair de veículos e ao abrir um diálogo. Nenhuma alteração na simulação ou nos saves.

### LAB 0.1.69 — Campos de formato livre
Exclusivo do Sandbox: Caminhar → Menu → Ferramenta (Enxada, Sementes ou Foice) → Usar; o trabalho acompanha as células pisadas. Tratores pequeno, grande, médio e de esteiras criam a lavoura através do arado baixado, sem demarcar. Uma área nova contém somente células realmente trabalhadas; espaços internos permanecem livres, formas diagonais se conectam, terreno adjacente pré-semeadura pode expandir, e uma cultura ativa não é redimensionada. Campo livre pode escolher trigo, milho ou canola pela inspeção, semear, crescer, adubar/irrigar e colher manualmente ou com máquina. Geometria instanciada sem plano retangular de fundo; água, jazidas, blocos, vegetação física, troncos e cultivos protegidos seguem as regras do jogo. Caminhos compactados são limpos apenas nas células convertidas em campo. Save agrícola v6 apenas no Sandbox (importa v1–5); campos antigos e outros modos preservados. Ajudantes e roteiros continuam restritos aos campos retangulares opcionais nesta fase; não se promete automação para polígonos livres.

### LAB 0.1.70 — Leito editável e circulação de água no Sandbox
O leito original deixa de ser uma região lógica proibida: a malha de terreno, o contato da concha, a deposição de solo e a água passam a usar a mesma altura contínua. A água parte das entradas a montante e das nascentes dos lagos existentes, acompanha os canais abaixo do nível e verifica a crista entre células. Barragens de terra que interrompem todas as conexões deixam o trecho a jusante seco; um desvio conectado restabelece a circulação. Poços isolados continuam secos. A água e a irrigação consultam o estado atualizado; o GPS e a colisão deixam de usar a máscara original como água permanente. O mapa continua 192×192. A hidrologia é uma aproximação por níveis e conectividade, não uma simulação volumétrica de reservatórios, pressão, transbordamento, erosão ou velocidade real. Fontes são fixas nas bordas/nascentes, e estradas existentes, edificações, jazidas, campos e limites continuam protegidos. O save guarda o solo como antes e reconstrói a água ao abrir; saves de outros modos permanecem isolados.

O módulo de estímulos das máquinas começa pelo contato de solo da BAT, trator de esteiras, grande, médio e motoniveladora: o deslocamento físico em solo livre produz sulcos rasos, redistribuindo parcelas conservadas de terra para os lados. Não há alteração parado, em chão protegido ou em estrada compactada; a profundidade de sulcos por pressão é limitada, sem limitar a escavação manual. O solo modificado alimenta o mesmo sistema de hidrologia. Destruição de prédios, deformação por todos os veículos, derrubada de árvores por todas as máquinas e simulação granular/hidráulica integral ainda não estão implementadas.

### LAB 0.1.71 — Demolição física do Sandbox
Os oito complexos empresariais e marcos/ruínas presentes no mapa são registrados automaticamente por identidade estável e pelas dimensões dos seus modelos, inclusive lotes instanciados. A moenda instalada também é registrada. O trator de esteiras, no Sandbox, aplica impacto pelas três amostras da frente/traseira da sua carroceria: velocidade maior provoca impacto maior, pressão sustentada acumula dano, sem atravessar a estrutura intacta. Na ruptura, o modelo sai da cena e fragmentos representativos dos componentes caem sob gravidade, giram, permanecem no solo e podem ser empurrados com o trator. Entulho e dano são salvos; o entulho usa um lote instanciado e simulação somente enquanto em movimento. Colisões/ocupação do edifício desativadas após a ruptura, sem remover a colisão dos detritos ou de outras estruturas. O complexo demolido não recebe mercadorias; o balcão fica indisponível no Sandbox. As rotas/empresas da Campanha, cooperativo e demais modos não são alteradas. Geometria de fragmentos e resistência são aproximações para gameplay móvel, não fratura estrutural individual de cada parafuso ou física de engenharia. Rampa/loop do circuito de testes, veículos, implementos e áreas de estrada/recursos ainda não são estruturas demolíveis; a entrada do laboratório externo continua além do limite dirigível do mapa. Novas estruturas podem se registrar no mesmo módulo.

### LAB 0.1.72 — Terreno sem reservas artificiais no Sandbox
Estradas antigas passam a ser superfície do terreno e podem ser escavadas, aterradas e cultivadas. O trecho alterado perde a classificação de estrada e os trechos de lama modificados deixam de ser obstáculos predefinidos. Jazidas não bloqueiam mais a terraplanagem; as árvores das jazidas de madeira entram na mesma floresta física das árvores ambientais. O corte/aterro de uma célula cultivada elimina a cultura daquela célula, mantendo o estoque e a identidade do campo. Rampas e costelas do circuito off-road e pedras de teste passam a integrar o relevo editável; o looping metálico pode ser demolido nos seus apoios, com entulho e remoção da pista de colisão. O posicionamento do circuito e as modificações permanecem no save. As reservas de Campanha, laboratório livre, rios e cooperativo permanecem inalteradas. O piso da pista de pouso e os veículos/implementos em si ainda não são destrutíveis. Não se trata de uma simulação física integral de todos os materiais. Teste físico Android pendente.

### LAB 0.1.73 — Pista editável e avarias nas máquinas do Sandbox

- O solo da pista de pouso não é mais uma reserva intocável: cortar/aterrar ou cultivar remove sua superfície e marcações, sem reconstruí-la ao reabrir. A aeronave acompanha a altura real do solo; após destruir a pista, o voo é manual e a recuperação procura solo firme.
- Impactos do trator de esteiras, trator grande e médio podem avariar e inutilizar os veículos estacionados e implementos presentes. Avarias persistem no save do Sandbox. O casco amassado continua sendo um obstáculo visível; o menu Veículos permite reparo gratuito, sem apagar cargas ou alterações territoriais. Não é uma simulação de fratura individual de todas as peças.
- O modo Campanha, os demais saves e o FABRIK 3D não recebem essas mecânicas.

### LAB 0.1.74 — Cabo de reboque no Sandbox

- Entre no trator de esteiras, médio ou grande (sem implementos acoplados no grande). Aproxime a traseira de uma carga, levante o implemento e pare. Menu → Engatar cabo → escolha uma carga na lista de até 6 células.
- O cabo tem folga; só puxa com tração, nunca empurra. O veículo rebocado gira gradualmente enquanto anda, mantém a carga e as avarias; os troncos usam o mesmo índice físico da floresta. Obstáculos impedem o movimento e o cabo fica vermelho. Menu → Soltar cabo.
- Alvos iniciais: moto, tratores livres, caminhão parado (sem rota ativa), motoniveladora, escavadeira, troncos caídos. Não arrasta conjuntos articulados, máquinas em operação automática, aeronaves nem colheitadeiras. O cabo é solto ao sair do trator/reabrir; as posições são gravadas no save existente. Apenas Sandbox; não há mudanças na Campanha, modo livre, coop ou FABRIK 3D.
- Modelo simplificado de tração e contato, sem solver de cordas com colisão em todos os pontos ou quebra do cabo. Não é uma simulação industrial completa de resgate.

### LAB 0.1.75 — Avarias localizadas da frota Sandbox

- Retirado o efeito de redução global da altura do veículo. Os impactos são registrados em coordenadas locais (frente, traseira, esquerda e direita). O modelo original permanece em escala normal. As malhas da região atingida são deformadas progressivamente, inclusive componentes das rodas e painéis adjacentes; o lado oposto permanece preservado se não houver dano nele.
- Quando inutilizado, até três pequenos fragmentos são extraídos da geometria real atingida. Caem sob gravidade, batem no piso e param; a posição e orientação são gravadas com a avaria, inclusive se o veículo for rebocado. O reparo restaura os buffers originais e recolhe os fragmentos. Saves antigos com avaria sem registro de direção usam uma deformação frontal padrão.
- Aplicável aos modelos existentes de veículos e implementos que participam do registro de colisão do Sandbox; não há alteração da Campanha ou do FABRIK 3D. As peças desprendidas usam gravidade e apoio no terreno, não um solucionador completo de colisão entre peças/máquinas, nem deformação física estrutural calculada por elementos finitos. Os pontos de contato lógico do casco permanecem os mesmos.

### LAB 0.1.76 — UTV Trail 4×4

- Novo utilitário off-road de quatro lugares, modelado proceduralmente em Three.js (gaiola, carroceria azul/grafite facetada, pneus cravudos, molas amarelas e braços de suspensão). Partes fixas agrupadas por material; bandas de rodagem instanciadas.
- Perfil próprio de 850 kg (parâmetro de jogo), quatro contatos físicos, curso individual das suspensões, braços e amortecedores vinculados à posição das rodas. Chassi responde à inclinação, salto e gravidade; volante e rodas direcionais animados. Embarque na lista Veículos do laboratório/Sandbox; na Campanha, compra na loja por R$ 2.400 após o primeiro trator.
- Direção normal, acelerador e freio/ré separados; câmeras em primeira e terceira pessoa; recuperação caso capote. Integra avarias e reboque do Sandbox. Posição e propriedade persistem nas chaves já existentes. Sem alterações em FABRIK 3D ou 2D; sem som.
- A suspensão usa quatro raios de contato do controlador Rapier, não elementos deformáveis de engenharia. Testes automatizados e inspeção offline da geometria; validação física Android pendente.

### LAB 0.1.77 — Garagem Agro

- Garagem física com dois galpões abertos, 11 vagas de solo e um pátio para aeronave. A posição é escolhida numa área livre, sem sobrepor lavouras existentes, jazidas, estrada ou construções. Piso e faixas instanciados; as marcações acompanham a terraplanagem. Os apoios são sólidos e a garagem pode ser demolida no Sandbox.
- Menu → Veículos → Garagem: guardar atribui uma vaga física desobstruída ao veículo estacionado (transferência explícita do jogador no laboratório/Sandbox); retirar libera o mesmo veículo na mesma vaga. Na Campanha é preciso conduzir até a garagem e aproximar-se a pé. Veículos ainda não adquiridos/iniciados só aparecem quando disponíveis. Não duplica veículos nem muda propriedade/carga/avaria.
- Pare antes de guardar, interrompa rota/ajudantes e desengate implementos e reboques. Avião somente no chão; escolha o pátio de aviação. Colheitadeira pode transitar entre campo e garagem. Demolir a garagem libera as máquinas no lugar; elas não desaparecem.
- Registro opcional no save existente, com reconciliação de poses ao reabrir. Coop não alterado. 212 testes automatizados; teste integrado do mapa guardou e retirou os 12 tipos, preservou carga e reabertura, e operou UTV e colheitadeira. Sem teste físico Android.

### LAB 0.1.78 — Contato físico do UTV com troncos

No Sandbox, o UTV não transforma mais troncos caídos em blocos sólidos de uma célula. A física recebe cilindros orientados que acompanham a posição, inclinação e diâmetro dos troncos; as quatro suspensões consultam essas superfícies e movimentam rodas, braços e amortecedores independentemente. Árvores em pé têm colisores estreitos, somente para a carroceria. O índice local e a revisão do terreno/troncos atualizam os colisores quando necessário. Troncos são apoios fixos enquanto o UTV os ultrapassa; não há simulação de flexão, quebra ou rolamento de troncos pela roda. Os outros veículos mantêm a física anterior.

Validação: passagem frontal sobre tronco pelos dois eixos, passagem unilateral com articulação e rolagem, deslocamento do tronco sem colisão fantasma, e integração da travessia de uma árvore derrubada no mapa real com o controlador do jogo (renderizador de teste). Android físico pendente.

### LAB 0.1.79 — Altura e tração do UTV

O UTV ganha curso de suspensão de 0,30 célula (antes 0,25) e comprimento nominal de 0,46 (antes 0,29); o vão livre inferior físico em repouso sobe de aproximadamente 0,33 para 0,49 célula. A carroceria sobe inteira, inclusive estacionada; os pneus mantêm contato com o solo. A transmissão permanece permanentemente 4×4, agora com repartição de força favorecendo rodas apoiadas, mantendo todas motrizes. A rotação visual inclui patinagem/perda de impulso e rodas sem contato. Colisão com árvore em pé continua sólida; o UTV pode recuar, e o botão Recuperar aparece após detectar bloqueio prolongado e usa posição recente ou local próximo verificado livre de colisão. Sem teleporte automático. Raptor e demais veículos preservados.

216 testes automatizados; travessia unilateral e sobre tronco, vão livre, forças nos quatro pneus, bloqueio em árvore, marcha a ré e recuperação manual. Teste integrado no mapa real inclui botão de recuperação e passagem por tronco com renderizador simulado. Android físico pendente.

### LAB 0.1.80 — Entrada única

FABRIK Agro Sandbox reúne as mecânicas livres existentes de cultivo, veículos, irrigação, construção, demolição, transporte e comércio. Campanha, rios isolados, laboratório livre e cooperativo não são mais selecionáveis. A progressão exclusiva da Campanha fica arquivada, sem impor seus bloqueios ao Sandbox. A interface de sala foi retirada; os módulos históricos permanecem no histórico e para testes de reversão. Não houve migração de saves.

Validação: 216 testes unitários, fluxo integrado histórico e do Sandbox (renderizador simulado), cinco URLs antigas/padrão com o mesmo save Sandbox e chaves legadas intactas. Android físico não testado.

### LAB 0.1.81 — Escavação por contato contínuo

BAT: os cinco dentes, a borda inferior e os cantos participam da varredura entre posições. Pressão para baixo, fechamento, movimentação do braço em ambos os sentidos e giro em contato recolhem terra automaticamente em pequenas parcelas. A concha não precisa ficar quase plana: contato profundo não é descartado; o braço avança até o limite de contato em vez de bloquear o comando inteiro. Batentes mecânicos, capacidade, proteção de objetos físicos e descarga por gravidade continuam.

Pá carregadeira: detecção pela largura real, não só pelo centro nem pelo ângulo do pivô. Baixar ou recolher em contato com o chão e avançar coletam automaticamente; a abertura acentuada continua descarregando. Motoniveladora: passadas menores e varredura contínua; lâmina reta leva excedente para a frente quando não há depressão, inclinada para o lado. Toda movimentação conserva o volume da terra. Não há alteração de formato dos saves.

222 testes automatizados; seis novas verificações (inclinações, contato profundo, limite do braço, varredura, canto da pá, lâmina reta, conservação). Fluxo integrado com renderizador simulado, inclusive BAT e pá com analógicos reais da página Sandbox, motoniveladora, descarga, irrigação, save/reabertura. Android físico e FPS não medidos.

### LAB 0.1.82 — Câmera móvel no padrão FABRIK 3D

Na visão geral: um dedo desloca o mapa, dois dedos deslizando juntos para cima/baixo inclinam a câmera, gesto de pinça aproxima/afasta e torção gira. Os gestos de dois dedos não acionam seleção ou navegação nativa duplicada; um toque curto continua inspecionando. Conserva os limites de zoom/ângulo do Agro. Nos veículos em terceira pessoa, arrastar verticalmente sobre a cena ajusta a elevação da câmera; arrastar horizontalmente continua girando. Primeira pessoa, direção, física e escavação da 0.1.81 não mudaram.

227 testes automatizados, incluindo cinco testes de gesto; fluxo de entrada Sandbox verificou seleção por toque, inclinação, pinça, giro, deslocamento, arraste vertical em terceira pessoa da BAT e coleta da BAT/pá através dos manipuladores reais com renderizador simulado. Fluxo integrado histórico também passou. Android físico pendente.

### LAB 0.1.83 — Solo subdividido para terraplanagem

Cada célula do Sandbox agora tem uma camada editável de 4 × 4 mini-quadrados, com vértices de altura compartilhados (32 triângulos por célula). A BAT, a pá e a lâmina amostram a trajetória real em subcélulas, e a terra que cai é depositada na posição de contato. Um núcleo ponderado distribui cada parcela por uma pequena pegada ao redor do contato, criando cortes, sulcos e montes mais localizados, em vez de baixar uma célula inteira. A contagem de unidades conserva o volume antigo por parcela. A malha dos setores tocados é subdividida uma vez e renovada a cada quadro em que houver mudança, com a mesma interpolação triangular usada pela física e pelo colisor Rapier dos veículos. Limites de altura/profundidade continuam livres; não há fendas entre setores.

O save de terra v2 mantém vértices grossos e todas as cargas antigas intactos; acrescenta `fineResolution` e `fineVertices` esparsos. Não reabra uma partida editada nesta versão com código anterior, que não conhece essa camada. A hidrologia continua conectando células inteiras; canais estreitos fora do centro podem ainda não conduzir água. O solo é uma superfície de altura, não um volume com túneis/escavações subterrâneas.

Validação: 234 testes automatizados; sete novos casos de subcélulas, varredura, conservação, aterro, saves antigos, continuidade de malha e equivalência de raycast do colisor Rapier. Fluxo integrado e entrada Sandbox com renderizador simulado, inclusive comparação de vértice visual com altura física após escavação via joystick e reabertura. Sem medição de FPS ou teste físico Android; nesta etapa priorizamos funcionalidade.

### LAB 0.1.84 — Taludes naturais e terra solta por gravidade

A 0.1.83 concentrava o volume de uma concha em poucos vértices, podendo criar espigão artificial. A camada fina agora redistribui unidades inteiras de solo por inclinação: aterros soltos procuram aproximadamente 33° de repouso; cortes admitem talude de aproximadamente 45°. Declives naturais/legados permanecem como referência. O solo desmorona para depressões e se espalha lateralmente durante a descarga. Não há teto global de altura/profundidade: várias cargas aumentam a base e altura do monte. Em espaço apertado, o excedente que não pode se espalhar sem invadir obstáculos vira parcelas de terra solta reais e recuperáveis. Nunca retirar solo original sob um objeto para liberar o fluxo.

Dados finos anteriores sem o marcador de inclinação são estabilizados ao abrir; saldo de volume, estado dos veículos e demais dados persistentes não mudam. O marcador é aditivo, e saves estabilizados não são remodelados repetidamente. Uma carga de 72 parcelas concentrada em um ponto plano reproduziu um pico de 6,396 células na 0.1.83; corrigindo o mesmo estado, 0,875 célula, e descarregando do zero com a física nova, 0,936. 239 testes automatizados; cinco novos casos de pico legado, descarga simultânea, área confinada, cargas repetidas e vala diagonal. Fluxo integrado e teste de reabertura real do Sandbox com estado sintético antigo passaram (renderizador simulado). Não é simulação volumétrica/geotécnica completa; comportamento e FPS Android ainda precisam de teste prático.

### LAB 0.1.85 — Destravar escavação e remover limite mundial de terra solta

A BAT agora testa a posição física das duas esteiras e do centro do chassi, em vez de bloquear a célula inteira pelo retângulo da máquina. O corte fino respeita os apoios físicos, mas pode alcançar o solo livre entre as esteiras. Tanto a pá quanto a concha mantêm a tolerância de contato da ferramenta real, em vez de perder o contato entre dentes pela tolerância artificial reduzida de 0,105. A carga permanece limitada à capacidade real de 72 parcelas por concha, mas terra solta remanescente em outros pontos do mapa não bloqueia mais novas escavações. O instanciamento cresce quando necessário e o save mantém todas as parcelas válidas, inclusive acima de 216. O botão de coleta indica a carga e diferencia concha cheia de falta de contato.

Os taludes naturais, subdivisões, conservação de volume e compatibilidade de saves da 0.1.84 continuam preservados. Teste isolado de contato fino: o braço antes parava após recolher 47 parcelas; agora completa 72. Novo teste com 216 parcelas armazenadas no mundo confirma nova carga de 72 e preserva as 288 no save e na representação. 241 testes automatizados; a entrada real do jogo (renderizador simulado) confirma concha cheia, descarga completa, retorno à escavação e alteração do volume de solo por comandos dos analógicos. Teste físico em Android ainda necessário.

### LAB 0.1.86 — Quatro comandos independentes da BAT

Dois analógicos operam cabine, braço, lança e concha permanentemente; duas alavancas verticais E/D controlam as respectivas esteiras. Arraste para cima para avançar, para baixo para recuar, solte para neutro. As duas para cima/baixo movem em linha reta; uma isolada curva; sentidos opostos contrarrotacionam. Os quatro toques são independentes. A animação das esteiras acompanha as distâncias físicas, e a máquina respeita obstáculos e o contato da concha com o solo. O Menu mantém posicionamento/recolhimento do braço, câmeras e inversão individual, sem troca de modo. Os ajustes anteriores dos analógicos continuam válidos; no teclado, T/G (E) e Y/H (D) controlam a marcha.

244 testes automatizados passaram. Na entrada real do Sandbox (renderizador simulado), os controles permitiram dirigir e girar a cabine simultaneamente, confirmar neutro ao soltar e contrarrotacionar; dois ciclos de escavação/descarga, inclinação da câmera e reabertura permanecem funcionais. Fluxo integrado anterior também passou. Saves e demais veículos intactos; teste físico Android ainda pendente.

### LAB 0.1.87 — Máquinas grandes atravessam troncos e entulho

A colisão de caminhada e dos veículos leves continua sólida. Para a BAT, trator de esteiras, trator grande, médio, motoniveladora e colheitadeira, o tronco já derrubado e o entulho estável de tamanho compatível deixam de ser paredes e passam a fornecer apoio físico separado do solo. A superfície superior do tronco acompanha o cilindro orientado existente; o entulho usa a interseção vertical com o fragmento realmente inclinado. Os perfis de rodas/esteiras de cada máquina calculam aproximação, subida, inclinação, apoio do chassi e descida; objetos muito altos, árvores de pé (salvo a derrubada já existente), obstáculos em queda, água profunda e construções intactas mantêm colisão. O trator de esteiras continua demolindo estruturas, mas deixa de empurrar à força entulho que pode transpor. Sulcos e deformação de solo continuam independentes; o tronco não desaparece. A concha e a lâmina acompanham o novo apoio; controles independentes preservados.

247 testes passaram, incluindo as seis classes em superfície cilíndrica real e fragmento orientado com interseção Three.js. Na entrada real do Sandbox com renderizador simulado, a BAT atravessou um tronco do mapa usando as duas alavancas, com elevação de 0,325 célula e inclinação combinada de 0,120 rad, preservando posição do tronco e volume de terra. Fluxo integrado anterior passou; sem medição física Android. Apoio cinemático de rodas e esteiras, não simulação completa de corpos rígidos ou deformação de troncos sob peso.

### LAB 0.1.88 — Retroescavadeira BAT
Nova máquina de rodas com pá frontal, retro articulada, estabilizadores hidráulicos, duas cargas independentes e contato com malha fina do terreno. Menu → Veículos. A garagem mantém as 12 vagas físicas compartilhadas.

### LAB 0.1.89 — Identidade SET7
A retroescavadeira recebe marca SET7 no catálogo, na cobertura da cabine e em ambos os lados da lança traseira. ID lógico, cargas, movimento, controles e saves permanecem intactos; a escavadeira de esteiras BAT não muda.

### LAB 0.1.90 — Solo e temperatura
Pressão de rodas/esteiras com frações de parcela, sem grandes sulcos por passagem. SET7 segue pneus, eixo e piso em vez de comparar a altura de pontos sob ambas as conchas. Terreno conserva a grade 4×4 e usa triangulação adaptativa onde há alteração real; atualização localizada e limite gráfico de FPS e resolução selecionável, Economia por padrão no Android.

### LAB 0.1.91 — Controles traseiros SET7

O modo retro aciona automaticamente os estabilizadores quando há espaço e apoio, sem condicionar os quatro movimentos do braço à posição dos pés. A escavação continua possível sobre os pneus, com velocidade de recolhimento reduzida até haver apoio. O menu fecha ao alternar de posição e os bloqueios de colisão e de transporte continuam ativos.

Máquinas de terra, tratores, colheitadeira, caminhão e Raptor derrubam árvores registradas no primeiro contato da área física em deslocamento, inclusive em ré ou giro; moto e UTV preservam colisão com árvore em pé. A SET7 ganha maior vão livre, pneus dianteiros e traseiros ajustados, contato de cada roda com troncos e compensação de elevação para manter o alcance de escavação. A grama não possui volume sólido. A Raptor passa a usar troncos cilíndricos reais em vez de blocos por célula quando a física rígida está disponível; mudanças de árvores não regeneram todas as malhas de colisão territorial.

Menu → Recuperar veículo no Sandbox: procura posições próximas por distância, verifica terreno, limites, árvores, estruturas, outros veículos e implementos; reposiciona no mesmo estado de propriedade/carga, sem demolir obstáculos. Permanece no veículo e reseta os comandos. Se não encontrar posição livre até 36 células, mantém a máquina no lugar. Recuperação não conserta danos.

Validação: 266 testes de Node passaram. Entrada jogável com renderer simulado: os quatro eixos da SET7 respondem sem estabilizadores; ciclo de escavação/descarga com e sem pés, travessia de corte de 0,567 célula, derrubada e percurso de 5,17 células, recuperação sem perder carga ou remover árvore, reabertura e perfil Economia a 30 FPS. Fluxo anterior completo também passou, incluindo UTV preso em árvore e recuperação, manutenção dos arquivos arquivados e carga. Medição física em Android pendente; apoio da SET7 é cinemático com pneus/axles articulados, não simulação integral de forças hidráulicas.

### LAB 0.1.92 — SET7 e vegetação dinâmica

SET7 é a fabricante de toda a frota Agro (13 veículos, mais carretinha). Nomes de exibição no catálogo, garagem e operação unificados; grades e placas recebem a marca da retroescavadeira, sem trocar os IDs, preços, geometria mecânica ou controladores. A placa procedural é batched; tratores/colheitadeira mantêm seus draw calls anteriores.

Escavar com qualquer concha ou lâmina remove a cobertura rasteira nas células efetivamente cortadas e grava a limpeza no save. A pressão normal dos pneus/esteiras não é uma escavação; vegetação remanescente acompanha o nível real do solo. Partidas antigas com cortes profundos têm cobertura flutuante suprimida por diferença em relação à altura de origem. Árvores derrubadas permanecem como obstáculos e cargas rebocáveis por 60 segundos de simulação, depois são removidas do índice físico/visual sem renascer. O tempo restante e as IDs removidas são persistentes; cabo ligado a tronco expirado é solto, sem travar o veículo. Nenhuma árvore em pé é removida por um temporizador.

270 testes Node passaram. Entrada jogável com renderer simulado confirmou remoção da instância real de vegetação após corte, expiração e gravação da árvore, reabertura sem regrowth, compatibilidade de saves, controles SET7 e 30 FPS. Fluxos históricos passaram. Inspeção visual de geometria Three.js exportada conferiu placas e grade, sem teste físico Android. A origem oficial 3D e o 2D permanecem intactos.

### LAB 0.1.93 — Articulações da escavadeira SET7

Avarias da escavadeira de esteiras e da retroescavadeira atuam somente nas chapas externas identificadas: preservam eixos, pinos, braços, dentes, cilindros, rodas e esteiras. Fragmentos de versões antigas são reconstruídos em chapas apropriadas, sem apagar a avaria lógica. A caçamba da escavadeira de esteiras agora gira relativamente ao braço, com curso de 185,6° e batentes contra interseção. Balancim e biela têm comprimentos fixos, com cilindro ligado ao ponto móvel; também foi corrigida a ligação visual da caçamba traseira da retroescavadeira, mantendo seu controlador validado. Referência: [Volvo EC35/45 Pro (200°)](https://www.volvoce.com/-/media/volvoce/global-site/products-and-services/past-products/documents/05-compact-excavators/03-volvo/v-ec35/v-ec35-ec45-pro-2210009876-0509.pdf?v=fr5-Pw#page=2). Um operador precisa recolher a caçamba antes de levantar e transportar; a articulação não se autonivela. O curso relativo da retroescavadeira foi adiado ao detectar regressão na escavação sem estabilizadores.

274 testes Node passaram, incluindo curso, contato, geometria de articulações, proteção das juntas e compatibilidade de avarias. Entrada jogável com renderizador simulado e inspeção da geometria Three.js exportada passaram. Validação no Android físico pendente. Nenhuma mudança no FABRIK oficial ou 2D.

### LAB 0.1.94 — Curso das conchas da frota SET7

A revisão abrange a escavadeira de esteiras (curso de 185,6° mantido), as duas conchas da retroescavadeira e a pá removível do trator grande. A pá frontal compartilhada tem batentes dependentes da posição da lança, com recolhimento de aproximadamente 50° e despejo de 64° em terreno nivelado. O sistema antigo limitava a rotação por um valor fixo, independentemente da lança. São 114° úteis ao manter a lança elevada. Os cilindros de inclinação e de elevação se conectam aos pinos reais; oito segmentos hidráulicos em duas instâncias de desenho, sem redesenhar cada quadro. As variantes do modelo de trator continuam com seus engates e disponibilidade anteriores.

Retroescavadeira: caçamba dianteira com suportes alinhados ao eixo, batentes de recolhimento/despejo e limites relativos à lança. A traseira utiliza um intervalo contínuo seguro de 178,2° no eixo, dentro da região alcançável da biela e do balancim. A compensação de inclinação durante a movimentação de lança/braço foi preservada para não prejudicar a escavação e os comandos dos dois analógicos. Contato com o solo, retenção e descarga de terra seguem a posição real das conchas. Referências: [John Deere 540R (despejo 63,75°)](https://www-cm-ue.deere.com/en-us/products-solutions/loaders/front-end-loaders/540r-loader-mejfqva), [John Deere 310L](https://www.deere.com/assets/pdfs/region-1/campaigns/310l-backhoe-loader-2021.pdf#page=5) e Volvo EC35/45 Pro. Não se trata de simulação integral de hidráulica.

276 testes Node passaram, incluindo curso e alinhamento dos cilindros, ambas as conchas da retroescavadeira, modelo compartilhado do trator, conservação de solo, saves e fluxo real da página com renderer simulado. Exportação das poses 3D inspecionada no Blender. Teste físico no Android pendente. Sem mudanças no mapa, FABRIK 3D oficial ou 2D.

### LAB 0.1.95 — MECA SET7 M-01, protótipo agrícola pilotável

Disponível exclusivamente no Sandbox, em Menu → Veículos → Meca SET7 M-01. Modelo procedural amarelo/grafite inspirado na referência: cabine aberta e vazia, degraus, bancos e comandos, proteção metálica, escapamentos, ombros e joelhos articulados, pistões, mangueiras, pés de sapata e duas placas de engate sem ferramentas. Sem personagem, sem implementos de produção, sem consumo de bateria. Os dois engates são grupos locais permanentes preparados para implementar as ferramentas separadamente.

Controlador cinemático de marcha independente: avanço, ré, giro no próprio eixo, aceleração e frenagem suaves. Pés em coordenadas de mundo alternam apoio fixo e passo elevado sobre a altura real do terreno; cinemática inversa de dois elos conserva os comprimentos da coxa e canela, com deslocamento e contrapeso da cabine, braços oscilando e pistões acompanhando os pivôs. Não é simulação completa de dinâmica de robôs. Primeira e terceira pessoa, visor exclusivamente em primeira pessoa com bateria fictícia 100%, velocidade da marcha, status e engates. Usa os controles existentes, sai para caminhada, recupera veículo em espaço livre e persiste posição/orientação no save atual. Não altera a deformação do terreno, culturas, receitas nem automação. A garagem coberta ainda não tem vaga especial para o MECA alto.

280 testes Node passaram, incluindo marcha, apoio fixo, oscilação, giro, ré, bloqueio, juntas, dano restrito à carcaça e identidade SET7. Fluxo da página jogável com renderer simulado: card, avanço via pedal, visor, mudança de câmera, saída e preservação da posição em cinco reaberturas. Inspeção das poses exportadas em Blender (7.776 triângulos e 30 draw calls do modelo isolado). Tentativa de navegador local não chegou a disponibilizar CDP; teste WebGL real e Android físico ainda pendentes. A origem 3D oficial e FABRIK 2D permanecem intactos.

### LAB 0.1.96 — MECA: liberdade de marcha e cabine 3D

Corrige bloqueios da marcha em cenários com cobertura rasteira: o M-01 não usa mais a máscara de pedestre/câmera, que rejeitava troncos caídos, entulho e desníveis sob os ombros. Grama e demais vegetações decorativas continuam visíveis, sem colisão; a máquina não escava nem cria sulcos ao caminhar. A superfície de cada pé considera altura do solo, troncos estabilizados, entulho e superfície dos modelos físicos próximos por raycast; os joelhos flexionam para preservar o apoio em elevações. Retiradas barreiras artificiais de desnível lateral e de água (pode caminhar pelo leito). Árvores cedem ao contato pesado. Estruturas reais registradas no sistema de demolição cedem à pressão da marcha antes da passagem, e a geometria do entulho dá apoio aos pés. A periferia do território continua sendo limite. É um protótipo cinemático; obstáculos extremos não constituem simulação de dinâmica integral. Nenhuma alteração no algoritmo de deformação do solo ou nos outros veículos.

Cabine: painel inferior bevelado com display, controles e teclas, consoles laterais com visores, sinalizadores e comandos táteis; instrumentos em geometria física 3D, não imagens. Centro aberto. Câmera frontal recuada conforme orientação, FOV 68° paisagem / 85° retrato e inclinação inicial de 11° para baixo. Visor anterior mantido, sem lógica de consumo. Modelo isolado 9.080 triângulos, 38 draw calls.

282 testes Node passaram. Fluxo da página com renderer simulado confirmou passagem sobre grama real visível sem alterar solo, apoio em tronco e UTV reais, colapso de sólida estrutura de teste por contato seguido de marcha sobre entulho, save/reabertura e câmeras. Teste de projeção confirma painel inferior e consoles laterais visíveis em retrato/paisagem com raio central livre, com inspeção da cabine exportada no Blender. Android físico ainda pendente. FABRIK 3D oficial e 2D intactos.

### LAB 0.1.97 — Surpresa sazonal

Evento opcional integrado ao Sandbox, com pistas físicas distribuídas pelo território, descoberta persistente e surpresa visual desbloqueável. Sem alteração do terreno, economia, produção, física, controles ou save legado. Os detalhes foram mantidos em segredo para preservar a experiência de descoberta.

285 testes Node passaram. Fluxo da página real com renderizador simulado validou a inspeção dos marcos, bloqueio prévio, desbloqueio, reabertura e persistência, sem interferência no solo nem na agricultura. Modelo visual inspecionado em Blender; Android físico pendente. FABRIK oficial e 2D intactos.

### LAB 0.1.98 — Neve natalina

Neve visual automática no Sandbox de 24 a 26 de dezembro, conforme o calendário local. A precipitação usa um único lote Three.js Points, com flocos suaves e volume posicionado na direção da câmera, visível tanto em primeira pessoa quanto na vista aérea. Economia limita a 285 flocos, qualidade a 520 e preferência de movimento reduzido a 100. A cobertura branca acumula-se visualmente no material do solo e nas copas/grama, com manchas e inclinação; não cria malhas extras nem modifica alturas ou buffers de terreno. Céu frio e luz difusa; chuva e relâmpagos não são renderizados simultaneamente. A simulação original do clima segue independente e retoma sua aparência normalmente após a data. Sem alterações na economia, cultivos, colisões, terreno ou formato dos saves.

287 testes Node passaram. Entrada jogável com renderizador simulado verificou neve, cobertura via uniform do material, preservação dos buffers de relevo, ausência de chuva simultânea e regressão de saves/máquinas. Testes de projeção confirmaram flocos visíveis em vista aérea e operacional. GPU real e Android físico pendentes. A publicação 3D oficial e 2D permanecem intactos.

### LAB 0.1.99 — Superpulo do MECA

Botão direto Superpulo (Espaço no teclado): preparo hidráulico com flexão e vibração, impulso balístico para frente e para cima, pouso com amortecimento. Durante o salto, a marcha fica bloqueada; a câmera acompanha o corpo. Saves permanecem no formato anterior e um autosave em voo registra o último ponto de apoio. A trajetória respeita o limite do mapa e conservadoramente não atravessa estruturas sólidas. A neve natalina continua independente.

### LAB 0.1.100 — Garra hidráulica G-01

Menu → Equipar garra no MECA. Analógicos independentes elevam e orientam os dois braços; botão Fechar/Abrir garra. O engate direito mantém identidade modular. A garra pega árvores/troncos, pedras soltas da vegetação e veículos leves estacionados (moto e UTV); objetos originais são transportados, não copiados. A queda usa gravidade simplificada; em voo ou carga suspensa, saves mantêm a posição anterior segura até o depósito. A posição final de árvores, pedras e veículos é persistida; rochas incorporadas fisicamente ao terreno não são objetos soltos.

### LAB 0.1.101 — Refinamento da garra G-01

- Mandíbulas curvas contínuas, eixos reais e reforços; contato de carga centralizado no ponto selecionado.
- Mantém os dois analógicos, ciclo de carga e formato dos saves.

### LAB 0.1.102 — Alcance articulado do MECA

- Alcance baixo com flexão dos joelhos por IK, apoio dos pés e inclinação do tronco. Punho articulado e rotativo, opção Girar punho alterna o analógico direito.

### LAB 0.1.103 — Serra florestal SET7 S-01

- Segundo implemento do MECA, alternado com a garra. Motor liga/desliga, disco de corte animado e proteção traseira. Corte por contato da parte exposta do disco com troncos, sem apagar árvores distantes ou afetar veículos. Estado do implemento salvo; motor sempre desligado na reabertura.

### LAB 0.1.104 — Primeira Carreira

Nova entrada ?modo=carreira. Começa sem veículos e R$ 0. Moenda, mercado agrícola e concessionária SET7 separados fisicamente, com missões e venda presencial. Trigo inicial; milho e canola após comprar o primeiro trator. Contratos adicionais por produto, sem substituir vendas comuns. Saves Sandbox e Campanha histórica preservados.

### LAB 0.1.105 — Cabana habitável e tutorial visual

Piso de tábuas, cama, mesa, cadeira, suporte com ferramentas e baú articulado com sementes; texturas procedurais de madeira e tecido compartilhadas. Ferramentas e sementes têm duas interações consecutivas com progresso salvo. Tutorial visível fora do Menu: toque no objetivo marcado ou no botão dourado quando estiver perto. Mantém saves antigos e a Carreira separada do Sandbox.

### LAB 0.1.106 — Embarque por proximidade e sulcos em 3D

- Botão de porta ao aproximar-se de veículos disponíveis; carrocerias bloqueiam a caminhada, sem interferir na condução.
- Geometria compartilhada de sulcos arredondados para solo arado e linhas de semeadura; alterações apenas visuais.

### LAB 0.1.107 — Saída e desengate sem abrir o menu

- A porta se torna Sair durante a condução; o desembarque seguro existente permanece.
- Atalhos de desengate para carretinha, arado, semeadeira, pá e ferramentas do MECA, respeitando as condições físicas atuais; mensagens aparecem no HUD sem abrir Menu.

### LAB 0.1.108 — Demarcar, escolher e desmarcar campos

- Carreira: Menu → Demarcar campo, tocar dois cantos e confirmar. Menu → Meus campos para selecionar, consultar ou desmarcar inclusive o inicial.
- Campo sem grãos armazenados pode ser desmarcado com confirmação; lavoura ainda plantada é descartada, mas estoque ensacado e dinheiro são preservados. O jogo permite ficar sem campo e criar outro depois.
- A localização dos serviços e da cabana é persistida para respeitar campos novos; Sandbox mantém demarcação opcional e campos livres.

### LAB 0.1.109 — Mundo agrícola sem empresas industriais herdadas
- Retira as oito empresas antigas e seus bloqueios/demolições do Agro, mantendo o traçado viário, as jazidas e as estruturas próprias da Carreira. Os balcões de teste são independentes; os saves mantêm os mesmos identificadores.

### LAB 0.1.110 — Construção logística
- Menu → Construção: esteira comum (roteiro por dois toques e confirmação), divisor e combinador de duas células (giro e espelhamento), subterrânea (entrada e saída alinhadas, de 2 a 6 células), remoção segura. Construção gratuita nesta fase.
- Reutiliza o planejador de percurso e as geometrias de esteiras do FABRIK 3D; terminais e junções seguem as medidas e materiais originais. A renderização agrupa as peças estáticas por geometria/material com instâncias.
- Grãos existentes podem ser colocados/recolhidos nas peças; avançam por tick, dividem de forma alternada, convergem e atravessam os terminais. Congestionamento retém os itens. Nenhum item é criado ou descartado ao transportar/remover.
- Saves mantêm peças e carga; partidas antigas começam sem rede. As peças reservam suas células, não tomam terras de plantio, estradas, jazidas ou instalações. Integração automática com moenda, silo e máquinas agrícolas será uma etapa posterior.

### LAB 0.1.111 — Moenda e prensa conectadas
- Construção → Moenda (trigo → farinha ou milho → fubá) e Prensa (canola → óleo), duas células, entrada azul e saída laranja alinhadas à altura das esteiras, orientação giratória, modelos 3D de equipamento agrícola com acionamento animado.
- Recebem grãos reais pela porta traseira e descarregam automaticamente pelo terminal dianteiro. Um insumo processado produz uma unidade; aguarda se a saída estiver cheia, não aceita material incompatível e a troca de receita/desmontagem protege os estoques.
- Farinha, fubá e óleo embalado também passam por linhas comuns, divisores, combinadores e subterrâneas; recolhimento registra o produto no inventário comercial existente. Saves continuam compatíveis. A moenda inicial manual e o tutorial permanecem disponíveis. Equipamentos gratuitos até definição da loja e do balanceamento.
- Sandbox: veículo avariado por dano total continua visível, agora com ação Reparar quando o jogador se aproxima. Restaura geometria e embarque sem mudar posição, braço ou carga; veículo destruído não pode ser pilotado.

### LAB 0.1.112 — Engate físico automático e silo agrícola
- Trator compacto e grande: aproximar o engate físico, alinhar e manobrar lentamente; arado, semeadeira, carretinha e pá frontal compatíveis encaixam automaticamente. Desengate manual permanece; só reabilita o encaixe automático depois de afastar e retornar. Ajudantes e saves preservados. Implementos virtuais ou fixos não fingem possuir engate.
- Menu → Construção → Silo agrícola: modelo de silo metálico corrugado com teto cônico, escada, moega e expedição; 2 × 2 células, 512 unidades de trigo, milho ou canola. Entrada azul e saída laranja orientáveis e conectáveis. Guarda lotes do inventário ou recebe trigo da carretinha estacionada junto à moega. O grão sai automaticamente conforme o filtro, sem consumir material se a esteira estiver ocupada.
- Depósito logístico de duas células (128 unidades) recebe e distribui grãos, farinha, fubá e óleo embalado, podendo ficar pausado para armazenar a produção. Retirada e depósito de lotes, filtro por produto, proteção contra remoção com estoque. Tudo é gravado no mesmo save.
- Construções gratuitas enquanto a loja de maquinário ainda está em definição.

### LAB 0.1.113 — Menu da fazenda organizado
- Menu principal com resumo (saldo, campos, estoque), objetivo em destaque e ações em quatro grupos: Fazenda, Frota e comércio, Construir e Jogo. "Obras" passa a Terraplanagem e "Nova partida" a Configurações. Tocar no mapa ou Esc fecha o menu.
- A pé, depois da cabana: Meus campos, Estoque, Veículos e Comércio abrem sem encerrar a caminhada.
- Carreira ganha tela própria de Estoque (antes repetia Meu objetivo) e separa Minhas máquinas de À venda na concessionária. Telas de veículos, construção e configurações agrupadas por função.
- Mudança só de interface: preços, regras, controles e saves iguais.

### LAB 0.1.114 — Avisos visíveis no mapa
- Carreira e Sandbox: avisos pontuais (lugar localizado, partida salva, veículo retirado, falta de espaço) aparecem numa barra na parte de baixo do mapa, mesmo com o menu fechado. Somem sozinhos ou no ✕; quando há próximo passo, trazem o botão (Caminhar, Abrir balcão, Ver ficha, Demarcar campo).
- Confirmar e Cancelar da demarcação saem do menu para uma barra própria. Progresso contínuo dos ajudantes continua só no menu. Saves e regras iguais.

### LAB 0.1.115 — Cabana inicial remodelada
- Carreira: a cabana ganhou fundação de pedra, tábuas envelhecidas, telhado de zinco danificado com madeiramento à vista, chaminé com lareira, janelas com venezianas, porta com reforços diagonais, varanda com degraus, barril e toco. Mesmo lugar, mesmos móveis e mesmos objetivos.
- O piso é elevado: a câmera sobe pelos degraus, único acesso à varanda. A porta abre sozinha quando o jogador se aproxima. Medidas em `CABIN` (`campaign-arrival-001.js`), usadas pelo modelo e pelas colisões; casca em `campaign-cabin-shell-001.js`.
- Na abertura, a calota do caminhão cai pelo lado da estrada, para não atravessar os degraus. Saves sem mudança de formato; jogador salvo sobre um objeto novo é levado ao ponto livre mais próximo.

### LAB 0.1.116 — Estabilização da base (01.1)
- Escavadeira: não fica mais presa quando a borda do próprio buraco cede sob a esteira; pode sair, desde que o movimento não aumente o desnível. Ao reabrir a partida, permanece onde parou em vez de ser deslocada. O limite para entrar em degraus altos é o mesmo (1,08).
- Arado e semeadeira engatados no trator grande são desenhados e salvos no pino real (antes, 0,09 célula adiantados, com um salto ao soltar).
- Sem mudança em regras, controles ou formato do save.

### LAB 0.1.117 — Carretinha dobrada no engate (01.2, parte 1)
- Trator compacto: ao chegar ao ângulo máximo do engate, a carretinha é empurrada junto com o trator em vez de travá-lo. O ângulo máximo e as colisões são os mesmos.
- Quinas de construções não encaixam mais no meio do trator ou da carretinha. Ao raspar numa quina, as rodas cedem devagar para o lado livre e o contato afasta o corpo aos poucos; de frente para uma parede, o trator para como antes. Vale só para o trator compacto.
- Carretinha encostada numa parede desliza com o engate em vez de prender o conjunto.
- Carretinha solta em curva: o trator pode se afastar dela (nunca avançar sobre ela) e reengatar no ângulo em que a soltou.
- Sem mudança no formato do save.

### LAB 0.1.118 — Engate junto a obstáculos (01.2, parte 2)
- Arado e semeadeira soltos rente a uma parede, num canto ou ao lado de outro implemento voltam a engatar quando o trator está alinhado. O implemento pode encostar no obstáculo ao acompanhar o pino, sem o miolo entrar nele, e o trator consegue sair.
- Com o trator desalinhado e pouco espaço, o aviso agora diz para alinhar melhor.
- A carretinha rente a uma parede se ajusta ao pino ao engatar.
- Salvar com o implemento encostado e reabrir mantém o engate, em vez de devolvê-lo ao pátio. Sem mudança no formato do save.

### LAB 0.1.119 — Logística integrada, etapa 02.1
- O silo recebe a carretinha com o mesmo alcance nos quatro lados (antes, dois lados tinham uma faixa sem resposta).
- Silo quase cheio recebe o que couber, e o restante continua na carretinha. O aviso informa o espaço antes de descarregar.
- Com silos próximos, descarrega no mais perto que tenha espaço. Um silo cheio não esconde a moenda ao alcance.
- Conservação de carga conferida da carretinha até a venda, com recarregamento no meio. Sem mudança no formato do save.

### LAB 0.1.120 — Caminhão no depósito (02.2)
- O caminhão carrega farinha direto do Depósito logístico, além da moenda antiga, na Carreira e no Sandbox. O minimapa e os avisos indicam o ponto com farinha mais próximo.
- A rota automática também pode começar no depósito: o caminhão espera completar a carga e só parte com menos se a produção ficar 10 s parada.
- Sem moenda antiga, no Sandbox, um depósito já libera o caminhão. O primeiro pedido de farinha considera o que está nos depósitos.
- Sem mudança no formato do save, nos preços ou na capacidade.

### LAB 0.1.121 — Milho e canola na carretinha (02.3)
- A carretinha do trator pequeno recebe trigo, milho ou canola da colheitadeira, um grão por vez: só aceita outro depois de vazia. A cor da carga acompanha o grão.
- Descarrega qualquer um dos três no silo. Na Carreira, também na moenda manual; no Sandbox, a moenda antiga continua só com trigo.
- Na Carreira, a transferência da colheitadeira para a carretinha, antes oculta, fica disponível com o trator pequeno.
- O save só ganha o tipo do grão quando a carga não é trigo; saves antigos abrem como trigo.

### LAB 0.1.122 — Obra sobre vegetação; mover e girar
- Pedras, grama e arbustos que encostam na estrutura somem, mesmo nascidos na célula vizinha ou já movidos. Voltam se a estrutura sair.
- Toda peça da Construção pode ser movida e girada depois de pronta: pelo painel dela ou em Construção → Mover ou girar estrutura. Estoque, receita e produto vão junto; o par subterrâneo anda junto.
- O silo gira no próprio lugar; moenda, prensa e depósito giram em torno de uma das pontas.
- A recusa diz o motivo: árvore, veículo, estrada, água, plantação ou outra construção.
- Sem mudança no formato do save.

### LAB 0.1.123 — Fubá e óleo no caminhão (02.4)
- O caminhão leva farinha, fubá ou óleo, um produto por viagem, da moenda ou do depósito. **Trocar para…** escolhe o produto quando há mais de um.
- Venda na entrega: fubá R$ 13 e óleo R$ 11 nos dois modos. A farinha mantém R$ 8 na Carreira e R$ 10 no Sandbox.
- A rota automática repete o produto da viagem e espera por ele no depósito. O primeiro pedido e a oferta da Raptor contam só farinha.
- A carga aparece com cor e formato próprios. O save só ganha o produto quando não é farinha; saves antigos abrem com farinha.

### LAB 0.1.124 — Pedidos recorrentes (03.1)
- A Loja agrícola (Sandbox) e o Mercado Agrícola (Carreira) oferecem três pedidos por rodada, um de cada produto, com 32, 64 ou 96 unidades. Um pedido por vez.
- A entrega é de caminhão, em quantas viagens for preciso; a rota automática conta. Cada carga é paga pelo preço normal e o bônus (30%, 40% ou 50% da carga) sai ao completar no prazo de 15, 25 ou 35 minutos de jogo.
- Perder o prazo não tem multa e traz novos pedidos. Desistir não custa nada e mantém as mesmas ofertas.
- No Sandbox, abre depois do primeiro pedido de farinha; na Carreira, com o caminhão comprado e aceito no balcão.
- O save ganha o campo `shopOrders`; saves antigos abrem sem pedido ativo.

### LAB 0.1.125 — Custo das construções (03.2)
- As construções logísticas passam a ser pagas com o saldo, nos dois modos: esteira R$ 4 por célula, divisor e combinador R$ 20, par subterrâneo R$ 30, depósito R$ 160, silo R$ 200, moenda e prensa R$ 240.
- O preço aparece no catálogo e antes de confirmar. Sem saldo, a obra não acontece e a barra mostra quanto falta.
- Mover e girar continua gratuito. Remover devolve o valor pago.
- Estruturas de saves antigos continuam no lugar, sem cobrança; por terem sido gratuitas, não devolvem dinheiro. A peça paga guarda o valor em `paid`.

### LAB 0.1.126 — Primeiras horas da Carreira
- O objetivo acompanha a colheita manual até o campo esvaziar e, depois do baú, leva até a porta da cabana. Os textos usam a cultura do campo.
- Depois de comprar o trator, uma aula opcional segue o estado real: soltar a carretinha, engatar o arado, baixar e arar. **Meu objetivo → Já sei usar o trator** dispensa a aula.
- Na Carreira, o trator pequeno e a colheitadeira mostram uma linha de situação e um botão com a próxima ação. **Escolher cultura** aparece na hora de semear.
- Marcar um campo novo não troca o objetivo se o atual ainda tem safra. Em pé em outro campo com trabalho pendente, **Cultivar este campo** faz a troca sem abrir o Menu. O primeiro canto da demarcação fica visível no terreno.
- Um save da Carreira volta a pé, com o objetivo na tela.
- No Mercado, a entrega pronta aparece primeiro e as vendas zeradas somem. O nome da loja é sempre Concessionária SET7.
- Colheitadeira de R$ 560 para R$ 540. O save ganha o campo opcional `tractorTaught`; saves antigos abrem normalmente.
