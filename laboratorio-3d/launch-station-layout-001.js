// Estação de Lançamento Abandonada — constantes de layout (1 unidade = 1 m).
// Sistema local da estrutura: origem no centro da plataforma de lançamento, y=0 no topo do concreto,
// +Z para o lado voltado ao mapa (rampa de acesso), +X à direita de quem olha a rampa.
// Nada aqui lê o mundo, o grid ou o salvamento: o módulo é só cenário e pode ser reposicionado inteiro.

// Identificador permanente: o futuro megaprojeto de restauração localiza a estação por ele.
export const STATION_ID='megaproject.launch-station';
export const STATION_NAME='Estação de Lançamento';

// Grupos estruturais independentes. Cada um vira um Group próprio (userData.stationPart) para que
// uma versão restaurada possa substituir só a parte danificada, sem refazer a estação.
export const STATION_PARTS=[
 'pad',             // laje, mesa de lançamento com abertura de exaustão, canal, plataforma circular, rampa, cerca
 'tower_foundation',// bloco de fundação inclinado, pilares expostos, ferragem
 'tower_frame',     // treliça: pernas, horizontais, diagonais, travamentos
 'tower_platforms', // plataformas, guarda-corpos, escadas
 'access_arms',     // braços de acesso ao foguete
 'piping',          // tubulação, cabos suspensos
 'antenna',         // mastro, antenas, para-raios
 'auxiliary',       // bunker, tanque, postes, estruturas auxiliares
 'debris',          // fragmentos metálicos e entulho de concreto
 'markings',        // sinalização de segurança desgastada
 'vegetation'       // trepadeiras, musgo, arbustos, árvores, capim
];

export const PAD={half:17,tile:.5,massBottom:-6,rampHalf:3,rampZ0:17,rampZ1:18.4,ringWidth:1};
// Mesa de lançamento elevada (o terreno ao redor cobriria qualquer cavidade): bloco com abertura central
// de exaustão (PIT) e túnel para o canal. Piso da abertura = topo da laje.
export const MOUNT={half:6.6,top:3.4,tunnel:2.1};
export const STAIRS={count:17,depth:.3,halfWidth:1.5};
export const PIT={half:3.5,floor:0};
export const CHANNEL={x0:6.6,x1:17,half:1.8,wall:1.5};
// Bloco de fundação da torre: assentou do lado -X e arrastou a torre para lá.
export const PLINTH={x:-11.5,z:.8,half:4.6,halfZ:5.0,top:1.1,bottom:-1.5,tilt:.09};
// Torre: 9 painéis de 5,5 m (49,5 m). Acima de BEND_Y a treliça dobrou além da inclinação da base.
export const TOWER={x:-11.5,z:0,panels:9,panel:5.5,hw0:2.9,hw1:2.2,bendPanel:6,bend:.06,twist:.018,lean:.09,leanX:-.02};
export const TOWER_HEIGHT=TOWER.panels*TOWER.panel;

// Reserva no grid: quadrado de lado 2*STATION_RESERVE+1 células centrado na origem. O jogador não constrói aqui
// (mesmo padrão da área reservada da TIMBER); nada é gravado no save.
export const STATION_RESERVE=18;
export const STATION_FOOTPRINT={x0:-18,x1:18,z0:-18,z1:18};
// Volumes sólidos (m, local) para câmera e veículos: a laje em si é transitável, a torre, a mesa e as construções não.
export const SOLID_RECTS=[
 {x0:-7.4,x1:7.4,z0:-7.4,z1:7.4},        // mesa de lançamento
 {x0:-17.2,x1:-6.2,z0:-5.2,z1:6.8},      // fundação e base da torre
 {x0:6.2,x1:17.2,z0:-3.0,z1:3.0},        // canal de exaustão
 {x0:6.2,x1:15.2,z0:7.2,z1:13.8},        // casa de controle
 {x0:-13.4,x1:-5.6,z0:8.7,z1:12.3},      // tanque
 {x0:-2.2,x1:2.2,z0:-12.6,z1:-7.2}       // degraus da mesa
];
// Limpeza da vegetação ambiente (a vegetação própria da estação a substitui).
export const CLEAR_SMALL={x0:-19.5,x1:19.5,z0:-19.5,z1:19.5};
export const CLEAR_TREE={x0:-21,x1:21,z0:-21,z1:21};
// Distâncias (m) de culling e de troca de nível de detalhe; a torre é alta e deve ser vista de longe.
export const FAR_LIMIT=320;
export const NEAR=[34,52,70];
