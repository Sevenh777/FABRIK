# Tarefa 05.4 — Armazenamento industrial

**Estado: implementada, aguarda aprovação do proprietário.** A etapa seguinte (05.5) depende de autorização.

## Objetivo
Dar às estruturas de armazenamento capacidade por volume, categorias progressivas, portas, filtros, reservas, alertas e um painel central, sem transferência remota de materiais.

## Referências
CLAUDE.md; ESTADO-ATUAL.md; TESTES.md; RELATORIO-FASE-05.4.md; documento 10, seções 13 a 16 (48 decisões aprovadas).

## Fora do escopo
Logística avançada (05.5), deterioração de materiais, animações, narrativa e tutorial. Também 2D e Agro.

## Aceitação
- As 48 decisões do documento 10 atendidas.
- Todo produto armazenável com volume definido.
- Nenhum material criado ou perdido em transferências, evolução, troca de portas, apagão ou recarga.
- Saves da 0.3.104 abrem com o mesmo conteúdo, inclusive acima da nova capacidade.
- Cada categoria guarda mais por real e por material que a anterior.
- Tutorial inalterado.
- `npm test` sem falhas.
