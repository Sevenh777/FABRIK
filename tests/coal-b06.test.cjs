// B-06: measure coal use and throughput from the actual productionTick implementation.
// Run: node --test tests/coal-b06.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const html=fs.readFileSync(path.join(__dirname,'../fabrik-0.12.0-dev.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(script);
const start=script.indexOf('function productionTick(');
const end=script.indexOf('\nfunction activeMachineIndices(',start);
assert.ok(start>=0&&end>start);
const productionSource=script.slice(start,end);
function simulate(type,recipe,initial,extra={}){
 const m={type,recipe,buf:{...initial},out:{},t:0,heat:0,status:'',...extra};
 const grid=[m],produced={},coalUseNotice=new Map();
 const ctx=vm.createContext({
  grid,produced,coalUseNotice,clock:0,
  extract:()=>false,
  recipes:{blast:['pig'],steelworks:['steel']},
  R:{pig:[{crushed:2,limestone:1,coal:1},1],steel:[{pig:1},1]},
  waste:{pig:1,steel:1},
  powered:x=>x.type!=='blast',
  fuel:{coal:4,charcoal:3,wood:2},
  sum:o=>Object.values(o||{}).reduce((a,b)=>a+b,0),
  recordMachineEfficiency:()=>{},
 });
 vm.runInContext(productionSource,ctx);
 for(let tick=1;tick<=150;tick++){
  ctx.clock=tick;
  vm.runInContext('productionTick([0])',ctx);
  // Clear output to represent a perfectly drained conveyor.
  for(const k of Object.keys(m.out))m.out[k]=0;
 }
 return {produced:{...produced},coalUsed:(initial.coal||0)-(m.buf.coal||0),remaining:{...m.buf},status:m.status};
}
test('B-06: blast furnace consumes recipe coal (not burner fuel)',()=>{
 const result=simulate('blast','pig',{crushed:200,limestone:100,coal:100});
 console.log('B-06 blast furnace 150 ticks:',JSON.stringify(result));
 assert.equal(result.produced.pig,37);
 assert.equal(result.coalUsed,37);
});
test('B-06: steelworks consumes coal as burner fuel',()=>{
 const result=simulate('steelworks','steel',{pig:100,coal:100});
 console.log('B-06 steelworks 150 ticks:',JSON.stringify(result));
 assert.equal(result.produced.steel,37);
 assert.equal(result.coalUsed,10);
});
