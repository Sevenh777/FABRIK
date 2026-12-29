// Jogador simulado que obedece só ao cartão Próximo passo, com ações reais e pagas.
import assert from 'node:assert/strict';
import {createNextSteps} from '../../next-steps-001.js';
import {beltPath} from '../../guide-positions-001.js';
import {ticks} from './treinamento.mjs';

const steps=[[1,0],[0,1],[-1,0],[0,-1]],ports=[[2,0],[0,2],[-1,0],[0,-1]];
// Lugar para a mineradora de cobre, a fornalha e as esteiras até a Expedição.
export function copperPlan(c){
 const ship=c.grid.findIndex((m,i)=>m?.type==='shiplarge'&&c.regionAt(i)?.id===4),end=c.coords(ship);let tries=0;
 for(const d of c.deposits.filter(d=>d.k==='copper'&&d.n))for(const i of d.cells)for(let dir=0;dir<4&&tries<60;dir++){
  if(!c.unlocked(i))continue;
  const q=c.coords(i),pl=c.plan('mine',q.x,q.z,dir,false,-2);if(!pl.ok||c.deposits[pl.depositId].k!=='copper')continue;
  const [dx,dz]=steps[dir],[px,pz]=ports[dir],feed=[0,1].map(n=>({x:q.x+px+n*dx,z:q.z+pz+n*dz})),f={x:feed[1].x+dx,z:feed[1].z+dz};
  if(!feed.every(b=>c.idx(b.x,b.z)>=0&&c.plan('belt',b.x,b.z,dir,false,-2).ok)||c.idx(f.x,f.z)<0||!c.plan('furnace',f.x,f.z,dir,false,-2).ok)continue;
  tries++;const body=[[0,0],[1,0],[0,1],[1,1]].map(([a,b])=>({x:q.x+a,z:q.z+b}));
  const path=beltPath(c,{x:f.x+dx,z:f.z+dz},end,{goal:ship,busy:[...body,...feed,f]});
  if(path)return {mine:{...q,dir},furnace:{...f,dir},feed:[{x:feed[0].x-dx,z:feed[0].z-dz},...feed,f],sale:[f,...path]};
 }
 return null;
}
// null: o jogador automático não achou rota direta para o cobre neste mapa.
export function follow({s,c,p}){
 const next=createNextSteps(),seen=[],texts=[],t0=c.getClock();let plan=null;
 const number=t=>+t.match(/(\d+)/)[1];
 for(let g=0;;g++){
  assert(g<600,'parado em: '+texts.at(-1));
  const v=next.view(c);if(!v)break;
  assert(v.text.length<=80&&!/undefined|NaN|null/.test(v.text),v.text);assert(v.at>=1&&v.at<=4);assert.equal(!!v.kind,!!v.label);
  if(seen.at(-1)!==v.product)seen.push(v.product);if(texts.at(-1)!==v.text)texts.push(v.text);
  const k=v.item;
  if(v.kind==='collect')p.collect(k,number(v.text));
  else if(v.kind==='craft')for(let n=number(v.text);n>0;n-=c.R[k][1])assert(c.craftCatalog(k),v.text);
  else if(v.kind==='sell'){p.sell(v.target,k,number(v.text));s.back();}
  else if(v.kind==='place'){
   plan??=copperPlan(c);if(!plan)return null;
   if(k==='mine')p.build('mine',plan.mine);else p.build('furnace',plan.furnace);
  }else if(v.kind==='build'&&k!=='belt'){const seller=c.sellerOf(k);assert(c.buyFromCompany(seller.key,k,1,c.companyCounter(seller.key)).ok,v.text);}
  else if(v.kind==='build'){
   const path=/minério/.test(v.text)?plan.feed:plan.sale,n=path.filter(q=>!c.grid[c.idx(q.x,q.z)]).length;
   p.plates(n);p.need('wood',n);const r=c.buildBeltPath(path,0);assert(r.ok,r.reason);ticks(c,30);
  }else if(v.kind==='open'&&k==='coal'){assert(c.feed(v.target.x,v.target.z,'coal',20),v.text);ticks(c,5);}
  else if(v.kind==='open'&&/escolha/.test(v.text))assert(c.setRecipe(v.target.x,v.target.z,'cuplate'));
  else if(v.kind==='open'&&k==='copper')assert(c.feed(v.target.x,v.target.z,'copper',number(v.text)));
  else if(v.kind==='open'&&/Recolha/.test(v.text)){ticks(c,20);c.collect(v.target.x,v.target.z);}
  else if(v.kind==='pick'){for(let n=0;n<60&&(c.inv.cuplate||0)<5;n++){ticks(c,1);c.collect(v.target.x,v.target.z);for(const q of plan?.sale.slice(1,-1)??[])if(c.inv.cuplate<5&&c.grid[c.idx(q.x,q.z)]?.item==='cuplate')c.collect(q.x,q.z);}}
  else p.wait(50); // esperar o dinheiro ou as vendas
  ticks(c,2);c.takeVarietyEvents();
 }
 return {seen,texts,min:(c.getClock()-t0)*.4/60};
}
