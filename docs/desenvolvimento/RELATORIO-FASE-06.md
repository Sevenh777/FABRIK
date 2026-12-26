# FABRIK 3D — Relatório da conclusão da Fase 06 (Tutorial)

**Versões:** LAB 0.3.112 (anterior) → **0.3.122** (oficial) | **Branch:** `claude/wizardly-newton-q8baid`, a partir de `7ddaa12` | **Estado:** aprovada e mesclada na `main` (PR #88, `9367cca`)

## 1. O que foi entregue
| Entrega | Versão | Commit |
|---|---|---|
| C06 — Contratos (12 etapas) | 0.3.113 | `c53f78c` |
| C07 — Manutenção (10) | 0.3.114 | `4f1e024` |
| C08 — Fabricação (14) | 0.3.115 | `310bb6f` |
| C09 — Energia (23) | 0.3.116 | `ce562e8` |
| C10 — Progressão e pesquisa (12) | 0.3.117 | `428b709` |
| C11 — Operação independente (7) e diagnósticos CT-01 e CT-02 | 0.3.118 | `9d6023b` |
| Ajuda por inatividade (8, 20 e 45 s) e registro local de dúvidas | 0.3.119 | `9248836` |
| Central de treinamento, pausa, retomada de capítulos e 29 microtutoriais (83 etapas) | 0.3.120 | `05d6341` |
| Cutscene introdutória (30 s, quatro planos) | 0.3.121 | `d98842b` |
| Integração: uma célula de carvão sempre livre, teste da partida integral e documentação | 0.3.122 | commit final da branch |

As 142 microetapas do roteiro estão em jogo.

## 2. O que muda para o jogador
- **Partida nova:** abertura de 30 s, com **Ignorar** desde o começo, e em seguida a Central.
- **Cartão do objetivo:** depois de 8 s sem ação a indicação repete; em 20 s aparece a ajuda; em 45 s aparecem **Entender** e **Mostrar onde** (ou o botão que abre o painel da etapa). O tempo não corre com painel de leitura aberto nem enquanto a fábrica produz.
- **Pausa:** "Explorar livremente · Continuar depois" guarda o lugar. O cartão mostra **Continuar**.
- **Central de treinamento** (engrenagem, no lugar da Escola industrial): capítulos, temas avançados e aulas, com estados. Capítulos pulados ou não vistos podem ser feitos depois.
- **Temas avançados:** oferecidos uma vez, no primeiro contato, com **Aprender** e **Depois**. Nada é oferecido durante uma crise.
- **Diagnósticos:** máquina esgotada e linha parada, em cópia gratuita. Não dão recompensa.
- **Controle:** o botão **Start** abre o painel do treinamento. Antes, os botões do cartão não eram alcançáveis pelo controle no mapa.

## 3. Viabilidade econômica de C11
Simulada **antes** da implementação em 200 mapas, com e sem a região Florestal. C11 é viável com os preços atuais: menor saldo inicial de R$ 129, espera de até 1,3 min e menor saldo final de R$ 1.119. Dados no documento 11, seção 4.6. Nenhum preço, receita, capacidade ou vazão foi alterado.

## 4. Testes executados
| Verificação | Resultado |
|---|---|
| Regressão completa (`npm test`) | 82 arquivos, 82 aprovados (0.3.112: 71) |
| Partida integral de R$ 0 ao fim de C11, com ações reais e save entre os capítulos | Aprovada; 131 a 133 etapas jogadas, 28 a 39 min de tempo simulado |
| Partida integral em mapas novos (0.3.122) | 79 de 79 chegaram ao fim de C11 |
| Migração 0.3.112 → 0.3.122 → 0.3.112, com os módulos reais da versão antiga | 66 de 66 posições do roteiro; fábrica preservada nas duas direções |
| Saves até a 0.3.107 (sem o campo do treinamento) | 21 de 21 posições abrem; quem concluiu continua concluído |
| Carvão para coleta manual ao fim de C09 | Livre em 144 de 144 mapas |
| Navegador simulado: toque (360 × 640 e 640 × 360), mouse e controle | Etapas de C06 a C11 por amostragem, abertura, pausa, Central, temas e diagnóstico; nenhum erro do jogo |
| Desempenho, mesma partida (medido na 0.3.121) | 0.3.112: 23,5 qps, p95 50 ms, 60 ms/s de script, 63 MB. 0.3.121: 23,4 qps, p95 50 ms, 64 ms/s, 63 MB |

O desempenho foi medido em computador, com renderização por software. Serve para comparar versões, não para prever um celular.

## 5. Saves
- O campo `training` ganhou `micro`, `auto`, `extra` e `paused`. A 0.3.112 abre os saves novos e ignora esses campos; o progresso de C06 em diante não existe nela.
- Num save existente, o que o jogador já usa não gera uma fila de ofertas: vai direto para a Central.
- Quem terminou o tutorial antigo continua com ele concluído. Os capítulos novos ficam disponíveis na Central, sem obrigação.
- Saves existentes não mostram a abertura.

## 6. Defeitos encontrados e corrigidos
- **Carvão coberto (0.3.122):** a jazida inicial de carvão tem 5 células, e uma peça na posição guiada podia ocupar a última livre. Aconteceu em 1 de 83 partidas simuladas. As posições guiadas de C08 e C09 agora deixam sempre uma livre.
- **Controle:** os botões do cartão não eram alcançáveis no mapa. Start agora abre o painel.
- **`PROXIMA-TAREFA.md`** ficou vazio por engano no commit da 06.6 (`3bb6012`). O conteúdo foi recuperado.

## 6.1 Decisões técnicas a conhecer
- **C06-05** valida 10 tábuas disponíveis, feitas ou não na hora.
- **C08:** sem trecho reto na linha, a montadora fica ao lado dela e a venda sai pelo depósito.
- **C09:** sem lugar para a mineradora de carvão, o gerador é abastecido à mão.
- **C10-03** pede a visita à ATLAS, porque os projetos só aparecem presencialmente.
- **C11** compara a fábrica com a do começo do capítulo. Cobre refinado é sugerido, não obrigatório.
- O registro de dúvidas fica no aparelho. Só sai dele se o jogador tocar em Exportar.

## 7. Limitações
1. **Não houve teste em aparelho físico nem com iniciantes reais.** É a validação que falta para o critério do documento 06.
2. Os 29 temas foram testados etapa por etapa no estado do núcleo. Alguns estados demorados (refino, hidrogênio, drone) foram preparados no teste, não jogados do início ao fim.
3. Em cerca de 1% dos mapas, C09-05 não acha lugar para o braço. O jogo avisa que falta espaço; o jogador pode mover uma estrutura ou pular a etapa.
4. Os painéis de C09 a C11 e os temas não foram percorridos por inteiro com mouse e controle, só por amostragem.
5. A placa "Projeto Éter", que já existe no centro do mapa, aparece na abertura. O texto da abertura não fala do projeto.
6. Tempos de ajuda, prazos e textos são valores iniciais, a ajustar com iniciantes.

## 8. Roteiro para testes manuais
Faça primeiro no celular. Exporte seu save antes de começar.

**A. Partida nova**
1. Em uma janela anônima, abra o jogo. A abertura deve começar sozinha.
2. Toque em **Ignorar** logo no começo. A Central deve abrir.
3. Toque em **Começar o treinamento** e siga o cartão até o fim de C06.
4. Anote cada etapa em que você ficou sem saber o que fazer.
5. Siga até o fim de C11, em mais de uma sessão se preferir.

**B. Ajuda**
1. Numa etapa qualquer, fique parado por 50 s.
2. Confira: o cartão pulsa, a ajuda aparece e surge **Entender**.
3. Abra um painel de leitura e espere. A ajuda não deve avançar.

**C. Pausa e Central**
1. Toque no cartão → **Explorar livremente · Continuar depois**.
2. Feche e abra o jogo. O cartão deve oferecer **Continuar**.
3. Engrenagem → **Central de treinamento** → um capítulo pulado → **Fazer este capítulo agora**.

**D. Temas avançados**
1. Com o treinamento em pausa ou concluído, compre um divisor na VÉRTICE.
2. Deve aparecer **Novo tema**. Teste **Depois** e, na Central, abra o tema em **Avançados**.

**E. Diagnóstico**
1. Central → **Descobrir por que a linha parou**.
2. Use **Mostrar onde** e **Entender**, resolva e volte à Campanha.
3. Confira que saldo e fábrica não mudaram.

**F. Save antigo**
1. Importe uma cópia de um save da 0.3.112.
2. Confira a fábrica, o saldo e o capítulo. A abertura não deve aparecer.

**G. Computador e controle**
1. Repita A até C03 com mouse.
2. Com controle, use **Start** para abrir o painel sempre que o cartão tiver um botão.

## 9. Pendências
- Avaliação e aprovação do proprietário: concluídas (PR #88).
- Teste com iniciantes e em aparelho físico.
