# FABRIK 3D — Instruções permanentes

## Escopo e autoridade
Repositório esperado: Sevenh777/FABRIK. Confirmar branch, commit e estrutura reais antes de trabalhar. Escopo de código: laboratorio-3d/ e dependências estritamente necessárias, mediante aprovação se externas. FABRIK 2D e FABRIK Agro estão fora do escopo. O proprietário decide design, escopo e mesclagem. Documentação não equivale a autorização de implementação.

## Contexto obrigatório
Leia `docs/desenvolvimento/ESTADO-ATUAL.md` e `docs/desenvolvimento/PROXIMA-TAREFA.md` no início de cada sessão. Consulte `docs/planejamento/00-Direcao-do-FABRIK.md` e `08-Roadmap-de-Implementacao.md` (na mesma pasta) para orientação; leia as especificações pertinentes à tarefa, sem carregar indiscriminadamente todos os documentos. Documentos 01–07 tratam de economia, tecnologia, contratos, narrativa, enigmas, tutorial e balanceamento. O 09 é base complementar da cutscene, não especificação final. Em conflito, apresente a divergência ao proprietário antes de alterar design; não invente decisões pendentes.

## Regras de design
Modo História é a experiência industrial principal, com investigação opcional do Projeto Éter; não separar história e fábrica. Comércio físico nas empresas, sem restaurar loja universal da campanha. Preservar venda convencional e recuperação econômica. Tutorial visual, uma ação por vez, posições predefinidas, ícones de gesto estáticos, validação pelo resultado real e sem limite arbitrário de etapas. Consultar documentos específicos para detalhes. Não divulgar spoilers na interface comum. Decisões pós-auditoria (23/12/2026). Já implementadas, a preservar: fabricação manual só de ferramentas e componentes simples, com máquinas compradas ou feitas em equipamentos especializados (Fases 03.1 e 03.2); recuperação com jazidas esgotadas pela regeneração da madeira (Fase 02.5A). Ainda não implementada: investigação em ordem livre, sem capítulos obrigatórios nem indicadores.

## Modelagem
Diretriz permanente (24/12/2026): toda máquina nova deve ter componentes móveis independentes do corpo, com hierarquia e pivôs preparados para futuras animações. Preparar a estrutura não autoriza implementar animações.

## Autonomia
- Livre: algoritmos, organização interna, testes, correções e refatorações pequenas necessárias ao escopo.
- Aprovação prévia: mudanças de design, escopo, arquitetura significativa, remoção de funcionalidades ou experiência do jogador.
- Proibido: alterar 2D ou Agro, comprometer saves, mesclar sem aprovação, ignorar decisões aprovadas.

## Fluxo de trabalho
1. Confirmar autorização da tarefa, estado do Git e referência oficial. Não descartar mudanças locais nem usar comandos destrutivos.
2. Ler código e dependências; reaproveitar sistemas existentes. Propor escopo e critérios verificáveis.
3. Para implementação autorizada, criar branch específica a partir da base aprovada. Auditorias somente leitura não exigem branch de código.
4. Implementar incrementalmente, modularizar quando necessário, centralizar parâmetros de balanceamento e preservar identificadores persistentes. Migrações de saves devem ser testadas em cópias.
5. Executar testes automatizados e manuais pertinentes. Não afirmar testes que não executou. Comandos: `npm ci` e `npm test` (ver `docs/desenvolvimento/TESTES.md`). Three.js e jsdom são dependências somente de desenvolvimento; o jogo não usa npm nem build para rodar. Registrar referência de desempenho e regressões críticas; otimização sistemática somente na fase final.
6. Apresentar versão anterior e proposta, branch, commits, arquivos, testes, saves, limitações e pendências. Incrementar versão a cada alteração funcional aprovada conforme convenção existente. Não mesclar sem aprovação explícita e testes satisfatórios.
7. Atualizar ESTADO-ATUAL após confirmação do estado real. Não iniciar outra tarefa automaticamente.

## Prioridades
Economia e progressão funcional antes de extras narrativos; tutorial validado por iniciantes sem orientação externa. Resolver regressões críticas antes de avançar. Cronograma de 30 dias é estimativo, não autorização para cortar qualidade. Não adicionar dependências ou serviços pagos sem necessidade e aprovação quando ampliarem escopo.
