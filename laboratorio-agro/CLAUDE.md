# FABRIK Agro — instruções permanentes

Futura DLC independente do FABRIK 3D. HTML + JavaScript (módulos ES) + Three.js 0.160.1, sem etapa de build.
Leia este arquivo e `PROXIMA-TAREFA.md`; depois abra **só** o que a tarefa exigir.

## Limites
- Branch base: `experimental/fabrik-agro`. Altere somente `laboratorio-agro/`. Não toque no FABRIK 2D, no `laboratorio-3d/` nem na `main`.
- As regras do `CLAUDE.md` da raiz na `main` tratam do FABRIK 3D; para o Agro valem as deste arquivo.
- Não mesclar, publicar nem iniciar outra tarefa sem autorização do proprietário. Não adicionar sons sem autorização.
- Preservar sistemas existentes, compatibilidade dos saves e a separação entre Carreira e Sandbox.

## Economia de leitura
- `README.md` (92 KB) é histórico: use `grep -n "### LAB 0.1.1"` e leia só a seção necessária. Seções antigas citam modos já desativados.
- `agro.js` (344 KB, ~5.100 linhas): localize com `grep -n "^function nome"` e leia o trecho. Nunca abra inteiro.
- `mapa-fabrik.json` é gerado: não abrir.
- Não repetir auditorias gerais.

## Onde fica cada coisa
| Assunto | Arquivos |
|---|---|
| Integração, interface, câmera, save, laço (`boot`, `loop`, `save`, `mapTap`, `showPanel`) | `agro.js`, `index.html`, `agro.css` |
| Mundo e chave-base do save | `agro-world.js`, `environment-agro.js` |
| Menu principal e a pé | `<header id="hud">` e `#farmLinks` em `index.html`; `syncMenu`, `setQuickMenu`, `panelGroup`, `vehicleGroup` em `agro.js`; avisos no mapa: `announce`; fim de `agro.css` |
| Cultivo e campos | `agriculture-*`, `crop-stages-001.js`, `farm-helpers-001.js` |
| Carreira: economia, cabana, objetivos | `campaign-*`; funções `campaign*` em `agro.js` |
| Esteiras, silo, depósito, moenda, prensa | `agro-logistics-001.js`, `agro-logistics-visual-001.js`; funções `*Logistics*` em `agro.js` |
| Implementos e engate | `farm-implement*`, `implement-helper-001.js`, `auto-hitch-001.js`, `compact-tractor-*` |
| Terraplanagem e solo | `earthworks-001.js`, `granular-*`, `soil-contact-001.js`, `heavy-ground-001.js` |
| Rios e irrigação | `river-trial-*`, `irrigation-map-001.js`, `sandbox-hydrology-001.js` |
| Máquinas | `<máquina>-001.js` (regras) e `<máquina>-model-001.js` (3D): `excavator`, `backhoe`, `grader`, `meca`, `utv`, `trail-bike`, `ranger-raptor`, `garage` |
| Sandbox: demolição, árvores, frota, reboque | `sandbox-*` |

Alguns módulos importam arquivos de `../laboratorio-3d/` (esteiras, estradas, cenário): são somente leitura.

## Modos e saves
- `?modo=carreira` → `fabrik.agro.lab.save.v1.career`. Qualquer outro endereço → Sandbox, `fabrik.agro.lab.save.v1.sandbox`. Backup: mesma chave + `.previous`.
- Não ler, migrar nem sobrescrever as chaves antigas (`...save.v1`, `.campaign`, `.rios`).
- Em `agro.js`, a Carreira é `isCampaign`. Rios e Cooperativo são modos arquivados, sem acesso no jogo; o código permanece e é testado.
- Campos novos no save devem ser opcionais: partidas antigas precisam abrir.

## Design
- Celular primeiro: controles intuitivos, interface limpa, desempenho.
- Low poly com materiais variados, proporções coerentes e articulações convincentes. Máquina nova: peças móveis separadas do corpo, com hierarquia e pivôs.
- Sem objetos flutuantes, interseções, colisões invisíveis ou teletransporte de veículos.

## Testes
Preparar uma vez, em cópia fora do repositório (não há `package.json`; não versionar `node_modules`):

```sh
D=$(mktemp -d); git archive HEAD | tar x -C "$D"; cd "$D"
npm i --no-save --no-package-lock three@0.160.1 @dimforge/rapier3d-compat@0.19.3
```

`git archive HEAD` só leva o que está em commit; copie por cima os arquivos ainda não commitados. Suíte completa, cerca de 35 s com 4 núcleos:

```sh
node --no-warnings --experimental-vm-modules --test --test-reporter=dot laboratorio-agro/tests/*.mjs laboratorio-agro/tools/test-*.mjs
```

- `tools/test-career-entry.mjs`: Carreira. `tools/test-sandbox-entry.mjs`: Sandbox. `tools/test-earthworks-flow.mjs`: roteiro longo, inclui modos arquivados; reativa-os trocando a linha `const gameMode=` de `agro.js` e avisa se ela mudar.
- Usam tela simulada: não provam aparência nem desempenho em aparelho real. Diga isso no relatório.

## Ao entregar uma mudança funcional
1. Subir a versão em `index.html` (título e `labVersion`), `agro.js` (três textos `LAB 0.1.x` e todos os links `v=0...`: `grep -n "v=01" agro.js`), título do `README.md`, `start_url` de `agro.webmanifest` e nos testes de entrada.
2. Subir `?v=` de `agro.js` e `agro.css` em `index.html` se mudaram, e de cada módulo alterado em **todos** os arquivos que o importam.
3. Acrescentar seção curta no `README.md`, atualizar `PROXIMA-TAREFA.md`, rodar a suíte completa e fazer commit.
4. Relatar em arquivo `.md`: versão, arquivos, testes, saves e limitações.

Mudança só de teste ou documentação não altera versão nem cache.
