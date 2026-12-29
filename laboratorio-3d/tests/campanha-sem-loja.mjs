import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore} from '../fabrik-regiao-043.js';
import {createVillageRoads} from '../village-roads-001.js';
import {guideConnection,guidePhase} from '../training-belt-001.js';
import {equipmentLesson} from '../training-equipment-001.js';
import {trainingTasks,timberLesson,trainingTarget} from '../training-002.js';

const options={progression:false,empty:true,size:192,roadPlanner:(w,s)=>createVillageRoads(w,s)};
const ticks=(core,n)=>{for(let i=0;i<n;i++)core.tick();};
const dirs=[[1,0],[0,1],[-1,0],[0,-1]];
function seeded(seed,fn){
 const random=Math.random;
 try{
  Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
  return fn();
 }finally{Math.random=random;}
}
function collect(core,k,n){
 const d=core.deposits.find(d=>d.k===k&&d.cells.some(i=>core.unlocked(i)&&!core.grid[i]));
 const p=core.coords(d.cells.find(i=>core.unlocked(i)&&!core.grid[i]));
 for(let i=0;i<n;i++)assert(core.collect(p.x,p.z).ok,k);
}
function put(core,k,x,z,d=0){
 const r=core.build(k,x,z,d);
 assert(r.ok,JSON.stringify({k,x,z,d,r}));
 return core.grid[r.index];
}
const at=(c,key)=>c.companySpot(key);
// Um lote à mão, com a espera da bancada.
const craft=(c,k)=>{assert(c.craftCatalog(k),k);while(c.benchStatus())c.tick();};
// Compra na empresa; sem saldo, extrai e vende minério na FERRUM.
function acquire(c,key,k,n=1){
 let trips=0;
 while(c.getCash()<c.companyPrice(key,k,n)){
  assert(++trips<200,'ciclo inviável: '+k);
  const ore=['iron','coal'][trips%2];collect(c,ore,20);
  assert(c.sellToCompany('ferrum',ore,20,at(c,'ferrum')).ok);ticks(c,60);
 }
 const r=c.buyFromCompany(key,k,n,at(c,key));assert(r.ok,r.reason);return trips;
}
const ready=(core,step)=>trainingTasks[step][2](core,true,true)>=(trainingTasks[step][3]||1);
function brew(c,x,z,recipe,input,n){
 assert(c.setRecipe(x,z,recipe));
 assert(c.feed(x,z,input,n));
 assert(c.feed(x,z,'coal',Math.ceil(n/4)));
 ticks(c,220);
 assert(c.collect(x,z).ok);
}

