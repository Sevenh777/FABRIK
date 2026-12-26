import test from 'node:test';
import assert from 'node:assert/strict';
import {createShopOrders,ordersFor,ORDER_GOODS} from '../shop-orders-001.js';
const price=k=>({flour:8,cornmeal:13,oil:11})[k];
const make=(saved,now={t:0})=>({now,o:createShopOrders({clock:()=>now.t,price},saved&&JSON.parse(JSON.stringify(saved)))});
test('cada rodada oferece os três produtos em tamanhos diferentes, sempre iguais ao reabrir',()=>{
 const seen=new Set();
 for(let r=0;r<40;r++){
  const list=ordersFor(r,price);assert.deepEqual(list,ordersFor(r,price));
  assert.deepEqual(list.map(o=>o.item),[...ORDER_GOODS]);assert.equal(new Set(list.map(o=>o.quantity)).size,3);
  for(const o of list){assert(o.bonus>0&&o.bonus%10===0&&o.bonus<=o.quantity*price(o.item)*.55&&o.ticks>0);}
  seen.add(list.map(o=>o.quantity).join());
 }
 assert.equal(seen.size,3,'os tamanhos mudam de produto entre rodadas');
});
test('entregas parciais somam só o produto certo; o bônus sai uma vez e novos pedidos aparecem',()=>{
 const {o}=make(),offer=o.offers().find(q=>q.quantity===64);
 assert(o.accept(offer.item));assert(!o.accept('flour'));
 const other=ORDER_GOODS.find(k=>k!==offer.item);assert.equal(o.record(other,32),null);
 assert.equal(o.record(offer.item,30).delivered,30);assert(!o.record(offer.item,33).done);
 const end=o.record(offer.item,32);assert(end.done);assert.equal(end.delivered,64);assert.equal(end.bonus,offer.bonus);
 assert.equal(o.active,null);assert.equal(o.record(offer.item,32),null);assert.equal(o.completed,1);assert.equal(o.snapshot().round,1);
});
test('prazo vence uma vez, sem bônus; desistir mantém as ofertas; o save conserva tudo',()=>{
 const {o,now}=make(),before=o.offers(),q=before[1];o.accept(q.item);o.record(q.item,10);
 now.t=q.ticks-1;const back=make(o.snapshot(),now).o;assert.equal(back.active.delivered,10);assert.equal(back.secondsLeft,1);assert.equal(back.tick(),null);
 now.t++;assert.equal(back.record(q.item,32),null,'entrega atrasada não completa');assert.equal(back.tick().delivered,10);assert.equal(back.tick(),null);assert.equal(back.completed,0);
 assert(o.cancel());assert(!o.cancel());assert.deepEqual(o.offers(),before);
});
test('save sem pedidos ou adulterado abre limpo e não aumenta bônus nem prazo',()=>{
 for(const bad of [null,{},{version:2,round:5},{version:1,round:-1,completed:'x',active:{item:'constructor',quantity:32}},{version:1,round:0,active:{item:'flour',quantity:32,delivered:32,bonus:1,due:9}}]){
  const {o}=make(bad);assert.equal(o.active,null);assert.equal(o.completed,0);
 }
 const q=ordersFor(0,price)[0],{o}=make({version:1,round:0,completed:0,active:{item:q.item,quantity:q.quantity,delivered:0,bonus:9e9,due:9e9}});
 assert.equal(o.active.bonus,q.bonus);assert.equal(o.active.due,q.ticks);
});
