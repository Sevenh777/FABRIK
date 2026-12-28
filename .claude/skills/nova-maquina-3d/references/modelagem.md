# Modelagem

## Onde fica o modelo

| Caso | Arquivo |
|---|---|
| Peças móveis nomeadas, com pivô, e malha simplificada para longe | `grid-hardware-001.js` (padrão recomendado para máquinas novas) |
| Família das máquinas de processo já existentes | `industrial-pack-023.js` |
| Modelo grande | Arquivo próprio, integrado como `maintenance-models-001.js` |

`grid-hardware-001.js` nasceu para a rede elétrica. Antes de pôr nele uma máquina com portas de
esteira, veja como `construcao-01.html` desenha as portas; as do `industrial-pack-023.js` são
geradas por `solidPorts`.

## Peças móveis

Em `grid-hardware-001.js`, a função do modelo recebe `(body, fine, signal, move)`:

    move('tampa',[0,.9,-.3],a=>{        // nome único e posição do pivô no corpo
     box(a,steel,0,.02,.3,.6,.04,.6);   // coordenadas relativas ao pivô
    });

- O pivô é o ponto físico do movimento: a dobradiça da tampa, o eixo do rotor, o topo do curso da
  prensa. Pivô no centro da máquina faz a peça orbitar quando for animada.
- Peça presa a outra, como garra em braço, usa o quinto argumento, `parent`, com o nome da peça
  principal, já criada: `move(nome,pivô,desenho,rotação,parent)`.
- Quem for animado precisa entrar em `a.arms`; senão `batchStaticMachines` o junta às malhas
  estáticas. Isso só se faz quando a animação estiver autorizada.

Em `industrial-pack-023.js`, a peça é um grupo `G(p,x,y,z,'fx:tipo:valor')` ou um `rotor(...)`, e o
prefixo `fx:` **já ativa a animação** existente. Use-o só com animação autorizada.

## Limites

- Uma célula vai de -0,5 a 0,5. O modelo não passa de 0,56 além do centro da célula: em 1 × 1, de
  -0,56 a 0,56; em 2 × 2, de -0,56 a 1,56 a partir da célula de origem.
- A frente é o eixo local +Z, girado conforme a direção. Teste as quatro.
- Reutilize os materiais e as cores do arquivo. Material novo custa uma chamada de desenho a mais
  em cada setor, o que pesa no celular.
- Toda máquina precisa de versão simplificada para longe (`silhouette`).
- Estilo industrial low-poly, sem ferrugem nem peças danificadas.
