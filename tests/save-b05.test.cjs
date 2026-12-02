// B-05: repeated loading diagnostics against the unmodified 0.12.0-dev source.
// Run: node --test tests/save-b05.test.cjs
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../fabrik-0.12.0-dev.html'),'utf8');
const script=html.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(script);
function extract(name){
 const start=script.indexOf('function '+name+'(');
 assert.ok(start>=0);
 const brace=script.indexOf('{',start);let depth=0,quote=null,escape=false;
 for(let i=brace;i<script.length;i++){
  const c=script[i];
  if(quote){if(escape){escape=false;continue}if(c==='\\'){escape=true;continue}if(c===quote)quote=null;continue}
  if(c==='"'||c==="'"||c==='\x60'){quote=c;continue}
  if(c==='{')depth++;if(c==='}'&&!--depth)return script.slice(start,i+1);
 }
 throw Error('Unterminated '+name);
}
function loadThree(max,n){
 const ctx=vm.createContext({$:()=>({}),refresh:()=>{},inspect:()=>{},draw:()=>{},group:[]});
 vm.runInContext(extract('applySave'),ctx);
 const save={inv:{},kit:{},grid:[],regions:[],land:[],deposits:[{k:'coal',max,n}],cash:0,produced:{},sold:0,autoSold:0,clock:0};
 const observations=[];
 for(let i=0;i<3;i++){
  ctx.save=save;
  vm.runInContext('applySave(save)',ctx);
  observations.push({max:save.deposits[0].max,n:save.deposits[0].n});
 }
 return observations;
}
test('B-05 diagnostic: legacy coal save expands repeatedly (known defect, not a pass for idempotence)',()=>{
 const values=loadThree(100,50);
 console.log('B-05 legacy:',JSON.stringify(values));
 assert.deepEqual(values,[{max:300,n:250},{max:900,n:850},{max:2700,n:2650}]);
});
test('B-05 diagnostic: current coal reserves remain unchanged',()=>{
 const values=loadThree(1500,900);
 console.log('B-05 current:',JSON.stringify(values));
 assert.deepEqual(values,[{max:1500,n:900},{max:1500,n:900},{max:1500,n:900}]);
});
