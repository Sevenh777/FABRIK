# FABRIK — 03 Sistema de Contratos

**Versão:** 1.4 | **Data:** 25/12/2026 | **Estado:** decisões de game design aprovadas; sistema implementado nas Fases 04.1 a 04.6. Itens sem implementação: § 12.

## 1. Objetivo
Contratos são oportunidades comerciais, não permissões para vender nem missões narrativas obrigatórias. Devem incentivar especialização, expansão, automação e planejamento industrial. A venda convencional permanece disponível independentemente de contratos.

## 2. Geração e renovação
- Sistema híbrido: encomendas procedurais e encomendas especiais predefinidas.
- Renovação periódica e também após conclusão de encomendas.
- Produtos solicitados coerentes com a especialidade comercial da empresa.
- Dificuldade baseada em reputação, capacidade industrial e tecnologias disponíveis.
- Reconhecer a especialização do jogador e oferecer oportunidades relacionadas à produção habitual, sem impedir diversificação.
- Decisões aprovadas: só oferecer o que o jogador consegue fabricar ou, na falta disso, o que faria com máquinas já à venda para ele. Provisoriamente, pelo menos 40% das ofertas comuns são de produtos novos, enquanto houver.

## 3. Tipos de contrato
- Comum: quantidade total definida, sem prazo obrigatório.
- Urgente: prazo definido, recompensa superior e pequena perda de reputação em caso de atraso, sem multa financeira. Frequência provisória: 25% das ofertas.
- Recorrente: fornecimento contínuo por período ou condições acordadas, coexistindo com encomendas de quantidade total definida. Exige reputação mínima 75 na empresa. Frequência provisória: 35% das ofertas.
- Especial: encomenda predefinida, podendo conter pistas do Projeto Éter. Provisoriamente: 20% das ofertas quando há alguma disponível, cinco encomendas comerciais e recompensa 25% maior.

Decisões de 28/12/2026 (`REVISAO-SIMPLIFICACAO.md`):
- Os contratos são liberados com 4 produtos vendidos por esteira, 10 unidades de cada (0.3.142; antes, 5 produtos e 2 linhas). Partidas que já os tinham abertos continuam com eles. O critério vale para as encomendas do Projeto Éter.
- Urgentes e recorrentes entram com 10 produtos diferentes ou 5 contratos concluídos. Até lá, uma empresa oferece por vez.
- As encomendas do Projeto Éter vêm entre as ofertas normais, sem marca, em sequência e sempre opcionais. Recusadas, vencidas ou canceladas, voltam depois de um intervalo (0.3.129; provisoriamente, dois dias de fábrica).

## 4. Aceitação e cancelamento
Não haverá limite artificial de contratos ativos. O jogador pode cancelar uma encomenda mediante pequena perda de reputação, preservando os pagamentos já realizados. As condições comerciais devem ser apresentadas antes da aceitação, incluindo prazo, recompensa, critérios de entrega e consequências do descumprimento.

Perdas de reputação aprovadas: 1 ponto ao cancelar (2 no urgente) e 2 ao atrasar um urgente. Encerrar um recorrente entre dois ciclos não custa nada.

## 5. Entregas e pagamento
Entregas parciais dependem do tipo de contrato: comuns, urgentes e recorrentes aceitam; as encomendas do Projeto Éter exigem o lote integral. Quando permitidas, o pagamento é proporcional às quantidades aceitas, acrescido de bônus de 10% da recompensa ao concluir o contrato. Para contratos que exigem lote integral, o pagamento proporcional ocorre sobre o lote efetivamente aceito.

A entrega começa manualmente e evolui para esteiras e transporte automatizado. Preservar as entradas lógicas das empresas. O jogador configura a prioridade entre atendimento de contratos e venda convencional em cada empresa com entradas físicas (TIMBER, VÉRTICE, INFIN, NEXUS e ATLAS): Encomendas, Dividir ou Venda. O excedente das encomendas é vendido. A venda por esteira dá a mesma reputação por unidade da venda manual. Uma unidade entregue não pode ser contabilizada duas vezes.

