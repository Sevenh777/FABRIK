# Trator FABSE7 · LAB 0.1.126

No Sandbox, abra **Menu → Veículos → Lavoura → Trator FABSE7**. O modelo V3 recebeu a marca FABSE7 nas laterais, vidros transparentes e interior simplificado. A versão original continua em **Trator médio SET7**. A troca usa a mesma vaga para preservar posição, garagem, reboque e implementos.

- `fabse7.glb` e `fabse7-001.js` contêm a geometria e o controle dos quatro conjuntos duplos. O eixo dianteiro esterça até 25° por lado. A distância entre eixos acompanha a escala da malha.
- `agro.js` e `tractor-model-001.js` integram a seleção, o modelo, as câmeras e os implementos. O GLB carrega sob demanda. O campo opcional `fleetPos.medium.fabse7` fica no save do Sandbox. Saves sem esse campo continuam com o SET7. A Carreira mantém a frota original.
- Versão e cache atualizados em `index.html`, `agro.js`, `agro.webmanifest` e testes de entrada. Histórico e próximos passos no README e em PROXIMA-TAREFA.

Os 355 testes existentes passaram. O novo teste `tests/fabse7.mjs` carrega o GLB e verifica marca, pivôs, esterçamento, visibilidade dos implementos, câmera e retorno ao modelo original. Em Chromium com WebGL por software, a seleção no painel, entrada, gravação, recarga e retorno ao SET7 funcionaram. Falta medir FPS e validar os controles em Android. A colisão usa o volume do trator médio, sem colisão individual das garras dos pneus.
