// Rede elétrica global. Um só balanço de potência para todos os trechos com alguma fonte;
// cada máquina recebe por um único componente, e o setor de um poste é o que ele alimenta.
// A topologia só é refeita quando invalidate() é chamado.
import {TICKS_PER_HOUR,solarFactor,powerRules,powerNodes} from './power-rules-001.js?v=001';

const EPS=1e-6;
export const isPowerNode=m=>!!m&&Object.hasOwn(powerNodes,m.type);
const isGenerator=m=>powerNodes[m?.type]?.kind==='generator';
export function newPowerNode(type,dir){
 const {kind}=powerNodes[type];
 return kind==='generator'?{type,dir,buf:{},heat:0,status:'Sem combustível'}:
  kind==='battery'?{type,dir,charge:0,status:'Descarregada'}:
  {type,dir,status:kind==='solar'?'Aguardando':'Sem energia'};
}
// Validação do save: verdadeiro se o estado do componente é possível.
export function validPowerNode(m,fuel){
 const rule=powerNodes[m.type],count=n=>Number.isSafeInteger(n)&&n>=0;
 if(rule.kind==='generator')return !!m.buf&&typeof m.buf==='object'&&!Array.isArray(m.buf)&&
  Object.entries(m.buf).every(([k,n])=>Object.hasOwn(fuel,k)&&count(n))&&
  count(m.heat)&&m.heat<=rule.burnTicks*Math.max(...Object.values(fuel))&&(m.on===undefined||typeof m.on==='boolean');
 if(rule.kind==='battery')return Number.isFinite(m.charge)&&m.charge>=0&&m.charge<=rule.storage;
 return true;
}

