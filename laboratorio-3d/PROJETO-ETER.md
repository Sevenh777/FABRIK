# Projeto Éter — histórias das empresas (LAB 0.3.80)

A campanha regional agora tem um diário com sete capítulos. Entregas físicas recuperam registros; o jogador lê e confirma a descoberta para abrir a próxima etapa. O comércio continua disponível independentemente da investigação.

| Etapa | Empresa | Ação | Descoberta |
| --- | --- | --- | --- |
| 1 | TIMBER | Primeira entrega de 10 tábuas do tutorial, ou uma encomenda normal concluída | Construção apressada e indicação da FERRUM |
| 2 | FERRUM.INC | Entregar 20 Aços à Expedição da região Ferro (2) | Componentes do minerador e limites de carga ignorados |
| 3 | VÉRTICE | Concluir uma encomenda | Meta de extração e autorização humana para continuar |
| 4 | NEXUS | Concluir uma encomenda | Abastecimento mantido após os alertas |
| 5 | AURORA | Liberar a região e consultar o livro de passagem no painel do posto | Evacuação tardia e consequências para os trabalhadores |
| 6 | INFIN ENERGY | Concluir uma encomenda | Promessa de energia sem fim e ativação antes do fim dos testes |
| 7 | ATLAS | Concluir uma encomenda | Evidências da reconstrução e responsabilidade pelas escolhas |

O diário oferece encomendas de 20 unidades: tábuas, bobinas, plástico, fios e tijolos. A aceitação explícita substitui somente uma oferta ainda não aceita, usando o preço e a reputação normais. Encomendas já aceitas são preservadas e também contam ao terminar no capítulo correspondente. Não há pagamento extra pela descoberta. A primeira entrega do tutorial mantém suas 10 tábuas, R$ 60 e reputação existentes.

## Acesso e orientação

- Mais opções → **Projeto Éter · Diário**, também disponível na Escola industrial e nos painéis das empresas com encomendas e do AURORA.
- Após o tutorial, a faixa de objetivos mostra o capítulo atual e abre o diário.
- O diário mostra objetivo, progresso, região a desbloquear, localização e receita relevante.
- As descobertas seguintes ficam ocultas. Registros lidos continuam disponíveis para consulta.
- A FERRUM ainda não possui docas contratuais próprias: a interface identifica explicitamente sua Expedição regional como destino. O AURORA usa consulta ao registro, sem exigir gasolina, cuja reposição na campanha ainda não existe.

## Estado e compatibilidade

`eter-story-001.js` contém narrativa e máquina de estados sem dependência gráfica. `fabrik-regiao-043.js` registra a chegada física do aço, conclusão de encomendas, primeira entrega do tutorial e consulta autorizada ao registro do AURORA. O HTML integra diário, objetivos e notificações.

O save mantém o schema 1 e adiciona `eterStory: {version:1, chapter, progress, read}`. Saves sem esse campo iniciam a investigação na TIMBER, conservando fábricas, saldos, reputação e contratos. Conclusões históricas não recuperam automaticamente documentos; um contrato em andamento pode recuperá-los quando terminar. O modo Teste não avança nem confirma capítulos. IDs dos capítulos independem da posição e orientação das empresas.

Essa entrega implementa o arco documental das empresas. Não adiciona interiores, portas físicas desbloqueáveis, cinemáticas, escolha de final nem abertura de cofre. As pistas visuais existentes permanecem no mundo; o diário convida à exploração sem publicar a senha ou inventar uma ordem para os dígitos.

## Validação

Testes novos:

```sh
node --test laboratorio-3d/tests/eter-story.mjs
node --test laboratorio-3d/tests/eter-journal.mjs
```

O teste de interface requer `jsdom` disponível no Node. Testes gráficos existentes das empresas requerem `three@0.160.1`.

Cobertura: sete capítulos, ausência de spoilers antecipados, eventos fora de ordem, repetição de leitura, lote do capítulo, preservação de encomenda aceita, entrega pelo tutorial, entregas físicas, save parcial e em trânsito, pagamentos únicos, migração de save, sandbox, validação de estado e interação dos botões no DOM.

Regressões verificadas: campanha sem loja, primeira entrega TIMBER, contratos/portas/realocação de ATLAS, INFIN, NEXUS e VÉRTICE, TIMBER, AURORA e exportação/importação de saves. Sintaxe do núcleo e do módulo inline verificada com Node.

Limitação do ambiente de validação: os fluxos de interface foram executados em DOM, sem renderização WebGL. A inspeção visual em celular e desktop permanece necessária; o navegador local estava incompleto e o download de um executável foi bloqueado pelo ambiente.
