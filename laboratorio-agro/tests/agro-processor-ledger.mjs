import test from 'node:test';
import assert from 'node:assert/strict';
import {createCampaign} from '../campaign-001.js';
import {createMillTrial} from '../mill-trial-001.js';
const trial=s=>createMillTrial({clock:()=>0,wheat:()=>0,takeWheat:()=>false},s);
test('processed product receipts and withdrawals share the actual career and sandbox stock and persist',()=>{
 for(const make of [createCampaign,trial]){
  const g=make(null);
  for(const k of ['flour','cornmeal','oil']){
   assert(g.receiveProduct(k,2));assert(g.takeProduct(k,1));assert.equal(g.productStock(k),1);
   assert(!g.takeProduct(k,2));assert(!g.receiveProduct(k,-1));
  }
  assert(!g.receiveProduct('wheat',1));
  const r=make(g.state());
  for(const k of ['flour','cornmeal','oil'])assert.equal(r.productStock(k),1);
  assert.equal(r.flourStock(),1);
 }
});
