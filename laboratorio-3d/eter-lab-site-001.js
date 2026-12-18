// Escolha do local da entrada do laboratório do Projeto Éter.
// Só lê o relevo e a geometria do mapa; nada aqui toca o grid, os depósitos ou o salvamento.
// Sistema local da estrutura: origem no centro da soleira da porta, +Z para o lado
// externo da fachada (voltado ao mapa), +X à direita de quem olha a fachada.

// Retângulo local (metros) ocupado pela estrutura e por seu entorno imediato.
export const LAB_FOOTPRINT={x0:-8.5,x1:8,z0:-4.5,z1:5.4};
// Distância mínima, em células, entre a borda do grid jogável e qualquer ponto da pegada.
const MIN_OUTSIDE=1;
// Alvos do relevo: elevação da encosta atrás da fachada e planicidade da frente.
const RISE_TARGET=4.6,BACK_Z=-3,FRONT_Z=[1.2,3,4.6],FRONT_X=[-3.5,0,3.5],SIDE_X=[-6,-3,3,6];
const FRONT_DISTANCES=[6,7,8,9,10,11,12,13,14,15,16,17,18];
const EDGE_MARGIN=14,EDGE_STEP=2;
const EDGES=[ // face voltada ao mapa: yaw faz o +Z local apontar para dentro
 {name:'N',yaw:0},{name:'E',yaw:-Math.PI/2},{name:'S',yaw:Math.PI},{name:'W',yaw:Math.PI/2}
];

// Altura exata da malha de terreno do ambiente (a mesma triangulação por setor de 32 células,
// 8 segmentos fora do grid e 32 dentro), em vez da função contínua de elevação.
export function createTerrainSampler(W,H,elevation){
 const cache=new Map();
 const vertex=(x,z)=>{
  const key=(Math.round(x*4)+4096)*16384+Math.round(z*4)+4096;
  let y=cache.get(key);
  if(y===undefined){y=elevation(x,z,W,H);cache.set(key,y);}
  return y;
 };
 return (x,z)=>{
  const X=32*Math.floor((x+.5)/32),Z=32*Math.floor((z+.5)/32);
  const nx=X<0||X>=W?8:32,nz=Z<0||Z>=H?8:32,sx=32/nx,sz=32/nz;
  const u=(x+.5-X)/sx,v=(z+.5-Z)/sz;
  const a=Math.min(nx-1,Math.floor(u)),b=Math.min(nz-1,Math.floor(v)),f=u-a,t=v-b;
  const x0=X+a*sx-.5,x1=x0+sx,z0=Z+b*sz-.5,z1=z0+sz;
  const h00=vertex(x0,z0),h10=vertex(x1,z0),h01=vertex(x0,z1),h11=vertex(x1,z1);
  return f+t<=1?h00*(1-f-t)+h10*f+h01*t:h11*(f+t-1)+h01*(1-f)+h10*(1-t);
 };
}

// Transforma coordenadas locais em coordenadas do mundo para um local escolhido.
export function localToWorld(site,lx,lz){
 const c=Math.cos(site.yaw),s=Math.sin(site.yaw);
 return {x:site.x+lx*c+lz*s,z:site.z-lx*s+lz*c};
}

function candidateCost(sample,outside,W,H,edge,along,d){
 const site={x:0,z:0,yaw:edge.yaw};
 // Ponto central da frente da fachada, a d células de distância da borda do grid.
 switch(edge.name){
  case 'N':site.x=along;site.z=-.5-d;break;
  case 'S':site.x=along;site.z=H-.5+d;break;
  case 'W':site.x=-.5-d;site.z=along;break;
  default:site.x=W-.5+d;site.z=along;
 }
 // Toda a pegada precisa ficar fora do grid jogável (nunca disputa células com o jogador).
 const {x0,x1,z0,z1}=LAB_FOOTPRINT;
 for(const lx of [x0,0,x1])for(const lz of [z0,0,z1]){
  const p=localToWorld(site,lx,lz);
  if(outside(p.x,p.z,W,H)<MIN_OUTSIDE)return null;
 }
 const h=(lx,lz)=>{const p=localToWorld(site,lx,lz);return sample(p.x,p.z);};
 const g0=h(0,.6);
 let cost=0;
 // Frente quase plana, para a soleira e as lajes não ficarem enterradas nem suspensas.
 for(const lz of FRONT_Z)for(const lx of FRONT_X)cost+=Math.abs(h(lx,lz)-g0)*2.2;
 // Encosta subindo logo atrás da fachada, até perto do alto da cornija.
 for(const lx of SIDE_X.concat([-1.5,0,1.5])){
  const rise=h(lx,BACK_Z)-g0;
  cost+=Math.abs(rise-RISE_TARGET)*(Math.abs(lx)<2?1.2:.7);
 }
 // O morro precisa continuar subindo atrás (nunca um degrau isolado).
 for(const lx of [-2,0,2])cost+=Math.max(0,h(lx,-6)-h(lx,BACK_Z)<.4?3:0);
 return {site,cost,y:g0};
}

// Determinístico para um mesmo mapa: percorre as quatro bordas e devolve a melhor combinação.
// Devolve null se nada servir; a estrutura é então omitida, sem afetar o jogo.
export function chooseEterLabSite(core,math){
 if(!core||!math?.elevation||!math?.outside)return null;
 const W=core.W,H=core.H,sample=createTerrainSampler(W,H,math.elevation);
 let best=null;
 for(const edge of EDGES){
  const length=edge.name==='N'||edge.name==='S'?W:H;
  for(let along=EDGE_MARGIN;along<=length-EDGE_MARGIN;along+=EDGE_STEP)for(const d of FRONT_DISTANCES){
   const r=candidateCost(sample,math.outside,W,H,edge,along,d);
   if(!r)continue;
   // Empate: borda anterior na ordem N, E, S, W e menor posição ao longo dela.
   if(!best||r.cost<best.cost-1e-9)best=r;
  }
 }
 return best?{x:best.site.x,z:best.site.z,yaw:best.site.yaw,y:best.y,cost:best.cost}:null;
}
