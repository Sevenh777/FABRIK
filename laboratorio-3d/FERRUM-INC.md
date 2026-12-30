# FABRIK 3D · FERRUM.INC

LAB 0.3.48, baseado no LAB 0.3.46 (`b39d639`). A FERRUM.INC substitui o cenário da siderúrgica do polo 2, na região do Ferro. Nenhuma sede adicional, nenhum contrato novo e nenhuma alteração de save, estrada, economia ou território.

> Desde o LAB 0.3.143, a FERRUM também faz encomendas. Ver "Encomendas".

## Encomendas (LAB 0.3.143)

- Encomenda só metal processado (`orders` em `company-catalogs-001.js`); continua comprando tudo o que já comprava (`buys`). Comuns, urgentes e recorrentes seguem as regras das outras empresas: oferta, fila, prioridade, prazo, cancelamento, reputação e histórico.
- Exige a região Ferro (2) liberada. Vender e comprar no balcão continua sem exigir região.
- Entrega pelo inventário, no painel, ou por esteira na **Expedição da região Ferro**: a empresa não tem docas. O que uma encomenda pede vai para ela, conforme o destino escolhido; o resto é vendido pelo mercado. Com a venda da Expedição pausada, só o que foi encomendado entra.
- Save: usa o mesmo registro comercial (`company`) das outras. Saves sem ele, ou só com vendas, abrem e passam a oferecer. Um save gravado na 0.3.143 não abre em versões anteriores.
- Teste: `node --test laboratorio-3d/tests/contratos-ferrum.mjs`.

## Instalação e implantação

- Galpão de dois vãos abertos, alto-forno e plataformas ao fundo, moegas e esteiras à esquerda, ponte rolante no pátio central, expedição à direita e portaria alinhada à estrada. A malha inclui corrugação, vãos, grades, estoque metálico, paletes, tambores, marcas de pneus e paredes industriais.
- As duas placas usam o F angular aprovado e o texto **FERRUM.INC / METAL • ENGENHARIA • PROGRESSO**. A arte é procedural; a imagem de referência não é usada como textura.
- O modelo nasce em coordenadas locais, com posição, rotação e escala aplicadas no grupo. Há pontos de portaria, recebimento e expedição, sem interações comerciais.
- O ID, o ponto no save e a rede de estradas não mudam. A implantação usa 12 × 8 células inteiras e altura fixa; o topo da chaminé maior chega a 9,95 unidades do jogo. A disposição pode girar ou se ajustar perto do mesmo acesso, depois de verificar água, jazidas, estruturas, veículos estacionados, terrenos de outras empresas e zonas narrativas. Um acesso curto, quando necessário, é só visual e não altera a malha rodoviária. Se não couber, resta uma placa quando houver espaço seguro, nunca uma versão miniatura. A planta não pode ser reconstruída sobre construções futuras: na próxima atualização da cena o encaixe é recalculado, sem mover o que foi construído.
- Barreiras fixas têm colisões locais; pátio e entrada são livres. Empilhadeiras e cargas são cenográficas e não criam colisões móveis nem mexem na simulação. A moto mantém as regras de circulação da estrada.

## Correção da escala e trajetos (0.3.48)

- Escala independente de largura, profundidade e altura. O terreno, a passagem da moto e o ID do polo continuam intactos.
- Duas faixas separadas de empilhadeira, marcha a ré na chegada e curso dos garfos limitado; o corredor é verificado com a largura do veículo e a projeção da carga.
- A carga da ponte rolante só passa sob o vão central e dentro de uma faixa de altura livre. Os roletes passam a girar em torno do próprio eixo transversal; os exaustores têm bases sobre os telhados e o vapor emerge acima do equipamento.
- Validação em 16 sementes, todas com lote de 96 células, além de uma cópia descartável de save anterior. Amostras da animação a cada 25 ms durante 391 s confirmam separação de trânsito, carga, galpões, alto-forno, esteiras e estoque de pátio.

## Atividade e custo do modelo (referência do LAB 0.3.47)

- Minério e roletes em movimento nas esteiras, exaustores, forno em pulsação, faíscas, fumaça, vapor intermitente, sinalizador, ponte rolante com subida/descida de carga e duas empilhadeiras com percursos próprios.
- A iluminação noturna usa materiais emissivos e áreas de luz no piso, sem novas luzes dinâmicas com sombra. Respeita opções de iluminação, partículas e detalhe do LAB.
- Lotes de instâncias reutilizam geometrias e materiais. Fora do campo da câmera o grupo não envia desenho nem atualiza animações. No perfil Básico os detalhes próximos entram a uma distância menor, e partículas usam menos instâncias.
- Cena 3D no Chromium com SwiftShader, mesmo save, câmera e perfil Alto: **66 → 103 chamadas** e **86.996 → 122.087 triângulos** com a siderúrgica em quadro. É um custo visual local, não uma medição de FPS.
- Núcleo visual em Node, 2.000 atualizações por cenário: Alto próximo **0,0275 ms em média** (P95 0,0543 ms; 39.496 triângulos do complexo); Básico próximo **0,0152 ms** (P95 0,0165 ms; 15.136 triângulos); fora do campo **cerca de 0,0004 ms**, sem atualizações das animações nem chamadas do complexo. Os valores de Node não incluem renderização ou GPU.

## Validação

43 testes automatizados no LAB 0.3.48. Em 16 mapas com semente, preservação de ID/rotas e encaixe sem sobreposição. Main e candidata preservaram o mesmo estado e a rede após 128 ticks, usando uma cópia descartável de save legado. Testes também cobrem corredor livre, bloqueio de paredes, objetos em área protegida, reconstrução e ausência de animações fora da tela. O jogo no navegador foi aberto de dia e à meia-noite, com verificação da portaria em primeira pessoa. Não foi medido FPS em Android físico; validar panorâmica e circulação no celular antes do merge.
