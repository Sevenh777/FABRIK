import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore as make} from '../fabrik-regiao-043.js';
import {createItemCatalog} from '../industrial-items-024.js';

let seed=4127;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const makeWorld=(state)=>make({empty:true,size:192,state});
const place=(c,type,x,z,dir=0)=>{
 c.kit[type]=1;
 const r=c.build(type,x,z,dir);
 assert(r.ok,JSON.stringify({type,x,z,r}));
 return c.grid[r.index];
};
const at=(c,x,z)=>c.grid[c.idx(x,z)];

function factory(){
 const base=makeWorld(),state=base.exportState();
 let p;
 // Region 8, deliberately far from the initial factory and cameras.
 outer:for(let z=135;z<174;z++)outerPoint:for(let x=135;x<175;x++){
  for(let dz=-3;dz<=9;dz++)for(let dx=-2;dx<=8;dx++){
   const i=base.idx(x+dx,z+dz);
   if(base.grid[i]||base.land[i]!=null||base.waterAt(i))continue outerPoint;
  }
  p={x,z};break outer;
 }
 assert(p);
 const {x,z}=p;
 const oil=state.deposits.find(d=>d.k==='oil');
 oil.cells=[[0,0],[-1,0],[1,0],[0,-1],[0,1]].map(([dx,dz])=>base.idx(x+dx,z+dz));
 state.regions[8]=true;
 const c=makeWorld(state);
 place(c,'oilrig',x,z);
 for(let k=2;k<=4;k++)place(c,'pipe',x+k,z);
 place(c,'refinery',x+5,z);
 const diesel=place(c,'tank',x+6,z),residue=place(c,'tank',x+5,z-1);
 for(let k=1;k<=3;k++)place(c,'pipe',x+5,z+k);
 const reactor=place(c,'reactor',x+5,z+4,1);
 for(let k=5;k<=6;k++)place(c,'belt',x+5,z+k,1);
 const depot=place(c,'storage',x+5,z+7,1);
 for(const [dx,dz] of [[2,2],[4,2],[6,2],[7,3]]){
  const g=place(c,'generator',x+dx,z+dz);
  g.buf.coal=15;
 }
 return {c,x:x+5,z:z+4,reactor,diesel,residue,depot,oil};
}
function tick(c,n){for(let i=0;i<n;i++)c.tick();}

test('petróleo → nafta via tubos → plástico via esteiras, com diesel e resíduo preservados',()=>{
 const {c,x,z,reactor,diesel,residue,depot,oil}=factory(),before=c.deposits.find(d=>d.cells[0]===oil.cells[0]).n;
 assert.equal(reactor.recipe,'rubber');assert.equal(c.ELECTRIC_POWER.reactor,300);
 assert(c.setRecipe(x,z,'plastic'));assert.deepEqual(c.R.plastic,[{naphtha:2},2]);
 assert.equal(c.craftCatalog('plastic'),false);
 tick(c,120);
 assert(c.deposits.find(d=>d.cells[0]===oil.cells[0]).n<before);
 assert(depot.stock.plastic>=6,JSON.stringify({reactor,depot,diesel,residue,power:c.getPowerStatus()}));
 assert(!c.exportState().produced.rubber);
 assert(diesel.fluids.diesel>0&&diesel.fluids.diesel===residue.fluids.residue*3);
 assert(['Operando','Sem matéria-prima'].includes(reactor.status));
 const save=c.exportState(),loaded=makeWorld(save);
 assert.equal(at(loaded,x,z).recipe,'plastic');
 assert.deepEqual(at(loaded,x,z+3).stock,depot.stock);
 tick(c,40);tick(loaded,40);
 assert.deepEqual(loaded.exportState(),c.exportState());
 assert(loaded.collect(x,z+3).ok);const cash=loaded.getCash();
 assert(loaded.sell('plastic',2));tick(loaded,25);
 assert.equal(loaded.marketSales().plastic.quantity,2);assert(loaded.getCash()>cash);
});

test('troca mantém fluidos e saída, retoma fabricação e não gasta nafta duas vezes',()=>{
 const {c,x,z,reactor}=factory();
 // Reserva isolada para medir exatamente um ciclo e simular uma saída desconectada.
 assert(c.removeAt(x,z-1).ok);assert(c.removeAt(x,z+1).ok);
 reactor.fluids.naphtha=20;
 tick(c,10);assert.deepEqual(reactor.out,{rubber:2});
 tick(c,3);assert.equal(reactor.t,3);
 assert(c.setRecipe(x,z,'plastic'));assert.equal(reactor.t,0);
 assert.equal(reactor.fluids.naphtha,18);assert.deepEqual(reactor.out,{rubber:2});
 assert.equal(c.inv.rubber,0);assert(!c.setRecipe(x,z,'dri'));
 tick(c,9);assert.equal(reactor.t,9);assert(!reactor.out.plastic);assert.equal(reactor.fluids.naphtha,18);
 assert(c.setRecipe(x,z,'plastic'));assert.equal(reactor.t,9);
 tick(c,1);assert.deepEqual(reactor.out,{rubber:2,plastic:2});assert.equal(reactor.fluids.naphtha,16);
 tick(c,11);assert.equal(reactor.status,'Saída bloqueada');assert.equal(reactor.fluids.naphtha,14);
 const reopened=makeWorld(c.exportState());assert.deepEqual(at(reopened,x,z).out,reactor.out);
 assert(c.setRecipe(x,z,'rubber'));place(c,'belt',x,z+1,1);
 tick(c,17);assert.equal(at(c,x,z+3).stock.plastic,4);assert(at(c,x,z+3).stock.rubber>0);
});

test('save legado conserva borracha em andamento, energia e nafta',()=>{
 const {c,x,z,reactor}=factory();
 assert(c.removeAt(x,z-1).ok);assert(c.removeAt(x,z+1).ok);
 reactor.fluids.naphtha=4;reactor.t=8;reactor.out.rubber=2;
 const save=c.exportState(),m=save.grid[c.idx(x,z)];
 m.recipe=null;delete save.inv.plastic;
 const legacy=makeWorld(save),r=at(legacy,x,z);
 assert.equal(r.recipe,'rubber');assert.equal(r.t,8);
 assert.equal(r.fluids.naphtha,4);assert.deepEqual(r.out,{rubber:2});
 assert.equal(legacy.inv.plastic,0);
 tick(legacy,2);assert.deepEqual(r.out,{rubber:4});assert.equal(r.fluids.naphtha,2);
 for(let i=0;i<legacy.grid.length;i++)if(legacy.grid[i]?.type==='generator'){
  const g=legacy.coords(i);legacy.removeAt(g.x,g.z);
 }
 place(legacy,'pole',x+1,z);
 tick(legacy,2);assert.equal(r.status,'Sem energia');assert.equal(r.t,0);assert.equal(r.fluids.naphtha,2);
 place(legacy,'generator',x+2,z).buf.coal=5;r.fluids.naphtha=0;tick(legacy,6);assert.equal(r.status,'Sem matéria-prima');
 m.recipe='inexistente';assert.throws(()=>makeWorld(save),/Save da região inválido/);
});

test('ícones procedurais de plástico e nafta, sem transformar a nafta em item sólido',()=>{
 const c=makeWorld(),catalog=createItemCatalog({...c.I,naphtha:['Nafta','#b7a276']});
 for(const k of ['plastic','naphtha'])for(const lod of [1,2]){
  const geo=catalog.get(k,lod);
  assert(geo.attributes.position.count>0);
  assert(geo.attributes.color.array.every(Number.isFinite));
 }
 assert(!Object.hasOwn(c.I,'naphtha'));
});
