# TIMBER · LAB 0.3.53 · integração direta

A TIMBER é a representação da única entidade `lumberyard`. A geometria da antiga madeireira, a doca apartada e a proposta de transportador externo do PR #19 não fazem parte desta versão. O galpão de recebimento da própria TIMBER está no mesmo grupo 3D das outras partes da fábrica.

| Identificador permanente | Célula em relação à origem existente | Última célula externa | Direção |
|---|---|---|---|
| `lumberyard.material-in.1` | (1, 4) | (1, 5) | norte (-Z) |
| `lumberyard.material-in.2` | (2, 4) | (2, 5) | norte (-Z) |
| `lumberyard.material-in.3` | (3, 4) | (3, 5) | norte (-Z) |

As três esteiras físicas dessa entrada estão à altura 0,26 e têm as mesmas coordenadas, direção e proprietário lógico que as linhas já conectadas. **Localizar entradas** marca essas coordenadas. A entrada não cria outra máquina, entidade comercial, doca, suporte externo ou rota simulada.

## Implantação e saves

A planta gira/espelha e busca a maior área retangular segura a partir da fachada original. Se 12 × 12 não couber, o restante do **mesmo modelo** é ajustado em X/Z às dimensões encontradas; sem trocar suas peças, processos ou posição da entrada. O galpão de recebimento é ajustado ao bordo da implantação e seus três roletes mantêm a largura e a altura da grade. A altura do restante do modelo não é reduzida. Trata-se de um ajuste de implantação, não de uma segunda empresa ou remodelagem. Nenhuma jazida, estrada, construção ou área narrativa é removida. Não há novas estruturas fora do lote.

Nada muda no formato do save, nos índices ou nos contratos. O traçado da estrada original é preservado. O encaixe da versão anterior é calculado apenas para recuperar o direito de circulação de uma moto já salva em seu antigo pátio, sem criar cenário ou mover o veículo.

## Comércio

Usa exatamente o catálogo e a rotina comercial existentes. Sem pedido aceito, os produtos do setor são vendidos normalmente. Com pedido ativo, o produto correto conta pra encomenda e a conclusão paga a recompensa e a reputação; os demais itens aceitos continuam sendo vendidos normalmente. Fora do catálogo (ex.: minério de ferro), o item permanece na esteira. Não se introduziu novo sistema comercial.

## Padrão para as próximas empresas

Na substituição, conservar a identidade, o estado persistente e as células, altura e orientação das entradas reais. Vincular a geometria da entrada diretamente ao mesmo módulo da empresa. Contrato bonifica as entregas correspondentes, mas não filtra vendas normais. Cabe à representação visual coincidir com o comércio já existente, sem duplicatas nem ligações decorativas para compensar desalinhamento. Conservar as posições locais de elementos e portas para eventual realocação coordenada.

## Refinamento geométrico (0.3.53)

Somente `timber-inc-001.js`; identidade, células, entradas, economia, LOD e saves ficam como estavam.

- Caibros do telhado deixam de atravessar a telha (sobravam ~1,2 cm acima dela).
- Parede frontal do galpão leste termina dentro da viga de amarração; seus cantos furavam o telhado nos beirais.
- Paredes laterais do mesmo galpão descem até o piso (antes pairavam a 10 cm, com ripas aparecendo por baixo); 50 ripas totalmente embutidas na parede foram removidas.
- Luminárias penduradas ganham haste ou apoio (nenhuma flutuava no auditor); faixas de luz presas à viga.
- Z-fighting corrigido por geometria: capôs da serra recuados do escudo lateral, serragem e óleo acima das juntas do piso, cantos de cerca sem postes duplicados, placa do portão afastada do plano dos pilares. Sem `polygonOffset` e sem mudança global.
- Tampa inclinada dos fornos apoiada no corpo (descolava ~4 cm numa ponta); caixa que estava dentro da guarita removida.

## Validação

Testes automatizados incluem 24 mapas com proteção narrativa, posse do mesmo identificador, trajetórias de carga livres, vendas sem contrato pelas três linhas, contabilização/reputação e conclusão de encomenda pelas três linhas, rejeição de ferro, reabertura de save em andamento e de fábrica com 1.100 esteiras, e moto na região antiga. São testadas apenas uma instância da TIMBER e a presença das três entradas no mesmo grupo visual.

## Partidas novas: escolha conjunta de terreno e rua

A TIMBER não herda um ponto antigo que ainda não existe no save. O gerador termina terreno e rede pública primeiro; em seguida escolhe um ponto seguro na Florestal e uma rua pública seca até o portão. O lote não pode sobrepor outra estrutura, jazida, água ou área protegida. As três entradas devem ter quatro células contínuas e edificáveis à frente, incluindo a faixa lateral para curvas. O trecho da rua integra a malha existente; não é doca, ponte ou esteira artificial. O mapa registra esse encaixe junto ao traçado. Em mapas novos, a posição varia com a geração e não fica presa à antiga madeireira.

Quando uma tentativa não encontra um terreno válido, o gerador tenta outro mapa antes de mostrar a partida; nunca coloca a TIMBER em um terreno inválido. Não há migração de partidas anteriores. Para testar a nova distribuição, use **Nova partida** (ou **Reiniciar** dentro do Modo Teste). O Modo Teste permite construir, mas não executa vendas nem contratos. A validação de comércio foi feita na partida normal. Em 48 mapas novos, a TIMBER coube inteira (12 × 12), a rua chegou ao portão e as 576 células testadas nas linhas de acesso estavam livres.
