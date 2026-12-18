// Posicionamento do painel do Projeto Éter. Cenário inerte: não ocupa o grid,
// não tem interação, não grava nada no salvamento.
import {createEterSignModel,SIGN_POST_X,SIGN_SCALE} from './eter-sign-model-001.js?v=001';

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
export function eterSignSite(c){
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

export function createEterSign(parent){
 let model=null,core=null,site=null,active=false,cos=1,sin=0;
 function local(x,z){
  const dx=x-site.x,dz=z-site.z;
  return {u:cos*dx-sin*dz,v:sin*dx+cos*dz};
 }
 function sync(c){
  if(core!==c){
   core=c;site=c.territory?c.territory.legacy.landmarks.eterSign:eterSignSite(c);
   if(site){cos=Math.cos(site.yaw);sin=Math.sin(site.yaw);}
  }
  // Construções do jogador têm prioridade: o painel apenas some enquanto a área estiver ocupada.
  active=!!site&&disc.every(([i,j])=>!c.grid[c.idx(site.x+i,site.z+j)]);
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
