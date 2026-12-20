import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createAgroWorld} from '../agro-world.js';
import {createAgriculture} from '../agriculture-001.js';
import {chooseTrialStops,findMillSpot} from '../mill-trial-001.js';
import {canHaulAt,createHaul,findTruckStart,haulRoadGuide,HAUL_LIMIT} from '../truck-haul-001.js';

const map=JSON.parse(readFileSync(new URL('../mapa-fabrik.json',import.meta.url),'utf8'));
test('caminhão inicia terreno livre junto à moenda; guia segue a estrada existente até a loja',()=>{
 const w=createAgroWorld(map),f=createAgriculture(w),p=f.add(map.starter).plot;
 const mill=findMillSpot(p,q=>f.check({x:q.x,z:q.z,width:1,depth:1}).ok);
 w.agroSolids.add(w.idx(mill.x,mill.z));
 const shop=chooseTrialStops(w,w.publicRoads.sites).find(p=>p.kind==='shop'),start=findTruckStart(w,mill),guide=haulRoadGuide(w,mill,shop);
 assert(start&&canHaulAt(w,start.x,start.z,start.yaw));assert.notDeepEqual(start,mill);
 assert(guide.length>35);assert.deepEqual(guide[0],mill);assert.deepEqual(guide.at(-1),shop);
 const road=new Set(w.publicRoads.spine);
 for(let i=1;i<guide.length-1;i++){
  const q=guide[i];assert(road.has(w.idx(q.x,q.z)));
  if(i>1){const prev=guide[i-1];assert.equal(Math.abs(prev.x-q.x)+Math.abs(prev.z-q.z),1);}
 }
});
function fixture({quantity=40}={}){
 const W=64,H=64,idx=(x,z)=>x<0||z<0||x>=W||z>=H?-1:x+z*W;
 const w={W,H,idx,grid:Array(W*H).fill(null),waterAt:()=>0,protectedCells:new Set(),agroBlockAt:()=>false,publicRoads:{buildings:[],mask:[]}};
 const mill={x:8,z:14},shop={x:31,z:14};
 let flour=quantity,money=0;
 const account={mill:()=>mill,shop:()=>shop,stock:()=>flour,take:n=>{if(n>flour)return false;flour-=n;return true;},credit:n=>{money+=n*10;return n*10;}};
 const h=createHaul(w,account);
 return {h,w,mill,shop,account,money:()=>money,flour:()=>flour,add:n=>{flour+=n;}};
}
function manualDelivery(h){
 assert(!h.enable().ok);
 h.updatePose({x:9,z:14,yaw:Math.PI*.5,speed:1});assert(!h.load().ok);
 h.updatePose({x:9,z:14,yaw:Math.PI*.5,speed:0});assert(h.load().ok);
 assert(!h.unload().ok);
 for(let x=9.7;x<=30;x+=.7)h.updatePose({x,z:14,yaw:Math.PI*.5,speed:2});
 h.updatePose({x:30,z:14,yaw:Math.PI*.5,speed:0});
 return h.unload();
}
function runUntil(h,goal,limit=6000){
 let prior={...h.pose};
 for(let i=0;i<limit;i++){
  h.step(.05);
  assert(Math.hypot(h.pose.x-prior.x,h.pose.z-prior.z)<.24,'sem teleporte');
  prior={...h.pose};if(goal())return;
 }
 assert.fail('rota não concluiu: '+h.status);
}
test('primeira entrega para e exige os dois pontos; limite, pagamento e rota repetida preservados no save',()=>{
 const t=fixture(),h=t.h,first=manualDelivery(h);
 assert(first.ok);assert.equal(first.quantity,HAUL_LIMIT);assert.equal(t.money(),320);
 assert.equal(h.cargo,0);assert(!h.unload().ok);assert(h.pendingRoute);
 assert(h.enable().ok);assert(h.active);
 for(let i=0;i<80;i++)h.step(.05);
 const saved=JSON.parse(JSON.stringify(h.snapshot())),other=createHaul(t.w,t.account,saved);
 assert(other.active);assert(Math.hypot(other.pose.x-h.pose.x,other.pose.z-h.pose.z)<.02);
 runUntil(other,()=>other.delivered===2);
 assert.equal(t.money(),400);assert.equal(t.flour(),0);
 runUntil(other,()=>other.status==='Aguardando farinha na moenda');
 assert.equal(other.cargo,0);t.add(8);
 runUntil(other,()=>other.delivered===3);
 assert.equal(t.money(),480);
});
test('não atravessa um bloqueio adicionado durante a rota e deixa a carga intacta',()=>{
 const t=fixture({quantity:64}),h=t.h;
 assert(manualDelivery(h).ok);assert(h.enable().ok);
 runUntil(h,()=>h.cargo===32);
 t.w.grid[t.w.idx(17,14)]={type:'obstáculo'};
 runUntil(h,()=>!h.active);
 assert.match(h.status,/bloqueada/);assert.equal(t.money(),320);assert.equal(h.cargo,32);
});
