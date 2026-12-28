// Manutenção: ordens, serviços manuais e estações.
// A ordem fica na própria máquina, em m.service, então segue com ela ao mover e nunca há duas para a
// mesma máquina: {q,p,mode,why,kits,open,n?,by?}
// q: posição na fila; p: prioridade (0 a 2); mode: manual ou station; why: motivo;
// kits: unidades reservadas e ainda fechadas; open: integridade que resta no kit aberto;
// n: kits ainda por abrir numa recuperação parcial (ausente na completa); by: estação que atende.
// A máquina só para enquanto o serviço está de fato em andamento. Faltando peças ou energia, volta a
// operar: assim quem fabrica kits ou gera a energia da estação não fica preso à própria manutenção.
// Uma estação só começa com folga na rede e pausa antes de a energia acabar: o serviço nunca provoca
// um apagão nem impede a fábrica de religar.
import {wearRules} from './wear-rules-001.js?v=003';
import {dayRules} from './power-rules-001.js?v=002';
import {maintenanceRules as rules,serviceKits,fullKits,kitFor,stationRules,isStationType,maintenanceCategory,maintenanceCategories} from './maintenance-rules-001.js?v=003';

export const SERVICE_STATUS='Em manutenção';
const TICKS_PER_SECOND=2.5,EPS=1e-9,WHY=['corrective','preventive','predictive'];
// Ordens salvas antes da tabela por máquina: até 4 kits, cada um com até 25% de integridade.
const LEGACY_KITS=4;
const restoreOf=type=>1/fullKits[type]; // integridade por kit
export const serviceNeed=(type,h,open=0)=>Math.max(0,Math.ceil((1-h-open)*fullKits[type]-EPS));
const perTick=type=>1/(serviceKits[kitFor(type)].fullSeconds*TICKS_PER_SECOND);

