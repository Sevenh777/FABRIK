# FABRIK · Laboratório 3D (0.1.0)

Experimento independente: não importa scripts do jogo oficial, não usa localStorage e não altera saves nem versão do jogo.

- Three.js 0.160.1 via CDN jsDelivr (internet e WebGL 2 necessários).
- Mineradora procedural inspirada no modelo OpenSCAD V2, não uma conversão exata. Geometria compartilhada por InstancedMesh, separada em corpo, cabeçote, broca, pistões, roletes e minério. Lotes de até 8 × 8 máquinas com descarte de lotes fora da câmera. Sem LOD nesta primeira versão.
- Câmera ortográfica, controles de órbita/pinça, rotação de 90°, enquadramento total e aproximação. Cargas de 1/100/500/1000/2000 máquinas.
- Métricas reais de requestAnimationFrame: FPS médio, ms/quadro, P95, média dos 1% quadros mais lentos expressa em FPS. Triângulos e draw calls são os contabilizados por WebGLRenderer.info.render; com sombras, incluem passes adicionais. O número de máquinas em lotes visíveis é uma estimativa conservadora, não contagem exata por objeto.
- Resolução padrão limitada a 1 pixel físico por pixel CSS (opções 0,75/1/1,5, limitadas pelo DPR do dispositivo). Sombras desligadas por padrão, iluminação ativa.
- Não há simulação industrial real, colisão, saves nem transporte real; minério é uma animação demonstrativa.

## Protocolo
Escolha carga, clique em Ver todas, aguarde estabilizar, clique em Medir 12 s e não mova a câmera. Copie o resultado. Repita para 100, 500 e 1000; use 2000 somente se a carga anterior estiver estável. Compare animações e sombras desligadas/ligadas, mantendo a resolução igual. Repita no celular e PC. A aproximação mede outro cenário (menos lotes visíveis) e não deve ser comparada diretamente ao enquadramento total.

Alvo: 60 FPS em carga normal, 30 FPS ou mais sob carga alta. Um benchmark isolado não garante o desempenho do jogo completo.