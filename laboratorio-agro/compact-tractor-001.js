import {agroFootprintBlock} from './tractor-collision-001.js?v=003';

// Light experimental tractor with a single-axle passive grain trailer.
export const CART_LIMIT=24,COMPACT_CUT=Object.freeze({offset:-.82,halfWidth:.34});
const HITCH=.79,DRAWBAR=1.02;
const STOP=.24,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const ang=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const clean=p=>({x:p.x,z:p.z,yaw:p.yaw});
const point=(p,u,v)=>({x:p.x+Math.cos(p.yaw)*u+Math.sin(p.yaw)*v,z:p.z-Math.sin(p.yaw)*u+Math.cos(p.yaw)*v});
const hitchOf=p=>point(p,0,-HITCH);
const noseOf=p=>point(p,0,DRAWBAR);
const pairOk=(p,w)=>p&&[p.x,p.z,p.yaw].every(Number.isFinite)&&p.x>=0&&p.z>=0&&p.x<w.W&&p.z<w.H;
const bodyPoints=[[0,0],[-.38,-.56],[.38,-.56],[-.40,.07],[.40,.07],[-.33,.71],[.33,.71]];
const cartPoints=[[0,0],[-.51,-.62],[.51,-.62],[-.51,.55],[.51,.55],[0,.86]];
const msg=(ok,reason,quantity=0)=>({ok,reason,quantity});

