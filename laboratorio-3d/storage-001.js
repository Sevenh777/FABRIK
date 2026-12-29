// Armazenamento industrial: capacidade, portas, regras por produto, vazão e alertas.
// Só consulta e valida o estado das estruturas; quem move materiais é o núcleo.
// Campos opcionais de um depósito, ausentes enquanto valem os padrões:
// ports: {id:{mode,filter?,priority?}} nas estruturas passivas; inputs: [{enabled,filter}] no inteligente;
// rules: {produto:{min?,max?}}; mode: 'priority'; nextPort: rodízio das saídas; alert: limites próprios;
// drain: 'transfer' ou 'drain', reservatório em esvaziamento.
import {depots,isDepotType,isTankType,isSolidDepotType,storageRules,alertDefaults,itemVolume,bulkProducts,keepRoom} from './storage-rules-001.js?v=002';

const sum=o=>Object.values(o||{}).reduce((a,b)=>a+(b||0),0);
export const isDepot=m=>!!m&&isDepotType(m.type);
export const isTank=m=>!!m&&isTankType(m.type);
export const isPassive=m=>!!m&&isSolidDepotType(m.type)&&m.type!=='smartwarehouse';
export const contents=m=>isTank(m)?m.fluids:m.stock;
export const depotUsed=m=>isTank(m)?sum(m.fluids):Object.entries(m.stock).reduce((n,[k,q])=>n+q*itemVolume[k],0);
export const heldProduct=m=>Object.entries(contents(m)).find(([,n])=>n>0)?.[0]??null;
// O que a estrutura aceita guardar, fora os filtros do jogador.
export function storable(m,k){
 const {kind}=depots[m.type];
 if(kind==='general')return true;
 if(kind==='bulk'&&!bulkProducts.includes(k))return false;
 const held=heldProduct(m);return held===null||held===k;
}
const ruleOf=(m,k)=>m.rules?.[k];
export const reserveOf=(m,k)=>ruleOf(m,k)?.min||0;
// keep: reserva simples do Depósito, igual para todos os produtos. Vale só para as saídas automáticas:
// o jogador retira à vontade.
export const keepsStock=type=>type==='storage';
export function setKeep(m,n){if(!keepsStock(m.type)||!Number.isSafeInteger(n)||n<0||n>depots[m.type].capacity)return false;if(n)m.keep=n;else delete m.keep;return true;}
// Unidades que ainda cabem, sem passar do limite do produto. Excedentes ficam: só não entra mais.
export function depotRoom(m,k){
 const free=depots[m.type].capacity-depotUsed(m),unit=isTank(m)?1:itemVolume[k];
 return Math.max(0,Math.min(Math.floor(free/unit),(ruleOf(m,k)?.max??Infinity)-(contents(m)[k]||0)));
}
// Unidades disponíveis para as saídas automáticas: a reserva mínima fica.
// Com pouco espaço livre, a reserva simples cede: guardar nunca pode parar a linha.
const heldBack=m=>m.keep&&depotUsed(m)<=depots[m.type].capacity*keepRoom?m.keep:0;
export const releasable=(m,k)=>Math.max(0,(contents(m)[k]||0)-Math.max(heldBack(m),reserveOf(m,k)));

// Portas das estruturas passivas, numeradas no sentido horário a partir da frente. O número é
// relativo à direção: girar a estrutura leva as portas junto.
export function portCell(m,p){
 const s=depots[m.type].size,side=Math.floor(p/s),n=p%s,d=(m.dir+side)%4,e=s-1;
 return {d,x:[e,e-n,0,n][d],z:[n,e,e-n,0][d]};
}
// x e z relativos à célula de origem; d aponta para fora.
export function portAt(m,x,z,d){const s=depots[m.type].size,e=s-1;return ((d-m.dir+4)%4)*s+[z,e-x,e-z,x][d];}
export const portCount=m=>depots[m.type].size*4;
const IN=Object.freeze({mode:'in',filter:'all',priority:storageRules.defaultPriority}),OUT=Object.freeze({...IN,mode:'out'});
export function portState(m,p){
 const base=p<depots[m.type].size?OUT:IN,own=m.ports?.[p];
 return own?{...base,...own}:base;
}
const passes=(filter,k)=>filter==='all'||filter===k;

