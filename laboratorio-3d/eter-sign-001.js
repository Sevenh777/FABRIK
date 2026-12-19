// Posicionamento do painel do Projeto Éter. Cenário inerte: não ocupa o grid,
// não tem interação, não grava nada no salvamento.
import {createEterSignModel,SIGN_POST_X,SIGN_SCALE} from './eter-sign-model-001.js?v=002';

// Ponto preferido em relação ao centro da região inicial: visível na câmera de abertura.
const PREFERRED={x:-6.5,z:-6.5};
const RADIUS=3;                    // área livre exigida, em células
const HALF_W=(SIGN_POST_X+.3)*SIGN_SCALE,HALF_D=.32*SIGN_SCALE; // volume sólido para câmera e veículos

const disc=[];
for(let j=-3;j<=3;j++)for(let i=-3;i<=3;i++)if(i*i+j*j<=RADIUS*RADIUS)disc.push([i,j]);

function isFree(c,x,z){
 return disc.every(([i,j])=>{
  const k=c.idx(x+i,z+j);
  return k>=0&&!c.grid[k]&&c.land[k]==null&&!c.waterAt(k);
 });
}

// Determinístico para um mesmo mapa e ocupação: o primeiro local livre mais
// próximo do ponto preferido. Sem local seguro, devolve null e o painel é omitido.
export function legacyEterSignSite(c){
 const start=c.regions.find(r=>r.id===4);
 if(!start||c.regionSize!==64)return null;
 const mid=(c.regionSize-1)/2,cx=start.x+mid,cz=start.z+mid;
 const px=cx+PREFERRED.x,pz=cz+PREFERRED.z;
 const candidates=[];
 for(let z=start.z+4;z<start.z+c.regionSize-4;z++)for(let x=start.x+4;x<start.x+c.regionSize-4;x++)
  candidates.push({x,z,cost:(x-px)**2+(z-pz)**2});
 candidates.sort((a,b)=>a.cost-b.cost||a.z-b.z||a.x-b.x);
 const found=candidates.find(p=>isFree(c,p.x,p.z));
 // A frente olha para o centro da região, por onde o jogador chega.
 return found?{x:found.x,z:found.z,yaw:Math.atan2(cx-found.x,cz-found.z)}:null;
}

// O traçado existente não é refeito para mover o painel. A colocação é
// derivada da estrada já pronta, antes de montar a vegetação e as colisões.
const DIRECTIONS=[[1,0],[-1,0],[0,1],[0,-1]];
const MAX_START_DISTANCE=22;
export function roadsideEterSignSite(c){
 const road=c.publicRoads,start=c.regions.find(r=>r.id===4);
 if(!road?.spine.length||!start)return null;
 const cx=start.x+(c.regionSize-1)/2,cz=start.z+(c.regionSize-1)/2;
 const spine=new Set(road.spine);
 const inStart=(x,z)=>x>=start.x&&z>=start.z&&x<start.x+c.regionSize&&z<start.z+c.regionSize;
 const free=(x,z)=>{
  if(!inStart(x,z))return false;
  const i=c.idx(x,z);
  return !c.grid[i]&&!c.agricultureReserved?.(i)&&c.land[i]==null&&!c.waterAt(i)&&!road.buildings[i];
 };
 let best=null,bestScore=Infinity;
 for(const i of road.spine){
  const q=c.coords(i);
  if(!inStart(q.x,q.z)||!free(q.x,q.z)||Math.hypot(q.x-cx,q.z-cz)>MAX_START_DISTANCE+3)continue;
  for(const [u,v] of DIRECTIONS){
   // ±1 no eixo da via: painel paralelo a um trecho reto, não a uma esquina.
   if(!spine.has(c.idx(q.x+v,q.z-u))||!spine.has(c.idx(q.x-v,q.z+u)))continue;
   const x=q.x+3*u,z=q.z+3*v,score=(x-cx)**2+(z-cz)**2;
   if(score>MAX_START_DISTANCE**2||score>bestScore||
      (score===bestScore&&(z>best.z||z===best.z&&x>=best.x)))continue;
   let clear=true;
   for(let t=-3;t<=3&&clear;t++)for(let n=-1;n<=1;n++){
    const a=x+t*v+n*u,b=z-t*u+n*v,k=c.idx(a,b);
    if(!free(a,b)||road.mask[k]||
       (road.protectedAreas??[]).some(p=>Math.abs(a-p.x)<=p.r&&Math.abs(b-p.z)<=p.r)||
       c.fleet?.vehicles?.some(w=>Math.abs(a-w.x)<1&&Math.abs(b-w.z)<1)){clear=false;break;}
   }
   // A faixa de leitura e as duas faixas da via permanecem desobstruídas.
   for(let t=-2;t<=2&&clear;t++)for(let n=1;n<=3;n++){
    if(!free(q.x+t*v+n*u-u,q.z-t*u+n*v-v)){clear=false;break;}
   }
   if(clear){best={x,z,yaw:Math.atan2(-u,-v),road:true};bestScore=score;}
  }
 }
 return best;
}

