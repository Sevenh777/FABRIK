// B-04: item conservation across 1000 transport ticks (isolated fixture).
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../fabrik-0.12.0-dev.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(script,'Game script not found');
const start=script.indexOf('function transportTick(');
const end=script.indexOf('\nfunction dot(',start);
assert.ok(start>=0&&end>start,'transportTick not found');
const source=script.slice(start,end);
test('B-04: 1000 ticks preserve items from output through belt to storage',()=>{
 const grid=Array(4).fill(null);
 grid[0]={type:'factory',dir:1,out:{iron:50}};
 grid[1]={type:'belt',dir:1,item:null};
 grid[2]={type:'storage',stock:{iron:0},export:false};
 const ctx=vm.createContext({
  grid,
  near:(i,dir)=>i+1<grid.length?i+1:-1,
  anchor:i=>i,
  minePort:()=>-1,
  accept:(i,k)=>{
   if(i===1&&!grid[1].item){grid[1].item=k;return true}
   if(i===2){grid[2].stock[k]=(grid[2].stock[k]||0)+1;return true}
   return false;
  }
 });
 vm.runInContext(source,ctx);
 const count=()=>grid[0].out.iron+(grid[1].item?1:0)+grid[2].stock.iron;
 assert.equal(count(),50);
 for(let tick=0;tick<1000;tick++){
  vm.runInContext('transportTick([0,1,2])',ctx);
  assert.equal(count(),50,'item count changed on tick '+tick);
 }
 assert.equal(grid[0].out.iron,0);
 assert.equal(grid[2].stock.iron,50);
 console.log('B-04: 50 items conserved over 1000 ticks');
});
