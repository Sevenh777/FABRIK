# Estação de Lançamento Abandonada · LAB 0.3.63

Cenário inerte do futuro megaprojeto. Identificador permanente: `megaproject.launch-station` (`root.userData.megaprojectId`, nome do grupo `megaproject_launch_station`). Sem foguete, sem luz, sem animação, sem restauração, sem gravação no salvamento, sem ocupar o grid.

## Arquivos
- `launch-station-layout-001.js`: constantes (1 un = 1 m), partes, colisão, limpeza de vegetação, distâncias de LOD.
- `launch-station-site-001.js`: escolha determinística do local fora do grid (relevo, afastamento do laboratório do Éter e do escritório).
- `launch-station-model-001.js`: geometria procedural, material por vértice (ferrugem, tinta, musgo), dois níveis de detalhe.
- `launch-station-001.js`: controlador (`sync`, `place`, `update`, `blocks`, `walkable`, `clears`).
- Integração: `environment-037.js` e `construcao-01.html` (reserva do local para as estradas).

## Estrutura
Coordenadas locais: origem no centro da laje, y=0 no topo do concreto, +Z para o lado do mapa. Reposicionar = `place({x,y,z,yaw})`.
Grupos independentes (`userData.stationPart`): `pad`, `tower_foundation`, `tower_frame`, `tower_platforms`, `access_arms`, `piping`, `antenna`, `auxiliary`, `debris`, `markings`, `vegetation`. Cada grupo é a unidade a trocar por uma versão restaurada.

## Coerência
Torre de 49,5 m, bloco de fundação inclinado (recalque do lado -X), treliça com dobra e pernas rompidas acima do painel 6. Mesa de lançamento elevada (3,4 m) com abertura de exaustão e túnel ao canal: o terreno do jogo cobriria qualquer cavidade escavada.

## Orçamento
Distante ≈ 15,7 mil triângulos, próximo ≈ 27,8 mil. Níveis construídos uma vez e guardados; folhas e capim instanciados; sem transparência.
Teste: `node tests/lab3d-launch-station.mjs`.
