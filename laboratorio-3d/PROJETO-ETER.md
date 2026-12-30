# Projeto Éter — histórias das empresas (LAB 0.3.80)

> Desde o LAB 0.3.123, a investigação não tem interface. Ver "Acesso".

A campanha regional agora tem um diário com sete capítulos. Entregas físicas recuperam registros; o jogador lê e confirma a descoberta para abrir a próxima etapa. O comércio continua disponível independentemente da investigação.

| Etapa | Empresa | Ação | Descoberta |
| --- | --- | --- | --- |
| 1 | TIMBER | Primeira entrega de 10 tábuas do tutorial, ou uma encomenda normal concluída | Construção apressada e indicação da FERRUM |
| 2 | FERRUM.INC | Entregar 20 Aços à Expedição da região Ferro (2) | Componentes do minerador e limites de carga ignorados |
| 3 | VÉRTICE | Concluir uma encomenda | Meta de extração e autorização humana para continuar |
| 4 | NEXUS | Concluir uma encomenda | Abastecimento mantido após os alertas |
| 5 | AURORA | Liberar a região e consultar o livro de passagem no painel do posto | Evacuação tardia e consequências para os trabalhadores |
| 6 | INFIN ENERGY | Concluir uma encomenda | Promessa de energia sem fim e ativação antes do fim dos testes |
| 7 | ATLAS | Concluir uma encomenda | Evidências da reconstrução e responsabilidade pelas escolhas |

O diário oferece encomendas de 20 unidades: tábuas, bobinas, plástico, fios e tijolos. A aceitação explícita substitui somente uma oferta ainda não aceita, usando o preço e a reputação normais. Encomendas já aceitas são preservadas e também contam ao terminar no capítulo correspondente. Não há pagamento extra pela descoberta. A primeira entrega do tutorial mantém suas 10 tábuas, R$ 60 e reputação existentes.

## Acesso (LAB 0.3.123)

Por decisão do proprietário (26/12/2026), o Projeto Éter não aparece mais nos menus. Foram retirados o botão em Configurações, a tela do diário de investigação, os cartões nas empresas e no Posto Aurora, o atalho na Central de treinamento, a faixa de objetivos após o tutorial e os avisos de descoberta.

O único registro acessível pela interface é o **Diário do programador**: coletado no cofre, fica em Inventário › Item especial e pode ser relido sempre. A tabela acima descreve o módulo narrativo, que continua no núcleo sem interface.

## Encomendas da história (LAB 0.3.143)

Sem spoilers: os textos ficam em `special-contracts-001.js`, que é melhor não abrir antes de jogar.

- Algumas encomendas das empresas fazem parte da história. Aparecem como as outras: mesmas condições, sem selo, título nem aviso. Só o texto é mais específico e o pagamento, muito maior. Para um texto não denunciar nada, as comuns também têm um, curto e genérico (`contract-notes-001.js`, fora do save).
- Sem ordem fixa. O sorteio escolhe primeiro a empresa, entre as liberadas, com mais peso para a que pede algo que o jogador já fabrica e menos para a que já pediu; depois, o pedido. O mapa entra no sorteio. Só a conclusão tem requisito: várias encomendas da história já concluídas.
- Raras e opcionais: começam depois das primeiras encomendas comuns e com duas empresas liberadas, uma por vez, com intervalo mínimo entre ofertas. Recusadas, vencidas ou canceladas, voltam mais tarde. Parâmetros em `storyRules` (`economy-001.js`).
- Cancelada com parte entregue, volta pedindo só o que falta: a mesma parte não é paga duas vezes.
- As cinco encomendas da sequência antiga saíram do sorteio (`retired`), mas continuam no catálogo com os mesmos `id`: ofertas, contratos e históricos salvos abrem e pagam o prometido.
- Save: campos opcionais por empresa, `storyAt` (última oferta) e `part` (unidades já pagas de uma cancelada).
- O tanque da INFIN brilha um pouco mais a cada encomenda concluída para ela, até um limite.
- Teste: `node --test laboratorio-3d/tests/historia-contratos.mjs`.

## Estado e compatibilidade

`eter-story-001.js` contém narrativa e máquina de estados sem dependência gráfica. `fabrik-regiao-043.js` registra a chegada física do aço, conclusão de encomendas, primeira entrega do tutorial e consulta autorizada ao registro do AURORA. Até o LAB 0.3.122, o HTML integrava diário, objetivos e notificações.

O save mantém o schema 1 e adiciona `eterStory: {version:1, chapter, progress, read}`. Saves sem esse campo iniciam a investigação na TIMBER, conservando fábricas, saldos, reputação e contratos. Conclusões históricas não recuperam automaticamente documentos; um contrato em andamento pode recuperá-los quando terminar. O modo Teste não avança nem confirma capítulos. IDs dos capítulos independem da posição e orientação das empresas.

Essa entrega implementa o arco documental das empresas. Não adiciona interiores, portas físicas desbloqueáveis, cinemáticas nem escolha de final. A abertura do cofre veio no LAB 0.3.82 (seção abaixo). As pistas visuais existentes permanecem no mundo; o diário convida à exploração sem publicar a senha ou inventar uma ordem para os dígitos.

## Cofre do programador (LAB 0.3.82)

- Fica nas ruínas do escritório (região da Madeira) e só abre no Modo operacional: mire no cofre e toque em Abrir. No mapa, o toque apenas avisa.
- Disco de 0 a 9: arraste em volta dele ou use − / +, e toque em Marcar em cada número. Combinação errada zera o mecanismo.
- A senha usa os números já existentes no mundo (laboratório, ATLAS e INFIN). A ordem está em `ether-safe-001.js`; a interface não a revela.
- O diário fica na prateleira. Coletado, aparece em Inventário › Item especial e abre como livro 3D (`diary-book-001.js`), com as três anotações do roteiro (Dia 12, 140 e 203). A "Última página" saiu no LAB 0.3.125, por contradizer o cânone.
- Save: campo opcional `etherSafe`, gravado só depois que o cofre é aberto. Saves antigos não mudam.
- Teste: `node --test laboratorio-3d/tests/ether-safe.mjs`.

## Validação

Testes novos:

```sh
node --test laboratorio-3d/tests/eter-story.mjs
node --test laboratorio-3d/tests/diario-inventario.mjs
```

O teste de interface requer `jsdom` disponível no Node. Testes gráficos existentes das empresas requerem `three@0.160.1`.

Cobertura: sete capítulos, ausência de spoilers antecipados, eventos fora de ordem, repetição de leitura, lote do capítulo, preservação de encomenda aceita, entrega pelo tutorial, entregas físicas, save parcial e em trânsito, pagamentos únicos, migração de save, sandbox, validação de estado e interação dos botões no DOM.

Regressões verificadas: campanha sem loja, primeira entrega TIMBER, contratos/portas/realocação de ATLAS, INFIN, NEXUS e VÉRTICE, TIMBER, AURORA e exportação/importação de saves. Sintaxe do núcleo e do módulo inline verificada com Node.

Limitação do ambiente de validação: os fluxos de interface foram executados em DOM, sem renderização WebGL. A inspeção visual em celular e desktop permanece necessária; o navegador local estava incompleto e o download de um executável foi bloqueado pelo ambiente.
