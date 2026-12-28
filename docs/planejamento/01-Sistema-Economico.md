# FABRIK — 01. Sistema Econômico

**Versão:** 1.2 | **Data:** 23/12/2026  
**Natureza:** documento de game design; não autoriza implementação.  
**Referência:** 00 — Direção do FABRIK.

> **Decisão de 28/12/2026, na 0.3.130 (aguardando aprovação):** a manutenção padrão é simplificada. O custo sai do saldo conforme o trabalho das máquinas e pode deixá-lo negativo, sem parar a produção. Desgaste, kits e estações ficam no modo avançado, opcional. Ver `RELATORIO-MANUTENCAO-SIMPLIFICADA.md`.

## 1. Objetivo

Restabelecer a motivação industrial por meio do ciclo produzir → vender → lucrar → investir → expandir. O dinheiro deve representar capacidade de crescimento e acesso a tecnologia. A experiência industrial deve ser divertida independentemente da investigação do Projeto Éter, dentro do mesmo jogo principal.

## 2. Decisões aprovadas

| Tema | Regra |
|---|---|
| Venda | Venda convencional pelo preço de mercado, sem necessidade de contrato. |
| Preços | Dinâmicos conforme oferta e demanda. |
| Aquisição | Equipamentos comuns recebidos no inventário; grandes equipamentos exigem transporte. |
| Acesso | Pelo mapa ou pelo Modo operacional, sem exigência de presença (decisão de 28/12/2026). |
| Custos | Manutenção e consumo de recursos; sem impostos ou salários recorrentes nesta direção. |
| Reputação | Descontos, equipamentos exclusivos e contratos melhores. |
| Fontes de reputação | Vendas convencionais geram reputação, em menor proporção que contratos. |
| Estoques | Ilimitados para itens básicos; limitados para avançados. |
| Recuperação | Extração manual e venda sempre permitem recuperar a capacidade econômica. O mecanismo para jazidas esgotadas será definido na implementação da economia (decisão pós-auditoria de 23/12/2026); o requisito permanece obrigatório. |
| Concorrência | Reservada para expansão futura. |
| Projeto Éter | Contratos relacionados à narrativa possuem remuneração diferenciada, sem obrigatoriedade narrativa. |

## 3. Comércio descentralizado

As empresas substituem a loja universal como agentes comerciais especializados. Devem oferecer compra, venda e contratos coerentes com suas atividades. A fabricação própria continua disponível conforme a progressão tecnológica. Não obrigar o jogador a aceitar contratos para vender produtos elegíveis. A distribuição exata dos catálogos e das receitas será definida no documento de progressão tecnológica.

Empresas existentes: TIMBER (madeira), FERRUM (metalurgia), VÉRTICE (automação e tecnologia), INFIN ENERGY (energia), NEXUS (petroquímica), ATLAS (construção) e AURORA (abastecimento). Preservar suas identidades e funcionalidades existentes.

## 4. Mercado dinâmico

O preço de mercado responde à oferta e à demanda. A venda contínua de um produto pode reduzir seu preço; a recuperação da demanda pode valorizá-lo. A demanda pode ser simulada pelas empresas, sem concorrentes ativos nesta etapa.

**Proposta para balanceamento:** usar preços de referência, oscilações graduais, limites mínimos e máximos e recuperação de demanda. Evitar oscilações abruptas, exploração de arbitragem e inviabilização permanente de uma especialização. Fórmulas, intervalos e limites permanecem pendentes de aprovação.

## 5. Contratos

Contratos são oportunidades comerciais adicionais, não permissões para vender. A remuneração deve tornar a encomenda atraente em relação à venda convencional, considerando volume e esforço. Contratos geram mais reputação que vendas convencionais, na comparação proporcional. Os contratos relacionados ao Projeto Éter devem oferecer valor financeiro destacado e descrições específicas, sem marcadores que revelem sua natureza narrativa. O jogador pode aceitá-los exclusivamente pelo lucro ou ignorá-los sem bloquear sua evolução.

