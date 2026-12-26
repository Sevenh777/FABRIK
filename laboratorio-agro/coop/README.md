# LAB Agro · Cooperativo experimental

A partir do Laboratório livre, abra **Cooperativo → Criar sala**. Compartilhe o link pelo botão **Convite** com alguém que já tenha acesso ao Site. A segunda vaga é reservada à primeira conta que aceitar; reabrir o mesmo link retoma a sala. A sala dura 24 horas.

As duas pessoas caminham no mesmo mapa e cuidam de um canteiro de trigo de 4 × 6. Trabalhe no quadrado iluminado para arar, semear e colher. A colheita vai para o estoque único. O servidor guarda cada mudança e resolve ações simultâneas pela revisão do campo. Os saves do modo livre e da Campanha não são lidos nem gravados pelo cooperativo. Veículos, economia, ajudantes e demarcação estão fora deste primeiro teste.

## Hospedagem

O empacotador existente gera os assets do laboratório. `build-worker.mjs <assets> <dist> <project-id>` junta os assets ao Worker, preservando as rotas e a origem do Site. Use a configuração Sites com D1 `DB`; migração em `drizzle/`. Os endpoints exigem identidade fornecida pelo Site e vínculo à sala. Não exponha o cabeçalho de identidade diretamente em um servidor público sem autenticação.

A versão anterior do Site pode ser republicada sem mexer nos saves locais; a migração só cria tabelas dedicadas às salas. Não remova o banco caso pretenda preservar salas entre revisões.
