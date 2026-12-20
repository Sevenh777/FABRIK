// Escolha do local da Estação de Lançamento Abandonada.
// Só lê o relevo e a geometria do mapa; nada aqui toca o grid, os depósitos ou o salvamento.
// Sistema local: ver launch-station-layout-001.js (origem no centro da laje, +Z voltado ao mapa).
import {createTerrainSampler,localToWorld,chooseEterLabSite} from './eter-lab-site-001.js?v=001';
import {chooseEtherOfficeSite} from './ether-office-site-001.js';
import {STATION_FOOTPRINT as FP,WALK} from './launch-station-layout-001.js?v=001';

export {localToWorld,createTerrainSampler};

const MIN_OUTSIDE=1;                 // células entre a borda do grid jogável e a pegada
const EDGE_MARGIN=24,EDGE_STEP=4;
const DISTANCES=[28,31,34,37,40,44,48,52,56,60,66];
const KEEP_APART=38;                 // folga (m) em relação aos outros cenários distantes
const SAMPLES=[-22,-18,-14,-10,-6,-2,2,6,10,14,18,22];
const EDGES=[{name:'N',yaw:0},{name:'E',yaw:-Math.PI/2},{name:'S',yaw:Math.PI},{name:'W',yaw:Math.PI/2}];
const EYE_CORRIDOR_MAX=.6;           // terreno do corredor precisa ser baixo para a altura fixa dos olhos

// Cenários distantes com os quais a estação não pode se sobrepor.
function neighbours(core,math){
 const out=[];
 try{const a=chooseEterLabSite(core,math);if(a)out.push({x:a.x,z:a.z,r:14});}catch{}
 try{const b=chooseEtherOfficeSite(core,math);if(b)out.push({x:b.x,z:b.z,r:12});}catch{}
 return out;
}

function candidate(sample,math,W,H,edge,along,d,apart){
 const site={x:0,z:0,yaw:edge.yaw};
 switch(edge.name){
  case 'N':site.x=along;site.z=-.5-d;break;
  case 'S':site.x=along;site.z=H-.5+d;break;
  case 'W':site.x=-.5-d;site.z=along;break;
  default:site.x=W-.5+d;site.z=along;
 }
 for(const lx of [FP.x0,0,FP.x1])for(const lz of [FP.z0,0,FP.z1]){
  const p=localToWorld(site,lx,lz);
  if(math.outside(p.x,p.z,W,H)<MIN_OUTSIDE)return null;
 }
 for(const a of apart)if(Math.hypot(site.x-a.x,site.z-a.z)<a.r+KEEP_APART)return null;
 // Relevo sob a laje e o aterro. Fora do grid o terreno sobe em morros: a laje é "escavada" na encosta
 // (terreno acima dela cobre só a parte traseira) e aterrada na frente. A altura da laje é escolhida
 // perto do relevo da zona da torre e do fosso, que precisam ficar totalmente descobertos.
 const hs=[],core=[];
 for(const lx of SAMPLES)for(const lz of SAMPLES){
  const p=localToWorld(site,lx,lz),h=sample(p.x,p.z);hs.push([lx,lz,h]);
  if(Math.abs(lx)<=14&&lz>=-12&&lz<=14)core.push(h);
 }
 const cs=core.slice().sort((a,b)=>a-b),y=cs[Math.min(cs.length-1,Math.floor(cs.length*.96))];
 const all=hs.map(h=>h[2]).sort((a,b)=>a-b);
 if(all[all.length-1]-all[0]>24)return null;
 let cost=0;
 for(const [lx,lz,g] of hs){
  const inner=Math.abs(lx)<=18&&lz>=-16&&lz<=18;
  if(g>y)cost+=(g-y)*(inner?9:2);         // terreno acima da laje enterra estrutura
  else cost+=Math.min(y-g,4)*.8+Math.max(0,y-g-4)*3; // aterro raso é barato; talude alto, não
 }
 // Perto da borda do mapa e baixa no relevo: a estação precisa ser vista do grid, não escondida nas montanhas.
 cost+=(d-28)*1.2+Math.max(0,y)*2.5;
 // Corredor a pé do pé da rampa até o grid.
 let bad=0;
 for(let v=WALK.z0;v<=d;v+=3)for(const u of [-WALK.x,0,WALK.x]){const p=localToWorld(site,u,v);if(sample(p.x,p.z)>=EYE_CORRIDOR_MAX)bad++;}
 cost+=bad*3;
 return {site,cost,y,gap:d,walk:bad===0};
}

// Todos os candidatos viáveis, do melhor ao pior (determinístico).
export function rankLaunchStationSites(core,math){
 if(!core||!math?.elevation||!math?.outside)return [];
 const W=core.W,H=core.H,sample=createTerrainSampler(W,H,math.elevation),apart=neighbours(core,math),out=[];
 for(const edge of EDGES){
  const length=edge.name==='N'||edge.name==='S'?W:H;
  for(let along=EDGE_MARGIN;along<=length-EDGE_MARGIN;along+=EDGE_STEP)for(const d of DISTANCES){
   const r=candidate(sample,math,W,H,edge,along,d,apart);
   if(r)out.push({x:r.site.x,z:r.site.z,yaw:r.site.yaw,y:r.y,gap:r.gap,walk:r.walk,cost:r.cost,edge:edge.name});
  }
 }
 return out.sort((a,b)=>a.cost-b.cost);
}

// Devolve null se nada servir (a estação é então omitida, sem afetar o jogo).
export function chooseLaunchStationSite(core,math){
 const best=rankLaunchStationSites(core,math)[0];
 return best?{x:best.x,z:best.z,yaw:best.yaw,y:best.y,gap:best.gap,walk:best.walk,cost:best.cost}:null;
}
