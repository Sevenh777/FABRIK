# Pontos de registro

Caminhos relativos a `laboratorio-3d/`. Procure pelo identificador, não pelo número da linha.

## Núcleo — `fabrik-regiao-043.js`

| Onde | O que colocar |
|---|---|
| `N` | Nome em português |
| `C` | Componentes de construção. É também a receita do kit na fabricadora |
| `TYPES` | A chave. Sem isso a máquina não existe para o jogo nem para o save |
| `recipes` | Lista de produtos, se ela produz. Produto novo também exige `I` e `R` |
| `shopMarkup` | Se for elétrica e a chave não começar com `electric`, incluir na lista; senão recebe a margem de máquina comum |
| `isWide` | Se ocupar 2 × 2 |
| `flippable` | Se puder ser espelhada |
| `build` | Nada, se couber no estado padrão (`buf`, `out`, `t`, `recipe`). Estado próprio exige função de criação e validação ao carregar o save |
| Entradas e saídas | Se as portas não forem as padrão, ajustar `canConnectInput` e `canConnectOutput` |

Se a fabricadora produzir a máquina, `N` e `C` precisam vir **antes** do laço
`for(const k of recipes.fabricator)`; depois dele, o jogo não abre. Versão elétrica de máquina existente entra por
`ELECTRIC_UPGRADES`: siga uma já pronta, como `electricsaw`.

## Regras e parâmetros

| Arquivo | O que colocar |
|---|---|
| `economy-001.js` | Preço em `machinePrices`; `fabricatorRules.equipment` (`null` = básica, ou o projeto que libera); `exclusiveEquipment` se exigir reputação |
| `power-rules-001.js` | `powerUse` para consumidor, em kW; `powerNodes` para gerador, bateria ou poste |
| `wear-rules-001.js` | `electric` ou `advanced`. Fora das duas, é convencional; prefixo `electric` já é elétrica |
| `maintenance-rules-001.js` | `fullKits` para toda máquina que desgasta. Os kits devem custar de 40% a 70% da máquina (`repairShare`) |
| `storage-rules-001.js` | `kitVolumes`, se a fabricadora a produz: 16 para 1 × 1, 40 para 2 × 2 |
| `company-catalogs-001.js` | `sells` da empresa certa: TIMBER madeira, FERRUM metalurgia, VÉRTICE automação, INFIN energia, NEXUS fluidos, ATLAS armazenamento |

Produto novo também precisa de preço em `itemPrices`, volume em `volumes` e desenho em
`industrial-items-024.js`. **Item ou kit sem volume impede o jogo de abrir.**

## Interface — `construcao-01.html`

| Onde | O que colocar |
|---|---|
| `machineCategories` | Categoria do menu de construção |
| `GRID_HARDWARE` | Se o modelo estiver em `grid-hardware-001.js` |
| Painel da máquina | Só se ela tiver controles próprios |
| Guia industrial | A página da máquina é automática. Só cite em `escola-industrial-001.js` se uma lição tratar do assunto |

Textos curtos. Não citar nada do Projeto Éter.

## Saves

- Acrescentar chave é seguro. Renomear ou remover quebra saves.
- Não reduza limites usados para validar o save; os comentários `ATENÇÃO` indicam quais são.
- Save antigo não tem a chave nova em `kit` nem em `inv`: confirme que abre com zero.

## Versão e cache

O navegador guarda módulos antigos; por isso cada importação leva `?v=`.

1. Para cada módulo alterado, aumente o `?v=` em **todos** os arquivos que o importam, inclusive
   no `importmap`. Endereços diferentes carregam o mesmo módulo duas vezes. Mudar o `?v=` altera
   o importador, que também precisa de `?v=` novo.
2. Incremente a versão do jogo no título e no HUD de `construcao-01.html`.
3. Por último, refaça a lista de conferência: `node laboratorio-3d/tests/apoio/arquivos.mjs`.
   Qualquer mudança em módulo depois disso exige repetir.
