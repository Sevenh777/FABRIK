import {canAgroGroundCross} from './tractor-collision-001.js?v=003';

export const IMPLEMENTS=Object.freeze({
 plow:Object.freeze({name:'Arado',width:.38,cut:-.69}),
 seed:Object.freeze({name:'Semeadeira',width:.43,cut:-.75})
});
const ids=Object.keys(IMPLEMENTS),HITCH=.79,STOP=.24;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),angle=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
const copy=p=>({x:p.x,z:p.z,yaw:p.yaw});
const valid=(p,w)=>p&&[p.x,p.z,p.yaw].every(Number.isFinite)&&w.idx(Math.round(p.x),Math.round(p.z))>=0;
const result=(ok,reason)=>({ok,reason});
export const toolPoint=(p,u,v)=>({x:p.x+u*Math.cos(p.yaw)+v*Math.sin(p.yaw),z:p.z-u*Math.sin(p.yaw)+v*Math.cos(p.yaw)});
export const tractorPin=(p,hitchOffset=HITCH)=>({...toolPoint(p,0,-hitchOffset),yaw:p.yaw});
const taps=[[0,-.49],[-.46,-.46],[.46,-.46],[-.46,-1.04],[.46,-1.04],[0,-1.12]];
// Miolo do implemento, 0,2 para dentro. Solto rente a uma parede, ele encosta nela ao
// acompanhar o pino de um trator já alinhado: esse contato é aceito, o miolo nunca entra.
const core=[[0,-.66],[-.26,-.66],[.26,-.66],[-.26,-.84],[.26,-.84],[0,-.92]];
const SNUG={gap:.121,angle:.101};

