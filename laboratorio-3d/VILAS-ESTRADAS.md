# FABRIK 3D · Vilas e estradas
LAB 0.3.45, preparado sobre o LAB 0.3.40 (`ec9675a`), somente para o mapa original de 192 × 192.

- Oito pontos cenográficos fora da região inicial, com ramais conectados à estrada principal. As novas sedes não emitem contratos: a Madeireira original, os mercados e a simulação permanecem como estavam.
- A motocicleta passa pelas vias e pontes desde o início, inclusive em regiões ainda não compradas. A estrada não libera coleta, construção nem posse. Fora dela, continuam os limites anteriores.
- Ondulação rasa, marcas de pneu, buracos e bordas irregulares são visuais. Não alteram a física da moto. A superfície é gerada por setores, sem trabalho adicional por buraco a cada quadro.
- Em saves antigos, o traçado evita ocupações, jazidas, veículos e marcos narrativos. Em fábrica tão ocupada que não haja rota segura, um ramal ou sede pode ser omitido. Nenhuma máquina é movida.
- Mantém a versão 1 do arquivo de transferência e acrescenta o campo opcional `villageRoads` ao estado do mundo para não refazer o traçado a cada abertura. Chaves de save, backup e gráficos, importação/exportação e manifesto oficiais foram preservados. A cópia experimental continua separada; não é necessária para atualizar.
- Antes de voltar manualmente para uma versão sem estradas, volte com a moto para um local trafegável em terreno comprado e exporte uma cópia. Uma versão antiga pode rejeitar uma moto estacionada em terreno bloqueado ou sobre a água. Guarde também uma cópia do save anterior ao update.
