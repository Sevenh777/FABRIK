# FABRIK Agro · Laboratório 0.1.7

Protótipo independente, pensado como possível expansão do FABRIK 3D no futuro. Não é DLC integrada, e não ativa nenhuma função no jogo oficial.

## Jogar

Abra `laboratorio-agro/index.html` por HTTP. **Meu campo** enquadra o campo inicial (8×8). Toque nele e use o trator para arar e semear. Depois da maturação, use a colheitadeira, leve o trigo à grade amarela e descarregue para ensacar no estoque. Use as setas na tela ou WASD/setas no teclado, Espaço para o implemento e E para descarregar. Em **Caminhar**, arraste para olhar e use as setas para andar. **Empresas** localiza os oito pontos da malha rodoviária. **Demarcar** permite criar outros campos.

## Fronteira com o FABRIK 3D

- Geografia: mapa de 192×192 do FABRIK 3D, exportado com semente reproduzível para estabilizar este primeiro laboratório. Mantém terreno, água, vegetação, estradas, empresas e pontos de referência. As empresas são cenário, sem contratos nem comércio. O mapa não é sorteado a cada partida.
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

Gire pelo aro ou deslize no miolo do volante à esquerda. A barra à direita é progressiva: acima do meio, frente; abaixo, ré. Use os dois dedos simultaneamente. Ao soltar o volante ele centraliza; ao soltar a barra ela volta ao neutro e o veículo freia. Caminhada continua com setas e o teclado continua disponível para dirigir.

### Estados visuais da lavoura

Solo neutro claro, arado escuro com sulcos largos e semeado com linhas finas e marcas de grão. A textura responde imediatamente à passada do implemento, inclusive num campo parcialmente trabalhado. Depois de concluir a semeadura, o relógio salvo do campo avança por broto (8 s), crescimento médio (20 s), crescimento total (32 s), amadurecimento (44 s) e pronto para colher (60 s). A colheita só é liberada no último estágio. O painel do campo mostra o nome da etapa, o tempo restante e uma legenda. Não há nova mecânica de fertilizante ou estações.

O trator não usa a malha de colisão dos enfeites, árvores, jazidas ou prédios antigos importados do mapa. Só os futuros objetos sólidos do Agro usam o cadastro `agroSolids`. Limites do território e rios sem passagem continuam sendo restrições do terreno, não colisões de cenário. Caminhada e colheitadeira não mudaram.

### Analógico a pé

Em **Caminhar**, arraste o analógico da esquerda para se mover, inclusive na diagonal. Quanto mais afastado do centro, mais rápido você anda. Arraste a visão com o outro dedo; **Inspecionar** continua no lado direito. Ao soltar o analógico, a caminhada para. WASD e setas do teclado permanecem ativos; nenhum controle dos veículos foi substituído nesta versão.

### Descarga na borda

Não é preciso estacionar o corpo da colheitadeira em cima da grade. Pare com a grade ao alcance do tubo: o contorno verde confirma que a descarga está disponível. O painel aponta a grade, informa quando é preciso parar e distingue tanque vazio de estoque cheio. Uma descarga parcial não perde o trigo que não coube.
