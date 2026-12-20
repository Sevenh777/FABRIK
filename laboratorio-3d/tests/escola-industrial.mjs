import test from 'node:test';
import assert from 'node:assert/strict';
import {lessons,nextPractice} from '../escola-industrial-001.js';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';

function lab(){
 const campaign=createFabrik3DCore({empty:true,size:192});
 const c=createFabrik3DCore({empty:true,size:192,sandbox:true,state:campaign.exportState()});
 const original=new Set(c.grid.filter(Boolean));
 const {x,z}=c.coords(c.grid.findIndex((_,i)=>{
  const p=c.coords(i);
  return [0,1,2,3,4,5,6].every(d=>c.plan('pole',p.x+d,p.z).ok);
 }));
 function put(k,d=0){
  const r=c.build(k,x+d,z,0);
  assert.ok(r.ok,r.reason);
  return c.grid[r.index];
 }
 return {campaign,c,original,x,z,put};
}
test('Todas as aulas usam referências válidas do catálogo 3D',()=>{
 const {c}=lab();
 assert.equal(lessons.length,17);
 for(const l of lessons){
  assert(l.steps.length>=3);
  for(const k of l.keys)assert(c.I[k]||c.TYPES.includes(k),k);
  for(const t of l.practice)assert(c.TYPES.includes(t.type),t.type);
 }
});
test('Rede de treino exige carga real e preserva a Campanha',()=>{
 const {campaign,c,original,x,z,put}=lab(),before=campaign.exportState();
 const step=()=>nextPractice(lessons[8],c,original);
 assert.equal(step(),0);
 put('generator');assert.equal(step(),1);
 assert(c.feed(x,z,'coal',10));assert.equal(step(),2);
 put('pole',1);assert.equal(step(),3);
 put('battery',2);assert.equal(step(),4);
 c.tick();assert.equal(step(),-1);
 assert.deepEqual(campaign.exportState(),before);
});
test('O exercício deixa de contar máquinas que já estavam na fábrica',()=>{
 const {c,original,put}=lab();
 const old=put('storage');original.add(old);
 const step=ctx=>nextPractice(lessons[2],c,original,ctx);
 assert.equal(step({open:old}),0);
 const fresh=put('storage',1);
 assert.equal(step({open:old}),1);
 assert.equal(step({open:fresh}),-1);
});
test('Fornalha precisa produzir ferro antes de concluir a prática',()=>{
 const {c,original,x,z,put}=lab();
 put('furnace');
 assert.equal(nextPractice(lessons[4],c,original),1);
 c.feed(x,z,'iron',10);c.feed(x,z,'coal',3);
 for(let i=0;i<14;i++)c.tick();
 assert.equal(nextPractice(lessons[4],c,original),-1);
});
test('Rede hidráulica exige que a água alcance o tanque',()=>{
 const {c,original,x,z,put}=lab();
 put('generator');c.feed(x,z,'coal',10);put('pole',1);put('pump',2);put('pipe',3);put('tank',4);
 assert.equal(nextPractice(lessons[11],c,original),6);
 for(let i=0;i<24;i++)c.tick();
 assert.equal(nextPractice(lessons[11],c,original),-1);
});
test('Marcar estruturas antigas não substitui a seleção dos dois depósitos de treino',()=>{
 const {c,original,put}=lab();
 const old=put('storage');original.add(old);
 const a=put('storage',1),b=put('storage',2);
 const step=(x,y)=>nextPractice(lessons[3],c,original,{selected:[c.grid.indexOf(x),c.grid.indexOf(y)]});
 assert.equal(step(old,b),2);
 assert.equal(step(a,b),-1);
});
test('Abastecer a fornalha à mão não conclui o transporte por esteira',()=>{
 const {c,original,x,z,put}=lab();
 put('furnace',3);put('storage');put('belt',1);put('belt',2);
 const step=()=>nextPractice(lessons[5],c,original,{done:3});
 c.feed(x+3,z,'iron',1);
 assert.equal(step(),3);
 c.grid[c.idx(x,z)].stock.iron=1;
 c.setStorageExport(x,z,true);
 for(let i=0;i<12;i++)c.tick();
 assert.equal(step(),-1);
});
