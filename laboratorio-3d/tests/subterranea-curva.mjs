// Rota automática com obstáculo: a boca da subterrânea só recebe itens em linha reta.
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {planBeltRoute} from '../belt-route-001.js';

const steps=[[1,0],[0,1],[-1,0],[0,-1]];
const N=17;
function world(){
 const c=createFabrik3DCore({size:64,empty:true});
 Object.assign(c.inv,{wood:400,plate:400,stone:400,coal:99,iron:99});c.kit.furnace=5;
 for(let z=1;z<64-N;z++)for(let x=1;x<64-N;x++){
  let free=true;
  for(let a=0;a<N&&free;a++)for(let b=0;b<N&&free;b++)free=c.plan('belt',x+a,z+b).ok;
  if(free)return {c,at:(u,v)=>({x:x+(N>>1)+u,z:z+(N>>1)+v})};
 }
 throw Error('sem área livre');
}
// Fornalha → `lead` casas em d → curva para t → `gap` casas → dois obstáculos → fim.
function scene(d,t,gap){
 const {c,at}=world(),[dx,dz]=steps[d],[tx,tz]=steps[t],lead=4;
 const cell=(p,q)=>at(dx*(p-lead)+tx*q,dz*(p-lead)+tz*q);
 const path=[];
 for(let p=0;p<=lead;p++)path.push(cell(p,0));
 for(let q=1;q<=gap+5;q++)path.push(cell(lead,q));
 assert(c.build('furnace',path[0].x,path[0].z,d).ok);
 for(const q of [gap+1,gap+2]){const p=cell(lead,q);assert(c.build('storage',p.x,p.z,0).ok);}
 return {c,path,end:path.at(-1)};
}
function flows(c,start,end){
 assert(c.feed(start.x,start.z,'iron',12));assert(c.feed(start.x,start.z,'coal',4));
 for(let i=0;i<150;i++)c.tick();
 return c.grid[c.idx(end.x,end.z)]?.item==='plate';
}
const snapshot=c=>JSON.stringify([c.inv,c.kit,c.grid]);

for(let d=0;d<4;d++)for(const t of [(d+1)%4,(d+3)%4]){
 const name=`direção ${d}, curva ${t}`;
 { // curva na boca: recusada sem gastar nem construir
  const {c,path}=scene(d,t,0),before=snapshot(c);
  for(const r of [c.previewBeltPath(path),c.buildBeltPath(path)]){
   assert.equal(r.ok,false,name);assert.match(r.reason,/esteira reta/,name);
  }
  assert.equal(snapshot(c),before,name+': nada muda na recusa');
 }
 { // uma esteira reta antes da boca: aceita, e o ferro chega ao fim
  const {c,path,end}=scene(d,t,1),r=c.buildBeltPath(path);
  assert(r.ok,name+': '+r.reason);assert.equal(r.tunnels.length,1);
  assert(flows(c,path[0],end),name+': item atravessa');
 }
 { // o planejador desvia da curva ruim e entrega uma rota que funciona
  const {c,path,end}=scene(d,t,0),route=planBeltRoute(c,[path[0]],end,true),r=c.buildBeltPath(route);
  assert(r.ok,name+': '+r.reason);
  assert(flows(c,path[0],end),name+': rota planejada funciona');
 }
}
{ // boca encostada na saída da máquina, sem curva: continua válida
 const {c,at}=world(),path=[-4,-3,-2,-1,0,1].map(u=>at(u,0));
 assert(c.build('furnace',path[0].x,path[0].z,0).ok);
 for(const i of [2,3])assert(c.build('storage',path[i].x,path[i].z,0).ok);
 const r=c.buildBeltPath(path);assert(r.ok,r.reason);assert.equal(r.tunnels.length,1);
 assert(flows(c,path[0],path.at(-1)));
}
console.log('subterrânea após curva: ok');
