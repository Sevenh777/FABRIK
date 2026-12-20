// Escolha do local da Estação de Lançamento Abandonada, DENTRO da área jogável.
// Lê só o relevo, a água, as jazidas e (para saves antigos) as construções existentes; nunca altera o grid.
// A reserva de células (stationReservation) impede construir sobre a estação, como a área da TIMBER.
// Sistema local: ver launch-station-layout-001.js (origem no centro da laje, +Z voltado ao centro do mapa).
import {createTerrainSampler,localToWorld} from './eter-lab-site-001.js?v=001';
import {STATION_RESERVE} from './launch-station-layout-001.js?v=001';
import {forestSite} from './forest-relic-001.js?v=002';
import {chooseEtherOfficeSite} from './ether-office-site-001.js';
import {legacyEterSignSite} from './eter-sign-001.js?v=003';

export {localToWorld,createTerrainSampler};

const MARGIN=STATION_RESERVE+3;      // folga até a borda do mapa
const STEP=1;
const SAMPLES=[-20,-12,-4,4,12,20];

// Outros cenários decorativos já posicionados no mapa (só as posições).
function neighbours(core,math){
 const out=[];
 for(const [fn,r] of [[()=>forestSite(core),8],[()=>chooseEtherOfficeSite(core,math),9],[()=>legacyEterSignSite(core),4]]){
  try{const p=fn();if(p)out.push({x:p.x,z:p.z,r});}catch{}
 }
 return out;
}

// Yaw cardinal que aponta o +Z local (rampa) para o centro da região inicial.
function facing(x,z,cx,cz){
 const dx=cx-x,dz=cz-z;
 if(Math.abs(dz)>=Math.abs(dx))return dz>=0?0:Math.PI;
 return dx>=0?Math.PI/2:-Math.PI/2;
}
const startCenter=core=>{
 const r=core.regions?.find(q=>q.id===4)??null,s=core.regionSize||core.W;
 return r?{x:r.x+(s-1)/2,z:r.z+(s-1)/2,r}:{x:(core.W-1)/2,z:(core.H-1)/2,r:null};
};

function candidate(core,math,sample,x,z,apart,center,forceYaw){
 const site={x,z,yaw:forceYaw!==undefined?forceYaw:facing(x,z,center.x,center.z)};
 const R=STATION_RESERVE;
 // Toda a pegada reservada: dentro do mapa, em terra firme, sem jazida e sem construção.
 for(let dz=-R;dz<=R;dz++)for(let dx=-R;dx<=R;dx++){
  const i=core.idx(x+dx,z+dz);
  if(i<0||core.waterAt?.(i)||core.land[i]!=null||core.grid[i])return null;
 }
  for(const a of apart)if(Math.max(Math.abs(x-a.x),Math.abs(z-a.z))<R+a.r+1)return null;
 const hs=[];
 for(const lx of SAMPLES)for(const lz of SAMPLES){const p=localToWorld(site,lx,lz);hs.push(sample(p.x,p.z));}
 const sorted=hs.slice().sort((a,b)=>a-b),y=sorted[sorted.length-1];
 const relief=sorted[sorted.length-1]-sorted[0];
 let cost=relief*4;
 for(const g of hs)cost+=g>y?(g-y)*6:(y-g)*1.2;
 // Perto da região inicial, mas sem ocupar o espaço de construção inicial.
 const inStart=center.r&&x>=center.r.x&&x<center.r.x+(core.regionSize||core.W)&&z>=center.r.z&&z<center.r.z+(core.regionSize||core.W);
 cost+=Math.hypot(x-center.x,z-center.z)*.35+(inStart?60:0);
 return {x,z,yaw:site.yaw,y,cost,relief};
}

// Local fixo preferido (só depende do tamanho do mapa): região Sul, logo abaixo da região inicial, voltada para ela.
// A geração do mapa reserva essas células antes de sortear jazidas, nave e rios, então o local está sempre livre
// em jogos novos. Saves antigos que já ocupem o local usam a busca abaixo.
export function preferredLaunchStationSite(W,H,regionSize=64){
 if(W!==192||H!==192||regionSize!==64)return null;
 return {x:96,z:158,yaw:Math.PI};
}

// Todos os candidatos viáveis, do melhor ao pior (determinístico).
export function rankLaunchStationSites(core,math){
 if(!core||!math?.elevation||!core.idx||!core.land||!core.grid)return [];
 const W=core.W,H=core.H,sample=createTerrainSampler(W,H,math.elevation),apart=neighbours(core,math),center=startCenter(core),out=[];
 for(let z=MARGIN;z<=H-1-MARGIN;z+=STEP)for(let x=MARGIN;x<=W-1-MARGIN;x+=STEP){
  const r=candidate(core,math,sample,x,z,apart,center);
  if(r)out.push(r);
 }
 return out.sort((a,b)=>a.cost-b.cost||a.z-b.z||a.x-b.x);
}

// Preferido, se estiver livre; senão o melhor candidato livre. Null: a estação é omitida, sem afetar o jogo.
export function chooseLaunchStationSite(core,math){
 if(!core||!math?.elevation||!core.idx||!core.land||!core.grid)return null;
 const sample=createTerrainSampler(core.W,core.H,math.elevation),pref=preferredLaunchStationSite(core.W,core.H,core.regionSize);
 if(pref){
  const r=candidate(core,math,sample,pref.x,pref.z,[],startCenter(core),pref.yaw);
  if(r)return {x:r.x,z:r.z,yaw:r.yaw,y:r.y,cost:r.cost};
 }
 const best=rankLaunchStationSites(core,math)[0];
 return best?{x:best.x,z:best.z,yaw:best.yaw,y:best.y,cost:best.cost}:null;
}

// Células do grid cobertas pela estação (quadrado de lado 2R+1, eixos alinhados porque o yaw é cardinal).
export function stationReservation(site,idx){
 const set=new Set();
 if(!site)return set;
 const R=STATION_RESERVE,x0=Math.round(site.x),z0=Math.round(site.z);
 for(let dz=-R;dz<=R;dz++)for(let dx=-R;dx<=R;dx++){const i=idx(x0+dx,z0+dz);if(i>=0)set.add(i);}
 return set;
}