// Vazão. Cada estrutura tem um saldo por tick, em milésimos: o desgaste reduz o ritmo sem arredondar.
// Quando a procura passa da vazão, atende primeiro a porta de maior prioridade e, entre iguais, a que
// espera há mais tempo. A procura é a do tick anterior.
const TICKS=150; // ciclos por minuto de jogo
export function createFlow(efficiency){
 const states=new WeakMap(),moves=new WeakMap(); // moves: último tick com movimento
 function state(m,j,port,clock){
  let all=states.get(m);if(!all)states.set(m,all=new Map());
  const key=depots[m.type].lanes?port*2+j:j;let s=all.get(key);
  if(!s)all.set(key,s={clock:-1,left:0,seq:0,asked:new Map(),now:new Map(),last:new Map()});
  if(s.clock!==clock){
   const gap=clock-s.clock!==1,gain=Math.round(depots[m.type].flow[j]*1000/TICKS*efficiency(m)),old=s.asked;
   // Só passa de um tick ao outro o que ainda não completou uma unidade, ou uma unidade em ritmo lento.
   s.left=(gain>=1000?gap?0:s.left%1000:s.clock<0?1000:Math.min(s.left+gain*(clock-s.clock-1),1000))+gain;
   s.clock=clock;s.asked=s.now;s.now=old;old.clear();if(gap)s.asked.clear();
  }
  return s;
 }
 return {
  // waits: cede a vez a portas de prioridade maior. Dispensado quando quem chama já segue essa ordem.
  ready(m,j,port,clock,priority=0,waits=false){
   const s=state(m,j,port,clock),left=Math.floor(s.left/1000);s.now.set(port,priority);
   if(left<1)return false;
   if(s.asked.size<=left)return true;
   const mine=s.last.get(port)??{seq:-1};let ahead=0;
   for(const [q,p] of s.asked){
    if(q===port||p<priority||p>priority&&!waits)continue;
    const last=s.last.get(q)??{seq:-1};if(last.clock===clock)continue; // já atendida neste tick
    if(p>priority||last.seq<mine.seq||last.seq===mine.seq&&q<port)ahead++;
   }
   return ahead<left;
  },
  amount:(m,j,port,clock)=>Math.floor(state(m,j,port,clock).left/1000),
  use(m,j,port,clock,n=1){const s=state(m,j,port,clock);s.left-=n*1000;s.last.set(port,{seq:s.seq++,clock});moves.set(m,clock);},
  moved:(m,clock)=>moves.get(m)===clock,
 };
}

// Uma porta de entrada aceita o produto? edge: a célula está na face d (esteiras exigem; braços, não).
export function passiveAccepts(m,x,z,travel,k,fromArm){
 const d=(travel+2)%4,e=depots[m.type].size-1;
 if(!fromArm&&(d===0?x!==e:d===1?z!==e:d===2?x!==0:z!==0))return false;
 const port=portState(m,portAt(m,x,z,d));
 if(fromArm?port.mode==='off':port.mode!=='in')return false;
 return k===null||(port.mode!=='in'||passes(port.filter,k))&&passes(m.filter,k)&&storable(m,k);
}
// Um braço pode retirar por qualquer face que não esteja desligada, respeitando o filtro da saída.
export function passiveReleases(m,x,z,d,k){
 const port=portState(m,portAt(m,x,z,d));
 return port.mode!=='off'&&(port.mode!=='out'||passes(port.filter,k));
}
// Saídas em ordem de atendimento: rodízio ou prioridade, com rodízio entre as iguais.
export function rotate(list,next,m,priority=q=>q.priority){
 const at=list.findIndex(q=>q.p>=next),order=at>0?[...list.slice(at),...list.slice(0,at)]:list;
 return m.mode==='priority'?[...order].sort((a,b)=>priority(b)-priority(a)):order;
}
export function passiveOutputs(m){
 const list=[];
 for(let p=0;p<portCount(m);p++){const q=portState(m,p);if(q.mode==='out')list.push({p,...q,...portCell(m,p)});}
 return list;
}

// Nível de alerta de uma estrutura e o motivo.
const order=['ok','full','low','critical'];
export function alertLevel(m,limits){
 if(!limits.on)return {level:'ok'};
 const used=depotUsed(m),share=100*used/depots[m.type].capacity,all=contents(m);
 let level='ok',products=[];
 for(const [k,{min}] of Object.entries(m.rules??{}))if(min&&(all[k]||0)<min){products.push(k);const l=all[k]>0?'low':'critical';if(order.indexOf(l)>order.indexOf(level))level=l;}
 if(limits.critical&&share<=limits.critical)level='critical';
 else if(limits.low&&share<=limits.low&&level!=='critical')level='low';
 else if(level==='ok'&&share>=limits.full&&limits.full)level='full';
 return {level,products};
}
export const validLimits=a=>!!a&&typeof a==='object'&&!Array.isArray(a)&&typeof a.on==='boolean'&&
 ['low','critical','full'].every(k=>Number.isInteger(a[k])&&a[k]>=0&&a[k]<=100)&&(!a.low||a.critical<a.low)&&(!a.full||a.low<a.full&&a.critical<a.full)&&
 Object.keys(a).length===4;
