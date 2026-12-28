---
name: nova-maquina-3d
description: Fluxo completo para adicionar uma máquina, equipamento ou estrutura construível nova ao FABRIK 3D (laboratorio-3d/) - ficha de design, registro no núcleo, economia, energia, desgaste, venda, modelo com peças móveis e pivôs, interface, testes e saves. Use sempre que o pedido for criar, adicionar, implementar, planejar ou modelar uma máquina nova no FABRIK 3D ("quero uma prensa", "adiciona um forno novo", "faz a versão MK2 de..."), mesmo sem citar a skill. Também serve para conferir se uma máquina existente está registrada por completo. Não use para FABRIK 2D ou Agro, para mudar só preço ou receita, nem para cenário e prédios de empresas.
---

# Nova máquina no FABRIK 3D

Uma máquina é registrada em cerca de dez lugares. Esquecer um raramente causa erro visível: ela
some do menu, fica sem preço, sem desgaste ou com um kit que impede o jogo de abrir. Este fluxo e
o verificador existem para isso não chegar ao jogador.

As regras de `CLAUDE.md` valem aqui: branch, aprovação, versão e mesclagem seguem o que está lá.

## 1. Ficha de design, antes do código

Design é decisão do proprietário. Leia o documento pertinente de `docs/planejamento/` (02 para
progressão, 07 para balanceamento, 10 para energia, desgaste e armazenamento) e preencha a ficha
com o que foi pedido. Para o que faltar, proponha um valor comparando com uma máquina parecida e
marque como **proposta**. Se algo contrariar um documento, aponte a divergência.

| Campo | O que definir |
|---|---|
| Chave e nome | Chave curta em inglês, minúscula e sem acento, e o nome em português. A chave vai para o save e não muda mais |
| Função | O que faz que nenhuma máquina atual faz |
| Receitas | Entradas, saídas e tempo. Todo insumo precisa ser obtível antes dela |
| Tamanho e portas | 1 × 1 ou 2 × 2; lados de entrada, saída e fluido; se espelha |
| Energia | Combustível, elétrica (kW) ou nenhuma |
| Construção e preço | Componentes e preço-base |
| Acesso | Empresa vendedora, reputação, projeto técnico e se a fabricadora a produz |
| Desgaste | Categoria e quantidade de kits, ou nenhum |
| Modelo | Corpo, peças móveis e o eixo de cada uma |

Apresente a ficha e aguarde a aprovação. Só pule a espera se o proprietário já tiver aprovado
esses valores. Se o pedido era só planejar, a ficha é a entrega.

Regras já decididas que limitam a ficha:
- Máquina não é feita à mão: é comprada numa empresa ou produzida na fabricadora.
- Ela não pode ser o único caminho para obter o que ela mesma exige.
- Não reapresente a loja universal nem dê recursos de graça.

## 2. Registro

Escolha a máquina existente mais parecida e localize todas as aparições da chave dela:

    grep -rnwo "fabricator" laboratorio-3d --include=*.js --include=construcao-01.html

Depois siga `references/pontos-de-registro.md`, que diz o que colocar em cada arquivo e as
armadilhas de cada um. Trabalhe só nos arquivos que o jogo carrega: `laboratorio-3d/` guarda
versões antigas (`fabrik-regiao-013` a `042`, `environment-024`...), que não devem ser editadas.
Os `import` de `construcao-01.html` mostram quais valem.

## 3. Modelo

Leia `references/modelagem.md`. O essencial: cada peça móvel é um grupo próprio, com nome único e
origem no ponto em que gira ou desliza, fora da malha do corpo. Preparar a estrutura não
autoriza animar; a animação só entra se estiver na ficha aprovada.

## 4. Testes

Crie `laboratorio-3d/tests/<nome>.mjs`, usando `tests/fabricadora.mjs` como modelo. Cubra o que se
aplica:
- receita: gasta e produz exatamente o previsto, no tempo previsto;
- sem energia ou combustível, não produz nem consome insumos;
- recusa insumo errado; saída cheia para sem perder material;
- portas corretas nas quatro direções; remover devolve kit e conteúdo;
- compra só na empresa certa, com a reputação ou o projeto certos;
- salvar e abrir devolve o mesmo estado, e a produção continua igual;
- um save anterior, sem a máquina, continua abrindo;
- peças móveis com nome único, pivô junto da peça e independentes do corpo.

Vários testes existentes trazem listas fixas de máquinas e preços. Se um falhar só porque a
máquina nova entrou na lista, acrescente-a. Se falhar por outro motivo, é regressão: corrija o
código, não o teste.

## 5. Conferência final

Da raiz do repositório, com as dependências instaladas (`npm ci`):

    node .claude/skills/nova-maquina-3d/scripts/verificar.mjs <chave>
    npm test

O verificador aponta registros ausentes. Um **FALTA** precisa ser corrigido; um **AVISO** pode
ser correto, mas precisa de explicação no relatório.

Abra o jogo no navegador, construa a máquina no Modo Teste e tire uma captura de perto e outra de
longe. Os testes não enxergam peça flutuando, porta do lado errado ou texto cortado. Se não for
possível abrir, diga isso no relatório em vez de supor que está certo.

## 6. Entrega

Escreva `docs/desenvolvimento/RELATORIO-<NOME>.md`, no formato dos relatórios existentes: versão
anterior e proposta, ficha final, arquivos, testes com os resultados, efeito nos saves, limitações
e pendências. Apresente e aguarde a aprovação; a mesclagem é decisão do proprietário.