// sizeOf(m): lado da área ocupada. use: consumo nominal por tipo. fuel: pontos por combustível.
export function createPowerGrid({grid,coords,idx,sizeOf,use,fuel}){
 let topology=null,revision=0,live=false,blackout=false,stable=0;
 const trips=new Map(); // poste desarmado -> ticks seguidos com a carga dentro do limite
 let loads=new Map();
 let status={generation:0,demand:0,supplied:0,supply:0,deficit:0,wasted:0,charge:0,capacity:0,chargePower:0,dischargePower:0,
  networks:0,unpowered:0,disconnected:0,overloads:0,blackout:false,reconnectIn:null,sources:{}};

 const place=i=>{const p=coords(i),n=sizeOf(grid[i])-1;return {x:p.x,z:p.z,x2:p.x+n,z2:p.z+n};};
 const gaps=(a,b)=>[Math.max(0,a.x-b.x2,b.x-a.x2),Math.max(0,a.z-b.z2,b.z-a.z2)];
 const maxCoverage=Math.max(...Object.values(powerNodes).map(r=>r.coverage));
 const maxReach=Math.max(...Object.values(powerNodes).map(r=>r.reach??r.coverage));
 // Raízes de componentes ao redor de uma área; nenhum componente ocupa mais que 2 × 2.
 function around(set,a,radius,visit){
  for(let z=a.z-radius-1;z<=a.z2+radius;z++)for(let x=a.x-radius-1;x<=a.x2+radius;x++){
   const j=idx(x,z);if(j>=0&&set.has(j))visit(j);
  }
 }
 function linked(i,j,a,b){
  const p=powerNodes[grid[i].type],q=powerNodes[grid[j].type],[dx,dz]=gaps(a,b);
  if(p.reach&&q.reach)return dx+dz<=Math.min(p.reach,q.reach);
  return Math.max(dx,dz)<=Math.min(p.coverage,q.coverage);
 }
 function build(active){
  const nodes=active.filter(i=>isPowerNode(grid[i])),set=new Set(nodes),at=new Map(nodes.map(i=>[i,place(i)]));
  const parent=new Map(nodes.map(i=>[i,i])),links=[];
  const root=i=>{while(parent.get(i)!==i){parent.set(i,parent.get(parent.get(i)));i=parent.get(i);}return i;};
  for(const i of nodes)around(set,at.get(i),maxReach,j=>{
   if(j<=i||!linked(i,j,at.get(i),at.get(j)))return;
   const a=root(i),b=root(j);if(a!==b){parent.set(b,a);links.push([i,j]);}
  });
  const groups=[],byRoot=new Map(),byNode=new Map(),kinds={generator:[],solar:[],battery:[],pole:[]};
  for(const i of nodes){
   const r=root(i),{kind}=powerNodes[grid[i].type];
   let g=byRoot.get(r);if(!g){g={nodes:[],source:false,consumers:[]};byRoot.set(r,g);groups.push(g);}
   g.nodes.push(i);g.source||=kind!=='pole';byNode.set(i,g);kinds[kind].push(i);
  }
  // Setores: cada máquina fica com o poste de maior folga ao seu alcance, depois com uma fonte
  // vizinha, e só então com um poste que pode ficar sobrecarregado.
  const consumers=active.filter(i=>use[grid[i].type]),feeder=new Map(),planned=new Map();
  for(const i of [...consumers].sort((a,b)=>use[grid[b].type]-use[grid[a].type]||a-b)){
   const a=place(i),need=use[grid[i].type];let best=null;
   around(set,a,maxCoverage,j=>{
    const rule=powerNodes[grid[j].type],[dx,dz]=gaps(a,at.get(j));
    if(Math.max(dx,dz)>rule.coverage)return;
    const room=(rule.capacity??0)-(planned.get(j)||0)-need,source=byNode.get(j).source;
    const rank=(source?0:3)+(rule.capacity&&room>=0?0:rule.capacity?2:1);
    const score=[rank,rank%3===1?0:-room/(rank%3===2?rule.capacity:1),dx*dx+dz*dz,j];
    if(best){let n=0;while(n<3&&score[n]===best.score[n])n++;if(score[n]>=best.score[n])return;}
    best={j,score};
   });
   if(!best)continue;
   feeder.set(i,best.j);planned.set(best.j,(planned.get(best.j)||0)+need);
   byNode.get(best.j).consumers.push(i);byNode.set(i,byNode.get(best.j));
  }
  for(const i of trips.keys())if(!set.has(i))trips.delete(i);
  revision++;
  return {revision,groups,links,byNode,nodes,kinds,consumers,feeder};
 }
 const networks=active=>topology??=build(active);

 function burn(m){
  const {output,burnTicks}=powerNodes[m.type];
  if(m.on===false){m.status='Desligado';return 0;}
  // Consumo constante: ligado, queima com ou sem demanda.
  if(!m.heat){const k=Object.keys(fuel).find(k=>m.buf[k]>0);if(k){m.buf[k]--;m.heat=fuel[k]*burnTicks;}}
  if(!m.heat){m.status='Sem combustível';return 0;}
  m.heat--;m.status='Gerando energia';return output;
 }
 // Reparte a energia na proporção do que cada bateria pode ceder ou receber.
 function spread(batteries,limit,energy,apply){
  const parts=batteries.map(limit),total=parts.reduce((a,b)=>a+b,0),used=Math.min(energy,total);
  if(used>0)batteries.forEach((m,n)=>{if(parts[n]>0)apply(m,used*parts[n]/total);});
  return Math.max(0,used);
 }
 // demand(i): kW que a máquina quer neste tick. Define electricOn e, sem energia, o motivo.
 function tick(active,demand,clock){
  const net=networks(active),{kinds}=net,sources={},add=(i,kw)=>{sources[grid[i].type]=(sources[grid[i].type]||0)+kw;return kw;};
  let generation=0,sun=solarFactor(clock);
  for(const i of kinds.generator)generation+=add(i,burn(grid[i]));
  for(const i of kinds.solar){generation+=add(i,powerNodes[grid[i].type].output*sun);grid[i].status=sun>0?'Gerando energia':'Sem luz solar';}

  const wanted=new Map();loads=new Map();
  for(const i of net.consumers){
   const kw=demand(i);wanted.set(i,kw);
   const j=net.feeder.get(i);if(j!==undefined)loads.set(j,(loads.get(j)||0)+kw);
  }
  // Sobrecarga: desarma só o setor do poste e religa quando a carga volta a caber.
  for(const i of kinds.pole){
   const over=(loads.get(i)||0)>powerNodes[grid[i].type].capacity+EPS;
   if(over)trips.set(i,0);
   else if(trips.has(i)){const n=trips.get(i)+1;if(n>=powerRules.reconnectTicks)trips.delete(i);else trips.set(i,n);}
  }
  let required=0,disconnected=0;
  for(const [i,kw] of wanted){
   const j=net.feeder.get(i);
   if(j===undefined||!net.byNode.get(j).source){disconnected++;continue;}
   if(!trips.has(j))required+=kw;
  }
  const batteries=kinds.battery.map(i=>grid[i]),rule=m=>powerNodes[m.type];
  const give=m=>Math.min(rule(m).discharge/TICKS_PER_HOUR,m.charge),room=m=>Math.max(0,Math.min(rule(m).charge/TICKS_PER_HOUR,rule(m).storage-m.charge));
  const capacity=batteries.reduce((n,m)=>n+rule(m).storage,0),stored=batteries.reduce((n,m)=>n+m.charge,0);
  const supply=generation+batteries.reduce((n,m)=>n+give(m),0)*TICKS_PER_HOUR;
  const covered=required<=supply+EPS,gap=Math.max(0,required-generation)/TICKS_PER_HOUR;
  // Apagão global: ninguém recebe parte da energia. Religa após alguns ticks estáveis.
  if(!covered){stable=0;if(live)blackout=true;}
  else if(blackout){
   if(gap<=EPS||stored+EPS>=Math.min(gap*powerRules.reserveTicks,capacity))stable++;else stable=0;
   if(stable>=powerRules.reconnectTicks){blackout=false;stable=0;}
  }
  const on=covered&&!blackout;
  for(const m of batteries)m.status=m.charge>=rule(m).storage-EPS?'Carga completa':m.charge>EPS?'Em espera':'Descarregada';
  let discharged=0,charged=0;
  if(on&&gap>0)discharged=spread(batteries,give,gap,(m,n)=>{m.charge=Math.max(0,m.charge-n);m.status='Fornecendo energia';});
  const surplus=(generation-(on?required:0))/TICKS_PER_HOUR;
  if(surplus>0)charged=spread(batteries,room,surplus,(m,n)=>{m.charge=Math.min(rule(m).storage,m.charge+n);m.status='Carregando';});
  if(on&&required>0)live=true;

  let unpowered=0;
  for(const [i,kw] of wanted){
   const m=grid[i],j=net.feeder.get(i),joined=j!==undefined&&net.byNode.get(j).source;
   m.electricOn=on&&joined&&!trips.has(j)&&kw>0;
   if(!m.electricOn&&kw>0){unpowered++;m.status=j===undefined?'Sem conexão':joined&&trips.has(j)?'Sobrecarga no poste':'Sem energia';}
  }
  const energized=on&&supply>EPS;
  for(const i of kinds.pole)grid[i].status=trips.has(i)?'Sobrecarga':energized&&net.byNode.get(i).source?'Conectado':'Sem energia';
  status={generation,demand:required,supplied:on?required:0,supply,
   deficit:Math.max(0,required-supply),
   wasted:Math.max(0,surplus-charged)*TICKS_PER_HOUR,
   charge:batteries.reduce((n,m)=>n+m.charge,0),capacity,
   chargePower:charged*TICKS_PER_HOUR,dischargePower:discharged*TICKS_PER_HOUR,
   networks:net.groups.length,unpowered,disconnected,overloads:trips.size,blackout:!on,
   reconnectIn:blackout&&stable>0?powerRules.reconnectTicks-stable:null,sources};
 }
 // normal, warning, overload ou off (desconectado).
 const level=(value,limit)=>value>limit+EPS?'overload':value>=limit*powerRules.warnShare&&value>0?'warning':'normal';
 function nodeState(i){
  const g=topology?.byNode.get(i),rule=powerNodes[grid[i]?.type];
  if(!g||!rule)return null;
  const load=loads.get(i)||0,capacity=rule.capacity??null;
  if(!g.source)return {state:'off',load,capacity,tripped:false};
  const tripped=trips.has(i);
  return {state:tripped||status.blackout?'overload':capacity?level(load,capacity):level(status.demand,status.supply),load,capacity,tripped};
 }
 function consumerState(i){
  const j=topology?.feeder.get(i);
  if(j===undefined||grid[i]?.status==='Desligado'||grid[i]?.status==='Desligada')return {state:'off',feeder:j??null};
  return {state:nodeState(j)?.state??'off',feeder:j};
 }
 return {
  networks,tick,nodeState,consumerState,
  invalidate(){topology=null;},
  status:()=>({...status,sources:{...status.sources}}),
  // undefined fora de um apagão: o save só ganha campo novo quando precisa dele.
  snapshot:()=>blackout?{blackout:true}:undefined,
  restore(s){live=blackout=s?.blackout===true;stable=0;},
 };
}
export {isGenerator};
