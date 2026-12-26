import assert from 'node:assert/strict';
import test from 'node:test';
import {createAgroLogistics,turnOrigins} from '../agro-logistics-001.js';
const world=()=>({W:20,H:20,idx:(x,z)=>Number.isInteger(x)&&Number.isInteger(z)&&x>=0&&x<20&&z>=0&&z<20?z*20+x:-1,coords:i=>({x:i%20,z:Math.floor(i/20)}),agroSolids:new Set()});
const p=(x,z=5)=>({x,z});
const at=(w,x,z=5)=>w.idx(x,z);
const line=(x,y,z=5)=>Array.from({length:y-x+1},(_,i)=>p(x+i,z));
function setup(){
 const w=world(),g=createAgroLogistics(w,i=>i!==at(w,15));
 const build=(...args)=>assert(g.build(...args).ok,JSON.stringify(args));
 return {w,g,build};
}
test('construction checks exact footprint, refuses occupied cells and atomic invalid route',()=>{
 const {w,g,build}=setup();
 build('belt',line(1,3),0);build('split',[p(4)],0);
 assert(g.exists(at(w,4,4)));assert(w.agroSolids.has(at(w,4,4)));
 assert(!g.build('merge',[p(4,4)],0).ok);
 assert(!g.build('belt',line(14,16),0).ok);assert(!g.exists(at(w,14)));
 assert(!g.build('tunnel',[p(8),p(9)],0).ok);
 assert(!g.build('tunnel',[p(8),p(15)],0).ok);
 assert(!g.build('tunnel',[p(8),p(11,6)],0).ok);
 build('tunnel',[p(8),p(12)],0);
 assert(!g.exists(at(w,10)));assert(g.exists(at(w,8))&&g.exists(at(w,12)));
 assert(g.remove(at(w,12)).ok);assert(!g.exists(at(w,8))&&!w.agroSolids.has(at(w,12)));
});
test('real products traverse standard belts, split alternating, merge and tunnel, without duplication',()=>{
 const {w,g,build}=setup();
 build('belt',line(1,2),0);build('split',[p(3)],0);
 build('belt',line(4,5),0);build('belt',line(4,5,4),0);
 build('merge',[p(6)],0);build('tunnel',[p(7),p(11)],0);build('belt',[p(12)],0);
 let inventory=4,received=0;const lanes=new Set();
 for(let t=0;t<150;t++){
  if(inventory)g.feed(at(w,1),'wheat',()=>{inventory--;return true;});
  g.step();
  for(const m of g.moves.values())if(m.from===at(w,3))lanes.add(m.lane);
  g.take(at(w,12),()=>{received++;return true;});
  assert.equal(inventory+received+[...g.nodes.values()].filter(m=>m.item).length,4);
 }
 assert.equal(received,4);assert.deepEqual([...lanes].sort(),[0,1]);
});
test('blocked flow retains cargo, saved tunnel link and turns restore, remove cannot destroy cargo',()=>{
 const {w,g,build}=setup();build('tunnel',[p(1),p(5)],0);
 assert(g.feed(at(w,1),'corn',()=>true));g.step();assert.equal(g.at(at(w,5)).item,'corn');
 assert(!g.remove(at(w,1)).ok);assert(g.feed(at(w,1),'canola',()=>true));g.step();
 assert.equal(g.at(at(w,1)).item,'canola');
 const s=g.snapshot(),fresh=world(),restored=createAgroLogistics(fresh,()=>true,s);
 assert.deepEqual(restored.snapshot(),s);
 assert(!restored.take(at(fresh,5),()=>false));assert(restored.take(at(fresh,5),()=>true));restored.step();
 assert.equal(restored.at(at(fresh,5)).item,'canola');
 assert(restored.take(at(fresh,5),()=>true));assert(restored.remove(at(fresh,1)).ok);
 const bad=structuredClone(s);bad.nodes[0][1].link=100;assert.throws(()=>createAgroLogistics(world(),()=>true,bad));
});
test('belt turn uses the connected lateral input and rejects wrong-facing tunnel',()=>{
 const {w,g,build}=setup();
 build('belt',[p(1,4),p(2,4),p(2,5),p(3,5)],0);
 assert.equal(g.curve(at(w,2,4),g.at(at(w,2,4))),1);
 assert.equal(g.curve(at(w,2,5),g.at(at(w,2,5))),-1);
 build('tunnel',[p(4,5),p(4,8)],1);g.feed(at(w,3),'wheat',()=>true);
 for(let t=0;t<10;t++)g.step();
 assert.equal(g.at(at(w,3)).item,'wheat');
});