export function restoreImplementYard(w,saved){
 const y=saved?.version===1?saved.yard:null;
 if(!y||!Number.isInteger(y.x)||!Number.isInteger(y.z)||y.x<3||y.z<4||y.x>w.W-5||y.z>w.H-5)return null;
 return layoutAt(y.x,y.z);
}
function layoutAt(x,z){return {x,z,slots:{plow:{x:x-1.13,z:z+.35,yaw:0},seed:{x:x+1.13,z:z+.35,yaw:0}}};}
export function findImplementYard(w,anchor,free=()=>true){
 const points=[];
 for(let z=-24;z<=24;z++)for(let x=-24;x<=24;x++){
  const d=Math.hypot(x,z),px=Math.round(anchor.x+x),pz=Math.round(anchor.z+z);
  if(d>=6&&d<=24)points.push({x:px,z:pz,d});
 }
 points.sort((a,b)=>a.d-b.d||b.z-a.z||a.x-b.x);
 for(const {x,z} of points){
  let ok=true;
  for(let dz=-3;dz<=4&&ok;dz++)for(let dx=-3;dx<=3;dx++){
   const px=x+dx,pz=z+dz,i=w.idx(px,pz);
   if(i<0||w.waterAt(i)||w.grid[i]||w.publicRoads.buildings[i]||w.publicRoads.mask[i]||w.land[i]!=null||w.protectedCells.has(i)||!free(i,px,pz)){ok=false;break;}
  }
  if(ok)return layoutAt(x,z);
 }
 return null;
}
export function implementContains(p,x,z){
 const dx=x-p.x,dz=z-p.z,s=Math.sin(p.yaw),c=Math.cos(p.yaw);
 const across=dx*c-dz*s,along=dx*s+dz*c;
 return Math.abs(across)<.48&&along<-.27&&along>-1.16;
}
function clear(w,p,points=taps){
 if(!valid(p,w))return false;
 return points.every(([u,v])=>{const q=toolPoint(p,u,v);return canAgroGroundCross(w,w.idx(Math.round(q.x),Math.round(q.z)),q.x,q.z);});
}
export function createFarmImplements(w,yard,old=null,tractor=null,hasTrailer=false,{hitchOffset=HITCH,halfWidth=0,external=()=>false,disabled=()=>false}={}){
 const pinFor=p=>tractorPin(p,hitchOffset);
 const tools={};let attached=null,lowered=false;
 for(const id of ids){
  const existing=old?.version===1?old.tools?.[id]:null;
  const p=valid(existing,w)&&clear(w,existing,core)?existing:yard?.slots[id];
  if(p)tools[id]=copy(p);
 }
 if(tractor&&!hasTrailer&&old?.version===1&&Object.hasOwn(tools,old.attached)&&clear(w,pinFor(tractor),core))attached=old.attached;
 function getPos(id,pose){return id===attached&&pose?pinFor(pose):tools[id]??null;}
 function occupies(x,z,except=attached){
  return external(x,z)||ownOccupies(x,z,except);
 }
 function ownOccupies(x,z,except=attached){
  return ids.some(id=>id!==except&&tools[id]&&implementContains(tools[id],x,z));
 }
 const hits=(q,points,except)=>points.reduce((n,at)=>{const a=toolPoint(q,...at);return n+(!clear(w,q,[at])||occupies(a.x,a.z,except)?1:0);},0);
 function status(p,hasTrailer){
  if(attached)return {id:attached,ok:!lowered&&Math.abs(p?.speed??0)<=STOP,detach:true,
   reason:lowered?'Levante o implemento antes de desengatar.':'Pare para desengatar.'};
  if(!p||hasTrailer)return {ok:false,reason:'Desengate a carretinha primeiro.'};
  const pin=pinFor(p);let best=null,d=Infinity;
  for(const id of ids){const q=tools[id];if(q&&gap(pin,q)<d){best=id;d=gap(pin,q);}}
  if(best&&disabled(best))return {id:best,ok:false,reason:'Implemento destruído. Repare no menu Veículos.'};
  if(!best||d>2.30)return {ok:false,reason:'Dê ré até o engate de um implemento.'};
  if(d>.54)return {id:best,ok:false,reason:'Aproxime a traseira '+(best==='seed'?'da ':'do ')+IMPLEMENTS[best].name.toLowerCase()+'.'};
  const parked=tools[best];
  if(Math.abs(angle(p.yaw,parked.yaw))>.43)return {id:best,ok:false,reason:'Endireite o trator e alinhe os engates.'};
  if(Math.abs(p.speed??0)>STOP)return {id:best,ok:false,reason:'Pare para engatar.'};
  if(hits(pin,taps,best)){
   const aligned=d<=SNUG.gap&&Math.abs(angle(p.yaw,parked.yaw))<=SNUG.angle;
   if(!aligned)return {id:best,ok:false,reason:'Pouco espaço aqui. Alinhe melhor o trator para engatar.'};
   if(hits(pin,core,best))return {id:best,ok:false,reason:'Falta espaço para encaixar o implemento.'};
  }
  return {id:best,ok:true,reason:''};
 }
 function hitch(p,hasTrailer){
  const state=status(p,hasTrailer);if(!state.ok)return result(false,state.reason);
  if(state.detach){
   const pin=pinFor(p);
   if(hits(pin,taps,attached))
    return result(false,'Estacione num lugar livre para soltar o implemento.');
   tools[attached]=pin;attached=null;lowered=false;
   return result(true,IMPLEMENTS[state.id].name+' estacionado.');
  }
  attached=state.id;tools[attached]=pinFor(p);lowered=false;return result(true,IMPLEMENTS[attached].name+' no engate.');
 }
 function toggle(p){
  if(attached&&disabled(attached))return result(false,'Implemento destruído. Repare no menu Veículos.');
  if(!attached)return result(false,'Engate o arado ou a semeadeira primeiro.');
  if(Math.abs(p.speed??0)>STOP)return result(false,'Pare para baixar ou levantar o implemento.');
  lowered=!lowered;return result(true,lowered?'Implemento baixado. Avance pelas faixas.':'Implemento levantado.');
 }
 // Um implemento já encostado pode raspar para sair; livre, não volta a encostar.
 function movementBlock(p,previous=null){
  for(const [u,v] of [[-.49,-.59],[.49,-.59],[-.43,.52],[.43,.52],[0,0]]){
   const q=toolPoint(p,u,v);if(occupies(q.x,q.z))return 'implement';
  }
  if(attached){
   const q=pinFor(p);
   if(hits(q,taps,attached)&&(!previous||!hits(pinFor(previous),taps,attached)||hits(q,core,attached)))return 'implementSpace';
  }
  return null;
 }
 function work(farm,p,free=false){
  const kind=attached;
  if(!kind||disabled(kind)||!lowered||p.speed<=.035)return {changed:0};
  const pin=pinFor(p),d=IMPLEMENTS[kind],targets=new Set();
  const width=halfWidth||d.width;
  if(free&&farm.manualWork)return farm.manualWork(kind,pin.x,pin.z,Math.sin(pin.yaw),Math.cos(pin.yaw),{offset:d.cut,halfWidth:width});
  for(const u of [-width,0,width]){
   const cell=toolPoint(pin,u,d.cut),plot=farm.at(Math.round(cell.x),Math.round(cell.z));
   if(plot)targets.add(plot.id);
  }
  let changed=0,reason='';
  for(const id of targets){
   const r=farm.work(id,kind,pin.x,pin.z,Math.sin(pin.yaw),Math.cos(pin.yaw),{offset:d.cut,halfWidth:width});
   changed+=r.changed??0;if(!r.ok)reason=r.reason??'';
  }
  return {changed,reason};
 }
 return {ids,status,hitch,toggle,work,movementBlock,occupies,ownOccupies,getPos,pinFor,
  cutFor:kind=>({offset:IMPLEMENTS[kind].cut-hitchOffset,halfWidth:halfWidth||IMPLEMENTS[kind].width}),
  get attached(){return attached;},get lowered(){return lowered;},raise(){lowered=false;},
  snapshot(p){const positions={};for(const id of ids){const q=getPos(id,p);if(q)positions[id]=copy(q);}return {version:1,attached,yard:yard?{x:yard.x,z:yard.z}:null,tools:positions};}
 };
}
