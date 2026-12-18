# FABRIK 3D: vilas e estradas (protótipo)

LAB 0.3.43 EXPERIMENTAL, base oficial LAB 0.3.40 (`ec9675a`). Território de 192 × 192, sem alterações na main ou na publicação oficial.

- Região Inicial sem nova sede. Rochosa → Atlas; Carvão → polo eletrônico; Ferro → siderúrgica; Florestal → pátio da Madeireira; Cobre → Horizonte; Calcário → posto Aurora; Petróleo → petroquímica; Expansão → Vértice. Nomes e arte provisórios; nenhuma empresa nova participa da economia. A Madeireira original continua como estava.
- Estradas de terra de três células de largura e cruzamentos sobre tabuleiros de madeira; ramais conectam o centro às vilas. A moto pode passar nas vias mesmo com o terreno bloqueado. Fora da via, preserva colisões existentes. Compra de região, coleta, construção, rios, ruínas e contratos seguem suas regras atuais.
- O traçado contorna ocupações existentes, jazidas e áreas protegidas dos marcos. Se uma sede ou rota não tiver espaço seguro em um save muito ocupado, o protótipo a omite em vez de mover construções. Vegetação cenográfica é suprimida apenas na estrada e na área dos galpões. As estradas e o cenário são persistidos somente na cópia experimental. Não use o save dessa cópia no oficial, sobretudo se a moto foi estacionada numa região não comprada.
- A versão usa chaves próprias de armazenamento e a origem privada, em um caminho diferente do experimento de 384 × 384. O save oficial só entra via importação voluntária de um arquivo. Arquivos exportados preservam o formato de transferência e podem ser reabertos no próprio teste. Armazenamento local compactado com backup de contingência só experimental.

Validação automatizada: doze mapas gerados com oito polos conectados; comparação integral do estado industrial com a versão sem estradas; simulação de condução pela divisa bloqueada; pontes e colisão; construção/coleta ainda bloqueadas; carga de fábrica com 130 esteiras e moto estacionada na estrada em terreno não comprado; reconstrução de cenário com geometria real em Three.js. Leitura visual e pilotagem com toque precisam de validação no Android.

### 0.3.44: acabamento das estradas
Superfície exclusiva da renderização: contorno irregular, trilhas duplas de pneu, grão de terra, ondulação baixa, depressões esparsas e capim baixo nas margens. O piso da moto, a máscara pública, as pontes trafegáveis, o traçado, os saves e as regras de compra de terreno não mudam. A geometria é montada por setor uma vez por mapa, sem objetos ou trabalho extra por quadro para cada buraco. A textura procedural é compartilhada.
