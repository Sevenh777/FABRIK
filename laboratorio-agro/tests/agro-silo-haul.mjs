import assert from 'node:assert/strict';
import test from 'node:test';
import {createCompactHaul} from '../compact-tractor-001.js';
import {createAgroLogistics,receivingSilo} from '../agro-logistics-001.js';
const world=()=>({W:30,H:30,idx:(x,z)=>x>=0&&z>=0&&x<30&&z<30?z*30+x:-1,coords:i=>({x:i%30,z:Math.floor(i/30)}),agroSolids:new Set()});
test('loaded trailer unloads into silo only at physical receiving point, capacity failure retains entire load',()=>{
 const w=world(),network=createAgroLogistics(w),haul=createCompactHaul(w,{version:1,pose:{x:10,z:10,yaw:0},trailer:{x:10,z:8.19,yaw:0},attached:true,cargo:12});
 const silo={x:12,z:8},index=w.idx(silo.x,silo.z);assert(network.build('silo',[silo],0).ok);assert(network.setStorageExport(index,'all',false));
 const receive={receiveWheatAtMill:n=>network.store(index,'wheat',n,(_,q)=>q===n)===n};
 assert(!haul.deposit(receive,{x:25,z:25}).ok);assert.equal(haul.cargo,12);
 assert.equal(network.store(index,'wheat',505,()=>true),505);
 assert(!haul.deposit(receive,silo).ok);assert.equal(haul.cargo,12);assert.equal(network.storageInfo(index).total,505);
 assert.equal(network.withdraw(index,'wheat',20,()=>true),20);
 assert(haul.deposit(receive,silo).ok);assert.equal(haul.cargo,0);assert.equal(network.storageInfo(index).total,497);
});
test('silo recebe com o mesmo alcance nos quatro lados, em qualquer direção ou espelho',()=>{
 for(const dir of [0,1,2,3])for(const flip of [false,true]){
  const w=world(),n=createAgroLogistics(w);assert(n.build('silo',[{x:15,z:15}],dir,flip).ok);
  const c=[...n.owners.keys()].map(w.coords),cx=c.reduce((a,p)=>a+p.x,0)/4,cz=c.reduce((a,p)=>a+p.z,0)/4;
  for(const [u,v] of [[1.56,0],[-1.56,0],[0,1.56],[0,-1.56]])for(let t=-1.2;t<=1.21;t+=.3){
   const p={x:cx+u+(u?0:t),z:cz+v+(u?t:0),yaw:0},s=receivingSilo(n,w,p);
   assert.equal(s?.i,w.idx(15,15),[dir,flip,u,v,t]+'');
   const rig=createCompactHaul(w,{version:1,pose:{x:p.x,z:p.z+1.81,yaw:0},trailer:p,attached:true,cargo:3});assert(rig.millStatus(s).ok);
  }
  assert.equal(receivingSilo(n,w,{x:cx+3.2,z:cz}),null);
 }
});
test('silo quase cheio recebe só o que cabe; o resto fica na carretinha e nada se perde',()=>{
 const w=world(),n=createAgroLogistics(w),i=w.idx(12,8);assert(n.build('silo',[{x:12,z:8}],0).ok);n.setStorageExport(i,'all',false);
 const rig=createCompactHaul(w,{version:1,pose:{x:10,z:10,yaw:0},trailer:{x:10,z:8.19,yaw:0},attached:true,cargo:12});
 const drop=()=>{const s=receivingSilo(n,w,rig.trailer);return rig.deposit({receiveWheatAtMill:q=>n.store(s.i,'wheat',q,(_,k)=>k===q)===q},s,s.space);};
 n.store(i,'wheat',507,()=>true);
 const r=drop();assert(r.ok);assert.equal(r.quantity,5);assert.equal(rig.cargo,7);assert.equal(n.storageInfo(i).total,512);
 assert(!drop().ok);assert.equal(rig.cargo,7);
 n.withdraw(i,'wheat',50,()=>true);assert.equal(drop().quantity,7);assert.equal(rig.cargo,0);assert.equal(n.storageInfo(i).total,469);
});
test('com dois silos ao alcance, vale o mais próximo que tenha espaço',()=>{
 const w=world(),n=createAgroLogistics(w),a=w.idx(12,8),b=w.idx(12,11);
 assert(n.build('silo',[{x:12,z:8}],0).ok&&n.build('silo',[{x:12,z:11}],0).ok);
 const p={x:10.4,z:8.6};assert.equal(receivingSilo(n,w,p).i,a);
 n.store(a,'wheat',512,()=>true);assert.equal(receivingSilo(n,w,p).i,b);
 n.store(b,'corn',512,()=>true);const full=receivingSilo(n,w,p);assert.equal(full.i,a);assert.equal(full.space,0);
});
test('operações aleatórias na linha conservam cada cadeia, inclusive ao recarregar',()=>{
 const chain={wheat:0,flour:0,corn:1,cornmeal:1,canola:2,oil:2};
 for(const start of [11,29,47,83]){
  let seed=start*7919;const rnd=()=>(seed=(seed*16807)%2147483647)/2147483647,pick=n=>Math.floor(rnd()*n);for(let i=0;i<5;i++)rnd();
  const bank={wheat:200,corn:200,canola:200,flour:0,cornmeal:0,oil:0},items=Object.keys(bank);
  const take=(k,q)=>bank[k]>=q&&(bank[k]-=q,true),give=(k,q)=>(bank[k]+=q,true);
  let n=createAgroLogistics(world());
  for(const [t,x,d] of [['silo',3,0],['mill',6,0],['depot',9,0]])assert(n.build(t,[{x,z:8}],d).ok);
  for(const x of [5,8])assert(n.build('belt',[{x,z:8}],0).ok);
  assert(n.build('press',[{x:6,z:14}],0).ok&&n.build('belt',[{x:8,z:14},{x:9,z:14}],0).ok);
  const total=()=>{const t=[0,0,0];for(const k of items)t[chain[k]]+=bank[k];
   for(const m of n.nodes.values()){for(const k of [m.item,m.input])if(k)t[chain[k]]++;for(const [k,q] of Object.entries(m.stock??{}))t[chain[k]]+=q;}return t;};
  const cells=[...n.owners.keys()];
  for(let k=0;k<900;k++){
   const i=cells[pick(cells.length)],item=items[pick(6)],o=pick(9);
   if(o===0)n.feed(i,item,take);else if(o===1)n.take(i,give);else if(o===2)n.store(i,item,1+pick(40),take);
   else if(o===3)n.withdraw(i,item,1+pick(40),give);else if(o===4)n.setStorageExport(i,rnd()<.5?'all':item,rnd()<.8);
   else if(o===5){n.takeInput(i,give);n.setRecipe(i,item);}else for(let q=0;q<4;q++)n.step();
   if(k%60===0)n=createAgroLogistics(world(),undefined,JSON.parse(JSON.stringify(n.snapshot())));
   assert.deepEqual(total(),[200,200,200]);
  }
 }
});
