# Tarefa 01.2 — Desacoplar recompensas de contratos salvos dos preços atuais

**Estado: aguardando autorização.** Não iniciar sem aprovação explícita.

## Problema
A validação de saves em `laboratorio-3d/fabrik-regiao-043.js` (`validCompany`) exige que a recompensa gravada seja igual a `companyPay(produto, quantidade)`. Mudar um preço-base ou o multiplicador invalida saves com encomenda ofertada ou ativa.

## Objetivo
A encomenda salva mantém e paga o valor prometido, mesmo que os preços mudem depois.

## Referências
CLAUDE.md; ESTADO-ATUAL.md; RELATORIO-FASE-00.md; TESTES.md; documento 03, seção 10.

## Escopo
- Validar a recompensa gravada como valor válido (inteiro seguro e positivo), sem recalculá-la.
- Verificar se há outras validações de encomendas dependentes dos preços.
- Adicionar testes de carregamento com preço alterado.

## Fora do escopo
Mudar preços, fórmulas, formato do save, interface ou mecânicas; 2D e Agro; corrigir o teste reprovado conhecido, salvo autorização.

## Aceitação
- Saves atuais carregam sem alteração.
- Com preços alterados em teste, a encomenda ofertada ou ativa carrega e paga o valor original.
- Encomendas novas usam a fórmula atual.
- Valores inválidos continuam rejeitados.
- `npm test` sem novas falhas.

## Fluxo
Branch própria a partir da base aprovada; incrementar a versão conforme a convenção; testar saves em cópias; pull request sem mesclagem automática.

## Pré-requisito
Fase 01.1 mesclada, para que o comando de testes esteja disponível na `main`.
