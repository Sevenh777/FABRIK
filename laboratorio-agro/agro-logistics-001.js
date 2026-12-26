// Agro logistics only: same footprint, direction and 2–6 cell tunnel convention
// as FABRIK 3D. No factory recipes, economy or industrial simulation imported.
import {CROPS} from './crop-stages-001.js?v=003';
export const LOGISTICS=Object.freeze({belt:'Esteira comum',split:'Divisor',merge:'Combinador',tunnel:'Esteira subterrânea',mill:'Moenda',press:'Prensa',silo:'Silo agrícola',depot:'Depósito logístico'});
// Preço por peça. A subterrânea é cobrada por terminal: o par custa R$ 30.
export const BUILD_COST=Object.freeze({belt:4,split:20,merge:20,tunnel:15,mill:240,press:240,silo:200,depot:160});
export const buildCost=entries=>entries.reduce((n,[,m])=>n+BUILD_COST[m.type],0);
export const DIRECTIONS=Object.freeze([[1,0],[0,1],[-1,0],[0,-1]]);
const validDir=d=>Number.isInteger(d)&&d>=0&&d<4;
export const LOGISTICS_ITEMS=Object.freeze({...CROPS,flour:'Farinha de trigo',cornmeal:'Fubá',oil:'Óleo de canola'});
// One unit of grain yields one unit of product, matching existing Agro chains.
// Automatic processing runs in 0.4 s simulation ticks, independent of camera.
export const PROCESSING=Object.freeze({
 mill:Object.freeze({wheat:Object.freeze({output:'flour',ticks:3}),corn:Object.freeze({output:'cornmeal',ticks:4})}),
 press:Object.freeze({canola:Object.freeze({output:'oil',ticks:4})})
});
export const isProcessor=type=>Object.hasOwn(PROCESSING,type);
export const STORAGE=Object.freeze({silo:512,depot:128});
export const isStorage=type=>Object.hasOwn(STORAGE,type);
export const isLongMachine=type=>isProcessor(type)||isStorage(type);
const storageAccepts=(m,k)=>m.type==='silo'?Object.hasOwn(CROPS,k):Object.hasOwn(LOGISTICS_ITEMS,k);
const storageCount=m=>Object.values(m.stock).reduce((n,q)=>n+q,0)+Number(!!m.item);
const quantity=n=>Number.isSafeInteger(n)&&n>0;
const validItem=k=>Object.hasOwn(LOGISTICS_ITEMS,k);
const fail=reason=>({ok:false,reason});
// Origens possíveis para girar 90° sem sair do lugar: o silo ocupa as mesmas
// quatro células; a peça de duas células gira em torno de uma das pontas.
export function turnOrigins(type,p,dir,flip=false){
 const at=(q,d,k=1)=>({x:q.x+DIRECTIONS[(d+4)%4][0]*k,z:q.z+DIRECTIONS[(d+4)%4][1]*k});
 if(type==='silo')return [flip?at(p,dir):at(p,dir+3)];
 if(!isLongMachine(type))return [p];
 return [p,at(p,dir),at(p,dir+1,-1),at(at(p,dir),dir+1,-1)];
}
// Silo que recebe em p: vale a célula mais próxima do silo 2×2, igual nos quatro lados.
// Entre os alcançáveis, o mais perto com espaço; sem nenhum com espaço, o mais perto.
export const SILO_REACH=2.25;
export function receivingSilo(network,world,p){
 let best=null;
 for(let z=Math.round(p.z)-3;z<=Math.round(p.z)+3;z++)for(let x=Math.round(p.x)-3;x<=Math.round(p.x)+3;x++){
  const cell=world.idx(x,z),i=cell<0?undefined:network.owner(cell);
  if(i===undefined||network.nodes.get(i).type!=='silo')continue;
  const d=Math.hypot(p.x-x,p.z-z);if(d>=SILO_REACH)continue;
  const info=network.storageInfo(i),space=info.capacity-info.total;
  if(!best||(space>0)>(best.space>0)||(space>0)===(best.space>0)&&d<best.d)best={x,z,i,d,space};
 }
 return best;
}
export function createAgroLogistics(world,free=()=>true,saved=null){
 const nodes=new Map(),owners=new Map(),moves=new Map();
 const near=(i,d)=>{const p=world.coords(i),[x,z]=DIRECTIONS[d];return world.idx(p.x+x,p.z+z);};
 const side=(i,m)=>near(i,(m.dir+(m.flip?1:3))%4);
 const cells=(i,m)=>{
  if(m.type==='split'||m.type==='merge')return [i,side(i,m)];
  if(m.type==='silo'){const j=near(i,m.dir),k=side(i,m);return [i,j,k,k<0?-1:near(k,m.dir)];}
  return isLongMachine(m.type)?[i,near(i,m.dir)]:[i];
 };
 const owner=i=>owners.get(i),at=i=>nodes.get(owner(i)),exists=i=>owners.has(i);
 function claim(i,m){nodes.set(i,m);for(const j of cells(i,m)){owners.set(j,i);world.agroSolids.add(j);}}
 const check=(entries,loading=false)=>{
  const used=new Set();
  for(const [i,m] of entries)for(const j of cells(i,m)){
   if(j<0||j>=world.W*world.H||used.has(j)||exists(j))return fail('Célula ocupada ou fora do mapa.');
   if(!loading){
    const spot=free(j);
    if(spot!==true)return fail(typeof spot==='string'?spot:'Área indisponível: libere o terreno e evite plantações, estradas e obstáculos.');
   }
   used.add(j);
  }
  return {ok:true,entries,used:[...used]};
 };
 const direction=(a,b)=>DIRECTIONS.findIndex(([x,z])=>x===b.x-a.x&&z===b.z-a.z);
 const empty=(type,dir,flip=false)=>({type,dir,flip,item:null,turn:0,...(isProcessor(type)?{recipe:Object.keys(PROCESSING[type])[0],input:null,remaining:0}:isStorage(type)?{stock:{},filter:'all',enabled:true,cursor:0}:{})});
 function plan(type,points,dir=0,flip=false){
  if(!Object.hasOwn(LOGISTICS,type)||!validDir(dir)||!Array.isArray(points)||!points.length||points.length>256)return fail('Selecione o local da peça.');
  const ix=points.map(p=>world.idx(p.x,p.z));
  if(ix.some(i=>i<0))return fail('Fora do mapa.');
  if(type==='tunnel'){
   if(points.length!==2)return fail('Marque a entrada e a saída.');
   const [a,b]=points,dx=b.x-a.x,dz=b.z-a.z,n=Math.abs(dx)+Math.abs(dz);
   if(dx&&dz||n<2||n>6)return fail('Subterrânea: linha reta de 2 a 6 células.');
   const d=dx>0?0:dz>0?1:dx<0?2:3;
   return check([[ix[0],{...empty(type,d),role:'in',link:ix[1]}],[ix[1],{...empty(type,d),role:'out',link:ix[0]}]]);
  }
  if(type!=='belt'){
   if(ix.length!==1)return fail('Selecione uma célula.');
   return check([[ix[0],empty(type,dir,flip)]]);
  }
  const entries=[];
  for(let k=0;k<points.length;k++){
   const d=k+1<points.length?direction(points[k],points[k+1]):k?direction(points[k-1],points[k]):dir;
   if(!validDir(d))return fail('Trace uma linha contínua.');
   entries.push([ix[k],empty(type,d)]);
  }
  return check(entries);
 }
 // Com pay, a obra só acontece se o valor inteiro for pago; a peça guarda quanto
 // custou, para devolver o mesmo ao ser removida.
 function build(type,points,dir,flip,pay=null){
  const p=plan(type,points,dir,flip);if(!p.ok)return p;
  if(pay){
   if(!pay(buildCost(p.entries)))return fail('Saldo insuficiente.');
   for(const [,m] of p.entries)m.paid=BUILD_COST[m.type];
  }
  for(const [i,m] of p.entries)claim(i,m);return p;
 }
 const pieces=i=>{const id=owner(i),m=nodes.get(id);return !m?[]:m.type==='tunnel'?[id,m.link]:[id];};
 // Peças de saves antigos foram gratuitas e não devolvem nada.
 const refundOf=i=>pieces(i).reduce((n,j)=>n+(nodes.get(j).paid??0),0);
 function outputCell(i,m){return isLongMachine(m.type)?near(i,m.dir):i;}
 function outputs(i,m){if(m.type==='tunnel'&&m.role==='in')return [m.link];if(m.type==='split')return [near(i,m.dir),near(side(i,m),m.dir)];return [near(outputCell(i,m),m.dir)];}
 function accepts(raw,d,k){const m=at(raw);if(!m)return false;
  if(isProcessor(m.type))return raw===owner(raw)&&m.dir===d&&m.recipe===k;
  if(isStorage(m.type))return raw===owner(raw)&&m.dir===d&&storageAccepts(m,k)&&storageCount(m)<STORAGE[m.type];
  if(m.type==='tunnel')return m.role==='in'&&m.dir===d;
  if(m.type==='merge'||m.type==='split')return m.dir===d;return (m.dir+2)%4!==d;
 }
 function step(){
  moves.clear();
  // Process only previously accepted input. If the exit is full, keep the
  // completed work in the machine; no silent deletion or conversion.
  for(const m of nodes.values())if(isProcessor(m.type)&&m.input&&!m.item){
   if(m.remaining>0)m.remaining--;
   if(m.remaining===0){m.item=PROCESSING[m.type][m.recipe].output;m.input=null;}
  }
  // The silo/depot stages one product at the output only when enabled.
  // An occupied belt retains that unit without losing any stored volume.
  const keys=Object.keys(LOGISTICS_ITEMS);
  for(const m of nodes.values())if(isStorage(m.type)&&m.enabled&&!m.item){
   for(let j=0;j<keys.length;j++){const k=keys[(m.cursor+j)%keys.length];
    if((m.filter==='all'||m.filter===k)&&m.stock[k]>0){
     m.stock[k]--;m.item=k;m.cursor=(keys.indexOf(k)+1)%keys.length;break;
    }
   }
  }
  const occupied=new Set([...nodes].filter(([,m])=>isStorage(m.type)?storageCount(m)>=STORAGE[m.type]:isProcessor(m.type)?m.input:m.item).map(([i])=>i)),transfers=[];
  for(const [i,m] of nodes){
   if(!m.item||isStorage(m.type)&&!m.enabled)continue;
   const outs=outputs(i,m);
   for(let j=0;j<outs.length;j++){
    const lane=(j+m.turn)%outs.length,raw=outs[lane],target=owner(raw),n=nodes.get(target);
    if(!n||occupied.has(target))continue;
    const underground=m.type==='tunnel'&&m.role==='in';
    if(underground?!(n.role==='out'&&n.link===i):!accepts(raw,m.dir,m.item))continue;
    transfers.push({from:i,fromRaw:outputCell(i,m),to:target,raw,k:m.item,underground,lane});
    occupied.add(target);if(m.type==='split')m.turn=(lane+1)%2;
    break;
   }
  }
  for(const t of transfers){
   nodes.get(t.from).item=null;const n=nodes.get(t.to);
   if(isProcessor(n.type)){n.input=t.k;n.remaining=PROCESSING[n.type][n.recipe].ticks;}
   else if(isStorage(n.type)){n.stock[t.k]=(n.stock[t.k]??0)+1;}
   else{n.item=t.k;moves.set(t.to,t);}
  }
  return transfers.length;
 }
 function feed(i,k,take){
  const m=at(i);if(!m||!validItem(k))return false;
  if(isStorage(m.type))return store(i,k,1,take)===1;
  if(isProcessor(m.type)){
   if(m.input||k!==m.recipe||!take(k,1))return false;
   m.input=k;m.remaining=PROCESSING[m.type][k].ticks;return true;
  }
  if(m.item||!take(k,1))return false;m.item=k;moves.delete(owner(i));return true;
 }
 function take(i,receive){const m=at(i);if(!m?.item||!receive(m.item,1))return false;m.item=null;moves.delete(owner(i));return true;}
 function takeInput(i,receive){const m=at(i);if(!isProcessor(m?.type)||!m.input||!receive(m.input,1))return false;m.input=null;m.remaining=0;return true;}
 function setRecipe(i,k){const m=at(i);if(!isProcessor(m?.type)||!Object.hasOwn(PROCESSING[m.type],k)||m.input||m.item)return false;m.recipe=k;return true;}
 function storageInfo(i){
  const m=at(i);if(!m||!isStorage(m.type))return null;
  const stock={...m.stock};if(m.item)stock[m.item]=(stock[m.item]??0)+1;
  return {stock,total:storageCount(m),capacity:STORAGE[m.type],filter:m.filter,enabled:m.enabled};
 }
 function store(i,k,n,take){
  const m=at(i);if(!m||!isStorage(m.type)||!storageAccepts(m,k)||!quantity(n))return 0;
  const accepted=Math.min(n,STORAGE[m.type]-storageCount(m));
  if(!accepted||!take(k,accepted))return 0;
  m.stock[k]=(m.stock[k]??0)+accepted;return accepted;
 }
 function withdraw(i,k,n,receive){
  const m=at(i);if(!m||!isStorage(m.type)||!storageAccepts(m,k)||!quantity(n))return 0;
  const available=(m.stock[k]??0)+Number(m.item===k),taken=Math.min(n,available);
  if(!taken||!receive(k,taken))return 0;
  const fromStock=Math.min(taken,m.stock[k]??0);m.stock[k]=(m.stock[k]??0)-fromStock;
  if(taken>fromStock)m.item=null;
  return taken;
 }
 function setStorageExport(i,filter,enabled){
  const m=at(i);if(!m||!isStorage(m.type)||typeof enabled!=='boolean'||filter!=='all'&&!storageAccepts(m,filter))return false;
  if(m.item&&(!enabled||filter!=='all'&&m.item!==filter)){m.stock[m.item]=(m.stock[m.item]??0)+1;m.item=null;}
  m.filter=filter;m.enabled=enabled;return true;
 }
 function remove(i,refund=null){
  const id=owner(i),m=nodes.get(id);if(!m)return fail('Selecione uma estrutura.');
  const ids=m.type==='tunnel'?[id,m.link]:[id];
  if(ids.some(j=>{const n=nodes.get(j);return n?.item||n?.input||isStorage(n?.type)&&storageCount(n)>0;}))return fail('Recolha os materiais antes de remover.');
  const back=refundOf(i);
  if(refund&&back&&!refund(back))return fail('Não foi possível devolver o dinheiro.');
  const used=[];
  for(const j of ids){for(const k of cells(j,nodes.get(j))){owners.delete(k);world.agroSolids.delete(k);used.push(k);}nodes.delete(j);moves.delete(j);}
  return {ok:true,used,back};
 }
 // Mover e girar uma peça já construída. O conteúdo, a receita e os ajustes vão
 // junto; se o destino não serve, nada muda.
 function relocation(i,p,dir,flip){
  const id=owner(i),m=nodes.get(id),to=world.idx(p?.x,p?.z);
  if(!m)return fail('Selecione uma estrutura.');
  if(to<0||!validDir(dir))return fail('Fora do mapa.');
  if(m.type!=='tunnel')return {ok:true,ids:[id],entries:[[to,{...m,dir,flip:!!flip}]]};
  // O par subterrâneo anda junto, com o mesmo comprimento, a partir da entrada.
  const a=m.role==='in'?id:m.link,b=nodes.get(a).link,A=world.coords(a),B=world.coords(b);
  const n=Math.abs(A.x-B.x)+Math.abs(A.z-B.z),[dx,dz]=DIRECTIONS[dir],end=world.idx(p.x+dx*n,p.z+dz*n);
  if(end<0)return fail('Fora do mapa.');
  return {ok:true,ids:[a,b],entries:[[to,{...nodes.get(a),dir,link:end}],[end,{...nodes.get(b),dir,link:to}]]};
 }
 function planMove(i,p,dir,flip){
  const r=relocation(i,p,dir,flip);if(!r.ok)return r;
  const held=r.ids.flatMap(j=>cells(j,nodes.get(j)).map(c=>[c,j]));
  for(const [c] of held){owners.delete(c);world.agroSolids.delete(c);}
  const out=check(r.entries);
  for(const [c,j] of held){owners.set(c,j);world.agroSolids.add(c);}
  return out.ok?{...out,ids:r.ids,left:held.map(([c])=>c)}:out;
 }
 function move(i,p,dir,flip){
  const out=planMove(i,p,dir,flip);if(!out.ok)return out;
  for(const c of out.left){owners.delete(c);world.agroSolids.delete(c);}
  for(const j of out.ids)nodes.delete(j);
  for(const [k,t] of moves)if(out.ids.includes(k)||out.ids.includes(t.from))moves.delete(k);
  for(const [j,m] of out.entries)claim(j,m);
  return {...out,used:[...new Set([...out.left,...out.used])]};
 }
 function curve(i,m){if(m.type!=='belt')return 0;const inputs=[];
  for(let d=0;d<4;d++){if(d===m.dir)continue;const raw=near(i,d),n=at(raw),j=owner(raw);if(n&&n.dir===(d+2)%4&&!(n.type==='tunnel'&&n.role==='in')&&outputs(j,n).includes(i))inputs.push(d);}
  if(inputs.length!==1)return 0;const r=(inputs[0]-m.dir+4)%4;return r===1?1:r===3?-1:0;
 }
 if(saved!=null){
  if(saved.version!==1||!Array.isArray(saved.nodes)||saved.nodes.length>world.W*world.H)throw Error('Logística inválida.');
  const entries=saved.nodes.map(row=>{
   if(Array.isArray(row)&&row[1]&&Object.hasOwn(row[1],'paid')){
    // Um valor adulterado nunca devolve mais do que a peça custa.
    const {paid,...m}=row[1],top=BUILD_COST[m.type];
    row=[row[0],Number.isSafeInteger(paid)&&paid>0&&top?{...m,paid:Math.min(paid,top)}:m];
   }
   if(!Array.isArray(row)||row.length!==2)throw Error('Peça inválida.');
   const [i,m]=row;
   if(!Number.isInteger(i)||!m||!Object.hasOwn(LOGISTICS,m.type)||!validDir(m.dir)||typeof m.flip!=='boolean'||![0,1].includes(m.turn)||m.item!==null&&!validItem(m.item))throw Error('Peça inválida.');
   if(isProcessor(m.type)){
    const recipe=PROCESSING[m.type][m.recipe];
    if(!recipe||m.item!==null&&m.item!==recipe.output||m.input!==null&&m.input!==m.recipe||!Number.isInteger(m.remaining)||m.remaining<0||m.remaining>recipe.ticks||(m.input===null&&m.remaining!==0))throw Error('Processamento inválido.');
   }
   if(isStorage(m.type)){
    if(!m.stock||typeof m.stock!=='object'||Array.isArray(m.stock)||!Object.entries(m.stock).every(([k,v])=>storageAccepts(m,k)&&Number.isSafeInteger(v)&&v>=0)||storageCount(m)>STORAGE[m.type]||m.item!==null&&!storageAccepts(m,m.item)||typeof m.enabled!=='boolean'||m.filter!=='all'&&!storageAccepts(m,m.filter)||!Number.isInteger(m.cursor)||m.cursor<0||m.cursor>=Object.keys(LOGISTICS_ITEMS).length)throw Error('Estoque logístico inválido.');
    return [i,{...m,stock:{...m.stock}}];
   }
   return [i,{...m}];
  });
  const valid=check(entries,true),by=new Map(entries);
  if(!valid.ok)throw Error(valid.reason);
  for(const [i,m] of entries)if(m.type==='tunnel'){
   const other=by.get(m.link),a=world.coords(i),b=world.coords(m.link),d=Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
   if(!['in','out'].includes(m.role)||!other||other.type!=='tunnel'||other.link!==i||other.dir!==m.dir||other.role===(m.role)||d<2||d>6||a.x!==b.x&&a.z!==b.z||near(i,m.role==='in'?m.dir:(m.dir+2)%4)!==world.idx(a.x+Math.sign(b.x-a.x),a.z+Math.sign(b.z-a.z)))throw Error('Par subterrâneo inválido.');
  }
  for(const [i,m] of entries)claim(i,m);
 }
 return {nodes,owners,moves,at,owner,exists,near,side,plan,build,remove,refundOf,planMove,move,step,feed,take,takeInput,setRecipe,storageInfo,store,withdraw,setStorageExport,outputCell,curve,snapshot:()=>({version:1,nodes:[...nodes].map(([i,m])=>[i,{...m,...(isStorage(m.type)?{stock:{...m.stock}}:{})}])})};
}
