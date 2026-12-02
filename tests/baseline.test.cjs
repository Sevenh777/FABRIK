// FABRIK 0.13.0 — baseline regression harness (Node >= 18, no dependencies)
// Run: node --test tests/baseline.test.cjs
// This intentionally documents the known 0.12.0-dev coal migration defect.
const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
const source=fs.readFileSync(path.resolve(__dirname,'../fabrik-0.12.0-dev.html'),'utf8');
const script=source.match(/<script>([\s\S]*?)<\/script>/)?.[1];
assert.ok(script,'Expected inline game script');
function extractFunction(name){
 const match=new RegExp('function\\s+'+name+'\\s*\\(').exec(script);
 assert.ok(match,'Missing function: '+name);
 const begin=match.index;
 let brace=script.indexOf('{',begin),depth=0,quote=null,escape=false,comment=null;
 for(let i=brace;i<script.length;i++){
  const c=script[i],next=script[i+1];
  if(comment==='line'){if(c==='\n')comment=null;continue}
  if(comment==='block'){if(c==='*'&&next==='/'){comment=null;i++}continue}
  if(quote){if(escape){escape=false;continue}if(c==='\\'){escape=true;continue}if(c===quote)quote=null;continue}
  if(c==='/'&&next==='/'){comment='line';i++;continue}
  if(c==='/'&&next==='*'){comment='block';i++;continue}
  if(c==='"'||c==="'"||c==='\x60'){quote=c;continue}
  if(c==='{')depth++;
  if(c==='}'&&!--depth)return script.slice(begin,i+1);
 }
 throw Error('Unterminated function '+name);
}
function context(vars={}){return vm.createContext({...vars});}
test('baseline is save v9 with the expected market integration points',()=>{
 assert.match(extractFunction('snapshot'),/version:9/);
 for(const name of ['validateSave','applySave','productionTick','transportTick','trade','accept'])assert.ok(extractFunction(name));\n assert.match(script,/price=k=>/);assert.match(script,/buyprice=k=>/);
});
test('save signature excludes clock only',()=>{
 const c=context();vm.runInContext(extractFunction('saveSignature'),c);
 const a=JSON.stringify({cash:10,clock:1}),b=JSON.stringify({cash:10,clock:2}),d=JSON.stringify({cash:11,clock:1});
 assert.equal(vm.runInContext('saveSignature('+JSON.stringify(a)+')',c),vm.runInContext('saveSignature('+JSON.stringify(b)+')',c));
 assert.notEqual(vm.runInContext('saveSignature('+JSON.stringify(a)+')',c),vm.runInContext('saveSignature('+JSON.stringify(d)+')',c));
});
test('validateSave rejects malformed and unsupported versions without mutation',()=>{
 const c=context({W:128,H:128});vm.runInContext(extractFunction('validateSave'),c);
 for(const input of [null,{}, {version:10,W:128,H:128},{version:9,W:1,H:1}]){
  c.input=input;assert.throws(()=>vm.runInContext('validateSave(input)',c));
 }
});
test('KNOWN DEFECT: legacy coal deposit is expanded again on repeated applySave',()=>{
 const noop=()=>{};const c=context({$:()=>({}),refresh:noop,inspect:noop,draw:noop,group:[],preview:-1,sel:-1,moving:-1,pending:-1,drag:null,vx:0,vy:0});
 vm.runInContext(extractFunction('applySave'),c);
 const state={inv:{},kit:{},grid:[],regions:[],land:[],deposits:[{k:'coal',max:100,n:50}],cash:0,produced:{},sold:0,autoSold:0,clock:0};
 c.state=state;vm.runInContext('applySave(state)',c);
 assert.equal(state.deposits[0].max,300);
 assert.equal(state.deposits[0].n,250);
 vm.runInContext('applySave(state)',c);
 // Second call does not trigger because max is now > 1000? For 100 -> 300 -> 900.
 assert.equal(state.deposits[0].max,900);
 assert.equal(state.deposits[0].n,850);
});
test('current 1500-unit coal deposit is not expanded by legacy condition',()=>{
 const noop=()=>{};const c=context({$:()=>({}),refresh:noop,inspect:noop,draw:noop,group:[]});
 vm.runInContext(extractFunction('applySave'),c);
 const state={inv:{},kit:{},grid:[],regions:[],land:[],deposits:[{k:'coal',max:1500,n:900}],cash:0,produced:{},sold:0,autoSold:0,clock:0};
 c.state=state;vm.runInContext('applySave(state)',c);
 assert.equal(state.deposits[0].max,1500);assert.equal(state.deposits[0].n,900);
});
