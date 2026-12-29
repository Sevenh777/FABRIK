// Posições guiadas do treinamento (documento 11, seção 5): cada partida tem um mapa próprio.
// Só lê o núcleo. Nada é construído, cobrado nem reservado.
import {planBeltRoute} from './belt-route-001.js?v=006';

const steps=[[1,0],[0,1],[-1,0],[0,-1]];
// Célula de saída da mineradora 2 × 2, por direção.
const minePorts=[[2,0],[0,2],[-1,0],[0,-1]];
export const positionRules={
 region:4,       // região Inicial
 saleCells:7,    // percurso mínimo até a Expedição: depósito, esteiras e, depois, a montadora
 beltCells:3,    // esteiras entre a mineradora e a fornalha
 freeOre:2,      // células da jazida que continuam livres para a coleta manual
 searches:16,    // rotas calculadas, no máximo, por consulta
 nearOre:12,     // plano B: distância máxima da jazida
 storeCells:2,   // plano B: esteiras entre a fornalha e o depósito
 nearStore:6,    // plano B: distância máxima do depósito
};
const miner=(c,m)=>(m?.type==='mine'||m?.type==='electricmine')&&c.deposits[m.depositId]?.k==='iron';
const expedition=c=>c.grid.findIndex((m,i)=>m?.type==='shiplarge'&&c.regionAt(i)?.id===positionRules.region);
const fits=(c,type,p,dir)=>c.idx(p.x,p.z)>=0&&c.plan(type,p.x,p.z,dir,false,-2).ok;
const home=(c,p)=>c.regionAt(c.idx(p.x,p.z))?.id===positionRules.region;

// Percurso de esteiras comuns de start até end, sem subterrânea, como a ferramenta Esteira o faria.
// goal: máquina de destino, incluída no fim. busy: células que devem ficar livres.
// clear: ignora as esteiras do jogador. null: não há caminho. O núcleo não muda.
export function beltPath(c,start,end,{goal=null,busy=[],clear=false}={}){
 const belt=i=>c.grid[i]?.type==='belt',grid=c.grid.map(m=>m?.type==='belt'?clear?null:{type:'reserved'}:m);
 for(const p of busy)grid[c.idx(p.x,p.z)]??={type:'reserved'};
 const plan=(type,x,z,dir,flip)=>clear&&belt(c.idx(x,z))?{ok:true}:c.plan(type,x,z,dir,flip,-2);
 const free=p=>c.idx(p.x,p.z)>=0&&!grid[c.idx(p.x,p.z)]&&plan('belt',p.x,p.z,0,false).ok;
 if(!free(start))return null;
 if(goal===null&&start.x===end.x&&start.z===end.z)return [start];
 const path=planBeltRoute({...c,grid,plan,previewBeltPath:()=>({ok:false})},[start],end,true),last=path.at(-1);
 if(goal===null?last.x!==end.x||last.z!==end.z:c.inspectAt(last.x,last.z)?.index!==goal)return null;
 return path.every((p,i)=>(goal!==null&&i===path.length-1||free(p))&&(!i||Math.abs(p.x-path[i-1].x)+Math.abs(p.z-path[i-1].z)===1))?path:null;
}
// Mineradoras possíveis: a que o jogador já construiu ou, na falta dela, cada encaixe na jazida.
function mines(c){
 const built=[];
 c.grid.forEach((m,i)=>{if(miner(c,m)&&c.unlocked(i))built.push({...c.coords(i),dir:m.dir,built:true});});
 if(built.length)return built;
 const list=[];
 for(const d of c.deposits){
  if(d.k!=='iron'||!d.n||!d.cells.some(i=>home(c,c.coords(i))))continue;
  const seen=new Set();
  for(const i of d.cells)for(const [dx,dz] of [[0,0],[-1,0],[0,-1],[-1,-1]]){
   const p=c.coords(i),x=p.x+dx,z=p.z+dz,key=x+','+z;
   if(seen.has(key))continue;seen.add(key);
   // Numa borda com outra jazida, a mineradora poderia extrair o recurso errado.
   for(let dir=0;dir<4;dir++){const p=c.plan('mine',x,z,dir,false,-2);if(p.ok&&c.deposits[p.depositId].k==='iron')list.push({x,z,dir});}
  }
 }
 return list;
}
const body=m=>[[0,0],[1,0],[0,1],[1,1]].map(([dx,dz])=>({x:m.x+dx,z:m.z+dz}));

