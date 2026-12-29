# FABRIK 3D — 07 · Balanceamento

**Versão:** 1.2 — 23/12/2026 — diretrizes aprovadas, calibração pendente

> **Decisão de 28/12/2026, na 0.3.130:** a manutenção padrão é simplificada. O custo sai do saldo conforme o trabalho das máquinas e pode deixá-lo negativo, sem parar a produção. Desgaste, kits e estações ficam no modo avançado, opcional. Ver `RELATORIO-MANUTENCAO-SIMPLIFICADA.md`.

## 1. Objetivo

Começar do zero, com ferramentas básicas e extração manual, e evoluir para uma potência industrial. O crescimento deve ser exponencial, com dificuldade crescente, liberdade de especialização e possibilidade de recuperação. Não implementar nesta etapa.

## 2. Decisões aprovadas

1. Conquistas iniciais rápidas e frequentes, com dificuldade gradualmente crescente.
2. Crescimento econômico exponencial, acompanhado de investimentos cada vez maiores.
3. Aumentar preços e complexidade de maneira equilibrada.
4. Começar sem dinheiro, utilizando extração manual.
5. Começar com ferramentas básicas.
6. Tempos de fabricação proporcionais à complexidade dos produtos.
7. Produção manual útil no início, mas progressivamente inferior à automação.
8. Preços dinâmicos com oscilações moderadas e limites de segurança.
9. Produtos avançados oferecem maior valor agregado, mas também maiores custos e riscos.
10. Energia como desafio central de planejamento industrial.
11. Desgaste proporcional ao uso e às condições operacionais.
12. Máquinas sem manutenção perdem eficiência gradualmente e podem parar.
13. Jazidas finitas, com necessidade de expansão.
14. Máquinas avançadas oferecem maior produção e melhor eficiência por unidade produzida.
15. Armazenamento limitado, ampliável com novas estruturas.
16. Diferentes categorias de esteiras com capacidades distintas.
17. Reputação gradual conforme volume, complexidade e confiabilidade das entregas.
18. Penalidades econômicas relevantes, sempre permitindo recuperação.
19. Megaprojetos exigentes em dinheiro, recursos, logística e capacidade industrial.
20. Uma experiência econômica padrão para todos.
21. Simulação pausada enquanto o jogo estiver fechado.
22. Diferentes especializações economicamente viáveis.
23. Recuperação econômica garantida mesmo com o esgotamento das jazidas. O mecanismo será definido na implementação da economia (decisão pós-auditoria de 23/12/2026).

Desde a 0.3.128, vender 10 unidades de um produto fabricado pela primeira vez paga, uma única vez, o preço base de mais 10 unidades (`varietyRules`, em `economy-001.js`). Desde a 0.3.142, só conta a venda por esteira.

Desde a 0.3.142, os componentes feitos à mão levam tempo: tábua e fio, 5 s por lote; engrenagem e caixa, 12 s (`handRules`, em `economy-001.js`). À mão, o ganho máximo é de R$ 72 por minuto, menos da metade de uma linha de ferro.

Desde a 0.3.140, cada máquina guarda até 100 unidades de combustível e 20 de cada insumo (`inputRules`, em `economy-001.js`). Uma linha abastecida por completo funciona por mais de 15 minutos.

Desde a 0.3.141, as conquistas (`achievementRules`, em `economy-001.js`) marcam 50, 250 e 1.000 unidades vendidas por esteira. Não pagam dinheiro, para não alterar o balanceamento.

Desde a 0.3.133, com 3 produtos diferentes vendidos, dois produtos por dia do jogo pagam 50% a mais na venda (`trendRules`). Simulação em `RELATORIO-EM-ALTA.md`.

Desde a 0.3.134, 20 produtos com 10 unidades vendidas pagam R$ 10.000 e todos os 68, R$ 250.000, uma única vez (`varietyPrizes`).

## 3. Curva de progressão

