# FABRIK 0.13.0 — Etapa 0: baseline e testes

Status: iniciado em 2026-12-02. **Nenhuma alteração de gameplay autorizada nesta etapa.**

## Referência congelada
- Arquivo: `fabrik-0.12.0-dev.html`
- Blob SHA: `797ac113e7f81f3556245c84415fe52622fb1034`
- Versão testada informada pelo desenvolvedor: `a44b467b-fabrik-0.12.0-dev.html`
- Branch de trabalho: `dev/0.13.0-tests`

## Critérios da etapa 0
- [ ] Definir runner Node ou harness DOM mínimo sem alterar a lógica do jogo.
- [ ] Fixture v8: localizar ou construir um save válido e documentar origem.
- [ ] Fixture v9 legado com jazida de carvão pequena: documentar campos e comportamento.
- [ ] Fixture v9 atual: documentar origem e verificar round-trip.
- [ ] Fixture malformada: garantir rejeição sem alteração de estado.
- [ ] Registrar baseline das funções de produção, transporte, preços e saves.
- [ ] Executar os testes e registrar resultados (não declarar PASS sem execução).

## Etapa 1 — medições futuras
- B-03: vazão por direção e ordem de processamento.
- B-04: conservação de itens, incluindo estoque inicial, compras, extração e consumo.
- B-05: repetição de carregamentos, `deposits[i].max` e `deposits[i].n`.
- B-06: produção e consumo de carvão, medidos.

## Restrições aprovadas
- D-1: preservar reservas de carvão atuais; nunca ampliá-las automaticamente ao carregar.
- D-2: vendas manuais e automáticas liquidadas no próximo tick.
- D-3: construção temporal como primeira fonte de demanda, parâmetros calibráveis.
- D-4: compras da loja ilimitadas.
- Não implementar mercado, novos produtos, novas indústrias ou mudanças de transporte nesta etapa.
- Não publicar nem modificar `main`.

## Pontos de atenção para as próximas etapas
1. A fila de vendas precisa sobreviver ao salvamento sem duplicar itens ou receita.
2. Teste de conservação deve contabilizar estoque inicial e entradas externas.
3. Compra e revenda imediata: critério obrigatório é ausência de lucro, não perda fixa de 17% em todos os estados.
4. Saves v10 não devem ser automaticamente convertidos em v9; preservar backup v9.
5. `MARKET_PARAMS` são hipóteses de calibração, não números finais.

## Registro de execução
- Branch criada: sim.
- Documento de baseline criado: sim.
- Harness executável: pendente.
- Fixtures validadas: pendente.
- Testes executados: pendente.
