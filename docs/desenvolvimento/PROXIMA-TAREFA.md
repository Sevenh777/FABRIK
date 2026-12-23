# Tarefa 00 — Auditoria técnica inicial (somente leitura)

## Objetivo
Estabelecer uma referência confiável do FABRIK 3D e transformar o roadmap aprovado em backlog incremental. Não implementar funcionalidades nesta tarefa.

## Referências
CLAUDE.md; ESTADO-ATUAL.md; planejamento 00 e 08; documentos 01–07 conforme os subsistemas auditados; 09 somente para identificar dependências narrativas futuras.

## Procedimento
1. Identificar repositório, branch oficial, commit, versão declarada e estado do Git. Não alterar checkout com mudanças locais; se a referência oficial não estiver disponível, declarar limitação.
2. Mapear pontos de entrada, módulos, dependências, loop de simulação, renderização, controles e UI. Identificar acoplamentos e fontes de verdade.
3. Inventariar economia, empresas e entradas lógicas, compra/venda, contratos, reputação, inventário, receitas, máquinas, energia, logística, jazidas, manutenção, pesquisa, tutorial, narrativa, cofre e saves. Para cada sistema, indicar existente, parcial, ausente ou não verificado, com caminho e símbolo/linha de evidência.
4. Identificar formato e versão de saves, identificadores persistentes, riscos de migração e mecanismos de teste existentes. Não acessar nem modificar saves pessoais sem autorização.
5. Comparar implementação com decisões aprovadas. Separar lacunas, bugs observáveis, riscos e hipóteses. Identificar softlocks econômicos e dependências da antiga loja universal.
6. Mapear gargalos potenciais de desempenho, especialmente esteiras, simulação e renderização mobile. Distinguir análise estática de medição real; não otimizar agora.
7. Propor backlog ordenado por dependências, com tarefas pequenas, escopo, exclusões, arquivos candidatos, critérios de aceitação, testes e riscos. Priorizar economia funcional e progressão antes de extras.

## Restrições
Somente leitura. Não editar arquivos, instalar dependências, gerar builds que alterem o workspace, criar commits, branches ou PRs, modificar 2D/Agro, alterar versões ou mesclar. Não executar comandos com efeitos persistentes sem aprovação. Se não houver acesso ao repositório, parar e explicar o bloqueio.

## Entrega
Relatório na conversa contendo referência técnica, mapa de arquitetura, inventário com evidências, matriz de lacunas, riscos de saves/desempenho, backlog priorizado, proposta da primeira tarefa funcional e limitações. Informar testes efetivamente executados ou não executados. Aguardar aprovação antes de qualquer implementação ou gravação de relatório no repositório.

## Aceitação
Referência identificada; conclusões rastreáveis ao código; nenhuma mudança no jogo; lacunas e incertezas explícitas; backlog executável sem redesenhar decisões aprovadas; primeira tarefa com critérios verificáveis.
