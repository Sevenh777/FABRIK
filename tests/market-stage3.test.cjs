const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const vm=require('node:vm');
const path=require('node:path');
const html=fs.readFileSync(path.join(__dirname,'../fabrik-0.12.0-dev.html'),'utf8');
const start=html.indexOf('function createMarket('),end=html.indexOf('\nconst market=createMarket(',start);
assert.ok(start>=0&&end>start,'market module not found');
function make(){const ctx=vm.createContext({});vm.runInContext(html.slice(start,end),ctx);return vm.runInContext('createMarket(k=>({coal:5,iron:12})[k])',ctx)}
test('market stage 3: prices remain at base, even after 1000 ticks',()=>{
 const market=make();assert.equal(market.quote('coal',3).total,15);
 for(let i=0;i<1000;i++)market.tick(()=>{});
 assert.equal(market.quote('iron',2).total,24);
});
test('market stage 3: trade is a non-mutating preview',()=>{
 const market=make(),before=JSON.stringify(market.snapshot());
 assert.equal(market.trade('coal',4,'sell').total,20);
 assert.equal(JSON.stringify(market.snapshot()),before);
 assert.throws(()=>market.trade('coal',-1,'buy'));
 assert.throws(()=>market.trade('coal',1,'transfer'));
});
test('market stage 3: empty state roundtrips',()=>{
 const market=make(),state=market.snapshot();
 market.restore(state);assert.equal(JSON.stringify(market.snapshot()),JSON.stringify(state));
 market.restore({multipliers:{coal:.5},pending:[],carry:{}});assert.equal(market.snapshot().multipliers.coal,.5);assert.throws(()=>market.restore({multipliers:{coal:2},pending:[],carry:{}}));
});
