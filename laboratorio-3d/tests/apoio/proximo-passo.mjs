// Jogador simulado que obedece só ao cartão Próximo passo, com ações reais e pagas.
import assert from 'node:assert/strict';
import {createNextSteps} from '../../next-steps-001.js';
import {beltPath} from '../../guide-positions-001.js';
import {ticks} from './treinamento.mjs';

const steps=[[1,0],[0,1],[-1,0],[0,-1]],ports=[[2,0],[0,2],[-1,0],[0,-1]];
const kinds={cuplate:['mine','copper','furnace'],plank:['forest','wood','saw']};
// Lugar para a extratora, a máquina e as esteiras até a Expedição.
export function linePlan(c,product){
 const [source,raw,machine]=kinds[product],ship=c.grid.findIndex((m,i)=>m?.type==='shiplarge'&&c.regionAt(i)?.id===4),end=c.coords(ship);let tries=0,best=null;
 for(const d of c.deposits.filter(d=>d.k===raw&&d.n))for(const i of d.cells)for(let dir=0;dir<4&&tries<60;dir++){
  if(!c.unlocked(i))continue;
  const q=c.coords(i),pl=c.plan(source,q.x,q.z,dir,false,-2);if(!pl.ok||c.deposits[pl.depositId].k!==raw)continue;
  const [dx,dz]=steps[dir],[px,pz]=ports[dir],feed=[0,1].map(n=>({x:q.x+px+n*dx,z:q.z+pz+n*dz})),f={x:feed[1].x+dx,z:feed[1].z+dz};
  if(!feed.every(b=>c.idx(b.x,b.z)>=0&&c.plan('belt',b.x,b.z,dir,false,-2).ok)||c.idx(f.x,f.z)<0||!c.plan(machine,f.x,f.z,dir,false,-2).ok)continue;
  tries++;const body=[[0,0],[1,0],[0,1],[1,1]].map(([a,b])=>({x:q.x+a,z:q.z+b}));
  const path=beltPath(c,{x:f.x+dx,z:f.z+dz},end,{goal:ship,busy:[...body,...feed,f]});
  if(path&&(!best||path.length<best.sale.length))best={source:{...q,dir},machine:{...f,dir},feed:[{x:feed[0].x-dx,z:feed[0].z-dz},...feed,f],sale:[f,...path]};
 }
 return best;
}
// null: o jogador automático não achou rota neste mapa.
export function follow({s,c,p}){
 const next=createNextSteps(),seen=[],texts=[],times={},t0=c.getClock(),plans={};
 const number=t=>+t.match(/(\d+)/)[1];
 for(let g=0;;g++){
  assert(g<900,'parado em: '+texts.at(-1));
  const v=next.view(c,s.L());if(!v)break;
  assert(v.text.length<=80&&!/undefined|NaN|null/.test(v.text),v.text);assert(v.at>=1&&v.at<=3);assert.equal(!!v.kind,!!v.label);
  if(seen.at(-1)!==v.product){seen.push(v.product);times[v.product]=(c.getClock()-t0)*.4/60;}if(texts.at(-1)!==v.text)texts.push(v.text);
  const k=v.item,plan=()=>plans[v.product]??=linePlan(c,v.product);
  if(v.kind==='collect')p.collect(k,number(v.text));
  else if(v.kind==='locate')assert(c.removeAt(v.target.x,v.target.z).ok,v.text);
  else if(v.kind==='place'){
   if(k==='assembler'){p.build(k,v.spot);}
   else if(!plan())return null;
   else p.build(k,Object.values(kinds).some(l=>l[0]===k)?plan().source:plan().machine);
  }else if(v.kind==='build'&&k!=='belt'){const seller=c.sellerOf(k);assert(c.buyFromCompany(seller.key,k,1,c.companyCounter(seller.key)).ok,v.text);}
  else if(v.kind==='build'){
   if(v.product==='gear'||!plan())return null; // linha curta demais para a montadora: o caminho é livre
   const path=/^Leve/.test(v.text)?plan().feed:plan().sale,n=path.filter(q=>!c.grid[c.idx(q.x,q.z)]).length;
   p.plates(n);p.need('wood',n);const r=c.buildBeltPath(path,0);assert(r.ok,r.reason);ticks(c,30);
  }else if(v.kind==='open'&&k==='coal'){assert(c.feed(v.target.x,v.target.z,'coal',20),v.text);ticks(c,5);}
  else if(v.kind==='open'&&/escolha/.test(v.text))assert(c.setRecipe(v.target.x,v.target.z,v.product));
  else p.wait(50); // esperar o dinheiro ou as vendas
  ticks(c,2);c.takeVarietyEvents();
 }
 return {seen,texts,times,min:(c.getClock()-t0)*.4/60};
}
