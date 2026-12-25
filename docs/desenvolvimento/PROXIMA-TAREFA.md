# Tarefa 05.1 — Infraestrutura energética

**Estado: implementada, aguardando revisão e aprovação do proprietário.** Não mesclada. A próxima etapa da Fase 05 depende de autorização.

## Objetivo
Transformar a energia em infraestrutura: redes por conexão física em kW, capacidade de transmissão por poste, baterias com limites, geradores avançados, apagão com religamento automático, painel central e visão no mapa.

## Referências
CLAUDE.md; ESTADO-ATUAL.md; TESTES.md; RELATORIO-FASE-05.1.md; documento 10 (22 decisões aprovadas).

## Fora do escopo
Narrativa, tutorial, animação das máquinas novas e as demais etapas da Fase 05. Também 2D e Agro.

## Aceitação
- As 22 decisões do documento 10 atendidas.
- Energia conservada a cada tick; nenhum item ou combustível duplicado.
- Apagão recuperável sem perda de progresso; sobrecarga limitada ao que depende do poste no limite.
- Redes desconectadas não trocam energia; caminhos redundantes não duplicam capacidade.
- Saves da 0.3.101 abrem sem perda. Topologia refeita só quando a rede muda.
- `npm test` sem falhas.

## Para o proprietário decidir
- As interpretações da seção 2 do documento 10.
- Os valores provisórios da seção 3.
