# FABRIK 3D — Direção artística

Documento vivo de referência para criação e revisão dos modelos 3D. Padrão das máquinas a carvão aprovado por Seti em 16/12/2026.

## 01 — Máquinas a carvão (aprovado)

**Identidade:** indústria pesada, robusta, suja e mecanicamente expressiva. Low poly com detalhes funcionais e leitura clara em câmera distante.

- Materiais: aço bruto, amarelo industrial desgastado, ferrugem, óleo, fuligem e sujeira localizada.
- Construção: estruturas reforçadas, tubulações, pistões, bielas, volantes e engrenagens expostos quando coerentes com a função.
- Movimento: vibração, rotação e movimentos alternados mecanicamente coerentes; evitar animações decorativas sem função.
- Atmosfera: fumaça escura abundante durante combustão, calor, incandescência e partículas adequadas à operação (pedra e terra na mineração, por exemplo).
- Estados: efeitos e movimentos sincronizados com a simulação; máquina parada deve parecer parada. Fumaça residual pode dissipar naturalmente.
- Noite: brilho localizado e discreto onde houver fonte de calor.
- Desempenho: LOD, culling e partículas compartilhadas; preservar fluidez mobile, dimensões, portas logísticas e regras de produção.

### Referências canônicas

- [Mineradora a carvão — LAB 0.2.90](../coal-miner-001.js)
- [Gerador a carvão — LAB 0.2.91](../coal-generator-001.js)
- [Sistema de efeitos](../coal-miner-fx-001.js)

## 02 — Máquinas elétricas (direção proposta, a validar)

Contraste com a geração a carvão: acabamento mais limpo, mecanismos protegidos, movimento suave e preciso, ausência de fumaça de combustão. A evolução tecnológica deve ser percebida visualmente, sem depender de texto. Modelos e paleta específicos ainda não aprovados.

## Critérios de revisão

Antes de aprovar uma máquina, verificar silhueta, coerência com sua função, estados ativo/inativo, leitura diurna/noturna, conexões logísticas, LOD e desempenho em celular. Usar as referências canônicas para manter unidade visual sem tornar todas as máquinas idênticas.

## Histórico

- 16/12/2026 — estabelecido o padrão das máquinas a carvão a partir da mineradora e do gerador aprovados.
