# FABRIK 3D — Ambiente de testes

Os pacotes npm existem **somente para testes**. O jogo continua rodando sem instalação e sem build, com Three.js carregado pela CDN.

## Requisitos
- Node.js `^22.12.0` ou `>=24.0.0` (o arquivo `.nvmrc` indica a linha 22). Ambiente verificado: Node 22.24.0 e npm 10.9.9, em Linux.
- Acesso ao registro npm na primeira instalação.

## Instalação limpa
    git clone https://github.com/Sevenh777/FABRIK.git
    cd FABRIK
    npm ci
    npm test

`npm ci` instala exatamente o que está em `package-lock.json`. O Playwright e o navegador não são necessários.

## Dependências (somente `devDependencies`, versões fixas)
| Pacote | Versão | Motivo |
|---|---|---|
| three | 0.160.1 | Mesma versão do importmap de `construcao-01.html`. Atualizar os dois juntos. |
| jsdom | 28.1.0 | DOM simulado. Versão escolhida por não ter alertas no `npm audit` na instalação. |

## Comandos
| Comando | Efeito |
|---|---|
| `npm test` | Executa todos os testes do FABRIK 3D |
| `npm test -- vidro timber` | Executa só os arquivos cujo caminho contém um dos termos |

São incluídos `laboratorio-3d/tests/*.mjs` e `tests/lab3d-*.mjs`; arquivos novos nesses padrões entram automaticamente. Os testes Python de `tests/` pertencem ao FABRIK 2D e não fazem parte deste comando.

## Situações
- **APROVADO:** o processo terminou com código 0.
- **REPROVADO:** asserção, erro de execução ou tempo limite de 180 s.
- **NÃO EXECUTADO:** pacote ou módulo não encontrado.

O comando termina com código 1 se algum arquivo não for aprovado.

## Resultado de referência — 29/12/2026
Linha de produção e bancada (0.3.142): **94 arquivos, 94 aprovados, 0 reprovados, 0 não executados.** Executados em paralelo, três por vez. Na rodada final, `capitulo-fabricacao` não terminou: sorteava mapas até achar um que quase não existe mais. O sorteio do teste foi corrigido e ele passou em três execuções seguidas.

