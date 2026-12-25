// Posições guiadas do treinamento (documento 11, seção 5): cada partida tem um mapa próprio.
// Só lê o núcleo. Nada é construído, cobrado nem reservado.
import {planBeltRoute} from './belt-route-001.js?v=006';

const steps=[[1,0],[0,1],[-1,0],[0,-1]];
// Célula de saída da mineradora 2 × 2, por direção.
const minePorts=[[2,0],[0,2],[-1,0],[0,-1]];
export const positionRules={
 region:4,       // região Inicial
 beltCells:3,    // esteiras entre a mineradora e a fornalha
 freeOre:2,      // células da jazida que continuam livres para a coleta manual
 searches:16,    // rotas calculadas, no máximo, por consulta
 nearOre:12,     // plano B: distância máxima da jazida
};
const miner=(c,m)=>(m?.type==='mine'||m?.type==='electricmine')&&c.deposits[m.depositId]?.k==='iron';
const expedition=c=>c.grid.findIndex((m,i)=>m?.type==='shiplarge'&&c.regionAt(i)?.id===positionRules.region);
const fits=(c,type,p,dir)=>c.idx(p.x,p.z)>=0&&c.plan(type,p.x,p.z,dir,false,-2).ok;
const home=(c,p)=>c.regionAt(c.idx(p.x,p.z))?.id===positionRules.region;

// O mapa como ficaria com as células dadas ocupadas. O núcleo não muda.
function imagine(c,cells){
 const grid=c.grid.slice();
 for(const p of cells)grid[c.idx(p.x,p.z)]={type:'reserved'};
 return {...c,grid,plan:(type,x,z,dir,flip)=>c.plan(type,x,z,dir,flip,-2),previewBeltPath:()=>({ok:false})};
}
// Esteiras de start até a Expedição, sem subterrânea. null: não há caminho.
function saleRoute(c,busy,start,end){
 const view=imagine(c,busy),path=planBeltRoute(view,[start],end,true),last=path.at(-1);
 const goal=c.inspectAt(last.x,last.z)?.type==='shiplarge';
 return goal&&path.slice(0,-1).every(p=>!view.grid[c.idx(p.x,p.z)]&&fits(c,'belt',p,0))&&path.every((p,i)=>!i||Math.abs(p.x-path[i-1].x)+Math.abs(p.z-path[i-1].z)===1)?path.slice(0,-1):null;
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

// Mineradora, esteira e fornalha em linha reta, com a menor rota até a Expedição.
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
  if(!m.built&&c.deposits.some(d=>d.k==='iron'&&d.cells.some(i=>taken.has(i))&&d.cells.filter(i=>!taken.has(i)&&!c.grid[i]).length<positionRules.freeOre))continue;
  for(let dir=0;dir<4;dir++){
   if(dir===(m.dir+2)%4)continue; // a saída não pode ficar virada para a esteira que chega
   const exit={x:at.x+steps[dir][0],z:at.z+steps[dir][1]};
   if(taken.has(c.idx(exit.x,exit.z))||!fits(c,'belt',exit,dir))continue;
   options.push({mine:m,feed,furnace:{...at,dir},exit,busy,least:end?Math.max(0,Math.abs(exit.x-end.x)+Math.abs(exit.z-end.z)-4):0});
  }
 }
 options.sort((a,b)=>a.least-b.least);
 let best=null,left=positionRules.searches;
 for(const o of end?options:[]){
  if(best&&o.least>=best.route.length||left--<=0)break;
  const route=saleRoute(c,o.busy,o.exit,end);
  if(route&&(!best||route.length<best.route.length))best={...o,route};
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
  reset(){plan=null;failed=-1;},
  save:()=>plan?structuredClone(plan):undefined,
 };
}