function compactBlock(w,p,cart=false){
 if(!pairOk(p,w))return 'boundary';
 return agroFootprintBlock(w,p.x,p.z,p.yaw,cart?cartPoints:bodyPoints);
}
export function compactClear(w,p,cart=false){return !compactBlock(w,p,cart);}
export const parkedTrailerBehind=p=>({...point(p,0,-HITCH-DRAWBAR),yaw:p.yaw});
export function trailerAfterMove(tractor,trailer){
 const hitch=hitchOf(tractor),dx=hitch.x-trailer.x,dz=hitch.z-trailer.z;
 const d=Math.hypot(dx,dz);
 if(d<.14)return null;
 const yaw=Math.atan2(dx,dz);
 if(Math.abs(ang(tractor.yaw,yaw))>1.06)return null;
 return {x:hitch.x-dx/d*DRAWBAR,z:hitch.z-dz/d*DRAWBAR,yaw};
}
export function trailerOccupies(trailer,x,z,extra=0){
 if(!trailer)return false;
 const dx=x-trailer.x,dz=z-trailer.z,s=Math.sin(trailer.yaw),c=Math.cos(trailer.yaw);
 return Math.abs(dx*c-dz*s)<.51+extra&&Math.abs(dx*s+dz*c)<.65+extra;
}
export function findCompactStart(w,plot,near,free=()=>true){
 const origin=plot??{x:near.x-2,z:near.z-2,width:5,depth:5};
 const ring=[];
 for(let d=1;d<=6;d++)for(let z=origin.z-d;z<origin.z+origin.depth+d;z++)for(let x=origin.x-d;x<origin.x+origin.width+d;x++){
  if(Math.max(origin.x-x,x-origin.x-origin.width+1,origin.z-z,z-origin.z-origin.depth+1)!==d)continue;
  ring.push({x,z,d});
 }
 ring.sort((a,b)=>dist(a,near)+a.d*.4-(dist(b,near)+b.d*.4));
 for(const {x,z} of ring)for(const yaw of [0,Math.PI*.5,Math.PI,-Math.PI*.5]){
  const p={x,z,yaw},t=parkedTrailerBehind(p);
  if(free(p,t)&&compactClear(w,p)&&compactClear(w,t,true)&&compactClear(w,{...p,...point(p,0,1.25)}))return p;
 }
 return null;
}
export function trailerReceiveStatus(field,driver,trailer,cargo,unloading=0){
 if(unloading>0)return msg(false,'Descarregando…');
 if(!trailer)return msg(false,'Estacione a carretinha ao lado da colheitadeira.');
 if(!field?.tank)return msg(false,'Colha trigo antes de descarregar.');
 if(field.crop!=='wheat')return msg(false,'A carretinha recebe apenas trigo neste teste.');
 if(cargo>=CART_LIMIT)return msg(false,'Carretinha cheia. Leve o trigo à moenda.');
 if(Math.abs(driver?.speed??0)>.12)return msg(false,'Pare para descarregar.');
 const dx=trailer.x-driver.x,dz=trailer.z-driver.z,s=Math.sin(driver.yaw),c=Math.cos(driver.yaw);
 const side=dx*c-dz*s,long=dx*s+dz*c;
 if(side> -1.16||side< -2.45||Math.abs(long)>1.27)return msg(false,'Alinhe a carretinha no lado do tubo.');
 return msg(true,'Carretinha ao alcance do tubo.');
}
export function createCompactHaul(w,saved=null){
 let pose=null,trailer=null,attached=false,cargo=0;
 if(saved?.version===1&&pairOk(saved.pose,w)&&pairOk(saved.trailer,w)){
  pose={...clean(saved.pose),speed:0,steer:0};trailer=clean(saved.trailer);
  attached=saved.attached===true&&dist(hitchOf(pose),noseOf(trailer))<.13;
  if(Number.isSafeInteger(saved.cargo)&&saved.cargo>=0&&saved.cargo<=CART_LIMIT)cargo=saved.cargo;
 }
 function ensure(plot,near,free){
  if(pose)return pose;
  const start=findCompactStart(w,plot,near,free);
  if(!start)return null;
  pose={...start,speed:0,steer:0};trailer=parkedTrailerBehind(start);attached=true;return pose;
 }
 function driveBlock(x,z,yaw){
  const q={x,z,yaw},block=compactBlock(w,q);
  if(block||!trailer)return block;
  if(!attached)return bodyPoints.some(([u,v])=>{const a=point(q,u,v);return trailerOccupies(trailer,a.x,a.z,.05);})?'trailer':null;
  const next=trailerAfterMove(q,trailer);
  return next?compactBlock(w,next,true):'hitch';
 }
 function canDrive(x,z,yaw){return !driveBlock(x,z,yaw);}
 function moved(p){
  pose=p;if(attached&&trailer){const v=trailerAfterMove(p,trailer);if(v)trailer=v;}
 }
 function hitch(){
  if(!pose||!trailer)return msg(false,'Abra o trator pequeno para usar a carretinha.');
  if(Math.abs(pose.speed??0)>STOP)return msg(false,'Pare o trator antes de mexer no engate.');
  if(attached){attached=false;return msg(true,'Carretinha estacionada.');}
  if(dist(hitchOf(pose),noseOf(trailer))>.59||Math.abs(ang(pose.yaw,trailer.yaw))>.65)return msg(false,'Dê ré e alinhe o engate com a ponta da carretinha.');
  const candidate=trailerAfterMove(pose,trailer);
  if(!candidate||!compactClear(w,candidate,true))return msg(false,'Falta espaço para engatar.');
  trailer=candidate;attached=true;return msg(true,'Carretinha engatada.');
 }
 return {ensure,canDrive,driveBlock,moved,hitch,
  relocate(p){
   if(!compactClear(w,p))return false;
   const next=attached?parkedTrailerBehind(p):trailer;
   if(attached&&!compactClear(w,next,true))return false;
   pose=p;if(attached)trailer=next;return true;
  },
  get pose(){return pose;},get trailer(){return trailer;},get attached(){return attached;},get cargo(){return cargo;},
  intake(farm,id,driver,busy){
   const state=trailerReceiveStatus(farm.get(id),driver,trailer,cargo,busy);
   if(!state.ok)return state;
   const n=farm.withdrawWheatTank(id,CART_LIMIT-cargo);
   if(!n)return msg(false,'O tanque não tem trigo para descarregar.');
   cargo+=n;return msg(true,'Trigo na carretinha: '+cargo+'/'+CART_LIMIT+'.',n);
  },
  millStatus(mill){
   if(!mill)return msg(false,'Instale uma moenda para receber o trigo.');
   if(!cargo)return msg(false,'A carretinha está vazia.');
   if(!attached||!pose)return msg(false,'Engate a carretinha.');
   if(Math.abs(pose.speed??0)>STOP)return msg(false,'Pare ao lado da moenda.');
   if(dist(mill,trailer)>2.45)return msg(false,'Leve a carretinha até a moenda.');
   return msg(true,'Pode bascular o trigo na moenda.');
  },
  deposit(farm,mill){
   const state=this.millStatus(mill);if(!state.ok)return state;
   if(!farm.receiveWheatAtMill(cargo))return msg(false,'Não há espaço no estoque do moinho.');
   const n=cargo;cargo=0;return msg(true,n+' trigos entregues na moenda.',n);
  },
  snapshot:()=>pose?{version:1,pose:clean(pose),trailer:clean(trailer),attached,cargo}:null,
 };
}