## 6. Fornecimento contínuo
Permitir acordos de fornecimento recorrente e encomendas pontuais. Acordos recorrentes devem explicitar produto, quantidade ou taxa, período, pagamento e condições de encerramento. A periodicidade, tolerâncias e bônus de cumprimento permanecem pendentes de balanceamento.

## 7. Reputação e especialização
A reputação influencia a complexidade e qualidade das ofertas, em conjunto com capacidade industrial e tecnologia disponível. Reconhecer especialização produtiva para oferecer contratos pertinentes. Não exigir que o jogador domine todas as cadeias industriais: componentes podem ser adquiridos comercialmente.

## 8. Projeto Éter
Encomendas narrativas surgem conforme reputação e capacidade industrial, misturadas aos contratos comerciais comuns, sem sequência narrativa obrigatória nem identificação visual especial. Descrições específicas e recompensas financeiras diferenciadas despertam curiosidade. Não tornar tais contratos necessários à progressão econômica ou tecnológica. Pistas ignoradas devem permanecer recuperáveis por novos contratos ou registros comerciais. O jogador pode ignorar completamente o mistério e continuar jogando.

## 9. Histórico comercial
Manter histórico completo por empresa, incluindo descrições das encomendas e registros suficientes para recuperar pistas. Proposta técnica: registrar identificador, condições aceitas, entregas, pagamentos, estado e desfecho, preservando os registros em saves. A interface deve permitir consulta sem sobrecarregar o HUD. Implementado: um registro por contrato encerrado (o recorrente soma os ciclos). Decisão aprovada: até 500 registros convencionais por empresa, saindo os mais antigos; os de encomendas especiais e narrativas são permanentes e não contam no limite. O primeiro pedido da TIMBER, do tutorial, também consta.

## 10. Proteções propostas (a validar)
- Contabilizar prazos pelo tempo de simulação, não pelo tempo com o jogo fechado.
- Exibir a perda de reputação antes da aceitação.
- Evitar bloqueios econômicos irreversíveis por multas, mantendo a possibilidade de extração manual e venda.
- Impedir duplicação de pagamentos, bônus, entregas e penalidades ao recarregar saves.
- Não alterar retroativamente as condições aceitas por causa de oscilações de mercado, salvo regra explícita de contrato recorrente previamente informada.

## 11. Critérios de aceitação futuros
- Venda convencional funciona sem contratos ativos.
- Contratos procedurais e especiais coexistem e são renovados nas condições aprovadas.
- Ofertas respeitam especialidade da empresa, reputação, capacidade e tecnologias disponíveis.
- Contratos comuns não expiram; urgentes aplicam as consequências informadas.
- Entregas parciais respeitam a regra do contrato; pagamento e bônus não são duplicados.
- Cancelamento aplica a perda de reputação definida; múltiplos contratos coexistem sem limite artificial.
- Entrega manual e automatizada funcionam, respeitando prioridades configuradas.
- Fornecimento recorrente e pontual coexistem.
- Pistas narrativas continuam recuperáveis e não bloqueiam a economia.
- Histórico e estado comercial sobrevivem ao salvamento e carregamento.

## 12. Pendências e escopo
Sem implementação: o conteúdo das encomendas narrativas (§ 8), cujo suporte já existe. Valores provisórios, a calibrar: frequência de urgentes, recorrentes e especiais, capacidade industrial exigida, personalização das ofertas, prazos, recompensas e perdas de reputação. A definir: limites de demanda. Preservar saves, arquitetura modular e entradas comerciais existentes; FABRIK 2D fora do escopo.

**Referências de planejamento:** 00-Direcao-do-FABRIK.md; 01-Sistema-Economico.md; 02-Progressao-Tecnologica.md. Valores numéricos de exemplos discutidos não constituem balanceamento aprovado.
