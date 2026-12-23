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

## Resultado de referência — 23/12/2026
Base `aa1282a`: **39 arquivos, 38 aprovados, 1 reprovado, 0 não executados.** Nenhum arquivo de teste ou do jogo foi alterado.

| Arquivo | Resultado |
|---|---|
| `laboratorio-3d/tests/atlas.mjs` | APROVADO |
| `laboratorio-3d/tests/aurora.mjs` | APROVADO |
| `laboratorio-3d/tests/campanha-sem-loja.mjs` | APROVADO |
| `laboratorio-3d/tests/dr01.mjs` | APROVADO |
| `laboratorio-3d/tests/drone-dock.mjs` | APROVADO |
| `laboratorio-3d/tests/drone-flight.mjs` | APROVADO |
| `laboratorio-3d/tests/escola-industrial.mjs` | APROVADO |
| `laboratorio-3d/tests/eter-journal.mjs` | APROVADO |
| `laboratorio-3d/tests/eter-roadside.mjs` | APROVADO |
| `laboratorio-3d/tests/eter-story.mjs` | APROVADO |
| `laboratorio-3d/tests/ether-safe.mjs` | APROVADO |
| `laboratorio-3d/tests/ferrum-inc.mjs` | APROVADO |
| `laboratorio-3d/tests/hud-visibility.mjs` | APROVADO |
| `laboratorio-3d/tests/infin.mjs` | APROVADO |
| `laboratorio-3d/tests/nexus.mjs` | APROVADO |
| `laboratorio-3d/tests/plastico.mjs` | APROVADO |
| `laboratorio-3d/tests/primeira-entrega-timber.mjs` | APROVADO |
| `laboratorio-3d/tests/road-surface.mjs` | APROVADO |
| `laboratorio-3d/tests/timber-access.mjs` | APROVADO |
| `laboratorio-3d/tests/timber.mjs` | APROVADO |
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
| `tests/lab3d-vehicle-controls.mjs` | REPROVADO |
| `tests/lab3d-vehicles.mjs` | APROVADO |
| `tests/lab3d-workshop-render.mjs` | APROVADO |
| `tests/lab3d-workshop.mjs` | APROVADO |

## Falha conhecida: `tests/lab3d-vehicle-controls.mjs`
- **Erro:** `TypeError: document.createElement is not a function`, ao montar um cenário do ambiente.
- **Causa:** o simulador de `document` escrito no próprio teste não tem `createElement`. O LAB 0.3.82 passou a criar um canvas nesse trecho do cenário.
- **Diagnóstico:** numa cópia descartável, com um canvas inerte acrescentado ao simulador, o arquivo passou por inteiro. Não há indício de defeito no jogo.
- **Estado:** não corrigido; aguarda autorização.

## Limitações
- Não há teste em navegador real, de toque, de desempenho nem com iniciantes.
- `tests/lab3d-gamepad.mjs` e outros carregam módulos por `data:` URL, o que depende do Node.
- Não há integração contínua (CI) configurada.
