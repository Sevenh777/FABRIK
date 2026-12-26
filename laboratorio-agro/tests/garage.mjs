import test from 'node:test';
import assert from 'node:assert/strict';
import {GARAGE_IDS,GARAGE_SIZE,locateGarage,validGarage,createGarage,garageBays} from '../garage-001.js';
test('garage selects entire free rectangle and keeps stable distinct bays',()=>{
 const w={W:60,H:60,idx:(x,z)=>x+z*60};
 const site=locateGarage(w,{x:30,z:30},(i,x,z)=>x<12||x>15||z<11||z>45);
 assert(validGarage(w,site));for(let z=site.z;z<site.z+GARAGE_SIZE.depth;z++)for(let x=site.x;x<site.x+GARAGE_SIZE.width;x++)assert(x<12||x>15||z<11||z>45);
 assert.equal(garageBays(site).length,12);
});
test('each vehicle has a unique bay, plane fits only apron, blocked/failing moves never store it',()=>{
 const site={x:5,z:5},g=createGarage(site);
 assert.equal(g.available('plane',()=>false),null);
 const q=g.available('bike',()=>true);assert(!g.park('bike',q,()=>false));assert(!g.stored('bike'));
 const poses={};
 for(const id of GARAGE_IDS.filter(id=>id!=='backhoe')){const q=g.available(id,()=>true);assert(q);assert(g.park(id,q,p=>{poses[id]=p;return true;}));}
 assert.equal(new Set(g.snapshot().map(r=>r[1])).size,12);
 assert.equal(g.slot('plane').id,11);assert.equal(g.available('backhoe',()=>true),null);assert(g.retrieve('bike'));const extra=g.available('backhoe',()=>true);assert(extra);assert(g.park('backhoe',extra,p=>{poses.backhoe=p;return true;}));
 const r=createGarage(site,JSON.parse(JSON.stringify(g.snapshot())));r.reconcile(k=>poses[k]);
 assert.equal(r.snapshot().length,12);assert(r.retrieve('plane'));assert(!r.retrieve('plane'));
 poses.backhoe={x:90,z:90};r.reconcile(k=>poses[k]);assert(!r.stored('backhoe'));r.releaseAll();assert.equal(r.snapshot().length,0);
});
