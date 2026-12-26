import {agroFootprintBlock} from './tractor-collision-001.js?v=003';

export const HAUL_LIMIT=32,HAUL_REACH=3.1;
// Na rota automática, a linha entrega aos poucos no depósito: o caminhão espera
// encher e só parte com menos se a produção ficar este tempo parada (segundos).
export const DEPOT_PATIENCE=10;
// Um produto por viagem.
export const TRUCK_GOODS=Object.freeze({flour:'farinha',cornmeal:'fubá',oil:'óleo'});
const goods=Object.keys(TRUCK_GOODS),isGood=k=>typeof k==='string'&&Object.hasOwn(TRUCK_GOODS,k);
const title=k=>TRUCK_GOODS[k][0].toUpperCase()+TRUCK_GOODS[k].slice(1);
const STOP=.34,MAX_POINTS=900;
const gap=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const angleDelta=(a,b)=>Math.atan2(Math.sin(b-a),Math.cos(b-a));
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const point=p=>({x:Math.round(p.x*100)/100,z:Math.round(p.z*100)/100});
const int=n=>Number.isSafeInteger(n)&&n>=0;
const say=(ok,reason,quantity=0,value=0)=>({ok,reason,quantity,value});
const validPoint=(p,w)=>p&&[p.x,p.z].every(Number.isFinite)&&p.x>=0&&p.z>=0&&p.x<w.W-1&&p.z<w.H-1;
const validTape=(path,w,min=1)=>Array.isArray(path)&&path.length>=min&&path.length<=MAX_POINTS&&path.every((p,i)=>validPoint(p,w)&&(!i||gap(path[i-1],p)<=2.3));
const still=p=>Math.abs(p.speed??0)<=STOP;
const TRUCK_FOOTPRINT=[[0,0],[-.53,-1.12],[.53,-1.12],[-.62,.28],[.62,.28],[-.54,1.16],[.54,1.16]];
export function canHaulAt(w,x,z,yaw){
 return !agroFootprintBlock(w,x,z,yaw,TRUCK_FOOTPRINT);
}
export function findTruckStart(w,mill){
 const starts=[];
 for(let dz=-3;dz<=3;dz++)for(let dx=-3;dx<=3;dx++){
  if(Math.hypot(dx,dz)<1.65||Math.hypot(dx,dz)>HAUL_REACH-.08)continue;
  const p={x:mill.x+dx,z:mill.z+dz};
  for(const yaw of [0,Math.PI*.5,Math.PI,-Math.PI*.5])if(canHaulAt(w,p.x,p.z,yaw)&&canHaulAt(w,p.x+Math.sin(yaw)*.85,p.z+Math.cos(yaw)*.85,yaw))
   starts.push({...p,yaw,score:Math.hypot(dx,dz)-.7*Number(!!w.publicRoads.mask[w.idx(p.x,p.z)])});
 }
 starts.sort((a,b)=>a.score-b.score);if(!starts.length)return null;
 const {score,...pose}=starts[0];return pose;
}
// Road directions are only a hint. The automatic trip uses the player's
// own recorded drive, never a shortcut to a dock.
export function haulRoadGuide(w,start,end){
 if(!start||!end)return [];
 const roads=new Set(w.publicRoads.spine),closest=q=>{
  let best=-1,d=Infinity;for(const i of roads){const cost=gap(q,w.coords(i));if(cost<d){best=i;d=cost;}}return best;
 };
 const from=closest(start),to=closest(end);
 if(from<0||to<0)return [start,end];
 const q=[from],parents=new Map([[from,-1]]);
 for(let k=0;k<q.length;k++){
  const i=q[k];if(i===to){
   const path=[];for(let t=i;t>=0;t=parents.get(t))path.push(w.coords(t));
   return [start,...path.reverse(),end];
  }
  const p=w.coords(i);
  for(const [a,b] of [[1,0],[-1,0],[0,1],[0,-1]]){
   const n=w.idx(p.x+a,p.z+b);
   if(roads.has(n)&&!parents.has(n)){parents.set(n,i);q.push(n);}
  }
 }
 return [start,end];
}
export function createHaul(w,{mill,shop,stock,take,credit,depots=()=>[],allowAuto=()=>true,prefer=()=>null,traction=null,safe=(x,z,yaw)=>canHaulAt(w,x,z,yaw)},saved=null){
 let waited=0,seen=0;
 let item='flour',chosen=null;
 let pose=null,cargo=0,delivered=0,trace=null,candidate=null,route=null,auto=false,leg='back',target=0,notice='',rev=0;
 if(saved?.version===1){
  if(validPoint(saved.pose,w)&&Number.isFinite(saved.pose.yaw))pose={...point(saved.pose),yaw:saved.pose.yaw,speed:0,steer:0};
  if(pose&&int(saved.cargo)&&saved.cargo<=HAUL_LIMIT)cargo=saved.cargo;
  if(pose&&isGood(saved.item))item=saved.item;
  if(int(saved.delivered))delivered=saved.delivered;
  if(cargo&&validTape(saved.trace,w))trace=saved.trace.map(point);
  if(delivered&&validTape(saved.candidate,w,3))candidate=saved.candidate.map(point);
  if(delivered&&validTape(saved.route,w,3)){
   route=saved.route.map(point);
   leg=['back','wait','go'].includes(saved.leg)?saved.leg:'back';
   target=Number.isInteger(saved.target)?clamp(saved.target,0,route.length-1):route.length-1;
   auto=!!pose&&saved.auto===true;
  }
 }
 const snapshot=()=>({version:1,pose:pose?{...point(pose),yaw:pose.yaw}:null,cargo,delivered,
  trace:trace?.map(point)??null,candidate:candidate?.map(point)??null,route:route?.map(point)??null,auto,leg,target,...(item!=='flour'?{item}:{})});
 // Pontos de carga: a moenda antiga e os depósitos logísticos.
 function sources(){
  const m=mill();
  return [...(m?[{kind:'mill',cells:[m],stock,take}]:[]),...depots()];
 }
 const near=(p,s)=>Math.min(...s.cells.map(c=>gap(p,c)));
 // Com carga ou na rota, só interessa o produto da viagem.
 const amountAt=s=>cargo||auto?s.stock(item):goods.reduce((n,k)=>n+s.stock(k),0);
 function pickupAt(p,reach=HAUL_REACH){
  let best=null;
  for(const s of sources()){
   const d=near(p,s);if(d>reach)continue;
   const full=amountAt(s)>0;
   if(!best||full>best.full||full===best.full&&d<best.d)best={...s,d,full};
  }
  return best;
 }
 // Produto que será carregado em s: a escolha do jogador, a farinha durante o
 // primeiro pedido, o produto do pedido aceito, o último levado ou o primeiro disponível.
 function offer(s){
  if(cargo||auto||!s)return item;
  const has=k=>k&&s.stock(k)>0;
  return has(chosen)?chosen:!allowAuto()&&has('flour')?'flour':has(prefer())?prefer():has(item)?item:goods.find(has)??item;
 }
 const options=()=>{const s=pose&&!cargo&&!auto?pickupAt(pose):null;return s?goods.filter(k=>s.stock(k)>0):[];};
 function nextGood(){
  const list=options();if(list.length<2)return false;
  chosen=list[(list.indexOf(offer(pickupAt(pose)))+1)%list.length];return true;
 }
 const reach=()=>HAUL_REACH+(auto?.08:0);
 const place=s=>s?.kind==='depot'?'depósito':'moenda';
 const at=(q)=>!!q&&!!pose&&gap(pose,q)<=HAUL_REACH;
 const stop=()=>{if(pose){pose.speed=0;pose.steer=0;}};
 function ensure(){
  if(pose)return pose;
  let home=null;
  for(const s of sources())for(const c of s.cells)home??=findTruckStart(w,c);
  if(!home)return null;
  pose={...home,speed:0,steer:0};return pose;
 }
 function updatePose(p){
  pose=p;
  if(!cargo||!trace||auto)return;
  const last=trace.at(-1),d=gap(last,pose);
  if(d<.69)return;
  if(d>2.22||trace.length>=MAX_POINTS){trace=null;return;}
  trace.push(point(pose));
 }
 function load(){
  const q=pose&&pickupAt(pose,reach());if(!q)return say(false,'Encoste o caminhão na moenda ou no depósito.');
  if(!still(pose))return say(false,'Pare o caminhão para carregar.');
  const kind=offer(q),amount=Math.min(HAUL_LIMIT-cargo,q.stock(kind));
  if(amount<=0)return say(false,cargo>=HAUL_LIMIT?'Caçamba cheia.':(q.kind==='depot'?'O depósito ainda não tem ':'A moenda ainda não tem ')+TRUCK_GOODS[kind]+(cargo&&goods.some(k=>q.stock(k)>0)?'. Entregue esta carga antes de levar outro produto.':'.'));
  if(!q.take(amount,kind))return say(false,'Não foi possível carregar.');
  if(!cargo&&!auto)trace=[point(pose)];item=kind;chosen=null;cargo+=amount;rev++;
  return say(true,title(kind)+' na caçamba: '+amount+'.',amount);
 }
 function unload(){
  const q=shop();if(!at(q))return say(false,'Encoste no balcão da Loja agrícola.');
  if(!still(pose))return say(false,'Pare o caminhão para descarregar.');
  if(!cargo)return say(false,'O caminhão está vazio.');
  const n=cargo,payout=credit(n,!auto,item);
  if(!Number.isSafeInteger(payout)||payout<=0)return say(false,'Não foi possível concluir a venda.');
  cargo=0;delivered++;
  if(!auto&&trace&&trace.length>=3&&pickupAt(trace[0])&&gap(trace.at(-1),pose)<=2.2){
   if(gap(trace.at(-1),pose)>.04)trace.push(point(pose));
   candidate=trace;
  }
  trace=null;rev++;
  return say(true,'Entrega concluída: +R$ '+payout+'.',n,payout);
 }
 function routeStatus(){
  if(notice)return notice;
  if(!auto)return '';
  if(leg==='go')return 'Levando '+TRUCK_GOODS[item]+' à loja';
  const depot=place(route&&pickupAt(route[0],HAUL_REACH+.08))==='depósito';
  return leg==='back'?(depot?'Voltando ao depósito':'Voltando à moenda'):'Aguardando '+TRUCK_GOODS[item]+(depot?' no depósito':' na moenda');
 }
 function pause(){auto=false;stop();notice='Rota pausada.';rev++;}
 function endpointsOk(path){
  const b=shop();
  return b&&path&&!!pickupAt(path[0],HAUL_REACH+.08)&&atEndpoint(path.at(-1),b);
 }
 const atEndpoint=(p,q)=>gap(p,q)<=HAUL_REACH+.08;
 function enable(){
  if(!allowAuto())return say(false,'Conclua o primeiro pedido dirigindo antes de ligar a rota.');
  if(!pose||!still(pose))return say(false,'Pare o caminhão antes de ligar a rota.');
  const tape=candidate??route;
  if(!endpointsOk(tape))return say(false,'Faça uma entrega manual da moenda ou do depósito até a loja primeiro.');
  let distance=Infinity,index=0;
  for(let i=0;i<tape.length;i++){const d=gap(tape[i],pose);if(d<distance){distance=d;index=i;}}
  if(distance>3)return say(false,'Volte para perto do trajeto gravado.');
  if(candidate)route=candidate;candidate=null;if(!cargo&&chosen)item=chosen;chosen=null;target=index;leg=cargo?'go':'back';auto=true;notice='';trace=null;rev++;
  return say(true,'Rota ligada. O mesmo caminhão fará as próximas viagens.');
 }
 function block(message){auto=false;stop();notice=message;rev++;return {travel:0,changed:true};}
 function step(dt){
  if(!auto||!pose||!Number.isFinite(dt)||dt<=0)return {travel:0,changed:false};
  if(!allowAuto())return block('Rota pausada para o primeiro pedido.');
  if(!endpointsOk(route))return block('O ponto de carga mudou de lugar. Faça uma nova entrega manual.');
  if(leg==='wait'){
   stop();
   const q=pickupAt(pose,reach()),n=q?.stock(item)??0;
   if(!n){waited=0;seen=0;return {travel:0,changed:false};}
   if(q.kind==='depot'&&n<HAUL_LIMIT-cargo){
    waited=n===seen?waited+dt:0;seen=n;
    if(waited<DEPOT_PATIENCE)return {travel:0,changed:false};
   }
   waited=0;seen=0;
   const out=load();if(!out.ok)return block(out.reason);
   leg='go';target=1;return {travel:0,changed:true};
  }
  const t=Math.min(.075,dt),q=route[target],d=gap(pose,q),end=leg==='go'?route.length-1:0;
  if(d<.043){
   if(target!==end){target+=leg==='go'?1:-1;return {travel:0,changed:false};}
   stop();
   if(leg==='back'){leg='wait';return {travel:0,changed:false};}
   const out=unload();if(!out.ok)return block(out.reason);
   leg='back';target=route.length-2;return {travel:0,changed:true};
  }
  const heading=Math.atan2(q.x-pose.x,q.z-pose.z),error=angleDelta(pose.yaw,heading);
  if(Math.abs(error)>.055){
   const yaw=pose.yaw+clamp(error,-t*2.35,t*2.35);
   if(!safe(pose.x,pose.z,yaw))return block('Curva bloqueada. Dirija para liberar a passagem e retome.');
   pose.yaw=yaw;pose.speed=0;pose.steer=clamp(error,-.55,.55);return {travel:0,changed:false};
  }
  const grip=traction?.step(pose,t,1,cargo);
  if(grip?.stop)return block('Caminhão atolado. Assuma e dê ré; a carga continua aqui.');
  const travel=Math.min(d,4.55*t*(grip?.throttle??1)),x=pose.x+(q.x-pose.x)*travel/d,z=pose.z+(q.z-pose.z)*travel/d;
  if(!safe(x,z,heading))return block('Rota bloqueada. Afaste o caminhão do obstáculo e retome.');
  Object.assign(pose,{x,z,yaw:heading,speed:travel/t,steer:0});return {travel,changed:false};
 }
 return {ensure,snapshot,load,unload,updatePose,enable,pause,step,
  tow(p){if(!auto&&validPoint(p,w)){pose=p;stop();trace=null;notice="Rebocado";return true;}return false;},
  get pose(){return pose;},get cargo(){return cargo;},get item(){return item;},get offer(){return offer(pose?pickupAt(pose):null);},get options(){return options();},nextGood,get delivered(){return delivered;},get pendingRoute(){return !!candidate;},
  get savedRoute(){return !!route;},get active(){return auto;},get revision(){return rev;},get canLoad(){return !!pose&&still(pose)&&cargo<HAUL_LIMIT&&!!pickupAt(pose)?.full;},get pickup(){return pose?pickupAt(pose):null;},
  get canUnload(){return at(shop())&&still(pose)&&cargo>0;},get status(){return routeStatus();},get atShop(){return at(shop());}
 };
}
