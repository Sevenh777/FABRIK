import assert from 'node:assert/strict';
import test from 'node:test';
import {createFlourContract,flourNextStep} from '../flour-contract-001.js';
import {createMillTrial} from '../mill-trial-001.js';
import {createHaul} from '../truck-haul-001.js';

test('pedido antigo ausente, aceite único, entregas manuais parciais e progresso preservado',()=>{
 const c=createFlourContract(undefined);
 assert.equal(c.accepted,false);
 assert.equal(c.record(8,true),false);
 assert(c.accept());assert(!c.accept());
 assert(!c.record(8,false));assert(!c.record(Infinity,true));assert(c.record(3,true));
 const resumed=createFlourContract(JSON.parse(JSON.stringify(c.snapshot())));
 assert(resumed.active);assert.equal(resumed.delivered,3);
 assert(resumed.record(9,true));assert.equal(resumed.delivered,8);assert(!resumed.active);
 assert(!resumed.record(8,true));assert(!createFlourContract(resumed.snapshot()).active);
});
test('guia mostra a próxima ação real, aproveitando farinha e trigo já disponíveis',()=>{
 const data={...createMillTrial({}).state(),clock:0,wheat:0,cargo:0,cart:0};
 const next=(changes,n=8)=>flourNextStep(n,{...data,...changes});
 assert.equal(next({}),'buy');
 assert.equal(next({orderAt:4}),'order');
 assert.equal(next({orderAt:4,clock:4}),'pickup');
 assert.equal(next({kit:true}),'install');
 assert.equal(next({mill:{}}),'field');
 assert.equal(next({mill:{},wheat:3,cart:5}),'cart');
 assert.equal(next({mill:{},wheat:8}),'grind');
 assert.equal(next({mill:{},grindAt:8}),'grinding');
 assert.equal(next({mill:{},flour:8}),'load');
 assert.equal(next({mill:{},cargo:8}),'deliver');
 assert.equal(next({cargo:5},5),'deliver');
});
test('moenda, carga, viagem manual, pagamento e liberação da rota após reabrir com carga',()=>{
 const contract=createFlourContract();contract.accept();
 let clock=0,wheat=8;
 const m=createMillTrial({clock:()=>clock,wheat:()=>wheat,takeWheat:n=>{if(n>wheat)return false;wheat-=n;return true;}});
 const mill={id:1,x:8,z:14},shop={x:31,z:14};
 assert(m.order('retail').ok);assert(m.install(mill,()=>true).ok);assert(m.startGrind().ok);
 clock=15;assert(m.update());assert.equal(wheat,0);
 const world={W:64,H:64},deps={mill:()=>mill,shop:()=>shop,stock:m.flourStock,take:m.loadFlour,safe:()=>true,allowAuto:()=>!contract.active,
  credit:(n,manual)=>{const payout=m.receiveTruckFlour(n);if(payout)contract.record(n,manual);return payout;}};
 const h=createHaul(world,deps),pose=(x,speed=0)=>({x,z:14,yaw:Math.PI/2,speed});
 h.updatePose(pose(9));assert(h.load().ok);assert.equal(contract.delivered,0);
 assert(!h.unload().ok);assert(!h.enable().ok);
 for(let x=9.7;x<28;x+=.7)h.updatePose(pose(x,2));
 const reopened=createHaul(world,deps,JSON.parse(JSON.stringify(h.snapshot())));
 for(let x=28;x<30;x+=.7)reopened.updatePose(pose(x,2));
 reopened.updatePose(pose(30,1));assert(!reopened.unload().ok);
 assert(!reopened.enable().ok);assert(contract.active);
 reopened.updatePose(pose(30));const sale=reopened.unload();
 assert(sale.ok);assert.equal(sale.value,80);assert.equal(m.state().cash,180);
 assert.equal(reopened.cargo,0);assert.equal(m.flourStock(),0);
 assert.equal(contract.delivered,8);assert(!contract.active);
 assert(!reopened.unload().ok);assert.equal(m.state().cash,180);
 assert(reopened.pendingRoute);assert(reopened.enable().ok);
});
