// Planeja só a prévia. A simulação continua responsável por validar e cobrar o lote.
const steps=[[1,0],[0,1],[-1,0],[0,-1]];
const same=(a,b)=>a.x===b.x&&a.z===b.z;
const distance=(a,b)=>Math.abs(a.x-b.x)+Math.abs(a.z-b.z);
const limit=256;

function direct(start,end,straight){
 const path=[start],p={...start};
 const axes=Math.abs(end.x-p.x)>=Math.abs(end.z-p.z)?['x','z']:['z','x'];
 for(const axis of axes){
  while(p[axis]!==end[axis]){
   p[axis]+=Math.sign(end[axis]-p[axis]);
   path.push({...p});
  }
  if(straight)break;
 }
 return path;
}

// Uma máquina pode ocupar várias casas. Só as faces aceitas pela simulação
// podem ser extremos da linha, mesmo quando o toque caiu no meio da máquina.
function terminals(core,p,source){
 const {grid,idx,coords}=core,first=idx(p.x,p.z);
 const owner=i=>grid[i]?.type==='part'?grid[i].owner:i;
 if(!grid[first]||grid[first].type==='belt')return [first];
 const root=owner(first),seen=new Set([first]),ports=[];
 for(const i of seen){
  const {x,z}=coords(i);
  for(let d=0;d<4;d++){
   const j=idx(x+steps[d][0],z+steps[d][1]);
   if(j<0)continue;
   if(owner(j)===root)seen.add(j);
   else if(source?core.canConnectOutput(i,d):core.canConnectInput(i,(d+2)%4)){
    if(!ports.includes(i))ports.push(i);
   }
  }
 }
 return ports;
}

// A* com desempate por curvas e proximidade. Não depende da frequência dos
// eventos de toque. O orçamento evita varrer o mapa inteiro a cada movimento.
function search(core,start,end,fixed){
 const {grid,idx,coords}=core;
 const starts=fixed.length?[idx(start.x,start.z)]:terminals(core,start,true);
 const goals=terminals(core,end,false);
 if(!starts.length||!goals.length)return null;
 const targets=goals.map(coords),closed=new Set(fixed.map(p=>idx(p.x,p.z)));
 const intake=i=>core.publicRoads?.vertice?.inputs.has(i)||core.publicRoads?.infin?.inputs.has(i)||core.publicRoads?.nexus?.inputs.has(i)||core.publicRoads?.atlas?.inputs.has(i);
 const canPlace=i=>grid[i]||intake(i)||core.plan('belt',i%core.W,Math.floor(i/core.W)).ok;
 if(!canPlace(idx(start.x,start.z))||!canPlace(idx(end.x,end.z)))return null;
 const best=new Map(),open=[];
 const before=(a,b)=>a.score!==b.score?a.score<b.score:
  a.turns!==b.turns?a.turns<b.turns:a.left<b.left;
 function push(i,parent,dir){
  const length=parent?parent.length+1:1;
  const turns=parent?parent.turns+Number(parent.dir>=0&&dir!==parent.dir):0;
  const old=best.get(i);
  if(old&&(old.length<length||old.length===length&&old.turns<=turns))return;
  const p=coords(i);
  let left=Infinity;
  for(const q of targets)left=Math.min(left,distance(p,q));
  if(length+left+fixed.length>limit)return;
  const node={i,p,parent,dir,length,turns,left,score:length+left};
  best.set(i,node);
  let k=open.length;
  while(k){
   const up=(k-1)>>1;
   if(!before(node,open[up]))break;
   open[k]=open[up];k=up;
  }
  open[k]=node;
 }
 function pop(){
  const first=open[0],last=open.pop();
  if(open.length){
   let k=0;
   while(2*k+1<open.length){
    let child=2*k+1;
    if(child+1<open.length&&before(open[child+1],open[child]))child++;
    if(!before(open[child],last))break;
    open[k]=open[child];k=child;
   }
   open[k]=last;
  }
  return first;
 }
 for(const i of starts)if(!closed.has(i))push(i,null,-1);
 let budget=4096;
 while(open.length&&budget-->0){
  const node=pop(),{i,p}=node;
  if(closed.has(i)||best.get(i)!==node)continue;
  if(!node.left){
   const path=[];
   for(let n=node;n;n=n.parent)path.push(n.p);
   return path.reverse();
  }
  closed.add(i);
  const horizontal=Math.abs(end.x-p.x)>=Math.abs(end.z-p.z);
  for(const d of horizontal?[0,2,1,3]:[1,3,0,2]){
   const j=idx(p.x+steps[d][0],p.z+steps[d][1]);
   if(j<0||closed.has(j))continue;
   if(grid[i]&&!core.canConnectOutput(i,d))continue;
   if(intake(j)){if(!goals.includes(j)||!core.canConnectInput(j,d))continue;}
   else if(grid[j]){
    if(grid[j].type!=='belt'&&!goals.includes(j))continue;
    if(!core.canConnectInput(j,d))continue;
   }else if(!canPlace(j))continue;
   push(j,node,d);
  }
 }
 return null;
}

export function planBeltRoute(core,prefix,end,automatic=true){
 const at=prefix.findIndex(p=>same(p,end));
 if(at>=0)return prefix.slice(0,at+1);
 if(!prefix.length)return [end];
 if(prefix.length>limit)return prefix;
 const start=prefix.at(-1),fixed=prefix.slice(0,-1);
 // Se não houver desvio, mostrar o trecho bloqueado em vermelho, sem
 // encurtá-lo nem construir parcialmente. A prévia do núcleo explica o motivo.
 const candidate=fixed.concat(direct(start,end,!automatic));
 if(automatic){const check=core.previewBeltPath(candidate);if(check.ok&&check.tunnels?.length)return candidate;}
 const leg=automatic?search(core,start,end,fixed):null;
 const path=leg||direct(start,end,!automatic);
 return fixed.concat(path);
}