test('mill and press accept only configured raw grains from rear, process one-for-one, output moves through full network',()=>{
 for(const [type,recipe,product] of [['mill','wheat','flour'],['mill','corn','cornmeal'],['press','canola','oil']]){
  const {w,g,build}=setup();
  build('belt',[p(1)],0);build(type,[p(2)],0);
  assert(g.exists(at(w,2))&&g.exists(at(w,3)));assert(g.setRecipe(at(w,3),recipe));
  build('belt',[p(4)],0);build('tunnel',[p(5),p(8)],0);build('split',[p(9)],0);build('belt',[p(10)],0);build('belt',[p(10,4)],0);build('merge',[p(11)],0);build('belt',[p(12)],0);
  let stock=3,out=0;
  assert(g.feed(at(w,1),'oil',()=>true));g.step();assert.equal(g.at(at(w,1)).item,'oil');assert(g.take(at(w,1),()=>true));
  for(let t=0;t<200;t++){
   if(stock)g.feed(at(w,1),recipe,()=>{stock--;return true;});
   g.step();
   g.take(at(w,12),(k,n)=>{assert.equal(k,product);out+=n;return true;});
   const stored=[...g.nodes.values()].reduce((n,m)=>n+Number(!!m.input)+Number(!!m.item),0);
   assert.equal(stock+stored+out,3);
  }
  assert.equal(out,3);
 }
});
test('processor recipe cannot change or remove while loaded, wrong facing belts do not enter, output congestion and save preserve work',()=>{
 const {w,g,build}=setup();
 build('mill',[p(3)],0);build('belt',[p(3,4)],1);
 g.feed(at(w,3,4),'wheat',()=>true);g.step();
 assert.equal(g.at(at(w,3,4)).item,'wheat');assert.equal(g.at(at(w,3)).input,null);
 assert(g.feed(at(w,3),'wheat',()=>true));
 assert(!g.setRecipe(at(w,3),'corn'));assert(!g.remove(at(w,4)).ok);
 const snapshot=g.snapshot();const fresh=world(),restored=createAgroLogistics(fresh,()=>true,snapshot);
 assert.deepEqual(snapshot,restored.snapshot());for(let t=0;t<3;t++)restored.step();
 assert.equal(restored.at(at(fresh,3)).item,'flour');
 assert(restored.feed(at(fresh,3),'wheat',()=>true));for(let t=0;t<20;t++)restored.step();
 assert(restored.at(at(fresh,3)).input==='wheat'&&restored.at(at(fresh,3)).item==='flour');
 assert(!restored.remove(at(fresh,3)).ok);
 assert(restored.take(at(fresh,3),()=>true));assert(restored.takeInput(at(fresh,3),()=>true));
 assert(restored.setRecipe(at(fresh,3),'corn'));assert(restored.remove(at(fresh,4)).ok);
});

test('silo accepts only grains, 2×2 footprint, bulk input, chosen output and conservation through actual line',()=>{
 const {w,g,build}=setup();
 build('silo',[p(2)],0);assert(g.exists(at(w,2,4))&&g.exists(at(w,3,4)));
 build('belt',[p(4)],0);build('split',[p(5)],0);build('belt',[p(6)],0);build('belt',[p(6,4)],0);
 let inventory={wheat:10,corn:10},received={wheat:0,corn:0};
 const take=(k,n)=>{if(inventory[k]<n)return false;inventory[k]-=n;return true;};
 assert.equal(g.store(at(w,2),'oil',4,()=>true),0);assert.equal(g.store(at(w,2),'wheat',10,take),10);
 assert.equal(g.store(at(w,3,4),'corn',10,take),10);assert(g.setStorageExport(at(w,2),'corn',true));
 for(let t=0;t<70;t++){g.step();for(const z of [4,5])g.take(at(w,6,z),(k,n)=>{received[k]+=n;return true;});}
 assert.deepEqual(received,{wheat:0,corn:10});assert.equal(g.storageInfo(at(w,2)).total,10);
 assert(g.setStorageExport(at(w,2),'wheat',false));g.step();assert.equal(g.storageInfo(at(w,2)).stock.wheat,10);
 assert(g.setStorageExport(at(w,2),'wheat',true));
 for(let t=0;t<70;t++){g.step();for(const z of [4,5])g.take(at(w,6,z),(k,n)=>{received[k]+=n;return true;});}
 assert.deepEqual(received,{wheat:10,corn:10});assert.equal(g.storageInfo(at(w,2)).total,0);
 assert.deepEqual(g.remove(at(w,3,4)).used.sort((a,b)=>a-b),[at(w,2,4),at(w,3,4),at(w,2),at(w,3)]);
});