// Mineradora, esteira e fornalha em linha reta, com a menor rota até a Expedição que ainda deixa
// espaço para o depósito e a montadora. Só com rotas curtas, vale a mais longa delas.
// route null: o mapa não tem caminho até ela (plano B). null: nem a fornalha coube.
export function guidedPlan(c){
 const ship=expedition(c),end=ship<0?null:c.coords(ship),options=[];
 for(const m of mines(c)){
  const [px,pz]=minePorts[m.dir],[dx,dz]=steps[m.dir],feed=[];
  for(let n=0;n<positionRules.beltCells;n++)feed.push({x:m.x+px+n*dx,z:m.z+pz+n*dz});
  const at={x:feed.at(-1).x+dx,z:feed.at(-1).z+dz};
  if(!feed.every(p=>fits(c,'belt',p,m.dir))||!fits(c,'furnace',at,0))continue;
  const f=c.idx(at.x,at.z);if(c.land[f]!==null)continue;
  const busy=[...body(m),...feed,at],taken=new Set(busy.map(p=>c.idx(p.x,p.z)));
  if(!m.built&&!keepsOre(c,taken))continue;
  for(let dir=0;dir<4;dir++){
   if(dir===(m.dir+2)%4)continue; // a saída não pode ficar virada para a esteira que chega
   const exit={x:at.x+steps[dir][0],z:at.z+steps[dir][1]};
   if(taken.has(c.idx(exit.x,exit.z))||!fits(c,'belt',exit,dir))continue;
   options.push({mine:m,feed,furnace:{...at,dir},exit,busy,least:end?Math.max(0,Math.abs(exit.x-end.x)+Math.abs(exit.z-end.z)-4):0});
  }
 }
 const cost=n=>n<positionRules.saleCells?1000-n:n;
 options.sort((a,b)=>cost(a.least)-cost(b.least));
 let best=null,left=positionRules.searches;
 for(const o of end?options:[]){
  if(best&&cost(o.least)>=cost(best.route.length)||left--<=0)break;
  const route=beltPath(c,o.exit,end,{goal:ship,busy:o.busy})?.slice(0,-1);
  if(route&&(!best||cost(route.length)<cost(best.route.length)))best={...o,route};
 }
 const {mine,feed,furnace,route=null}=best||options[0]||{};
 return furnace?{mine,feed,furnace,route}:loose(c);
}
// Sem lugar para a linha: só a fornalha, em chão livre perto do ferro, com a saída desimpedida.
function loose(c){
 let best=null;
 for(const d of c.deposits){
  if(d.k!=='iron'||!d.n)continue;
  const o=c.coords(d.cells[0]),r=positionRules.nearOre;
  if(!home(c,o))continue;
  for(let z=o.z-r;z<=o.z+r;z++)for(let x=o.x-r;x<=o.x+r;x++)for(let dir=0;dir<4;dir++){
   const i=c.idx(x,z),[dx,dz]=steps[dir],far=Math.abs(x-o.x)+Math.abs(z-o.z);
   if(i<0||c.land[i]!==null||best&&far>=best.far||!fits(c,'furnace',{x,z},dir)||!fits(c,'belt',{x:x+dx,z:z+dz},dir))continue;
   best={far,furnace:{x,z,dir}};
  }
 }
 return best&&{mine:null,feed:[],furnace:best.furnace,route:null};
}

// Fornalha já construída: a mineradora com a linha mais curta até ela. null: nenhuma alcança.
export function minePlace(c,furnace,keep=[]){
 const f=c.inspectAt(furnace.x,furnace.z),[dx,dz]=steps[f.dir],front=[{x:furnace.x+dx,z:furnace.z+dz},...keep],options=[];
 for(const m of mines(c)){
  if(m.built)continue;
  const [px,pz]=minePorts[m.dir],exit={x:m.x+px,z:m.z+pz},cells=body(m),taken=new Set(cells.map(p=>c.idx(p.x,p.z)));
  if(front.some(p=>taken.has(c.idx(p.x,p.z)))||!fits(c,'belt',exit,m.dir)||!keepsOre(c,taken))continue;
  options.push({m,exit,cells,least:Math.abs(exit.x-furnace.x)+Math.abs(exit.z-furnace.z)});
 }
 // Uma célula a mais evita que as duas máquinas fiquem coladas, sem espaço para ver a esteira.
 const cost=n=>n<positionRules.beltCells?2*positionRules.beltCells-n:n;
 options.sort((a,b)=>cost(a.least)-cost(b.least));
 let best=null,left=positionRules.searches;
 for(const o of options){
  if(best&&cost(o.least)>=best.cost||left--<=0)break;
  const path=beltPath(c,o.exit,furnace,{goal:f.index,busy:[...o.cells,...front]});
  if(path&&(!best||cost(path.length-1)<best.cost))best={cost:cost(path.length-1),mine:{x:o.m.x,z:o.m.z,dir:o.m.dir},feed:path.slice(0,-1)};
 }
 return best&&{mine:best.mine,feed:best.feed};
}
// Plano B: depósito em frente à saída da fornalha ou, sem espaço, o mais próximo que ela alcança.
export function storagePlace(c,furnace,dir){
 const [dx,dz]=steps[dir],exit={x:furnace.x+dx,z:furnace.z+dz},n=positionRules.storeCells,r=positionRules.nearStore,options=[];
 for(let z=-r;z<=r;z++)for(let x=-r;x<=r;x++)for(let d=0;d<4;d++){
  const at={x:exit.x+x,z:exit.z+z,dir:d},end={x:at.x-steps[d][0],z:at.z-steps[d][1]},i=c.idx(at.x,at.z);
  if(i<0||c.land[i]!==null||!fits(c,'storage',at,d))continue;
  const length=Math.abs(end.x-exit.x)+Math.abs(end.z-exit.z)+1;
  options.push({at,end,cost:Math.abs(length-n)*4+(d===dir?0:2)+(Math.abs(x*dz)+Math.abs(z*dx))});
 }
 options.sort((a,b)=>a.cost-b.cost);
 for(const o of options.slice(0,positionRules.searches)){
  const path=beltPath(c,exit,o.end,{busy:[o.at]});

  if(path)return {...o.at,path:[{x:furnace.x,z:furnace.z},...path,{x:o.at.x,z:o.at.z}]};
 }
 return null;
}
// Sobra jazida de ferro para a coleta manual?
const keepsOre=(c,taken)=>!c.deposits.some(d=>d.k==='iron'&&d.cells.some(i=>taken.has(i))&&d.cells.filter(i=>!taken.has(i)&&!c.grid[i]).length<positionRules.freeOre);

