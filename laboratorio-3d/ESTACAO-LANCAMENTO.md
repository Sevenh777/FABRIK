# Estação de Lançamento Abandonada · LAB 0.3.64

Cenário inerte do futuro megaprojeto. Identificador permanente: `megaproject.launch-station` (`root.userData.megaprojectId`, nome do grupo `megaproject_launch_station`). Sem foguete, sem luz, sem animação, sem restauração, sem gravação no salvamento. Fica DENTRO da área jogável: o jogador pode caminhar até ela e observá-la de perto.

## Quadro de procedimento (LAB 0.3.83)
Placa enferrujada na face da torre voltada para a mesa de lançamento (`launch-station-sign-001.js`). Dá a ordem da senha do cofre citando lugares, não números: protocolo (laboratório), contenção (ATLAS), energia (INFIN). Sem interação nem gravação no save.

## Arquivos
- `launch-station-layout-001.js`: constantes (1 un = 1 m), partes, colisão, limpeza de vegetação, distâncias de LOD.
- `launch-station-site-001.js`: local dentro do grid: posição preferida (96,158), região 7, logo ao sul da área inicial, rampa voltada para ela; reserva quadrada de 37×37 células; fallback ranqueado para mapas/saves em que o local esteja ocupado.
- `launch-station-model-001.js`: geometria procedural, material por vértice (ferrugem, tinta, musgo), dois níveis de detalhe.
- `launch-station-001.js`: controlador (`sync`, `place`, `update`, `blocks`, `clears`, `reservation`).
- Integração: `environment-037.js` e `construcao-01.html` (reserva do local para as estradas).

## Local e reserva
Em jogo novo, `createFabrik3DCore` (em `construcao-01.html`) passa `sceneryReserved` ao núcleo (`fabrik-regiao-043.js`): jazidas, nave, rios/lagos e construções do jogador evitam as 1369 células da estação (construir ali é recusado com "Área reservada da Estação de Lançamento"). Em saves antigos nada é movido: se o local preferido estiver livre usa-o, senão escolhe o melhor local livre; a reserva não é gravada no save. Colisão só nos volumes sólidos (mesa, base da torre, canal, casa de controle, tanque); a laje é transitável.

## Estrutura
Coordenadas locais: origem no centro da laje, y=0 no topo do concreto, +Z para o lado do mapa. Reposicionar = `place({x,y,z,yaw})`.
Grupos independentes (`userData.stationPart`): `pad`, `tower_foundation`, `tower_frame`, `tower_platforms`, `access_arms`, `piping`, `antenna`, `auxiliary`, `debris`, `markings`, `vegetation`. Cada grupo é a unidade a trocar por uma versão restaurada.

## Coerência
Torre de 49,5 m, bloco de fundação inclinado (recalque do lado -X), treliça com dobra e pernas rompidas acima do painel 6. Mesa de lançamento elevada (3,4 m) com abertura de exaustão e túnel ao canal: o terreno do jogo cobriria qualquer cavidade escavada.

## Orçamento
Distante ≈ 15,7 mil triângulos, próximo ≈ 27,8 mil. Níveis construídos uma vez e guardados; folhas e capim instanciados; sem transparência.
Teste: `node tests/lab3d-launch-station.mjs`.
