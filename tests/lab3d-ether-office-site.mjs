// node tests/lab3d-ether-office-site.mjs
import assert from 'node:assert/strict';
import {createFabrik3DCore} from '../laboratorio-3d/fabrik-regiao-043.js';
import {chooseEtherOfficeSite} from '../laboratorio-3d/ether-office-site-001.js';

const core=createFabrik3DCore({empty:true,size:192});
const math={
 sitesFor:()=>[],
 habitat:()=>({greenery:.8,forest:.8}),
 elevation:()=>0,
 hash:(x,z,seed)=>((Math.imul(x+17,374761393)^Math.imul(z+31,668265263)^Math.imul(seed,1597334677))>>>0)/4294967295
};
const before=JSON.stringify(core.exportState()),site=chooseEtherOfficeSite(core,math);
assert(site,'a safe forest location should be available');
assert.equal(core.regions.find(r=>r.k==='wood').id,3);
assert.notEqual(core.regionAt(core.idx(site.x,site.z)).id,4,'the point of interest must be outside the starting region');
assert.deepEqual(chooseEtherOfficeSite(core,math),site,'site selection must be deterministic');
for(let dz=-9;dz<=9;dz++)for(let dx=-9;dx<=9;dx++){
 if(dx*dx/81+dz*dz/81>1)continue;
 const i=core.idx(site.x+dx,site.z+dz),cell=core.grid[i],machine=cell?.type==='part'?core.grid[cell.owner]:cell;
 assert(i>=0&&!core.waterAt(i)&&core.land[i]==null,'the site must avoid water and deposits');
 assert.notEqual(machine?.type,'shiplarge','the site must avoid existing structures');
}
const original=core.grid[core.idx(site.x,site.z)];
core.grid[core.idx(site.x,site.z)]={type:'furnace'};
assert.deepEqual(chooseEtherOfficeSite(core,math),site,'player construction must not move the location');
core.grid[core.idx(site.x,site.z)]=original;
const restored=createFabrik3DCore({empty:true,size:192,state:core.exportState()});
assert.deepEqual(chooseEtherOfficeSite(restored,math),site,'the location must survive save reloads');
assert.equal(JSON.stringify(core.exportState()),before,'visual placement must not alter simulation or save state');
console.log('ether office site: deterministic, clear, outside starting region, save-safe');
