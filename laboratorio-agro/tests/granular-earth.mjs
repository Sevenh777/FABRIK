import test from 'node:test';
import assert from 'node:assert/strict';
import {Object3D} from 'three';
import {createGranularEarth,CAPACITY,SOIL_UNIT} from '../granular-earth-001.js';
import {createEarthworks} from '../earthworks-001.js';
const W=192,H=192;
const idx=(x,z)=>x>=0&&z>=0&&x<W&&z<H?z*W+x:-1;
const make=()=>({idx,W,H,waterAt:()=>false,publicRoads:{mask:new Uint8Array(W*H),buildings:[]},protectedCells:new Set(),grid:[],land:[]});
function ready(world,blocked){
 const s=createGranularEarth(world,null,blocked);
 s.setStand({x:15,z:24,yaw:0});assert(s.hitch({x:15,z:24,yaw:0}).ok);return s;
}
function balance(s){
 const o=s.snapshot();return o.vertices.reduce((sum,[,n])=>sum+n,0)/4+o.held.length+o.loose.length;
}
function ticks(s,frame,n,dt=1/60){for(let i=0;i<n;i++)s.tick(dt,frame);}
test('terraplanagem sem demarcação em regiões distantes; terra conservada e só chunks tocados ficam sujos',()=>{
 const w=make(),s=ready(w);
 assert.equal(s.cut(6,8,16),16);
 assert.deepEqual(s.dirty(),{x:6,z:8,width:1,depth:1});
 assert.equal(s.cut(180,155,30),30);
 assert.deepEqual(s.dirty(),{x:180,z:155,width:1,depth:1});
 assert.equal(s.dirty(),null);assert.equal(balance(s),0);
 assert(Math.abs(s.height(180,155)+30*SOIL_UNIT)<.00001);assert(s.height(6,8)<0);
 assert.equal(s.cut(181,155,80),CAPACITY-46);
 assert.equal(s.amount,CAPACITY);assert.equal(s.cut(182,156,5),0);
});
test('grãos repousam no berço, fluem ao inclinar, param quando recolhidos e aterrissam por gravidade',()=>{
 const w=make(),s=ready(w);
 assert.equal(s.cut(6,7,54),54);
 const frame=new Object3D();frame.position.set(150,1.75,151);
 frame.rotation.x=-.22;ticks(s,frame,32);
 assert.equal(s.amount,54);assert.equal(s.loose.length,0);
 frame.rotation.x=.57;
 let caught=false;
 for(let j=0;j<50;j++){
  s.tick(1/90,frame);
  if(s.loose.length>0&&s.amount>0){caught=true;break;}
 }
 assert(caught,'a descarga deve ter um fluxo gradual');
 const retained=s.amount;
 frame.rotation.x=-.30;ticks(s,frame,90);
 assert.equal(s.amount,retained);assert.equal(s.loose.length,0);assert.equal(balance(s),0);
 assert(s.height(150,152)>0||s.height(150,151)>0||s.height(150,153)>0);
 frame.rotation.x=.8;ticks(s,frame,200,.035);
 assert.equal(s.amount,0);assert.equal(balance(s),0);
});
test('piso protegido segura terra solta que pode ser recolhida; save mantém inclusive grãos em voo',()=>{
 const w=make(),s=ready(w,(_i,x)=>x>100);
 w.publicRoads.mask[idx(45,43)]=1;
 assert.equal(s.cut(44,43,6),0);assert.equal(s.cut(125,100,6),0);
 s.cut(30,30,24);
 const frame=new Object3D();frame.position.set(125,2,110);frame.rotation.x=.70;
 ticks(s,frame,15,.022);
 assert(s.loose.some(g=>!g.rest));
 const snapshot=JSON.parse(JSON.stringify(s.snapshot()));
 const r=createGranularEarth(w,snapshot,(_i,x)=>x>100);
 assert.deepEqual(r.snapshot(),snapshot);
 ticks(r,frame,120);
 assert.equal(r.height(125,111),0);assert(r.loose.length>0&&r.loose.every(g=>g.rest));
 const g=r.loose[0];assert(r.cut(g.x,g.z,5)>0);assert.equal(balance(r),0);
});
test('migração da área 0.1.35 preserva volume, altura, posição e pá, sem exigir área nova',()=>{
 const w=make(),old=createEarthworks(w),stand={x:18,z:18,yaw:0};
 old.setStand(stand);assert(old.define({x:25,z:25,width:6,depth:6}).ok);old.hitch(stand);
 const p={x:27,z:25.26,yaw:0};
 assert(old.scoop(p).ok);assert(old.scoop(p).ok);
 const now=createGranularEarth(w,old.snapshot());
 assert.equal(now.amount,24);assert.equal(now.mounted,true);assert.deepEqual(now.stand,stand);
 assert.equal(now.height(27,27),old.height(27,27));assert(now.cut(175,170,3)>0);assert.equal(balance(now),0);
});
test('acúmulo de terra solta em piso protegido não trava outras escavações e preserva mais de 216 parcelas',()=>{
 const w=make(),blocked=(_i,x)=>x>=100,s=ready(w,blocked);
 const frame=new Object3D();frame.position.set(140,1,150);frame.rotation.x=.8;
 for(let i=0;i<2;i++){
  assert.equal(s.cut(10+i*6,10,50)+s.cut(13+i*6,10,22),CAPACITY);
  ticks(s,frame,180);assert.equal(s.amount,0);
 }
 assert.equal(s.loose.length,144);
 assert.equal(s.cut(22,10,50)+s.cut(25,10,22),CAPACITY);
 ticks(s,frame,180);
 assert.equal(s.amount,0);
 assert.equal(s.loose.length,216);
 assert.equal(s.cut(19,10,CAPACITY),CAPACITY);
 ticks(s,frame,180);assert.equal(s.amount,0);assert.equal(s.loose.length,288);
 const restored=createGranularEarth(w,JSON.parse(JSON.stringify(s.snapshot())),blocked);
 assert.equal(restored.loose.length,288);assert.equal(balance(restored),0);
 const g=restored.loose[0];assert.equal(restored.cut(g.x,g.z,1),1);
 assert.equal(balance(restored),0);
});
test('corta e aterra com várias viagens acima dos antigos limites; conserva a terra e restaura o relevo',()=>{
 const w=make(),s=ready(w);
 const frame=new Object3D();frame.rotation.x=.8;
 for(let i=0;i<5;i++){
  assert.equal(s.cut(9,9,CAPACITY),CAPACITY);
  frame.position.set(60,s.height(60,61)+1.4,60);
  ticks(s,frame,240);
  assert.equal(s.amount,0);
  assert.equal(s.loose.length,0);
 }
 assert(s.height(9,9)<-2.4);
 assert(s.height(8,9)-s.height(9,9)>.41);
 assert.equal(s.height(7,9),0);
 assert(s.height(60,61)>.66);
 assert.equal(balance(s),0);
 const snapshot=JSON.parse(JSON.stringify(s.snapshot()));
 assert.deepEqual(createGranularEarth(w,snapshot).snapshot(),snapshot);
});
test('terra caindo além da antiga faixa de altura não some ao reabrir',()=>{
 const w=make(),s=ready(w);
 for(const y of [-15,15]){
  assert.equal(s.cut(9,9,6),6);
  const frame=new Object3D();frame.rotation.x=.8;frame.position.set(60,y,60);
  const snap=s.snapshot();
  // Loose parcels can be above a tall mound or below the original grade in a deep cut.
  const sample={...snap,held:[],loose:snap.held.map((_,i)=>[60,y,61+i*.01,0,-1,0,0])};
  const reopened=createGranularEarth(w,JSON.parse(JSON.stringify(sample)));
  assert.deepEqual(reopened.snapshot(),sample);
  assert.equal(balance(reopened),0);
  ticks(s,frame,240);
 }
});
