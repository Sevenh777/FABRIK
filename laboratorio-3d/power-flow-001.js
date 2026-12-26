// Fluxo de potência em um trecho conectado: quanto passa por cada poste, sem perdas.
// Vértices com limite são postes, torres e subestações; o limite vale para tudo que passa por
// eles, inclusive o consumo do próprio setor. Fontes vizinhas formam um barramento sem limite.
// É um fluxo máximo (Dinic): caminhos paralelos somam só a capacidade própria de cada poste.
const TINY=1e-9;

// caps[v]: limite do vértice (Infinity no barramento). edges: pares de vértices ligados por cabo.
export function createFlow(caps,edges){
 const n=caps.length,S=2*n,Z=S+1,size=2*n+2,adj=Array.from({length:size},()=>[]),to=[];let left=[],full=[];
 const arc=(a,b)=>{const e=to.length;to.push(b,a);left.push(0,0);full.push(0,0);adj[a].push(e);adj[b].push(e+1);return e;};
 const through=[],supply=[],drain=[],cables=[];
 for(let v=0;v<n;v++){through.push(arc(2*v,2*v+1));supply.push(arc(S,2*v));drain.push(arc(2*v+1,Z));}
 for(const [a,b] of edges)cables.push(arc(2*a+1,2*b),arc(2*b+1,2*a));
 const level=new Int32Array(size),next=new Int32Array(size),queue=new Int32Array(size),seen=new Int32Array(size),via=new Int32Array(size);
 let mark=0,log=[]; // log: alterações de raise, para desfazer
 const set=(e,cap)=>{left[e]+=cap-full[e];full[e]=cap;}; // muda o limite sem desfazer o fluxo
 const used=e=>left[e+1];
 function levels(){
  level.fill(-1);level[S]=0;queue[0]=S;let head=0,tail=1;
  while(head<tail){const a=queue[head++];for(const e of adj[a])if(left[e]>TINY&&level[to[e]]<0){level[to[e]]=level[a]+1;queue[tail++]=to[e];}}
  return level[Z]>=0;
 }
 function push(a,limit){
  if(a===Z)return limit;
  let sent=0;
  for(;next[a]<adj[a].length;next[a]++){
   const e=adj[a][next[a]],b=to[e];
   if(left[e]>TINY&&level[b]===level[a]+1){
    const got=push(b,Math.min(limit-sent,left[e]));
    if(got>0){left[e]-=got;left[e^1]+=got;sent+=got;if(limit-sent<=TINY)return sent;}
   }
  }
  return sent;
 }
 return {
  reset(){left.fill(0);full.fill(0);for(const e of cables)set(e,Infinity);},
  // Infinity-Infinity não existe: limites infinitos só são definidos logo após reset().
  setThrough:(v,cap)=>set(through[v],cap),setSupply:(v,cap)=>set(supply[v],cap),setDrain:(v,cap)=>set(drain[v],cap),
  // Devolve quanto passou a mais.
  run(){let sent=0;while(levels()){next.fill(0);sent+=push(S,Infinity);}return sent;},
  save:()=>[left.slice(),full.slice()],
  restore([l,f]){left=l;full=f;},
  // Com o fluxo já no máximo, pede mais kw no vértice v e devolve quanto coube. Procura a energia a
  // partir dele, então só percorre a vizinhança.
  raise(v,kw){
   set(drain[v],full[drain[v]]+kw);log.push([drain[v],0,kw]);
   const end=2*v+1;let got=0;
   while(kw-got>TINY){
    mark++;seen[end]=mark;queue[0]=end;let found=false;
    for(let head=0,tail=1;head<tail&&!found;head++){
     const b=queue[head];
     for(const e of adj[b]){
      const a=to[e];if(a===Z||seen[a]===mark||left[e^1]<=TINY)continue;
      seen[a]=mark;via[a]=e^1;if(a===S){found=true;break;}
      queue[tail++]=a;
     }
    }
    if(!found)break;
    let n=kw-got;for(let a=S;a!==end;a=to[via[a]])n=Math.min(n,left[via[a]]);
    for(let a=S;a!==end;a=to[via[a]]){left[via[a]]-=n;left[via[a]^1]+=n;log.push([via[a],n,0]);}
    left[drain[v]]-=n;left[drain[v]+1]+=n;log.push([drain[v],n,0]);got+=n;
   }
   return got;
  },
  // Desfaz tudo o que raise mudou desde begin.
  begin(){log=[];},
  rollback(){for(const [e,n,kw] of log.reverse()){left[e]+=n-kw;left[e^1]-=n;full[e]-=kw;}log=[];},
  throughput:v=>used(through[v]),supplied:v=>used(supply[v]),drained:v=>used(drain[v]),
  // Vértices que ainda poderiam levar energia a uma demanda não atendida: o menor setor que
  // precisa ser desligado. [entrada, saída]; só a saída marcada = é o gargalo.
  starving(unmet){
   const seen=new Uint8Array(size);let tail=0;
   for(const v of unmet){seen[2*v+1]=1;queue[tail++]=2*v+1;}
   for(let head=0;head<tail;head++){const b=queue[head];for(const e of adj[b]){const a=to[e];if(a!==S&&a!==Z&&!seen[a]&&left[e^1]>TINY){seen[a]=1;queue[tail++]=a;}}}
   return v=>[!!seen[2*v],!!seen[2*v+1]];
  },
 };
}
