// Agro logistics only: same footprint, direction and 2–6 cell tunnel convention
// as FABRIK 3D. No factory recipes, economy or industrial simulation imported.
import {CROPS} from './crop-stages-001.js?v=003';
export const LOGISTICS=Object.freeze({belt:'Esteira comum',split:'Divisor',merge:'Combinador',tunnel:'Esteira subterrânea'});
export const DIRECTIONS=Object.freeze([[1,0],[0,1],[-1,0],[0,-1]]);
const validDir=d=>Number.isInteger(d)&&d>=0&&d<4;
const crop=k=>Object.hasOwn(CROPS,k);
const fail=reason=>({ok:false,reason});
export function createAgroLogistics(world,free=()=>true,saved=null){
 const nodes=new Map(),owners=new Map(),moves=new Map();
 const near=(i,d)=>{const p=world.coords(i),[x,z]=DIRECTIONS[d];return world.idx(p.x+x,p.z+z);};
 const side=(i,m)=>near(i,(m.dir+(m.flip?1:3))%4);
 const cells=(i,m)=>m.type==='split'||m.type==='merge'?[i,side(i,m)]:[i];
 const owner=i=>owners.get(i),at=i=>nodes.get(owner(i)),exists=i=>owners.has(i);
 function claim(i,m){nodes.set(i,m);for(const j of cells(i,m)){owners.set(j,i);world.agroSolids.add(j);}}
 const check=(entries,loading=false)=>{
  const used=new Set();
  for(const [i,m] of entries)for(const j of cells(i,m)){
   if(j<0||j>=world.W*world.H||used.has(j)||exists(j))return fail('Célula ocupada ou fora do mapa.');
   if(!loading&&!free(j))return fail('Área indisponível: libere o terreno e evite plantações, estradas e obstáculos.');
   used.add(j);
  }
  return {ok:true,entries,used:[...used]};
 };
 const direction=(a,b)=>DIRECTIONS.findIndex(([x,z])=>x===b.x-a.x&&z===b.z-a.z);
 const empty=(type,dir,flip=false)=>({type,dir,flip,item:null,turn:0});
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
 function build(type,points,dir,flip){const p=plan(type,points,dir,flip);if(p.ok)for(const [i,m] of p.entries)claim(i,m);return p;}
 function outputs(i,m){if(m.type==='tunnel'&&m.role==='in')return [m.link];if(m.type==='split')return [near(i,m.dir),near(side(i,m),m.dir)];return [near(i,m.dir)];}
 function accepts(raw,d){const m=at(raw);if(!m)return false;if(m.type==='tunnel')return m.role==='in'&&m.dir===d;if(m.type==='merge'||m.type==='split')return m.dir===d;return (m.dir+2)%4!==d;}
 function step(){
  moves.clear();
  // Snapshot occupancy prevents a unit from travelling multiple cells in a tick.
  const occupied=new Set([...nodes].filter(([,m])=>m.item).map(([i])=>i));
  const transfers=[];
  for(const [i,m] of nodes){
   if(!m.item)continue;
   const outs=outputs(i,m);
   for(let j=0;j<outs.length;j++){
    const lane=(j+m.turn)%outs.length,raw=outs[lane],target=owner(raw),n=nodes.get(target);
    if(!n||occupied.has(target))continue;
    const underground=m.type==='tunnel'&&m.role==='in';
    if(underground?!(n.role==='out'&&n.link===i):!accepts(raw,m.dir))continue;
    transfers.push({from:i,to:target,raw,k:m.item,underground,lane});occupied.add(target);
    if(m.type==='split')m.turn=(lane+1)%2;
    break;
   }
  }
  for(const t of transfers){nodes.get(t.from).item=null;nodes.get(t.to).item=t.k;moves.set(t.to,t);}
  return transfers.length;
 }
 function feed(i,k,take){const m=at(i);if(!m||m.item||!crop(k)||!take(k,1))return false;m.item=k;moves.delete(owner(i));return true;}
 function take(i,receive){const m=at(i);if(!m?.item||!receive(m.item,1))return false;m.item=null;moves.delete(owner(i));return true;}
 function remove(i){
  const id=owner(i),m=nodes.get(id);if(!m)return fail('Selecione uma estrutura.');
  const ids=m.type==='tunnel'?[id,m.link]:[id];
  if(ids.some(j=>nodes.get(j)?.item))return fail('Recolha os materiais antes de remover.');
  const used=[];
  for(const j of ids){for(const k of cells(j,nodes.get(j))){owners.delete(k);world.agroSolids.delete(k);used.push(k);}nodes.delete(j);moves.delete(j);}
  return {ok:true,used};
 }
 function curve(i,m){if(m.type!=='belt')return 0;const inputs=[];
  for(let d=0;d<4;d++){if(d===m.dir)continue;const raw=near(i,d),n=at(raw),j=owner(raw);if(n&&n.dir===(d+2)%4&&!(n.type==='tunnel'&&n.role==='in')&&outputs(j,n).includes(i))inputs.push(d);}
  if(inputs.length!==1)return 0;const r=(inputs[0]-m.dir+4)%4;return r===1?1:r===3?-1:0;
 }
 if(saved!=null){
  if(saved.version!==1||!Array.isArray(saved.nodes)||saved.nodes.length>world.W*world.H)throw Error('Logística inválida.');
  const entries=saved.nodes.map(row=>{
   if(!Array.isArray(row)||row.length!==2)throw Error('Peça inválida.');
   const [i,m]=row;
   if(!Number.isInteger(i)||!m||!Object.hasOwn(LOGISTICS,m.type)||!validDir(m.dir)||typeof m.flip!=='boolean'||![0,1].includes(m.turn)||m.item!==null&&!crop(m.item))throw Error('Peça inválida.');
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
 return {nodes,owners,moves,at,owner,exists,near,side,plan,build,remove,step,feed,take,curve,snapshot:()=>({version:1,nodes:[...nodes].map(([i,m])=>[i,{...m}])})};
}