test('Campanha nova: da coleta à TIMBER, com equipamentos comprados nas empresas',()=>seeded(2403,()=>{
 const c=createFabrik3DCore(options);
 assert.equal(c.getCash(),0);
 assert.equal(c.sandbox,false);
 assert(Object.values(c.inv).every(n=>n===0));
 collect(c,'wood',20); collect(c,'stone',10); collect(c,'coal',20); collect(c,'iron',25);
 for(let i=0;i<=5;i++)assert(ready(c,i),trainingTasks[i][0]);
 const d=c.deposits.find(d=>d.k==='iron'&&c.unlocked(d.cells[0]));
 const m=d.cells.map(c.coords).flatMap(({x,z})=>[[x,z],[x-1,z],[x,z-1],[x-1,z-1]]).find(([x,z])=>
  c.plan('mine',x,z,0,false,-2).ok&&[x+2,x+3,x+4].every(t=>c.plan('belt',t,z,0,false,-2).ok));
 assert(m);
 const [mx,mz]=m,fx=mx+4,fz=mz;
 // As metas do treinamento pagam a fornalha em uma única viagem.
 assert.equal(c.build('furnace',fx,fz).reason,'Compre Fornalha na FERRUM.INC');
 assert.match(equipmentLesson(c,'furnace').title,/Faltam/);
 for(const [k,n] of [['stone',10],['iron',17],['coal',17]])assert(c.sellToCompany('ferrum',k,n,at(c,'ferrum')).ok);
 ticks(c,1);
 assert.match(equipmentLesson(c,'furnace').title,/Compre/);
 assert(c.buyFromCompany('ferrum','furnace',1,at(c,'ferrum')).ok);
 assert.equal(equipmentLesson(c,'furnace'),null);
 put(c,'furnace',fx,fz);
 assert(ready(c,6));
 assert(c.feed(fx,fz,'iron',8)); assert(ready(c,7));
 assert(c.feed(fx,fz,'coal',3)); assert(ready(c,8));
 ticks(c,250); assert(ready(c,9)); assert(c.collect(fx,fz).ok);
 assert(ready(c,10)&&ready(c,11));
 craft(c,'gear'); assert(ready(c,12));
 assert(!ready(c,13));assert.match(equipmentLesson(c,'mine').title,/mineradora/);
 collect(c,'coal',120);console.log('viagens até a mineradora:',acquire(c,'ferrum','mine'));
 assert(ready(c,13));assert.equal(equipmentLesson(c,'mine'),null);
 put(c,'mine',mx,mz); assert(ready(c,14));
 assert(c.feed(mx,mz,'coal',15)); assert(ready(c,15));
 collect(c,'iron',6);brew(c,fx,fz,'plate','iron',6);
 const guide=guideConnection(c);
 const from=guidePhase(c,guide,[]).point;
 assert(c.canConnectOutput(c.idx(from.x,from.z),0));
 assert.deepEqual(guidePhase(c,guide,[from]).point,{x:fx,z:fz});
 assert.equal(guidePhase(c,guide,guide.path).confirm,true);
 assert.match(guidePhase(c,guide,[guide.target]).text,/saída/);
 assert(!ready(c,16));
 const r=c.buildBeltPath(guide.path,0);
 assert(r.ok,JSON.stringify(r));assert.equal(r.built,2);
 c.feed(fx,fz,'coal',12);ticks(c,250);
 assert(ready(c,16)&&ready(c,17));
 assert(c.collect(fx,fz).ok);

 // A furnace, two belts and a real port on the initial Expedition.
 const s=c.grid.findIndex((m,i)=>m?.type==='shiplarge'&&c.regionAt(i).id===4),p=c.coords(s);
 const sale=[p,{x:p.x+2,z:p.z},{x:p.x,z:p.z+1},{x:p.x+2,z:p.z+1}].flatMap(q=>
  dirs.map(([dx,dz],dir)=>({q,dx,dz,dir,x:q.x-3*dx,z:q.z-3*dz}))).find(({q,dx,dz,dir,x,z})=>
  c.canConnectInput(c.idx(q.x,q.z),dir)&&[0,1,2].every(i=>c.plan('belt',x+i*dx,z+i*dz,dir,false,-2).ok));
 assert(sale);
 const {x,z,dx,dz,dir}=sale;
 acquire(c,'ferrum','furnace');collect(c,'coal',40);
 put(c,'furnace',x,z,dir);
 const shipment=guideConnection(c,true,{x,z});
 assert.equal(c.inspectAt(shipment.target.x,shipment.target.z).type,'shiplarge');
 assert(guidePhase(c,shipment,shipment.path).confirm);
 assert(c.buildBeltPath(shipment.path,dir).ok);
 assert.equal(timberLesson(c).target,'shiplarge');
 const price=c.regionPrice(3);
 let lots=0;
 for(;c.getCash()<price&&lots<80;lots++){
  if(c.inv.iron<20)collect(c,'iron',20-c.inv.iron);
  c.feed(x,z,'iron',20);c.feed(x,z,'coal',20);ticks(c,240);
 }
 assert(ready(c,18));
 assert(c.getCash()>=price,'Expedição deve financiar a região sem a loja');
 assert.match(timberLesson(c).title,/Libere/);
 assert(c.unlockRegion(3).ok);
 assert.match(timberLesson(c).title,/Aceite/);
 assert.equal(c.lumberOrder().locked,false);
 // Se a primeira oferta vencer, a segunda pede caixas. A receita é diferente.
 const late=createFabrik3DCore({...options,state:c.exportState()});
 ticks(late,late.lumberOrder().end-late.getClock());
 assert.match(timberLesson(late).title,/Aguarde/);
 ticks(late,late.lumberOrder().next-late.getClock());
 assert.equal(late.lumberOrder().product,'crate');
 assert(late.acceptLumberOrder());
 const boxes=late.lumberOrder().quantity;
 collect(late,'wood',2*boxes);
 assert.equal(timberLesson(late).build,'plank');
 for(let i=0;i<2*boxes;i++)craft(late,'plank');
 assert.equal(timberLesson(late).build,'crate');
 for(let i=0;i<boxes;i++)craft(late,'crate');
 assert.equal(timberLesson(late).build,'storage');
 const order=c.lumberOrder();assert(c.acceptLumberOrder(order.serial));
 assert(c.lumberOrder().accepted);
 const goodBefore=c.getCash();
 if(order.product==='plank'||order.product==='crate'){
  for(let i=0;i<order.quantity&&c.inv[order.product]<order.quantity;i++){
   if(order.product==='crate'){collect(c,'wood',2);craft(c,'plank');craft(c,'plank');craft(c,'crate');}
   else {collect(c,'wood',1);craft(c,'plank');}
  }
 }else assert.fail('Produto inesperado no primeiro contrato desta semente: '+order.product);
 collect(c,'wood',6);
 assert.equal(timberLesson(c).build,'storage');
 const {x:px,z:sz}=trainingTarget(c,timberLesson(c).target),pz=sz-2;
 const port=c.publicRoads.timber.ports.find(p=>p.connect.x===px&&p.connect.z===pz);
 assert(port);
 const stock=put(c,'storage',px,sz,3);
 assert.equal(timberLesson(c).build,'belt');
 assert(c.buildBeltPath([{x:px,z:sz},{x:px,z:pz+1},{x:px,z:pz},port.cell],3).ok);
 assert.match(timberLesson(c).title,/Ative/);
 assert(c.setStorageExport(px,sz,true));
 assert.match(timberLesson(c).title,/Envie/);
 assert.equal(c.transferStorage(px,pz+2,order.product,order.quantity),order.quantity);
 ticks(c,8);
 const resumed=createFabrik3DCore({...options,state:c.exportState()});
 assert(resumed.lumberOrder().delivered>0);
 assert.match(timberLesson(resumed).title,/Recebidos/);
 ticks(resumed,4*order.quantity+10);
 assert(ready(resumed,19));
 assert.match(timberLesson(resumed).title,/concluída/);
 ticks(c,4*order.quantity+10);
 assert.equal(stock.stock[order.product]||0,0);
 assert(ready(c,19));assert(c.getCash()>=goodBefore+order.reward);
 assert(c.lumberOrder().rep>0);
 assert.equal(c.inv.gasoline,0);
}));

