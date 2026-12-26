import assert from 'node:assert/strict';
import test from 'node:test';
import {readFileSync} from 'node:fs';
import {createAgroWorld} from '../agro-world.js';
import {createAgriculture} from '../agriculture-001.js';
import {chooseTrialStops,findMillSpot} from '../mill-trial-001.js';
import {canHaulAt,createHaul,findTruckStart,haulRoadGuide,HAUL_LIMIT,DEPOT_PATIENCE} from '../truck-haul-001.js';
import {createAgroLogistics} from '../agro-logistics-001.js';

const map=JSON.parse(readFileSync(new URL('../mapa-fabrik.json',import.meta.url),'utf8'));
test('caminhão inicia terreno livre junto à moenda; guia segue a estrada existente até a loja',()=>{
 const w=createAgroWorld(map),f=createAgriculture(w),p=f.add(map.starter).plot;
 const mill=findMillSpot(p,q=>f.check({x:q.x,z:q.z,width:1,depth:1}).ok);
 w.agroSolids.add(w.idx(mill.x,mill.z));
 const shop=chooseTrialStops(w,w.agroTradeSites).find(p=>p.kind==='shop'),start=findTruckStart(w,mill),guide=haulRoadGuide(w,mill,shop);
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
 t.w.agroBlockAt=i=>i===t.w.idx(17,14);
 runUntil(h,()=>!h.active);
 assert.match(h.status,/bloqueada/);assert.equal(t.money(),320);assert.equal(h.cargo,32);
});
// Depósito real da logística, sem a moenda antiga.
function depotFixture(stock=40,withMill=false){
 const t=fixture({quantity:withMill?5:0});
 Object.assign(t.w,{coords:i=>({x:i%64,z:Math.floor(i/64)}),agroSolids:new Set()});
 const net=createAgroLogistics(t.w),i=t.w.idx(6,12);assert(net.build('depot',[{x:6,z:12}],0).ok);net.setStorageExport(i,'all',false);
 if(stock)net.store(i,'flour',stock,()=>true);net.store(i,'oil',9,()=>true);
 const flour=()=>net.storageInfo(i)?.stock.flour??0,account={...t.account,...(withMill?{}:{mill:()=>null}),
  depots:()=>net.at(i)?[{kind:'depot',cells:[{x:6,z:12},{x:7,z:12}],stock:flour,take:n=>net.withdraw(i,'flour',n,()=>true)===n}]:[]};
 return {...t,net,i,flour,account,h:createHaul(t.w,account)};
}
test('sem moenda, o depósito libera o caminhão, que carrega só a farinha e entrega sem perda',()=>{
 const t=depotFixture(40);assert(t.h.ensure());
 assert(manualDelivery(t.h).ok);
 assert.equal(t.flour(),8);assert.equal(t.money(),320);assert.equal(t.net.storageInfo(t.i).stock.oil,9);
 assert.equal(createHaul(t.w,{...t.account,depots:()=>[]}).ensure(),null);
});
test('rota do depósito espera completar a carga, parte com menos só se a produção parar e resiste ao save',()=>{
 const t=depotFixture(32);assert(t.h.ensure());assert(manualDelivery(t.h).ok);assert(t.h.enable().ok);
 let h=createHaul(t.w,t.account,JSON.parse(JSON.stringify(t.h.snapshot())));
 runUntil(h,()=>h.status==='Aguardando farinha no depósito');
 for(let k=0;k<31;k++){t.net.store(t.i,'flour',1,()=>true);for(let q=0;q<24;q++)h.step(.05);assert.equal(h.cargo,0,'esperou com '+t.flour());}
 t.net.store(t.i,'flour',1,()=>true);h.step(.05);assert.equal(h.cargo,32);assert.equal(t.flour(),0);
 runUntil(h,()=>h.cargo===0);assert.equal(t.money(),640);
 runUntil(h,()=>h.status==='Aguardando farinha no depósito');
 t.net.store(t.i,'flour',7,()=>true);
 for(let q=0;q<(DEPOT_PATIENCE-1)/.05;q++)h.step(.05);assert.equal(h.cargo,0);
 for(let q=0;q<50;q++)h.step(.05);assert.equal(h.cargo,7);
 runUntil(h,()=>h.cargo===0);assert.equal(t.money(),710);
 // Depósito removido: a rota para e avisa, sem mover o caminhão.
 t.net.withdraw(t.i,'oil',9,()=>true);assert(t.net.remove(t.i).ok);h.step(.05);assert(!h.active);assert.match(h.status,/ponto de carga/);
});
test('com moenda e depósito ao alcance, carrega de quem tem farinha e completa no outro',()=>{
 const t=depotFixture(10,true);t.h.updatePose({x:8,z:12.6,yaw:0,speed:0});
 assert(t.h.load().ok);assert(t.h.load().ok);assert.equal(t.h.cargo,15);assert.equal(t.flour()+t.account.stock(),0);assert(!t.h.canLoad);
});
// Depósito com vários produtos: uma viagem leva um só.
function goodsFixture(stock,extra={}){
 const t=fixture({quantity:0}),paid=[],have={flour:0,cornmeal:0,oil:0,...stock};
 const account={...t.account,mill:()=>null,...extra,credit:(n,manual,k)=>{paid.push([k,n,manual]);return n;},
  depots:()=>[{kind:'depot',cells:[{x:6,z:12},{x:7,z:12}],stock:k=>have[k],take:(n,k)=>have[k]>=n&&((have[k]-=n),true)}]};
 return {...t,have,paid,account,h:createHaul(t.w,account)};
}
const park=h=>h.updatePose({x:9,z:14,yaw:Math.PI*.5,speed:0});
test('fubá e óleo viajam um por vez; não mistura e entrega o produto certo',()=>{
 const t=goodsFixture({cornmeal:10,oil:40});park(t.h);
 assert.equal(t.h.offer,'cornmeal');assert.deepEqual(t.h.options,['cornmeal','oil']);assert(t.h.nextGood());assert.equal(t.h.offer,'oil');
 assert(t.h.nextGood());assert.equal(t.h.offer,'cornmeal');
 assert(t.h.load().ok);assert.equal(t.h.cargo,10);assert.equal(t.h.item,'cornmeal');assert(!t.h.nextGood());assert(!t.h.canLoad);
 const refused=t.h.load();assert(!refused.ok);assert.match(refused.reason,/Entregue esta carga/);assert.equal(t.have.oil,40);
 const again=createHaul(t.w,t.account,JSON.parse(JSON.stringify(t.h.snapshot())));assert.equal(again.item,'cornmeal');assert.equal(again.cargo,10);
 again.updatePose({x:30,z:14,yaw:0,speed:0});assert(again.unload().ok);assert.deepEqual(t.paid,[['cornmeal',10,true]]);
});
test('a rota repete o produto escolhido, também após reabrir, e ignora os outros do depósito',()=>{
 const t=goodsFixture({flour:50,oil:64});park(t.h);assert.equal(t.h.offer,'flour');t.h.nextGood();assert.equal(t.h.offer,'oil');
 assert(manualDelivery(t.h).ok);assert(t.h.enable().ok);
 const h=createHaul(t.w,t.account,JSON.parse(JSON.stringify(t.h.snapshot())));
 runUntil(h,()=>h.cargo===32);runUntil(h,()=>h.cargo===0);assert.deepEqual(t.paid,[['oil',32,true],['oil',32,false]]);
 runUntil(h,()=>h.status==='Aguardando óleo no depósito');for(let k=0;k<400;k++)h.step(.05);
 assert.equal(h.cargo,0);assert.equal(t.have.flour,50);
 h.pause();assert(h.nextGood()||h.offer==='flour');assert(h.load().ok);assert.equal(h.item,'flour');
});
test('primeiro pedido oferece farinha; save antigo abre com farinha e produto inválido não quebra',()=>{
 const t=goodsFixture({flour:8,oil:9},{allowAuto:()=>false});
 const old={version:1,pose:{x:9,z:14,yaw:0},cargo:0,delivered:0,item:'oil'};
 assert.equal(createHaul(t.w,t.account,old).offer,'flour');
 for(const item of [undefined,'xyz','constructor']){const h=createHaul(t.w,t.account,{...old,cargo:5,item});assert.equal(h.item,'flour');assert.equal(h.cargo,5);assert(!('item' in h.snapshot()));}
});
