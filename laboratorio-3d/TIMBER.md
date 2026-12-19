# TIMBER · LAB 0.3.49

**Base:** LAB 0.3.48, `23cc696eb6127d9927ac8f44f9a7f13b95c46bad`. O território oficial permanece em 192 × 192.
**Escopo:** LAB 3D; sem mudanças na FERRUM.INC, empresas de outras regiões, Projeto Éter, economia ou controles.

## Uma empresa, dois tipos de interface

A mesma máquina lógica `lumberyard` permanece nas coordenadas do save, com o mesmo índice, região, reputação, ofertas, progressão e três entradas ativas. Seu antigo galpão passa a ser a doca de recebimento legado da TIMBER; não existe uma segunda serraria ou empresa comercial. O complexo de **144 células** ocupa o terreno seco e desimpedido mais próximo que se conecta à estrada já existente. O núcleo não cria máquinas para representar o complexo, nem salva objetos decorativos no grid. O trecho até o portão preserva a estrada preexistente e não libera construções em regiões bloqueadas. O restante da rede de vilas é preservado.

Se não existir área segura de 12 × 12 com conexão, permanece o visual legado e todas as entregas funcionam; nenhum recurso, veículo já estacionado num sólido nem construção do jogador é removido para forçar encaixe. O pátio não é encolhido. Nenhuma alteração no esquema do save. A reserva é derivada na abertura do mapa e é protegida da construção, inclusive de terminais subterrâneos; o corredor externo admite esteiras nas células especificadas. Por ser derivado, um descarte/reconstrução de obstáculos de um save antigo pode liberar um encaixe mais próximo em outra abertura. As próximas entradas devem ancorar a posição quando se tornarem comerciais.

## Três portas futuras

Os registros em `core.publicRoads.timber.ports` seguem o formato local/direção usado no núcleo para as portas de máquinas. São metadados, não destinos do tick industrial. Referenciam `companyId: "lumberyard"`, têm `type: "material-input"`, conectam a duas células ortogonalmente adjacentes e usam **Y = 0,26**, o nível da superfície da esteira existente.

| ID estável | Célula interna local (X, Z) | Célula externa local (X, Z) | Sentido local |
|---|---|---|---|
| `lumberyard.material-in.1` | (0,5; 1,5) | (-0,5; 1,5) | +X |
| `lumberyard.material-in.2` | (0,5; 2,5) | (-0,5; 2,5) | +X |
| `lumberyard.material-in.3` | (0,5; 3,5) | (-0,5; 3,5) | +X |

O jogo permite instalar uma esteira no ponto externo quando a região permite construir. Com `enabled: false`, o destino interno continua sem máquina: o material para no fim da esteira, não gera pagamento nem é descartado. A doca legada continua recebendo na direção e nas células anteriores. As toras, veículos e peças animados na TIMBER não têm vínculo com esse fluxo.

## Divisão do código

- `timber-site-001.js`: identidade, planta, portão, ponto futuro de interação, portas rotativas e encaixe protegido.
- `timber-motion-001.js`: volumes de colisão e envelopes de carga, circulação e corte com funções determinísticas.
- `timber-inc-001.js`: modelo Three.js; texturas compartilhadas, lotes instanciados, serragem no contato da lâmina, garra articulada, trajetórias com aceleração/pausa, tratamento dia/noite, limites de partículas e descarte explícito. A reposição visual de toras ocorre atrás do alimentador e da cobertura da descarga.
- `village-roads-001.js`, `village-scenery-001.js`, `environment-037.js`: encaixe, aproximação, ciclo de vida, remoção seletiva de decoração e colisões no mundo.
- `fabrik-regiao-043.js`: proteção da área física e das conexões na construção; nenhuma alteração no tick ou no código de comércio. `construcao-01.html`: integração jogável, apron legado e versão.
- `tests/timber.mjs`: testes de área, proteção, contato das portas, comércio antigo, saves, rotação, descarte, culling e ciclos completos.

**Escala medida no jogo:** grade de 1 unidade por célula; câmera operacional em 0,92; piso da esteira em 0,26; veículo leve do jogo com raio 0,20 e semi-eixo 0,39. Beiral de 2,48, cumeeira de ~3,34 e chaminé de ~3,08; a largura útil do portão é superior a 2 células. A portaria, as estufas, a cobertura corrugada, o pátio aberto e as três portas no lado esquerdo seguem a referência conceitual entregue. O tratamento é procedural e low poly, não réplica pixel a pixel.

## Futuro: realocação e recebimento efetivo

`timberPose(x,z,turn)` usa quartos de volta e é aplicada tanto ao grupo Three.js quanto aos pontos/colisões e aos vetores de direção. A geometria não precisa ser refeita ao mover ou girar. Antes de habilitar recebimento, validar a posição persistida, a borda navegável e as três células externas; conservar ou redirecionar explicitamente as linhas antigas, sem consumir itens de um segmento desconectado. Uma eventual mudança deve tratar o encaixe visual separado do registro lógico `lumberyard` e preservar seus contratos e a referência da doca legada. Nenhuma migração ou expansão é aplicada aqui.

## Validação e limites

- Testes de regressão em Node cobrem 24 mapas determinísticos com proteção de narrativa, partida reaberta com 1.100 esteiras, continuidade de contrato e material retido nas portas. Em 23 mapas coube o lote protegido; 1 manteve a solução legada. Ciclos de movimento amostrados a cada 25 ms em 840 s.
- A colisão usa as mesmas coordenadas locais do modelo e não depende de FPS, distância ou câmera. Animações e luzes temporárias obedecem à distância, enquadramento e opções gráficas.
- Há validação de navegador desktop com dados descartáveis; valores de renderização por software não equivalem a desempenho num telefone. A aprovação em Android com fábrica grande continua pendente.

### Medição preliminar do trecho da serraria

Mesmo save descartável, câmera isométrica fixa, resolução 1.000 × 650, mesma configuração, Chromium com SwiftShader, 44 quadros úteis por build. É um cenário de renderização por CPU muito mais lento que o jogo no celular: mede o custo relativo de pôr todo o complexo neste enquadramento, não o FPS esperado em Android.

| Build | Draw calls | Triângulos | FPS do ensaio | Frame médio | P95 | P99 |
|---|---:|---:|---:|---:|---:|---:|
| Oficial 0.3.48 | 146 | 135.114 | 4,19 | 238,6 ms | 483,4 ms | 500,0 ms |
| PR TIMBER 0.3.49 | 214 | 156.186 | 2,41 | 415,1 ms | 1.066,6 ms | 1.483,4 ms |

O cenário de referência não possuía o novo complexo naquela posição; mede o custo total que o modelo adiciona à cena. O orçamento cresceu localmente (+68 chamadas, +21.072 triângulos no quadro). Não há evidência suficiente para aprovar mobile: o PR fica como rascunho até comparar os tempos reais em Android, sobretudo perto da serraria com um save avançado aberto.

### Revisão visual

A placa da fachada da serraria foi removida para não cruzar o telhado. A identidade visual fica apenas no portão principal, sem placa adicional na doca legada. Não houve alteração nas entregas, no mapa nem nos saves.

Os pilares intermediários do galpão de recebimento foram removidos das três linhas. A cobertura continua apoiada pelas extremidades e os vãos foram verificados até a altura de carga.
