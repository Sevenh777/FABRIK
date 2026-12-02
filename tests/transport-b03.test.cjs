// FABRIK B-03 — isolated transport measurements (no gameplay modifications)
// Run: node --test tests/transport-b03.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../fabrik-0.12.0-dev.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)[1];
function functionBody(name){
 const start=script.indexOf('function '+name+'(');
 assert.ok(start>=0,'Missing '+name);
 const stop=script.indexOf('\nfunction ',start+1);
 return script.slice(start,stop<0?undefined:stop);
}
function scenario(reverse){
 const grid=Array(16).fill(null);
 // Two adjacent sources compete for a single destination. No real production involved.
 grid[1]={type:'belt',dir:1,item:'coal'};
 grid[2]={type:'belt',dir:3,item:'iron'};
 grid[5]={type:'storage',stock:{},export:false};
 const accepted=[];
 const c=vm.createContext({
  grid,
  near:(i,dir)=>dir===1||dir===3?5:-1,
  anchor:i=>i,
  minePort:()=>-1,
  side:()=>-1,
  accept:(i,k)=>{if(i!==5||accepted.length)return false;accepted.push(k);return true;},
 });
 vm.runInContext(functionBody('transportTick'),c);
 const order=reverse?[2,1]:[1,2];
 c.order=order;vm.runInContext('transportTick(order)',c);
 return {accepted,remaining:[grid[1].item,grid[2].item]};
}
test('B-03: competing inputs — record transport order sensitivity',()=>{
 const forward=scenario(false),reverse=scenario(true);
 console.log('B-03 competition fixture',JSON.stringify({forward,reverse,orderSensitive:JSON.stringify(forward)!==JSON.stringify(reverse)}));
 assert.equal(forward.accepted.length,1);
 assert.equal(reverse.accepted.length,1);
 assert.equal(forward.remaining.filter(Boolean).length,1);
 assert.equal(reverse.remaining.filter(Boolean).length,1);
});
test('B-03: repeated fixture is deterministic',()=>{
 assert.deepEqual(scenario(false),scenario(false));
 assert.deepEqual(scenario(true),scenario(true));
});
