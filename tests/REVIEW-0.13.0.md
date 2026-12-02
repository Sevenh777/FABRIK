# FABRIK 0.13.0 — revisão pré-publicação (Etapa 10)

Data: 2026-12-02. Branch: `dev/0.13.0-tests`. Não publicar ou mesclar sem autorização do proprietário.

## Evidência automática
- GitHub Actions run 46851572929: job `baseline` concluído com `success`.
- Cobertura automatizada inclui B-03/B-04/B-05/B-06, mercado, salvamento v10, vendas diferidas, preços dinâmicos, demanda e indicadores.
- Os testes são majoritariamente isolados e alguns verificam texto-fonte; sucesso de CI **não substitui** teste manual em navegador com save real.

## Itens a validar antes da publicação
1. Abrir HTML da branch e confirmar ausência de erros no console; jogar com produção, transporte, expedição e loja.
2. Importar um save v9 real, conferir reservas de carvão sem alterações e existência do backup `fabrik0103-backup-v9` antes da primeira gravação v10.
3. Salvar com vendas pendentes, recarregar, confirmar liquidação única no próximo tick (0,4 s); conferir pausa e receitas por expedição.
4. Vender vários itens manualmente e por expedição no mesmo tick; conferir caixa, total vendido, receita por máquina e ausência de itens duplicados.
5. Confirmar variação e recuperação de preços, demanda de construção e indicador da loja.
6. Testar início de novo jogo e importação inválida, assegurando proteção do save local.

## Riscos e observações
- B-03 documenta sensibilidade à ordem de transporte; CI verde não demonstra justiça de distribuição.
- A lógica de liquidação usa preço inteiro por unidade e arredondamento por lote; avaliar o efeito em preços baixos e quantidades grandes.
- O catálogo atual não contém barra de aço; não foi adicionada na 0.13.0.
- Publicação em `main` depende de autorização explícita e validação manual.

**Status:** revisão técnica registrada; **não aprovado para publicação automática**.
