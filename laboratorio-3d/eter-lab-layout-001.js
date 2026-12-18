// Medidas e textos da entrada do laboratório do Projeto Éter (1 unidade = 1 m).
// Sistema local: origem no centro da soleira da porta, +Z para fora da fachada, +X à direita.
// Constantes puras: usadas pelo modelo, pelas texturas e pelos testes.

export const INSCRIPTION=['PROJETO ÉTER','LABORATÓRIO DE PESQUISA','ACESSO RESTRITO'];

// Texto exato da placa de atenção. O número 07 é a futura pista do cofre do programador.
export const PLATE_LINES={
 title:'ATENÇÃO',
 protocol:'PROTOCOLO 07',
 body:['EM CASO DE INSTABILIDADE ENERGÉTICA, MANTENHA O ISOLAMENTO.','REGISTROS DE EMERGÊNCIA SOB RESPONSABILIDADE DO SETOR DE PROGRAMAÇÃO.'],
 footer:'PROJETO ÉTER'
};
export const PLATE={x:-2.45,y:1.68,w:.92,h:1.15,z:.045,tex:{w:640,h:800}};

// Porta blindada de duas folhas. Abertura com cantos superiores chanfrados.
export const DOOR={hw:1.35,hMain:2.2,h:2.75,chamfer:.55,band:.3,frameDepth:.3,leafZ:.1,leafT:.1};
export const doorOpening=()=>[[-DOOR.hw,0],[DOOR.hw,0],[DOOR.hw,DOOR.hMain],[DOOR.hw-DOOR.chamfer,DOOR.h],
 [-DOOR.hw+DOOR.chamfer,DOOR.h],[-DOOR.hw,DOOR.hMain]];
export const doorFrameOuter=()=>{
 const b=DOOR.band,hw=DOOR.hw+b,k=.4142*b; // chanfro paralelo ao da abertura
 return [[-hw,0],[hw,0],[hw,DOOR.hMain+k],[hw-(DOOR.h+b-DOOR.hMain-k),DOOR.h+b],
  [-hw+(DOOR.h+b-DOOR.hMain-k),DOOR.h+b],[-hw,DOOR.hMain+k]];
};

// Fachada: face frontal (plano z = 0), cornija inclinada acompanhando a encosta e contraforte à direita.
export const FACE={x0:-4.1,x1:2.8,H:5.6};
export const CORNICE={x0:-4.4,x1:4.1,thick:.38,top0:4.3,slope:.2176,proj:.5,back:-1.6};
export const corniceTop=x=>CORNICE.top0+CORNICE.slope*(x-CORNICE.x0);
export const faceTop=x=>corniceTop(x)-CORNICE.thick;
export const PILLAR=[[3,0],[4.8,0],[3.95,5.75],[2.8,5.75]];
export const WING_LEFT={from:[-4.1,0],to:[-5.7,-3],thick:.8,h0:3.95,h1:1.3};
export const BODY={z0:-3.2};

// Posição (centro, em metros) dos elementos fixados na parede.
export const LOGO={x:-1.75,y:3.7,r:.38};
export const TEXT_LINES=[
 {text:INSCRIPTION[0],x:-1.1,y:4.2,cap:.34,w:2.55},
 {text:INSCRIPTION[1],x:-1.1,y:3.86,cap:.23,w:2.55},
 {text:INSCRIPTION[2],x:-1.1,y:3.55,cap:.23,w:1.6}
];
export const TERMINAL={x:-3.45,z:.38};
export const JUNCTION_BOX={x:-2.05,y:3.05};

// Região que bloqueia veículos e câmera (corpo da fachada com folga) e região de limpeza da vegetação ambiente.
export const SOLID_RECT={x0:-4.7,x1:5,z0:-3.4,z1:.55};
export const CLEAR_SMALL={x0:-4.8,x1:5.2,z0:-1.2,z1:5};
export const CLEAR_TREE={x0:-9,x1:9,z0:-5.5,z1:9};

// Textura da face: cobre x em [FACE.x0, FACE.x1] e y em [0, FACE.H].
export const FACE_TEX={w:1024,h:832};
export const FACE_PPM=FACE_TEX.w/(FACE.x1-FACE.x0);
