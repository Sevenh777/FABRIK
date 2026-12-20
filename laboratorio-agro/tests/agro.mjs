import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import test from 'node:test';
import {createAgroWorld,companySites,AGRO_SAVE_KEY} from '../agro-world.js';
import {createAgriculture} from '../agriculture-001.js';
import {chooseFarmDock} from '../agriculture-drive-001.js';
const m=JSON.parse(readFileSync(new URL('../mapa-fabrik.json',import.meta.url),'utf8'));
const make=(clock=0)=>{
 const w=createAgroWorld(m,clock);
 return [w,createAgriculture(w,{protectedCell:i=>w.protectedCells.has(i)})];
};
test('mapa geográfico do FABRIK: 192 × 192, nove regiões, oito empresas, hidrologia e estradas',()=>{
 const [w]=make();
 assert(w.water.some(v=>v===1));assert(w.water.some(v=>v===2));
 assert.equal(w.regions.length,9);assert.equal(w.publicRoads.sites.length,8);
 for(const p of w.publicRoads.sites){assert(companySites[p.id]);assert(w.publicRoads.mask[w.idx(p.x,p.z)]);}
 assert(w.publicRoads.timber);assert(w.deposits.length>=100);assert.equal(w.W,192);assert.equal(w.H,192);
 assert(!w.tick&&!w.market&&!w.inv&&!w.fleet);assert.equal(w.grid.filter(m=>m&&m.type!=='part').length,1);
 assert.equal(w.grid.find(m=>m&&m.type!=='part').type,'lumberyard');
});
test('área inicial 8×8, faixa externa livre, exclusões e save Agro independente',()=>{
 const [w,f]=make();const r=f.add(m.starter);assert(r.ok);assert.equal(r.plot.area,64);
 const d=chooseFarmDock(r.plot,p=>f.check(p).ok);assert(d.external);
 for(const i of [w.water.findIndex(Boolean),w.publicRoads.spine[0],w.deposits[0].cells[0]]){
  const p=w.coords(i);assert(!f.check({...p,width:1,depth:1}).ok);
 }
 for(let i=0;i<47;i++)w.advance();
 const data=JSON.parse(JSON.stringify({farm:f.snapshot(),clock:w.getClock()}));
 const [again,other]=make(data.clock);other.load(data.farm);
 assert.equal(again.getClock(),47);assert.deepEqual(other.snapshot(),data.farm);
 assert.equal(AGRO_SAVE_KEY,'fabrik.agro.lab.save.v1');
});
