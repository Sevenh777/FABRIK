# FABRIK · Laboratório 3D (0.4.0)

Experimento independente: não importa scripts do jogo oficial, não usa localStorage e não altera saves nem versão do jogo.

- Three.js 0.160.1 via CDN jsDelivr (internet e WebGL 2 necessários).
- Mineradora procedural inspirada no modelo OpenSCAD V2, não uma conversão exata. Geometria compartilhada por InstancedMesh, separada em corpo, cabeçote, broca, pistões, roletes e minério. Lotes de até 8 × 8 máquinas com descarte de lotes fora da câmera. Três níveis de detalhe: LOD 0 integral (2.896 triângulos/máquina), LOD 1 simplificado com broca e minério animados, LOD 2 estático. O nível automático usa tamanho aproximado de 2,6 unidades projetado em pixels CSS; como a câmera é ortográfica, usa um nível para toda a cena. Histerese nos limites: 0→1 abaixo de 64 px, 1→0 acima de 80 px; 1→2 abaixo de 21 px, 2→1 acima de 29 px. Permite saltar diretamente entre 0 e 2. O seletor permite forçar qualquer nível para comparar.
- Câmera ortográfica, controles de órbita/pinça, rotação de 90°, enquadramento total e aproximação. Cargas de 1/100/500/1000/2000 máquinas.
- Métricas reais de requestAnimationFrame: FPS médio, ms/quadro, P95, média dos 1% quadros mais lentos expressa em FPS. Triângulos e draw calls são os contabilizados por WebGLRenderer.info.render; com sombras, incluem passes adicionais. O número de máquinas em lotes visíveis é uma estimativa conservadora, não contagem exata por objeto.
- Resolução padrão limitada a 1 pixel físico por pixel CSS (opções 0,75/1/1,5, limitadas pelo DPR do dispositivo). Sombras desligadas por padrão, iluminação ativa.
- Não há simulação industrial real, colisão, saves nem transporte real; minério é uma animação demonstrativa.

## Protocolo
Escolha carga, clique em Ver todas, aguarde estabilizar, clique em Medir 12 s e não mova a câmera. Copie o resultado. Repita para 100, 500 e 1000; use 2000 somente se a carga anterior estiver estável. Compare LOD Auto e Off / 0 com a mesma carga, câmera, resolução, sombras e animações. Depois compare animações e sombras desligadas/ligadas. LOD 2 não anima por projeto. O relatório registra nível e modo de LOD. Repita no celular e PC. A aproximação mede outro cenário (menos lotes visíveis) e não deve ser comparada diretamente ao enquadramento total.

Alvo: 60 FPS em carga normal, 30 FPS ou mais sob carga alta. Um benchmark isolado não garante o desempenho do jogo completo.

## Fábrica funcional — LAB 0.4.0
Acesse `fabrica/`. O benchmark 0.2.0 permanece disponível. Simulação independente a 400 ms por tick, minério → ferro → engrenagem → depósito; 1/10/50/100/200 linhas (10/100/500/1000/2000 estruturas). Construção livre de custo em células de teste, direção de saída, giro, remoção, inspeção e pausa. Cada máquina ocupa uma célula experimental de 2,75 unidades; jazidas infinitas, sem combustível, economia, caminhões ou saves nesta versão. Esteiras de capacidade 1, transferências direcionais por snapshot, sem saltos de células. LOD automático, materiais instanciados oriundos do estado das esteiras, benchmark com ticks e engrenagens entregues durante a medição. Use Linha 1 e zoom para edição; toque no chão da célula. A fábrica é uma simulação simplificada e não reutiliza o motor oficial.

### Teste de culling — 200 linhas
Selecione 200 linhas e aguarde a reconstrução. Faça uma medição de 12 s com **Ver tudo**; depois clique em **Linha 1** e faça outra medição sem alterar LOD, animação ou sombras. O relatório registra o enquadramento, lotes visíveis e estruturas contidas nesses lotes, além de FPS, 1% low, triângulos e draw calls. O HUD mostra a proporção de lotes visíveis em tempo real. A câmera distante também amplia o plano de corte para não recortar a fábrica no enquadramento total. Compare os resultados no mesmo aparelho e na mesma orientação de tela. A simulação industrial continua atualizando todas as máquinas; o culling reduz somente o trabalho de renderização.