| Arquivo | Resultado |
|---|---|
| `laboratorio-3d/tests/ajuda-inatividade.mjs` | APROVADO |
| `laboratorio-3d/tests/armazenamento.mjs` | APROVADO |
| `laboratorio-3d/tests/atlas.mjs` | APROVADO |
| `laboratorio-3d/tests/aurora.mjs` | APROVADO |
| `laboratorio-3d/tests/bancada.mjs` | APROVADO |
| `laboratorio-3d/tests/campanha-sem-loja.mjs` | APROVADO |
| `laboratorio-3d/tests/capitulo-armazenamento.mjs` | APROVADO |
| `laboratorio-3d/tests/capitulo-autonomia.mjs` | APROVADO |
| `laboratorio-3d/tests/capitulo-construcao.mjs` | APROVADO |
| `laboratorio-3d/tests/capitulo-contratos.mjs` | APROVADO |
| `laboratorio-3d/tests/capitulo-energia.mjs` | APROVADO |
| `laboratorio-3d/tests/capitulo-fabricacao.mjs` | APROVADO |
| `laboratorio-3d/tests/capitulo-logistica.mjs` | APROVADO |
| `laboratorio-3d/tests/capitulo-manutencao.mjs` | APROVADO |
| `laboratorio-3d/tests/capitulo-progressao.mjs` | APROVADO |
| `laboratorio-3d/tests/capitulos-iniciais.mjs` | APROVADO |
| `laboratorio-3d/tests/comercio-catalogos.mjs` | APROVADO |
| `laboratorio-3d/tests/comercio-pelo-mapa.mjs` | APROVADO |
| `laboratorio-3d/tests/compra-em-construir.mjs` | APROVADO |
| `laboratorio-3d/tests/compra-presencial.mjs` | APROVADO |
| `laboratorio-3d/tests/conquistas.mjs` | APROVADO |
| `laboratorio-3d/tests/contratos-especiais.mjs` | APROVADO |
| `laboratorio-3d/tests/contratos-integracao.mjs` | APROVADO |
| `laboratorio-3d/tests/contratos-prazo.mjs` | APROVADO |
| `laboratorio-3d/tests/contratos-simultaneos.mjs` | APROVADO |
| `laboratorio-3d/tests/cutscene-introducao.mjs` | APROVADO |
| `laboratorio-3d/tests/desgaste.mjs` | APROVADO |
| `laboratorio-3d/tests/diario-inventario.mjs` | APROVADO |
| `laboratorio-3d/tests/dr01.mjs` | APROVADO |
| `laboratorio-3d/tests/drone-dock.mjs` | APROVADO |
| `laboratorio-3d/tests/drone-flight.mjs` | APROVADO |
| `laboratorio-3d/tests/entregas-parciais.mjs` | APROVADO |
| `laboratorio-3d/tests/escola-industrial.mjs` | APROVADO |
| `laboratorio-3d/tests/eter-roadside.mjs` | APROVADO |
| `laboratorio-3d/tests/eter-story.mjs` | APROVADO |
| `laboratorio-3d/tests/ether-safe.mjs` | APROVADO |
| `laboratorio-3d/tests/fabricacao-manual.mjs` | APROVADO |
| `laboratorio-3d/tests/fabricadora.mjs` | APROVADO |
| `laboratorio-3d/tests/ferrum-inc.mjs` | APROVADO |
| `laboratorio-3d/tests/historico-contratos.mjs` | APROVADO |
| `laboratorio-3d/tests/hud-visibility.mjs` | APROVADO |
| `laboratorio-3d/tests/infin.mjs` | APROVADO |
| `laboratorio-3d/tests/infraestrutura-energetica.mjs` | APROVADO |
| `laboratorio-3d/tests/integracao-infraestrutura.mjs` | APROVADO |
| `laboratorio-3d/tests/laboratorio-industrial.mjs` | APROVADO |
| `laboratorio-3d/tests/manutencao-simples.mjs` | APROVADO |
| `laboratorio-3d/tests/manutencao.mjs` | APROVADO |
| `laboratorio-3d/tests/microtutoriais.mjs` | APROVADO |
| `laboratorio-3d/tests/motor-treinamento.mjs` | APROVADO |
| `laboratorio-3d/tests/nexus.mjs` | APROVADO |
| `laboratorio-3d/tests/ofertas-personalizadas.mjs` | APROVADO |
| `laboratorio-3d/tests/parametros-economicos.mjs` | APROVADO |
| `laboratorio-3d/tests/partida-integral.mjs` | APROVADO |
| `laboratorio-3d/tests/plastico.mjs` | APROVADO |
| `laboratorio-3d/tests/primeira-entrega-timber.mjs` | APROVADO |
| `laboratorio-3d/tests/progressao-tecnologica.mjs` | APROVADO |
| `laboratorio-3d/tests/projetos-tecnicos.mjs` | APROVADO |
| `laboratorio-3d/tests/proximo-passo.mjs` | APROVADO |
| `laboratorio-3d/tests/recompensas-salvas.mjs` | APROVADO |
| `laboratorio-3d/tests/regeneracao-florestal.mjs` | APROVADO |
| `laboratorio-3d/tests/reputacao-comercial.mjs` | APROVADO |
| `laboratorio-3d/tests/road-surface.mjs` | APROVADO |
| `laboratorio-3d/tests/sessao-treinamento.mjs` | APROVADO |
| `laboratorio-3d/tests/subterranea-curva.mjs` | APROVADO |
| `laboratorio-3d/tests/sucata-industrial.mjs` | APROVADO |
| `laboratorio-3d/tests/teclado-e-imagens.mjs` | APROVADO |
| `laboratorio-3d/tests/timber-access.mjs` | APROVADO |
| `laboratorio-3d/tests/timber.mjs` | APROVADO |
| `laboratorio-3d/tests/tutorial-curto.mjs` | APROVADO |
| `laboratorio-3d/tests/venda-presencial.mjs` | APROVADO |
| `laboratorio-3d/tests/variedade.mjs` | APROVADO |
| `laboratorio-3d/tests/vendas-esteira.mjs` | APROVADO |
| `laboratorio-3d/tests/vertice.mjs` | APROVADO |
| `laboratorio-3d/tests/vidro.mjs` | APROVADO |
| `laboratorio-3d/tests/village-roads.mjs` | APROVADO |
| `tests/lab3d-belt-route.mjs` | APROVADO |
| `tests/lab3d-components.mjs` | APROVADO |
| `tests/lab3d-eter-lab.mjs` | APROVADO |
| `tests/lab3d-ether-office-site.mjs` | APROVADO |
| `tests/lab3d-expedition-market.mjs` | APROVADO |
| `tests/lab3d-gamepad.mjs` | APROVADO |
| `tests/lab3d-launch-station.mjs` | APROVADO |
| `tests/lab3d-lumberyard.mjs` | APROVADO |
| `tests/lab3d-operational-lighting.mjs` | APROVADO |
| `tests/lab3d-save-transfer.mjs` | APROVADO |
| `tests/lab3d-smart-warehouse.mjs` | APROVADO |
| `tests/lab3d-training.mjs` | APROVADO |
| `tests/lab3d-vehicle-controls.mjs` | APROVADO |
| `tests/lab3d-vehicles.mjs` | APROVADO |
| `tests/lab3d-workshop-render.mjs` | APROVADO |
| `tests/lab3d-workshop.mjs` | APROVADO |

## Limitações
- A suíte não inclui teste em navegador, de toque, de desempenho nem com iniciantes.
- `tests/lab3d-gamepad.mjs` e outros carregam módulos por `data:` URL, o que depende do Node.
- Não há integração contínua (CI) configurada.