O início deve apresentar conquistas frequentes; a automação amplia a capacidade produtiva e libera o jogador de tarefas manuais. A complexidade aumenta com dependências, logística, energia, manutenção e expansão. Não impor tempos de partida ou níveis artificiais como condição geral de avanço. Os tempos de progressão serão medidos em testes.

## 4. Economia e recuperação

Preservar o ciclo extrair → produzir → vender → reinvestir → expandir. Comércio pelas empresas físicas, conforme o documento econômico. Limitar oscilações de preços para preservar alternativas viáveis. Contratos especiais do Éter pagam mais, sem tornar a narrativa obrigatória. Vendas convencionais geram reputação em menor proporção que contratos, e a progressão tecnológica não exige contratos. Garantir uma rota de recuperação por extração manual e venda mesmo que as jazidas se esgotem; o mecanismo concreto de acesso a recursos de recuperação permanece pendente de auditoria e aprovação.

## 5. Produção e logística

Calibrar receitas, tempos, capacidade e custos conjuntamente. Máquinas avançadas devem melhorar produção e eficiência por unidade. Armazéns e esteiras têm capacidades explícitas; gargalos devem ser identificáveis. Evitar esperas artificiais e especializações dominantes.

## 6. Energia e manutenção

Dimensionar geração e distribuição conforme demanda. Desgaste associado à utilização e condições operacionais, com perda gradual de eficiência e possibilidade de parada. Proposta: indicadores claros de condição e manutenção automatizável futuramente, sujeitos à aprovação. Não presumir destruição permanente por desgaste.

## 7. Recursos e megaprojetos

Jazidas finitas incentivam expansão, sem eliminar a possibilidade de recuperação econômica. Auditar disponibilidade de recursos, acesso a novas regiões e mecanismos de descoberta antes de calibrar reservas. Megaprojetos exigem capacidade industrial, logística, recursos e capital. Expansão procedural permanece dependente de viabilidade técnica.

## 8. Parâmetros e métricas — proposta técnica

Centralizar parâmetros em dados configuráveis, respeitando a arquitetura existente. Registrar preço-base e limites, receitas, tempos, produtividade, energia, desgaste, capacidade logística, armazenamento, reservas, reputação (incluindo a proporção entre vendas e contratos) e penalidades. Medir lucro líquido por minuto, retorno do investimento, energia por unidade, utilização, tempo até conquistas e tempo de recuperação. Comparar especializações em condições equivalentes, sem exigir lucro idêntico.

## 9. Validação e critérios de aceitação

- Iniciante consegue gerar renda e adquirir sua primeira máquina sem ajuda externa.
- Automação supera produção manual em escala e libera tempo do jogador.
- Máquinas avançadas apresentam ganhos mensuráveis de produtividade e eficiência.
- Falhas de energia, logística e manutenção são compreensíveis e recuperáveis.
- Diferentes cadeias produtivas são viáveis; nenhuma domina sistematicamente todas as demais.
- Com todas as jazidas acessíveis esgotadas e sem dinheiro, o jogador ainda consegue recuperar a economia.
- Esgotamento de jazidas e penalidades não causam bloqueio econômico irreversível.
- Progressão tecnológica é possível sem contratos.
- Não há produção, desgaste ou avanço de prazos enquanto a simulação estiver fechada.
- Megaprojetos exigem planejamento industrial real, sem tornar a narrativa obrigatória.
- Preservar saves, desempenho mobile e FABRIK 2D intacto.

## 10. Pendências

Auditar catálogo, receitas, preços, energia, logística e sistemas existentes. Definir valores numéricos, curvas, limites de mercado, reservas, desgaste, custos de manutenção e proporções de reputação com base em testes. Definir e aprovar, após auditoria, a solução de recuperação diante de jazidas esgotadas. Validar compatibilidade de saves e migração de parâmetros. Nenhum valor numérico definitivo foi aprovado. Nenhuma alteração no jogo foi realizada.