Exemplo ilustrativo, não aprovado como preço: venda de 100 vigas por $1.000; contrato comum por $1.400; contrato narrativo por $2.200. O prêmio narrativo não deve tornar esses contratos obrigatórios na prática. Frequência, remuneração e regras de repetição serão definidas em Sistema de Contratos e Balanceamento.

## 6. Aquisição, logística e acesso

Equipamentos comuns entram no inventário após a compra. Grandes equipamentos exigem transporte físico. O jogador negocia no painel da própria empresa, aberto no mapa ou no Modo operacional, sem exigência de presença (decisão de 28/12/2026; substitui o comércio remoto desbloqueável). Não há loja universal. A classificação por porte, o local de retirada e os meios de transporte são pendências. A compra não deve consumir dinheiro sem disponibilizar o equipamento conforme as regras aplicáveis.

## 7. Estoque e reputação

Itens básicos permanecem disponíveis sem limite de estoque comercial. Itens avançados possuem disponibilidade limitada. Reposição, capacidade e frequência serão balanceadas posteriormente. Reputação por empresa oferece descontos, acesso a equipamentos exclusivos e contratos melhores. A reputação é obtida por vendas convencionais e por contratos; as vendas geram em menor proporção. Definir níveis e requisitos no documento de progressão tecnológica e as proporções no documento de balanceamento. Não condicionar recursos essenciais à investigação narrativa.

## 8. Custos e recuperação

A operação industrial envolve manutenção e consumo de recursos. Não introduzir impostos ou salários recorrentes. O jogador sem dinheiro ou máquinas deve conservar um caminho acessível de extração manual e venda. Evitar bloqueios por falta de energia, estoque, reputação, transporte ou acesso comercial. Os detalhes de desgaste, reparo e custos serão definidos posteriormente.

## 9. Experiência e interface

O jogador deve compreender o preço vigente, o que pode comprar e vender, os requisitos de acesso, o estoque e a remuneração dos contratos. Mostrar oportunidades de crescimento sem transformar o tutorial em sequência obrigatória de encomendas narrativas. O comércio físico deve integrar-se ao mundo sem criar deslocamentos repetitivos desnecessários após o desbloqueio remoto.

## 10. Diretrizes para futura implementação

Preservar saves, identificadores e estado das empresas, inventário e sistemas de produção. Auditar dependências da loja removida antes de reutilizar ou modificar código. Não alterar o FABRIK 2D. Não introduzir concorrentes nesta etapa. Separar regras econômicas, apresentação e persistência quando compatível com a arquitetura existente. A arquitetura atual ainda não foi auditada para este documento.

## 11. Critérios de aceitação futuros

- Venda de produto elegível funciona sem contrato ativo.
- Venda convencional gera reputação, em proporção menor que a dos contratos.
- Preços respondem à oferta e demanda dentro dos limites aprovados.
- Contratos comuns e narrativos coexistem; ignorar os narrativos não impede progresso.
- Compras comuns chegam ao inventário e grandes equipamentos seguem a logística definida.
- O comércio funciona pelo mapa e pelo Modo operacional, sempre no painel da empresa.
- Estoques básicos e avançados obedecem às regras distintas.
- Reputação concede os benefícios definidos sem exigir investigação narrativa.
- Uma partida sem dinheiro conserva uma rota de recuperação manual.
- Saves existentes permanecem compatíveis; nenhuma regressão no FABRIK 2D.
- Teste de nova partida verifica se o jogador encontra objetivos econômicos desejáveis após o tutorial.

## 12. Pendências e documentos relacionados

- 02 — Progressão Tecnológica: catálogo, fabricação, exclusividades, projetos técnicos, reputação e desbloqueios.
- 03 — Sistema de Contratos: frequência, geração, remuneração, pistas e repetição.
- 06 — Tutorial: integração inicial ao comércio e recuperação econômica.
- 07 — Balanceamento: preços, demanda, limites, reposição, manutenção, margens, proporções de reputação e parâmetros.
- 08 — Roadmap: auditoria técnica, migração, etapas e testes.

**Estado:** decisões centrais aprovadas pelo diretor do jogo; propostas auxiliares e parâmetros ainda sujeitos a validação. Nenhuma alteração de código realizada.