// Configuração dos alertas por categoria. Cada estrutura pode ter a sua, em m.alert.
export function createAlertSettings(){
 const own={};
 return {
  of:m=>m.alert??own[m.type]??alertDefaults,
  category:type=>own[type]??alertDefaults,
  setCategory(type,limits){
   if(!isDepotType(type)||limits!==null&&!validLimits(limits))return false;
   if(limits===null)delete own[type];else own[type]={...limits};return true;
  },
  snapshot:()=>Object.keys(own).length?{alerts:structuredClone(own)}:undefined,
  restore(s){
   if(s===undefined)return true;
   if(!s||typeof s!=='object'||Array.isArray(s)||!s.alerts||typeof s.alerts!=='object'||Array.isArray(s.alerts))return false;
   return Object.entries(s.alerts).every(([type,a])=>validLimits(a)&&this.setCategory(type,a));
  },
 };
}

// Mudanças pedidas pelo jogador. known(k): produto existente para a estrutura.
export function setRule(m,k,{min=0,max=null},known){
 if(!depots[m.type].configurable||!known(k)||!Number.isSafeInteger(min)||min<0||max!==null&&(!Number.isSafeInteger(max)||max<0||max<min))return false;
 const rules={...m.rules};
 if(min||max!==null)rules[k]={...(min?{min}:{}),...(max!==null?{max}:{})};else delete rules[k];
 if(Object.keys(rules).length)m.rules=rules;else delete m.rules;
 return true;
}
const validFilter=(k,known)=>k==='all'||typeof k==='string'&&known(k);
export function setPassivePort(m,p,change,known){
 if(!isPassive(m)||!depots[m.type].configurable||!Number.isInteger(p)||p<0||p>=portCount(m))return false;
 const next={...portState(m,p),...change};
 if(!validPort(next,known))return false;
 const base=p<depots[m.type].size?OUT:IN,ports={...m.ports};
 const own=Object.fromEntries(['mode','filter','priority'].filter(k=>next[k]!==base[k]).map(k=>[k,next[k]]));
 if(Object.keys(own).length)ports[p]={mode:next.mode,...own};else delete ports[p];
 if(Object.keys(ports).length)m.ports=ports;else delete m.ports;
 return true;
}
const validPort=(q,known)=>['in','out','off'].includes(q.mode)&&(q.filter===undefined||validFilter(q.filter,known))&&
 (q.priority===undefined||storageRules.priorities.includes(q.priority))&&Object.keys(q).every(k=>['mode','filter','priority'].includes(k));

// Confere os campos opcionais de um save.
export function validDepot(m,known){
 const {configurable}=depots[m.type],object=v=>!!v&&typeof v==='object'&&!Array.isArray(v),count=n=>Number.isSafeInteger(n)&&n>=0;
 if(m.alert!==undefined&&!validLimits(m.alert))return false;
 if(m.keep!==undefined&&(!keepsStock(m.type)||!Number.isSafeInteger(m.keep)||m.keep<1||m.keep>depots[m.type].capacity))return false;
 if(m.drain!==undefined&&(!isTank(m)||!['transfer','drain'].includes(m.drain)))return false;
 if(m.mode!==undefined&&(!configurable||isTank(m)||m.mode!=='priority'))return false;
 if(m.rules!==undefined&&(!configurable||!object(m.rules)||!Object.entries(m.rules).every(([k,r])=>known(k)&&object(r)&&
  Object.keys(r).every(q=>['min','max'].includes(q))&&count(r.min??0)&&(r.max===undefined||count(r.max)&&r.max>=(r.min??0)))))return false;
 if(m.ports!==undefined&&(!isPassive(m)||!configurable||!object(m.ports)||!Object.entries(m.ports).every(([p,q])=>/^\d$/.test(p)&&Number(p)<portCount(m)&&object(q)&&validPort(q,known))))return false;
 if(m.nextPort!==undefined&&(!isPassive(m)||!count(m.nextPort)||m.nextPort>portCount(m)))return false;
 if(m.inputs!==undefined&&(m.type!=='smartwarehouse'||!Array.isArray(m.inputs)||m.inputs.length!==3||!m.inputs.every(q=>object(q)&&typeof q.enabled==='boolean'&&validFilter(q.filter,known))))return false;
 if(depots[m.type].kind!=='general'&&Object.values(contents(m)).filter(n=>n>0).length>1)return false;
 if(m.type==='silo'&&Object.keys(m.stock).some(k=>!bulkProducts.includes(k)))return false;
 return true;
}
// Configuração levada na cópia de uma estrutura; nunca o conteúdo.
export const depotSettings=m=>structuredClone(Object.fromEntries(['ports','inputs','rules','mode','alert','keep'].filter(k=>m[k]!==undefined).map(k=>[k,m[k]])));
