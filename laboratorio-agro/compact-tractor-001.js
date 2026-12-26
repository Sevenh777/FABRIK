import {agroFootprintBlock} from './tractor-collision-001.js?v=003';

// Light experimental tractor with a single-axle passive grain trailer.
import {CROPS} from './crop-stages-001.js?v=003';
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
// Contorno mais fechado, só para dirigir: sem ele a quina de uma construção entra
// no vão entre dois pontos e o conjunto fica encaixado nela.
const side=(u,vs)=>vs.flatMap(v=>[[-u,v],[u,v]]);
const bodyEdge=[...side(.38,[-.35,-.14]),...side(.37,[.28,.50]),[0,-.56],[0,.71]];
const cartEdge=[...side(.51,[-.39,-.16,.08,.31]),[0,-.62],[0,.55]];
const msg=(ok,reason,quantity=0)=>({ok,reason,quantity});

function compactBlock(w,p,cart=false){
 if(!pairOk(p,w))return 'boundary';
 return agroFootprintBlock(w,p.x,p.z,p.yaw,cart?cartPoints:bodyPoints);
}
export function compactClear(w,p,cart=false){return !compactBlock(w,p,cart);}
export const parkedTrailerBehind=p=>({...point(p,0,-HITCH-DRAWBAR),yaw:p.yaw});
// Ângulo máximo no engate. Dali em diante a carretinha é empurrada junto com o
// trator, em vez de travá-lo; um salto maior que JACK_PUSH não é um movimento real.
const JACK=1.06,JACK_PUSH=.25;
export function trailerAfterMove(tractor,trailer){
 const hitch=hitchOf(tractor),dx=hitch.x-trailer.x,dz=hitch.z-trailer.z;
 const d=Math.hypot(dx,dz);
 if(d<.14)return null;
 const yaw=Math.atan2(dx,dz),bend=ang(tractor.yaw,yaw);
 if(Math.abs(bend)>JACK+JACK_PUSH)return null;
 if(Math.abs(bend)>JACK){
  const y=tractor.yaw+Math.sign(bend)*JACK;
  return {x:hitch.x-Math.sin(y)*DRAWBAR,z:hitch.z-Math.cos(y)*DRAWBAR,yaw:Math.atan2(Math.sin(y),Math.cos(y))};
 }
 return {x:hitch.x-dx/d*DRAWBAR,z:hitch.z-dz/d*DRAWBAR,yaw};
}
export function trailerOccupies(trailer,x,z,extra=0){
 if(!trailer)return false;
 const dx=x-trailer.x,dz=z-trailer.z,s=Math.sin(trailer.yaw),c=Math.cos(trailer.yaw);
 return Math.abs(dx*c-dz*s)<.51+extra&&Math.abs(dx*s+dz*c)<.65+extra;
}
// Quanto o corpo do trator está dentro da folga da carretinha estacionada; 0 = livre.
function trailerOverlap(p,trailer){
 const s=Math.sin(trailer.yaw),c=Math.cos(trailer.yaw);
 return bodyPoints.reduce((n,[u,v])=>{
  const a=point(p,u,v),dx=a.x-trailer.x,dz=a.z-trailer.z;
  return n+Math.max(0,Math.min(.56-Math.abs(dx*c-dz*s),.70-Math.abs(dx*s+dz*c)));
 },0);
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
// Um grão por vez na caçamba.
export const grain=crop=>(CROPS[crop]??CROPS.wheat).toLowerCase();
export function trailerReceiveStatus(field,driver,trailer,cargo,unloading=0,crop='wheat'){
 if(unloading>0)return msg(false,'Descarregando…');
 if(!trailer)return msg(false,'Estacione a carretinha ao lado da colheitadeira.');
 if(!field?.tank)return msg(false,'Colha antes de descarregar.');
 if(!Object.hasOwn(CROPS,field.crop))return msg(false,'A carretinha não recebe este grão.');
 if(cargo>0&&field.crop!==crop)return msg(false,'A carretinha está com '+grain(crop)+'. Esvazie antes de carregar '+grain(field.crop)+'.');
 if(cargo>=CART_LIMIT)return msg(false,'Carretinha cheia. Leve a carga ao silo ou à moenda.');
 if(Math.abs(driver?.speed??0)>.12)return msg(false,'Pare para descarregar.');
 const dx=trailer.x-driver.x,dz=trailer.z-driver.z,s=Math.sin(driver.yaw),c=Math.cos(driver.yaw);
 const side=dx*c-dz*s,long=dx*s+dz*c;
 if(side> -1.16||side< -2.45||Math.abs(long)>1.27)return msg(false,'Alinhe a carretinha no lado do tubo.');
 return msg(true,'Carretinha ao alcance do tubo.');
}
export function createCompactHaul(w,saved=null){
 let pose=null,trailer=null,attached=false,cargo=0,crop='wheat';
 if(saved?.version===1&&pairOk(saved.pose,w)&&pairOk(saved.trailer,w)){
  pose={...clean(saved.pose),speed:0,steer:0};trailer=clean(saved.trailer);
  attached=saved.attached===true&&dist(hitchOf(pose),noseOf(trailer))<.13;
  if(Number.isSafeInteger(saved.cargo)&&saved.cargo>=0&&saved.cargo<=CART_LIMIT)cargo=saved.cargo;
  if(cargo&&Object.hasOwn(CROPS,saved.crop??''))crop=saved.crop;
 }
 function ensure(plot,near,free){
  if(pose)return pose;
  const start=findCompactStart(w,plot,near,free);
  if(!start)return null;
  pose={...start,speed:0,steer:0};trailer=parkedTrailerBehind(start);attached=true;return pose;
 }
 const inside=(p,edge)=>edge.reduce((n,at)=>n+(agroFootprintBlock(w,p.x,p.z,p.yaw,[at])?1:0),0);
 // Quem já está encaixado (save antigo, por exemplo) pode sair, sem se aprofundar.
 function edgeBlock(p,edge,previous){
  const n=inside(p,edge);
  return n&&!(previous&&n<=inside(previous,edge))?agroFootprintBlock(w,p.x,p.z,p.yaw,edge):null;
 }
 const cartBlock=p=>compactBlock(w,p,true)||edgeBlock(p,cartEdge,trailer);
 // Encostada numa parede, a carretinha raspa e desliza com o engate em vez de prender o trator.
 function nextTrailer(q,turns=[0,.02,-.02,.05,-.05]){
  const next=trailerAfterMove(q,trailer);
  if(!next)return {next,block:'hitch'};
  const block=cartBlock(next);
  if(block&&block!=='boundary'){
   const hitch=hitchOf(q);
   for(const turn of turns){
    const yaw=trailer.yaw+turn;
    if(Math.abs(ang(q.yaw,yaw))>JACK)continue;
    const p={x:hitch.x-Math.sin(yaw)*DRAWBAR,z:hitch.z-Math.cos(yaw)*DRAWBAR,yaw:Math.atan2(Math.sin(yaw),Math.cos(yaw))};
    if(!cartBlock(p))return {next:p,block:null};
   }
  }
  return {next,block};
 }
 function driveBlock(x,z,yaw){
  const q={x,z,yaw},block=compactBlock(w,q)||edgeBlock(q,bodyEdge,pose);
  if(block||!trailer)return block;
  if(!attached){
   // Recém-solta em curva, a carretinha encosta no trator: ele pode se afastar, não avançar sobre ela.
   const now=trailerOverlap(q,trailer);
   return now>0&&!(pose&&now<=trailerOverlap(pose,trailer)+1e-6)?'trailer':null;
  }
  return nextTrailer(q).block;
 }
 function canDrive(x,z,yaw){return !driveBlock(x,z,yaw);}
 function moved(p){
  pose=p;if(attached&&trailer){const {next}=nextTrailer(p);if(next)trailer=next;}
 }
 function hitch(){
  if(!pose||!trailer)return msg(false,'Abra o trator pequeno para usar a carretinha.');
  if(Math.abs(pose.speed??0)>STOP)return msg(false,'Pare o trator antes de mexer no engate.');
  if(attached){attached=false;return msg(true,'Carretinha estacionada.');}
  const gap=dist(hitchOf(pose),noseOf(trailer));
  // Com o pino ainda no lugar, vale o mesmo ângulo em que ela pode ser solta.
  if(gap>.59||Math.abs(ang(pose.yaw,trailer.yaw))>(gap<.13?JACK+.01:.65))return msg(false,'Dê ré e alinhe o engate com a ponta da carretinha.');
  let candidate=trailerAfterMove(pose,trailer);
  // Rente a uma parede, ela se ajusta ao pino como quando é puxada.
  if(candidate&&!compactClear(w,candidate,true)){const {next,block}=nextTrailer(pose,[0,.03,-.03,.06,-.06,.1,-.1,.15,-.15]);candidate=block?null:next;}
  if(!candidate)return msg(false,'Falta espaço para engatar.');
  trailer=candidate;attached=true;return msg(true,'Carretinha engatada.');
 }
 return {ensure,canDrive,driveBlock,moved,hitch,
  relocate(p){
   if(!compactClear(w,p))return false;
   const next=attached?parkedTrailerBehind(p):trailer;
   if(attached&&!compactClear(w,next,true))return false;
   pose=p;if(attached)trailer=next;return true;
  },
  get pose(){return pose;},get trailer(){return trailer;},get attached(){return attached;},get cargo(){return cargo;},get crop(){return crop;},
  intake(farm,id,driver,busy){
   const state=trailerReceiveStatus(farm.get(id),driver,trailer,cargo,busy,crop);
   if(!state.ok)return state;
   const kind=farm.get(id).crop,n=farm.withdrawTank(id,CART_LIMIT-cargo);
   if(!n)return msg(false,'O tanque está vazio.');
   crop=kind;cargo+=n;return msg(true,CROPS[crop]+' na carretinha: '+cargo+'/'+CART_LIMIT+'.',n);
  },
  millStatus(mill){
   if(!mill)return msg(false,'Leve a carga a uma moenda ou a um silo.');
   if(!cargo)return msg(false,'A carretinha está vazia.');
   if(!attached||!pose)return msg(false,'Engate a carretinha.');
   if(Math.abs(pose.speed??0)>STOP)return msg(false,'Pare ao lado da moenda.');
   if(dist(mill,trailer)>2.45)return msg(false,'Leve a carretinha até a moenda.');
   return msg(true,'Pode bascular a carga.');
  },
  deposit(farm,mill,limit=cargo){
   const state=this.millStatus(mill);if(!state.ok)return state;
   const n=Math.min(cargo,limit);
   if(!(n>0)||!farm.returnBags(crop,n))return msg(false,'Não há espaço para esta carga.');
   cargo-=n;return msg(true,n+' de '+grain(crop)+' na moenda.',n);
  },
  snapshot:()=>pose?{version:1,pose:clean(pose),trailer:clean(trailer),attached,cargo,...(cargo&&crop!=='wheat'?{crop}:{})}:null,
 };
}
