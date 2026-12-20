// Estação de Lançamento Abandonada: posicionamento, nível de detalhe e colisão.
// Cenário inerte: não ocupa o grid, não tem interação, luz nem animação, e não grava nada no salvamento.
// A estrutura é um módulo independente: place(site) a reposiciona inteira (expansão territorial).
import * as T from 'three';
import {createLaunchStationModel} from './launch-station-model-001.js?v=003';
import {chooseLaunchStationSite,createTerrainSampler,localToWorld,stationReservation} from './launch-station-site-001.js?v=001';
import {STATION_ID,PAD,SOLID_RECTS,CLEAR_SMALL,CLEAR_TREE,FAR_LIMIT,NEAR} from './launch-station-layout-001.js?v=001';

const smooth=t=>{t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)};

// `parent` recebe o grupo principal. Para reposicionar toda a estação, chame sync() com outro núcleo
// ou place() com outro local {x,y,z,yaw}.
export function createLaunchStation(parent,{math,windMaterial}={}){
 const root=new T.Group();root.name='megaproject_launch_station';root.visible=false;
 // Identificador permanente: o futuro megaprojeto de restauração encontra a estação por ele.
 root.userData={megaprojectId:STATION_ID,state:'abandoned'};
 parent.add(root);
 let core=null,site=null,model=null,sample=null,sites=null,cos=1,sin=0,lastDetail=-1;
 const shade=new T.Color(0x77796c),rgb=new T.Color(),raw=[0,0,0];

 function disposeModel(){
  if(!model)return;
  root.remove(model.group);model.dispose();model=null;lastDetail=-1;
 }
 function build(){
  if(model||!site||!sample)return;
  const w=(lx,lz)=>localToWorld(site,lx,lz);
  model=createLaunchStationModel({
   windMaterial,
   // Relevo local relativo à origem do grupo: a mesma malha de terreno do ambiente.
   ground:(lx,lz)=>{const p=w(lx,lz);return sample(p.x,p.z)-root.position.y;},
   // Cor do aterro: a do solo ao redor, escurecida pela altitude como o terreno.
   color:(lx,lz,ly,out)=>{
    const p=w(lx,lz);
    math.colorAt(p.x,p.z,sites,raw);
    rgb.setRGB(Math.min(1,raw[0]/255),Math.min(1,raw[1]/255),Math.min(1,raw[2]/255),T.SRGBColorSpace);
    const y=ly+root.position.y;
    if(y>5)rgb.lerp(shade,smooth((y-5)/10));
    out[0]=rgb.r*.97;out[1]=rgb.g*.97;out[2]=rgb.b*.97;
   }
  });
  root.add(model.group);
 }
 function place(next){
  site=next||null;
  if(site){cos=Math.cos(site.yaw);sin=Math.sin(site.yaw);root.position.set(site.x,site.y+.24,site.z);root.rotation.y=site.yaw;}
  disposeModel();
  root.visible=!!site;
 }
 function sync(next){
  if(core!==next){
   core=next;
   const found=chooseLaunchStationSite(core,math);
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
  const limit=(detail<.5?NEAR[0]:detail<1?NEAR[1]:NEAR[2])+(model.isFine()?4:0),wantFine=d<limit*limit;
  if(wantFine!==model.isFine()||detail!==lastDetail){model.setDetail(wantFine,detail);lastDetail=detail;}
 }
 const local=(x,z)=>{const dx=x-site.x,dz=z-site.z;return {u:cos*dx-sin*dz,v:sin*dx+cos*dz};};
 // Volumes sólidos para câmera e veículos (a folga do raio vem do chamador). A laje é transitável.
 function blocks(x,z){
  if(!site)return false;
  const {u,v}=local(x,z);
  return SOLID_RECTS.some(r=>u>r.x0&&u<r.x1&&v>r.z0&&v<r.z1);
 }
 // Células do grid reservadas (o jogo impede construir nelas, como na área da TIMBER).
 function reservation(idx){return stationReservation(site,idx);}
 // Vegetação ambiente: limpa a pegada (a vegetação própria da estação a substitui).
 function clears(x,z,tree){
  if(!site)return false;
  const {u,v}=local(x,z),r=tree?CLEAR_TREE:CLEAR_SMALL;
  return u>r.x0&&u<r.x1&&v>r.z0&&v<r.z1;
 }
 return {
  sync,update,blocks,clears,place,reservation,
  viewFloor(x,z,feet){
   if(!model)return null;
   // Yaw cardinal: a área quadrada mantém os mesmos limites nos eixos do mundo.
   const extent=Math.max(Math.abs(x-site.x),Math.abs(z-site.z));
   if(extent>PAD.rampZ1)return null;
   // As fissuras e os pequenos recalques da laje não deslocam a cabeça do jogador.
   if(extent<=PAD.half&&Math.abs(feet-root.position.y)<=.12)return root.position.y;
   return feet;
  },
  floorAt(x,z,feet){
   if(!model||Math.abs(x-site.x)>20||Math.abs(z-site.z)>20)return 0;
   const {u,v}=local(x,z),base=root.position.y;
   return base+model.floorAt(u,v,feet-base);
  },
  id:STATION_ID,
  group:root,
  site:()=>site,
  model:()=>model
 };
}
