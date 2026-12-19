# VÉRTICE · LAB 0.3.53

**Base oficial:** LAB 0.3.52, commit `10ca807ad5fa9fc4ae69f71239b67f5ff82329a1`. Alterações só em `laboratorio-3d/`, sem merge, sem expansão e sem mudanças nas demais empresas, receitas, contratos ou economia.

## Localização e composição

A VÉRTICE substitui exclusivamente o antigo cenário «Vértice Robótica», o polo de ID **8** na região **Expansão**. Esse polo não tinha recebimento nem contrato implementado; não se criou outra empresa. O encaixe usa uma área exata de **12 × 12 células** junto ao ponto rodoviário já cadastrado, com portão ligado à estrada e área externa seca para três esteiras. Ignora apenas a implantação do cenário antigo de ID 8; não retira jazidas, construções, veículos estacionados ou áreas narrativas. Se não houver área segura de 12 × 12, mantém o cenário anterior em vez de sobrepor progresso. O traçado gravado não é reescrito.

O modelo acompanha a referência: galpão alto com claraboias, portões e vigas metálicas, oficina lateral de torno/CNC, linha visível de montagem com três braços, área de testes, pátio logístico, subestação compacta, compressor, cercas, guarita, portão e três entradas à direita. A identidade usa azul `#376D91`, aço `#9AA9B5`, grafite `#263139`, prata `#D1D9DF` e o V geométrico sem slogan. Os materiais são procedurais e compartilhados. A escala seguiu as medidas do FABRIK: uma unidade por célula, superfície de esteira Y=0,26 e olho do jogador a 0,92. O galpão principal tem beiral a 3,07; o portão abre acima de 2 unidades.

## Logística: três bocas reais, comércio inativo

| ID permanente | Socket local X,Z | Célula externa X,Z | Sentido local |
|---|---|---|---|
| `vertice.material-in.1` | 11,5 · 6,5 | 12,5 · 6,5 | −X |
| `vertice.material-in.2` | 11,5 · 7,5 | 12,5 · 7,5 | −X |
| `vertice.material-in.3` | 11,5 · 8,5 | 12,5 · 8,5 | −X |

Os sockets seguem o padrão local/externo, altura, direção e identificação da TIMBER. Cada um tem `type: "material-input"`, `companyId: "vertice"`, `siteId: 8`, `enabled: false`. O usuário pode construir a esteira no ponto externo quando a região estiver desbloqueada. O jogo não consome itens no término, não paga, não altera estoques e não executa receitas. A cobertura usa pilares nas extremidades, fora dos três vãos, e as esteiras têm roletes e apoios até a recepção. O chão livre em frente existe no mapa, não apenas na cena: terreno seco sem jazidas, cerca ou outra estrutura. A animação de montagem não recebe nada do mapa industrial.

## Coerência mecânica, desempenho e realocação

O ciclo de 22 s percorre três paradas. Cada braço tem base, ombro, cotovelo, punho e dedos na mesma cadeia de transformações; recolhe a peça da bandeja, ergue, instala e solta. A peça segue a garra e depois a carcaça. Tampas escondem a reposição de peças e a rotação do ciclo nas extremidades. Um corredor separado tem empilhadeira, mastro e garfos articulados, e caixa apoiada. Tornos, banco de testes, exaustores e sinalizadores animam em ciclos determinísticos. Luzes noturnas não projetam sombras próprias; a geometria reaproveita lotes e materiais, os detalhes e o tempo de animação são reduzidos com a distância.

`verticePose(x,z,turn)`, `verticeWorld`, `verticeLocal` e `verticePorts` são compartilhados com a cena, colisões e indicação logística. As caixas de colisão não dependem de câmera ou LOD. O grupo pode ser girado/transladado sem regravar o modelo. Ao migrar a empresa no futuro: manter o ID, validar lote, veículos, jazidas, estradas, área de aproximação e conexões; recalcular só a ligação da estrada e o destino das esteiras, nunca mover a fábrica do jogador silenciosamente. Não há migração nem formato de save novo nesta versão.

## Arquivos

- `vertice-site-001.js`: ID, três interfaces, transformação, lote, colisões e ligação à estrada.
- `vertice-motion-001.js`: ciclo da carcaça, punhos e empilhadeira em coordenadas locais.
- `vertice-001.js`: geometria, texturas, animação, iluminação, LOD e liberação de recursos.
- `village-roads-001.js`, `village-scenery-001.js`, `environment-037.js`: substituição do cenário e integração com o mundo.
- `fabrik-regiao-043.js`, `construcao-01.html`: proteger o lote, manter entradas externas construíveis, localizar e carregar a nova versão.
- `tests/vertice.mjs`: terreno protegido, saves, três portas inativas, matemática dos braços, volume da empilhadeira, rota, rotação, raycast, culling e descarte.

## Verificação

61 testes automatizados, incluindo 24 mapas com proteção narrativa (24/24 lotes completos), reabertura do save com itens retidos nas três entradas, 4.400 amostras de cinemática, verificação dos punhos da cena Three.js girada, percurso completo da empilhadeira, vãos livres e deslocamento alternativo. O jogo carregou um save do LAB 0.3.52 em Chromium e foi inspecionado em visão isométrica, operacional e noturna; sem erros de página observados. As fotos são desse jogo, não imagens de referência.

O benchmark padrão exclui empresas decorativas. Foi feita comparação no próprio jogo com Chromium/SwiftShader, mesmo save, câmera e resolução de 1.060 × 670; 34 quadros após aquecimento. Os tempos de renderização por software não são previsão de FPS em Android. Ainda falta medir em um aparelho real, especialmente com fábrica avançada próxima.

| Build | Draw calls | Triângulos | FPS | Frame médio | P95 | P99 |
|---|---:|---:|---:|---:|---:|---:|
| LAB 0.3.52, polo anterior | 48 | 65.343 | 6,54 | 152,9 ms | 350,1 ms | 366,6 ms |
| LAB 0.3.53, VÉRTICE | 128 | 89.221 | 4,41 | 227,0 ms | 500,0 ms | 516,7 ms |

O lote novo acrescenta geometria e custo perto da fábrica. Agrupar cada segmento rígido dos braços e da empilhadeira reduziu as chamadas da mesma cena de 141 para 128, mas a amostra por software não demonstrou ganho estável de tempos. Validação no Android ainda aberta. Por padrão, luzes, animações e níveis de detalhe respeitam distância e configurações.