const spot=p=>!!p&&[p.x,p.z].every(Number.isInteger);
const facing=p=>spot(p)&&Number.isInteger(p.dir)&&p.dir>=0&&p.dir<4;
const wellFormed=(c,p)=>!!p&&typeof p==='object'&&facing(p.furnace)&&(p.mine===null||facing(p.mine))&&[p.feed,p.route??[]].every(l=>Array.isArray(l)&&l.length<=256&&l.every(spot))&&
 [p.furnace,...(p.mine?[p.mine]:[]),...p.feed,...p.route??[]].every(q=>c.idx(q.x,q.z)>=0);
// O lugar da fornalha e o corredor dela continuam livres? Veículos de passagem não contam.
const open=(c,p)=>[p.furnace,...p.feed,...p.route??[]].every(q=>!c.grid[c.idx(q.x,q.z)]||c.grid[c.idx(q.x,q.z)].type==='belt'&&q!==p.furnace)&&
 (!p.mine||body(p.mine).every(q=>{const m=c.inspectAt(q.x,q.z);return !m||miner(c,m)&&m.position.x===p.mine.x&&m.position.z===p.mine.z&&m.dir===p.mine.dir;}));

// Guarda a posição escolhida e só procura outra se o jogador ocupar o lugar.
export function createGuide(saved){
 let plan=saved??null,core=null,failed=-1;
 return {
  get(c){
   if(core!==c){if(core)plan=null;core=c;failed=-1;}
   if(plan&&wellFormed(c,plan)&&open(c,plan))return plan;
   // Sem posição possível, só vale procurar de novo quando o número de estruturas mudar.
   const built=c.grid.reduce((n,m)=>n+!!m,0);
   if(!plan&&failed===built)return null;
   plan=guidedPlan(c);failed=plan?-1:built;
   return plan;
  },
  // Fornalha pronta: mantém a mineradora do plano gravado e recalcula só se ela não couber mais.
  mine(c,furnace){
   if(core!==c){if(core)plan=null;core=c;failed=-1;}
   const same=plan&&wellFormed(c,plan)&&plan.furnace.x===furnace.x&&plan.furnace.z===furnace.z,f=c.inspectAt(furnace.x,furnace.z);
   if(same&&plan.mine){
    const {mine:m}=plan,at=c.plan('mine',m.x,m.z,m.dir,false,-2),[px,pz]=minePorts[m.dir];
    const path=at.ok&&c.deposits[at.depositId]?.k==='iron'&&beltPath(c,{x:m.x+px,z:m.z+pz},furnace,{goal:f.index,busy:body(m)});
    if(path)return {...m,path};
   }
   const found=minePlace(c,furnace,same?plan.route??[]:[]);
   if(!found)return null;
   plan={mine:found.mine,feed:found.feed,furnace:{x:furnace.x,z:furnace.z,dir:f.dir},route:same?plan.route??null:null};
   return {...found.mine,path:[...found.feed,{x:furnace.x,z:furnace.z}]};
  },
  reset(){plan=null;failed=-1;},
  save:()=>plan?structuredClone(plan):undefined,
 };
}