test('depot takes all processed products, preserves blocked output, capacity, filter and paused state through save',()=>{
 const {w,g,build}=setup();build('depot',[p(2)],0);
 const i=at(w,2);assert.equal(g.store(i,'flour',120,()=>true),120);assert.equal(g.store(i,'oil',20,(_,n)=>n===8),8);
 assert.equal(g.store(i,'cornmeal',1,()=>true),0);g.step();assert.equal(g.storageInfo(i).total,128);assert(g.at(i).item);
 assert(!g.remove(i).ok);
 assert(g.setStorageExport(i,'oil',false));assert.equal(g.at(i).item,null);
 const data=g.snapshot(),reload=createAgroLogistics(world(),()=>true,data);
 assert.deepEqual(reload.snapshot(),data);assert.equal(reload.storageInfo(i).total,128);
 assert.equal(reload.withdraw(i,'oil',8,()=>false),0);assert.equal(reload.withdraw(i,'oil',8,()=>true),8);
 assert.equal(reload.storageInfo(i).total,120);
 const bad=structuredClone(data);bad.nodes[0][1].stock.flour=1000;assert.throws(()=>createAgroLogistics(world(),()=>true,bad));
});

test('real belt feeds silo from rear, product can be extracted onward without loss',()=>{
 const {w,g,build}=setup();build('belt',[p(1)],0);build('silo',[p(2)],0);build('belt',[p(4)],0);
 const i=at(w,2);assert(g.setStorageExport(i,'all',false));
 assert(g.feed(at(w,1),'canola',()=>true));g.step();assert.equal(g.storageInfo(i).stock.canola,1);
 assert.equal(g.at(at(w,1)).item,null);
 assert(g.feed(at(w,1),'oil',()=>true));g.step();assert.equal(g.at(at(w,1)).item,'oil');
 assert(g.setStorageExport(i,'canola',true));g.step();assert.equal(g.at(at(w,4)).item,'canola');
 assert.equal(g.storageInfo(i).total,0);
});
test('girar o silo mantém as mesmas quatro células e a carga, nos quatro sentidos e espelhado',()=>{
 for(const flip of [false,true]){
  const {w,g}=setup();assert(g.build('silo',[p(8,8)],0,flip).ok);const cells=[...g.owners.keys()].sort().join();
  g.store(at(w,8,8),'corn',50,()=>true);g.setStorageExport(at(w,8,8),'corn',false);
  let o=p(8,8);
  for(let dir=0;dir<4;dir++){
   const [q]=turnOrigins('silo',o,dir,flip),r=g.move(at(w,o.x,o.z),q,(dir+1)%4,flip);assert(r.ok,r.reason);o=q;
   assert.equal([...g.owners.keys()].sort().join(),cells);assert.equal([...w.agroSolids].sort().join(),cells);
   const s=g.storageInfo(at(w,o.x,o.z));assert.equal(s.stock.corn,50);assert.equal(s.filter,'corn');assert.equal(s.enabled,false);
  }
  assert.deepEqual(o,p(8,8));
 }
});
test('mover leva receita, insumo e produto; destino ocupado não muda nada; o save reabre igual',()=>{
 const {w,g,build}=setup();build('mill',[p(3)],0);build('belt',[p(8)],0);const i=at(w,3);
 assert(g.setRecipe(i,'corn'));assert(g.feed(i,'corn',()=>true));g.step();const before=JSON.stringify(g.snapshot());
 for(const bad of [p(7),p(14),p(19)])assert(!g.move(i,bad,0,false).ok);
 assert(!g.planMove(i,p(7),0).ok);assert(g.planMove(i,p(4),1).ok);
 assert.equal(JSON.stringify(g.snapshot()),before);assert.equal(w.agroSolids.size,3);
 const remaining=g.at(i).remaining,r=g.move(i,p(4),0,false);assert(r.ok);assert(r.used.includes(i));
 const m=g.at(at(w,4));assert.equal(m.recipe,'corn');assert.equal(m.input,'corn');assert.equal(m.remaining,remaining);assert(!g.exists(i));
 const again=createAgroLogistics(world(),()=>true,JSON.parse(JSON.stringify(g.snapshot())));
 assert.deepEqual(again.snapshot(),g.snapshot());for(let k=0;k<30;k++)g.step();assert.equal(g.at(at(w,4)).item,'cornmeal');
});
test('o par subterrâneo anda e gira junto, com o material dentro, e continua ligado',()=>{
 const {w,g,build}=setup();build('tunnel',[p(4),p(8)],0);assert(g.feed(at(w,4),'oil',()=>true));
 assert(g.move(at(w,8),p(5,7),1).ok);assert(!g.exists(at(w,4))&&!g.exists(at(w,8)));
 build('belt',[p(5,12)],1);
 for(let k=0;k<4;k++)g.step();assert.equal(g.at(at(w,5,12)).item,'oil');
 assert(!g.move(at(w,5,7),p(17,7),0).ok);
 assert.doesNotThrow(()=>createAgroLogistics(world(),()=>true,JSON.parse(JSON.stringify(g.snapshot()))));
});
test('a recusa informa o motivo dado pelo terreno',()=>{
 const g=createAgroLogistics(world(),i=>i%20===9?'Há uma árvore.':true);
 assert.equal(g.plan('belt',[p(9)],0).reason,'Há uma árvore.');assert(g.plan('belt',[p(8)],0).ok);
});
test('obra paga o valor inteiro ou não acontece; mover não cobra; remover devolve o que foi pago',()=>{
 const {w,g}=setup();let cash=300;const pay=n=>n<=cash&&((cash-=n),true),back=n=>((cash+=n),true);
 assert(g.build('belt',line(1,5),0,false,pay).ok);assert.equal(cash,280);
 assert(g.build('tunnel',[p(7),p(10)],0,false,pay).ok);assert.equal(cash,250);
 assert(g.build('mill',[p(1,8)],0,false,pay).ok);assert.equal(cash,10);
 const before=JSON.stringify(g.snapshot());
 assert(!g.build('silo',[p(10,10)],0,false,pay).ok);assert.equal(cash,10);assert.equal(JSON.stringify(g.snapshot()),before);
 assert(!g.build('belt',[p(1)],0,false,pay).ok);assert.equal(cash,10,'local ocupado não cobra');
 assert(g.move(at(w,1,8),p(3,12),1,false).ok);assert.equal(cash,10);assert.equal(g.refundOf(at(w,3,12)),240);
 g.feed(at(w,2),'wheat',()=>true);assert(!g.remove(at(w,2),back).ok);assert.equal(cash,10,'peça com carga não devolve nada');
 const again=createAgroLogistics(world(),()=>true,JSON.parse(JSON.stringify(g.snapshot())));
 assert.equal(again.remove(at(w,10),back).back,30);assert.equal(cash,40);
 assert(again.remove(at(w,3,12),back).ok);assert.equal(cash,280);
 assert(!again.remove(at(w,1),()=>false).ok);assert(again.exists(at(w,1)),'sem devolução, a peça fica');
});
test('peças antigas não devolvem dinheiro e valor adulterado é limitado ao preço',()=>{
 const {w,g,build}=setup();build('depot',[p(1)],0);build('belt',[p(6)],0);
 assert.equal(g.refundOf(at(w,1)),0);assert(!('paid' in g.at(at(w,1))));
 const saved=JSON.parse(JSON.stringify(g.snapshot()));saved.nodes[0][1].paid=9e9;saved.nodes[1][1].paid='x';
 const h=createAgroLogistics(world(),()=>true,saved);assert.equal(h.refundOf(at(w,1)),160);assert.equal(h.refundOf(at(w,6)),0);
});
