# TIMBER · LAB 0.3.51 · integração direta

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

## Validação

Testes automatizados incluem 24 mapas com proteção narrativa, posse do mesmo identificador, trajetórias de carga livres, vendas sem contrato pelas três linhas, contabilização/reputação e conclusão de encomenda pelas três linhas, rejeição de ferro, reabertura de save em andamento e de fábrica com 1.100 esteiras, e moto na região antiga. São testadas apenas uma instância da TIMBER e a presença das três entradas no mesmo grupo visual.