export function eterSignSite(c){
 const roadside=roadsideEterSignSite(c);
 if(roadside)return roadside;
 const legacy=legacyEterSignSite(c),road=c.publicRoads;
 if(!legacy||!road)return legacy;
 // Em mapas antigos ou muito construídos, não improvisar em cima da via.
 return disc.every(([dx,dz])=>{
  const x=legacy.x+dx,z=legacy.z+dz,i=c.idx(x,z);
  return !road.mask[i]&&!road.buildings[i]&&
   !(road.protectedAreas??[]).some(p=>p.kind!=='legacy-eter-sign'&&Math.abs(x-p.x)<=p.r&&Math.abs(z-p.z)<=p.r)&&
   !c.fleet?.vehicles?.some(w=>Math.abs(x-w.x)<1&&Math.abs(z-w.z)<1);
 })?legacy:null;
}

function occupied(c,site){
 if(!site.road)return disc.some(([i,j])=>c.grid[c.idx(site.x+i,site.z+j)]);
 const u=Math.round(-Math.sin(site.yaw)),v=Math.round(-Math.cos(site.yaw));
 for(let t=-3;t<=3;t++)for(let n=-1;n<=1;n++)
  if(c.grid[c.idx(site.x+t*v+n*u,site.z-t*u+n*v)])return true;
 return false;
}

export function createEterSign(parent){
 let model=null,core=null,site=null,active=false,cos=1,sin=0;
 function local(x,z){
  const dx=x-site.x,dz=z-site.z;
  return {u:cos*dx-sin*dz,v:sin*dx+cos*dz};
 }
 function sync(c){
  if(core!==c){
   core=c;site=eterSignSite(c);
   if(site){cos=Math.cos(site.yaw);sin=Math.sin(site.yaw);}
  }
  // Construções do jogador têm prioridade: o painel apenas some enquanto a área estiver ocupada.
  active=!!site&&!occupied(c,site);
  if(active&&!model&&typeof document!=='undefined'){model=createEterSignModel();parent.add(model.group);}
  if(model){
   model.group.visible=active;
   if(active){model.group.position.set(site.x,0,site.z);model.group.rotation.y=site.yaw;}
  }
 }
 function update(camera,detail){
  if(!active||!model)return;
  const d=camera.position.distanceToSquared(model.group.position);
  model.group.visible=d<112*112;
  if(!model.group.visible)return;
  // Perfis gráficos baixos trocam para a versão simples mais cedo; a folga evita alternância.
  const limit=(detail<.5?11:detail<1?17:24)+(model.isFine()?2:0);
  model.setDetail(d<limit*limit);
 }
 // Retângulo do painel, com a folga do raio da câmera.
 function blocks(x,z){
  if(!active)return false;
  const {u,v}=local(x,z);
  return Math.abs(u)<HALF_W&&Math.abs(v)<HALF_D;
 }
 // Vegetação ambiente: limpa o entorno e um corredor de leitura à frente.
 function clears(x,z,tree){
  if(!active)return false;
  const {u,v}=local(x,z);
  if(tree)return Math.abs(u)<4&&v>-2&&v<3||Math.abs(u)<3.4&&v>=3&&v<9;
  return Math.abs(u)<3&&Math.abs(v)<1.1||Math.abs(u)<2.2&&v>0&&v<4;
 }
 return {sync,update,blocks,clears};
}