// sizeOf(m): lado da área. power: slack(i): {grid,ok} de um gerador; ok: a rede dele aguenta a sua falta;
// claim(plano), claimed(i) e sustains(i): folga da rede; load(m,on): consumo em kW trabalhando ou ocioso.
export function createMaintenance({grid,coords,idx,sizeOf,unlocked,inv,wear,sandbox,power,onService}){
 const {slack}=power;
 const jobs=new Set(),running=new Set(),stations=new Set(),busy=new Set(),serves=new Map(),coverage=new Map(),waiting=new Map();
 const settings={preventive:null,predictive:null,kits:null,priorities:{}},tools=new Set(['toolbox']);
 let serial=1,dirty=true,resumed=false,worker=null,hand=-1,now=0;
 let denied=new Map(),active=new Set(); // recusas e estações em serviço
 const isStation=m=>!!m&&isStationType(m.type);
 const place=i=>{const p=coords(i),n=sizeOf(grid[i])-1;return {x:p.x,z:p.z,x2:p.x+n,z2:p.z+n};};
 const gap=(a,b)=>Math.max(0,a.x-b.x2,b.x-a.x2,a.z-b.z2,b.z-a.z2);
 const covers=(s,i)=>s!==i&&gap(place(s),place(i))<=stationRules[grid[s].type].reach;
 const sorted=set=>[...set].sort((a,b)=>a-b);
 // Inverso da cobertura: estações que alcançam cada máquina. Montado uma vez por mudança no mapa.
 let reached=null;
 function stationsNear(i){
  if(!reached){reached=new Map();for(const s of sorted(stations))if(unlocked(s))for(const j of covered(s)){const list=reached.get(j);if(list)list.push(s);else reached.set(j,[s]);}}
  return reached.get(i)??[];
 }
 const clearReach=()=>{coverage.clear();reached=null;};

 // Chamado a cada troca de célula do mapa.
 const built=m=>!!m&&!['part','shiplarge','lumberyard'].includes(m.type);
 function placed(i,old,m){
  if(built(old)){
   if(old.service){jobs.delete(i);running.delete(i);}
   if(isStation(old))stations.delete(i);
   if(isStation(old)||wear.wears(old)){dirty=true;clearReach();}
  }
  if(built(m)){
   if(m.service){jobs.add(i);if(m.service.by!==undefined)running.add(i);}
   if(isStation(m))stations.add(i);
   if(isStation(m)||wear.wears(m)){dirty=true;clearReach();}
  }
 }
 // Máquinas ao alcance de uma estação. Só é refeito quando algo é construído, movido ou retirado.
 function covered(s){
  let list=coverage.get(s);
  if(!list){
   const a=place(s),{reach}=stationRules[grid[s].type],found=new Set();
   for(let z=a.z-reach;z<=a.z2+reach;z++)for(let x=a.x-reach;x<=a.x2+reach;x++){
    const j=idx(x,z);if(j<0||!grid[j])continue;
    const root=grid[j].type==='part'?grid[j].owner:j;
    if(root!==s&&wear.wears(grid[root])&&unlocked(root))found.add(root);
   }
   coverage.set(s,list=[...found].sort((p,q)=>p-q));
  }
  return list;
 }

 // Kits: cada unidade é reservada antes do serviço e só é gasta ao ser aberta.
 const pocketTake=(k,n)=>{const got=Math.min(n,inv[k]||0);inv[k]-=got;return got;};
 function stockTake(m,k,n){const got=Math.min(n,m.stock[k]||0);if(got){m.stock[k]-=got;if(!m.stock[k])delete m.stock[k];}return got;}
 const stationRoom=(m,k)=>{const r=stationRules[m.type];return Math.max(0,Math.min(r.perItem-(m.stock[k]||0),r.capacity-Object.values(m.stock).reduce((a,b)=>a+b,0)));};
 function giveBack(m,s){
  const k=kitFor(m.type),full=restoreOf(m.type);
  let n=s.kits;if(Math.abs(s.open-full)<EPS){n++;s.open=0;} // aberto e ainda intacto
  s.kits=0;if(!n||s.mode==='manual'&&sandbox)return;
  const st=s.by===undefined?null:grid[s.by];
  if(isStation(st)){const back=Math.min(n,stationRoom(st,k));if(back)st.stock[k]=(st.stock[k]||0)+back;n-=back;}
  inv[k]+=n;
 }
 const pending=(m,s)=>s.n??serviceNeed(m.type,wear.integrity(m),s.open);
 function reserve(m,s,take){const lack=pending(m,s)-s.kits;if(lack>0)s.kits+=take(kitFor(m.type),lack);}
 // Verdadeiro se há peça para trabalhar neste tick.
 function load(m,s,take){
  if(s.open>EPS)return true;
  if(!s.kits)reserve(m,s,take);
  if(!s.kits)return false;
  openKit(m,s);return true;
 }
 function openKit(m,s){s.kits--;s.open=restoreOf(m.type);if(s.n!==undefined)s.n--;}
 const fromStation=st=>(k,n)=>stockTake(st,k,n);
 const fromPocket=sandbox?(k,n)=>n:pocketTake;

 function release(i,reason){delete grid[i].service.by;running.delete(i);if(reason)waiting.set(i,reason);}
 const releaseStation=s=>{for(const i of [...running])if(grid[i].service.by===s)release(i);};
 function drop(i){delete grid[i].service;jobs.delete(i);running.delete(i);waiting.delete(i);}
 function cancel(i){const m=grid[i];if(!m?.service)return false;giveBack(m,m.service);drop(i);dirty=true;return true;}
 // Um tick de serviço. Devolve true ao concluir.
 function advance(i,speed){
  const m=grid[i],s=m.service,w=m.wear;let left=perTick(m.type)*speed;
  // Kits pequenos podem acabar no meio do tick: o seguinte, já reservado, é aberto na hora.
  while(left>EPS&&w.h<1){
   if(!s.open){if(!s.kits)break;openKit(m,s);}
   const gain=Math.min(left,s.open,1-w.h);
   w.h+=gain;s.open-=gain;left-=gain;if(s.open<EPS)s.open=0;if(1-w.h<EPS)w.h=1;
  }
  if(w.trend){w.trend.h=w.h;w.trend.at=now;}
  if(w.h<1&&!(s.n===0&&!s.kits&&!s.open))return false;
  s.open=0; // o resto do último kit não volta: as peças são inteiras
  giveBack(m,s);drop(i);delete w.fail;if(w.h>=1)delete w.extra;
  onService?.(s.mode);
  return true;
 }

 // Compromete a energia do serviço, se a rede aguentar. Quem é atendido passa a gastar só o residual.
 function grant(s,i){
  const m=grid[i],plan=[],off=power.load(m,false),freed=off===null?0:power.load(m,true);
  if(freed<=(denied.get(s)??-1)&&!slack(i))return false;
  plan.push([s,power.load(grid[s],true)]);
  if(slack(i))plan.push([i,0]);else if(off!==null&&!power.claimed(i))plan.push([i,Math.min(off,power.asked(i))]);
  if(!power.claim(plan)){if(!slack(i))denied.set(s,freed);return false;}
  active.add(s);return true;
 }
 const idle=st=>st.on&&st.electricOn&&!wear.blocked(st)&&st.service?.by===undefined;
 const byQueue=(a,b)=>grid[b].service.p-grid[a].service.p||grid[a].service.q-grid[b].service.q;
 function dispatch(){
  dirty=false;waiting.clear();
  for(const i of [...running]){
   const s=grid[i].service,st=grid[s.by];
   if(s.mode!=='station'||!isStation(st)||!unlocked(s.by)||!st.on||!covers(s.by,i)||st.service?.by!==undefined)release(i);
  }
  const load=new Map(),grids=new Set();
  for(const i of running){const {by}=grid[i].service;load.set(by,(load.get(by)||0)+1);if(slack(i))grids.add(slack(i).grid);}
  const free=new Map();
  for(const s of stations){const st=grid[s],n=stationRules[st.type].slots-(load.get(s)||0);if(n>0&&unlocked(s)&&idle(st))free.set(s,n);}
  if(!free.size)return;
  const queue=[...jobs].filter(i=>grid[i].service.mode==='station'&&!running.has(i)).sort(byQueue);
  for(const i of queue){
   if(!free.size)break;
   const m=grid[i],s=m.service,k=kitFor(m.type),able=[];let near=false;
   for(const st of stationsNear(i)){
    const n=free.get(st);
    // Quem está sendo atendido não atende: assim duas estações nunca se bloqueiam.
    if(!n||grid[st].service?.by!==undefined)continue;
    near=true;if(!s.kits&&!s.open&&!(grid[st].stock[k]>0))continue;
    const r=stationRules[grid[st].type],v=[n/r.slots,r.speed,-st];
    able.push([st,v]);
   }
   if(!able.length){if(near)waiting.set(i,'parts');continue;}
   const spare=slack(i);
   able.sort(([,a],[,b])=>b[0]-a[0]||b[1]-a[1]||b[2]-a[2]);
   const best=spare&&(!spare.ok||grids.has(spare.grid))?undefined:able.find(([st])=>grant(st,i))?.[0];
   if(best===undefined){waiting.set(i,'slack');continue;}
   if(spare)grids.add(spare.grid);
   s.by=best;running.add(i);reserve(m,s,fromStation(grid[best]));
   if(isStation(m)){releaseStation(i);free.delete(i);}
   const n=free.get(best)-1;if(n)free.set(best,n);else free.delete(best);
  }
 }

 function newOrder(m,mode,why,kits,p){
  const need=serviceNeed(m.type,wear.integrity(m));
  return {q:serial++,p,mode,why,kits:0,open:0,...(kits&&kits<need?{n:kits}:{})};
 }
 const reasonFor=m=>wear.integrity(m)<wearRules.critical?'corrective':'preventive';
 const priorityOf=type=>settings.priorities[maintenanceCategory(type)]??1;
 // Dias de fábrica até a condição crítica, no ritmo do histórico. null: sem histórico ou sem desgaste.
 function forecast(m){
  const h=wear.integrity(m);if(h<wearRules.critical)return 0;
  const rate=m.wear?.trend?.r;return rate>0?(h-wearRules.critical)/rate/dayRules.ticks:null;
 }
 function automate(clock){
  if(settings.preventive===null&&settings.predictive===null||!stations.size)return;
  // Uma parte das estações por tick, escolhida pelo relógio: recarregar o save não muda a ordem.
  const list=sorted(stations).filter((s,n)=>n%rules.scanTicks===clock%rules.scanTicks&&unlocked(s)&&grid[s].on);
  for(const s of list)for(const i of covered(s)){
   const m=grid[i];if(m.service||!m.wear||m.wear.h>=1)continue;
   const low=settings.preventive!==null&&m.wear.h<settings.preventive;
   let soon=false;if(!low&&settings.predictive!==null){const days=forecast(m);soon=days!==null&&days<=settings.predictive;}
   if(!low&&!soon)continue;
   m.service=newOrder(m,'station',low?reasonFor(m):'predictive',settings.kits,priorityOf(m.type));jobs.add(i);
  }
 }
 // Uma fatia das máquinas por tick: cada uma é medida a cada historyTicks.
 function sample(active,clock){
  for(let n=clock%rules.historyTicks;n<active.length;n+=rules.historyTicks){
   const w=grid[active[n]].wear;if(!w)continue;
   const t=w.trend??={at:clock,h:w.h},dt=clock-t.at;
   if(dt<0){t.at=clock;t.h=w.h;}
   else if(dt>=rules.historyTicks/2){
    const r=Math.max(0,t.h-w.h)/dt;t.r=t.r===undefined?r:t.r+(r-t.r)*rules.historyWeight;t.at=clock;t.h=w.h;
   }
  }
 }

 // Antes da energia e da produção: decide quem está em serviço neste tick.
 function begin(machines,clock){
  now=clock;sample(machines,clock);automate(clock);
  // Ao abrir o save, quem estava ligado e atendendo continua.
  active=new Set(resumed?[...running].map(i=>grid[i].service.by).filter(s=>grid[s]?.electricOn):serves.keys());resumed=false;
  const known=power.ready();denied=new Map();
  // Sem a leitura da rede (save recém-aberto ou rede refeita), a distribuição espera um tick.
  if(dirty||clock%rules.dispatchTicks===0){if(known)dispatch();else dirty=true;}
  busy.clear();serves.clear();hand=-1;
  // worker true: o jogador atende de qualquer lugar, uma máquina por vez.
  if(worker&&tools.has('toolbox')&&jobs.size){
   const near=[...jobs].filter(i=>grid[i].service.mode==='manual'&&unlocked(i)&&distance(i)<=rules.manualReach).sort(byQueue);
   for(const i of near){
    if(!load(grid[i],grid[i].service,fromPocket)){waiting.set(i,'parts');continue;}
    waiting.delete(i);hand=i;busy.add(grid[i]);if(isStation(grid[i]))releaseStation(i);break;
   }
  }
  for(const i of sorted(running)){
   const m=grid[i],s=m.service,st=grid[s.by];
   if(!isStation(st)){release(i);continue;}
   if(!st.electricOn||wear.blocked(st)){
    // Sem a energia da estação, o gerador volta a trabalhar e espera outra oportunidade.
    if(slack(i))release(i,'slack');
    continue;
   }
   // Quem volta de um apagão pede folga de novo.
   if(!active.has(s.by)&&(!known||!grant(s.by,i))){if(known)release(i,'slack');continue;}
   if(load(m,s,fromStation(st))){busy.add(m);serves.set(s.by,(serves.get(s.by)||0)+1);}else release(i,'parts');
  }
 }
 // Depois da energia: executa. Estações trabalham no ritmo da própria condição e se desgastam.
 function end(clock){
  if(!busy.size)return;
  const worked=new Set();
  if(hand>=0&&grid[hand].service)advance(hand,1);
  for(const i of sorted(running)){
   const m=grid[i];if(!busy.has(m))continue;
   const s=m.service.by,st=grid[s];if(!st.electricOn)continue;
   worked.add(s);advance(i,stationRules[st.type].speed*wear.efficiency(st));
  }
  for(const s of worked)wear.work(grid[s],s,clock);
  // Pausa antes de a energia faltar.
  for(const s of worked)if(!power.sustains(s))for(const i of [...running])if(grid[i].service.by===s)release(i,'slack');
 }
 const distance=i=>{if(worker===true)return 0;const a=place(i);return Math.hypot(Math.max(0,a.x-.5-worker.x,worker.x-a.x2-.5),Math.max(0,a.z-.5-worker.z,worker.z-a.z2-.5));};

 function statusOf(i){
  const m=grid[i],s=m.service;
  if(busy.has(m)&&(s.by===undefined||grid[s.by].electricOn))return 'service';
  if(s.mode==='manual')return waiting.get(i)??'walk';
  if(s.by!==undefined)return stationStatus([s.by])??(resumed?'service':'queue');
  if(waiting.has(i))return waiting.get(i);
  const near=stationsNear(i);
  return near.length?stationStatus(near)??'queue':'range';
 }
 // Por que nenhuma destas estações atende agora; null se alguma está pronta.
 function stationStatus(list){
  const on=list.map(st=>grid[st]).filter(st=>st.on),sound=on.filter(st=>!wear.blocked(st));
  return !on.length?'off':!sound.length?'worn':sound.some(st=>st.electricOn)?null:'power';
 }
 function describe(i){
  const m=grid[i],s=m.service,k=kitFor(m.type),st=s.by===undefined?null:grid[s.by],h=wear.integrity(m);
  const goal=s.n===undefined?1:Math.min(1,h+s.open+s.n*restoreOf(m.type));
  return {index:i,type:m.type,integrity:h,goal,mode:s.mode,why:s.why,priority:s.p,status:statusOf(i),kit:k,need:pending(m,s),reserved:s.kits,
   station:s.by??null,seconds:Math.ceil(Math.max(0,goal-h)/(perTick(m.type)*(st?stationRules[st.type].speed*wear.efficiency(st):1))/TICKS_PER_SECOND)};
 }
 // Cria ou altera ordens. kits: null para a recuperação completa ou quantos usar em cada máquina.
 function request(list,{mode='manual',kits=null,priority}={}){
  if(!['manual','station'].includes(mode)||!(kits===null||Number.isInteger(kits)&&kits>0&&kits<=100)||!(priority===undefined||[0,1,2].includes(priority))||!Array.isArray(list))return {ok:false,reason:'Ordem inválida'};
  let count=0,far=0;
  for(const i of new Set(list)){
   const m=grid[i];if(!m||m.type==='part'||!wear.wears(m)||!unlocked(i)||wear.integrity(m)>=1)continue;
   if(mode==='station'&&!stationsNear(i).length){far++;continue;}
   const old=m.service,p=priority??old?.p??priorityOf(m.type),s=newOrder(m,mode,reasonFor(m),kits,p);
   // Trocar o responsável devolve os kits fechados e aproveita o que já está aberto.
   if(old){s.open=old.open;s.q=old.q;old.open=0;giveBack(m,old);running.delete(i);
    if(s.n===undefined&&kits&&s.open)s.n=Math.min(kits,serviceNeed(m.type,wear.integrity(m),s.open));}
   m.service=s;jobs.add(i);waiting.delete(i);count++;
  }
  if(count)dirty=true;
  return count?{ok:true,count,far}:{ok:false,far,reason:far?'Nenhuma estação alcança '+(far===1?'esta máquina':'estas máquinas'):'Nenhuma máquina precisa de manutenção'};
 }
 function setPriority(i,p){const s=grid[i]?.service;if(!s||![0,1,2].includes(p))return false;s.p=p;dirty=true;return true;}
 function setCategoryPriority(c,p){
  if(!Object.hasOwn(maintenanceCategories,c)||![0,1,2].includes(p))return false;
  if(p===1)delete settings.priorities[c];else settings.priorities[c]=p;
  for(const i of jobs)if(maintenanceCategory(grid[i].type)===c)grid[i].service.p=p;
  dirty=true;return true;
 }
 const validAuto=(n,[a,b])=>n===null||Number.isFinite(n)&&n>=a&&n<=b;
 const validPart=n=>n===null||Number.isInteger(n)&&n>0&&n<=3;
 function setAutomation(change){
  const next={...settings,...change};
  if(!validAuto(next.preventive,rules.preventiveLimits)||!validAuto(next.predictive,rules.predictiveDays)||!validPart(next.kits))return false;
  Object.assign(settings,{preventive:next.preventive,predictive:next.predictive,kits:next.kits});return true;
 }

 const object=v=>!!v&&typeof v==='object'&&!Array.isArray(v),count=n=>Number.isSafeInteger(n)&&n>=0;
 function validService(m,cells){
  const s=m.service;if(!object(s)||!wear.wears(m))return false;
  const most=Math.max(LEGACY_KITS,fullKits[m.type]);
  return count(s.q)&&s.q>0&&[0,1,2].includes(s.p)&&['manual','station'].includes(s.mode)&&WHY.includes(s.why)&&count(s.kits)&&s.kits<=most&&
   Number.isFinite(s.open)&&s.open>=0&&s.open<=Math.max(1/LEGACY_KITS,restoreOf(m.type))&&(s.n===undefined||count(s.n)&&s.n<=most)&&
   (s.by===undefined||s.mode==='station'&&Number.isInteger(s.by)&&isStation(cells[s.by]));
 }
 // Saves anteriores não têm o registro: a caixa de ferramentas já vem com a partida, uma vez só.
 function restore(s){
  if(s===undefined)return true;
  if(!object(s)||!Array.isArray(s.tools)||s.tools.some(k=>k!=='toolbox')||s.tools.length!==1)return false;
  const a=s.settings??{};
  if(!object(a)||!object(a.priorities??{})||Object.entries(a.priorities??{}).some(([c,p])=>!Object.hasOwn(maintenanceCategories,c)||![0,1,2].includes(p)))return false;
  if(!setAutomation({preventive:a.preventive??null,predictive:a.predictive??null,kits:a.kits??null}))return false;
  settings.priorities={...a.priorities};return true;
 }
 function snapshot(){
  const {preventive,predictive,kits,priorities}=settings,plain=preventive===null&&predictive===null&&kits===null&&!Object.keys(priorities).length;
  return {tools:[...tools],...(plain?{}:{settings:{preventive,predictive,kits,priorities:{...priorities}}})};
 }
 return {
  placed,begin,end,cancel,request,setPriority,setCategoryPriority,setAutomation,forecast,validService,restore,snapshot,isStation,stationRoom,
  // Depois de carregar o mapa: a fila continua do último número usado.
  resume(){for(const i of jobs)serial=Math.max(serial,grid[i].service.q+1);dirty=false;resumed=true;},
  halted:m=>busy.has(m)?SERVICE_STATUS:wear.blocked(m),
  serving:s=>serves.get(s)||0,
  assigned:s=>[...running].filter(i=>grid[i].service.by===s),
  invalidate(){dirty=true;clearReach();},
  cancelAll(){let n=0;for(const i of [...jobs])if(cancel(i))n++;return n;},
  hasTool:k=>tools.has(k),
  setWorker(p){worker=p===true?p:p&&Number.isFinite(p.x)&&Number.isFinite(p.z)?{x:p.x,z:p.z}:null;},
  hand:()=>hand>=0&&grid[hand]?.service?describe(hand):null,
  order:i=>grid[i]?.service?describe(i):null,
  orders:()=>[...jobs].sort(byQueue).map(describe),
  size:()=>jobs.size,
  // Resumo das ordens paradas por falta de peças: kit -> quantas.
  missing(){const out={};for(const [i,why] of waiting)if(why==='parts'&&grid[i]?.service){const k=kitFor(grid[i].type);out[k]=(out[k]||0)+1;}return out;},
  settings:()=>({...settings,priorities:{...settings.priorities}}),
  covered:s=>isStation(grid[s])?[...covered(s)]:[],
  reachable:i=>stationsNear(i).length>0,
 };
}
