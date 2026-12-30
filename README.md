# FABRIK

FABRIK é um jogo de fábrica feito para o navegador, sem dependências de build. Você constrói linhas de produção, gerencia energia e fluidos e expande sua operação por regiões. A versão principal é o FABRIK 3D, em desenvolvimento; o FABRIK 2D continua disponível.

## Jogar

**FABRIK 3D** (versão principal, em desenvolvimento): **https://sevenh777.github.io/FABRIK/laboratorio-3d/construcao-01.html**

FABRIK 2D (v0.44.11): https://sevenh777.github.io/FABRIK/

O jogo salva a partida no próprio navegador e avisa quando há uma nova versão disponível.

## Estrutura do repositório

- `index.html`: página do jogo. Carrega os scripts de `js/`.
- `js/0.44.11/`: código do jogo, dividido em arquivos numerados (`01-` a `29-`) que são carregados nessa ordem.
- `tests/`: testes automatizados e harness de caracterização (veja abaixo).
- `.gitignore`: ignora caches do Python.

## Testes

Os testes usam Python 3, Playwright e o Google Chrome instalado em `/usr/bin/google-chrome`. Instale as dependências com:

    pip install playwright
    playwright install chromium

Rode a partir da raiz do repositório:

    python3 tests/run.py --check                  # compara o jogo com a baseline; sai com código 1 se houver divergência
    python3 tests/sweep.py 1 15                   # round-trip de save em 15 sementes
    python3 tests/test_ship_reload.py             # navio em expedição não reaparece ao carregar
    python3 tests/test_autosave_electric.py       # autosave com máquina elétrica em andamento
    python3 tests/test_expedition_rule.py         # uma expedição regional por região; saves antigos
    python3 tests/test_stuck_tab_update.py <URL_da_versao_antiga>    # aba antiga consegue atualizar; exportação carrega na nova
    python3 tests/test_cross_version_load.py <URL_da_versao_antiga>  # save de versão antiga carrega na atual
    python3 tests/diagnose_roundtrip.py 8         # diferenças de estado após load para uma semente

Os dois últimos recebem a **URL** (não o caminho) de uma versão antiga. As versões antigas (`fabrik-0.11.0.html` a `fabrik-0.19.1.html`) não estão mais na árvore. Para obtê-las, recupere do histórico Git, por exemplo:

    git show 398680f:fabrik-0.19.1.html > /caminho/fabrik-0.19.1.html

e use `file:///caminho/fabrik-0.19.1.html` como URL.

Observação: `test_cross_version_load.py` acusa `CROSS-VERSION FAILED` contra `fabrik-0.19.1.html` (campo `everyRegionExactlyOne`). Essa falha já existia antes da limpeza e ainda não foi investigada.

Para testar outra cópia do jogo, use `FABRIK_URL=file:///caminho/index.html python3 tests/run.py --check`.

Detalhes sobre a baseline e as limitações da cobertura estão em `tests/README.md`.

## Atualizar a baseline

`python3 tests/run.py --record` regrava `tests/baseline.json`. Faça isso apenas quando uma mudança de comportamento for intencional.
