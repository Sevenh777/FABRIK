import assert from 'node:assert/strict';
import test from 'node:test';
import {createFabrik3DCore as make} from '../fabrik-regiao-043.js';
import {createItemCatalog} from '../industrial-items-024.js';

let seed=2077;
Math.random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);
const world=state=>make({size:192,empty:true,state});
const at=(g,x,z)=>g.grid[g.idx(x,z)];
const tick=(g,n)=>{for(let i=0;i<n;i++)g.tick();};
function place(g,type,x,z,dir=0){
 g.kit[type]=1;
 const r=g.build(type,x,z,dir);
 assert(r.ok,JSON.stringify({type,x,z,r}));
 return g.grid[r.index];
}
function site(){
 const g=world(),save=g.exportState();let x,z;
 search:for(let a=138;a<173;a++)for(let b=138;b<173;b++){
  let clear=true;
  for(let u=-4;u<=12;u++)for(let v=-4;v<=6;v++){
   const i=g.idx(b+u,a+v);if(g.grid[i]||g.land[i]!=null||g.waterAt(i))clear=false;
  }
  if(clear){x=b;z=a;break search;}
 }
 assert(x!=null);save.regions[8]=true;save.cash=2000;
 return {g:world(save),x,z};
}

test('britador → areia pela esteira → fornalha → vidro em armazém distante; reabrir e vender',()=>{
 const {g,x,z}=site();
 const crusher=place(g,'crusher',x,z),belt=place(g,'belt',x+1,z);
 place(g,'belt',x+2,z);
 const furnace=place(g,'furnace',x+3,z);
 place(g,'belt',x+4,z);
 const storage=place(g,'storage',x+5,z);
 assert.deepEqual(g.R.sand,[{stone:1},2]);
 assert.deepEqual(g.R.glass,[{sand:2},1]);
 assert(g.setRecipe(x,z,'sand'));assert(g.setRecipe(x+3,z,'glass'));
 assert(!g.setRecipe(x+3,z,'sand'));assert(!g.setRecipe(x,z,'glass'));
 assert(!g.canConnectInput(g.idx(x,z),0,'limestone'));
 assert(g.canConnectInput(g.idx(x+3,z),0,'sand'));
 g.inv.stone=8;g.inv.coal=8;g.inv.sand=2;
 assert(!g.craftCatalog('sand'));assert(!g.craftCatalog('glass'));
 assert.equal(g.inv.stone,8);assert.equal(g.inv.sand,2);
 assert(g.feed(x,z,'stone',8));assert(g.feed(x,z,'coal',4));assert(g.feed(x+3,z,'coal',4));
 tick(g,18);
 assert.equal(crusher.recipe,'sand');assert.equal(furnace.recipe,'glass');assert(belt.item===null||belt.item==='sand');
 const reopened=world(JSON.parse(JSON.stringify(g.exportState())));
 assert.equal(at(reopened,x+3,z).recipe,'glass');
 tick(g,90);tick(reopened,90);
 assert.deepEqual(reopened.exportState(),g.exportState());
 assert.equal(storage.stock.glass,8);
 assert.equal(g.exportState().produced.sand,16);
 assert(g.collect(x+5,z).ok);const cash=g.getCash();
 assert(g.sell('glass',8));tick(g,45);
 assert.equal(g.marketSales().glass.quantity,8);assert(g.getCash()>cash);
});

test('versões elétricas reutilizam receitas, energia e saídas; save legado não muda padrões',()=>{
 const {g,x,z}=site();
 const oldCrusher=place(g,'crusher',x,z);
 const oldFurnace=place(g,'furnace',x+2,z);
 const save=g.exportState();delete save.inv.glass;delete save.inv.sand;
 const loaded=world(save);
 assert.equal(at(loaded,x,z).recipe,oldCrusher.recipe);
 assert.equal(at(loaded,x+2,z).recipe,oldFurnace.recipe);
 assert.equal(loaded.inv.glass,0);assert.equal(loaded.inv.sand,0);
 assert.deepEqual(loaded.R.limepowder,[{limestone:1},2]);
 assert.deepEqual(loaded.R.quicklime,[{limepowder:2},1]);
 assert(loaded.recipes.crusher.includes('limepowder'));
 assert(loaded.recipes.furnace.includes('quicklime'));
 const crusher=place(loaded,'electriccrusher',x+4,z),furnace=place(loaded,'electricfurnace',x+6,z);
 place(loaded,'belt',x+5,z);
 place(loaded,'storage',x+7,z);
 assert(loaded.setRecipe(x+4,z,'sand'));assert(loaded.setRecipe(x+6,z,'glass'));
 loaded.inv.stone=4;assert(loaded.feed(x+4,z,'stone',4));
 tick(loaded,20);assert.equal(crusher.status,'Sem conexão');assert.equal(crusher.buf.stone,4);
 const power=place(loaded,'generator',x+5,z+2);power.buf.coal=8;
 tick(loaded,60);assert.equal(at(loaded,x+7,z).stock.glass,4);
 assert.equal(furnace.buf.sand,0);
});

test('falta de combustível, troca de receita e congestionamento conservam itens',()=>{
 const {g,x,z}=site(),f=place(g,'furnace',x,z);
 assert(g.setRecipe(x,z,'glass'));
 g.inv.sand=20;assert(g.feed(x,z,'sand',20));tick(g,10);
 assert.equal(f.status,'Sem combustível');assert.equal(f.buf.sand,20);
 g.inv.coal=5;assert(g.feed(x,z,'coal',5));tick(g,100);
 assert.equal(f.status,'Saída bloqueada');
 const out=f.out.glass,left=f.buf.sand;
 assert(out>0&&left>0&&out*2+left===20);
 assert(g.setRecipe(x,z,'brick'));assert.equal(g.inv.sand,left);assert.equal(g.inv.glass,out);
 assert.equal(f.t,0);
});

test('areia e vidro têm geometria procedural e podem ser comprados',()=>{
 const {g}=site(),catalog=createItemCatalog(g.I);
 for(const k of ['sand','glass']){
  assert(g.buy(k,1));assert.equal(g.inv[k],1);
  for(const lod of [1,2]){
   const geo=catalog.get(k,lod);
   assert(geo.attributes.position.count>0);
   assert(geo.attributes.color.array.every(Number.isFinite));
  }
 }
});
