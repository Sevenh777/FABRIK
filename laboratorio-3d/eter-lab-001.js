// Entrada do laboratório abandonado do Projeto Éter: posicionamento, nível de detalhe e colisão.
// Cenário inerte: não ocupa o grid, não tem interação, luz nem interior, e não grava nada no salvamento.
import * as T from 'three';
import {createEterLabModel} from './eter-lab-model-001.js?v=001';
import {chooseEterLabSite,createTerrainSampler,localToWorld} from './eter-lab-site-001.js?v=001';
import {SOLID_RECT,CLEAR_SMALL,CLEAR_TREE} from './eter-lab-layout-001.js?v=001';

const FAR_LIMIT=150;                        // além disso a estrutura sai da cena
const WALK={x:7,z0:0,z1:16};              // corredor (m, local) de acesso à fachada a partir do grid
const NEAR=[14,22,30];                      // distância (m) do detalhe completo por perfil gráfico, com histerese de 3 m
const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};

// `parent` recebe o grupo principal 'eter_lab_entrance'. Para reposicionar toda a estrutura
// (por exemplo, quando o mapa for expandido), chame sync() com o novo núcleo ou place() com outro local.
export function createEterLab(parent,{math,windMaterial}={}){
 const root=new T.Group();root.name='eter_lab_entrance';root.visible=false;parent.add(root);
 let core=null,site=null,model=null,sample=null,sites=null,cos=1,sin=0,lastDetail=-1;
 const shade=new T.Color(0x77796c),rgb=new T.Color(),raw=[0,0,0];

 function disposeModel(){
  if(!model)return;
  root.remove(model.group);model.dispose();model=null;lastDetail=-1;
 }
 function build(){
  if(model||!site||typeof document==='undefined'||typeof document.createElement!=='function')return;
  const w=(lx,lz)=>localToWorld(site,lx,lz);
  model=createEterLabModel({
   math,windMaterial,
   // Relevo local, relativo à origem do grupo: usa a mesma malha de terreno do ambiente.
   ground:(lx,lz)=>{const p=w(lx,lz);return sample(p.x,p.z)-site.y;},
   // Cor do aterro: a mesma do solo ao redor, com o escurecimento de altitude do terreno.
   color:(lx,lz,ly,out)=>{
    const p=w(lx,lz);
    math.colorAt(p.x,p.z,sites,raw);
    rgb.setRGB(Math.min(1,raw[0]/255),Math.min(1,raw[1]/255),Math.min(1,raw[2]/255),T.SRGBColorSpace);
    const y=ly+site.y;
    if(y>5)rgb.lerp(shade,smooth((y-5)/10));
    out[0]=rgb.r*.97;out[1]=rgb.g*.97;out[2]=rgb.b*.97;
   }
  });
  root.add(model.group);
 }
 function place(next){
  site=next||null;
  if(site){cos=Math.cos(site.yaw);sin=Math.sin(site.yaw);root.position.set(site.x,site.y,site.z);root.rotation.y=site.yaw;}
  disposeModel();
  root.visible=!!site;
 }
 function sync(next){
  if(core!==next){
   core=next;
   const found=chooseEterLabSite(core,math);
   sample=found?createTerrainSampler(core.W,core.H,math.elevation):null;
   sites=found?math.sitesFor(core):null;
   place(found);
  }
  if(site)build();
 }
 function update(camera,detail=1){
  if(!site||!model)return;
  const d=camera.position.distanceToSquared(root.position);
  root.visible=d<FAR_LIMIT*FAR_LIMIT;
  if(!root.visible)return;
  // Perfis gráficos baixos trocam para a versão simples mais cedo; a folga evita alternância.
  const limit=(detail<.5?NEAR[0]:detail<1?NEAR[1]:NEAR[2])+(model.isFine()?3:0),wantFine=d<limit*limit;
  if(wantFine!==model.isFine()||detail!==lastDetail){model.setDetail(wantFine,detail);lastDetail=detail;}
 }
 const local=(x,z)=>{const dx=x-site.x,dz=z-site.z;return {u:cos*dx-sin*dz,v:sin*dx+cos*dz};};
 // Volume sólido da fachada para câmera e veículos (a folga do raio vem do chamador).
 function blocks(x,z){
  if(!site)return false;
  const {u,v}=local(x,z);
  return u>SOLID_RECT.x0&&u<SOLID_RECT.x1&&v>SOLID_RECT.z0&&v<SOLID_RECT.z1;
 }
 // Corredor livre fora do grid, da borda do mapa até a frente da fachada (modo operacional).
 function walkable(x,z){
  if(!site)return false;
  const {u,v}=local(x,z);
  return Math.abs(u)<=WALK.x&&v>=WALK.z0&&v<=WALK.z1&&!blocks(x,z);
 }
 // Vegetação ambiente: limpa a pegada da estrutura (a vegetação própria da cena a substitui).
 function clears(x,z,tree){
  if(!site)return false;
  const {u,v}=local(x,z),r=tree?CLEAR_TREE:CLEAR_SMALL;
  return u>r.x0&&u<r.x1&&v>r.z0&&v<r.z1;
 }
 return {
  sync,update,blocks,walkable,clears,place,
  group:root,
  site:()=>site,
  model:()=>model
 };
}
