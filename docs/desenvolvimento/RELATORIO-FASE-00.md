# FABRIK 3D — Fase 00: relatório da auditoria técnica

**Data:** 23/12/2026
**Referência:** `Sevenh777/FABRIK`, branch `main`, commit `aa1282a`
**Natureza:** auditoria somente leitura. Nenhum arquivo do jogo foi alterado.
**Versão pública:** os detalhes narrativos foram omitidos deste arquivo, porque o repositório é público. A versão completa está na base de conhecimento do projeto.
**Estado:** aprovada pelo proprietário em 23/12/2026. Descreve o código no commit `aa1282a`; o ambiente de testes foi tratado depois, na Fase 01.1 (ver `TESTES.md`).

## Resumo

O FABRIK 3D tem uma base industrial reaproveitável, mas **o ciclo econômico aprovado ainda não existe**. Na Campanha, a loja universal está oculta e nenhuma empresa vende equipamentos. O dinheiro só serve para liberar regiões.

Os cinco pontos mais importantes:

1. **Falta comércio nas empresas.** Sem isso, não há "lucrar → investir".
2. **Não há venda manual direta.** Vende-se apenas por esteira, pela Expedição ou pela TIMBER.
3. **O bloqueio econômico é possível.** Jazidas são finitas e não se regeneram.
4. **Mudar preços pode bloquear saves** que tenham encomendas abertas.
5. **A investigação atual é linear e sinalizada**, o contrário do documento 05.

## 1. Referência técnica

