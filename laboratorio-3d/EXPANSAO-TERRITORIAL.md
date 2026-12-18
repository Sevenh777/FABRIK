# FABRIK 3D — Etapa 04 experimental

- **Base oficial:** LAB 0.3.39, `1374a0b146d9d6cc4a3cb241f3468afc9e2c0f54`. A Etapa 03 aprovada nos testes, mas não integrada em main, é a base experimental imediata (`8c063856bf5ce2d4d887e7b01aa344b8f923c268`).
- **Candidato:** LAB 0.3.41 EXPERIMENTAL, branch `experimental/expansao-territorial`. Não mesclar a branch inteira na main.
- **Escopo:** 384 × 384; 36 regiões de 64 × 64 (9 antigas e 27 novas). Região inicial mantém centro (95,5; 95,5). Geração apenas para X ou Z ≥192. As novas regiões começam bloqueadas e aparecem em sua posição real no menu Regiões. Não cria empresas, estradas ou atrações narrativas. Usa o mesmo tipo de expedição regional e catálogo existentes.
- **Preservação:** reaproveita remapeamento da Etapa 03 para grade, partes, vínculos subterrâneos, jazidas e vendas pendentes. Mantém estados/IDs e coordenadas legadas, incluindo Madeireira, depósitos esgotados, posições dos veículos e âncoras narrativas. Rios continuam das saídas leste/sul sem modificar células de água antigas. Novas jazidas, expedições e lagos não sobrescrevem a área antiga. Os elementos do cenário que já existiam usam as âncoras derivadas do save legado; não se conhece a posição transitória do painel Éter se o save antigo não a gravou.
- **Visual:** conserva as regras de cor, vegetação de borda e altura da água no trecho legado; a margem que vira junção de rio e as montanhas decorativas que ficavam fora da antiga área de jogo podem mudar. O contato visual entre as margens precisa de inspeção no celular. Nada foi alterado nos controles, nos modelos, no tick de 0,4 s ou no sistema de carregamento de terreno.
- **Saves:** importe manualmente uma cópia do JSON oficial. O destino é uma partida independente de 384 × 384; ao reabrir um save expandido os recursos não são gerados novamente. O save experimental não deve ser importado na versão oficial. O backup experimental é feito antes de trocar de partida na importação. Em caso de erro, não se sobrescreve a partida ativa. Use o arquivo original para voltar ao oficial.
- **Isolamento:** origem independente, nomes de save/backup/presets específicos da Etapa 04, manifesto independente e bloqueio da abertura na origem oficial. A Etapa 03 continua com suas próprias chaves. Nenhum Service Worker novo.

## Validação e medições

Testes determinísticos com fábricas nova, pequena, intermediária e avançada: comparação integral das 36.864 células originais e equivalência em 128 ticks, incluindo estoque, energia, fluidos, transporte, contratos, jazidas e veículos; abertura, desbloqueio adjacente, construção e reabertura; rejeição de referência ou dimensão inválida. Os callbacks reais de importação, backup, autosave e reinício foram testados em Node com armazenamento simulado por origem e save descartável, incluindo falha de gravação e recuperação. Nenhum save pessoal foi usado.

Medições Node/Three.js, mesma cópia com mil esteiras, percurso de 1.300 amostras na área original. São custos isolados, não tempo de quadro nem medição de Android.

| Métrica | 192 × 192 | 384 × 384 |
|---|---:|---:|
| Estado compacto | 300.970 B | 1.104.595 B |
| Abrir, mediana / P95 | 7,55 / 13,91 ms | 24,98 / 42,68 ms |
| Salvar, mediana / P95 | 4,80 / 7,73 ms | 18,73 / 28,83 ms |
| Tick, mediana / P95 | 0,310 / 0,678 ms | 0,462 / 1,717 ms |
| Terreno: geração inicial (amostra) | 857 ms | 1.070 ms |
| Terreno: atualização P95 / P99 | 0,431 / 1,118 ms | 0,405 / 0,986 ms |
| Geometrias e instâncias de terreno aferidas (CPU, sem pools ativos) | 10,57 MiB | 29,67 MiB |
| Chunks residentes, com moldura exterior | 144 | 324 |

Migração inicial com validação do destino: mediana 130,59 ms / P95 214,33 ms. Não mede criação de buffers na GPU, FPS, VRAM nem comportamento térmico. O navegador de teste não disponibilizou WebGL. Antes de integração oficial, validar no Android: importar e reabrir uma cópia avançada, conferir os marcos antigos e as margens dos rios, comparar primeira pessoa na fábrica, atravessar a borda antiga e conduzir a moto por regiões liberadas, observando engasgos e perda de contexto. Se o aparelho não sustentar o mapa, manter o oficial em 192 × 192; não aprovar com base só neste ensaio.

## Reversão

Fechar o experimental e voltar ao endereço oficial; o save oficial não é migrado nem sobrescrito. Para reabrir a Etapa 03 no ambiente privado, republicar sua versão anterior; cada etapa mantém as próprias chaves. No GitHub, manter ou descartar somente a branch experimental, sem alterar a main.

### Correção LAB 0.3.42: limite de armazenamento
Na 0.3.41, o Chrome podia esgotar a cota de LocalStorage ao gravar o backup antes da importação. A 0.3.42 compacta sem perdas a grade e a água no armazenamento interno; a cópia de teste caiu de 1.073.757 para 51.244 bytes. Continua lendo os autosaves da 0.3.41 e os arquivos de importação/exportação não mudam. Se o backup compacto ainda não couber, tenta confirmá-lo em um IndexedDB próprio do experimental. Sem backup confirmado, não grava a nova partida. Nenhuma chave das etapas anteriores é apagada. Reproduzido em testes com cota de 5 MiB, incluindo os callbacks reais de importação, reabertura, autosave, reinício e preservação após falha de gravação. Validação no Chrome do celular pendente.
