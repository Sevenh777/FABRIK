// Rede elétrica. Só o que está ligado por cabos ou por equipamentos vizinhos divide geração e
// armazenamento. Todo poste conta o consumo do próprio setor e a potência que passa por ele.
// A topologia só é refeita quando invalidate() é chamado; o fluxo é resolvido uma vez por tick.
import {TICKS_PER_HOUR,solarFactor,powerRules,powerNodes} from './power-rules-001.js?v=002';
import {createFlow} from './power-flow-001.js?v=003';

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
// generation: condição dos geradores. blocked(m): motivo da parada; yieldOf(m): fração da potência
// nominal; worked(i,load): avisa que o gerador entregou energia neste tick.
export function createPowerGrid({grid,coords,idx,sizeOf,use,fuel,generation}){
 let topology=null,revision=0,restored=null;
 const live=new Set(); // componentes que já energizaram máquinas
 // Componentes desligados: {count: ticks viáveis seguidos, reason, cut: é o poste no limite}.
 const held=new Map();
 let loads=new Map(),sound=new Map(),asked=new Map();
 const probes=new Map(),steady=new Map(),claimed=new Map(); // folga já calculada neste tick, por trecho
 const blank=()=>({generation:0,demand:0,supplied:0,supply:0,deficit:0,wasted:0,charge:0,capacity:0,chargePower:0,dischargePower:0,overloads:0,blackout:false,reconnectIn:null});
 let status={...blank(),networks:0,unpowered:0,disconnected:0,sources:{},grids:[]};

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
  const rule=i=>powerNodes[grid[i].type],isPole=i=>rule(i).kind==='pole',bus=new Map(nodes.map(i=>[i,i]));
  const root=i=>{while(bus.get(i)!==i){bus.set(i,bus.get(bus.get(i)));i=bus.get(i);}return i;};
  // Fontes e baterias vizinhas formam um barramento. Entre postes valem os cabos.
  const near=new Map(nodes.filter(isPole).map(i=>[i,new Map()])),taps=[];
  for(const i of nodes)around(set,at.get(i),maxReach,j=>{
   if(j<=i||!linked(i,j,at.get(i),at.get(j)))return;
   if(!isPole(i)&&!isPole(j))bus.set(root(j),root(i));
   else if(isPole(i)&&isPole(j)){const [dx,dz]=gaps(at.get(i),at.get(j));near.get(i).set(j,dx+dz);near.get(j).set(i,dx+dz);}
   else taps.push([i,j]);
  });
  // Dois postes não se ligam direto quando há outro, de capacidade suficiente, bem no caminho:
  // senão a linha pularia os postes intermediários. Os dois lados que ficam são mais curtos que o
  // retirado, então nenhum trecho se separa.
  const links=[];
  for(const [i,mine] of near)for(const [j,d] of mine){
   if(j<i)continue;
   const theirs=near.get(j),need=Math.min(rule(i).capacity,rule(j).capacity);let direct=true;
   for(const [k,e] of mine){
    const f=theirs.get(k);
    if(f!==undefined&&rule(k).capacity>=need&&e+f<=d&&e<d&&f<d){direct=false;break;}
   }
   if(direct)links.push([i,j]);
  }
  // Vértices do fluxo: um por poste e um por barramento.
  const vertex=new Map(),all=[];
  for(const i of nodes){
   const r=root(i);let v=vertex.get(r);
   if(!v){v={nodes:[],pole:isPole(i),cap:isPole(i)?rule(i).capacity:Infinity,generator:[],solar:[],battery:[],adj:new Set()};vertex.set(r,v);all.push(v);}
   vertex.set(i,v);v.nodes.push(i);if(!v.pole)v[rule(i).kind].push(i);
  }
  for(const [i,j] of [...links,...taps]){const a=vertex.get(i),b=vertex.get(j);a.adj.add(b);b.adj.add(a);}
  const groups=[],byNode=new Map(),kinds={generator:[],solar:[],battery:[],pole:[]};
  for(const i of nodes)kinds[rule(i).kind].push(i);
  for(const first of all){
   if(first.group)continue;
   const g={nodes:[],source:false,consumers:[],verts:[first]};first.group=g;groups.push(g);
   for(let n=0;n<g.verts.length;n++){
    const v=g.verts[n];v.id=n;g.source||=!v.pole;
    for(const i of v.nodes){g.nodes.push(i);byNode.set(i,g);}
    for(const w of v.adj)if(!w.group){w.group=g;g.verts.push(w);}
   }
   g.nodes.sort((a,b)=>a-b);
   g.edges=g.verts.flatMap(v=>[...v.adj].filter(w=>w.id>v.id).map(w=>[v.id,w.id]));
   if(g.source)g.flow=createFlow(g.verts.map(v=>v.cap),g.edges);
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
  if(restored){
   const {all,dark,wait}=restored;
   for(const g of groups){
    const was=all||g.nodes.some(i=>dark.has(i)),at=g.nodes.find(i=>wait.has(i));
    if(g.source&&(was||at!==undefined))for(const i of g.nodes){held.set(i,{count:Math.min(wait.get(at)??0,powerRules.reconnectTicks-1),reason:'deficit',cut:false});if(was)live.add(i);}
   }
   restored=null;
  }
  for(const i of held.keys())if(!set.has(i))held.delete(i);
  for(const i of live)if(!set.has(i))live.delete(i);
  revision++;
  return {revision,groups,links,byNode,nodes,kinds,consumers,feeder,vertex};
 }
 const networks=active=>topology??=build(active);

 function burn(m){
  const {output,burnTicks}=powerNodes[m.type];
  if(m.on===false){m.status='Desligado';return 0;}
  const stop=generation?.blocked(m);if(stop){m.status=stop;return 0;}
  // Consumo constante: ligado, queima com ou sem demanda.
  if(!m.heat){const k=Object.keys(fuel).find(k=>m.buf[k]>0);if(k){m.buf[k]--;m.heat=fuel[k]*burnTicks;}}
  if(!m.heat){m.status='Sem combustível';return 0;}
  m.heat--;m.status='Gerando energia';return output*(generation?.yieldOf(m)??1);
 }
 // Reparte a energia na proporção do que cada bateria pode ceder ou receber.
 function spread(batteries,limit,energy,apply){
  const parts=batteries.map(limit),total=parts.reduce((a,b)=>a+b,0),used=Math.min(energy,total);
  if(used>0)batteries.forEach((m,n)=>{if(parts[n]>0)apply(m,used*parts[n]/total);});
  return Math.max(0,used);
 }
 const rule=m=>powerNodes[m.type];
 const give=m=>Math.min(rule(m).discharge,m.charge*TICKS_PER_HOUR); // kW
 const room=m=>Math.max(0,Math.min(rule(m).charge,(rule(m).storage-m.charge)*TICKS_PER_HOUR));
 // Quem está desligado só conta com a bateria que sustente a carga por algum tempo.
 const lasting=m=>m.charge>=rule(m).storage-EPS?give(m):Math.min(give(m),m.charge*TICKS_PER_HOUR/powerRules.reserveTicks);
 const sum=(list,f)=>list.reduce((n,v)=>n+f(v),0);
 const fits=(got,want)=>got>=want-1e-6*Math.max(1,want);

 // Pedaços ainda ligados entre si depois de abrir os vértices com estado.
 function pieces(g,state){
  const seen=new Set(),out=[];
  for(const v of g.verts){
   if(state.get(v)||seen.has(v))continue;
   const list=[v];seen.add(v);
   for(let n=0;n<list.length;n++)for(const w of list[n].adj)if(!state.get(w)&&!seen.has(w)){seen.add(w);list.push(w);}
   out.push(list);
  }
  return out;
 }
 // Decide o que não pode ficar ligado com a demanda desejada. Primeiro as sobrecargas, como se a
 // geração bastasse; depois o déficit, que apaga por igual todo o trecho ainda conectado.
 function judge(g,want,power){
  const {flow}=g,state=new Map();
  // Setor que ficaria sem energia: vértice -> é o gargalo (só a saída está sem energia).
  // Sem inside, valem todos os limites; com ele, só os dos vértices de dentro que não são gargalo.
  function starved(checks,inside){
   flow.reset();
   for(const {list,scale} of checks)for(const v of list){
    flow.setThrough(v.id,!inside||inside.get(v)===false?v.cap:Infinity);flow.setSupply(v.id,power(v)*scale);flow.setDrain(v.id,want(v));
   }
   flow.run();
   const all=checks.flatMap(c=>c.list),unmet=all.filter(v=>!fits(flow.drained(v.id),want(v)));
   if(!unmet.length)return null;
   const reach=flow.starving(unmet.map(v=>v.id));
   return new Map(all.filter(v=>reach(v.id)[1]).map(v=>[v,v.pole&&!reach(v.id)[0]]));
  }
  for(let guard=0;guard<=g.verts.length;guard++){
   const checks=[];
   for(const list of pieces(g,state)){
    const d=sum(list,want),p=sum(list,power);
    if(d<=EPS)continue;
    if(p<=EPS)for(const v of list)state.set(v,{reason:'deficit'});
    else checks.push({list,short:d>p+EPS,scale:Math.max(1,d/p*(1+1e-9))});
   }
   let off=starved(checks);
   if(!off){for(const {list,short} of checks)if(short)for(const v of list)state.set(v,{reason:'deficit'});break;}
   // Havendo vários postes no limite na mesma linha, desarma o mais próximo da carga.
   for(;;){
    const deeper=starved(checks,off);
    if(!deeper||deeper.size>=off.size||![...deeper.keys()].every(v=>off.has(v)))break;
    off=deeper;
   }
   const done=new Set();
   for(const first of off.keys()){
    if(done.has(first))continue;
    const sector=[first];done.add(first);
    for(let n=0;n<sector.length;n++)for(const w of sector[n].adj)if(off.has(w)&&!done.has(w)){done.add(w);sector.push(w);}
    const cuts=sector.filter(v=>off.get(v)),limit=sum(cuts,v=>v.cap),load=sum(sector,want)-sum(sector,power);
    for(const v of sector)state.set(v,cuts.length?{reason:'overload',cut:off.get(v),load:off.get(v)?v.cap*Math.max(1,load/limit):0}:{reason:'deficit'});
   }
  }
  return state;
 }
 // Leva a energia às máquinas ligadas: geradores antes das baterias, e a sobra vai para a carga.
 // Falso se alguma ficaria sem o que pede.
 function deliver(g,want,state,open){
  const {flow,verts}=g,usable=v=>!open(v),poles=verts.filter(v=>v.pole&&usable(v));
  flow.reset();
  // Folga primeiro: uma linha só passa da faixa amarela se as paralelas não derem conta.
  for(const v of verts)if(usable(v))flow.setThrough(v.id,v.pole?v.cap*powerRules.warnShare*(1-1e-6):Infinity);
  for(const v of verts){flow.setSupply(v.id,v.power);flow.setDrain(v.id,want(v));}
  flow.run();
  const met=()=>verts.every(v=>fits(flow.drained(v.id),want(v)));
  if(!met()){for(const v of poles)flow.setThrough(v.id,v.cap);flow.run();}
  if(!met()){
   // Cada trecho divide a falta entre as baterias na proporção do que podem ceder.
   for(const list of pieces(g,new Map(verts.filter(open).map(v=>[v,true])))){
    const total=sum(list,v=>v.give),lack=sum(list,want)-sum(list,v=>flow.drained(v.id));
    if(total>0&&lack>0)for(const v of list)flow.setSupply(v.id,flow.supplied(v.id)+v.give*Math.min(1,lack/total));
   }
   const fuelled=new Map(verts.map(v=>[v,flow.supplied(v.id)]));
   flow.run();
   if(!met()){for(const v of verts)flow.setSupply(v.id,fuelled.get(v)+v.give);flow.run();}
   for(const v of verts)v.discharged=Math.max(0,flow.supplied(v.id)-fuelled.get(v));
   if(!met())return false;
  }else for(const v of verts)v.discharged=0;
  const spare=sum(verts,v=>v.power-(flow.supplied(v.id)-v.discharged));
  const eager=verts.filter(v=>v.room>EPS&&v.discharged<=EPS);
  if(spare>EPS&&eager.length){
   for(const v of poles)flow.setThrough(v.id,v.cap);
   for(const v of verts)flow.setSupply(v.id,v.power+v.discharged);
   const before=new Map(eager.map(v=>[v,flow.drained(v.id)])),share=Math.min(1,spare/sum(eager,v=>v.room));
   for(const v of eager)flow.setDrain(v.id,before.get(v)+v.room*share);
   flow.run();
   for(const v of eager)flow.setDrain(v.id,before.get(v)+v.room);
   flow.run();
   for(const v of eager)v.charged=Math.max(0,flow.drained(v.id)-before.get(v));
  }
  return true;
 }
 function solve(g,wanted,net){
  const {verts}=g,out={id:g.nodes[0],...blank()};
  for(const v of verts){
   const batteries=v.battery.map(i=>grid[i]);
   Object.assign(v,{give:sum(batteries,give),room:sum(batteries,room),lasting:sum(v.battery,i=>held.has(i)?lasting(grid[i]):give(grid[i])),charged:0,discharged:0,want:0,on:0});
   out.generation+=v.power;out.supply+=v.power+v.give;out.capacity+=sum(batteries,m=>rule(m).storage);
  }
  for(const i of g.consumers){const kw=wanted.get(i),v=net.vertex.get(net.feeder.get(i));v.want+=kw;}
  const off=i=>held.has(i),dark=verts.some(v=>v.nodes.some(off)),none=new Map();
  // Caso comum: tudo ligado e tudo cabe. Só fora dele é preciso achar o que desligar.
  let state=none;
  if(dark||!deliver(g,v=>v.want,none,()=>false)){
   state=judge(g,v=>v.want,v=>v.power+v.lasting);
   for(const v of verts){
    const s=state.get(v);
    for(const i of v.nodes){
     if(s){
      // Uma rede que nunca funcionou não espera: liga assim que houver energia.
      const wait=s.reason==='overload'||live.has(i);
      held.set(i,{...s,count:wait?0:powerRules.reconnectTicks-1});
     }else if(held.has(i)&&++held.get(i).count>=powerRules.reconnectTicks)held.delete(i);
    }
   }
   for(const v of verts)Object.assign(v,{on:0,charged:0,discharged:0});
   for(const i of g.consumers){const j=net.feeder.get(i);if(!held.has(j))net.vertex.get(j).on+=wanted.get(i);}
   // O poste desligado também não transmite.
   const cut=v=>v.pole&&!!held.get(v.nodes[0])?.cut;
   if(!deliver(g,v=>v.on,state,cut))deliver(g,v=>v.on,state,v=>!!state.get(v)?.cut);
  }else for(const v of verts)v.on=v.want;
  for(const v of verts){
   if(v.discharged>0)spread(v.battery.map(i=>grid[i]),give,v.discharged,(m,n)=>{m.charge=Math.max(0,m.charge-n/TICKS_PER_HOUR);m.status='Fornecendo energia';});
   if(v.charged>0)spread(v.battery.map(i=>grid[i]),room,v.charged,(m,n)=>{m.charge=Math.min(rule(m).storage,m.charge+n/TICKS_PER_HOUR);m.status='Carregando';});
   out.supplied+=v.on;out.chargePower+=v.charged;out.dischargePower+=v.discharged;
   const h=held.get(v.nodes[0]);
   if(v.pole){loads.set(v.nodes[0],h?.cut?h.load:g.flow.throughput(v.id));if(h?.cut)out.overloads++;}
   if(h?.reason!=='overload')out.demand+=v.want;
  }
  // Geradores trabalham na proporção da energia aproveitada. Apagados ou sem uso, não desgastam.
  if(generation){
   const active=verts.filter(v=>!held.has(v.nodes[0])),made=sum(active,v=>v.power),load=Math.min(1,sum(active,v=>v.on+v.charged-v.discharged)/(made||1));
   if(load>EPS)for(const v of active)for(const i of v.generator)if(grid[i].status==='Gerando energia')generation.worked(i,load);
  }
  for(const i of g.nodes){
   const h=held.get(i);
   if(h?.reason==='deficit'){out.blackout=true;const n=powerRules.reconnectTicks-h.count;if(h.count>0&&live.has(i))out.reconnectIn=Math.max(out.reconnectIn??0,n);}
   else if(!h&&out.supplied>0)live.add(i);
  }
  // Falta potência só onde o trecho apagado não se sustenta.
  if(out.blackout)for(const list of pieces(g,new Map(verts.filter(v=>state.get(v)?.cut).map(v=>[v,true]))))
   if(list.some(v=>held.get(v.nodes[0])?.reason==='deficit'))out.deficit+=Math.max(0,sum(list,v=>v.want)-sum(list,v=>v.power+v.give));
  out.charge=sum(verts,v=>sum(v.battery,i=>grid[i].charge));
  out.wasted=Math.max(0,out.generation+out.dischargePower-out.supplied-out.chargePower);
  return out;
 }
 // demand(i): kW que a máquina quer neste tick. Define electricOn e, sem energia, o motivo.
 function tick(active,demand,clock){
  const net=networks(active),{kinds}=net,sources={},add=(i,kw)=>{sources[grid[i].type]=(sources[grid[i].type]||0)+kw;net.vertex.get(i).power+=kw;};
  for(const v of net.vertex.values())v.power=0;
  probes.clear();steady.clear();claimed.clear();
  const sun=solarFactor(clock),wanted=new Map();loads=new Map();sound=new Map();
  for(const i of kinds.generator)add(i,burn(grid[i]));
  for(const i of kinds.solar){add(i,powerNodes[grid[i].type].output*sun);grid[i].status=sun>0?'Gerando energia':'Sem luz solar';}
  for(const i of kinds.battery){const m=grid[i];m.status=m.charge>=rule(m).storage-EPS?'Carga completa':m.charge>EPS?'Em espera':'Descarregada';}
  for(const i of net.consumers)wanted.set(i,demand(i));
  asked=wanted;

  const total=blank(),grids=[];
  for(const g of net.groups){
   if(!g.source){for(const i of g.nodes)held.delete(i);for(const i of g.consumers){const j=net.feeder.get(i);loads.set(j,(loads.get(j)||0)+wanted.get(i));}continue;}
   const e=solve(g,wanted,net);grids.push(e);sound.set(g,e);
   for(const k of ['generation','demand','supplied','supply','deficit','wasted','charge','capacity','chargePower','dischargePower','overloads'])total[k]+=e[k];
   total.blackout||=e.blackout;if(e.reconnectIn!==null)total.reconnectIn=Math.max(total.reconnectIn??0,e.reconnectIn);
  }
  let unpowered=0,disconnected=0;
  for(const [i,kw] of wanted){
   const m=grid[i],j=net.feeder.get(i),joined=j!==undefined&&net.byNode.get(j).source,h=held.get(j);
   if(!joined)disconnected++;
   m.electricOn=joined&&!h&&kw>0;
   if(!m.electricOn&&kw>0){unpowered++;m.status=j===undefined?'Sem conexão':joined&&h?.reason==='overload'?h.cut?'Sobrecarga no poste':'Sobrecarga na linha':'Sem energia';}
  }
  for(const i of kinds.pole){
   const h=held.get(i),e=sound.get(net.byNode.get(i));
   grid[i].status=h?.cut?'Sobrecarga':e&&!h&&e.supply>EPS?'Conectado':'Sem energia';
  }
  status={...total,networks:net.groups.length,unpowered,disconnected,sources,grids};
 }
 // normal, warning, overload ou off (desconectado).
 const level=(value,limit)=>value>limit+EPS?'overload':value>=limit*powerRules.warnShare&&value>0?'warning':'normal';
 function nodeState(i){
  const g=topology?.byNode.get(i),rule=powerNodes[grid[i]?.type];
  if(!g||!rule)return null;
  const load=loads.get(i)||0,capacity=rule.capacity??null,h=held.get(i),e=sound.get(g);
  // Depois de um poste desligado por sobrecarga, a linha está desconectada da fonte.
  if(!g.source||h?.reason==='overload'&&!h.cut)return {state:'off',load,capacity,tripped:false};
  return {state:h?'overload':capacity?level(load,capacity):e?level(e.demand,e.supply):'normal',load,capacity,tripped:!!h?.cut};
 }
 function consumerState(i){
  const j=topology?.feeder.get(i);
  if(j===undefined||grid[i]?.status==='Desligado'||grid[i]?.status==='Desligada')return {state:'off',feeder:j??null};
  return {state:nodeState(j)?.state??'off',feeder:j};
 }
 // Folga de um trecho neste tick: o último tick mais o que já foi comprometido, montado no fluxo dele.
 // added: vértice -> {want,power} comprometidos; drain: o que o fluxo atende, nunca menos que o pedido.
 function probeOf(g){
  let p=probes.get(g);
  if(!p){
   const {verts}=g,supply=new Map(verts.map(v=>[v,v.power+sum(v.battery,i=>lasting(grid[i]))]));
   probes.set(g,p={supply,added:new Map(),drain:new Map(verts.map(v=>[v,v.want])),want:sum(verts,v=>v.want),made:sum(verts,v=>supply.get(v)),lack:0,limit:0});
   p.lack=refill(g,p.drain,v=>supply.get(v));p.limit=p.lack+1e-3;
  }
  return p;
 }
 function refill({verts,flow},drain,power){
  flow.reset();
  for(const v of verts){flow.setThrough(v.id,v.cap);flow.setSupply(v.id,power(v));flow.setDrain(v.id,drain.get(v));}
  return sum(verts,v=>drain.get(v))-flow.run();
 }
 // Soma as mudanças (vértice -> {want,power}) ao trecho. Devolve como desfazer, ou null se não aguenta.
 function commit(g,changes){
  const p=probeOf(g),{flow}=g,none={want:0,power:0},past={...p},added=[],drains=[];
  const wantOf=(v,a)=>Math.max(0,v.want+a.want),powerOf=(v,a)=>Math.max(0,p.supply.get(v)+a.power);
  let want=p.want,made=p.made,same=true;
  for(const [v,d] of changes){
   const a=p.added.get(v)??none,b={want:a.want+d.want,power:a.power+d.power};
   want+=wantOf(v,b)-wantOf(v,a);made+=powerOf(v,b)-powerOf(v,a);
   if(b.power!==a.power)same=false;
   added.push([v,b]);
  }
  // Falta potência na soma: nem é preciso olhar os postes.
  if(want-made>p.limit)return null;
  let state=null;const before=added.map(([v])=>[v,p.added.get(v),p.drain.get(v)]);
  const undo=()=>{
   if(state)flow.restore(state);else flow.rollback();
   Object.assign(p,past);
   for(const [v,a,d] of before){if(a)p.added.set(v,a);else p.added.delete(v);p.drain.set(v,d);}
  };
  flow.begin();for(const [v,b] of added)p.added.set(v,b);
  if(same){
   // Conta a favor da segurança: ignora o que alguém deixou de pedir.
   for(const [v,b] of added){const more=wantOf(v,b)-p.drain.get(v);if(more>0){p.lack+=more-flow.raise(v.id,more);p.drain.set(v,p.drain.get(v)+more);}}
   if(p.lack<=p.limit){p.want=want;p.made=made;return undo;}
  }
  // Conta exata do trecho inteiro, só quando a rápida não basta.
  flow.rollback();state=flow.save();
  const drain=new Map(g.verts.map(v=>[v,wantOf(v,p.added.get(v)??none)]));
  const lack=refill(g,drain,v=>powerOf(v,p.added.get(v)??none));
  if(lack>p.limit){undo();return null;}
  Object.assign(p,{want,made,lack,drain});
  return undo;
 }
 // Compromete a mudança, se a rede aguentar. plan: [índice, kW] que o consumidor passará a pedir ou, num
 // gerador, a produzir. Compara com o último tick: não pode aumentar a falta de energia em nenhum trecho,
 // com os limites dos postes. As baterias só contam pelo que sustentam por algum tempo. O que foi aceito
 // vale para os pedidos seguintes do mesmo tick, sem refazer a conta de quem já entrou.
 function claim(plan){
  if(!topology)return false;
  const groups=new Map(),undo=[];
  for(const [i,kw] of plan){
   const node=isPowerNode(grid[i]),j=node?i:topology.feeder.get(i),g=topology.byNode.get(j);
   if(!g?.source)continue;
   const now=claimed.get(i)??(node?grid[i].status==='Gerando energia'?powerNodes[grid[i].type].output*(generation?.yieldOf(grid[i])??1):0:asked.get(i)??0);
   const v=topology.vertex.get(j),c=groups.get(g)??groups.set(g,new Map()).get(g),d=c.get(v)??c.set(v,{want:0,power:0}).get(v);
   d[node?'power':'want']+=kw-now;
  }
  for(const [g,c] of groups){
   const back=commit(g,c);
   if(!back){for(const f of undo.reverse())f();return false;}
   undo.push(back);
  }
  for(const [i,kw] of plan)claimed.set(i,kw);
  return true;
 }
 // Geração e baterias ainda sustentam a rede desta máquina por algum tempo?
 function sustains(i){
  const g=topology?.byNode.get(topology.feeder.get(i)),e=g&&sound.get(g);
  if(!e)return true;
  if(!steady.has(g))steady.set(g,e.generation+sum(g.verts,v=>sum(v.battery,j=>lasting(grid[j])))>=e.demand-EPS);
  return steady.get(g);
 }
 return {
  networks,tick,nodeState,consumerState,claim,claimed:i=>claimed.has(i),sustains,
  ready:()=>!!topology&&topology.groups.every(g=>!g.source||sound.has(g)), // há leitura do último tick
  asked:i=>asked.get(i)??0,
  // Um gerador pode parar? ok: a geração que sobra na rede atende à demanda, sem contar baterias.
  slack(i){
   const m=grid[i];if(!isGenerator(m))return null;
   const g=topology?.byNode.get(i),e=g&&sound.get(g),made=powerNodes[m.type].output*(generation?.yieldOf(m)??1);
   return {grid:g?g.nodes[0]:i,ok:m.status!=='Gerando energia'||!e||e.generation-made>=e.demand-EPS};
  },
  invalidate(){topology=null;},
  status:()=>({...status,sources:{...status.sources},grids:status.grids.map(g=>({...g}))}),
  // Um componente por trecho em apagão e, em wait, a contagem para religar (também de quem nunca ligou).
  // undefined fora dele: o save só ganha o campo se precisar.
  snapshot(){
   if(restored){const {all,dark,wait}=restored;return {blackout:all||[...dark],...(wait.size?{wait:[...wait]}:{})};}
   const off=i=>held.get(i)?.reason==='deficit',dark=i=>live.has(i)&&off(i),out=[],wait=[];
   for(const nodes of topology?topology.groups.map(g=>g.nodes):[...held.keys()].sort((a,b)=>a-b).map(i=>[i])){
    const was=nodes.find(dark),at=was??nodes.find(off);
    if(was!==undefined)out.push(was);
    if(at!==undefined&&(was===undefined||held.get(at).count))wait.push([at,held.get(at).count]);
   }
   return out.length||wait.length?{blackout:out,...(wait.length?{wait}:{})}:undefined;
  },
  // true: save que não separava os trechos; o apagão vale para todos.
  restore(s){
   live.clear();held.clear();const dark=new Set(Array.isArray(s?.blackout)?s.blackout:[]),wait=new Map(s?.wait),all=s?.blackout===true;
   restored=all||dark.size||wait.size?{all,dark,wait}:null;
  },
 };
}
export {isGenerator};