test('energia inicial a partir de saldo zero: gerador comprado e poste feito à mão',()=>seeded(55,()=>{
 const c=createFabrik3DCore(options);
 collect(c,'iron',2);collect(c,'copper',1);collect(c,'coal',30);
 const root=c.grid.findIndex((_,i)=>c.regionAt(i).id===4&&[0,1,2,3].every(d=>{const p=c.coords(i+d);return c.plan('belt',p.x,p.z,0,false,-2).ok;})&&c.plan('generator',c.coords(i).x,c.coords(i).z,0,false,-2).ok);
 const {x,z}=c.coords(root);
 acquire(c,'ferrum','furnace');put(c,'furnace',x+3,z);
 brew(c,x+3,z,'plate','iron',2);brew(c,x+3,z,'cuplate','copper',1);
 craft(c,'wire');
 acquire(c,'infin','generator');const g=put(c,'generator',x,z);
 put(c,'pole',x+2,z);
 collect(c,'coal',5);assert(c.feed(x,z,'coal',5));ticks(c,5);
 assert.equal(c.kit.generator,0);assert(g.heat>0||g.buf.coal>0);
}));

test('índices e vendas antigas do treinamento; gasolina sem produtor ou estoque inicial',()=>{
 const c=seeded(832,()=>createFabrik3DCore(options));
 assert.equal(trainingTasks.length,20);
 assert.equal(ready(c,11),false);
 assert.equal(c.inv.gasoline,0);
 assert(!c.R.gasoline&&!c.deposits.some(d=>d.k==='gasoline'));
 assert(!c.lumberOrder().buys.includes('gasoline'));
 const saved=c.exportState();
 saved.tutorialSales.manual.plate=1;saved.inv.gasoline=5;saved.kit.belt=4;saved.cash=145;
 const a=createFabrik3DCore({...options,state:saved});
 assert(ready(a,11));assert.equal(a.inv.gasoline,5);assert.equal(a.kit.belt,4);assert.equal(a.getCash(),145);
});