| Item | Estado |
|---|---|
| Repositório e branch | `Sevenh777/FABRIK`, `main` em `aa1282a` (merge do PR #50), igual a `origin/main` |
| Git | Limpo antes e depois da auditoria |
| Entrada do jogo | `laboratorio-3d/construcao-01.html` (Three.js 0.160.1 via CDN, sem build) |
| Versão declarada | **Divergente:** 0.3.83 no HUD, 0.3.81 no título da página, 0.4.0 no README |
| Branch pendente relevante | `lab/0.3.79-acesso-nexus`: 1 commit fora da `main`, ligando a NEXUS à estrada |

## 2. Mapa de arquitetura

São 94 arquivos ativos, com cerca de 24,5 mil linhas.

| Camada | Onde | Observação |
|---|---|---|
| Interface, entrada, render, save, loop | `construcao-01.html` (5.647 linhas) | Monólito, principal acoplamento |
| Simulação e economia | `fabrik-regiao-043.js` (2.407 linhas) | Roda sem DOM nem Three.js, o que é bom para testar |
| Empresas | `timber-*`, `ferrum-*`, `vertice-*`, `nexus-*`, `infin-*`, `atlas-*`, `aurora-inc/` | Modelos e interfaces separados; regras comerciais no núcleo |
| Narrativa | Módulos próprios | Isolados da economia |
| Treinamento | `training-002.js`, `escola-industrial-001.js` | Índice numérico de etapa |

- **Carregamento:** o importmap redireciona `regiao-038` para `regiao-043`, e `items-021` para `items-024`. Os nomes dos imports enganam.
- **Fontes de verdade:** a matriz `grid` e o núcleo para o mundo; `localStorage` para a persistência.
- **Loop:** um tick a cada 0,4 s (`core.tick`).
- **Legado:** `fabrik-regiao-013` a `042` e várias versões antigas não são carregados.

## 3. Inventário dos sistemas

`N` = `fabrik-regiao-043.js`, `H` = `construcao-01.html`. Os números são linhas.

| Sistema | Estado | Evidência |
|---|---|---|
| Extração manual | Existe | `collect` N:1107 |
| Receitas e máquinas | Existe | `I`, `C`, `R` N:13–67; `productionTick` |
| Esteiras, braços, túneis, fluidos | Existe | `transportTick` N:1434, `inserterTick` N:1376 |
| Armazenamento limitado | Existe | 100 / 1.000 / 5.000, N:651 |
| Categorias de esteira | Não encontradas | — |
| Energia | Existe | `electricTick` N:1292 |
| Jazidas finitas | Existe | 13.500 ou 27.000 unidades por jazida |
| Expansão por regiões | Existe (9 regiões) | `unlockRegion` N:711 |
| Mercado dinâmico | Existe | `createMarket` N:290 |
| Venda convencional | Parcial | Expedição N:1098, TIMBER N:1001 |
| Compra nas empresas | **Ausente** | `buy` N:1157 só via loja universal |
| Loja universal | Oculta na Campanha, ativa no Teste | H:3272, H:3402 |
| Comércio presencial | Parcial | Painel da empresa abre ao tocar no lote pelo mapa |
| Contratos | Parcial | N:969–1010: uma encomenda por empresa |
| Urgente, recorrente, cancelamento, histórico | Ausentes | — |
| Pagamento parcial | Ausente | Paga só ao concluir, N:1005 |
| Reputação | Parcial | Só contratos (N:959, N:1005); sem descontos ou exclusivos |
| Fabricação manual | Diverge | `craftCatalog` N:1148 fabrica quase toda máquina |
| Fabricadora, laboratório, projetos técnicos | Ausentes | A Oficina atende veículos e drones |
| Desgaste e manutenção | Ausentes | — |
| Megaprojetos e satélites | Ausentes como sistema | — |
| Veículos e drones | Existem | Moto sem fonte de gasolina na Campanha (H:5619) |
| Simulação parada com jogo fechado | Atende | Não há cálculo de tempo offline |
| Tutorial | Parcial | 20 etapas em `training-002.js` |
| Cutscene introdutória | Não encontrada | — |
| Investigação opcional | Existe, diverge | Sequencial |
| Demais elementos narrativos | Omitidos | Ver versão completa |

## 4. Divergências, riscos e problemas

### Lacunas frente ao planejamento

- **Economia:** sem compra nas empresas, sem reputação por venda, sem venda manual direta.
- **Progressão:** fabricação manual de máquinas avançadas é permitida.
- **Contratos:** faltam tipos, parciais, cancelamento, prioridade configurável e histórico.
- **Narrativa:** a investigação é sequencial e sinaliza o próximo objetivo, contra o documento 05. Outros pontos estão na versão completa.

### Problemas observados no código

- Três números de versão diferentes.
- A moto não pode ser abastecida numa partida nova.
- `earn()` está vazia, mas ainda é chamada (código morto).

### Riscos técnicos

| Risco | Gravidade | Detalhe |
|---|---|---|
| Preço acoplado ao save | **Alta** | A validação exige `reward === companyPay(...)`. Mudar o preço-base ou o fator 1,8 invalida saves com encomenda ofertada ou ativa |
| Bloqueio por esgotamento | Alta, mas tardio | Sem dinheiro e sem jazidas acessíveis não há recurso novo. As reservas são grandes |
| Investigação presa à ordem | Média | O save exige a sequência atual; ordem livre pede migração |
| Tutorial por índice | Média | Inserir etapas desloca o progresso salvo |
| Custo de recuperação | Média | Vender exige montar esteira ou linha até a Expedição |
| Simulação lenta em aparelhos fracos | Média (hipótese) | `dt` é limitado a 0,05 s; abaixo de 20 FPS o tempo de jogo deve atrasar |
| Spoilers públicos | Decisão do proprietário | O repositório é público e já contém segredos narrativos em documentos e código |

## 5. Saves

- **Formato:** chave `fabrik.lab3d.regiao64.save.v1`, `schema: 1`, com backup em `fabrik.lab3d.regiao64.backup.v1`.
- **Gravação:** automática a cada 10 s e ao ocultar a página. O Modo Teste não grava.
- **Arquivo exportado:** `fabrik-lab3d-save`, versão 1, com validação antes de substituir.
- **Proteção:** um save inválido bloqueia a gravação e preserva o original.
- **Migração existente:** mundo 64 → 192.
- **Identificadores a preservar:** chaves de itens, tipos de máquina, índices de região, índice do treinamento, e os estados da investigação.

Nenhum save pessoal foi acessado.

## 6. Desempenho

| Medição (Node, mundo 192 novo, sem fábrica) | Resultado |
|---|---|
| Tick da simulação | 0,025 ms |
| Exportar e serializar o save | 274 mil caracteres, 3,4 ms |

Esses números **não representam celular nem uma fábrica grande**. O jogo não foi executado no navegador, então não há medição de FPS.

Por análise estática, vale medir depois:

- a gravação a cada 10 s;
- as varreduras completas do mapa (36.864 células);
- o custo de esteiras e itens.

O código já usa `InstancedMesh`, gráficos adaptativos e limite de resolução.

## 7. Testes executados

Executados em uma cópia isolada, sem instalar nada.

| Pasta | Passaram | Não rodaram |
|---|---|---|
| `laboratorio-3d/tests/` | 8 de 23 | 15 |
| `tests/lab3d-*.mjs` | 11 de 16 | 5 |

- **As 20 falhas são de pacote ausente** (`three` em 19, `jsdom` em 1). Não indicam defeito nem aprovação.
- **`campanha-sem-loja.mjs` passou:** cobre o caminho inicial de uma partida nova sem loja.
- **Não executados:** testes Python (jogo 2D), navegador, toque, controle e teste com iniciantes.

## 8. Backlog priorizado

Cada linha é uma branch própria, com versão nova após aprovação. Todas excluem o 2D e o Agro.

| # | Tarefa | Arquivos prováveis | Aceite | Risco |
|---|---|---|---|---|
| 1 | Desacoplar recompensas salvas dos preços | N | Save com encomenda carrega após mudar preço | Baixo |
| 2 | Centralizar parâmetros econômicos | N, novo módulo | Mesmos valores e comportamento | Baixo |
| 3 | Ambiente de testes reproduzível | `tests/`, manifesto | Todos os testes executam | Requer aprovar dependências de desenvolvimento |
| 4 | Venda manual presencial | N, H | Vender do inventário sem automação | Médio |
| 5 | Comércio em uma empresa (piloto) | N, H, empresa | Comprar um equipamento e receber o item | Médio |
| 6 | Demais empresas e catálogos | Empresas | Ciclo completo sem loja universal | Médio |
| 7 | Reputação por venda e benefícios | N | Ganho menor que o de contratos | Baixo |
| 8 | Recuperação com jazidas esgotadas | N | Partida zerada se recupera | Requer design |
| 9 | Restrição de fabricação e fabricadora | N, H | Sem ciclo impossível | Alto |
| 10 | Contratos: parciais, cancelamento, histórico, tipos | N, H | Critérios do documento 03 | Alto |
| 11 | Desgaste e manutenção | N, H | Perda gradual e reparo | Médio |
| 12 | Laboratório e projetos técnicos | Novos | Desbloqueio permanente | Alto |
| 13 | Tutorial com IDs estáveis | `training-*`, H | Save antigo retoma no ponto certo | Médio |
| 14 | Investigação em ordem livre e revisão de textos | Módulos narrativos, H | Documento 05 | Médio |
| 15 | Conteúdo narrativo final e cutscenes | Novos | Documentos 05, 06 e 09 | Alto |

A versão exibida e a moto sem gasolina são correções pequenas, que podem entrar junto de uma tarefa próxima.

## 9. Proposta para a primeira tarefa (Fase 01)

**Tornar os saves resistentes a mudanças de balanceamento** (item 1).

- **Escopo:** a validação passa a aceitar a recompensa gravada na encomenda, se for um valor válido, e paga o que foi prometido.
- **Fora do escopo:** mudar preços, interface ou outras regras.
- **Aceite:** saves atuais carregam; com o preço alterado num teste, a encomenda antiga carrega e paga o valor original.
- **Motivo:** toda a Fase 02 mexe em preços.

## 10. Decisões após a auditoria (23/12/2026)

1. Investigação em ordem livre, sem capítulos obrigatórios nem indicadores (implementação futura).
2. Mecanismo de recuperação com jazidas esgotadas: definir na implementação da economia; o requisito permanece.
3. Fabricação manual só de ferramentas e componentes simples (implementação futura).
4. Three.js e jsdom autorizados somente como dependências de desenvolvimento e testes.

## Limitações

- O código foi lido por trechos dirigidos, não linha por linha.
- Não foram verificados no navegador a interface, o os controles, a adaptação do tutorial a cada dispositivo nem o conteúdo da branch da NEXUS.
- A seção de testes retrata a Fase 00; o resultado atual está em `TESTES.md`.
- "Ausente" significa que não foi encontrado nas buscas e no grafo de módulos ativos.
